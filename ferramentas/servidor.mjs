/* Prévia local do site gerado:  node ferramentas/servidor.mjs   e abra http://localhost:8080/ */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const PORTA = Number(process.env.PORT) || 8080;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml' };

http.createServer((req, res) => {
  // Endpoint de teste: aponte LEAD_ENDPOINT para http://localhost:8080/__lead-teste e veja o lead no terminal
  if (req.method === 'POST' && req.url.startsWith('/__lead-teste')) {
    let corpo = '';
    req.on('data', (c) => (corpo += c));
    req.on('end', () => { console.log('LEAD RECEBIDO:', corpo); res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}'); });
    return;
  }
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let arq = path.join(RAIZ, p);
  if (!arq.startsWith(RAIZ)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(arq) && fs.statSync(arq).isDirectory()) arq = path.join(arq, 'index.html');
  if (!fs.existsSync(arq)) { res.writeHead(404, { 'Content-Type': TIPOS['.html'] }); fs.createReadStream(path.join(RAIZ, '404.html')).pipe(res); return; }
  const tam = fs.statSync(arq).size, tipo = TIPOS[path.extname(arq)] || 'application/octet-stream';
  const faixa = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (faixa) { // vídeos precisam de Range
    const ini = Number(faixa[1] || 0), fim = faixa[2] ? Number(faixa[2]) : tam - 1;
    res.writeHead(206, { 'Content-Type': tipo, 'Content-Range': `bytes ${ini}-${fim}/${tam}`, 'Accept-Ranges': 'bytes', 'Content-Length': fim - ini + 1 });
    fs.createReadStream(arq, { start: ini, end: fim }).pipe(res);
    return;
  }
  res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': tam, 'Accept-Ranges': 'bytes' });
  fs.createReadStream(arq).pipe(res);
}).listen(PORTA, () => console.log(`Prévia em http://localhost:${PORTA}/`));
