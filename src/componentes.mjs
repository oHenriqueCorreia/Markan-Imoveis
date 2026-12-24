/* Componentes reutilizáveis da landing page. Cada função devolve HTML (string).
   Os dados vêm de config/ e dados/; nada de texto fixo de empresa aqui. */
import { icone } from './icones.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const preco = (v) => (v ? moeda.format(v).replace(/\u00a0/g, ' ') : 'Valor sob consulta');
const n2 = (v) => String(v).replace('.', ',');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export function criarComponentes({ empresa: E, integracoes: I, conteudo: T, imagens: IMG }) {
  /* ---------- utilidades ---------- */
  const linkWhats = (msg = E.mensagemWhatsapp) => `https://wa.me/${E.whatsapp}?text=${encodeURIComponent(msg)}`;
  const attrWhats = (posicao, msg) => `href="${esc(linkWhats(msg))}" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="${posicao}"`;

  function fontes(ref) {
    const [tipo, nome] = ref.split(':');
    const lista = tipo === 'imovel' ? IMG.imoveis[nome] : IMG.litoral[nome];
    if (!lista) throw new Error(`Imagem não encontrada: ${ref}`);
    return [...lista].sort((a, b) => a.w - b.w);
  }
  function img(ref, { alt, sizes = '100vw', prioridade = false, classe = '' }) {
    const t = fontes(ref);
    const base = t[Math.min(1, t.length - 1)];
    const carga = prioridade ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<img${classe ? ` class="${classe}"` : ''} src="/${base.arquivo}" srcset="${t.map((s) => `/${s.arquivo} ${s.w}w`).join(', ')}" sizes="${sizes}" width="${base.w}" height="${base.h}" alt="${esc(alt)}" ${carga} decoding="async">`;
  }
  const maior = (ref) => fontes(ref).at(-1);

  /* ---------- mapa de buscas (tipo x cidade), definido pelo build com dados reais ---------- */
  let BUSCAS = [];
  const definirBuscas = (b) => { BUSCAS = b; };

  // Trilha de navegação visível (o JSON-LD equivalente sai no build)
  const migalhas = (itens) => `<nav class="migalhas" aria-label="Você está em"><ol>${itens.map(([t, u], i) =>
    i === itens.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ol></nav>`;

  // Links internos: buscas por tipo e cidade (SEO + atalho para quem chega de anúncio)
  function buscasRelacionadas({ atual = '', titulo = 'Buscas por cidade' } = {}) {
    const cidades = [...new Set(BUSCAS.map((b) => b.cidade))];
    if (!BUSCAS.length) return '';
    return `<section class="secao buscas" aria-labelledby="buscas-titulo">
  <div class="container">
    <div class="secao-cabeca"><h2 id="buscas-titulo">${esc(titulo)}</h2></div>
    <div class="buscas-grade">${cidades.map((c) => {
      const regiao = T.regioes.find((x) => x.cidade === c);
      return `<div class="buscas-cidade">
        <h3><a href="/regioes/${regiao.slug}/">${esc(c)}</a></h3>
        <ul role="list">${BUSCAS.filter((b) => b.cidade === c).map((b) => `<li><a href="${b.url}"${b.url === atual ? ' aria-current="page"' : ''}>${esc(b.rotulo)}<span>${b.n}</span></a></li>`).join('')}</ul>
      </div>`;
    }).join('')}</div>
  </div>
</section>`;
  }

  // Perguntas frequentes (<details>, sem JavaScript)
  function faq() {
    const F = T.faq;
    return `<section class="secao faq" id="perguntas" aria-labelledby="faq-titulo">
  <div class="container">
    <div class="faq-cabeca">
      <h2 id="faq-titulo">${esc(F.titulo)}</h2>
      <p>Não achou sua dúvida? <a class="link" ${attrWhats('faq')}>Pergunte no WhatsApp</a></p>
    </div>
    <div class="faq-lista">${F.itens.map(([p, r]) => `<details><summary>${esc(p)}</summary><p>${esc(r)}</p></details>`).join('')}</div>
  </div>
</section>`;
  }
  const faqLD = () => ({ '@type': 'FAQPage', mainEntity: T.faq.itens.map(([p, r]) => ({ '@type': 'Question', name: p, acceptedAnswer: { '@type': 'Answer', text: r } })) });

  // Barra fixa no celular: os dois caminhos de conversão sempre à mão

  // Cartão de captação no meio da lista de imóveis
  const cartaoLead = (contexto = '') => `<li class="imovel-lead" aria-label="Atendimento personalizado">
  <div>
    <p class="imovel-lead-titulo">Não achou o imóvel ideal${contexto ? ` ${esc(contexto)}` : ''}?</p>
    <p>Conte o que você procura. Um corretor da Markan busca opções e responde pelo WhatsApp.</p>
    <a class="btn btn-primario btn-largo" href="#contato" data-evento="cta_formulario" data-posicao="lista_imoveis">Receber opções</a>
    <a class="btn btn-contorno btn-largo" ${attrWhats('lista_imoveis')}>${icone('whatsapp')}Chamar no WhatsApp</a>
  </div>
</li>`;

  /* ---------- cabeçalho ---------- */
  // Só o logotipo e um botão de contato; os links para as outras páginas ficam no rodapé
  function cabecalho({ inicio = false } = {}) {
    return `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-barra">
    <a class="topo-logo" href="/" aria-label="Markan Imóveis, página inicial"><img class="logo-escuro" src="/img/marca/logo-markan-escuro-240.webp" width="240" height="127" alt="">${inicio ? '<img class="logo-claro" src="/img/marca/logo-markan-240.webp" width="240" height="127" alt="">' : ''}</a>
    <a class="btn btn-ouro topo-cta" ${attrWhats('cabecalho')}>${icone('whatsapp')}<span>Falar com corretor</span></a>
  </div>
</header>`;
  }

  /* ---------- formulário de lead (hero e seção final) ---------- */
  function formulario({ id, compacto = false, posicao, tipo = '', cidade = '' }) {
    const F = T.formulario;
    const opcoes = (lista, sel, vazio) => `<option value="">${vazio}</option>${lista.map((o) => `<option${o === sel ? ' selected' : ''}>${esc(o)}</option>`).join('')}`;
    const campo = (nome, rotulo, controle, opcional = false) => `<div class="campo">
      <label for="${id}-${nome}">${rotulo}${opcional ? ' <span class="opcional">(opcional)</span>' : ''}</label>
      ${controle}
      <p class="campo-erro" id="${id}-${nome}-erro"></p>
    </div>`;
    const aria = (nome) => `id="${id}-${nome}" name="${nome}" aria-describedby="${id}-${nome}-erro"`;
    return `<form class="form-lead${compacto ? ' form-compacto' : ''}" data-form-lead data-posicao="${posicao}" novalidate>
    <div class="form-campos">
    ${campo('nome', 'Nome completo', `<input ${aria('nome')} type="text" autocomplete="name" required minlength="3" maxlength="80" placeholder="Seu nome completo…">`)}
    ${campo('whatsapp', 'WhatsApp', `<input ${aria('whatsapp')} type="tel" inputmode="tel" autocomplete="tel-national" required maxlength="16" placeholder="(48) 99999-9999">`)}
    ${campo('tipo', 'Tipo de imóvel', `<select ${aria('tipo')} required>${opcoes(F.tipos, tipo, 'Selecione')}</select>`)}
    ${compacto ? '' : campo('cidade', 'Cidade de interesse', `<select ${aria('cidade')} required>${opcoes(F.cidades, cidade, 'Selecione')}</select>`)}
    ${compacto ? '' : campo('faixa', 'Faixa de valor', `<select ${aria('faixa')}>${opcoes(F.faixas, '', 'Prefiro não informar')}</select>`, true)}
    <div class="hp" aria-hidden="true"><label for="${id}-empresa">Deixe este campo em branco</label><input id="${id}-empresa" name="empresa" type="text" tabindex="-1" autocomplete="off"></div>
    <p class="form-erro" role="alert" data-form-erro></p>
    <button class="btn btn-ouro btn-largo" type="submit" data-enviar><span>${F.botao}</span></button>
    <p class="form-aviso">Usamos seus dados só para responder ao seu pedido. <a href="/politica-de-privacidade/">Política de privacidade</a></p>
    </div>
    <div class="form-sucesso" hidden tabindex="-1" data-form-sucesso>
      <span class="form-sucesso-ico">${icone('check')}</span>
      <p class="form-sucesso-titulo">${I.LEAD_ENDPOINT ? F.sucessoTitulo : F.whatsTitulo}</p>
      <p>${I.LEAD_ENDPOINT ? F.sucessoTexto : F.whatsTexto}</p>
      <a class="btn btn-primario btn-largo" href="${esc(linkWhats())}" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="${posicao}_sucesso" data-whats-lead>${icone('whatsapp')}${I.LEAD_ENDPOINT ? 'Continuar no WhatsApp' : 'Abrir o WhatsApp'}</a>
    </div>
  </form>`;
  }

  /* ---------- topo da página: texto à esquerda, foto à direita ---------- */
  function heroVideo({ titulos, sub, alt }) {
    const nome = T.hero.video;
    const [d, m] = [fontes(`litoral:${nome}-poster`), fontes(`litoral:${nome}-m-poster`)];
    const conj = (l) => l.map((s) => `/${s.arquivo} ${s.w}w`).join(', ');
    return `<section class="hero-video" id="inicio" aria-labelledby="hero-titulo" data-video-area>
  <div class="hero-midia">
    <picture><source media="(max-width: 767px)" srcset="${conj(m)}" sizes="100vw"><img src="/${d.at(-1).arquivo}" srcset="${conj(d)}" sizes="100vw" width="${d.at(-1).w}" height="${d.at(-1).h}" alt="${esc(alt)}" fetchpriority="high"></picture>
    <video muted loop playsinline preload="none" aria-hidden="true" data-video data-src="/video/${nome}.mp4" data-src-m="/video/${nome}-m.mp4"></video>
  </div>
  <div class="container hero-video-texto">
    <h1 id="hero-titulo" data-frases="${esc(JSON.stringify(titulos))}">${esc(titulos[0])}</h1>
    <p>${esc(sub)}</p>
    <div class="hero-acoes">
      <a class="btn btn-vidro" href="${T.hero.destino}">${esc(T.hero.botao)}</a>
      <a class="btn btn-ouro" ${attrWhats('hero')}>${icone('whatsapp')}${esc(T.hero.botaoSecundario)}</a>
    </div>
  </div>
  <button class="video-controle" type="button" data-video-controle hidden>${icone('pausar')}<span class="sr">Pausar vídeo e textos</span></button>
</section>`;
  }
  function hero({ h1, sub, fotoRef, alt, botao = T.hero.botao, destino = T.hero.destino, curto = false }) {
    return `<section class="hero${curto ? ' hero-curto' : ''}" id="inicio" aria-labelledby="hero-titulo">
  <div class="hero-texto">
    <h1 id="hero-titulo">${esc(h1)}</h1>
    <p class="hero-sub">${esc(sub)}</p>
    <div class="hero-acoes">
      <a class="btn btn-primario" href="${destino}">${esc(botao)}</a>
      <a class="btn btn-contorno" ${attrWhats('hero')}>${icone('whatsapp')}${esc(T.hero.botaoSecundario)}</a>
    </div>
  </div>
  <div class="hero-foto">${img(fotoRef, { alt, sizes: '(min-width: 900px) 58vw, 100vw', prioridade: true })}</div>
</section>`;
  }

  /* ---------- cabeçalho de seção ---------- */
  const titulo = (id, h2, texto = '', classe = '') => `<div class="secao-cabeca ${classe}">
    <h2 id="${id}-titulo">${esc(h2)}</h2>${texto ? `<p>${esc(texto)}</p>` : ''}</div>`;

  /* ---------- imóveis ---------- */
  function ficha(im) {
    const f = [];
    if (im.tipo === 'Terreno') {
      if (im.areaTerreno) f.push(['area', `${n2(im.areaTerreno)} m²`, 'de terreno']);
      if (im.frente && im.fundos) f.push(['medida', `${n2(im.frente)} × ${n2(im.fundos)} m`, 'frente e fundos']);
    } else {
      if (im.quartos) f.push(['cama', im.quartos, im.quartos === 1 ? 'quarto' : 'quartos']);
      if (im.banheiros) f.push(['banho', im.banheiros, im.banheiros === 1 ? 'banheiro' : 'banheiros']);
      if (im.areaConstruida) f.push(['area', `${n2(im.areaConstruida)} m²`, 'construídos']);
      else if (im.areaTerreno) f.push(['area', `${n2(im.areaTerreno)} m²`, 'de terreno']);
      if (im.vagas) f.push(['carro', im.vagas, im.vagas === 1 ? 'vaga' : 'vagas']);
    }
    return f;
  }
  const local = (im) => [im.bairro, im.cidade].filter(Boolean).join(', ');

  function cardImovel(im, { prioridade = false } = {}) {
    const capa = `imovel:${im.fotos[0]}`;
    const selos = [im.tipo, im.distanciaMar ? `${im.distanciaMar} m do mar` : ''].filter(Boolean);
    return `<li class="imovel" data-imovel="${im.id}" data-cidade="${esc(im.cidade)}" data-tipo="${esc(im.grupo)}">
  <article>
    <a class="imovel-foto" href="${esc(im.url)}" data-abrir-imovel="${im.id}" tabindex="-1" aria-hidden="true">
      ${img(capa, { alt: `${im.titulo}, ${local(im)}`, sizes: '(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw', prioridade })}
      <span class="imovel-selos">${selos.map((s) => `<span>${esc(s)}</span>`).join('')}</span>
    </a>
    <div class="imovel-corpo">
      <p class="imovel-local">${icone('pin')}${esc(local(im))}</p>
      <h3 class="imovel-nome">${esc(im.titulo)}</h3>
      <ul class="imovel-ficha" role="list">${ficha(im).map(([ic, v, r]) => `<li>${icone(ic)}<span><strong>${v}</strong> ${r}</span></li>`).join('')}</ul>
      <div class="imovel-rodape">
        <p class="imovel-preco">${preco(im.preco)}${im.entrada ? `<small>ou entrada de ${preco(im.entrada)}</small>` : ""}</p>
        <div class="imovel-botoes">
          <a class="btn-icone" ${attrWhats('card_imovel', `Olá! Vi no site da Markan Imóveis o imóvel "${im.titulo}" (${local(im)}${im.codigo ? `, código ${im.codigo}` : ''}) e gostaria de mais informações.`)} data-imovel="${im.id}">${icone('whatsapp')}<span class="sr">Chamar no WhatsApp sobre ${esc(im.titulo)}</span></a>
          <a class="btn btn-contorno btn-pequeno" href="${esc(im.url)}" data-abrir-imovel="${im.id}">Ver detalhes<span class="sr">: ${esc(im.titulo)}</span></a>
        </div>
      </div>
    </div>
  </article>
</li>`;
  }

  // Dados que o JavaScript usa para abrir o imóvel sem sair da página
  function dadosImoveis(lista, { semValor = false } = {}) {
    const d = lista.map((im) => ({
      id: im.id, codigo: im.codigo, titulo: im.titulo, local: local(im), tipo: im.tipo, cidade: im.cidade, preco: semValor ? null : im.preco, precoTxt: semValor ? 'Consulte o valor' : preco(im.preco), semValor,
      distancia: im.distanciaMar, url: im.url,
      ficha: ficha(im).map(([, v, r]) => `${v} ${r}`).concat(im.tipo !== 'Terreno' && im.areaTerreno && im.areaConstruida ? [`${n2(im.areaTerreno)} m² de terreno`] : []),
      caracteristicas: im.caracteristicas.slice(0, 12),
      descricao: (semValor ? im.descricao.split('\n').filter((l) => !/R\$|^\W*(valor|entrada|restante)\b|\d{2,3}\.\d{3},\d{2}/i.test(l)).join('\n') : im.descricao).slice(0, 1400),
      fotos: im.fotos.filter((f) => IMG.imoveis[f]).slice(0, 8).map((f) => {
        const t = fontes(`imovel:${f}`);
        return { s: t.map((x) => `/${x.arquivo} ${x.w}w`).join(', '), src: `/${t.at(-1).arquivo}`, w: t.at(-1).w, h: t.at(-1).h };
      })
    }));
    return `<script type="application/json" id="dados-imoveis">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;
  }

  function dialogoImovel() {
    return `<dialog class="ficha" id="ficha-imovel" aria-labelledby="ficha-titulo" data-ficha>
  <div class="ficha-caixa">
    <button class="ficha-fechar" type="button" data-ficha-fechar>${icone('fechar')}<span class="sr">Fechar</span></button>
    <div class="ficha-galeria">
      <div class="ficha-fotos" data-ficha-fotos tabindex="0" aria-label="Fotos do imóvel"></div>
      <button class="ficha-nav ficha-ant" type="button" data-ficha-ant>${icone('anterior')}<span class="sr">Foto anterior</span></button>
      <button class="ficha-nav ficha-prox" type="button" data-ficha-prox>${icone('proximo')}<span class="sr">Próxima foto</span></button>
      <p class="ficha-contador" data-ficha-contador aria-live="polite"></p>
    </div>
    <div class="ficha-info">
      <p class="imovel-local" data-ficha-local></p>
      <h2 id="ficha-titulo" data-ficha-titulo></h2>
      <p class="ficha-preco" data-ficha-preco></p>
      <ul class="ficha-dados" role="list" data-ficha-dados></ul>
      <div class="ficha-acoes">
        <a class="btn btn-ouro btn-largo" href="#" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="ficha_imovel" data-ficha-whats>${icone('whatsapp')}Quero saber mais deste imóvel</a>
        <a class="btn btn-contorno btn-largo" href="#" target="_blank" rel="noopener" data-evento="whatsapp_click" data-posicao="ficha_agendar_visita" data-ficha-visita>Agendar uma visita</a>
        <a class="link-sutil" href="#" target="_blank" rel="noopener" data-ficha-url>Ver o anúncio completo no site da Markan</a>
      </div>
      <div class="ficha-descricao" data-ficha-descricao></div>
      <ul class="ficha-carac" role="list" data-ficha-carac></ul>
      <p class="ficha-codigo" data-ficha-codigo></p>
    </div>
  </div>
</dialog>`;
  }

  function listagem({ lista, cabeca, vazio, filtrosCidade = true, filtrosTipo = false, trilha = null, intro = '', contextoLead = '' }) {
    const cidades = [...new Set(lista.map((i) => i.cidade))];
    const tipos = [...new Set(lista.map((i) => i.grupo))];
    const chips = (nome, rotulo, valores) => valores.length > 1 ? `<fieldset class="filtro"><legend>${rotulo}</legend>
      <label class="chip"><input type="radio" name="${nome}" value="" checked><span>Todos</span></label>
      ${valores.map((v) => `<label class="chip"><input type="radio" name="${nome}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('')}</fieldset>` : '';
    const filtros = (filtrosTipo ? chips('tipo', 'Tipo', tipos) : '') + (filtrosCidade ? chips('cidade', 'Cidade', cidades) : '');
    return `<section class="secao listagem" id="imoveis" aria-labelledby="imoveis-titulo">
  <div class="container">
    ${trilha ? migalhas(trilha) : ''}
    <div class="secao-cabeca"><h2 id="imoveis-titulo">${esc(cabeca)}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}</div>
    ${lista.length ? `${filtros ? `<form class="filtros" data-filtros aria-label="Filtrar imóveis">${filtros}</form><p class="filtros-total" aria-live="polite" data-filtros-total>${plural(lista.length, 'imóvel encontrado', 'imóveis encontrados')}</p>` : ''}
    <ul class="imoveis-grade" role="list">${lista.map((im, i) => cardImovel(im) + (i === Math.min(5, lista.length - 1) ? cartaoLead(contextoLead) : '')).join('')}</ul>` : `<div class="vazio">
      <p>${esc(vazio)}</p>
      <div class="vazio-acoes"><a class="btn btn-primario" href="#contato">Deixar meus dados</a><a class="btn btn-contorno" ${attrWhats('listagem_vazia')}>${icone('whatsapp')}Chamar no WhatsApp</a></div>
    </div>`}
  </div>
</section>`;
  }

  /* ---------- sobre ---------- */
  function sobre() {
    const S = T.sobre;
    const { lat, lng } = E.endereco;
    return `<section class="sobre" id="sobre" aria-labelledby="sobre-titulo">
  <div class="sobre-palco">
    <div class="container"><div class="sobre-texto">
      <h2 id="sobre-titulo">${esc(S.titulo)}</h2>
      ${S.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('')}
      <p class="sobre-endereco">${icone('pin')}<span><strong>${esc(E.endereco.rua)}</strong>${esc(E.endereco.cidade)}/${esc(E.endereco.uf)}</span></p>
      <div class="sobre-acoes">
        <a class="btn btn-ouro" ${attrWhats('sobre')}>${icone('whatsapp')}${esc(S.botao)}</a>
        <a class="btn btn-contorno" href="${E.endereco.mapa}" target="_blank" rel="noopener" data-evento="mapa_click" data-posicao="sobre">${icone('pin')}Como chegar</a>
      </div>
    </div></div>
    <div class="sobre-mapa">
      <iframe data-mapa="https://maps.google.com/maps?q=${lat},${lng}&amp;z=16&amp;hl=pt-BR&amp;output=embed" title="Mapa da sede da Markan Imóveis, ${esc(E.endereco.rua)}, ${esc(E.endereco.cidade)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>
  </div>
</section>`;
  }

  /* ---------- chamadas de venda: cards sobre a base do vídeo ---------- */
  function ofertas(O) {
    return `<section class="ofertas" id="oportunidades" aria-labelledby="ofertas-titulo">
  <h2 class="sr" id="ofertas-titulo">${esc(O.titulo)}</h2>
  <ul class="container ofertas-lista" role="list">${O.itens.map((o, i) => {
      const acao = o.whatsapp ? attrWhats(`oferta_${i + 1}`, o.whatsapp) : `href="${o.link}" data-evento="oferta_click" data-posicao="oferta_${i + 1}"`;
      return `<li class="oferta">
      <span class="oferta-ico">${icone(o.icone)}</span>
      <h3>${esc(o.titulo)}</h3>
      <p>${esc(o.texto)}</p>
      <a class="link" ${acao}>${esc(o.botao)}</a>
    </li>`;
    }).join('')}</ul>
</section>`;
  }

  /* ---------- destaques: carrossel com terrenos e casas, sem valor ---------- */
  function cardDestaque(im) {
    const ref = `"${im.titulo}" (${local(im)}${im.codigo ? `, código ${im.codigo}` : ''})`;
    const casa = im.tipo !== 'Terreno';
    const medidas = [casa && im.areaConstruida ? [im.areaConstruida, 'construídos'] : null, im.areaTerreno ? [im.areaTerreno, 'de terreno'] : null].filter(Boolean);
    const selos = [im.tipo, im.distanciaMar ? `${im.distanciaMar} m do mar` : ''].filter(Boolean);
    return `<li class="imovel slide destaque" data-imovel="${im.id}">
  <article>
    <a class="imovel-foto" href="${esc(im.url)}" data-abrir-imovel="${im.id}" tabindex="-1" aria-hidden="true">
      ${img(`imovel:${im.fotos[0]}`, { alt: `${im.titulo}, ${local(im)}`, sizes: '(min-width: 700px) 420px, 90vw' })}
      <span class="imovel-selos">${selos.map((s) => `<span>${esc(s)}</span>`).join('')}</span>
    </a>
    <div class="imovel-corpo">
      <p class="imovel-local">${icone('pin')}${esc(local(im))}</p>
      <h3 class="imovel-nome">${esc(im.titulo)}</h3>
      <ul class="destaque-medidas" role="list">${medidas.map(([v, r]) => `<li><strong>${n2(v)} m²</strong> ${r}</li>`).join('')}</ul>
      <div class="destaque-acoes">
        <a class="btn btn-ouro" ${attrWhats('destaque_valor', `Olá! Vi no site da Markan Imóveis o imóvel ${ref} e quero saber o valor e as condições.`)} data-imovel="${im.id}">${icone('whatsapp')}Quero saber o valor<span class="sr"> de ${esc(im.titulo)}</span></a>
        <a class="btn btn-contorno btn-pequeno" href="${esc(im.url)}" data-abrir-imovel="${im.id}">Ver fotos<span class="sr"> de ${esc(im.titulo)}</span></a>
        <a class="btn btn-contorno btn-pequeno" ${attrWhats('destaque_visita', `Olá! Gostaria de agendar uma visita ao imóvel ${ref}, que vi no site da Markan Imóveis.`)} data-imovel="${im.id}">Agendar visita<span class="sr"> a ${esc(im.titulo)}</span></a>
      </div>
    </div>
  </article>
</li>`;
  }
  function carrosselDestaques({ titulo: h2, texto, lista, botoes }) {
    return `<section class="secao carrossel" id="destaques" aria-labelledby="destaques-titulo" aria-roledescription="carrossel" data-carrossel>
  <div class="container carrossel-cabeca">
    <div><h2 id="destaques-titulo">${esc(h2)}</h2><p>${esc(texto)}</p></div>
    <div class="carrossel-controles">
      <button class="carrossel-btn" type="button" data-carrossel-pausa aria-pressed="false">${icone('pausar')}<span class="sr">Pausar troca automática</span></button>
      <button class="carrossel-btn" type="button" data-carrossel-ant>${icone('anterior')}<span class="sr">Imóveis anteriores</span></button>
      <button class="carrossel-btn" type="button" data-carrossel-prox>${icone('proximo')}<span class="sr">Próximos imóveis</span></button>
    </div>
  </div>
  <div class="carrossel-trilho" role="group" tabindex="0" aria-label="${esc(h2)}" data-carrossel-trilho><ul class="carrossel-fila" role="list">${lista.map(cardDestaque).join('')}</ul></div>
  <div class="container carrossel-base">
    ${botoes.map(([t, u]) => `<a class="btn btn-primario" href="${u}">${esc(t)}</a>`).join('')}
  </div>
</section>`;
  }

  /* ---------- faixa dourada com chamada para contato ---------- */
  function faixaCta(F) {
    return `<section class="faixa" aria-labelledby="faixa-titulo">
  <div class="container faixa-linha">
    <div class="faixa-texto"><h2 id="faixa-titulo">${esc(F.titulo)}</h2><p>${esc(F.texto)}</p></div>
    <div class="faixa-acoes">
      <a class="btn btn-escuro" ${attrWhats('faixa', F.mensagem)}>${icone('whatsapp')}${esc(F.botao)}</a>
      <a class="btn btn-escuro-contorno" href="tel:${E.telefone}" data-evento="phone_click" data-posicao="faixa">${icone('telefone')}Ligar agora</a>
    </div>
  </div>
</section>`;
  }

  /* ---------- regiões: painéis que abrem ao passar o mouse ---------- */
  function regioes(R, porCidade) {
    return `<section class="secao regioes" id="regioes" aria-labelledby="regioes-titulo">
  <div class="container">
    <div class="secao-cabeca"><h2 id="regioes-titulo">${esc(R.titulo)}</h2><p>${esc(R.texto)}</p></div>
    <ul class="regioes-paineis" role="list">${T.regioes.filter((r) => r.ativo).map((r) => `<li class="painel"${r.foco ? ` style="--foco: ${r.foco}"` : ''}>
      <a href="/regioes/${r.slug}/" data-evento="regiao_click" data-regiao="${r.slug}">
        ${img(r.painel ?? r.foto, { alt: r.painel ? '' : r.alt, sizes: r.painel ? '(min-width: 900px) 1750px, 900px' : '(min-width: 900px) 55vw, 110vw' })}
        <span class="painel-texto"><strong>${esc(r.cidade)}</strong><span class="painel-mais"><span>${esc(r.texto)}</span><span class="painel-link">Ver ${plural(porCidade[r.cidade] || 0, 'imóvel', 'imóveis')}</span></span></span>
      </a></li>`).join('')}</ul>
  </div>
</section>`;
  }

  /* ---------- depoimentos (só aparece com avaliações reais) ---------- */
  function depoimentos(lista) {
    if (!lista.length) return '';
    const estrelas = (n) => `<span class="estrelas" role="img" aria-label="${n} de 5 estrelas">${Array.from({ length: 5 }, (_, i) => `<span class="${i < n ? 'cheia' : ''}">${icone('estrela')}</span>`).join('')}</span>`;
    return `<section class="secao depoimentos" id="depoimentos" aria-labelledby="depoimentos-titulo">
  <div class="container">
    ${titulo('depoimentos', T.depoimentos.titulo)}
    <ul class="dep-grade" role="list">${lista.map((d) => `<li><figure>${estrelas(d.nota)}<blockquote><p>${esc(d.texto)}</p></blockquote><figcaption>${esc(d.nome)}${d.fonte ? `<span>${esc(d.fonte)}</span>` : ''}</figcaption></figure></li>`).join('')}</ul>
    ${E.perfilGoogle ? `<p class="dep-link"><a class="btn btn-contorno" href="${esc(E.perfilGoogle)}" target="_blank" rel="noopener">Ver todas as avaliações no Google</a></p>` : ''}
  </div>
</section>`;
  }

  /* ---------- contato / formulário final ---------- */
  function contato({ tipo = '', cidade = '' } = {}) {
    const F = T.formulario;
    return `<section class="contato" id="contato" aria-labelledby="contato-titulo">
  <div class="contato-lado">
    ${img(F.foto, { alt: '', sizes: '(min-width: 900px) 50vw, 100vw', classe: 'contato-foto' })}
    <div class="contato-texto">
      <h2 id="contato-titulo">${esc(F.titulo)}</h2>
      <p>${esc(F.texto)}</p>
      <ul class="contato-canais" role="list">
        <li><a ${attrWhats('contato')}>${icone('whatsapp')}<span><small>WhatsApp e telefone</small>${E.whatsappTexto}</span></a></li>
        <li><a href="${E.endereco.mapa}" target="_blank" rel="noopener">${icone('pin')}<span><small>Sede</small>${E.endereco.rua}, ${E.endereco.cidade}</span></a></li>
      </ul>
    </div>
  </div>
  <div class="contato-form">${formulario({ id: 'contato', posicao: 'contato', tipo, cidade })}</div>
</section>`;
  }

  /* ---------- rodapé ---------- */
  function rodape() {
    const ano = new Date().getFullYear();
    const paginas = [['Imóveis no litoral', '/imoveis-no-litoral/'], ['Casas', '/casas/'], ['Apartamentos', '/apartamentos/'], ['Terrenos', '/terrenos/'], ['Imóveis perto do mar', '/imoveis-frente-mar/'], ['Alto padrão', '/imoveis-alto-padrao/']];
    const regs = T.regioes.filter((r) => r.ativo).map((r) => [r.cidade, `/regioes/${r.slug}/`]);
    const lista = (itens) => `<ul role="list">${itens.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul>`;
    return `<footer class="rodape">
  <div class="container">
    <div class="rodape-topo">
      <img src="/img/marca/logo-markan-400.webp" width="200" height="106" alt="Markan Imóveis" loading="lazy">
      <address class="rodape-contato">
        <a href="${E.endereco.mapa}" target="_blank" rel="noopener">${E.endereco.rua}, ${E.endereco.cidade}/${E.endereco.uf}${E.endereco.cep ? `, ${E.endereco.cep}` : ''}</a>
        <a href="tel:${E.telefone}" data-evento="phone_click" data-posicao="rodape">${E.telefoneTexto}</a>
        <a href="mailto:${E.email}">${E.email}</a>
        ${E.horario.length ? `<span>${E.horario.map(esc).join('<br>')}</span>` : ''}
      </address>
      <div class="rodape-redes">
        <a ${attrWhats('rodape')}>${icone('whatsapp')}<span class="sr">WhatsApp da Markan Imóveis</span></a>
        ${E.redes.instagram ? `<a href="${E.redes.instagram}" target="_blank" rel="noopener">${icone('instagram')}<span class="sr">Instagram da Markan Imóveis</span></a>` : ''}
        ${E.redes.facebook ? `<a href="${E.redes.facebook}" target="_blank" rel="noopener">${icone('facebook')}<span class="sr">Facebook da Markan Imóveis</span></a>` : ''}
      </div>
    </div>
    <div class="rodape-links">
      <nav aria-label="Imóveis"><h2 class="rodape-titulo">Imóveis</h2>${lista(paginas)}</nav>
      <nav aria-label="Buscas por cidade"><h2 class="rodape-titulo">Buscas por cidade</h2>${lista(BUSCAS.map((b) => [b.rotulo, b.url]))}</nav>
      <nav aria-label="Regiões"><h2 class="rodape-titulo">Regiões</h2>${lista(regs)}</nav>
    </div>
    <div class="rodape-base">
      <p>© ${ano} ${esc(E.nome)}. ${esc(E.creci)}</p>
      <p><a href="/politica-de-privacidade/">Política de privacidade</a><button class="link-botao" type="button" data-consentimento-abrir>Preferências de cookies</button></p>
    </div>
  </div>
</footer>`;
  }

  /* ---------- flutuantes ---------- */
  const whatsFlutuante = () => `<a class="whats-flutuante" ${attrWhats('botao_flutuante')} data-whats-flutuante><svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg><span class="sr">Falar com a Markan no WhatsApp</span></a>`;
  const consentimento = () => I.PEDIR_CONSENTIMENTO ? `<div class="consentimento" role="region" aria-label="Preferências de cookies" hidden data-consentimento>
  <p>Usamos cookies para medir visitas e anúncios. Você escolhe se aceita. <a href="/politica-de-privacidade/#cookies">Saiba mais</a></p>
  <div class="consentimento-acoes"><button class="btn btn-contorno btn-pequeno" type="button" data-consentimento="nao">Recusar</button><button class="btn btn-primario btn-pequeno" type="button" data-consentimento="sim">Aceitar</button></div>
</div>` : '';

  return { heroVideo, ofertas, carrosselDestaques, faixaCta, regioes, definirBuscas, buscasRelacionadas, faq, faqLD, maior, fontes, linkWhats, cabecalho, hero, dadosImoveis, dialogoImovel, listagem, sobre, depoimentos, contato, rodape, whatsFlutuante, consentimento };
}
