// Boğaz geçişleri kapanırsa: her semtten karşı yakadaki semtlere ortalama süre. 15 birleşim (0 = hepsi açık, bit k = GECIS[k] kapalı) x 24 saat -> out/kapali.f4
// ilk 24xS: süre (0,5 dk birim); sonraki 14 x 24 x S: eklenen dakika (1/3 dk birim). Kullanım: node veri/kapali.mjs <çıktı> [baş] [adet]
import fs from 'fs';
import zlib from 'zlib';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { coz, Ag } from '../site/hesap.js';
import { SEHIR } from '../site/sehir.js';
const K = new URL('../site/', import.meta.url),
  oku = f => fs.readFileSync(new URL(f, K)),
  b = JSON.parse(oku('bilgi.json')),
  h = zlib.gunzipSync(Buffer.from(JSON.parse(oku('yol-paket.json')).gzip, 'base64')),
  a = new Ag(coz(h.buffer.slice(h.byteOffset, h.byteOffset + h.length), b), b, SEHIR);
const S = JSON.parse(oku('semt.json')).map(s => ({ ad: s[0], n: a.yakin(s[2], s[3]), K: a.yakinlar(s[2], s[3]) })),
  n = S.length;
a.bogaz();
for (const s of S) s.k = a.kita[s.n];
if (isMainThread) {
  const [, , cikti, bas = 0, adet = 24] = process.argv,
    D = new Float32Array(15 * 24 * n),
    N = 4;
  let bit = 0;
  console.log('yakalar', Object.values(S.reduce((o, s) => ((o[s.k] = (o[s.k] || 0) + 1), o), {})));
  for (let i = 0; i < N; i++)
    new Worker(fileURLToPath(import.meta.url), { workerData: { i, N, bas: +bas, son: +bas + +adet } }).on('message', m => {
      for (const [y, v] of m) D[y] = v;
      if (++bit === N) {
        fs.writeFileSync(cikti, Buffer.from(D.buffer));
        for (let k = 0; k < 15; k++) {
          let t = 0;
          for (let s = 0; s < n; s++) t += D[(k * 24 + +bas + 2) * n + s];
          console.log(k, (t / n).toFixed(1));
        }
      }
    });
} else {
  const { i, N, bas, son } = workerData,
    m = [],
    KW = {},
    W = a.sureler(0),
    kita = [...new Set(S.map(s => s.k))],
    hedef = Object.fromEntries(kita.map(k => [k, S.filter(s => s.k !== k).map(s => s.K)]));
  for (let q = i; q < 15 * (son - bas); q += N) {
    const k = q % 15,
      s = bas + ((q / 15) | 0),
      w = (KW[k] ||= W.map(v => {
        const w = v.slice();
        for (const [e, g] of a.gecis) if ((k >> g) & 1) w[e] = 1e9;
        return w;
      }));
    S.forEach((y, j) => {
      const T = a.ulas(y.K, w, false, [s + 0.5, 1]).T,
        H = hedef[y.k];
      let t = 0;
      for (const z of H) t += a.enErken(T, z)[0];
      m.push([(k * 24 + s) * n + j, t / H.length]);
    });
  }
  parentPort.postMessage(m);
}
