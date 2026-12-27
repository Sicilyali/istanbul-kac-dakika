// Otobüs sürelerini İETT'nin gerçekleşen seferleriyle karşılaştırır. Önce, Türkiye'den bağlanan bir bilgisayarda:
//   python3 veri/sefer.py veri/sefer.json 20261201 20261202 20261203
// ardından: node test/otobus-olcum.mjs [ölçüm dosyası]
import fs from 'node:fs';
import { Toplu } from '../site/toplu.js';
import { coz } from '../site/hesap.js';
import { SEHIR } from '../site/sehir.js';
import zlib from 'node:zlib';
const oku = f => JSON.parse(fs.readFileSync(new URL('../site/' + f, import.meta.url), 'utf8')),
  b = oku('bilgi.json'),
  z = zlib.gunzipSync(Buffer.from(oku('yol-paket.json').gzip, 'base64')),
  d = coz(z.buffer.slice(z.byteOffset, z.byteOffset + z.byteLength), b),
  dosya = process.argv[2] || new URL('../veri/sefer.json', import.meta.url);
if (!fs.existsSync(dosya)) {
  console.log('Ölçüm dosyası yok; başındaki açıklamaya bakın.');
  process.exit(2);
}
const hucre = (x, y) =>
    Math.min(b.NY - 1, Math.max(0, Math.floor((y - b.y0) / b.dy))) * b.NX +
    Math.min(b.NX - 1, Math.max(0, Math.floor((x - b.x0) / b.dx))),
  yavas = Object.assign((x, y, h, g = 0) => Math.max(1, 200 / Math.max(40, d.hiz[(g * 24 + h) * b.NY * b.NX + hucre(x, y)])), {
    hucre,
  }),
  T = new Toplu(oku('hat.json'), oku('otobus.json'), yavas, SEHIR),
  O = JSON.parse(fs.readFileSync(dosya, 'utf8'));
// yön kodları iki kaynakta farklı olabilir; hat iki yönün ortalamasıyla karşılaştırılır
const M = new Map(),
  Y = new Map(),
  G = new Map(),
  ek = (m, k, h, v, n = 1) => {
    const a =
      m.get(k) ||
      m
        .set(
          k,
          Array.from({ length: 24 }, () => [0, 0]),
        )
        .get(k);
    a[h][0] += v * n;
    a[h][1] += n;
  };
for (const h of T.H) if (h.tur === 'o') for (let s = 0; s < 24; s++) ek(M, h.hat[0], s, T.sureler(h, s).at(-1));
for (const [k, gun] of Object.entries(O.hat)) {
  if (!/_D0$/.test(k)) continue; // ana güzergâh
  for (const L of Object.values(gun)) for (const [s, dk, n] of L) ek(Y, k.replace(/_D0$/, ''), s, dk, n);
}
// iki yönün eşit ortalaması; yalnız iki yönde de en az üç sefer olan saatler
for (const k of new Set([...Y.keys()].map(k => k.replace(/_[GD]$/, '')))) {
  const [g, d] = ['_G', '_D'].map(y => Y.get(k + y));
  if (g && d)
    for (let s = 0; s < 24; s++) if (g[s][1] > 2 && d[s][1] > 2) (ek(G, k, s, g[s][0] / g[s][1]), ek(G, k, s, d[s][0] / d[s][1]));
}
const ort = a => a[0] / a[1],
  med = L => [...L].sort((p, q) => p - q)[L.length >> 1],
  saat = Array.from({ length: 24 }, () => []),
  bicim = [];
let hat = 0;
for (const [k, g] of G) {
  const m = M.get(k);
  if (!m) continue;
  hat++;
  const L = [];
  for (let s = 6; s < 22; s++) if (g[s][1]) (saat[s].push(ort(m[s]) / ort(g[s]) - 1), L.push([ort(m[s]), ort(g[s])]));
  if (L.length < 10) continue;
  const o = i => L.reduce((t, q) => t + q[i], 0) / L.length;
  bicim.push(...L.map(q => Math.abs(q[0] / o(0) - q[1] / o(1)))); // günün biçimi: düzey farkı çıkarılmış
}
console.log('karşılaştırılan hat', hat, '(model 2024 hızlarıyla, seferler ölçülen günlerin)');
const yz = v => (v * 100).toFixed(1).padStart(6) + '%';
saat.forEach(
  (L, s) =>
    L.length &&
    console.log(
      String(s).padStart(2, '0'),
      'hat',
      L.length,
      'ortanca sapma',
      yz(med(L)),
      'ortanca mutlak',
      yz(med(L.map(Math.abs))),
    ),
);
const hep = saat.flat();
if (hep.length)
  console.log(
    'hepsi: ortanca mutlak',
    yz(med(hep.map(Math.abs))),
    '| saatlik biçimde ortanca mutlak',
    bicim.length ? yz(med(bicim)) : '–',
  );
