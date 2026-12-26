// Raylı hat, metrobüs ve vapurla kapıdan kapıya süre. Otobüs ve minibüs yok; en yakın durağa yürünür.
// Yürüme kuş uçuşunun 1,3 katı yolla saatte 4,8 km; bekleme sefer aralığının yarısı; istasyona inip çıkma 3 + 1 dk (vapur ve tramvayda 1 + 1).
export const YUR = 1.3 / 4800 * 60, EN = 2000; // dakika / metre, en uzak durak (kuş uçuşu)
const GIR = { r: 3, m: 3, b: 1.5, t: 1, v: 1 };
export class Toplu {
  constructor({ ist, hat }) {
    this.ist = ist; this.hat = hat; const D = this.D = []; this.bas = []; hat.forEach((h, k) => { this.bas.push(D.length); h[5].forEach((i, q) => D.push([k, q, i])); });
    // düğümler: önce duraklar (yaya), sonra her hattın her durağı (araç içi)
    const n = ist.length, N = this.N = n + D.length, E = this.E = Array.from({ length: N }, () => []);
    for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) if (a !== c) { const m = Math.hypot(ist[a][1] - ist[c][1], ist[a][2] - ist[c][2]); if (m < 700) E[a].push([c, 1 + m * YUR]); }
    D.forEach(([k, q, i], x) => { const h = hat[k], g = GIR[h[1]]; E[i].push([n + x, g + h[3] / 2]); E[n + x].push([i, 1]); if (q) { const w = h[6][q] - h[6][q - 1]; E[n + x].push([n + x - 1, w]); E[n + x - 1].push([n + x, w]); } });
  }
  // x, y (metre) noktasından bütün düğümlere dakika. Hatlar iki yönde aynı sürdüğü için ters yönde de kullanılır; bekleme farkı bilerek göz ardı edilir
  ulas(x, y, sadece) {
    const T = new Float64Array(this.N).fill(1e9), Y = new Int32Array(this.N).fill(-1), bit = new Uint8Array(this.N), q = [], kapali = k => sadece && !sadece(this.hat[k]);
    this.ist.forEach((s, i) => { const m = Math.hypot(s[1] - x, s[2] - y); if (m <= EN) { T[i] = m * YUR; q.push(i); } });
    while (q.length) { let e = 0; for (let i = 1; i < q.length; i++) if (T[q[i]] < T[q[e]]) e = i; const u = q[e]; q[e] = q.at(-1); q.pop(); if (bit[u]) continue; bit[u] = 1;
      for (const [v, w] of this.E[u]) { if (v >= this.ist.length && kapali(this.D[v - this.ist.length][0])) continue; if (T[u] + w < T[v] - 1e-9) { T[v] = T[u] + w; Y[v] = u; q.push(v); } } }
    return { T, Y, x, y };
  }
  // ulas() sonucundan x, y noktasına: dakika ve son durak. Yürümek daha kısaysa durak −1
  var(U, x, y) { let en = Math.hypot(U.x - x, U.y - y) * YUR, d = -1; if (en > 45) en = 1e9; this.ist.forEach((s, i) => { const m = Math.hypot(s[1] - x, s[2] - y); if (m <= EN && U.T[i] + m * YUR < en) { en = U.T[i] + m * YUR; d = i; } }); return [en, d]; }
  // adımlar: [{ hat, dk, duraklar: [istasyon no] } ...], yürüme ve bekleme toplamı
  yol(U, x, y) {
    const [dk, d] = this.var(U, x, y); if (dk > 1e8) return null; const n = this.ist.length, zin = []; for (let u = d; u >= 0; u = U.Y[u]) zin.push(u); zin.reverse(); const A = []; let son = null;
    for (const u of zin) { if (u < n) { son = null; continue; } const [k, , i] = this.D[u - n]; if (!son) A.push(son = { hat: this.hat[k], ist: [i], bas: U.T[u], dk: 0 }); else { son.ist.push(i); son.dk = U.T[u] - son.bas; } }
    const yuru = d < 0 ? dk : Math.hypot(this.ist[zin[0]][1] - U.x, this.ist[zin[0]][2] - U.y) * YUR + Math.hypot(this.ist[d][1] - x, this.ist[d][2] - y) * YUR; return { dk, adim: A, yuru, tahmin: A.some(a => a.hat[4]) };
  }
}
