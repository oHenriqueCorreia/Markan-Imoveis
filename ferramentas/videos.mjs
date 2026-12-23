/* Monta o vídeo de fundo do topo com as cenas de drone da própria Markan (Balneário Gaivota).
   Uso:  node ferramentas/videos.mjs        (precisa do ffmpeg no PATH)

   As cenas vêm dos vídeos verticais do Capão Bonito. Eles têm legenda gravada, então cada cena
   usa só a faixa sem legenda (y = onde começa o recorte, em pixels do original 1080x1920).
   Saída: public/video/orla-gaivota.mp4 (computador), orla-gaivota-m.mp4 (celular, em pé)
   e os pôsteres em fontes/litoral/ (viram WebP no  node ferramentas/imagens.mjs). */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const r = (...p) => path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ...p);
const ORIGEM = process.env.VIDEOS_MARKAN || 'D:/MEU SERVIDOR/FERRAMENTAS IA/Tratamentos de Audio/01 - Originais';
const V1 = 'Capão Bonito - vídeo pronto .mov', V2 = 'Capão Bonito 2 - vídeo pronto .mov', V3 = 'Capão Bonito - vídeo pronto  (1).mov';

// [arquivo, início, duração, lentidão, recorte desktop y, recorte celular "largura:altura:x:y"]
const CENAS = [
  [V1, 13.9, 1.85, 2.2, 330, '1040:1210:20:30'],  // orla e calçadão
  [V3, 13.45, 1.5, 2.6, 610, '1040:1210:20:30'],  // mar, dunas e passarela
  [V3, 30.15, 3.6, 1.3, 470, '1040:1210:20:30'],  // terrenos com o mar ao fundo
  [V2, 11.4, 2.0, 2.0, 1150, '808:940:136:976'],  // costa vista do alto
  [V3, 25.4, 1.9, 2.2, 610, '1040:1210:20:30']   // acesso à praia
];
const FUSAO = 0.8;

async function montar(nome, w, h, recorte, taxa) {
  const cenas = [...CENAS, CENAS[0]];                       // volta à 1ª cena: o loop não dá pulo
  const entradas = cenas.flatMap(([a, i, d]) => ['-ss', `${i}`, '-t', `${d}`, '-i', path.join(ORIGEM, a)]);
  const dur = cenas.map(([, , d, l], i) => (i === cenas.length - 1 ? FUSAO : d * l));
  let f = cenas.map((c, i) => `[${i}:v]crop=${recorte(c)},setpts=${c[3]}*(PTS-STARTPTS),minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=${w}:${h}:flags=lanczos,setsar=1,trim=0:${dur[i].toFixed(3)},setpts=PTS-STARTPTS,format=yuv420p[v${i}]`).join(';');
  let ant = 'v0', t = dur[0];
  for (let i = 1; i < cenas.length; i++) {
    f += `;[${ant}][v${i}]xfade=transition=fade:duration=${FUSAO - 0.05}:offset=${(t - FUSAO).toFixed(3)}[x${i}]`;
    t += dur[i] - FUSAO; ant = `x${i}`;
  }
  f += `;[${ant}]trim=${FUSAO}:${(t).toFixed(3)},setpts=PTS-STARTPTS,unsharp=5:5:0.5,eq=contrast=0.97:saturation=0.95[s]`;
  const saida = r('public/video', `${nome}.mp4`);
  await exec('ffmpeg', ['-v', 'error', '-y', ...entradas, '-filter_complex', f, '-map', '[s]', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-maxrate', taxa, '-bufsize', '3M', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida]);
  await exec('ffmpeg', ['-v', 'error', '-y', '-i', saida, '-frames:v', '1', '-q:v', '2', r('fontes/litoral', `${nome}-poster.jpg`)]);
  console.log(`${nome}: ${(t - FUSAO).toFixed(1)} s, ${Math.round(fs.statSync(saida).size / 1024)} KB`);
}

fs.mkdirSync(r('public/video'), { recursive: true });
await Promise.all([
  montar('orla-gaivota', 1600, 900, ([, , , , y]) => `1080:608:0:${y}`, '3.2M'),
  montar('orla-gaivota-m', 720, 838, ([, , , , , m]) => m, '1.1M')
]);
