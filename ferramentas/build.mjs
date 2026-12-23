/* Gera o site estático em ./site a partir de config/, dados/, src/ e public/.
   Uso:  node ferramentas/build.mjs      (sem dependências: só Node 18+) */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (...p) => path.join(RAIZ, ...p);
const importar = async (p) => (await import(pathToFileURL(r(p)).href + `?t=${Date.now()}`)).default;
const lerJSON = (p) => JSON.parse(fs.readFileSync(r(p), 'utf8'));

const empresa = await importar('config/empresa.js');
const integracoes = await importar('config/integracoes.js');
const conteudo = await importar('config/conteudo.js');
const imagens = lerJSON('dados/imagens.json');
const { imoveis: brutos } = lerJSON('dados/imoveis.json');
const { depoimentos } = lerJSON('dados/depoimentos.json');
const { criarComponentes, esc } = await import(pathToFileURL(r('src/componentes.mjs')).href);
const C = criarComponentes({ empresa, integracoes, conteudo, imagens });
const BASE = integracoes.BASE_URL.replace(/\/$/, '');
const SAIDA = r('site');

/* ---------------- imóveis: normalização (nada é inventado; 0 vira "não informado") ---------------- */
const zeroNulo = (v) => (v ? v : null);
function tituloAuto(im) {
  let t = im.titulo.split(' | ')[0].replace(/[!.]+$/g, '').replace(/\s+/g, ' ').trim();
  const letras = t.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (letras && letras === letras.toUpperCase()) {
    const nomes = `${im.cidade} ${im.bairro ?? ''}`.split(/\s+/).filter((w) => w.length > 2);
    t = t.toLowerCase().replace(/\S+/g, (w) => {
      const n = nomes.find((x) => x.toLowerCase() === w);
      return n ?? w;
    });
    t = t.replace(/\b(sc|rs)\b/g, (m) => m.toUpperCase());
    t = t.charAt(0).toUpperCase() + t.slice(1);
  }
  return t;
}
// 'praia do pescador' -> 'Praia do Pescador'
const capitalizar = (s) => s ? s.toLowerCase().replace(/(^|[\s(])([a-zà-ÿ])/g, (m, a, l) => a + l.toUpperCase()).replace(/ (Do|Da|De|Dos|Das|E) /g, (m) => m.toLowerCase()) : s;
// Entrada citada no texto do anúncio: "Entrada: R$ 8.999,99" ou "R$34.000,00 entrada"
function entradaDe(im) {
  const m = im.descricao.match(/entrada\s*(?:de\s*|:\s*|m[ií]nima de\s*)?R\$\s?([\d.]+(?:,\d{2})?)|R\$\s?([\d.]+(?:,\d{2})?)\s*(?:de\s*)?entrada/i);
  const v = m ? Math.round(Number((m[1] || m[2]).replace(/\./g, '').replace(',', '.'))) : null;
  return v && v >= 5000 && (!im.preco || v < im.preco) ? v : null;
}
// Terrenos com título padronizado: "Terreno de esquina no bairro Arpoador" (os do anúncio variam muito)
function tituloTerreno(im) {
  const t = im.titulo.toLowerCase();
  const varios = /terrenos|esquinas|lotes/.test(t);
  return `${varios ? 'Terrenos' : 'Terreno'}${/esquina/.test(t) ? ' de esquina' : ''} no bairro ${capitalizar(im.bairro).replace(/ \(.*\)/, '').trim()}`;
}
const GRUPO = { Casa: 'Casas', Sobrado: 'Casas', Geminado: 'Casas', Terreno: 'Terrenos', Apartamento: 'Apartamentos', Cobertura: 'Apartamentos' };
// O site oficial perde a vírgula em alguns terrenos: "12,5 x 25 m" (312,5 m²) chega como 125 ou 1250 x 25 (3125 m²)
function corrigirMedidas(n) {
  if ([125, 1250].includes(n.frente) && n.fundos <= 30) {
    const confirma = /12[.,]50?\s*x|312[.,]5/i.test(n.descricao) || n.areaTerreno === 12.5 * n.fundos;
    n.frente = confirma ? 12.5 : null;
    n.areaTerreno = confirma ? 12.5 * n.fundos : null;
    if (!confirma) n.fundos = null;
  }
  // "...312.50 M²Distância do Mar: 600 Metros": vale o número depois de "Distância do Mar"
  const d = n.descricao.match(/dist[âa]ncia do mar:?\s*(\d{2,4})\s*m/i);
  if (d) n.distanciaMar = Number(d[1]);
  if (n.distanciaMar > 3000) n.distanciaMar = null;
}
const imoveis = brutos
  .filter((im) => im.fotos.some((f) => imagens.imoveis[f]))
  .map((im) => {
    const n = {
      ...im,
      quartos: zeroNulo(im.quartos), suites: zeroNulo(im.suites), banheiros: zeroNulo(im.banheiros), vagas: zeroNulo(im.vagas),
      areaConstruida: zeroNulo(im.areaConstruida), areaTerreno: zeroNulo(im.areaTerreno), frente: zeroNulo(im.frente), fundos: zeroNulo(im.fundos),
      distanciaMar: im.distanciaMar || null,
      fotos: im.fotos.filter((f) => imagens.imoveis[f]),
      grupo: GRUPO[im.tipo] ?? im.tipo
    };
    n.titulo = conteudo.titulos[im.id] ?? (im.tipo === 'Terreno' && im.bairro ? tituloTerreno(im) : tituloAuto(im));
    n.entrada = im.tipo === 'Terreno' ? entradaDe(im) : null;
    n.bairro = capitalizar(im.bairro);
    corrigirMedidas(n);
    return n;
  });

const FILTROS = {
  todos: () => true,
  casas: (im) => im.grupo === 'Casas',
  terrenos: (im) => im.tipo === 'Terreno',
  apartamentos: (im) => im.grupo === 'Apartamentos',
  altoPadrao: (im) => im.tipo !== 'Terreno' && (/alto padr[aã]o/i.test(`${im.titulo} ${im.descricao}`) || (im.preco ?? 0) >= 750000),
  pertoDoMar: (im) => (im.distanciaMar != null && im.distanciaMar <= 300) || /\bav\.?\s*beira[- ]mar\b/i.test(im.titulo),
  lancamentos: () => false,
  parcelados: (im) => im.tipo === 'Terreno' && (/parcel/i.test(im.descricao) || im.entrada != null)
};
const contagem = Object.fromEntries(Object.entries(FILTROS).map(([k, f]) => [k, imoveis.filter(f).length]));
const porCidade = imoveis.reduce((a, im) => ((a[im.cidade] = (a[im.cidade] || 0) + 1), a), {});
// Terrenos: do mais em conta ao mais caro (é o que a busca procura). Demais: do mais caro ao mais barato.
const ordenar = (lista) => lista.length && lista.every((im) => im.tipo === 'Terreno')
  ? [...lista].sort((a, b) => (a.preco ?? Infinity) - (b.preco ?? Infinity))
  : [...lista].sort((a, b) => (b.preco ?? 0) - (a.preco ?? 0));

/* ---------------- números das chamadas de venda (sempre calculados dos anúncios) ---------------- */
const terrenos = imoveis.filter(FILTROS.terrenos);
const numeros = {
  min: Math.min(...terrenos.map((t) => t.preco).filter(Boolean)),
  entrada: Math.min(...terrenos.map((t) => t.entrada).filter(Boolean)),
  nTerrenos: terrenos.length,
  nTerrenosMar: terrenos.filter((t) => t.distanciaMar && t.distanciaMar <= 500).length,
  nParcelados: imoveis.filter(FILTROS.parcelados).length,
  nCasas: contagem.casas
};

/* ---------------- buscas tipo x cidade (páginas para Google e anúncios) ----------------
   Só nasce página onde existe imóvel anunciado. Texto montado com os dados reais da lista. */
const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const reais = (v) => fmt.format(v).replace(/ /g, ' ');
const juntar = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
function resumo(lista, { cidade = '' } = {}) {
  const precos = lista.map((i) => i.preco).filter(Boolean);
  const bairros = Object.entries(lista.reduce((a, i) => (i.bairro ? ((a[i.bairro] = (a[i.bairro] || 0) + 1), a) : a), {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([b]) => b);
  const cidades = [...new Set(lista.map((i) => i.cidade))];
  const perto = lista.filter((i) => i.distanciaMar && i.distanciaMar <= 500).length;
  const parcela = lista.filter(FILTROS.parcelados).length;
  const partes = [];
  if (precos.length) partes.push(precos.length > 1 ? `Valores de ${reais(Math.min(...precos))} a ${reais(Math.max(...precos))}` : `Valor de ${reais(precos[0])}`);
  if (bairros.length && cidade) partes.push(bairros.length === 1 ? `no bairro ${bairros[0]}` : `em bairros como ${juntar(bairros)}`);
  else if (cidades.length > 1) partes.push(`em ${juntar(cidades)}`);
  let t = partes.length ? `${partes.join(', ')}.` : '';
  if (perto) t += ` ${perto === 1 ? 'Um deles fica' : `${perto} deles ficam`} a até 500 m do mar, segundo o anúncio.`;
  if (parcela) t += ` ${parcela === 1 ? 'Um anúncio menciona' : `${parcela} anúncios mencionam`} parcelamento.`;
  return t.trim();
}
// Meta description até ~160 caracteres: acrescenta o convite só se couber; senão corta na última vírgula
function limitar(texto, convite = '', max = 158) {
  if ((texto + convite).length <= max) return texto + convite;
  if (texto.length <= max) return texto;
  const semBairros = texto.replace(/, em bairros como [^.]*\./, '.');
  if (semBairros !== texto) return limitar(semBairros, convite, max);
  const corte = texto.slice(0, max).lastIndexOf(',');
  return `${texto.slice(0, corte > 60 ? corte : max - 1).trim()}.`;
}
const buscas = [];
for (const R of conteudo.regioes.filter((x) => x.ativo)) {
  for (const [grupo, sing] of [['Casas', 'Casa'], ['Terrenos', 'Terreno']]) {
    const lista = ordenar(imoveis.filter((im) => im.cidade === R.cidade && im.grupo === grupo));
    if (!lista.length) continue;
    const slug = `${grupo.toLowerCase()}-em-${R.slug}`;
    buscas.push({ slug, url: `/${slug}/`, rotulo: `${grupo} em ${R.cidade}`, curto: grupo, n: lista.length, cidade: R.cidade, grupo, sing, regiao: R, lista });
  }
}
C.definirBuscas(buscas);

/* ---------------- assets com hash (cache longo) ---------------- */
fs.rmSync(SAIDA, { recursive: true, force: true });
fs.cpSync(r('public'), SAIDA, { recursive: true });
fs.mkdirSync(path.join(SAIDA, 'assets'), { recursive: true });
function asset(nome) {
  const txt = fs.readFileSync(r('src', nome), 'utf8');
  const h = crypto.createHash('md5').update(txt).digest('hex').slice(0, 8);
  const [b, ext] = nome.split('.');
  fs.writeFileSync(path.join(SAIDA, 'assets', `${b}.${h}.${ext}`), txt);
  return `/assets/${b}.${h}.${ext}`;
}
const CSS = asset('estilo.css');
const JS = asset('app.js');

/* ---------------- <head> com SEO, Open Graph, Consent Mode, GTM/GA4 ---------------- */
const configJS = {
  whatsapp: empresa.whatsapp, mensagem: empresa.mensagemWhatsapp, endpoint: integracoes.LEAD_ENDPOINT,
  gtm: integracoes.GTM_ID, ga4: integracoes.GA4_ID, ads: integracoes.ADS_ID,
  adsLead: integracoes.ADS_LABEL_LEAD, adsWhats: integracoes.ADS_LABEL_WHATSAPP, consentimento: integracoes.PEDIR_CONSENTIMENTO
};

function rastreamentoHead() {
  const I = integracoes;
  const padrao = I.PEDIR_CONSENTIMENTO
    ? `var c=null;try{c=localStorage.getItem('mk_consentimento')}catch(e){}var g=c==='sim'?'granted':'denied';gtag('consent','default',{ad_storage:g,analytics_storage:g,ad_user_data:g,ad_personalization:g,wait_for_update:500});`
    : `gtag('consent','default',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});`;
  let s = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}${padrao}gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);</script>`;
  if (I.GTM_ID) {
    s += `\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${esc(I.GTM_ID)}');</script>`;
  } else if (I.GA4_ID || I.ADS_ID) {
    const ids = [I.GA4_ID, I.ADS_ID].filter(Boolean);
    s += `\n<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ids[0])}"></script>\n<script>gtag('js',new Date());${ids.map((id) => `gtag('config','${esc(id)}');`).join('')}</script>`;
  }
  return s;
}

const negocio = {
  '@type': 'RealEstateAgent', '@id': `${BASE}/#empresa`, name: empresa.nome, url: `${BASE}/`,
  logo: `${BASE}/img/marca/icone-512.png`, image: `${BASE}/img/og/markan-imoveis.jpg`,
  telephone: empresa.telefone, email: empresa.email,
  address: { '@type': 'PostalAddress', streetAddress: empresa.endereco.rua, addressLocality: empresa.endereco.cidade, addressRegion: empresa.endereco.uf, addressCountry: 'BR', ...(empresa.endereco.cep ? { postalCode: empresa.endereco.cep } : {}) },
  geo: { '@type': 'GeoCoordinates', latitude: empresa.endereco.lat, longitude: empresa.endereco.lng }, hasMap: empresa.endereco.mapa,
  areaServed: conteudo.regioes.filter((x) => x.ativo).map((x) => ({ '@type': 'City', name: x.cidade })),
  founder: [{ '@type': 'Person', name: 'Samuel Possamai' }, { '@type': 'Person', name: 'Jedson Lúcio' }],
  sameAs: Object.values(empresa.redes).filter(Boolean).concat(empresa.siteOficial ? [empresa.siteOficial] : [])
};

function pagina({ caminho, titulo, descricao, corpo, ld = [], inicio = false, ogImagem = '/img/og/markan-imoveis.jpg', precarregar = '', semIndex = false, classe = '' }) {
  const url = `${BASE}${caminho}`;
  const grafo = { '@context': 'https://schema.org', '@graph': [negocio, ...ld] };
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
${semIndex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#FFFFFF">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(empresa.nome)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}${ogImagem}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/marca/favicon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/img/marca/apple-touch-icon.png">
<link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
${integracoes.GTM_ID || integracoes.GA4_ID || integracoes.ADS_ID ? '<link rel="preconnect" href="https://www.googletagmanager.com">' : ''}
${precarregar}
<link rel="stylesheet" href="${CSS}">
${rastreamentoHead()}
<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, '\\u003c')}</script>
</head>
<body${classe ? ` class="${classe}"` : ''}>
${integracoes.GTM_ID ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(integracoes.GTM_ID)}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>` : ''}
${C.cabecalho({ inicio })}
<main id="conteudo" tabindex="-1">
${corpo}
</main>
${C.rodape()}
${C.whatsFlutuante()}
${C.dialogoImovel()}
${C.consentimento()}
<script>window.MARKAN=${JSON.stringify(configJS)};</script>
<script src="${JS}" defer></script>
</body>
</html>
`;
}

// Pré-carrega a imagem do topo (LCP) com o mesmo srcset do <img>
function preloadImg(ref, media = '') {
  const t = C.fontes(ref);
  return `<link rel="preload" as="image"${media ? ` media="${media}"` : ''} imagesrcset="${t.map((s) => `/${s.arquivo} ${s.w}w`).join(', ')}" imagesizes="${media ? '100vw' : '(min-width: 900px) 58vw, 100vw'}" fetchpriority="high">`;
}

function gravar(caminho, html) {
  const arq = path.join(SAIDA, caminho, caminho.endsWith('.html') ? '' : 'index.html');
  fs.mkdirSync(path.dirname(arq), { recursive: true });
  fs.writeFileSync(arq, html);
}

const migalhas = (itens) => ({ '@type': 'BreadcrumbList', itemListElement: itens.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${BASE}${u}` })) });
const listaLD = (lista, nome) => ({
  '@type': 'ItemList', name: nome, numberOfItems: lista.length,
  itemListElement: lista.map((im, i) => ({
    '@type': 'ListItem', position: i + 1,
    item: {
      '@type': 'RealEstateListing', name: im.titulo, url: im.url, image: `${BASE}/${C.maior(`imovel:${im.fotos[0]}`).arquivo}`,
      ...(im.preco ? { offers: { '@type': 'Offer', price: im.preco, priceCurrency: 'BRL', availability: 'https://schema.org/InStock' } } : {}),
      contentLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: im.cidade, addressRegion: 'SC', addressCountry: 'BR' } }
    }
  }))
});

/* ---------------- página inicial ---------------- */
// Troca {min}, {entrada}, {nTerrenos}... pelos números reais dos anúncios
const preencher = (t) => t.replace(/\{(\w+)\}/g, (m, k) => (k in numeros ? (['min', 'entrada'].includes(k) ? reais(numeros[k]).replace(/\s/g, '\u00a0') : String(numeros[k])) : m));
const porId = Object.fromEntries(imoveis.map((im) => [im.id, im]));

const destaques = conteudo.destaques.ids.map((id) => porId[id]).filter(Boolean);
const vendidos = conteudo.destaques.ids.filter((id) => !porId[id]);
if (vendidos.length) console.warn(`Aviso: destaques fora do site oficial (vendidos?), escolha outros em conteudo.js: ${vendidos.join(', ')}`);
const ofertas = { ...conteudo.ofertas, itens: conteudo.ofertas.itens.map((o) => ({ ...o, titulo: preencher(o.titulo), texto: preencher(o.texto) })) };

gravar('', pagina({
  caminho: '/', inicio: true, titulo: preencher(conteudo.seo.titulo).replace(/\u00a0/g, ' '), descricao: preencher(conteudo.seo.descricao).replace(/\u00a0/g, ' '),
  classe: 'com-video', precarregar: preloadImg(`litoral:${conteudo.hero.video}-m-poster`, '(max-width: 767px)') + preloadImg(`litoral:${conteudo.hero.video}-poster`, '(min-width: 768px)'),
  ld: [{ '@type': 'WebSite', '@id': `${BASE}/#site`, url: `${BASE}/`, name: empresa.nome, inLanguage: 'pt-BR', publisher: { '@id': `${BASE}/#empresa` } }, listaLD(destaques.map((im) => ({ ...im, preco: null })), conteudo.destaques.titulo), C.faqLD()],
  corpo: [
    C.heroVideo({ titulos: conteudo.hero.titulos.map(preencher), sub: preencher(conteudo.hero.subtitulo), alt: conteudo.hero.alt }),
    C.ofertas(ofertas),
    C.carrosselDestaques({ ...conteudo.destaques, botoes: conteudo.destaques.botoes.map(([t, u]) => [preencher(t), u]), lista: destaques }),
    C.faixaCta(conteudo.faixa),
    C.regioes(conteudo.regioesSecao, porCidade),
    C.sobre(),
    C.depoimentos(depoimentos),
    C.faq(),
    C.contato({ tipo: 'Terreno' }),
    C.dadosImoveis(destaques, { semValor: true })
  ].join('\n')
}));

/* ---------------- páginas de campanha ---------------- */
const urls = [['/', 1.0]];
for (const [slug, P] of Object.entries(conteudo.paginas)) {
  const lista = ordenar(imoveis.filter(FILTROS[P.filtro]));
  const caminho = `/${slug}/`;
  gravar(slug, pagina({
    caminho, titulo: P.seoTitulo, descricao: P.descricao, precarregar: preloadImg(P.foto),
    ld: [migalhas([['Início', '/'], [P.titulo, caminho]]), ...(lista.length ? [listaLD(lista, P.titulo)] : []), C.faqLD()],
    corpo: [
      C.hero({ h1: P.titulo, sub: P.sub, fotoRef: P.foto, alt: P.titulo, curto: true, botao: lista.length ? 'Ver imóveis' : 'Deixar meus dados', destino: lista.length ? '#imoveis' : '#contato' }),
      C.listagem({ lista, trilha: [['Início', '/'], [P.titulo, caminho]], intro: resumo(lista), cabeca: lista.length ? `${lista.length} ${lista.length === 1 ? 'opção disponível' : 'opções disponíveis'}` : 'Busca sob consulta', vazio: P.vazio ?? '', filtrosTipo: P.filtro === 'todos' }),
      C.buscasRelacionadas({ atual: caminho }),
      C.faq(),
      C.contato({ tipo: P.tipoForm }),
      C.dadosImoveis(lista)
    ].join('\n')
  }));
  urls.push([caminho, 0.8]);
}

/* ---------------- páginas por região (campanhas segmentadas) ---------------- */
for (const R of conteudo.regioes.filter((x) => x.ativo)) {
  const lista = ordenar(imoveis.filter((im) => im.cidade === R.cidade));
  const caminho = `/regioes/${R.slug}/`;
  const titulo = `Imóveis à venda em ${R.cidade}`;
  const trilha = [['Início', '/'], [R.cidade, caminho]];
  gravar(`regioes/${R.slug}`, pagina({
    caminho, titulo: `Imóveis à venda em ${R.cidade}, SC | Markan Imóveis`,
    descricao: `Casas e terrenos à venda em ${R.cidade} (SC), com fotos, medidas e valores do anúncio. Atendimento da Markan Imóveis pelo WhatsApp.`,
    precarregar: preloadImg(R.foto),
    ld: [migalhas(trilha), ...(lista.length ? [listaLD(lista, titulo)] : []), C.faqLD()],
    corpo: [
      C.hero({ h1: titulo, sub: R.texto, fotoRef: R.foto, alt: R.alt, curto: true, botao: lista.length ? 'Ver imóveis' : 'Deixar meus dados', destino: lista.length ? '#imoveis' : '#contato' }),
      C.listagem({ lista, trilha, intro: resumo(lista, { cidade: R.cidade }), contextoLead: `em ${R.cidade}`, cabeca: lista.length ? `${lista.length} ${lista.length === 1 ? 'opção' : 'opções'} em ${R.cidade}` : 'Busca sob consulta', vazio: `No momento não há imóveis anunciados em ${R.cidade}. Deixe seus dados e um corretor busca opções para você.`, filtrosCidade: false, filtrosTipo: true }),
      C.buscasRelacionadas({ atual: caminho }),
      C.faq(),
      C.contato({ cidade: R.cidade }),
      C.dadosImoveis(lista)
    ].join('\n')
  }));
  urls.push([caminho, 0.8]);
}

/* ---------------- páginas tipo x cidade: /terrenos-em-balneario-gaivota/ etc. ---------------- */
for (const B of buscas) {
  const { lista, cidade, grupo, sing, regiao: R } = B;
  const titulo = `${grupo} à venda em ${cidade}`;
  const trilha = [['Início', '/'], [cidade, `/regioes/${R.slug}/`], [titulo, B.url]];
  const foto = `imovel:${lista[0].fotos[0]}`;
  const descTipo = grupo === 'Terrenos' ? 'terrenos' : 'casas, sobrados e geminados';
  gravar(B.slug, pagina({
    caminho: B.url, titulo: `${titulo}, SC | Markan Imóveis`,
    descricao: limitar(`${lista.length} ${lista.length === 1 ? (grupo === 'Terrenos' ? 'terreno' : 'casa') : descTipo} à venda em ${cidade} (SC). ${resumo(lista, { cidade }).split('. ')[0].replace(/\.$/, '')}.`, ' Fale com a Markan pelo WhatsApp.'),
    precarregar: preloadImg(foto),
    ld: [migalhas(trilha), listaLD(lista, titulo), C.faqLD()],
    corpo: [
      C.hero({ h1: titulo, sub: `${lista.length === 1 ? `1 ${sing.toLowerCase()} anunciado` : `${lista.length} ${grupo.toLowerCase()} anunciados`} pela Markan, com fotos, medidas e valores. Um corretor responde pelo WhatsApp.`, fotoRef: foto, alt: `${lista[0].titulo}, ${cidade}`, curto: true, botao: 'Ver imóveis', destino: '#imoveis' }),
      C.listagem({ lista, trilha, intro: resumo(lista, { cidade }), contextoLead: `em ${cidade}`, cabeca: `${lista.length} ${lista.length === 1 ? 'opção' : 'opções'} em ${cidade}`, filtrosCidade: false }),
      C.buscasRelacionadas({ atual: B.url, titulo: 'Outras buscas' }),
      C.faq(),
      C.contato({ tipo: sing, cidade }),
      C.dadosImoveis(lista)
    ].join('\n')
  }));
  urls.push([B.url, 0.8]);
}

/* ---------------- política de privacidade ---------------- */
const { politica } = await import(pathToFileURL(r('src/politica.mjs')).href);
gravar('politica-de-privacidade', pagina({
  caminho: '/politica-de-privacidade/', titulo: 'Política de privacidade | Markan Imóveis', classe: 'pagina-texto',
  descricao: 'Como a Markan Imóveis trata os dados enviados pelo site, cookies e seus direitos pela LGPD.',
  corpo: politica({ empresa, integracoes }) + C.contato()
}));
urls.push(['/politica-de-privacidade/', 0.2]);

/* ---------------- 404 ---------------- */
gravar('404.html', pagina({
  caminho: '/404.html', semIndex: true, titulo: 'Página não encontrada | Markan Imóveis', classe: 'pagina-texto',
  descricao: 'O endereço pode ter mudado.',
  corpo: `<section class="secao texto-longo"><div class="container estreito"><h1>Esta página não existe mais.</h1><p>O endereço pode ter mudado ou o imóvel já foi vendido. Veja os imóveis disponíveis ou fale com um corretor.</p><div class="vazio-acoes"><a class="btn btn-primario" href="/imoveis-no-litoral/">Ver imóveis disponíveis</a><a class="btn btn-contorno" href="${esc(C.linkWhats())}" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="pagina_404">Falar no WhatsApp</a></div></div></section>`
}));

/* ---------------- Open Graph, sitemap, robots ---------------- */
fs.mkdirSync(path.join(SAIDA, 'img/og'), { recursive: true });
if (fs.existsSync(r('fontes/og/markan-imoveis.jpg'))) fs.copyFileSync(r('fontes/og/markan-imoveis.jpg'), path.join(SAIDA, 'img/og/markan-imoveis.jpg'));
const hoje = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p]) => `  <url><loc>${BASE}${u}</loc><lastmod>${hoje}</lastmod><priority>${p.toFixed(1)}</priority></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);

console.log(`Site gerado em ./site: ${urls.length} páginas, ${imoveis.length} imóveis (${Object.entries(contagem).map(([k, v]) => `${k} ${v}`).join(', ')}).`);
