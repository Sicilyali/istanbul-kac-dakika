// Testler için: veriyi tarayıcısız açar
import fs from 'fs';
import zlib from 'zlib';
import { ac, Ag } from '../site/hesap.js';
import { Toplu } from '../site/toplu.js';
const oku = f => fs.readFileSync(new URL('../site/' + f, import.meta.url)),
  J = f => JSON.parse(oku(f)),
  b = J('veri.json'),
  h = zlib.gunzipSync(Buffer.from(J('veri-paket.json').gzip, 'base64')),
  d = ac(h.buffer.slice(h.byteOffset, h.byteOffset + h.length), b);
const hucre = (x, y) => {
    const i = Math.min(b.NX - 1, Math.max(0, Math.floor((x - b.x0) / b.dx))),
      j = Math.min(b.NY - 1, Math.max(0, Math.floor((y - b.y0) / b.dy)));
    return j * b.NX + i;
  },
  yavas = Object.assign((x, y, s, g = 0) => Math.max(1, 200 / Math.max(40, d.hiz[(g * 24 + s) * b.NY * b.NX + hucre(x, y)])), {
    hucre,
  });
export const a = new Ag(d, b),
  t = new Toplu(J('hat.json'), J('otobus.json'), yavas),
  S = J('semt.json'),
  ol = J('olcu.json'),
  nufus = J('nufus.json');
