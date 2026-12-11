import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.cwd(), process.argv[2] || 'src');
const port = Number(process.env.PORT || 4173);
const publicRoot = resolve(process.cwd(), 'public');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    let file = url.pathname === '/' ? resolve(root, 'index.html') : resolve(root, `.${url.pathname}`);
    if (url.pathname.startsWith('/images/') && !process.argv[2]) file = resolve(publicRoot, `.${url.pathname}`);
    if (!file.startsWith(root + sep) && !file.startsWith(publicRoot + sep) && file !== resolve(root, 'index.html')) throw new Error('blocked');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    res.writeHead(200, { 'content-type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8` });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404); res.end('Not found');
  }
});

server.listen(port, () => console.log(`SAURA running at http://localhost:${port}`));
