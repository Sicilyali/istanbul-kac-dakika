// Bilinen yolculuklar: toplu taşıma ve araba, saat saat
import { a, t } from './yuk.mjs';
const p = {
  Kadıköy: [1640, -3000],
  Levent: [1200, 6700],
  Taksim: [-1250, 1890],
  Beşiktaş: [570, 2500],
  Üsküdar: [1100, 780],
  Bostancı: [7900, -7400],
  SabihaG: [26000, -12600],
  Maslak: [1700, 10200],
  Bakırköy: [-10800, -4500],
  Beylikdüzü: [-30000, -2100],
  Beykoz: [8280, 11500],
  Sarıyer: [4700, 16400],
  Eminönü: [-2100, -200],
  Çekmeköy: [15000, 1700],
  Ümraniye: [8000, 600],
  Sultanbeyli: [22600, -6100],
  IST: [-21600, 26000],
};
const W = a.sureler(0);
for (const [q, z] of [
  ['Kadıköy', 'Levent'],
  ['Kadıköy', 'Taksim'],
  ['Kadıköy', 'Beşiktaş'],
  ['Üsküdar', 'Beşiktaş'],
  ['Taksim', 'Maslak'],
  ['Taksim', 'Beşiktaş'],
  ['Beykoz', 'Levent'],
  ['Beykoz', 'Kadıköy'],
  ['Sarıyer', 'Taksim'],
  ['Sultanbeyli', 'Kadıköy'],
  ['Çekmeköy', 'Maslak'],
  ['Beylikdüzü', 'Levent'],
  ['Ümraniye', 'Kadıköy'],
  ['Taksim', 'IST'],
  ['Kadıköy', 'SabihaG'],
  ['Bostancı', 'Taksim'],
  ['Eminönü', 'Taksim'],
])
  for (const s of [8, 12, 18, 2]) {
    if ((s === 12 || s === 2) && !['Kadıköy', 'Sarıyer'].includes(q)) continue;
    const U = t.ulas(...p[q], { saat: s }),
      r = t.yol(U, ...p[z]);
    const w = W[s];
    const ar = a.ulas(a.yakin(...p[q]), w).T[a.yakin(...p[z])];
    console.log(
      q,
      '→',
      z,
      s,
      r
        ? `${r.dk.toFixed(0)} dk, yürüme ${r.yuru.toFixed(0)}: ${r.adim.map(x => x.hat[0] + ' ' + x.dk.toFixed(0)).join(' + ')}`
        : 'yok',
      '| araba',
      ar.toFixed(0),
    );
  }
