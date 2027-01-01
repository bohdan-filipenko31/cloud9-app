// Local dev server for the app: npm start  (or: node scripts/serve.mjs)
//   http://localhost:5173/  → app/index.html, exactly what phones get
//   http://localhost:5173/preview  → the same app inside a phone frame (npm run preview opens it)
// No caching, so a page reload always shows your latest edits.
// Open it at a phone-sized window (or DevTools device mode) — the UI is made for phones.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { exec } from 'node:child_process';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../app/', import.meta.url));
const preview = fileURLToPath(new URL('../preview/index.html', import.meta.url));
const previewDir = fileURLToPath(new URL('../preview/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
};
const port = Number(process.env.PORT || 5173);

http.createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const isPreview = path === `${sep}preview`;
  // /preview/<name> → preview/<name>.html: design concepts shown next to the app, not shipped
  const concept = !isPreview && path.startsWith(`${sep}preview${sep}`) && join(previewDir, path.slice(9) + '.html');
  const file = isPreview ? preview : concept || join(root, path.endsWith('/') || path.endsWith(sep) ? path + 'index.html' : path);
  if (!isPreview && !file.startsWith(concept ? previewDir : root)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => {
  console.log(`Cloud 9 → http://localhost:${port}`);
  if (process.argv.includes('--preview')) {
    const url = `http://localhost:${port}/preview`;
    console.log(`Phone preview → ${url}`);
    const opener = { darwin: 'open', win32: 'start ""' }[process.platform] || 'xdg-open';
    exec(`${opener} ${url}`);
  }
});
