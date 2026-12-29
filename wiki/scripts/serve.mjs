// Serves what `npm run send` would send, with the same headers and the same answers to a lost page: node scripts/serve.mjs [port]
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../dist');
const { headers, redirects } = JSON.parse(await readFile(join(import.meta.dirname, '../vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2', '.zip': 'application/zip', '.wasm': 'application/wasm' };
const isFile = (f) => stat(f).then((s) => s.isFile(), () => false);
const port = Number(process.argv[2] ?? 4321);
createServer(async (ask, answer) => {
  const path = decodeURIComponent(new URL(ask.url, 'http://x').pathname);
  for (const h of headers) if (new RegExp(`^${h.source}$`).test(path)) for (const { key, value } of h.headers) answer.setHeader(key, value);
  for (const r of redirects) {
    const m = new RegExp(`^${r.source}$`).exec(path);
    if (m) return answer.writeHead(308, { Location: encodeURI(r.destination.replace('$1', m[1] ?? '')) + new URL(ask.url, 'http://x').search }).end();
  }
  if (!path.endsWith('/') && !extname(path)) return answer.writeHead(308, { Location: `${path}/` }).end();
  const wanted = join(root, normalize(path), path.endsWith('/') ? 'index.html' : '');
  const found = wanted.startsWith(root) && (await isFile(wanted));
  const file = found ? wanted : join(root, '404.html');
  answer.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(await readFile(file));
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
