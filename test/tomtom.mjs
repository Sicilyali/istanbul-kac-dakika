// Süreleri TomTom Traffic Index'in İstanbul sayfasıyla karşılaştırır (10 km kaç dakika, hafta içi, saat saat).
// node test/tomtom.mjs [kaydedilmiş-sayfa.html]   İnternet ister; sayfanın düzeni değişirse durur. Sonuç site/kiyas.js'te.
import fs from 'fs';
import { a, S, nufus } from './yuk.mjs';
const ham = process.argv[2]
    ? fs.readFileSync(process.argv[2], 'utf8')
    : await (await fetch('https://www.tomtom.com/traffic-index/city/istanbul/')).text(),
  yazi = ham
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' '),
  blok = yazi
    .slice(yazi.indexOf('12:00am'))
    .split(/\d\d:00[ap]m/)
    .slice(1, 13),
  T = Array(24);
// iki saatlik satır: 7 gün × (tam süre, yuvarlak süre), sonra bir sonraki saat
blok.forEach((r, k) => {
  const v = [...r.matchAll(/(\d+) min(?: (\d+) s)?/g)].map(m => +m[1] + (+m[2] || 0) / 60);
  if (v.length < 28) throw Error('TomTom sayfasının düzeni değişmiş');
  for (const j of [0, 1]) T[k * 2 + j] = [0, 1, 2, 3, 4].reduce((t, d) => t + v[(j * 7 + d) * 2], 0) / 5;
});
if (T.filter(x => x > 5 && x < 90).length < 24) throw Error('TomTom sayfası okunamadı');
const ort = q => q.reduce((x, y) => x + y, 0) / q.length,
  kor = (x, y) => {
    const m = ort(x),
      n = ort(y),
      c = (p, q) => p.reduce((t, _, i) => t + (p[i] - m) * (q[i] - n), 0);
    return c(x, y) / Math.sqrt(x.reduce((t, v) => t + (v - m) ** 2, 0) * y.reduce((t, v) => t + (v - n) ** 2, 0));
  },
  gece = q => q.map(v => v / ort(q.slice(2, 5))),
  yaz = (ad, q, k) => console.log(ad.padEnd(14), q.map(v => v.toFixed(k)).join(' '));
const W = a.sureler(0);
yaz('TomTom dk', T, 1);
yaz('TomTom kat', gece(T), 2);
// TomTom'un "şehir" sınırı bilinmiyor; sonuç alana ve yol boyuna bağlı mı diye üç ayrı kesim
for (const [ad, R, az, cok] of [
  ['merkez 8 km', 8, 3, 12],
  ['merkez 12 km', 12, 3, 15],
  ['bütün harita', 99, 3, 20],
]) {
  const N = S.filter(q => Math.hypot(q[2] / 1000 + 1, q[3] / 1000 - 1) < R).map(q => a.yakin(q[2], q[3])),
    P = Array.from({ length: 60 }, (_, i) => Math.floor((i * N.length) / 60));
  const M = W.map(w => {
    let dk = 0,
      km = 0;
    for (const i of P) {
      const q = a.ulas(N[i], w, true);
      for (let j = 1; j <= 6; j++) {
        const z = N[(i + j * 37) % N.length];
        if (z === N[i]) continue;
        const L = a.yol(N[i], z, q.Y).reduce((t, e) => t + a.d.yl[e], 0) / 1000;
        if (L < az || L > cok) continue;
        dk += q.T[z];
        km += L;
      }
    }
    return (dk / km) * 10;
  });
  if (R === 8) {
    a.nufusKur(nufus);
    const r = T[18] / M[18],
      k = d => (a.kisiCevre(-1259, 1888, W[18], d) / 1e6).toFixed(2);
    // ikinci sayı, TomTom'un 2024–25 arasında ölçtüğü %4 uzama düşülünce
    console.log('Taksim 18, 30 dk, milyon kişi: harita', k(30), ' TomTom hızıyla', k(30 / r), '–', k((30 / r) * 1.04));
  }
  yaz(ad + ' dk', M, 1);
  yaz(ad + ' kat', gece(M), 2);
  console.log(
    ' korelasyon',
    kor(M, T).toFixed(3),
    ' 18’de TomTom’a oran',
    (M[18] / T[18]).toFixed(2),
    ' 24 saat',
    (ort(M) / ort(T)).toFixed(2),
    ' 07–20 dışı',
    (ort(M.filter((_, i) => i < 7 || i > 19)) / ort(T.filter((_, i) => i < 7 || i > 19))).toFixed(2),
    ' 16–19',
    (ort(M.slice(16, 19)) / ort(T.slice(16, 19))).toFixed(2),
    ' 08–14',
    (ort(M.slice(8, 14)) / ort(T.slice(8, 14))).toFixed(2),
  );
}
