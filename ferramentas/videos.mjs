/* Monta os vídeos de fundo (topo e "estilo de vida") a partir dos trechos em fontes/videos/.
   Uso:  node ferramentas/videos.mjs        (precisa do ffmpeg no PATH)

   Saída em public/video/:  <nome>.mp4 (1920x1080), <nome>-m.mp4 (1280x720, celular)
   e o pôster em fontes/litoral/<nome>-poster.jpg (vira WebP no  node ferramentas/imagens.mjs).

   Trechos atuais: bancos gratuitos com licença comercial e sem atribuição obrigatória
   (Pexels e Coverr; lista em fontes/videos/CREDITOS.md). Quando a Markan mandar filmagem
   própria de drone das praias, salve o trecho em fontes/videos/ e troque o nome aqui. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const r = (...p) => path.join(RAIZ, ...p);

const MONTAGENS = {
  // Topo: ondas vistas de cima, drone sobre a arrebentação, ondas de novo. Fecha voltando ao 1º quadro (loop sem pulo).
  'topo-litoral': {
    trechos: [['ondas-de-cima-1', 1, 7], ['drone-arrebentacao', 0, 6.5], ['ondas-de-cima-2', 0, 7]],
    volta: ['ondas-de-cima-1', 0, 1],
    cor: 'eq=contrast=1.05:saturation=0.92:gamma=0.98,colorbalance=rs=0.02:bs=-0.02'
  },
  // Estilo de vida: casa com vista para o mar, varanda, caminhada na areia, pôr do sol.
  'estilo-de-vida': {
    trechos: [['sala-vista-mar', 1, 5], ['varanda-vista-mar', 0, 5], ['casal-areia', 0, 5], ['casal-por-do-sol', 0, 5.5]],
    volta: ['sala-vista-mar', 0, 1],
    cor: 'eq=contrast=1.04:saturation=0.95,colorbalance=rs=0.03:gs=0.01:bs=-0.03'
  }
};
const TRANSICAO = 1; // segundos de fusão entre trechos

function montar(nome, { trechos, volta, cor }) {
  const lista = [...trechos, volta];
  const entradas = lista.flatMap(([arq, ini, dur]) => ['-ss', String(ini), '-t', String(dur), '-i', r('fontes/videos', `${arq}.mp4`)]);
  const prep = lista.map((_, i) => `[${i}:v]fps=30,scale=1920:1080,setsar=1,format=yuv420p[v${i}]`).join(';');
  let cadeia = '', anterior = 'v0', acumulado = lista[0][2];
  for (let i = 1; i < lista.length; i++) {
    const saida = i === lista.length - 1 ? 'mont' : `x${i}`;
    const dur = i === lista.length - 1 ? TRANSICAO : lista[i][2];
    cadeia += `;[${anterior}][v${i}]xfade=transition=fade:duration=${TRANSICAO}:offset=${(acumulado - TRANSICAO).toFixed(3)}[${saida}]`;
    acumulado += dur - TRANSICAO;
    anterior = saida;
  }
  const filtro = `${prep}${cadeia};[mont]${cor},split=2[a][b];[b]scale=1280:720:flags=lanczos[m]`;
  const x264 = (taxa) => ['-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', taxa, '-bufsize', '6M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', '-an'];
  fs.mkdirSync(r('public/video'), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...entradas, '-filter_complex', filtro,
    '-map', '[a]', ...x264('3.2M'), r('public/video', `${nome}.mp4`),
    '-map', '[m]', ...x264('1.5M'), r('public/video', `${nome}-m.mp4`)]);
  // Pôster = primeiro quadro (igual ao último, por causa da volta), em alta qualidade
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', r('public/video', `${nome}.mp4`), '-frames:v', '1', '-q:v', '2', r('fontes/litoral', `${nome}-poster.jpg`)]);
  const kb = (f) => Math.round(fs.statSync(r('public/video', f)).size / 1024);
  console.log(`${nome}: ${acumulado.toFixed(1)} s, ${kb(`${nome}.mp4`)} KB (desktop), ${kb(`${nome}-m.mp4`)} KB (celular)`);
}

for (const [nome, cfg] of Object.entries(MONTAGENS)) montar(nome, cfg);
