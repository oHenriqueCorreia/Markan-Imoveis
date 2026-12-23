/* Importa os imóveis publicados no site oficial (markanimoveis.com.br) para dados/imoveis.json
   e baixa as fotos para fontes/imoveis/ (originais, fora do site publicado).

   Uso:  node ferramentas/importar-imoveis.mjs
   Depois: node ferramentas/imagens.mjs  (gera os WebP)  e  node ferramentas/build.mjs

   Só entram dados que estão publicados no anúncio oficial. Nada é inventado: campo vazio fica null. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEM = 'https://markanimoveis.com.br';
const SAIDA = path.join(RAIZ, 'dados', 'imoveis.json');
const FOTOS = path.join(RAIZ, 'fontes', 'imoveis');
const FOTOS_POR_IMOVEL = 8;
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'pt-BR'
};

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', ordm: 'º', ordf: 'ª', sup2: '²', deg: '°', middot: '·', hellip: '…', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
const ACENTOS = { acute: '́', grave: '̀', circ: '̂', tilde: '̃', uml: '̈', cedil: '̧' };
function decodificar(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-zA-Z])(acute|grave|circ|tilde|uml|cedil);/g, (_, l, a) => (l + ACENTOS[a]).normalize('NFC'))
    .replace(/&([a-z0-9]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}
// Remove emojis e símbolos decorativos (a interface não usa emojis)
const semEmoji = (s) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}\u{2B1B}\u{25AA}\u{25AB}\u{25FE}\u{25FD}]/gu, '').replace(/[ \t]+/g, ' ').trim();
const texto = (html) => semEmoji(decodificar(html.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' '))).replace(/\s*\n\s*/g, '\n').trim();

async function baixar(url, tentativas = 3) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: HEADERS });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r;
    } catch (e) {
      if (i >= tentativas) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 800 * i));
    }
  }
}

const num = (s) => {
  if (s == null) return null;
  const m = String(s).replace(/\./g, '').replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
};

function distanciaDoMar(t) {
  // Só usa a distância quando o próprio anúncio informa: "a 50 metros do mar", "130m da praia"
  const m = t.toLowerCase().match(/(\d{1,4}(?:[.,]\d+)?)\s*(m|metros|km)\b[^.\n]{0,12}?\b(do|da|até o|ate o|até a)\s+(mar|praia|beira[- ]mar)/);
  if (!m) return null;
  const v = num(m[1]);
  return m[2] === 'km' ? Math.round(v * 1000) : v;
}

function campo(html, rotulo) {
  const re = new RegExp(`<p class="[^"]*"[^>]*>\\s*${rotulo}:\\s*<br\\s*/?>\\s*<span>([^<]*)</span>`, 'i');
  const m = html.match(re);
  return m ? decodificar(m[1]).trim() || null : null;
}
function outro(html, rotulo) {
  const re = new RegExp(`<span class="bold">\\s*${rotulo}:\\s*</span>([^<]*)</p>`, 'i');
  const m = html.match(re);
  return m ? decodificar(m[1]).trim() || null : null;
}

function analisar(html, url) {
  const id = Number(url.match(/\/imoveis\/(\d+)-/)[1]);
  const tituloBruto = html.match(/<p class="nome-imovel">([\s\S]*?)<\/p>/)?.[1] ?? '';
  const titulo = texto(tituloBruto);
  const precoTxt = html.match(/<p class="preco-imovel">([\s\S]*?)<\/p>/)?.[1];
  const preco = precoTxt && /R\$/.test(precoTxt) ? num(precoTxt.replace(/R\$\s*/, '').replace(/,\d{2}\b/, '')) : null;
  const desc = html.match(/<meta name="description" content="([\s\S]*?)"\s*\/?>/)?.[1] ?? '';
  const descricao = texto(desc);
  const bloco = html.split('id="caracteristicas"')[1]?.split('id="formulario"')[0] ?? '';
  const caracteristicas = [...bloco.matchAll(/<p class="item-caracteristica">([\s\S]*?)<\/p>/g)].map((m) => texto(m[1])).filter(Boolean);
  const fotos = [...new Set([...html.matchAll(new RegExp(`ger/f/imoveis/(${id}-\\d+)-W(?:OC)?\\.webp`, 'g'))].map((m) => m[1]))];
  const areaC = campo(html, 'Área Construída');
  const areaT = campo(html, 'Área do Terreno');
  return {
    id,
    codigo: outro(html, 'Código'),
    titulo,
    tipo: outro(html, 'Tipo Imóvel'),
    cidade: outro(html, 'Cidade'),
    bairro: outro(html, 'Bairro'),
    preco: preco && preco > 1000 ? preco : null,
    quartos: num(campo(html, 'Quartos')),
    suites: num(campo(html, 'Suítes')),
    banheiros: num(campo(html, 'Banheiros')),
    vagas: num(campo(html, 'Garagem')),
    areaConstruida: num(areaC),
    areaTerreno: num(areaT),
    frente: num(campo(html, 'Frente')),
    fundos: num(campo(html, 'Fundos')),
    distanciaMar: distanciaDoMar(`${titulo}\n${descricao}`),
    caracteristicas,
    descricao,
    fotos,
    url
  };
}

async function main() {
  const urls = new Set();
  // A lista do site oficial é paginada (/imoveis/2/, /imoveis/3/...): lê todas as páginas
  const primeira = await (await baixar(`${ORIGEM}/imoveis/`)).text();
  const ultima = Math.max(1, ...[...primeira.matchAll(/\/imoveis\/(\d+)\/"/g)].map((m) => +m[1]));
  const paginas = ['/', '/imoveis/', ...Array.from({ length: ultima - 1 }, (_, k) => `/imoveis/${k + 2}/`)];
  for (const pagina of paginas) {
    const html = pagina === '/imoveis/' ? primeira : await (await baixar(ORIGEM + pagina)).text();
    for (const m of html.matchAll(/href="(https:\/\/markanimoveis\.com\.br\/imoveis\/\d+-[^"]+\/)"/g)) urls.add(m[1]);
    for (const m of html.matchAll(/href="(?:\.\.\/)?imoveis\/(\d+-[^"]+\/)"/g)) urls.add(`${ORIGEM}/imoveis/${m[1]}`);
  }
  console.log(`${urls.size} anúncios encontrados`);

  const lista = [...urls];
  const imoveis = [];
  let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (i < lista.length) {
      const url = lista[i++];
      try {
        const html = await (await baixar(url)).text();
        const im = analisar(html, url);
        if (im.titulo && im.fotos.length) imoveis.push(im);
        else console.warn('  sem título ou fotos:', url);
      } catch (e) { console.warn('  falhou:', e.message); }
    }
  }));
  imoveis.sort((a, b) => b.id - a.id);

  // Mantém ajustes manuais (destaque, titulo curto) feitos em dados/imoveis.json
  if (fs.existsSync(SAIDA)) {
    const antigos = new Map(JSON.parse(fs.readFileSync(SAIDA, 'utf8')).imoveis.map((x) => [x.id, x]));
    for (const im of imoveis) {
      const a = antigos.get(im.id);
      if (a?.ajustes) im.ajustes = a.ajustes;
    }
  }

  fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
  fs.writeFileSync(SAIDA, JSON.stringify({ origem: ORIGEM, importado_em: new Date().toISOString().slice(0, 10), imoveis }, null, 1));
  console.log(`${imoveis.length} imóveis gravados em dados/imoveis.json`);

  fs.mkdirSync(FOTOS, { recursive: true });
  const citadas = [...fs.readFileSync(path.join(RAIZ, 'config', 'conteudo.js'), 'utf8').matchAll(/'imovel:([\d-]+)'/g)].map((m) => m[1]);
  const fila = [...new Set(imoveis.flatMap((im) => im.fotos.slice(0, FOTOS_POR_IMOVEL)).concat(citadas))];
  let baixadas = 0, j = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (j < fila.length) {
      const f = fila[j++];
      const destino = path.join(FOTOS, `${f}.webp`);
      if (fs.existsSync(destino) && fs.statSync(destino).size > 0) continue;
      try {
        const r = await baixar(`${ORIGEM}/ger/f/imoveis/${f}-W.webp`);
        fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
        baixadas++;
      } catch (e) { console.warn('  foto falhou:', e.message); }
    }
  }));
  console.log(`${baixadas} fotos novas em fontes/imoveis/`);
}

main().catch((e) => { console.error(e); process.exit(1); });
