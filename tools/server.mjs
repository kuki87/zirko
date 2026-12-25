// Mali server za probu: npm start, pa http://localhost:8080
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, normalize, extname, sep } from 'node:path';

const root = fileURLToPath(new URL('../docs', import.meta.url)), port = +process.env.PORT || 8080;
const tip = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg' };
createServer(async (q, r) => {
  try {
    let f = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (f !== root && !f.startsWith(root + sep)) throw 0;
    if (f === root || f.endsWith(sep)) f = join(f, 'index.html');
    const d = await readFile(f); r.writeHead(200, { 'content-type': tip[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(d);
  } catch { r.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); r.end('Nema te stranice.'); }
}).listen(port, '127.0.0.1', () => console.log(`Igra radi na http://localhost:${port}  (Ctrl+C za kraj)`));
