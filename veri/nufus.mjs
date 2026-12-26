// nufus.py çıktısını en yakın yol düğümüne toplar -> site/nufus.json. node veri/nufus.mjs nufus-kare.json
import fs from 'fs';
import { a } from '../test/yuk.mjs';
const K = JSON.parse(fs.readFileSync(process.argv[2])),
  G = new Map(),
  g = 500,
  P = [];
for (let i = 0; i < a.N; i++) {
  const c = a.dugum(i),
    k = Math.floor(c[0] / g) + ',' + Math.floor(c[1] / g);
  P.push(c);
  G.has(k) ? G.get(k).push(i) : G.set(k, [i]);
}
const kisi = new Float64Array(a.N),
  yol = new Float64Array(a.N);
let ic = 0,
  top = 0;
for (const [x, y, p] of K) {
  top += p;
  let en = 1500,
    n = -1;
  const I = Math.floor(x / g),
    J = Math.floor(y / g);
  for (let i = I - 3; i <= I + 3; i++)
    for (let j = J - 3; j <= J + 3; j++)
      for (const q of G.get(i + ',' + j) || []) {
        const m = Math.hypot(P[q][0] - x, P[q][1] - y);
        if (m < en) [en, n] = [m, q];
      }
  if (n < 0) continue; // haritadaki yollara 1,5 km'den uzak
  ic += p;
  kisi[n] += p;
  yol[n] += (p * en * 1.3) / 333; // ara sokakta saatte 20 km, dakika
}
const k = Uint16Array.from(kisi, v => Math.round(v)),
  e = Uint8Array.from(yol, (v, i) => (kisi[i] ? Math.round((v / kisi[i]) * 10) : 0));
if (Math.max(...kisi) > 65535) throw Error('sığmadı');
const b = v => Buffer.from(v.buffer).toString('base64');
fs.writeFileSync(
  new URL('../site/nufus.json', import.meta.url),
  JSON.stringify({ yil: 2025, toplam: Math.round(ic), kisi: b(k), ara: b(e) }) + '\n',
);
console.log('düğüm', a.N, 'il', Math.round(top), 'haritada', Math.round(ic), 'en çok', Math.max(...k));
