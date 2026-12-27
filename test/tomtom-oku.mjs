// TomTom Traffic Index'in İstanbul sayfasındaki veriyi okur: bütün büyükşehir (metro) ve merkez (center), 2025 ve 2024
import fs from 'fs';
const coz = x =>
  Array.isArray(x) && x.length === 2 && (x[0] === 0 || x[0] === 1)
    ? x[0]
      ? x[1].map(coz)
      : coz(x[1])
    : x && typeof x === 'object'
      ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, coz(v)]))
      : x;
export function oku(dosya) {
  if (!dosya)
    throw Error('Önce https://www.tomtom.com/traffic-index/city/istanbul/ sayfasını tarayıcıdan kaydedip dosyasını verin');
  const h = fs
      .readFileSync(dosya, 'utf8')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&'),
    al = ad => {
      const i = h.indexOf(`"${ad}":[0,{"metro"`) + ad.length + 3;
      if (i < ad.length + 3) throw Error('TomTom sayfasının düzeni değişmiş');
      let d = 0,
        j = i;
      do d += h[j] === '[' ? 1 : h[j] === ']' ? -1 : 0;
      while ((j++, d));
      return coz(JSON.parse(h.slice(i, j)));
    },
    c = al('traffic'),
    e = al('trafficPrevious');
  return {
    // 2025'in saatlik hızı, 2024–25 yıllık hız oranıyla 2024'e çevrilir (sayfada 2024'ün saatleri yok). 10 km kaç dakika
    saat: (alan, gunler) =>
      Array.from({ length: 24 }, (_, s) => {
        const v = gunler.map(g => c[alan].all.weekHour.find(q => q.time === `${g}-${s}`).v),
          k = e[alan].all.base.v / c[alan].all.base.v;
        return 600 / ((v.reduce((x, y) => x + y) / v.length) * k);
      }),
    // 2024'te hafta içi 08 (am) ve 18 (pm): otoyol ve öteki yollar
    tur: (alan, yol, an) => 600 / e[alan][yol][an].v,
  };
}
export const GUNLER = {
  hici: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
  cum: ['FRIDAY'],
  hsonu: ['SATURDAY', 'SUNDAY'],
};
// Taksim'in R km çevresindeki semtlerin yol düğümleri
export const cevre = (a, S, R) => S.filter(q => Math.hypot(q[2] / 1000 + 1, q[3] / 1000 - 1) < R).map(q => a.yakin(q[2], q[3]));
// semtler arası gerçek yollarda 10 km kaç dakika: [hepsi, otoyol, öteki]. kay: başka çıkış ve varış semtleri seçer
export function olc(a, N, w, az, cok, n, kay = 0) {
  const dk = [0, 0],
    km = [0, 0],
    { yl, yt } = a.d;
  for (let p = 0; p < n; p++) {
    const i = (Math.floor((p * N.length) / n) + kay) % N.length,
      u = a.ulas(N[i], w, true);
    for (let j = 1; j <= 6; j++) {
      const z = N[(i + j * (37 + 4 * kay)) % N.length];
      if (z === N[i]) continue;
      const Y = a.yol(N[i], z, u.Y),
        L = Y.reduce((t, e) => t + yl[e], 0) / 1000;
      if (L < az || L > cok) continue;
      for (const e of Y) {
        const o = yt[e] & 7 ? 1 : 0;
        dk[o] += w[e];
        km[o] += yl[e] / 1000;
      }
    }
  }
  return [(dk[0] + dk[1]) / (km[0] + km[1]), dk[0] / km[0], dk[1] / km[1]].map(v => v * 10);
}
