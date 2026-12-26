// Raylı hat, metrobüs ve vapurla kapıdan kapıya süre. Otobüs ve minibüs yok; durağa yürünür.
// Yürüme kuş uçuşunun 1,3 katı yolla saatte 4,8 km; bekleme sefer aralığının yarısı; istasyona inip çıkma 3 + 1 dk (vapur ve tramvayda 1 + 1).
// Yürüyüş yalnız başta, sonda ve iki araç arasında (en çok 700 m) yapılır; toplamı 40 dakikayı aşan yol gösterilmez.
export const YUR = 1.3 / 4800 * 60, EN = 1500, ENCOK = 40; // dakika / metre, en uzak durak (kuş uçuşu), toplam yürüme sınırı
const GIR = { r: 3, m: 3, b: 1.5, t: 1, v: 1 }, GECE = 10; // gece metrobüs bekleme varsayımı
export class Toplu {
  constructor({ ist, hat }) {
    this.ist = ist; this.hat = hat; const D = this.D = []; hat.forEach((h, k) => h[5].forEach((i, q) => D.push([k, q, i])));
    // düğümler: 0..n binilecek durak, n..2n inilmiş durak, 2n.. araç içi. Kenar: [hedef, dakika, yürüme, bekleme, köprü mü]
    const n = this.n = ist.length, N = this.N = 2 * n + D.length, E = this.E = Array.from({ length: N }, () => []);
    for (let a = 0; a < n; a++) { E[n + a].push([a, 0, 0]); for (let c = 0; c < n; c++) if (a !== c) { const m = Math.hypot(ist[a][1] - ist[c][1], ist[a][2] - ist[c][2]); if (m < 700) E[n + a].push([c, m * YUR, m * YUR]); } }
    D.forEach(([k, q, i], x) => { const h = hat[k], u = 2 * n + x; E[i].push([u, GIR[h[1]], 0, h[3] / 2]); E[u].push([n + i, 1, 0]); if (q) { const w = h[6][q] - h[6][q - 1], kp = [D[x - 1][2], i].map(z => ist[z][0]).join() === 'Zincirlikuyu,15 Temmuz Şehitler Köprüsü'; E[u].push([u - 1, w, 0, 0, kp]); E[u - 1].push([u, w, 0, 0, kp]); } });
  }
  // x, y (metre) noktasından bütün düğümlere dakika. gece: yalnız metrobüs; koprusuz: 15 Temmuz kapalı. Hatlar iki yönde aynı sürer sayıldığından ters yönde de kullanılır
  ulas(x, y, { gece, koprusuz } = {}) {
    const T = new Float64Array(this.N).fill(1e9), Z = new Float64Array(this.N), Y = new Int32Array(this.N).fill(-1), bit = new Uint8Array(this.N), q = [], n2 = 2 * this.n;
    this.ist.forEach((s, i) => { const m = Math.hypot(s[1] - x, s[2] - y); if (m <= EN) { T[i] = Z[i] = m * YUR; q.push(i); } });
    while (q.length) { let e = 0; for (let i = 1; i < q.length; i++) if (T[q[i]] < T[q[e]]) e = i; const u = q[e]; q[e] = q.at(-1); q.pop(); if (bit[u]) continue; bit[u] = 1;
      for (const [v, w, yu, bk = 0, kp] of this.E[u]) { if (kp && koprusuz) continue; if (gece && v >= n2 && this.hat[this.D[v - n2][0]][1] !== 'b') continue; const t = T[u] + w + (bk && gece ? GECE : bk); if (Z[u] + yu <= ENCOK && t < T[v] - 1e-9) { T[v] = t; Z[v] = Z[u] + yu; Y[v] = u; q.push(v); } } }
    return { T, Z, Y, x, y };
  }
  // ulas() sonucundan x, y noktasına: [dakika, son düğüm, yürüme]. Baştan sona yürümek daha kısaysa düğüm −1
  var(U, x, y) { const d = Math.hypot(U.x - x, U.y - y) * YUR; let r = d <= ENCOK ? [d, -1, d] : [1e9, -1, 0]; this.ist.forEach((s, i) => { const m = Math.hypot(s[1] - x, s[2] - y) * YUR, u = this.n + i; if (m <= EN * YUR && U.T[u] + m < r[0] && U.Z[u] + m <= ENCOK) r = [U.T[u] + m, u, U.Z[u] + m]; }); return r; }
  // adımlar: [{ hat, dk, ist: [istasyon no] } ...] ve toplam yürüme
  yol(U, x, y) {
    const [dk, d, yuru] = this.var(U, x, y); if (dk > 1e8) return null; const zin = []; for (let u = d; u >= 0; u = U.Y[u]) zin.push(u); zin.reverse(); const A = []; let son = null;
    for (const u of zin) { if (u < 2 * this.n) { son = null; continue; } const [k, , i] = this.D[u - 2 * this.n]; if (!son) A.push(son = { hat: this.hat[k], ist: [i], bas: U.T[u], dk: 0 }); else { son.ist.push(i); son.dk = U.T[u] - son.bas; } } return { dk, adim: A, yuru };
  }
}
