// Hesap çekirdeği: veriyi açar, yol sürelerini ve "buradan kaç dakika" sorusunu hesaplar.
// Süre = parça uzunluğu / (parçanın gece hızı x o hücrenin o saatteki hız oranı)
// veri/paketle.py’nin sıkıştırmak için farka çevirdiği dizileri kayıpsız geri kurar
export function coz(tampon, { p, NX, NY }) {
  const T = { u1: Uint8Array, i2: Int16Array, u2: Uint16Array, f4: Float32Array },
    u = new Uint8Array(tampon),
    H = NX * NY,
    d = {};
  // işaretli 16 bit farklar: n üst bayt, sonra n alt bayt
  const fark = (yer, n) => i => {
    const v = (u[yer + i] << 8) | u[yer + n + i];
    return (v >> 1) ^ -(v & 1);
  };
  for (const [ad, [yer, adet, tur, kod]] of Object.entries(p)) {
    if (!kod) {
      d[ad] = new T[tur](tampon, yer, adet);
      continue;
    }
    const c = (d[ad] = new T[tur](adet));
    if (kod === 's') {
      for (let g = 0, i = yer; g < adet; g += 24 * H)
        for (let h = 0; h < H; h++) for (let s = 0, v = 0; s < 24; s++) c[g + s * H + h] = v = (v + u[i++]) & 255;
    } else if (kod === 'b') {
      const B = d.bn.length,
        n = adet / 2;
      for (let e = 0; e < 2; e++) {
        const ilk = fark(yer + e * 2 * n, B),
          ic = fark(yer + e * 2 * n + 2 * B, n - B);
        for (let b = 0, i = 0, j = 0, bas = 0; b < B; b++) {
          let v = (bas += ilk(b)),
            f1 = 0,
            f2 = 0;
          c[i++ * 2 + e] = v;
          for (let k = 1; k < d.bn[b]; k++) {
            const f = ic(j++) - (k > 2 ? f2 : 0);
            c[i++ * 2 + e] = v += f;
            f2 = f1;
            f1 = f;
          }
        }
      }
    } else {
      if (!/^f[1-9]$/.test(kod)) throw new Error('bilinmeyen kod: ' + ad + ' ' + kod); // eski sayfa, yeni veri
      const w = +kod[1],
        n = adet / w;
      for (let e = 0; e < w; e++) {
        const f = fark(yer + e * 2 * n, n);
        for (let i = 0, v = 0; i < n; i++) c[i * w + e] = v += f(i);
      }
    }
  }
  return d;
}
// hangi günün yavaşlaması hangi ayarla; özel günler kendi gün türünün ayarını kullanır
const AYAR_GUN = {
    hici: 'hici',
    ramazan: 'hici',
    kar: 'hici',
    pzt: 'hici',
    sal: 'hici',
    car: 'hici',
    per: 'hici',
    cum: 'cum',
    mart8: 'cum',
  },
  AYAR_SON = { hsonu: 'hsonu', yasak: 'hsonu', cmt: 'hsonu', paz: 'hsonu' },
  YAVAS_GUN = ['hici', 'cum', 'hsonu', 'ramazan', 'guncel'];
export const EN_AZ = 5; // araba yolculuğu en az 5 dakika sayılır: arabaya binmek, sokağa çıkmak (bizim varsayımımız)
export class Ag {
  // sehir (sehir.js): { ayar, merkez, gecis }. ayar null ise hızlar ölçüldüğü gibidir
  constructor(d, b, sehir) {
    this.sehir = sehir;
    this.ayar = sehir.ayar;
    this.czK = new Map();
    this.d = d;
    this.b = b;
    this.E = d.yn.length;
    this.N = d.dn.length / 2;
    const { NX, NY } = b,
      U = 1.25;
    this.hucre = NX * NY;
    const { orta, ic, dis } = sehir.merkez;
    // ayar bölgesi: ic’ten yakın hücre merkez (4), dis’tan uzak çevre (0), arası kademeli. Çizelgedeki yer = bölge x 256
    this.bolge = Uint16Array.from({ length: this.hucre }, (_, h) => {
      const m = Math.hypot(b.x0 + ((h % NX) + 0.5) * b.dx - orta[0], b.y0 + (Math.floor(h / NX) + 0.5) * b.dy - orta[1]);
      return Math.round(Math.min(1, Math.max(0, (dis - m) / (dis - ic))) * 4) * 256;
    });
    // her yol parçasının geçtiği hücreler
    this.bas = new Uint32Array(this.E + 1);
    let top = 0;
    for (let e = 0; e < this.E; e++) {
      this.bas[e] = top;
      top += d.yn[e];
    }
    this.bas[this.E] = top;
    this.pb = new Float32Array(top);
    this.ph = new Uint16Array(top);
    this.mesafe = new Float32Array(top);
    for (let e = 0; e < this.E; e++) {
      let m = 0;
      for (let k = this.bas[e]; k < this.bas[e + 1] - 1; k++) {
        const x = d.yp[k * 3] * U,
          y = d.yp[k * 3 + 1] * U,
          x2 = d.yp[k * 3 + 3] * U,
          y2 = d.yp[k * 3 + 4] * U;
        const i = Math.min(NX - 1, Math.max(0, Math.floor(((x + x2) / 2 - b.x0) / b.dx))),
          j = Math.min(NY - 1, Math.max(0, Math.floor(((y + y2) / 2 - b.y0) / b.dy)));
        this.pb[k] = Math.hypot(x2 - x, y2 - y);
        this.ph[k] = j * NX + i;
        m += this.pb[k];
        this.mesafe[k + 1] = m;
      }
    }
    // komşuluk listesi
    const say = new Uint32Array(this.N + 1),
      t = d.yt,
      yd = d.yd;
    for (let e = 0; e < this.E; e++) {
      if (t[e] & 16) say[yd[e * 2] + 1]++;
      if (t[e] & 32) say[yd[e * 2 + 1] + 1]++;
    }
    for (let n = 0; n < this.N; n++) say[n + 1] += say[n];
    this.kom = say;
    const yaz = say.slice();
    this.kn = new Uint16Array(say[this.N]);
    this.ke = new Uint16Array(say[this.N]);
    for (let e = 0; e < this.E; e++) {
      const a = yd[e * 2],
        z = yd[e * 2 + 1];
      if (t[e] & 16) {
        this.kn[yaz[a]] = z;
        this.ke[yaz[a]++] = e;
      }
      if (t[e] & 32) {
        this.kn[yaz[z]] = a;
        this.ke[yaz[z]++] = e;
      }
    }
  }
  oran(gun, saat, h) {
    return this.d.hiz[(gun * 24 + saat) * this.hucre + h] / 200;
  }
  // o günün 24 saati için hız çizelgesi: bölge + ölçülen bayt (200 = gece hızı) -> otoyol dışı yolda ayarlı değer
  cizelge(gun, dizi) {
    let g = !dizi || dizi === this.d.hiz ? this.b.gun[gun] : YAVAS_GUN[gun];
    if (g === 'guncel') g = this.b.guncelTur;
    const K = this.ayar?.[AYAR_GUN[g] || AYAR_SON[g]];
    // çizelge yalnız katsayılara bağlıdır: aynı katsayıyla bir kez kurulur
    return this.czK.get(K) || this.czK.set(K, this.cizelgeKur(K)).get(K);
  }
  cizelgeKur(K) {
    return Array.from({ length: 24 }, (_, s) =>
      Float32Array.from({ length: 5 * 256 }, (_, i) => {
        const v = i & 255,
          m = (i >> 8) / 4;
        return K && v && v < 200 ? 200 / (1 + (200 / v - 1) * (K.merkez[s] * m + K.cevre[s] * (1 - m))) : v;
      }),
    );
  }
  // hücredeki yavaşlama katı (otobüs için; otoyol dışı ayarla)
  yavas(h, saat, gun = 0) {
    const ad = gun + (this.b.guncelTur || '');
    if (this.czAyar !== this.ayar) [this.cz, this.czAyar] = [{}, this.ayar];
    const C = (this.cz[ad] ||= this.cizelge(gun));
    return Math.max(1, 200 / Math.max(40, C[saat][this.bolge[h] + this.d.hiz[(gun * 24 + saat) * this.hucre + h]]));
  }
  // bir günün 24 saati (ya da yalnız biri) için her parçanın süresi (dakika)
  sureler(gun, dizi, tek) {
    const W = [],
      C = this.cizelge(gun, dizi),
      yt = this.d.yt,
      B = this.bolge;
    for (let s = 0; s < 24; s++) {
      if (tek !== undefined && s !== tek) {
        W.push(null);
        continue;
      }
      const w = new Float32Array(this.E),
        o = (gun * 24 + s) * this.hucre,
        hz = dizi || this.d.hiz;
      for (let e = 0; e < this.E; e++) {
        let t = 0;
        if (yt[e] & 7)
          for (let k = this.bas[e]; k < this.bas[e + 1] - 1; k++) t += this.pb[k] / C[s][B[this.ph[k]] + hz[o + this.ph[k]]];
        else for (let k = this.bas[e]; k < this.bas[e + 1] - 1; k++) t += this.pb[k] / hz[o + this.ph[k]];
        w[e] = ((t * 200) / this.d.yv[e]) * 0.06;
      }
      W.push(w);
    }
    return W;
  }
  yakin(x, y) {
    let en = 1e12,
      n = 0;
    const p = this.d.dn;
    for (let i = 0; i < this.N; i++) {
      const a = p[i * 2] * 1.25 - x,
        b = p[i * 2 + 1] * 1.25 - y,
        m = a * a + b * b;
      if (m < en) {
        en = m;
        n = i;
      }
    }
    return n;
  }
  // r metre çevredeki düğüm adayları, numara sırasıyla: 1 km'lik karelere bir kez dağıtılır, her aramada bütün ağ gezilmez
  cevre(x, y, r) {
    const no = (i, j) => i * 100003 + j,
      k = v => Math.floor(v / 1000);
    if (!this.kareler) {
      this.kareler = new Map();
      for (let i = 0; i < this.N; i++) {
        const a = no(k(this.d.dn[i * 2] * 1.25), k(this.d.dn[i * 2 + 1] * 1.25)),
          L = this.kareler.get(a);
        L ? L.push(i) : this.kareler.set(a, [i]);
      }
    }
    const L = [];
    for (let i = k(x - r); i <= k(x + r); i++)
      for (let j = k(y - r); j <= k(y + r); j++) L.push(...(this.kareler.get(no(i, j)) || []));
    return L.sort((a, b) => a - b);
  }
  // çevredeki yol düğümleri ve oraya varış dakikası (ara sokakta saatte 20 km); tek düğüm bölünmüş yolun ters yanına düşebilir
  // Yalnız otoyola bağlı düğümler ve su (kıyı çizgisi) arkasında kalanlar sayılmaz
  yakinlar(x, y, r = 600) {
    const p = this.d.dn,
      { yd, yt } = this.d,
      L = [];
    if (!this.sokak) {
      this.sokak = new Uint8Array(this.N);
      for (let e = 0; e < this.E; e++) if (yt[e] & 7) this.sokak[yd[e * 2]] = this.sokak[yd[e * 2 + 1]] = 1;
    }
    for (const i of this.cevre(x, y, r)) {
      const a = p[i * 2] * 1.25,
        b = p[i * 2 + 1] * 1.25;
      if (a - x > r || x - a > r || b - y > r || y - b > r || !this.sokak[i]) continue;
      const m = Math.hypot(a - x, b - y);
      if (m <= r) L.push([i, (m * 1.3) / 333, a, b]);
    }
    if (!this.kiyi) this.suVar(x, y, x, y);
    const Y = [];
    for (let i = 0, k = this.kiyi; i < k.length; i += 4)
      if (
        Math.min(k[i], k[i + 2]) < x + r &&
        Math.max(k[i], k[i + 2]) > x - r &&
        Math.min(k[i + 1], k[i + 3]) < y + r &&
        Math.max(k[i + 1], k[i + 3]) > y - r
      )
        Y.push(k[i], k[i + 1], k[i + 2], k[i + 3]);
    const K = Y.length ? L.filter(q => !this.suVar(x, y, q[2], q[3], Y)) : L;
    if (K.length) return K;
    if (L.length) return L;
    const n = this.yakin(x, y),
      c = this.dugum(n);
    return [[n, (Math.hypot(c[0] - x, c[1] - y) * 1.3) / 500]];
  }
  // yerin (x, y: km) yola bağlandığı kavşaklar; bir kez bulunur
  kapi(y) {
    return (y.kapi ||= this.yakinlar(y.x * 1000, y.y * 1000));
  }
  // T'ye göre kavşaklardan en erken varılanı: [dakika, düğüm, ara sokak payı]
  enErken(T, K) {
    return K.reduce((m, [n, t]) => (T[n] + t < m[0] ? [T[n] + t, n, t] : m), [1e9, K[0][0], K[0][1]]);
  }
  // A'dan Z'ye saat an[0]'da çıkış. q: iz sürülmüş ulas(kapi(A), …) sonucu. dk: süre, ham: alt sınırsız; yol: parçalar
  // yol.uc: ilk ve son kavşak, onlara giden ara sokak dakikaları
  guzergah(q, Z) {
    const [ham, z, tz] = this.enErken(q.T, this.kapi(Z)),
      yol = [];
    let n = z;
    while (q.Y[n] >= 0) {
      const e = q.Y[n] >> 1;
      yol.push(e);
      n = this.d.yd[e * 2 + (q.Y[n] & 1)];
    }
    yol.reverse();
    yol.uc = { a: n, z, ta: q.T[n], tz };
    return { dk: Math.max(EN_AZ, ham), ham, yol };
  }
  // iki nokta arasındaki düz çizgi kıyıyı kesiyor mu?
  suVar(x, y, X, Y, yakin) {
    const { kn, kp } = this.d;
    if (!this.kiyi) {
      const K = [];
      let k = 0;
      for (const n of kn) {
        for (let j = 0; j < n - 1; j++)
          K.push(kp[(k + j) * 2] * 1.25, kp[(k + j) * 2 + 1] * 1.25, kp[(k + j) * 2 + 2] * 1.25, kp[(k + j) * 2 + 3] * 1.25);
        k += n;
      }
      this.kiyi = new Float32Array(K);
    }
    const K = yakin || this.kiyi,
      x0 = Math.min(x, X),
      x1 = Math.max(x, X),
      y0 = Math.min(y, Y),
      y1 = Math.max(y, Y),
      yon = (a, b, c, d, e, f) => (c - a) * (f - b) - (d - b) * (e - a);
    for (let i = 0; i < K.length; i += 4) {
      const a = K[i],
        b = K[i + 1],
        c = K[i + 2],
        d = K[i + 3];
      if (Math.max(a, c) < x0 || Math.min(a, c) > x1 || Math.max(b, d) < y0 || Math.min(b, d) > y1) continue;
      if (yon(x, y, X, Y, a, b) > 0 !== yon(x, y, X, Y, c, d) > 0 && yon(a, b, c, d, x, y) > 0 !== yon(a, b, c, d, X, Y) > 0)
        return true;
    }
    return false;
  }
  dugum(n) {
    return [this.d.dn[n * 2] * 1.25, this.d.dn[n * 2 + 1] * 1.25];
  }
  // an[2]: tek günlük veri, gece yarısından başa dönülmez
  // Dijkstra: baslangictan bütün düğümlere dakika. an = [saat, yön] verilirse w 24 saatin dizisidir: her yola o an oradan
  // geçilen saatin hızıyla girilir (yön 1: saatinde çıkış, ileri; −1: saatinde varış, ulasTers ile geriye)
  ulas(bas, w, iz, an) {
    const T = new Float64Array(this.N).fill(1e9),
      Y = iz ? new Int32Array(this.N).fill(-1) : null,
      q = [],
      qt = [];
    const it = (n, t) => {
      let i = q.length;
      q.push(n);
      qt.push(t);
      while (i) {
        const p = (i - 1) >> 1;
        if (qt[p] <= t) break;
        q[i] = q[p];
        qt[i] = qt[p];
        i = p;
      }
      q[i] = n;
      qt[i] = t;
    };
    for (const q of Array.isArray(bas) ? bas : [[bas, 0]])
      if (q[1] < T[q[0]]) {
        T[q[0]] = q[1];
        it(q[0], q[1]);
      }
    while (q.length) {
      const n = q[0],
        t = qt[0],
        sn = q.pop(),
        st = qt.pop();
      if (q.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= q.length) break;
          if (c + 1 < q.length && qt[c + 1] < qt[c]) c++;
          if (qt[c] >= st) break;
          q[i] = q[c];
          qt[i] = qt[c];
          i = c;
        }
        q[i] = sn;
        qt[i] = st;
      }
      if (t > T[n]) continue;
      let w1 = w,
        w2 = null,
        f = 0;
      if (an) {
        const s = an[0] + (an[1] * t) / 60,
          [i, j, k] = an[2] ? dogrusal(s, true) : dogrusal((s + 48) % 24);
        w1 = w[i];
        w2 = w[j];
        f = k;
      }
      for (let k = this.kom[n]; k < this.kom[n + 1]; k++) {
        const m = this.kn[k],
          y = t + (w2 ? w1[this.ke[k]] * (1 - f) + w2[this.ke[k]] * f : w1[this.ke[k]]);
        if (y < T[m]) {
          T[m] = y;
          if (Y) Y[m] = this.ke[k] * 2 + (this.d.yd[this.ke[k] * 2] === n ? 0 : 1);
          it(m, y);
        }
      }
    }
    return { T, Y };
  }
  // Boğaz geçişleri ve iki yaka: geçişler çıkarılınca ağ iki parçaya ayrılır
  bogaz() {
    if (this.kita) return;
    const { yp, yt, yd, yl } = this.d,
      { kopru, tunel } = this.sehir.gecis;
    this.gecis = [];
    for (let e = 0; e < this.E; e++) {
      const a = this.bas[e],
        z = this.bas[e + 1] - 1,
        x1 = yp[a * 3] * 1.25,
        x2 = yp[z * 3] * 1.25;
      let kop = false,
        y = 0,
        n = 0;
      for (let k = a; k <= z; k++)
        if (yp[k * 3 + 2] === 66) {
          kop = true;
          y += yp[k * 3 + 1] * 1.25;
          n++;
        }
      if (kop) {
        y /= n;
        this.gecis.push([e, kopru.find(k => y < k[0])[1]]);
      } else if (yt[e] & 8 && yl[e] > tunel.uzun && Math.min(x1, x2) < -tunel.x && Math.max(x1, x2) > tunel.x)
        this.gecis.push([e, tunel.no]);
    }
    const u = new Int32Array(this.N).map((_, i) => i),
      bul = i => {
        while (u[i] !== i) i = u[i] = u[u[i]];
        return i;
      },
      g = new Set(this.gecis.map(q => q[0]));
    for (let e = 0; e < this.E; e++) if (!g.has(e)) u[bul(yd[e * 2])] = bul(yd[e * 2 + 1]);
    this.kita = u.map((_, i) => bul(i));
  }
  // hedefe her düğümden kaç dakika (ters yönde arama)
  ulasTers(son, w, varis, tek) {
    if (!this.tk) {
      const s = new Uint32Array(this.N + 1),
        t = this.d.yt,
        yd = this.d.yd;
      for (let e = 0; e < this.E; e++) {
        if (t[e] & 16) s[yd[e * 2 + 1] + 1]++;
        if (t[e] & 32) s[yd[e * 2] + 1]++;
      }
      for (let n = 0; n < this.N; n++) s[n + 1] += s[n];
      const yaz = s.slice(),
        kn = new Uint16Array(s[this.N]),
        ke = new Uint16Array(s[this.N]);
      for (let e = 0; e < this.E; e++) {
        const a = yd[e * 2],
          z = yd[e * 2 + 1];
        if (t[e] & 16) {
          kn[yaz[z]] = a;
          ke[yaz[z]++] = e;
        }
        if (t[e] & 32) {
          kn[yaz[a]] = z;
          ke[yaz[a]++] = e;
        }
      }
      this.tk = { kom: s, kn, ke };
    }
    const o = { kom: this.kom, kn: this.kn, ke: this.ke };
    Object.assign(this, this.tk);
    try {
      return this.ulas(son, w, false, varis === undefined ? undefined : [varis, -1, tek]).T;
    } finally {
      Object.assign(this, o);
    }
  }
  // her geçişten geçilirse kaç dakika: [15 Temmuz, FSM, Avrasya, YSS]. an verilirse w 24 saatin dizisidir
  gecisler(T, R, w, an) {
    const r = [1e9, 1e9, 1e9, 1e9],
      { yt, yd } = this.d,
      sure = (e, n) => {
        if (!an) return w[e];
        const s = an[0] + Math.min(1e4, T[n]) / 60,
          [i, j, f] = an[2] ? dogrusal(s, true) : dogrusal(s % 24);
        return w[i][e] * (1 - f) + w[j][e] * f;
      };
    for (const [e, g] of this.gecis) {
      const a = yd[e * 2],
        z = yd[e * 2 + 1];
      if (yt[e] & 16) r[g] = Math.min(r[g], T[a] + sure(e, a) + R[z]);
      if (yt[e] & 32) r[g] = Math.min(r[g], T[z] + sure(e, z) + R[a]);
    }
    return r;
  }
  // bir yolun noktaları ve her noktaya kaçıncı dakikada varıldığı; saat ilerler. toplam verilirse dakikalar ona oranlanır
  serit(yol, gun, saat, toplam, tek) {
    const r = [],
      { a, ta, tz } = yol.uc;
    let n = a,
      t = ta,
      m = 0;
    const { yp, yd, yv, hiz } = this.d,
      H = this.hizAl(hiz, gun * 24 * this.hucre);
    for (const e of yol) {
      const duz = yd[e * 2] === n,
        a = this.bas[e],
        z = this.bas[e + 1] - 1;
      for (let i = 0; i <= z - a; i++) {
        const k = duz ? a + i : z - i,
          p = [yp[k * 3] * 0.00125, yp[k * 3 + 1] * 0.00125, yp[k * 3 + 2]];
        if (i) {
          const b = duz ? k - 1 : k,
            c = this.ph[b],
            s = saat + t / 60,
            [g, h, f] = tek ? dogrusal(s, true) : dogrusal(s % 24),
            v = (yv[e] * (H(e, g, c) * (1 - f) + H(e, h, c) * f)) / 200;
          t += (this.pb[b] / v) * 0.06;
          m += this.pb[b] / 1000;
          r.push([...p, t, m, v]);
        } else if (!r.length) r.push([...p, 0, 0, 0], [...p, t, 0, 20]);
      }
      n = duz ? yd[e * 2 + 1] : yd[e * 2];
    }
    if (r.length) {
      const [x, y, z] = r.at(-1);
      r.push([x, y, z, t + tz, m, 20]);
      if (toplam) for (const p of r) p[3] *= toplam / (t + tz);
    }
    return r;
  }
  // saati ilerleyen hesaplar için: (parça, saat, hücre) -> ayarlı hız baytı
  hizAl(dizi, kay) {
    if (!this.ayar) return (e, s, c) => dizi[kay + s * this.hucre + c];
    const C = this.cizelge(kay / (24 * this.hucre), dizi),
      yt = this.d.yt;
    return (e, s, c) => {
      const v = dizi[kay + s * this.hucre + c];
      return yt[e] & 7 ? C[s][this.bolge[c] + v] : v;
    };
  }
  // Varıştan geriye yürür: her yol parçası, oradan geçilen andaki hızla gidilir. Sonuç: çıkış saati (varıştan küçük olabilir, gerekirse eksi)
  geriYuru(son, yol, varis, dizi, kay) {
    const { yp, yd, yv } = this.d;
    const H = this.hizAl(dizi, kay);
    const u = yol.uc; // guzergah'ın yolu: ara sokak dakikaları da sayılır
    let t = varis - (u ? u.tz / 60 : 0),
      n = u ? u.z : son;
    for (let q = yol.length - 1; q >= 0; q--) {
      const e = yol[q],
        duz = yd[e * 2 + 1] === n,
        a = this.bas[e],
        z = this.bas[e + 1] - 1;
      for (let i = 0; i < z - a; i++) {
        const p = duz ? z - 1 - i : a + i,
          [g, h, f] = dogrusal((t + 48) % 24),
          c = this.ph[p],
          v = (yv[e] * (H(e, g, c) * (1 - f) + H(e, h, c) * f)) / 200;
        t -= this.pb[p] / 1000 / v;
      }
      n = duz ? yd[e * 2] : yd[e * 2 + 1];
    }
    return u ? Math.min(varis - EN_AZ / 60, t - u.ta / 60) : t;
  }
  // Çıkıştan ileriye yürür; sonuç: yolculuk süresi (dakika)
  ileriYuru(bas, yol, cikis, dizi, kay) {
    const { yp, yd, yv } = this.d;
    const H = this.hizAl(dizi, kay);
    const u = yol.uc;
    let t = cikis + (u ? u.ta / 60 : 0),
      n = u ? u.a : bas;
    for (const e of yol) {
      const duz = yd[e * 2] === n,
        a = this.bas[e],
        z = this.bas[e + 1] - 1;
      for (let i = 0; i < z - a; i++) {
        const p = duz ? a + i : z - 1 - i,
          [g, h, f] = dogrusal((t + 48) % 24),
          c = this.ph[p];
        t += this.pb[p] / 1000 / ((yv[e] * (H(e, g, c) * (1 - f) + H(e, h, c) * f)) / 200);
      }
      n = duz ? yd[e * 2 + 1] : yd[e * 2];
    }
    return Math.max(u ? EN_AZ : 0, (t - cikis) * 60 + (u ? u.tz : 0));
  }
  // Her iş günü saat s’de gidip s+10’da dönenin, gece 04’e göre yıllık fazlası [sabah, akşam] (saat, 230 gün)
  yillik(...a) {
    const Y = this.yillikParca(...a);
    let r;
    while (!(r = Y.next()).done);
    return r.value;
  }
  // aynı hesap, her yol aramasından sonra ara verilebilir
  *yillikParca(A, Z, W, saatler, kay = 0) {
    const Y = new Map([A, Z].map(x => [x, {}])),
      yol = (x, y, s) => (Y.get(x)[s] ||= this.guzergah(this.ulas(this.kapi(x), W[s % 24], true), y).yol),
      sure = (x, y, s) => Math.min(...[s, s + 1, s + 2].map(k => this.ileriYuru(null, yol(x, y, k), s, this.d.hiz, kay))),
      hazir = function* (x, y, s) {
        for (const k of [s, s + 1, s + 2]) yield yol(x, y, k);
      };
    for (const s of [4, ...saatler]) {
      yield* hazir(A, Z, s);
      yield* hazir(Z, A, s === 4 ? 4 : s + 10);
    }
    const g = sure(A, Z, 4),
      d = sure(Z, A, 4);
    return saatler.map(s => [((sure(A, Z, s) - g) * 230) / 60, ((sure(Z, A, s + 10) - d) * 230) / 60]);
  }
  // o saatte varmak için en geç çıkış; yollar: her saatin en kısa yolu
  enGecCikis(son, yollar, varis, dizi, kay) {
    let en = -99,
      sec = null;
    const gor = new Set();
    for (let s = Math.floor(varis); s > varis - 4; s--) {
      const y = yollar[(s + 24) % 24];
      if (gor.has(y.join())) continue;
      gor.add(y.join());
      const t = this.geriYuru(son, y, varis, dizi, kay);
      if (t > en) {
        en = t;
        sec = y;
      }
      if (s < en) break;
    }
    return { cikis: en, yol: sec };
  }
  yol(bas, son, Y) {
    const r = [];
    let n = son;
    while (n !== bas && Y[n] >= 0) {
      const e = Y[n] >> 1;
      r.push(e);
      n = this.d.yd[e * 2 + (Y[n] & 1)];
    }
    return r.reverse();
  }
  // verilen dakikada ulaşılan yerlerde yaşayan kişi (nufus.json: düğüm başına kişi ve ara sokak payı, 0,1 dk)
  nufusKur(n) {
    const c = t => Uint8Array.from(atob(t), h => h.charCodeAt(0));
    this.kisiD = new Uint16Array(c(n.kisi).buffer);
    this.kisiA = c(n.ara);
    if (this.kisiD.length !== this.N) throw Error('nufus.json bu yol ağına ait değil');
  }
  // x, y (m) çevresinden çıkıp dk içinde varılan; tek düğümden başlamak bölünmüş yolda sayıyı %60’a varan ölçüde değiştiriyor
  kisiCevre(x, y, w, dk, an) {
    return this.kisi(this.ulas(this.yakinlar(x, y), w, false, an).T, dk);
  }
  kisi(T, dk) {
    let t = 0;
    for (let i = 0; i < this.N; i++) if (this.kisiD[i] && T[i] + this.kisiA[i] / 10 <= dk) t += this.kisiD[i];
    return t;
  }
  // verilen dakikada ulaşılan yol uzunluğu (km)
  alan(T, w, dk) {
    let m = 0;
    const t = this.d.yt,
      yd = this.d.yd,
      L = this.d.yl;
    for (let e = 0; e < this.E; e++) {
      const a = T[yd[e * 2]],
        z = T[yd[e * 2 + 1]];
      let p = 0;
      if (t[e] & 16) p += Math.min(1, Math.max(0, (dk - a) / w[e]));
      if (t[e] & 32) p += Math.min(1, Math.max(0, (dk - z) / w[e]));
      m += L[e] * Math.min(1, p);
    }
    return m / 1000;
  }
}
// tek: tek tarihli gün; gece yarısında aynı günün başına bağlanmaz
export const dogrusal = (s, tek) => {
  if (tek) s = Math.min(23.4999, Math.max(0.5, s));
  const x = (s - 0.5 + 24) % 24,
    i = Math.floor(x),
    f = x - i;
  return [i, (i + 1) % 24, f];
};
