// Her semtten öteki bütün semtlere ortalama süre (dakika), 24 saat, sıradan hafta içi -> site/semt.json (satır başına bir semt)
import fs from 'fs';
import zlib from 'zlib';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { coz, Ag } from '../site/hesap.js';
import { SEHIR } from '../site/sehir.js';
const S = new URL('../site/', import.meta.url),
  oku = f => fs.readFileSync(new URL(f, S)),
  b = JSON.parse(oku('bilgi.json')),
  h = zlib.gunzipSync(Buffer.from(JSON.parse(oku('yol-paket.json')).gzip, 'base64')),
  a = new Ag(coz(h.buffer.slice(h.byteOffset, h.byteOffset + h.length), b), b, SEHIR);
const sade = s =>
  s
    .replace(/\(.*\)/, '')
    .replace(/\s/g, '')
    .toLocaleLowerCase('tr'); // Emniyet Evleri = Emniyetevleri
// aynı noktada iki adla kayıtlı olanların fazlası (elle ayıklandı)
const COP = [
  'Topselvi Mahalesi/Kartal',
  'Inönü/Şişli',
  'Merkez/Sarıyer',
  'Derbent/Sarıyer',
  'Orta/Bayrampaşa',
  'Akevler 7 sokak/Esenyurt',
  'Beylikdüzü Organize Sanayi Bölgesi/Beylikdüzü',
  'Bahçeköy Yeni Mahalle/Sarıyer',
];
const DIS = ['Gebze', 'Çayırova', 'Darıca', 'Dilovası'],
  yer = b.yer
    .filter(y => !y[4] && !DIS.includes(y[1]) && !COP.includes(y[0] + '/' + y[1]))
    .map(y => {
      const n = a.yakin(y[2], y[3]),
        c = a.dugum(n);
      return { ad: y[0], il: y[1], x: y[2], y: y[3], n, u: Math.hypot(c[0] - y[2], c[1] - y[3]) };
    })
    .filter(y => y.u < 1500)
    .filter((y, i, a) => a.findIndex(z => z.il === y.il && sade(z.ad) === sade(y.ad)) === i);
if (isMainThread) {
  const N = 4,
    r = yer.map(() => new Array(24));
  let bit = 0;
  for (let i = 0; i < N; i++)
    new Worker(fileURLToPath(import.meta.url), { workerData: { i, N } }).on('message', m => {
      for (const [y, s, v] of m) r[y][s] = v;
      if (++bit === N) {
        fs.writeFileSync(
          new URL('semt.json', S),
          '[\n' + yer.map((y, k) => JSON.stringify([y.ad, y.il, y.x, y.y, ...r[k]])).join(',\n') + '\n]\n',
        );
        console.log(yer.length, 'semt');
      }
    });
} else {
  const W = a.sureler(0),
    K = yer.map(y => a.yakinlar(y.x, y.y)),
    m = [];
  for (let s = workerData.i; s < 24; s += workerData.N)
    yer.forEach((y, k) => {
      const T = a.ulas(K[k], W, false, [s + 0.5, 1]).T; // yolda saat ilerler
      let t = 0;
      K.forEach((L, i) => (t += i === k ? 0 : a.enErken(T, L)[0]));
      m.push([k, s, Math.round((t / (yer.length - 1)) * 10) / 10]);
    });
  parentPort.postMessage(m);
}
