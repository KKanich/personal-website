// Serves one folder at http://localhost:<port> for local preview and browser tests.
// It only reads files inside that folder and listens on this computer only.
//
// Usage: node tools/serve.js [folder] [port]     (defaults: dist, 4173)

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] ?? 'dist');
const port = Number(process.argv[3] ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

// Turns the path of a request into a file inside the served folder.
function fileFor(requestUrl) {
  let urlPath = decodeURIComponent(requestUrl.split('?')[0]);
  if (urlPath.endsWith('/')) urlPath += 'index.html';
  const file = path.join(root, urlPath);
  if (!file.startsWith(root + path.sep)) throw new Error('outside the served folder');
  return file;
}

const server = createServer(async (request, response) => {
  try {
    const file = fileFor(request.url);
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    response.end(body);
  } catch {
    // Unknown address: answer like the host does, with the site's own error page if it exists.
    const body = await readFile(path.join(root, '404.html')).catch(() => 'Not found');
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(body);
  }
});

server.listen(port, 'localhost', () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
});
