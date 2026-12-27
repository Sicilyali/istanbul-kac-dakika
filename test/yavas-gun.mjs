// Sayfanın önerdiği çıkış saatlerini ve yolları dışa verir; yavas-gun.py gerçek günlerde sınar. node yavas-gun.mjs çıktı.json [ayar: hici,cum,hsonu,ramazan]
import fs from 'fs';
import zlib from 'zlib';
import { ac, Ag } from '../site/hesap.js';
import { SEHIR } from '../site/sehir.js';
const oku = f => fs.readFileSync(new URL('../site/' + f, import.meta.url)),
  b = JSON.parse(oku('veri.json')),
  h = zlib.gunzipSync(Buffer.from(JSON.parse(oku('veri-paket.json')).gzip, 'base64')),
  d = ac(h.buffer.slice(h.byteOffset, h.byteOffset + h.length), b),
  a = new Ag(d, b, SEHIR),
  AY = (process.argv[3] || '1,1,1,1').split(',').map(Number);
a.ayar = null; // gerçek günler de İBB ölçümü: ikisi de ayarsız karşılaştırılır
const k = (la, lo) => a.yakin((lo - 29) * 111320 * Math.cos((41.02 * Math.PI) / 180), (la - 41.02) * 111070);
// ayar için 10 yer; sınama için hiç kullanılmamış 8 yer
const P = [
    {
      Kadıköy: [40.9925, 29.0235],
      Levent: [41.079, 29.011],
      Taksim: [41.037, 28.985],
      Bakırköy: [40.98, 28.872],
      Ümraniye: [41.026, 29.098],
      Maslak: [41.111, 29.02],
      Bostancı: [40.953, 29.094],
      Beylikdüzü: [41.001, 28.642],
      Havalimanı: [41.26, 28.742],
      Pendik: [40.878, 29.235],
    },
    {
      Eminönü: [41.017, 28.971],
      Üsküdar: [41.027, 29.015],
      Esenler: [41.043, 28.876],
      Avcılar: [40.98, 28.717],
      Kartal: [40.89, 29.19],
      Çekmeköy: [41.033, 29.178],
      Sarıyer: [41.167, 29.05],
      Başakşehir: [41.093, 28.802],
    },
  ],
  yol = [],
  o = [];
['hici', 'cum', 'hsonu', 'ramazan'].forEach((g, gi) => {
  const gu = b.gun.indexOf(g),
    W = a.sureler(gu),
    n = 24 * a.hucre,
    Y = Float32Array.from(d.hy.subarray(gi * n, gi * n + n), x => x * AY[gi]);
  P.forEach((Q, yeni) => {
    for (const x in Q) {
      const A = k(...Q[x]),
        R = W.map(w => a.ulas(A, w, true).Y);
      for (const y in Q)
        if (x !== y) {
          const Z = k(...Q[y]),
            ys = R.map(r => a.yol(A, Z, r));
          for (const v of [7, 8, 9, 10, 13, 18, 19, 21]) {
            const { cikis: c, yol: p } = a.enGecCikis(Z, ys, v, Y, 0),
              ort = a.geriYuru(Z, p, v, d.hiz, gu * n);
            let l = [];
            let m = A;
            for (const e of p) {
              const duz = d.yd[e * 2] === m,
                i0 = a.bas[e],
                z = a.bas[e + 1] - 1;
              for (let i = 0; i < z - i0; i++) {
                const s = duz ? i0 + i : z - 1 - i,
                  dk = (a.pb[s] / d.yv[e]) * 0.06;
                if (l.length && l.at(-1)[0] === a.ph[s]) l.at(-1)[1] += dk;
                else l.push([a.ph[s], dk]);
              }
              m = duz ? d.yd[e * 2 + 1] : d.yd[e * 2];
            }
            o.push({ g, yeni, ad: x + '-' + y, v, c, ort, l });
          }
        }
    }
  });
});
fs.writeFileSync(process.argv[2], JSON.stringify(o));
console.log(o.length, 'öneri');
