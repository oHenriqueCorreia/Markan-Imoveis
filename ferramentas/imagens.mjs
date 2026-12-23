/* Gera as versões WebP otimizadas (vários tamanhos) a partir dos originais em fontes/.
   Precisa do ffmpeg no PATH.  Uso:  node ferramentas/imagens.mjs
   - fontes/litoral/*      ->  public/img/litoral/<nome>-<largura>.webp
   - fontes/imoveis/*      ->  public/img/imoveis/<foto>-<largura>.webp  (só as fotos usadas)
   Grava dados/imagens.json com largura e altura de cada arquivo (o build usa para srcset). */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (...p) => path.join(RAIZ, ...p);
const FOTOS_POR_IMOVEL = 8;
const LARGURAS_LITORAL = [640, 1280, 1920];
const LARGURAS_CAPA = [480, 800, 1200];
const LARGURAS_GALERIA = [800, 1200];

function dimensoes(arq) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', arq]).toString().trim();
  const [w, h] = out.split(',').map(Number);
  return { w, h };
}

function gerar(origem, destinoBase, larguras, qualidade = 74) {
  const { w: W, h: H } = dimensoes(origem);
  const saida = [];
  // Nunca amplia: usa só larguras menores ou iguais ao original (e o próprio original se for menor que a menor)
  const alvo = [...new Set(larguras.map((l) => Math.min(l, W)))];
  for (const w of alvo) {
    const h = Math.round((H * w) / W / 2) * 2;
    const arq = `${destinoBase}-${w}.webp`;
    if (!fs.existsSync(arq)) {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', origem, '-vf', `scale=${w}:${h}:flags=lanczos`, '-c:v', 'libwebp', '-quality', String(qualidade), '-compression_level', '6', arq]);
    }
    saida.push({ arquivo: path.relative(r('public'), arq).split(path.sep).join('/'), w, h });
  }
  return saida;
}

const manifesto = { litoral: {}, imoveis: {} };

// Litoral, sede e regiões
fs.mkdirSync(r('public/img/litoral'), { recursive: true });
for (const f of fs.readdirSync(r('fontes/litoral'))) {
  const nome = f.replace(/\.[^.]+$/, '');
  manifesto.litoral[nome] = gerar(r('fontes/litoral', f), r('public/img/litoral', nome), LARGURAS_LITORAL, 72);
  process.stdout.write('.');
}

// Imóveis: capa em 3 tamanhos, demais fotos em 2
const { imoveis } = JSON.parse(fs.readFileSync(r('dados/imoveis.json'), 'utf8'));
fs.mkdirSync(r('public/img/imoveis'), { recursive: true });
for (const im of imoveis) {
  im.fotos.slice(0, FOTOS_POR_IMOVEL).forEach((foto, i) => {
    const orig = r('fontes/imoveis', `${foto}.webp`);
    if (!fs.existsSync(orig)) return;
    manifesto.imoveis[foto] = gerar(orig, r('public/img/imoveis', foto), i === 0 ? LARGURAS_CAPA : LARGURAS_GALERIA);
  });
  process.stdout.write('.');
}

// Fotos de imóveis citadas em config/conteudo.js (cards de categoria, regiões, topo das páginas)
const citadas = [...fs.readFileSync(r('config/conteudo.js'), 'utf8').matchAll(/'imovel:([\d-]+)'/g)].map((m) => m[1]);
for (const foto of new Set(citadas)) {
  const orig = r('fontes/imoveis', `${foto}.webp`);
  if (manifesto.imoveis[foto] || !fs.existsSync(orig)) continue;
  manifesto.imoveis[foto] = gerar(orig, r('public/img/imoveis', foto), LARGURAS_CAPA);
}

fs.writeFileSync(r('dados/imagens.json'), JSON.stringify(manifesto, null, 1));
console.log(`\n${Object.keys(manifesto.litoral).length} imagens do litoral e ${Object.keys(manifesto.imoveis).length} fotos de imóveis prontas.`);
