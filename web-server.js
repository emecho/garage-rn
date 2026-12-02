'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');

const root = path.resolve(__dirname, 'web-build');
const port = Number(process.env.WEB_PORT || 19006);
const host = process.env.WEB_HOST || '127.0.0.1';
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function resolveFile(pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch (error) {
    return null;
  }
  const file = path.resolve(root, `.${decodedPath}`);
  return file === root || file.startsWith(`${root}${path.sep}`) ? file : null;
}

const server = http.createServer((request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end();
    return;
  }
  const pathname = new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname;
  const requestedFile = resolveFile(pathname);
  if (!requestedFile) {
    response.writeHead(400);
    response.end('Invalid request path.');
    return;
  }

  let file = requestedFile;
  try {
    if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.statSync(file).isFile()) throw new Error('Not a file');
  } catch (error) {
    if (path.extname(pathname)) {
      response.writeHead(404);
      response.end('Not found.');
      return;
    }
    file = path.join(root, 'index.html');
  }

  fs.readFile(file, (error, contents) => {
    if (error) {
      response.writeHead(500);
      response.end('Could not read the app bundle.');
      return;
    }
    response.writeHead(200, {
      'Cache-Control': path.basename(file) === 'index.html' ? 'no-cache' : 'public, max-age=3600',
      'Content-Type': contentTypes[path.extname(file)] || 'application/octet-stream',
    });
    response.end(request.method === 'HEAD' ? undefined : contents);
  });
});

server.listen(port, host, () => {
  console.log(`Emecho Workshop web build listening at http://${host}:${port}`);
});
