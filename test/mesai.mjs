// Mesaiyi kaydırmanın yıllık kazancı: sayfadaki hesabın 18 yer arasındaki bütün yollarda dökümü
import fs from 'fs';
import zlib from 'zlib';
import { coz, Ag } from '../site/hesap.js';
import { SEHIR } from '../site/sehir.js';
const oku = f => fs.readFileSync(new URL('../site/' + f, import.meta.url)),
  b = JSON.parse(oku('bilgi.json')),
  h = zlib.gunzipSync(Buffer.from(JSON.parse(oku('yol-paket.json')).gzip, 'base64')),
  d = coz(h.buffer.slice(h.byteOffset, h.byteOffset + h.length), b),
  a = new Ag(d, b, SEHIR),
  W = a.sureler(0);
const k = (la, lo) => a.yakin((lo - 29) * 111320 * Math.cos((41.02 * Math.PI) / 180), (la - 41.02) * 111070);
const P = {
  Kadıköy: [40.9925, 29.0235],
  Levent: [41.079, 29.011],
  Taksim: [41.037, 28.985],
  Bakırköy: [40.98, 28.872],
  Ümraniye: [41.026, 29.098],
  Maslak: [41.111, 29.02],
  Bostancı: [40.953, 29.094],
  Beylikdüzü: [41.001, 28.642],
  Pendik: [40.878, 29.235],
  Esenler: [41.043, 28.876],
  Avcılar: [40.98, 28.717],
  Kartal: [40.89, 29.19],
  Sarıyer: [41.167, 29.05],
  Başakşehir: [41.093, 28.802],
};
const ad = Object.keys(P),
  n = ad.map(x => k(...P[x])),
  en = {},
  L = [];
ad.forEach((x, i) =>
  ad.forEach((y, j) => {
    if (i === j) return;
    const o = a.yillik(n[i], n[j], W, [6, 7, 8, 9, 10, 11]).map(v => v[0] + v[1]),
      kaz = o.map(v => o[2] - v),
      e = kaz.indexOf(Math.max(...kaz));
    en[e + 6] = (en[e + 6] || 0) + 1;
    L.push([x + '-' + y, Math.round(o[2]), ...kaz.map(v => Math.round(v))]);
  }),
);
console.log('en kazançlı gidiş saati', en, 'yol', L.length);
for (const s of [0, 1, 3, 4, 5]) {
  const v = L.map(l => l[s + 2]).sort((p, q) => p - q);
  console.log(`${s + 6}:00–${s + 16}:00: ortanca ${v[v.length >> 1]} saat/yıl, en az ${v[0]}, en çok ${v.at(-1)}`);
}
console.log(
  L.find(l => l[0] === 'Kadıköy-Levent'),
  L.find(l => l[0] === 'Pendik-Maslak'),
);
