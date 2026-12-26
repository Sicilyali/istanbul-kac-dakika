// Kapalı köprüden hiçbir araç geçmez; süreler tutarlıdır; yürüme sınırı tutar; hastane süresi komşu semtlerden kopmaz
import { a, t, S, ol, nufus } from './yuk.mjs';
import { ENCOK } from '../site/toplu.js';
const W = a.sureler(0);
a.nufusKur(nufus);
const gecer = (r, g) =>
  r.adim.some(q =>
    t.H.some(
      h => h.hat === q.hat && h.kp.some(([j, k]) => k === g && q.ist.some((s, i) => s === h.D[j] && q.ist[i + 1] === h.D[j + 1])),
    ),
  );
let n = 0,
  acik = 0,
  kap = 0,
  yy = 0,
  gz = 0,
  uz = 0,
  uz1 = 0,
  yok = 0,
  top = 0,
  ot = 0,
  gn = 0;
for (let i = 0; i < S.length; i += 11) {
  const s = S[i],
    U = [{ saat: 8 }, { saat: 8, kapali: 3 }, { saat: 3 }].map(o => t.ulas(s[2], s[3], o));
  for (let j = 4; j < S.length; j += 13) {
    const z = S[j],
      R = U.map(u => t.yol(u, z[2], z[3]));
    top++;
    if (!R[0]) yok++;
    R.forEach(r => {
      if (!r) return;
      n++;
      if (r.yuru > ENCOK + 1e-6) yy++;
      const ek = r.dk - r.yuru - r.adim.reduce((m, q) => m + q.dk, 0);
      if (ek < -1e-3 || ek > r.adim.length * 24) gz++;
      if (
        r.adim.some(
          (q, k) =>
            q.dk < 0 ||
            (k && Math.hypot(t.X[q.ist[0]] - t.X[r.adim[k - 1].ist.at(-1)], t.Y[q.ist[0]] - t.Y[r.adim[k - 1].ist.at(-1)]) > 701),
        )
      )
        uz++;
    });
    if (R[0]?.adim.some(q => q.hat[1] === 'o')) ot++;
    if (R[2]?.adim.some(q => !['o', 'b'].includes(q.hat[1]))) gn++;
    for (const g of [0, 1]) {
      if (R[0] && gecer(R[0], g)) acik++;
      if (R[1] && gecer(R[1], g)) kap++;
    }
    if (R[0] && R[1] && R[1].dk + 4 * R[1].adim.length < R[0].dk + 4 * R[0].adim.length - 3) uz1++;
  }
}
{
  const K = {};
  for (const h of t.H) if (h.tur === 'o' && h.D.at(-1) !== h.D[0]) (K[h.hat[0]] ||= []).push(t.calisir(h, 8));
  const L = Object.values(K).filter(q => q.length === 2),
    k = L.filter(q => q[0] !== q[1]).length;
  console.log('iki yönlü hat', L.length, '| 08’de tek yönü çalışan', k);
  if (k > L.length * 0.06) process.exitCode = 1;
}
{
  let en = 0,
    top2 = 0,
    m = 0;
  for (const h of t.H)
    if (h.tur === 'o') {
      const r = h.ds.reduce((x, y) => x + y) / 10;
      let o = 0;
      for (let s = 6; s < 22; s++) o += t.sureler(h, s).at(-1) / 16;
      const e = Math.abs(o / r - 1);
      en = Math.max(en, e);
      top2 += e;
      m++;
    }
  console.log('gün ortalaması / İETT süresi sapması ort. %' + ((top2 / m) * 100).toFixed(1), 'en çok %' + (en * 100).toFixed(1));
  if (en > 0.1) process.exitCode = 1;
}
console.log(
  'yol',
  n,
  '| ulaşılamayan',
  yok,
  '/',
  top,
  '| otobüslü',
  ot,
  '| köprüden geçen açıkken',
  acik,
  'kapalıyken',
  kap,
  '| yürüme sınırı aşan',
  yy,
  '| tutarsız süre',
  gz,
  '| kopuk aktarma',
  uz,
  '| gece raylı',
  gn,
  '| kapanınca (aktarma zahmetiyle) 3 dk’dan çok kısalan',
  uz1,
);
const enAz = (T, L) => Math.min(...L.map(([k, c]) => T[k] + c)),
  T = a.ulasTers(
    ol.hastane.flatMap(q => a.yakinlar(q[1], q[2])),
    W[18],
  ),
  v = S.map(s => enAz(T, a.yakinlar(s[2], s[3]))),
  kopuk = S.map((s, i) => {
    const k = S.map((z, j) => [Math.hypot(z[2] - s[2], z[3] - s[3]), v[j]])
      .sort((p, q) => p[0] - q[0])
      .slice(1, 6)
      .map(p => p[1])
      .sort((p, q) => p - q)[2];
    return [v[i] - k, s[0], s[1], v[i].toFixed(0), k.toFixed(0)];
  })
    .filter(q => q[0] > 6)
    .sort((p, q) => q[0] - p[0]);
console.log(
  'hastane ort',
  (v.reduce((m, x) => m + x) / v.length).toFixed(1),
  'en çok',
  Math.max(...v).toFixed(0),
  'komşusundan >6 dk kopuk',
  kopuk.length,
  kopuk.slice(0, 9).map(q => q.slice(1).join(' ')),
);
// nüfus: harita dışı yaklaşık %4; dakika arttıkça azalmaz; merkezden gece, akşamdan çok kişiye ulaşılır
const kt = a.kisiD.reduce((m, x) => m + x, 0),
  tk = a.yakin(-1259, 1888),
  kn = [4, 18].map(s => [15, 30, 45, 600].map(d => a.kisi(a.ulas(tk, W[s]).T, d))),
  kh =
    Math.abs(kt / 15754053 - 0.963) > 0.01 ||
    kn.some(k => k[0] > k[1] || k[1] > k[2] || k[3] < kt * 0.99) ||
    kn[0][1] < kn[1][1] * 2;
console.log('nüfus', kt, 'Taksim 04 / 18, 15-30-45 dk', kn.map(k => k.slice(0, 3).join(' ')).join(' | '), kh ? 'KALDI' : 'GEÇTİ');
if (kh || kap || yy || gz || uz || gn || uz1) process.exit(1);
