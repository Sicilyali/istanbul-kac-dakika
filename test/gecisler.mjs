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
a.bogaz();
const s = {};
a.kita.forEach(x => (s[x] = (s[x] || 0) + 1));
console.log(
  'yakalar',
  Object.values(s)
    .sort((x, y) => y - x)
    .slice(0, 4),
  'geçiş',
  JSON.stringify(a.gecis),
);
for (const [n, A, B] of [
  ['Kadıköy-Levent', [40.9925, 29.0235], [41.079, 29.011]],
  ['Üsküdar-Taksim', [41.027, 29.015], [41.037, 28.985]],
  ['Bostancı-Bakırköy', [40.953, 29.094], [40.98, 28.872]],
  ['Ümraniye-Maslak', [41.026, 29.098], [41.111, 29.02]],
  ['Taksim-Havalimanı', [41.037, 28.985], [41.26, 28.742]],
]) {
  const x = k(...A),
    y = k(...B),
    d = a.dugum(y);
  for (const h of [4, 8, 18]) {
    const q = a.ulas(x, W[h], true),
      R = a.ulasTers(y, W[h]),
      g = a.gecisler(q.T, R, W[h]).map(Math.round),
      p = a.yol(x, y, q.Y),
      z = a.serit(Object.assign(p, { uc: { a: x, z: y, ta: 0, tz: 0 } }), 0, h).at(-1);
    console.log(
      n,
      h,
      q.T[y].toFixed(2),
      'ters',
      R[x].toFixed(2),
      'şerit',
      z[3].toFixed(2),
      z[4].toFixed(1) + 'km',
      a.kita[x] != a.kita[y] ? g.join('/') : 'aynı yaka',
    );
  }
}
