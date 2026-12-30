// Local only: serves design/ and saves rendered images into design/render/out/.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://localhost');
  if (q.method === 'POST' && u.pathname === '/save') {
    const name = path.basename(u.searchParams.get('name') || '');
    if (!/^[a-z0-9_-]+\.(webp|json)$/.test(name)) { r.writeHead(400).end(); return; }
    const parts = [];
    q.on('data', (c) => parts.push(c)).on('end', () => { fs.writeFileSync(path.join(out, name), Buffer.concat(parts)); r.writeHead(200).end('ok'); });
    return;
  }
  let p = decodeURIComponent(u.pathname);
  if (p.endsWith('/support.js')) p = '/render/preview-runtime.js';
  if (p.startsWith('/_blob/')) p = '/render/out/' + JSON.parse(fs.readFileSync(path.join(__dirname, 'blobs.json')))[p.slice(7)] + '.webp';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end('not found'); return; }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(f).pipe(r);
}).listen(4173, '127.0.0.1');
