// Yerelde açmak için: node sun.mjs  ->  http://localhost:8080
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const K = path.join(path.dirname(fileURLToPath(import.meta.url)), 'site'),
  T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', png: 'image/png' };
http
  .createServer((q, r) => {
    const y = decodeURIComponent(q.url.split('?')[0]),
      f = path.join(K, y === '/' ? 'index.html' : path.normalize('/' + y));
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' });
      r.end(d);
    });
  })
  .listen(8080, '127.0.0.1', () => console.log('http://localhost:8080'));
