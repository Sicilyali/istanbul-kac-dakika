// Otobüs, raylı hat, metrobüs ve vapurla kapıdan kapıya süre. Minibüs ve dolmuş yok.
// Tur tur arama (RAPTOR): k. turda en çok k araca binilir. Yürüme kuş uçuşunun 1,3 katı yolla saatte 4,8 km.
// Bekleme sefer aralığının yarısı, en çok 12 dk (seyrek hatta yolcu saate bakıp çıkar; aktarmada en çok 20). Toplam yürüme 40 dakikayı aşmaz.
export const YUR = (1.3 / 4800) * 60,
  ENCOK = 40; // dakika / metre, toplam yürüme sınırı
const EN = [1500, 800],
  GEC = { rr: 700, rb: 450, bb: 300 },
  TUR = 4,
  AKTARMA = 4; // en uzak durak (raylı, otobüs), aktarma yürüyüşü (kuş uçuşu m), araç sayısı, seçimde her aktarmaya eklenen “zahmet” dakikası
const GIR = { r: 3, m: 3, b: 1.5, t: 1, v: 1, o: 0 },
  INIS = { r: 1, m: 1, b: 1, t: 0.5, v: 1, o: 0 },
  RENK = '#e0605e';
export class Toplu {
  // R: { ist, hat } raylı ağ (hat.json). O: { durak, hat } İETT (otobus.json). yavas(x, y, saat, gün): o noktada yolun geceye göre kaç kat uzadığı
  // ters: bütün hatlar geriye işler; ulas(iş) o zaman her yerden işe gelişi verir
  constructor(R, O, yavas, { ters = false, hatGecis = [], suCizgi } = {}) {
    this.nr = R.ist.length;
    const X = [],
      Y = [];
    for (const s of R.ist) {
      X.push(s[1]);
      Y.push(s[2]);
    }
    for (let i = 0; i < O.durak.length; i += 2) {
      X.push(O.durak[i] * 2);
      Y.push(O.durak[i + 1] * 2);
    }
    this.X = Float32Array.from(X);
    this.Y = Float32Array.from(Y);
    this.n = X.length;
    this.ist = R.ist;
    this.suCizgi = suCizgi;
    this.yan = Uint8Array.from(X, (x, i) => this.yaka(x, Y[i]));
    const H = (this.H = []);
    for (const h of R.hat)
      for (const ters of [0, 1]) {
        const D = ters ? h[5].slice().reverse() : h[5],
          son = h[6].at(-1),
          s = ters ? h[6].map(v => son - v).reverse() : h[6];
        let kp = [];
        for (const [tur, p, q, g] of hatGecis)
          if (h[1] === tur)
            for (let i = 0; i + 1 < D.length; i++) {
              const [a, z] = [R.ist[D[i]][0], R.ist[D[i + 1]][0]];
              if ((a === p && z === q) || (a === q && z === p)) kp = [[i, g]];
            }
        H.push({ hat: h, tur: h[1], D, s, kp, ar: h[3], bas: h[1] === 'b' ? 0 : 6, bit: h[1] === 'b' ? 24 : 24 });
      }
    for (const [ad, ar, bas, bit, D, ds, kp] of O.hat)
      H.push({ hat: [ad, 'o', RENK], tur: 'o', D: D.map(i => i + this.nr), ds, kp, ar: [ar, ar], bas, bit });
    if (ters)
      for (const h of H) {
        const n = h.D.length;
        h.D = h.D.slice().reverse();
        if (h.s) h.s = h.s.map(v => h.s.at(-1) - v).reverse();
        if (h.ds) h.ds = [0, ...h.ds.slice(1).reverse()];
        h.kp = h.kp.map(([j, g]) => [n - 2 - j, g]);
      }
    // durak -> [hat, sıra]; komşu duraklar için kare ızgara
    const L = (this.L = Array.from({ length: this.n }, () => []));
    H.forEach((h, k) =>
      h.D.forEach((i, q) => {
        if (q + 1 < h.D.length) L[i].push(k, q);
      }),
    );
    this.iz = new Map();
    for (let i = 0; i < this.n; i++) {
      const k = this.kare(this.X[i], this.Y[i]);
      (this.iz.get(k) || this.iz.set(k, []).get(k)).push(i);
    }
    this.yavas = yavas;
    this.ters = ters;
    this.sure = [];
    this.kom = new Array(this.n);
  }
  // suyun hangi yanı (0, 1); karşıdan karşıya yürünmez
  yaka(x, y) {
    const C = this.suCizgi;
    if (!C) return 0;
    let i = 1;
    while (i < C.length - 1 && C[i][0] < y) i++;
    const [a, p] = C[i - 1],
      [b, q] = C[i];
    return x > p + (q - p) * Math.min(1, Math.max(0, (y - a) / (b - a))) ? 1 : 0;
  }
  kare(x, y) {
    return Math.floor(x / 750) * 1000 + Math.floor(y / 750);
  }
  cevre(x, y, r, r2) {
    const A = [],
      yan = this.yaka(x, y),
      n = Math.ceil(r / 750);
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++)
        for (const s of this.iz.get(this.kare(x + i * 750, y + j * 750)) || []) {
          if (this.yan[s] !== yan) continue;
          const m = Math.hypot(this.X[s] - x, this.Y[s] - y);
          if (m <= (s < this.nr ? r : r2)) A.push([s, m * YUR]);
        }
    return A;
  }
  komsu(s) {
    return (this.kom[s] ||= this.cevre(this.X[s], this.Y[s], s < this.nr ? GEC.rr : GEC.rb, s < this.nr ? GEC.rb : GEC.bb).filter(
      q => q[0] !== s,
    ));
  }
  // otobüsün o saatteki dakikaları: İETT’nin tek süresi 06–22’nin ortalaması sayılır (E-3, SG-2 gibi hatlarda trafiği içerdiği belli), yolun o saatteki uzaması bu ortalamaya oranlanır
  oran(x, y, saat, gun) {
    const k = this.yavas.hucre(x, y),
      O = (this.ort ||= new Map());
    let o = O.get(k);
    if (!o) {
      o = 0;
      for (let s = 6; s < 22; s++) o += this.yavas(x, y, s, 0) / 16;
      O.set(k, o);
    }
    return Math.max(0.7, this.yavas(x, y, saat, gun) / o);
  }
  unut() {
    for (const h of this.H) h.st = null;
  } // hızlar değişti
  sureler(h, saat, gun = 0) {
    if (h.tur !== 'o') return h.s;
    const B = (h.st ||= []),
      no = gun * 24 + saat;
    if (B[no]) return B[no];
    const T = new Float32Array(h.D.length);
    for (let i = 1; i < T.length; i++) {
      const a = h.D[i - 1],
        z = h.D[i];
      T[i] = T[i - 1] + (h.ds[i] / 10) * this.oran((this.X[a] + this.X[z]) / 2, (this.Y[a] + this.Y[z]) / 2, saat, gun);
    }
    return (B[no] = T);
  }
  aralik(h, saat, yogun = (saat > 6 && saat < 10) || (saat > 15 && saat < 20)) {
    return h.tur === 'b' && saat < 5 ? 20 : h.ar[yogun ? 0 : 1];
  }
  // ters ağda yolun gerçekte ilk aracı en son bulunur: beklemesi 20 değil 12 dakikayla sınırlıdır
  fazlaBek(U, no) {
    const b = this.ters ? this.aralik(this.H[no], U.saat) / 2 : 0;
    return Math.min(20, b) - Math.min(12, b);
  }
  // an (saat, kesirli) verilmişse her binişin gerçek anında hattın çalışıp çalışmadığına bakılır; açılmasına en çok 20 dk varsa beklenir
  acilis(h, an) {
    const m = ((h.bas - an + 48) % 24) * 60;
    return this.acik(h, an) ? 0 : m <= 20 ? m : 1e9;
  }
  acik(h, an) {
    const c = (an + 48) % 24;
    return h.bit > h.bas ? c >= h.bas && c < h.bit : c >= h.bas || c < h.bit;
  }
  calisir(h, s) {
    return h.bit > h.bas ? s + 1 > h.bas && s < h.bit : s + 1 > h.bas || s < h.bit;
  }
  // x, y (metre) noktasından bütün duraklara. saat: 0–23; kapali: kapalı geçişler (bit 0 15 Temmuz, 1 FSM, 2 Avrasya, 3 Yavuz Selim)
  ulas(x, y, { saat = 12, kapali = 0, az = false, gun = 0, an } = {}) {
    const n = this.n,
      yogun = (saat > 6 && saat < 10) || (saat > 15 && saat < 20),
      ek = az ? 1 : 0; // az: yürümeyi de say (çok yürüten hızlı yol sınırı aşarsa ikinci arama)
    let V = new Float64Array(n).fill(1e9),
      Z = new Float32Array(n),
      isa = new Set();
    const K = [],
      bas = this.cevre(x, y, ...EN);
    for (const [s, m] of bas) {
      V[s] = m;
      Z[s] = m;
      isa.add(s);
    }
    const enI = new Float64Array(n).fill(1e9),
      P0 = null;
    let binis = { V, Z, Y: P0 };
    for (let k = 0; k < TUR && isa.size; k++) {
      const Q = new Map();
      for (const s of isa) {
        const l = this.L[s];
        for (let i = 0; i < l.length; i += 2) {
          const q = Q.get(l[i]);
          if (q === undefined || l[i + 1] < q) Q.set(l[i], l[i + 1]);
        }
      }
      const T = new Float64Array(n).fill(1e9),
        C = new Float32Array(n),
        hat = new Int32Array(n).fill(-1),
        bi = new Int16Array(n),
        in_ = new Int16Array(n),
        yeni = [];
      for (const [no, q0] of Q) {
        const h = this.H[no];
        if (an === undefined && !this.calisir(h, saat)) continue;
        const S = this.sureler(h, saat, gun),
          D = h.D,
          bek = Math.min(k || this.ters ? 20 : 12, this.aralik(h, saat, yogun) / 2),
          gir = GIR[h.tur] + bek;
        let b = -1,
          bt = 1e9,
          bz = 0;
        for (let i = q0; i < D.length; i++) {
          const s = D[i];
          if (b >= 0) {
            const t = bt + S[i] + INIS[h.tur],
              c = t + ek * bz;
            if (c < enI[s] - 1e-6 && (an === undefined || !this.ters || this.acik(h, an - (t - gir) / 60))) {
              enI[s] = c;
              if (T[s] > 1e8) yeni.push(s);
              T[s] = t;
              C[s] = bz;
              hat[s] = no;
              bi[s] = b;
              in_[s] = i;
            }
          }
          const v = binis.V[s],
            acil = v > 1e8 || an === undefined || this.ters ? 0 : this.acilis(h, an + (v + gir) / 60);
          if (v < 1e8 && i + 1 < D.length && acil < 1e8) {
            const t = v + gir + acil - S[i],
              z = binis.Z[s];
            if (b < 0 || t + ek * z < bt + ek * bz) {
              b = i;
              bt = t;
              bz = z;
            }
          }
          if (kapali)
            for (const [j, g] of h.kp)
              if (j === i && (kapali >> g) & 1) {
                b = -1;
                bt = 1e9;
              }
        }
      }
      const nV = new Float64Array(n).fill(1e9),
        nZ = new Float32Array(n),
        nY = new Int32Array(n).fill(-1);
      isa = new Set();
      const koy = (s, t, z, y) => {
        if (z <= ENCOK && t + ek * z < nV[s] + ek * (nV[s] < 1e8 ? nZ[s] : 0)) {
          nV[s] = t;
          nZ[s] = z;
          nY[s] = y;
          isa.add(s);
        }
      };
      K.push({ T, C, hat, bi, in_, binis });
      for (const s of yeni) {
        koy(s, T[s], C[s], s);
        if (k + 1 < TUR) for (const [u, m] of this.komsu(s)) koy(u, T[s] + m, C[s] + m, s);
      }
      binis = { V: nV, Z: nZ, Y: nY };
    }
    return { K, x, y, saat, kapali, az, gun, an };
  }
  // ulas() sonucundan x, y noktasına: [dakika, [tur, durak], yürüme]. Baştan sona yürümek daha kısaysa ikinci öge null
  var(U, x, y) {
    const d = Math.hypot(U.x - x, U.y - y) * YUR;
    let r = d <= ENCOK && this.yaka(U.x, U.y) === this.yaka(x, y) ? [d, null, d] : [1e9, null, 0],
      en = r[0];
    const C = this.cevre(x, y, ...EN);
    U.K.forEach((q, k) => {
      for (const [s, m] of C) {
        if (q.T[s] > 1e8) continue;
        const t = q.T[s] + m - this.fazlaBek(U, q.hat[s]);
        if (t + k * AKTARMA < en && q.C[s] + m <= ENCOK) {
          en = t + k * AKTARMA;
          r = [t, [k, s], q.C[s] + m];
        }
      }
    });
    if (r[0] > 1e8 && !U.az)
      return this.var(
        (U.yedek ||= this.ulas(U.x, U.y, { saat: U.saat, kapali: U.kapali, gun: U.gun, an: U.an, az: true })),
        x,
        y,
      );
    if (U.az) r.U = U;
    return r;
  }
  // adımlar: [{ hat, dk, ist: [durak no] } ...] ve toplam yürüme
  yol(U, x, y) {
    let r = this.var(U, x, y);
    if (!U.az && r[1]) {
      const q = this.var(
          (U.yedek ||= this.ulas(U.x, U.y, { saat: U.saat, kapali: U.kapali, gun: U.gun, an: U.an, az: true })),
          x,
          y,
        ),
        puan = v => v[0] + (v[1] ? v[1][0] * AKTARMA : 0);
      if (puan(q) < puan(r)) r = q;
    } // az yürüyen arama bazen daha hızlısını bulur
    const [dk, s0, yuru] = r;
    if (dk > 1e8) return null;
    const G = r.U || U,
      A = [];
    let [k, s] = s0 || [-1];
    for (; k >= 0; k--) {
      const q = G.K[k],
        h = this.H[q.hat[s]],
        b = q.bi[s],
        i = q.in_[s],
        S = this.sureler(h, U.saat, U.gun);
      A.unshift({ hat: h.hat, ist: h.D.slice(b, i + 1), dk: S[i] - S[b] });
      s = k ? q.binis.Y[h.D[b]] : -1;
    }
    return { dk, adim: A, yuru };
  }
}
