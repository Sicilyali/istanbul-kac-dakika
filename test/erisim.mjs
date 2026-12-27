import fs from 'fs';
import zlib from 'zlib';
import { coz, Ag } from '../site/hesap.js';
import { SEHIR } from '../site/sehir.js';
const b = JSON.parse(fs.readFileSync(new URL('../site/bilgi.json', import.meta.url))),
  f = zlib.gunzipSync(
    Buffer.from(JSON.parse(fs.readFileSync(new URL('../site/yol-paket.json', import.meta.url))).gzip, 'base64'),
  ),
  a = new Ag(coz(f.buffer.slice(f.byteOffset, f.byteOffset + f.length), b), b, SEHIR),
  W = a.sureler(0),
  k = (la, lo) => a.yakin((lo - 29) * 111320 * Math.cos((41.02 * Math.PI) / 180), (la - 41.02) * 111070);
for (const h of [4, 18]) {
  const q = a.ulas(k(41.037, 28.985), W[h]);
  console.log('SAYFA', h, a.alan(q.T, W[h], 30).toFixed(1), q.T[k(40.9925, 29.0235)].toFixed(2));
}
