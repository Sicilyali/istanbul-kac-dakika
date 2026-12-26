// İstanbul kaç dakika? — durum, arayüz ve hikâyeler
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { ac, Ag, dogrusal } from './hesap.js';
import { sahneKur, KDK, BUYUT } from './sahne.js';
import { Toplu } from './toplu.js';
import { kartResmi } from './resim.js';

const $ = s => document.querySelector(s),
  tl = (n, k = 0) => n.toLocaleString('tr-TR', { maximumFractionDigits: k, minimumFractionDigits: k });
const telefon = matchMedia('(max-width:760px),(pointer:coarse)').matches,
  az = matchMedia('(prefers-reduced-motion:reduce)').matches;
const M = [111320 * Math.cos((41.02 * Math.PI) / 180), 111070],
  km = (lo, la) => [((lo - 29) * M[0]) / 1000, ((la - 41.02) * M[1]) / 1000];
const YER = [
  ['Taksim', 28.985, 41.037],
  ['Kadıköy İskele', 29.0235, 40.9925],
  ['Levent', 29.011, 41.079],
  ['Eminönü', 28.971, 41.017],
  ['Üsküdar İskele', 29.015, 41.027],
  ['Beşiktaş İskele', 29.007, 41.0415],
  ['Mecidiyeköy', 28.995, 41.067],
  ['Maslak', 29.02, 41.111],
  ['Sabiha Gökçen Havalimanı', 29.3095, 40.906],
  ['İstanbul Havalimanı', 28.742, 41.26],
  ['Bostancı', 29.094, 40.953],
  ['Yenikapı', 28.951, 41.005],
  ['Bakırköy Meydan', 28.872, 40.98],
  ['Ümraniye Meydan', 29.098, 41.026],
  ['Beylikdüzü Meydan', 28.642, 41.001],
  ['Sultanahmet', 28.976, 41.006],
  ['Galata Kulesi', 28.9741, 41.0256],
  ['Eski Atatürk Havalimanı', 28.816, 40.979],
  ['Haydarpaşa', 29.019, 40.9965],
  ['Zincirlikuyu', 29.013, 41.067],
  ['Kozyatağı', 29.098, 40.976],
  ['Mahmutbey', 28.808, 41.056],
].filter(y => y[2] < 41.29);
// halkın kullandığı, resmî mahalle listesinde olmayan semt adları (yaklaşık orta nokta)
const HALK = [
  ['Moda', 29.0255, 40.981, 'Kadıköy'],
  ['Bahariye', 29.029, 40.9855, 'Kadıköy'],
  ['Kalamış', 29.037, 40.9775, 'Kadıköy'],
  ['Nişantaşı', 28.9925, 41.051, 'Şişli'],
  ['Maçka', 28.9945, 41.045, 'Şişli'],
  ['Osmanbey', 28.987, 41.0525, 'Şişli'],
  ['Kurtuluş', 28.9815, 41.049, 'Şişli'],
  ['Bomonti', 28.98, 41.058, 'Şişli'],
  ['Okmeydanı', 28.966, 41.059, 'Şişli'],
  ['Karaköy', 28.977, 41.024, 'Beyoğlu'],
  ['Şişhane', 28.9735, 41.0285, 'Beyoğlu'],
  ['Akatlar', 29.027, 41.084, 'Beşiktaş'],
  ['4. Levent', 29.007, 41.086, 'Beşiktaş'],
  ['Fener', 28.951, 41.0295, 'Fatih'],
  ['Edirnekapı', 28.936, 41.029, 'Fatih'],
  ['Laleli', 28.956, 41.01, 'Fatih'],
  ['Çemberlitaş', 28.9715, 41.0085, 'Fatih'],
  ['Kapalıçarşı', 28.968, 41.0107, 'Fatih'],
  ['Sirkeci', 28.977, 41.0145, 'Fatih'],
  ['Unkapanı', 28.962, 41.0185, 'Fatih'],
  ['Merter', 28.887, 41.008, 'Güngören'],
  ['Florya', 28.79, 40.975, 'Bakırköy'],
  ['İkitelli', 28.798, 41.062, 'Başakşehir'],
  ['Kemerburgaz', 28.913, 41.16, 'Eyüpsultan'],
  ['Eyüp Sultan Camii', 28.934, 41.048, 'Eyüpsultan'],
  ['Çamlıca', 29.069, 41.028, 'Üsküdar'],
  ['Küçükyalı', 29.122, 40.948, 'Maltepe'],
  ['Dragos', 29.151, 40.906, 'Kartal'],
  ['Samandıra', 29.223, 40.988, 'Sancaktepe'],
];
const GUN = {
  guncel: ['Güncel', '', [2026, 12, 15]],
  hici: ['Hafta içi', 'Hafta içi günlerin ortalaması, 2024', [2024, 10, 15]],
  hsonu: ['Hafta sonu', 'Hafta sonu günlerinin ortalaması, 2024', [2024, 10, 13]],
  cum: ['Cuma', 'Cuma günlerinin ortalaması, 2024', [2024, 10, 18]],
  ramazan: ['Ramazan', 'Ramazan’da hafta içi, 2024', [2024, 3, 26]],
  kar: ['Kar fırtınası', '24 Ocak 2022, Pazartesi', [2022, 1, 24]],
  yasak: ['Sokağa çıkma yasağı', '12 Nisan 2020, Pazar', [2020, 4, 12]],
  mart8: ['8 Mart 2024', 'Ramazan’dan önceki son cuma', [2024, 3, 8]],
};
const KAR = [
  0.21, 0.24, 0.21, 0.21, 0.21, 0.14, 0.07, 0.07, 0, 0.07, 0, 0, 0.07, 0.14, 0.07, 0, 0, 0, 0.04, 0.07, 0.07, 0.49, 0.74, 0.74,
]; // ERA5, cm/saat

let semt = [],
  ol = null,
  tp = null,
  topY = null,
  sureA = [];
const st = {
  olcu: 'trafik',
  kapali: 0,
  ev: null,
  semt: null,
  gun: 'hici',
  saat: 18,
  kip: 'trafik',
  oynuyor: false,
  org: null,
  son: null,
  hedefSaat: null,
  simdi: null,
};
let d,
  b,
  ag,
  G,
  K,
  W,
  SO = null,
  yerler,
  yuk,
  yw,
  yh,
  alan = [],
  sure = [],
  yollar = [],
  morfHedef = 0,
  erHedef = 0,
  semtHedef = 0,
  karHedef = 0,
  ucus = null,
  kirli = true;
const etiketler = [];
const GECIS = [
  ['15 Temmuz Köprüsü', '#ff9152'],
  ['Fatih Sultan Mehmet Köprüsü', '#5cc8d6'],
  ['Avrasya Tüneli', '#b99bff'],
  ['Yavuz Sultan Selim Köprüsü', '#a8cf6a'],
];
const YAVAS = ['hici', 'cum', 'hsonu', 'ramazan'],
  WYS = []; // yavaş gün hızları (veri: hy)
let yavasS = [],
  varis = 9;
let gecisS = [],
  SB = null,
  bulusS = [],
  ucak = null;

// ---------- yükleme
async function indir(u, ilerle) {
  const r = await fetch(u);
  if (!r.ok) throw Error(u + ' ' + r.status);
  const o = r.body.getReader(),
    p = [];
  let n = 0;
  for (;;) {
    const { done, value } = await o.read();
    if (done) break;
    p.push(value);
    n += value.length;
    ilerle(value.length);
  }
  const a = new Uint8Array(n);
  let i = 0;
  for (const x of p) {
    a.set(x, i);
    i += x.length;
  }
  return a;
}
// veri-paket.json: gzip’lenmiş ikili veri, base64 metin olarak
async function ac_gz(a) {
  const m = atob(JSON.parse(new TextDecoder().decode(a)).gzip),
    c = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) c[i] = m.charCodeAt(i);
  return new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function resim(a) {
  const i = await createImageBitmap(new Blob([a], { type: 'image/png' }), {
    colorSpaceConversion: 'none',
    premultiplyAlpha: 'none',
  });
  const c = document.createElement('canvas');
  c.width = i.width;
  c.height = i.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(i, 0, 0);
  return x.getImageData(0, 0, i.width, i.height);
}
const nefes = () => new Promise(r => setTimeout(r));
async function basla() {
  let n = 0;
  const il = k => {
    n += k;
    $('#dolu').style.width = Math.min(96, n / 98400) + '%';
  };
  const [v, j, z, y, sm, om, hm, gm, om2, km2] = await Promise.all(
    [
      'veri-paket.json',
      'veri.json',
      'zemin.png',
      'yukselti.png',
      'semt.json',
      'olcu.json',
      'hat.json',
      'guncel.json',
      'otobus.json',
      'kaza.json',
    ].map(u => indir(u, il)),
  );
  b = JSON.parse(new TextDecoder().decode(j));
  d = ac(await ac_gz(v), b);
  gun = JSON.parse(new TextDecoder().decode(gm));
  {
    const n = b.NX * b.NY * 24,
      E = a => {
        const c = new Uint8Array(a.length + n);
        c.set(a);
        return c;
      };
    d.hiz = E(d.hiz);
    d.arac = E(d.arac);
    b.gun.push('guncel');
    GUN.guncel[2] = gun.bit.slice(0, 10).split('-').map(Number);
    guncelKur('ay');
  }
  await nefes();
  ag = new Ag(d, b);
  await nefes();
  semt = JSON.parse(new TextDecoder().decode(sm)).map(([ad, il, x, y, ...t]) => ({
    ad,
    il,
    x: x / 1000,
    y: y / 1000,
    t,
    k: t.map(v => Math.max(0, v / t[4] - 1)),
  }));
  {
    const J = a => JSON.parse(new TextDecoder().decode(a));
    ol = J(om);
    ol.kap = new Uint8Array(await ac_gz(new TextEncoder().encode(JSON.stringify({ gzip: ol.kapali }))));
    ol.yil.forEach(([v, b], i) => {
      semt[i].yv = v;
      semt[i].yb = b;
      semt[i].yl = new Array(24).fill(b ? Math.abs(v) : 0);
    });
    tp = new Toplu(J(hm), J(om2), yavasla);
    kz = J(km2);
  }
  const zi = await resim(z),
    yi = await resim(y);
  yw = yi.width;
  yh = yi.height;
  const hf = new Uint16Array(yw * yh);
  yuk = new Float32Array(yw * yh);
  for (let i = 0; i < yuk.length; i++) {
    yuk[i] = ((yi.data[i * 4] * 256 + yi.data[i * 4 + 1]) / 64000) * BUYUT;
    hf[i] = THREE.DataUtils.toHalfFloat(yuk[i]);
  }
  await nefes();
  G = sahneKur($('#sahne'), d, b, ag, { yuk: hf, yw, yh, semt, zem: zi.data, zw: zi.width, zh: zi.height }, telefon);
  K = new MapControls(G.C, G.R.domElement);
  K.enableDamping = true;
  K.dampingFactor = 0.09;
  K.minDistance = 1.2;
  K.maxDistance = 85;
  K.maxPolarAngle = 1.32;
  K.zoomToCursor = true;
  K.addEventListener('start', () => {
    ucus = null;
  });
  yerler = [
    ...YER.map(([a, lo, la]) => {
      const [x, y] = km(lo, la);
      return { ad: a, il: '', x, y, o: 2 };
    }),
    ...HALK.map(([a, lo, la, il]) => {
      const [x, y] = km(lo, la);
      return { ad: a, il, x, y, o: 1.5 };
    }),
    ...b.yer.map(([a, il, x, y, o]) => ({ ad: a, il, x: x / 1000, y: y / 1000, o })),
  ];
  {
    const q = yerler.find(y => y.ad === 'Beykoz' && y.o === 1);
    if (q) [q.x, q.y] = km(29.0985, 41.1235);
  } // merkez: ilçe ortası ormana düşüyor
  for (const y of yerler) {
    y.n = ag.yakin(y.x * 1000, y.y * 1000);
    const c = ag.dugum(y.n);
    y.uzak = Math.hypot(c[0] / 1000 - y.x, c[1] / 1000 - y.y) > 1.5;
  }
  etiketKur();
  yerler = yerler.filter(y => !y.uzak);
  W = ag.sureler(0);
  boyut();
  bakis('ana', 0);
  gunSec('hici', true);
  arayuz();
  $('#dolu').style.width = '100%';
  requestAnimationFrame(dongu);
  $('#yukle').hidden = true;
  $('#girisdugme').hidden = false;
  {
    const [a, c] = taksim();
    $('#girissoz').textContent =
      `Taksim’den yarım saatte, sabaha karşı dörtte ${tl(a)} km yola varılır. Akşam altıda ${tl(c)} km kalır.`;
  }
  st.oynuyor = !az;
  baglantiAc();
  document.body.dataset.hazir = 1;
}

// ---------- güncel gün: 2024’te ölçülen hızlar, İBB’nin bugünkü şehir indeksiyle ölçeklenir (veri/guncel.py)
let kz = null,
  kazaN = null,
  gun = null,
  canli = null;
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  gecik = i => gun.a + gun.b * i;
// tur 'ay': son dört haftanın iş günleri; 'anlik': bugünün türü, içinde bulunulan saat canlı indeksle (yoksa son dört haftanın o saatiyle)
function guncelKur(tur, an) {
  const [t, tb] = tur === 'ay' ? [0, 'hici'] : { Fri: [1, 'cum'], Sat: [2, 'hsonu'], Sun: [2, 'hsonu'] }[an.gun] || [0, 'hici'],
    n = b.NX * b.NY,
    o = b.gun.indexOf(tb) * 24 * n,
    y = b.gun.indexOf('guncel') * 24 * n,
    H = gun.son[t].slice(),
    c = tur === 'anlik' && canli && Math.abs(Date.now() - Date.parse(canli.zaman)) < 54e5;
  if (c) H[Math.floor(an.saat)] = canli.TI;
  const kt = H.map((i, h) => Math.min(3, Math.max(0.3, (gecik(i) / gecik(gun.yil[t][h])) * gun.duzey))),
    f = (r, k) => (r >= 1 ? r : 1 / (1 + (1 / Math.max(r, 0.05) - 1) * k));
  for (let h = 0; h < 24; h++)
    for (let i = 0; i < n; i++) d.hiz[y + h * n + i] = Math.round(f(d.hiz[o + h * n + i] / 200, kt[h]) * 200);
  d.arac.set(d.arac.subarray(o, o + 24 * n), y);
  {
    const m = YAVAS.length * 24 * n,
      e = YAVAS.indexOf(tb) * 24 * n;
    if (d.hy.length === m) {
      const z = new d.hy.constructor(m + 24 * n);
      z.set(d.hy);
      d.hy = z;
    }
    for (let h = 0; h < 24; h++)
      for (let i = 0; i < n; i++) d.hy[m + h * n + i] = Math.round(f(d.hy[e + h * n + i] / 200, kt[h]) * 200);
    WYS[YAVAS.length] = null;
  }
  /* yavaş gün de aynı katsayıyla */ b.ozet.guncel = b.ozet[tb].map(([r, s], h) => [f(r, kt[h]), s]);
  st.guncel = { tur, tb, canli: c };
  const [, A, G2] = gun.bit.slice(0, 10).split('-').map(Number),
    [, a1, g1] = gun.bas.split('-').map(Number),
    ara2 = `${g1} ${AYLAR[a1 - 1]} – ${G2} ${AYLAR[A - 1]} ${gun.bit.slice(0, 4)}`;
  GUN.guncel[1] =
    tur === 'ay'
      ? `${ara2} iş günleri, tahmin`
      : c
        ? `Canlı şehir indeksi ${canli.TI}; tahmin`
        : `Son dört haftanın ${['iş günleri', 'cumaları', 'hafta sonları'][t]}, tahmin`;
  GUN.guncel[0] = tur === 'ay' ? 'Son dört hafta' : 'Şu an';
  G?.tazele(b.gun.indexOf('guncel'));
  tp?.unut();
}
const canliOku = async () => {
  try {
    const r = await fetch('https://raw.githubusercontent.com/mveyseldelibas/ibb-trafik-indeks/main/canli.json', {
      signal: AbortSignal.timeout(4000),
    });
    if (r.ok) canli = await r.json();
  } catch {
    /* sayfa dışarıya kapalıysa ya da bağlantı yoksa son dört hafta kullanılır */
  }
};
const yavasNo = () => (st.gun === 'guncel' ? YAVAS.length : YAVAS.indexOf(st.gun));
// ---------- hesaplar
const kare = () => {
  const [i, j, f] = dogrusal(st.saat, tekGun());
  return [i, j, f];
};
const tekGun = () => ['kar', 'yasak', 'mart8'].includes(st.gun);
const dilim = () => Math.floor(st.saat + 1e-6) % 24,
  ara = a => a[dilim()],
  aralik = i => `${String(i).padStart(2, '0')}–${String(i + 1).padStart(2, '0')}`; // yazılar ölçümün saat dilimini gösterir
let arter = []; // otoyol ve ekspres yolların saat saat yavaşlaması (%)
function arterBul() {
  const { yt, yl, yv } = d;
  arter = W.map(w => {
    let g = 0,
      s = 0;
    for (let e = 0; e < ag.E; e++)
      if ((yt[e] & 7) < 2) {
        g += (yl[e] / yv[e]) * 0.06;
        s += w[e];
      }
    return Math.round((1 - g / s) * 100);
  });
}
let sira = 0,
  W0 = null,
  yil = null,
  mesai = 8;
const MESAI = [6, 7, 8, 9, 10, 11]; // yil: her gidiş saati için [sabah, akşam] yıllık fazla (saat)
async function yenidenHesapla() {
  W = ag.sureler(b.gun.indexOf(st.gun));
  arterBul();
  ag.bogaz();
  const WA = W;
  W = kapat(W);
  sureA = [];
  topluHesap();
  alan = [];
  sure = [];
  yollar = [];
  gecisS = [];
  bulusS = [];
  yavasS = [];
  const yi = yavasNo(),
    yv = yi >= 0 && st.son && !st.bulus,
    WY = yv && kapat((WYS[yi] ||= ag.sureler(yi, d.hy)));
  SB = st.bulus && st.son ? [] : null;
  const kars = st.org && st.son && ag.kita[st.org.n] !== ag.kita[st.son.n];
  const no = ++sira;
  if (st.org) {
    SO = [];
    const [i, j] = kare(),
      hepsi = [i, j, ...Array.from({ length: 24 }, (_, k) => k).filter(k => k !== i && k !== j)];
    let son = performance.now();
    for (const s of hepsi) {
      const q = ag.ulas(st.org.n, W[s], true);
      SO[s] = q.T;
      alan[s] = ag.alan(q.T, W[s], 30);
      if (st.son) {
        sure[s] = q.T[st.son.n];
        if (st.kapali) sureA[s] = ag.ulas(st.org.n, WA[s]).T[st.son.n];
        if (yv) yavasS[s] = Math.max(sure[s], ag.ulas(st.org.n, WY[s]).T[st.son.n]);
        yollar[s] = ag.yol(st.org.n, st.son.n, q.Y);
        if (kars) gecisS[s] = ag.gecisler(q.T, ag.ulasTers(st.son.n, W[s]), W[s]);
        if (SB) {
          SB[s] = ag.ulas(st.son.n, W[s]).T;
          bulusS[s] = bulusBul(s);
        }
      }
      if (telefon && performance.now() - son > 150) {
        await nefes();
        if (no !== sira) return;
        son = performance.now();
      }
    }
  } else SO = null;
  yil = st.org && st.son && !st.kapali ? ag.yillik(st.org.n, st.son.n, (W0 ||= ag.sureler(0)), MESAI) : null;
  kirli = true;
  kartCiz();
  egriCiz();
  yazilar();
}
let sonYol = null;
// ---------- kapalı geçişler (bit k = GECIS[k]) her görünümde geçerlidir
const kapat = w =>
  st.kapali
    ? w.map(a => {
        const c = a.slice();
        for (const [e, g] of ag.gecis) if ((st.kapali >> g) & 1) c[e] = 1e9;
        return c;
      })
    : w;
const kapaliAd = () =>
  GECIS.filter((_, k) => (st.kapali >> k) & 1)
    .map((g, _, L) => (L.length > 1 && g[0][0] === 'F' ? 'FSM' : g[0].replace(/ (Köprüsü|Tüneli)$/, '')))
    .join(', ')
    .replace(/, ([^,]*)$/, ' ve $1');
function kapaliKoy(m) {
  if (m === st.kapali || m === 15) return;
  st.kapali = m;
  ekHesap();
  yenidenHesapla();
  st.semtDilim = -1;
  if (st.semt?.L) st.semt = topla(st.semt);
  document.body.classList.toggle('kapanmis', !!m);
  if (st.kip === 'semt') {
    semtYaz();
    lejant();
    yazilar();
  }
  for (const q of etiketler)
    if (q.gc !== undefined) {
      q.e.classList.toggle('kapali', !!((m >> q.gc) & 1));
      q.e.textContent = q.ad + ((m >> q.gc) & 1 ? ' kapalı' : '');
      q.en = 0;
    }
}
function ekHesap() {
  const n = semt.length,
    m = st.kapali,
    K = ol.kap;
  semt.forEach((s, i) => {
    s.tb = Array.from({ length: 24 }, (_, h) => K[h * n + i] / 2);
    s.ek = Array.from({ length: 24 }, (_, h) => (m ? K[(m * 24 + h) * n + i] / 3 : 0));
  });
  st.ekMx = Math.max(8, ...semt.flatMap(s => s.ek));
}
// ---------- metro, metrobüs, vapur
const hucre = (x, y) => {
    const i = Math.min(b.NX - 1, Math.max(0, Math.floor((x - b.x0) / b.dx))),
      j = Math.min(b.NY - 1, Math.max(0, Math.floor((y - b.y0) / b.dy)));
    return j * b.NX + i;
  },
  yavasla = Object.assign((x, y, h, g = 0) => Math.max(1, 200 / Math.max(40, d.hiz[(g * 24 + h) * b.NY * b.NX + hucre(x, y)])), {
    hucre,
  });
const topluYol = (A, Z, h, kapali = 0) =>
  tp.yol(tp.ulas(A.x * 1000, A.y * 1000, { saat: h, kapali, gun: b.gun.indexOf(st.gun) }), Z.x * 1000, Z.y * 1000);
function topluHesap() {
  topY = !st.org || !st.son || st.bulus || tekGun() ? null : { s: [], son: null };
  if (!topY) G.topluCiz([]);
}
function topluSimdi() {
  if (!topY) return null;
  const h = dilim();
  return topY.s[h] !== undefined ? topY.s[h] : (topY.s[h] = topluYol(st.org, st.son, h, st.kapali));
}
function topluSerit() {
  const r = topluSimdi();
  if (topY.son === r) return;
  topY.son = r;
  if (!r || !r.adim.length) return G.topluCiz([]);
  const N = (a, z) => {
      const n = Math.max(1, Math.ceil(Math.hypot(a[0] - z[0], a[1] - z[1]) / 0.3)),
        q = [];
      for (let i = 0; i <= n; i++) {
        const x = a[0] + ((z[0] - a[0]) * i) / n,
          y = a[1] + ((z[1] - a[1]) * i) / n;
        q.push([x, y, yukAl(x, y) + 0.05]);
      }
      return q;
    },
    I = i => [tp.X[i] / 1000, tp.Y[i] / 1000],
    P = [];
  let o = [st.org.x, st.org.y];
  for (const a of r.adim) {
    P.push({ renk: '#f4efe6', yaya: true, nok: N(o, I(a.ist[0])) });
    P.push({ renk: a.hat[2], nok: a.ist.slice(1).flatMap((k, i) => N(I(a.ist[i]), I(k))) });
    o = I(a.ist.at(-1));
  }
  P.push({ renk: '#f4efe6', yaya: true, nok: N(o, [st.son.x, st.son.y]) });
  G.topluCiz(P);
}
function topluYaz() {
  const p = $('#toplu'),
    v = !!topY;
  p.hidden = !v;
  if (!v) return;
  topluSerit();
  const r = topluSimdi(),
    B = document.createElement('b');
  if (!r) {
    p.textContent = 'Bu saatte toplu taşımayla uygun yol bulunamadı.';
    return;
  }
  B.textContent = `${Math.round(r.dk)} dk`;
  if (!r.adim.length) {
    p.replaceChildren('Yürüyerek ', B);
    return;
  }
  p.replaceChildren(
    hatAd(r),
    ' ',
    B,
    `, ${Math.round(r.yuru)} dakikası yürüyüş `,
    ...r.adim.map(a => {
      const e = document.createElement('i');
      e.textContent = a.hat[0].replace(' vapuru', '').replace(' hattı', '');
      e.style.borderColor = a.hat[2];
      return e;
    }),
  );
}
const hatAd = r => {
  const t = new Set(
      r.adim.map(a =>
        a.hat[1] === 'o'
          ? 'otobüs'
          : a.hat[1] === 'b'
            ? 'metrobüs'
            : a.hat[1] === 'v'
              ? 'vapur'
              : a.hat[1] === 't'
                ? 'tramvay'
                : a.hat[0] === 'Marmaray'
                  ? 'Marmaray'
                  : 'metro',
      ),
    ),
    a = [...t],
    s = a.length > 1 ? a.slice(0, -1).join(', ') + ' ve ' + a.at(-1) : a[0];
  return (
    s[0].toLocaleUpperCase('tr') +
    s.slice(1) +
    { metro: 'yla', otobüs: 'le', metrobüs: 'le', vapur: 'la', tramvay: 'la', Marmaray: '’la' }[a.at(-1)]
  );
};
// iki yerden de en geç kalanın en erken vardığı semtler
function bulusBul(s) {
  const A = SO[s],
    B = SB[s],
    r = yerler
      .filter(y => !/Havalimanı/.test(y.ad) && [st.org, st.son].every(u => Math.hypot(u.x - y.x, u.y - y.y) > 1))
      .map(y => {
        y.n ??= ag.yakin(y.x * 1000, y.y * 1000);
        return { y, a: A[y.n], b: B[y.n] };
      })
      .sort((p, q) => Math.max(p.a, p.b) + (p.a + p.b) * 0.12 - Math.max(q.a, q.b) - (q.a + q.b) * 0.12),
    sec = [];
  for (const q of r) {
    if (sec.every(k => Math.hypot(k.y.x - q.y.x, k.y.y - q.y.y) > 1.6)) sec.push(q);
    if (sec.length === 3) break;
  }
  return sec;
}
function dokular() {
  if (!SO || !SO[23]) return;
  const [i, j, f] = kare(),
    a = SO[i],
    c = SO[j];
  if (!a || !c) return;
  const D = G.dug.image.data;
  for (let n = 0; n < ag.N; n++) {
    D[n] = a[n] * (1 - f) + c[n] * f;
    if (SB && SB[i] && SB[j]) D[n] = Math.max(D[n], SB[i][n] * (1 - f) + SB[j][n] * f);
  }
  G.dug.needsUpdate = true;
  const e = G.ken.image.data,
    wa = W[i],
    wc = W[j];
  for (let n = 0; n < ag.E; n++) e[n * 2] = Math.min(999, wa[n] * (1 - f) + wc[n] * f);
  const y = st.son && !st.bulus ? yollar[f < 0.5 ? i : j] : null;
  if (y !== sonYol) {
    for (let n = 0; n < ag.E; n++) e[n * 2 + 1] = 0;
    if (y) for (const n of y) e[n * 2 + 1] = 1;
    sonYol = y;
  }
  G.ken.needsUpdate = true;
}

// ---------- güneş ve gök
function gunes() {
  const [Y, A, Gn] = GUN[st.gun][2],
    N = Math.round((Date.UTC(Y, A - 1, Gn) - Date.UTC(Y, 0, 0)) / 864e5),
    g = ((2 * Math.PI) / 365) * (N - 1 + (st.saat - 12) / 24);
  const dk =
      229.18 *
      (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g)),
    dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
  const ha = (((st.saat * 60 + dk + 4 * 29 - 180) / 4 - 180) * Math.PI) / 180,
    la = (41.02 * Math.PI) / 180;
  const x = -Math.cos(dec) * Math.sin(ha),
    y = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha),
    kz = Math.cos(la) * Math.sin(dec) - Math.sin(la) * Math.cos(dec) * Math.cos(ha),
    U = G.U;
  U.uGunes.value.set(x, y, -kz);
  const s = (a, c, t) => {
      t = Math.min(1, Math.max(0, (t - a) / (c - a)));
      return t * t * (3 - 2 * t);
    },
    gu = s(-0.05, 0.28, y),
    al = s(-0.26, 0.02, y) * (1 - s(0.08, 0.36, y)),
    k = karHedef ? 0.45 : 1;
  U.uGunRenk.value.set(
    (0.0 + 1.75 * gu + 1.7 * al * s(-0.03, 0.06, y)) * k,
    (1.55 * gu + 0.62 * al * s(-0.03, 0.06, y)) * k,
    (1.25 * gu + 0.2 * al * s(-0.03, 0.06, y)) * k,
  );
  U.uGok.value.set(0.05 + 0.2 * gu + 0.1 * al, 0.075 + 0.27 * gu + 0.085 * al, 0.14 + 0.36 * gu + 0.15 * al);
  U.uGece.value = 1 - s(-0.12, 0.1, y);
  document.body.classList.toggle('gunduz', y > 0.06 && U.uMorf.value < 0.5);
  const u = [0.008 + 0.1 * gu + 0.085 * al, 0.014 + 0.17 * gu + 0.035 * al, 0.024 + 0.22 * gu + 0.035 * al];
  if (karHedef) for (let i = 0; i < 3; i++) u[i] = u[i] * 0.7 + 0.05 * (1 + gu * 4);
  U.uUfuk.value.set(...u);
  const t = c => {
    c *= 1.05;
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    return Math.pow(c, 1 / 2.2);
  };
  G.R.setClearColor(new THREE.Color(...u.map((c, i) => t(c * (1 - U.uMorf.value) + [0.006, 0.011, 0.017][i] * U.uMorf.value))));
  G.am.color.setScalar(0.75 - 0.3 * U.uGece.value);
  G.hm.color.setScalar(0.8 - 0.25 * U.uGece.value);
}

// ---------- döngü
let once = 0,
  basKare = 0,
  yav = 0,
  olc = 0,
  oranP = 0;
const sabit = location.search.includes('kalite=sabit');
// yavaş ekran kartında çözünürlüğü kademeli düşür
function kalite(dt) {
  if (sabit || document.hidden || document.body.classList.contains('acilis')) return;
  yav += dt;
  if (++olc < 45) return;
  const o = yav / olc;
  yav = olc = 0;
  const p = G.R.getPixelRatio();
  if (o > 0.034 && p > 0.7) {
    oranP = Math.max(0.7, p * 0.8);
    G.R.setPixelRatio(oranP);
  }
}
function dongu(z) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.1, (z - once) / 1000 || 0);
  once = z;
  kalite(dt);
  const U = G.U;
  U.uT.value += az ? 0 : dt;
  if (st.oynuyor) {
    const s = st.saat + dt * 1.15;
    if (tekGun() && s >= 23.95) {
      saatKoy(23.95);
      oynat(false);
    } else saatKoy(s % 24);
  } else if (st.hedefSaat !== null && z > st.bekle) {
    const f = st.hedefSaat - st.saat,
      m = az ? 99 : dt * st.hiz;
    if (Math.abs(f) < m) {
      saatKoy(st.hedefSaat);
      st.hedefSaat = null;
    } else saatKoy(st.saat + Math.sign(f) * m);
  }
  const yak = (u, h, v) => {
    const f = h - u.value;
    if (Math.abs(f) < 0.002) {
      if (u.value !== h) u.value = h;
    } else u.value += f * Math.min(1, dt * v);
  };
  yak(U.uMorf, morfHedef, az ? 99 : 2.1);
  yak(U.uErisim, erHedef, az ? 99 : 4);
  yak(U.uKar, karHedef, 2);
  yak(U.uSemt, semtHedef, az ? 99 : 2.2);
  yak(U.uEv, st.ev ? 1 : 0, az ? 99 : 5);
  if (st.ev) evCiz(dt);
  G.sutun.visible = U.uSemt.value > 0.002;
  U.uGecis.value = Math.min(1, U.uGecis.value + dt * 2);
  if (kirli) {
    dokular();
    kirli = false;
  }
  if (ucus) {
    ucus.t = Math.min(1, ucus.t + dt / ucus.s);
    const e = ucus.t < 0.5 ? 4 * ucus.t ** 3 : 1 - (-2 * ucus.t + 2) ** 3 / 2;
    G.C.position.lerpVectors(ucus.a, ucus.b, e);
    K.target.lerpVectors(ucus.c, ucus.d, e);
    if (ucus.t === 1) ucus = null;
  }
  if (ucak) ucusAdim(dt);
  if (kazaN) {
    kazaN.visible = !!st.kaza && st.kip === 'trafik' && tur < 0;
    kazaN.material.uniforms.uP.value = G.R.getPixelRatio();
  }
  G.toplu.visible = !!topY && st.kip === 'erisim' && !ucak && tur < 0 && U.uMorf.value < 0.02;
  K.update();
  const T = K.target;
  T.x = Math.max(G.bb[0], Math.min(G.bb[2], T.x));
  T.z = Math.max(-G.bb[3], Math.min(-G.bb[1], T.z));
  const uz = G.C.position.distanceTo(T);
  U.uUzak.value = 34 + uz * 1.35;
  G.C.near = Math.max(0.05, uz * 0.02);
  G.C.far = 120 + uz * 2;
  kaydir(dt);
  gunes();
  const bina = U.uMorf.value < 0.97;
  G.duvar.visible = G.cati.visible = bina;
  G.ayak.visible = U.uMorf.value < 0.02;
  G.zemin.visible = U.uMorf.value < 0.995;
  G.kiyi.visible = G.halka.visible = U.uMorf.value > 0.02;
  if (G.halka.visible && st.org) {
    G.halka.position.set(st.org.x, 0.01, -st.org.y);
    for (const l of G.halka.children) l.material.opacity = U.uMorf.value * 0.55;
  }
  const kr = st.gun === 'kar' ? ara(KAR) : 0;
  G.kar.visible = kr > 0.01 && !az;
  G.karM.uniforms.uY.value = Math.min(1, 0.25 + kr * 1.3);
  G.karM.uniforms.uB.value = Math.max(3, uz * 1.1);
  G.karM.uniforms.uH.value.copy(G.C.position).lerp(T, 0.5);
  G.R.render(G.S, G.C);
  etiketYerles();
  basKare++;
  window.__kare = basKare;
}
// ---------- yolun üstünde uçuş: ölçülen hızla ilerler, yanında günün en hızlı saatinde çıkan biri
function yerAl(s, t) {
  let a = 0,
    z = s.length - 1;
  if (t >= s[z][3]) return [...s[z], true];
  while (z - a > 1) {
    const m = (a + z) >> 1;
    s[m][3] <= t ? (a = m) : (z = m);
  }
  const p = s[a],
    q = s[z],
    f = (t - p[3]) / (q[3] - p[3] || 1);
  return [...p.slice(0, 5).map((v, i) => v + (q[i] - v) * f), q[5], false];
}
function ucusBasla() {
  if (!st.son || sure.filter(x => x).length < 24) return;
  const g = b.gun.indexOf(st.gun),
    h = dilim();
  let e = sure.indexOf(Math.min(...sure)),
    ters = false;
  if (e === h) {
    e = sure.indexOf(Math.max(...sure));
    ters = true;
  }
  oynat(false);
  saatKoy(h + 0.5);
  if (st.kip === 'buk') kipSec('erisim', true);
  const s = ag.serit(st.org.n, yollar[h], g, h);
  let u = 0;
  ucak = { s, r: ag.serit(st.org.n, yollar[e], g, e), h, e, ters, t: 0, son: s.at(-1)[3], bit: false, yon: null, u, kip: st.kip };
  document.body.classList.add('ucusta');
  erHedef = 0;
  G.U.uVar.value = 1;
  G.ben.visible = G.hayalet.visible = true;
  ucus = null;
  $('#ucusbit').hidden = false;
  $('#ucusbit').textContent = 'Uçuşu bitir';
  $('#gunadi').textContent = `${st.org.ad} – ${st.son.ad}`;
}
const V1 = new THREE.Vector3(),
  V2 = new THREE.Vector3();
let yazT = 0;
function ucusAdim(dt) {
  const u = ucak;
  u.t = Math.min(u.son + 2, u.t + dt * Math.max(0.8, u.son / 42));
  const yk = p => Math.max(yukAl(p[0], p[1]), p[2] * 0.001 * BUYUT) + 0.012,
    p = yerAl(u.s, u.t),
    q = yerAl(u.r, u.t),
    o = yerAl(u.s, Math.min(u.son, u.t + 1.6)),
    ge = yerAl(u.s, Math.max(0, u.t - 0.8));
  G.ben.position.set(p[0], yk(p), -p[1]);
  G.hayalet.position.set(q[0], yk(q), -q[1]);
  const y = Math.atan2(o[0] - ge[0], o[1] - ge[1]);
  if (u.yon === null) u.yon = y;
  if (Math.hypot(o[0] - ge[0], o[1] - ge[1]) > 0.1)
    u.yon += Math.atan2(Math.sin(y - u.yon), Math.cos(y - u.yon)) * Math.min(1, dt * 1.1);
  const ar = 2.1,
    bx = p[0] - Math.sin(u.yon) * ar,
    by = p[1] - Math.cos(u.yon) * ar;
  V1.set(p[0] + Math.sin(u.yon) * 0.25, yk(p), -(p[1] + Math.cos(u.yon) * 0.25));
  V2.set(bx, Math.max(yukAl(bx, by) + 0.35, yk(p) + 0.85), -by);
  const k = 1 - Math.exp(-dt * (u.t < 1.5 ? 4.5 : 2.6));
  K.target.lerp(V1, u.t < 0.1 ? k * 0.6 : Math.min(1, k * 2));
  G.C.position.lerp(V2, k);
  if ((yazT += dt) < 0.12 && !p[6]) return;
  yazT = 0;
  const B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    },
    dk = Math.min(u.t, u.son),
    sf = u.h + 0.5 + dk / 60;
  $('#saat').textContent =
    `${String(Math.floor(sf) % 24).padStart(2, '0')}:${String(Math.floor((sf % 1) * 60)).padStart(2, '0')}`;
  if (p[6]) {
    if (!u.bit) {
      u.bit = true;
      const f = Math.round(u.son) - Math.round(u.r.at(-1)[3]);
      $('#cumle').replaceChildren('Vardınız: ', B(`${Math.round(u.son)} dakika`));
      $('#altcumle').textContent =
        `Saat ${aralik(u.e)} arasında çıkan ${Math.abs(f)} dakika ${f >= 0 ? 'daha erken' : 'daha geç'} varır.`;
      $('#ucusbit').textContent = 'Haritaya dön';
    }
    return;
  }
  $('#cumle').replaceChildren(B(`${Math.floor(dk) + 1}. dakika`), `, saatte ${Math.round(p[5])} km`);
  const kal = Math.ceil(u.r.at(-1)[3] - u.t),
    kb = Math.ceil(u.son - u.t);
  $('#altcumle').textContent =
    q[6] && !p[6]
      ? `Mavi ışık ${aralik(u.e)} arasında çıktı ve çoktan vardı.`
      : `Mavi ışık ${aralik(u.e)} arasında çıktı: varmasına ${kal} dakika, size ${kb} dakika.`;
}
// başlangıç ve varışı birlikte çerçevele
function ikisi() {
  const A = st.org,
    Z = st.son || A,
    m = Math.hypot(A.x - Z.x, A.y - Z.y);
  uc((A.x + Z.x) / 2, (A.y + Z.y) / 2, Math.min(70, Math.max(16, m * (innerWidth < 760 ? 4.8 : 2))), 0.75, 0.2, 2);
}
function ucusBitir(sessiz) {
  if (!ucak) return;
  ucak = null;
  document.body.classList.remove('ucusta');
  $('#ucusbit').hidden = true;
  G.U.uVar.value = 0;
  G.ben.visible = G.hayalet.visible = false;
  erHedef = st.kip === 'trafik' ? 0 : 1;
  if (!sessiz || tur < 0) ikisi();
  yazilar();
}
function boyut() {
  const w = innerWidth,
    h = innerHeight;
  G.R.setPixelRatio(oranP || Math.min(devicePixelRatio, telefon ? 1.6 : 2));
  G.R.setSize(w, h, false);
  G.C.aspect = w / h;
  G.C.fov = w < h ? 52 : 38;
  G.C.updateProjectionMatrix();
  G.U.uPx.value = (Math.tan((G.C.fov * Math.PI) / 360) / h) * 2 * 0.62;
  kartCiz();
  egriCiz();
}
// haritanın ortasını panellerin açık bıraktığı alana kaydır
let kx = 0,
  ky = 0,
  ustAlt = 0;
function kaydir(dt) {
  const w = innerWidth,
    h = innerHeight,
    tu = document.body.classList.contains('turda'),
    ac = document.body.classList.contains('acilis');
  let x = 0,
    y = 0;
  if (!ac) {
    if (w > 760) x = -Math.min(w * 0.13, 190);
    else {
      const u = $('#ust').getBoundingClientRect().bottom,
        k = tu ? $('#tur') : st.ev ? $('#evkart') : st.kip === 'semt' ? $('#semtkart') : $('#kart'),
        a0 = u + 8,
        a = k.hidden || (ucak && !tu) ? h - 140 : k.getBoundingClientRect().top;
      y = h / 2 - (u + a) / 2;
      if (a0 !== ustAlt) document.body.style.setProperty('--ustalt', (ustAlt = a0) + 'px');
    }
  }
  const e = az ? 1 : Math.min(1, dt * 3);
  kx += (x - kx) * e;
  ky += (y - ky) * e;
  G.C.setViewOffset(w, h, kx, ky, w, h);
}
const BAKIS = { ana: [1.5, 1.5, 30, 0.92, 0.28], bogaz: [2.2, 3, 13, 1.12, -0.45], bukuk: null, genis: [2, 1, 58, 0.62, 0] };
function uc(x, y, uz, egim, yon, s = 2.2) {
  const k = innerWidth < innerHeight ? 1.25 : 1,
    c = new THREE.Vector3(x, 0, -y),
    p = new THREE.Vector3(
      x + Math.sin(yon) * Math.sin(egim) * uz * k,
      Math.cos(egim) * uz * k,
      -y + Math.cos(yon) * Math.sin(egim) * uz * k,
    );
  if (!s || az) {
    G.C.position.copy(p);
    K.target.copy(c);
    ucus = null;
  } else ucus = { a: G.C.position.clone(), b: p, c: K.target.clone(), d: c, t: 0, s };
}
const bakis = (a, s) => uc(...BAKIS[a], s);
const buk = s => uc(st.org.x, st.org.y - 2, 88, 0.3, 0, s);

// ---------- etiketler
function etiketKur() {
  const k = $('#etiketler'),
    ekle = (ad, x, y, o, s) => {
      const e = document.createElement('span');
      e.textContent = ad;
      if (s) e.className = s;
      k.append(e);
      etiketler.push({ e, ad, x, y, o, n: ag.yakin(x * 1000, y * 1000), en: 0 });
      return etiketler.at(-1);
    };
  for (const y of yerler) if (y.o === 1) ekle(y.ad, y.x, y.y, 1);
  for (const [a, lo, la] of [
    ['15 Temmuz Şehitler Köprüsü', 29.034, 41.0455],
    ['Fatih Sultan Mehmet Köprüsü', 29.0612, 41.0912],
    ['Yavuz Sultan Selim Köprüsü', 29.1115, 41.203],
  ]) {
    const q = ekle(a, ...km(lo, la), 0);
    q.gc = a[0] === '1' ? 0 : a[0] === 'F' ? 1 : 3;
  }
  for (const t of [15, 30, 45, 60]) ekle(t + ' dakika', 0, 0, 3, 'halka').dk = t;
  st.orgE = ekle('', 0, 0, 9, 'nokta');
  st.sonE = ekle('', 0, 0, 8, 'nokta varis');
  st.semE = [0, 1, 2, 3].map(i => {
    const q = ekle('', 0, 0, i ? 7 - i * 0.1 : 8.6, i ? 'sut' : 'sut secili');
    q.ad = '';
    q.s = 1;
    return q;
  });
  st.bulE = ekle('', 0, 0, 8.5, 'nokta bulus');
}
const yukAl = (x, y) => {
  const u = ((x - G.bb[0]) / (G.bb[2] - G.bb[0])) * (yw - 1),
    v = ((G.bb[3] - y) / (G.bb[3] - G.bb[1])) * (yh - 1);
  return u < 0 || v < 0 || u >= yw || v >= yh ? 0 : yuk[Math.round(v) * yw + Math.round(u)];
};
const dugT = n => G.dug.image.data[n];
function bukNokta(x, y, n) {
  const m = G.U.uMorf.value;
  if (!m || !st.org) return [x, y];
  const a = x - st.org.x,
    c = y - st.org.y,
    l = Math.hypot(a, c) || 1,
    t = dugT(n) * KDK;
  return [x + (st.org.x + (a / l) * t - x) * m, y + (st.org.y + (c / l) * t - y) * m];
}
const V3 = new THREE.Vector3();
let sayac = 0;
function etiketYerles() {
  const w = innerWidth,
    h = innerHeight,
    m = G.U.uMorf.value,
    uz = G.C.position.distanceTo(K.target),
    kutu = [],
    hesapla = sayac++ % 6 === 0,
    hz = hesapla && st.kip === 'trafik' ? $('#hizli').getBoundingClientRect() : null,
    sol = hz && hz.height ? hz.bottom + 6 : 0,
    araAlt = hesapla ? $('#ara').getBoundingClientRect().bottom + 6 : 0;
  for (const q of [...etiketler].sort((a, c) => c.o - a.o)) {
    let x = q.x,
      y = q.y,
      gor = true;
    if (q.kaza) gor = !!st.kaza && st.kip === 'trafik' && tur < 0;
    else if (q.s) {
      gor = st.kip === 'semt' && !!q.ad;
    } else if (q.dk) {
      gor = m > 0.5 && st.org;
      if (gor) {
        x = st.org.x + Math.sin(0.6) * q.dk * KDK;
        y = st.org.y + Math.cos(0.6) * q.dk * KDK;
      }
    } else if (q.o >= 8) {
      gor = !!(q.o === 9 ? st.org : q.o === 8 ? st.son : st.bulus && q.x) && st.kip !== 'trafik' && st.kip !== 'semt';
      if (gor) [x, y] = bukNokta(q.x, q.y, q.n);
    } else {
      [x, y] = bukNokta(q.x, q.y, q.n);
      if (q.o === 0) gor = uz < 24 && m < 0.1;
      else gor = uz < 95 && !(m > 0.3 && q.ad === 'Adalar');
    }
    if (!gor) {
      q.e.style.opacity = 0;
      q.g = 0;
      continue;
    }
    V3.set(x, (q.s ? q.kh * G.U.uSemt.value : 0) + (q.o === 0 ? 0.1 : yukAl(q.x, q.y)) * (1 - m) + 0.03, -y).project(G.C);
    const sx = ((V3.x + 1) / 2) * w,
      sy = ((1 - V3.y) / 2) * h;
    if (!q.en) q.en = q.e.offsetWidth || 60;
    const X = Math.round((sx - q.en / 2) * 2) / 2,
      Y = Math.round((sy - (q.o >= 8 ? 32 : 8)) * 2) / 2;
    q.e.style.transform = `translate(${X}px,${Y}px)`;
    if (hesapla) {
      const r = [X - 8, Y - 6, X + q.en + 8, Y + (q.o >= 8 ? 46 : 22)];
      gor =
        !(q.o < 8 && w > 760 && X + q.en > w - 290 && Y < 120) &&
        V3.z < 1 &&
        X > 4 &&
        X + q.en < w - (w > 760 ? 128 : 4) &&
        Y > 0 &&
        Y < h - 130 &&
        !(q.o < 8 && X < 370 && Y < Math.max(320, sol) && w > 760) &&
        !(q.o < 8 && w <= 760 && Y < Math.max(q.s ? 262 : 250, st.kip === 'trafik' ? araAlt : 0)) &&
        !kutu.some(k => r[0] < k[2] && r[2] > k[0] && r[1] < k[3] && r[3] > k[1]);
      if (gor) kutu.push(r);
      q.e.style.opacity = gor ? (q.o === 1 || q.o === 0 ? 0.85 : 1) : 0;
    }
  }
}

// ---------- yazılar, grafikler
const den = a => {
  const s = a.toLocaleLowerCase('tr'),
    u = [...s].filter(h => 'aıoueiöü'.includes(h)).at(-1) || 'e',
    iy =
      /(kulesi|hisarı|kavağı|evleri|havalimanı|çiftliği|konakları|konutları|sitesi|tepesi|deresi|meydanı|köşkü|bahçesi|çeşmesi|feneri|pazarı|yolu|ağzı|burnu|önü|içi|camii|oğlu|limanı|dağı|yatağı|ağacı|suyu|boyu|bölgesi|bağları|alanı|yeri|beyi|kulluğu|sarayı|kuyusu)$/.test(
        s,
      ),
    osb = /OSB$/.test(a),
    k = 'fstkçşhp'.includes(s.at(-1)) ? 't' : 'd',
    i = 'aıou'.includes(u) ? 'an' : 'en';
  return '’' + (osb ? 'den' : iy ? 'nd' + i : k + i);
};
const ss = s => {
  const m = (Math.round((s * 60) / 5) * 5) % 1440;
  return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
const oz = () => b.ozet[st.gun].map(a => a[0]);
function yazilar() {
  adresYaz();
  if (st.ev) return evYazi();
  if (ucak) return;
  if (st.bulus && bulusS.length === 24) {
    const q = bulusS[dilim()][0];
    if (st.bulE.ad !== q.y.ad) {
      etiketYaz(st.bulE, noktaYap(q.y));
      st.bulE.ad = q.y.ad;
    }
  }
  if (st.kip === 'semt') semtCiz();
  $('#saat').textContent = ss(st.saat);
  $('#surgu').value = Math.round(st.saat * 60) % 1440;
  $('#surgu').setAttribute('aria-valuetext', ss(st.saat));
  const o = ara(oz()),
    y = Math.round((1 - o) * 100);
  const c = $('#cumle'),
    a = $('#altcumle');
  c.replaceChildren();
  const B = t => {
    const e = document.createElement('b');
    e.textContent = t;
    return e;
  };
  $('#kazaac').hidden = $('#indeksac').hidden = st.kip !== 'trafik' || !$('#kart').hidden || tur >= 0;
  $('#kapaliyaz').hidden = !st.kapali || st.kip === 'semt';
  if (st.kapali) $('#kapaliyaz').textContent = `${kapaliAd()} kapalı. Aç`;
  if (st.kip === 'semt' && st.olcu !== 'trafik') OLCU[st.olcu].yaz(c, a, B);
  else if (st.kip === 'semt') {
    const s = st.semt || semtSira()[0],
      v = s.k[dilim()];
    if (v < 0.05) {
      c.append('Bütün semtler gece hızında.');
      a.textContent = 'Saati ilerletin, sütunlar yükselsin.';
    } else {
      c.append(st.semt ? `${s.ad}${den(s.ad)} yol gecenin ` : `En çok uzayan ${s.ad}: gecenin `, B(kat(v) + 'ı'), '.');
      a.textContent = `Öteki semtlere yol, gece 04’tekinin ${kat(v)}ı. Saat ${aralik(dilim())} arası.`;
    }
  } else if (st.org && alan.filter(x => x).length === 24 && st.kip !== 'trafik') {
    if (st.bulus) {
      const q = bulusS[dilim()][0];
      c.append('Ortada: ', B(q.y.ad));
      a.textContent = `Saat ${aralik(dilim())} arasında iki taraf da en geç ${Math.round(Math.max(q.a, q.b))} dakikada varır.`;
    } else if (st.son) {
      c.append(`${st.org.ad} – ${st.son.ad} `, B(`${Math.round(ara(sure))} dakika`));
      const r = topluSimdi();
      a.textContent = `Saat ${aralik(dilim())} arası. ${r && r.adim.length ? `${hatAd(r)} ${Math.round(r.dk)} dakika.` : `Günün en kısası ${Math.round(Math.min(...sure))} dakika.`}`;
    } else {
      c.append(
        `${st.org.ad}${den(st.org.ad)} `,
        B('30 dakikada'),
        ' ',
        B(`${tl(Math.round(ara(alan) / 10) * 10)} km`),
        ' yola ulaşılıyor.',
      );
      a.textContent =
        st.kip === 'buk'
          ? 'Bu haritada uzaklık kilometre değil, dakikadır. Her halka 15 dakika.'
          : `Saat ${aralik(dilim())} arası. Günün en genişi ${tl(Math.round(Math.max(...alan) / 10) * 10)} km.`;
    }
  } else if (st.kaza && tur < 0) {
    c.append('Kaza noktalarındaki duyuruların ', B(`%${Math.round(kz.d100 * 100)}`), '’i D100’de.');
    a.textContent = `${y >= 2 ? `Şehir geneli gece hızından %${y} yavaş. ` : ''}Kazalar: Ocak 2024 – Ekim 2026, en az 8 duyuru yapılan 150 metrelik noktalar. Sayılar 1 km çevrededir; risk değil, duyuru sayısıdır.`;
  } else {
    c.append(...(y >= 2 ? ['Şehir geneli gece hızından ', B(`%${y}`), ' yavaş.'] : ['Yollar gece kadar açık.']));
    a.textContent =
      arter[dilim()] >= 2 ? `Otoyol ve ekspres yollarda %${arter[dilim()]}. ${GUN[st.gun][1]}.` : GUN[st.gun][1] + '.';
  }
  $('#gunadi').textContent = GUN[st.gun][st.kip === 'trafik' ? 0 : 1];
  if (st.kip === 'semt' && st.olcu === 'yil') {
    $('#gunadi').textContent = 'Ocak–Şubat, hafta içi yoğun saatler';
    $('#saat').textContent = '2020–24';
  }
  const im = $('#egri .im');
  if (im) im.setAttribute('transform', `translate(${(st.saat / 24) * $('#cizelge').clientWidth},0)`);
  kartIm();
}
function egriCiz() {
  if (!b) return;
  const s = $('#egri'),
    w = $('#cizelge').clientWidth,
    h = $('#cizelge').clientHeight - 18,
    a = oz(),
    n = b.ozet.hici.map(x => x[0]),
    alt = Math.min(0.68, Math.min(...a) - 0.02),
    y = v => 3 + ((Math.min(1.02, v) - alt) / (1.02 - alt)) * (h - 5);
  // yukarı = daha yavaş
  const uc2 = i => (tekGun() ? Math.min(23, Math.max(0, i)) : (i + 24) % 24),
    ters = q => {
      let t = '';
      for (let i = -1; i <= 24; i++) t += (i < 0 ? 'M' : 'L') + (((i + 0.5) / 24) * w).toFixed(1) + ' ' + y(q[uc2(i)]).toFixed(1);
      return t;
    };
  s.innerHTML =
    `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y(0.7)}" y2="${y(1)}"><stop offset="0" stop-color="#ed1b24"/><stop offset=".4" stop-color="#ff7a2e"/><stop offset=".72" stop-color="#f2dcae"/><stop offset="1" stop-color="#8fc2cc"/></linearGradient><clipPath id="k"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#k)">${st.gun !== 'hici' ? `<path d="${ters(n)}" fill="none" stroke="#f4efe6" stroke-opacity=".35" stroke-dasharray="3 4"/>` : ''}<path d="${ters(a)}L${w * 1.03} ${h}L${-w * 0.03} ${h}Z" fill="url(#g)" opacity=".22"/><path d="${ters(a)}" fill="none" stroke="url(#g)" stroke-width="2.5"/></g>` +
    [0, 3, 6, 9, 12, 15, 18, 21]
      .map(k => `<text x="${(k / 24) * w}" y="${h + 16}"${k ? ' text-anchor="middle"' : ''}>${String(k).padStart(2, '0')}</text>`)
      .join('') +
    `<g class="im"><path d="M0 -4V${h}" stroke="#fff" stroke-width="2"/><circle cy="${h}" r="6" fill="#fff"/></g>`;
}
function kartCiz() {
  const k = $('#kart');
  $('#evkart').hidden = !st.ev;
  $('#kartev').hidden = !!st.son || !st.org;
  $('#evdon').hidden = !(st.evSakla && st.org && st.son && st.org.n === st.evSakla.org && st.son.n === st.evSakla.son);
  $('#semtkart').hidden = st.kip !== 'semt' || !!st.ev || document.body.classList.contains('turda');
  if (st.kip === 'semt') {
    k.hidden = $('#hizli').hidden = true;
    semtYaz();
    return;
  }
  if (!st.org || st.kip === 'trafik' || document.body.classList.contains('turda')) {
    k.hidden = true;
    $('#hizli').hidden = false;
    return;
  }
  k.hidden = false;
  $('#hizli').hidden = true;
  document.body.classList.toggle('rotali', !!st.son);
  const a = st.bulus && st.son ? bulusS.map(q => Math.max(q[0].a, q[0].b)) : st.son ? sure : alan;
  $('#islem').hidden = !st.son;
  mesaiYaz();
  $('#ucur').hidden = az || st.bulus;
  $('#bulus').textContent = st.bulus ? 'Yola dön' : 'Ortada buluş';
  if (a.filter(x => x !== undefined).length < 24) return;
  const w = $('#grafik').clientWidth || 290,
    h = $('#grafik').clientHeight || 96;
  let mx = Math.max(...a);
  const eb = st.son ? a.indexOf(Math.min(...a)) : a.indexOf(mx),
    ek = st.son ? a.indexOf(mx) : a.indexOf(Math.min(...a));
  $('#kartbas').textContent = st.son ? `${st.org.ad} – ${st.son.ad}` : `${st.org.ad}: yarım saatte neresi?`;
  const B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    },
    s2 = aralik;
  if (st.bulus && st.son) {
    $('#kartbas').textContent = 'Ortada nerede buluşmalı?';
    $('#kartsoz').replaceChildren(
      `Biri ${st.org.ad}${den(st.org.ad)}, öteki ${st.son.ad}${den(st.son.ad)} çıkarsa, geç kalanın en erken vardığı semtler:`,
    );
    $('#kartnot').textContent = 'Saat saat, geç varanın süresi';
    $('#kartipuc').textContent = 'Renkler ikisinin de vardığı dakikayı gösterir.';
  } else if (st.son) {
    const g = [...Array(13).keys()].map(i => i + 7),
      en = g.reduce((x, i) => (a[i] < a[x] ? i : x), 7);
    $('#kartsoz').replaceChildren(
      `En uzun `,
      B(`${Math.round(mx)} dk`),
      ` (${s2(ek)}). Gündüz en az `,
      B(`${Math.round(a[en])} dk`),
      ` (${s2(en)}).`,
    );
    const L = yollar[ek] ? yollar[ek].reduce((t, e) => t + d.yl[e], 0) / 1000 : 0;
    $('#kartnot').textContent =
      `Yaklaşık ${tl(L)} km. Dakikalar tahmindir.${gecisS.length ? ' Geçiş ücretleri hesapta yok.' : ''}`;
    $('#kartipuc').textContent = 'Başka bir varış için haritaya dokunun.';
  } else {
    $('#kartsoz').replaceChildren(
      'En çok ',
      B(`${tl(Math.round(mx / 10) * 10)} km`),
      ` (${s2(eb)}), en az `,
      B(`${tl(Math.round(a[ek] / 10) * 10)} km`),
      ` (${s2(ek)}).${a[ek] / mx > 0.85 ? ' Gün boyu neredeyse aynı.' : ''}`,
    );
    $('#kartnot').textContent = 'Saat saat, 30 dakikada varılan ana yol uzunluğu';
    $('#kartipuc').textContent = 'Nereye gideceksiniz? Haritaya dokunun.';
  }
  yetisYaz();
  const yg = yavasS.length === 24 && st.son && !st.bulus;
  if (yg) {
    mx = Math.max(...yavasS);
  }
  $('#grafikad').hidden = !yg;
  const bw = w / 24,
    H = h - 18;
  $('#grafik').innerHTML =
    (yg
      ? yavasS
          .map(
            (v, i) =>
              `<path d="M${(i * bw + 1).toFixed(1)} ${H}v${((-v / mx) * (H - 4)).toFixed(1)}h${(bw - 2).toFixed(1)}V${H}z" fill="#f4efe6" fill-opacity=".2"/>`,
          )
          .join('')
      : '') +
    a
      .map(
        (v, i) =>
          `<rect data-i="${i}" x="${(i * bw + 1).toFixed(1)}" y="${(H - (v / mx) * (H - 4)).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${((v / mx) * (H - 4)).toFixed(1)}" rx="2" fill="#6d7376"${gecisS[i] && !st.bulus ? ` data-r="${GECIS[gecisS[i].indexOf(Math.min(...gecisS[i]))][1]}"` : ''}/>`,
      )
      .join('') +
    [0, 6, 12, 18]
      .map(i => `<text x="${(i + 0.5) * bw}" y="${h - 2}" text-anchor="middle">${String(i).padStart(2, '0')}</text>`)
      .join('');
  $('#grafik').setAttribute('aria-label', st.son ? 'Saate göre yolculuk süresi' : 'Saate göre yarım saatte varılan yol');
  sonIm = -1;
  kartIm();
}
// her iş günü bu yolu gidip dönenin yıllık kaybı; saat kaydırılınca 08–18’e göre farkı
function mesaiYaz() {
  const T = yil && yil.map(a => Math.max(0, Math.round(a[0]) + Math.round(a[1]))),
    v = st.son && !st.bulus && !tekGun() && T && T[2] > 4;
  $('#sekme').hidden = !v;
  $('#kart').classList.toggle('yilda', !!(v && st.yilda));
  $('#yillik').hidden = !v;
  if (!v) return;
  const B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    },
    i = MESAI.indexOf(mesai),
    f = T[2] - T[i],
    mx = Math.max(...T);
  [...$('#mesai').children].forEach((x, k) => {
    x.setAttribute('aria-pressed', k === i);
    x.children[0].textContent = T[k];
    x.children[1].style.height = `${Math.max(2, (T[k] / mx) * 34)}px`;
  });
  $('#mesaisoz').replaceChildren(
    `Her iş günü ${mesai}:00’de gidip ${mesai + 10}:00’de dönerken trafik yılda `.replace(/\b(\d):/g, '0$1:'),
    B(`yaklaşık ${T[i]} saat`),
    ' ekliyor',
    ...(i === 2
      ? ['.']
      : ['; 08–18’e göre ', B(Math.abs(f) < 3 ? 'belirgin fark yok' : `${Math.abs(f)} saat ${f > 0 ? 'az' : 'çok'}`), '.']),
  );
}
// “şu saatte orada ol”: ortalama güne ve yavaş güne göre en geç çıkış
function yetisYaz() {
  const v = !!st.son && !st.bulus && !tekGun() && sure.filter(x => x).length === 24;
  $('#yetis').hidden = !v;
  if (!v) return;
  const yaz = c => {
      const m = Math.floor(c * 60 + 1e-6) % 1440;
      return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    },
    B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    };
  const n = 24 * ag.hucre,
    gi = b.gun.indexOf(st.gun),
    yi = yavasNo();
  if (st.simdi !== null) {
    varis = (Math.ceil((st.simdi + (yavasS[dilim()] || sure[dilim()]) / 60) * 2) / 2) % 24;
    $('#varis').value = varis;
    st.simdi = null;
  }
  const o = ag.enGecCikis(st.son.n, yollar, varis, d.hiz, gi * n).cikis,
    k = Math.min(o, ag.enGecCikis(st.son.n, yollar, varis, d.hy, yi * n).cikis),
    pay = Math.round((o - k) * 60);
  $('#cikis').replaceChildren(
    'En geç çıkış ',
    B(yaz((k + 24) % 24)),
    `: yol ${Math.floor((varis - k) * 60 + 0.999)} dakika${pay ? `, ${pay} dakikası yavaş güne pay` : ''}. On günün dokuzunda yetişirsiniz.`,
  );
}
let sonIm = -1;
function kartIm() {
  const i = Math.floor(st.saat);
  for (const r of $('#grafik').querySelectorAll('rect'))
    r.setAttribute('fill', +r.dataset.i === i ? r.dataset.r || '#ffd27a' : r.dataset.r ? r.dataset.r + '66' : '#6d7376');
  if (i !== sonIm) {
    sonIm = i;
    dilimYaz();
  }
}
// kartın o saate göre değişen kısmı: geçiş karşılaştırması ya da buluşma yerleri
function dilimYaz() {
  topluYaz();
  {
    const e = $('#kapaliek'),
      f = Math.round(sure[dilim()] || 0) - Math.round(sureA[dilim()] || 0),
      v = st.kapali && st.son && !st.bulus && sureA.length === 24;
    e.hidden = !v;
    if (v) {
      const x = document.createElement('b');
      x.textContent = f > 0 ? `${f} dakika uzatıyor` : 'uzatmıyor';
      e.replaceChildren('Kapanma bu yolu ', x, '.');
    }
  }
  const g = $('#gecis'),
    i = dilim();
  g.replaceChildren();
  const sat = (r, ad, dk, on, kp) => {
    const e = document.createElement('li'),
      n = document.createElement('i'),
      s = document.createElement('b');
    n.style.background = r;
    s.textContent = dk;
    e.append(n, ad, s);
    if (kp !== undefined) {
      const x = document.createElement('button'),
        z = (st.kapali >> kp) & 1;
      x.type = 'button';
      x.textContent = z ? 'Aç' : 'Kapat';
      x.setAttribute('aria-label', `${ad}: ${z ? 'aç' : 'kapat'}`);
      x.disabled = !z && (st.kapali | (1 << kp)) === 15;
      x.onclick = () => {
        kapaliKoy(st.kapali ^ (1 << kp));
        $('#kartbas').focus({ preventScroll: true });
      };
      e.append(x);
    }
    if (on) e.className = 'on';
    g.append(e);
  };
  if (st.bulus && bulusS[i])
    bulusS[i].forEach((q, k) =>
      sat(k ? '#6d7376' : '#fff', q.y.ad + (q.y.il ? `, ${q.y.il}` : ''), `${Math.round(q.a)} + ${Math.round(q.b)} dk`, !k),
    );
  else if (gecisS[i])
    gecisS[i]
      .map((t, k) => [t, k])
      .sort((p, q) => p[0] - q[0])
      .forEach(([t, k], s) => sat(GECIS[k][1], GECIS[k][0], t > 1e8 ? 'kapalı' : `${Math.round(t)} dk`, !s, k));
}
function lejant() {
  $('#lejant').innerHTML =
    st.kip === 'semt' && !st.ev && st.olcu !== 'trafik'
      ? OLCU[st.olcu]
          .lej()
          .map(([r, y]) => `<div><i style="background:${r}"></i>${y}</div>`)
          .join('')
      : st.kip === 'semt' && !st.ev
        ? [
            ['#33687a', '+%0'],
            ['#f5d699', '+%40'],
            ['#ff7326', '+%70'],
            ['#e61029', '+%100'],
          ]
            .map(([r, y]) => `<div><i style="background:${r}"></i>${y}</div>`)
            .join('')
        : st.kip === 'trafik' && st.kaza
          ? '<div class="mor"><i></i>Kaza duyurusu: büyük halka, çok duyuru</div>'
          : st.kip === 'trafik'
            ? [
                ['#7fb0bd', 'açık'],
                ['#f2dcae', ''],
                ['#ff7829', ''],
                ['#ed1b24', 'yavaş'],
              ]
                .map(([r, y]) => `<div><i style="background:${r}"></i>${y || '&nbsp;'}</div>`)
                .join('')
            : [
                ['#ffb040', '15'],
                ['#fb5638', '30'],
                ['#b0388a', '45'],
                ['#5b4aa3', '60 dk'],
              ]
                .map(([r, y]) => `<div><i style="background:${r}"></i>${y}</div>`)
                .join('');
}

// ---------- eylemler
function saatKoy(s) {
  st.saat = (s + 24) % 24;
  G.U.uSaat.value = st.saat;
  if (SO) kirli = true;
  yazilar();
}
function oynat(v) {
  st.oynuyor = v;
  st.hedefSaat = null;
  $('#oynat').setAttribute('aria-label', v ? 'Durdur' : 'Oynat');
  $('#oynat path').setAttribute('d', v ? 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z' : 'M8 5l12 7-12 7z');
}
function gunSec(g, ilk, anlik) {
  ucusBitir(true);
  st.anlik = anlik;
  if (g === 'guncel') guncelKur(anlik ? 'anlik' : 'ay', anlik);
  $('#simdi')?.setAttribute('aria-pressed', !!anlik);
  if (!ilk && g === st.gun && g !== 'guncel') return;
  st.gun = g;
  if (!ilk) G.gun(b.gun.indexOf(g));
  karHedef = g === 'kar' ? 1 : 0;
  for (const x of document.querySelectorAll('#gunler button'))
    if (x.id !== 'simdi') x.setAttribute('aria-pressed', x.dataset.gun === g && !anlik);
  yenidenHesapla();
}
function kipSec(k, ucma) {
  ucusBitir(true);
  if (st.ev) evBirak();
  if (k === 'trafik' && st.kapali) kapaliKoy(0);
  if (k === 'semt' && st.kip !== 'semt') olcuSec(st.kapali ? 'kopru' : st.olcu === 'kopru' ? 'trafik' : st.olcu);
  if (k === 'semt') {
    if (st.kip !== 'semt') {
      st.eskiGun = st.gun;
      st.eskiAn = st.anlik;
    }
    gunSec('hici');
  } else if (st.kip === 'semt' && tur < 0 && st.eskiGun) gunSec(st.eskiGun, false, st.eskiGun === 'guncel' && st.eskiAn);
  if (k !== 'semt' && k !== 'trafik' && !st.org) orgKoy((st.kip === 'semt' && st.semt) || yerler[0], true);
  const es = st.kip;
  st.kip = k;
  semtHedef = k === 'semt' ? 1 : 0;
  document.body.classList.toggle('semtte', k === 'semt');
  $('#arama').placeholder = k === 'semt' ? 'Semtinizi arayın' : st.org ? 'Nereye gideceksiniz?' : 'Nereden çıkıyorsunuz?';
  erHedef = k === 'erisim' || k === 'buk' ? 1 : 0;
  morfHedef = k === 'buk' ? 1 : 0;
  for (const x of document.querySelectorAll('#kip button')) x.setAttribute('aria-pressed', x.dataset.kip === k);
  if (!ucma) {
    if (k === 'buk') buk(2.4);
    else if (k === 'semt') uc(1.5, 1, innerWidth < 760 ? 52 : 46, 1.02, 0.28, 2.4);
    else if (es === 'buk' || (es === 'semt' && k === 'erisim')) uc(st.org.x, st.org.y, 34, 0.8, 0.2, 2.2);
  }
  lejant();
  kartCiz();
  yazilar();
}
// ---------- semtler: yolun gece süresinin kaç katına çıktığı
const kat = v => {
  const s = tl(1 + v, 1);
  return `${s} kat`;
};
const semtSira = () => {
  const h = dilim(),
    o = OLCU[st.olcu];
  return [...semt].sort((p, q) => o.dizi(q)[h] - o.dizi(p)[h]);
};
// ---------- sütunların gösterdiği ölçü. dizi: 24 saatlik değer, boy: sütun boyu (1 = en uzun), yaz: büyük yazı
const DK = v => (v < 1 ? '1 dk altı' : `${Math.round(v)} dk`),
  RMP = ['#33687a', '#f5d699', '#ff7326', '#e61029'];
const OLCU = {
  trafik: {
    ad: 'Trafik',
    dizi: s => s.k,
    boy: v => v,
    bas: 'Trafik en çok hangi semti uzaklaştırıyor?',
    soz: 'Sütunun boyu, o semtten çıkan yola geceye göre eklenen süredir. Bir sütuna dokunun ya da semtinizi arayın.',
    et: v => `+%${Math.round(v * 100)}`,
  },
  hastane: {
    ad: 'Hastane',
    dizi: s => s.h,
    boy: v => v / 25,
    bas: 'En yakın kamu hastanesi kaç dakika?',
    soz: 'Sütun yükseldikçe hastane uzaklaşıyor. Arabayla; ambulans süresi değildir. Acil durumda 112’yi arayın.',
    et: DK,
    lej: () => RMP.map((r, i) => [r, ['0', '10', '17', '25 dk'][i]]),
    yaz(c, a, B) {
      const h = dilim(),
        s = st.semt || semtSira()[0];
      c.append(
        st.semt ? `${s.ad}${den(s.ad)} hastaneye ` : `En uzak ${s.ad}: hastaneye `,
        B(`${Math.round(s.h[h])} dakika`),
        '.',
      );
      a.textContent = `Saat ${aralik(h)} arası; gece 04’te ${Math.round(s.h[4])} dakika.`;
    },
    sec(s, h, B) {
      return [
        s.L ? `${s.L.length} mahallenin ortalaması. ` : `En yakını ${hastaneAd(s, h)}. `,
        B(DK(s.h[h])),
        `, gece 04’te ${DK(s.h[4])}. Ambulans süresi değildir.`,
      ];
    },
  },
  kopru: {
    ad: 'Köprü kapansa',
    dizi: s => s.ek,
    boy: v => v / st.ekMx,
    bas: 'Hangi geçiş kapansın?',
    soz: 'Sütun, karşı yakaya yola eklenen süredir. Kapanan geçişin araçlarının ötekileri tıkaması hesapta yok; gerçekte kayıp çok daha büyük olur.',
    et: v => `+${Math.round(v)} dk`,
    lej: () => RMP.map((r, i) => [r, `+${Math.round(st.ekMx * [0, 0.4, 0.7, 1][i])}${i === 3 ? ' dk' : ''}`]),
    yaz(c, a, B) {
      const h = dilim(),
        s = st.semt,
        o = f => semt.reduce((t, q) => t + f(q), 0) / semt.length;
      if (!st.kapali) {
        c.append('Bütün geçişler açık.');
        a.textContent = 'Bir geçiş seçip kapatın.';
        return;
      }
      const e = s ? s.ek[h] : o(q => q.ek[h]),
        t = s ? s.tb[h] : o(q => q.tb[h]);
      c.append(`${kapaliAd()} kapalı: karşıya `, B(`+${tl(e, 1)} dakika`), '.');
      a.textContent = `${s ? s.ad + den(s.ad) : 'Ortalama'} ${Math.round(t)} yerine ${Math.round(t + e)} dakika, saat ${aralik(h)} arası.`;
    },
    sec(s, h, B) {
      return [
        s.L ? `${s.L.length} mahallenin ortalaması. ` : '',
        'Karşı yakaya yol ',
        B(DK(s.tb[h] + s.ek[h])),
        `, geçişler açıkken ${DK(s.tb[h])}. Öteki geçişlerin tıkanması hesapta yok.`,
      ];
    },
  },
  yil: {
    ad: '2020–24',
    dizi: s => s.yl,
    boy: v => Math.min(1.3, v / 15),
    bas: 'Çeperde yoğun saat ağırlaştı',
    et: v => `%${Math.round(v)}`,
    lej: () => [
      ['#1f9edb', 'rahatladı'],
      ['#3d4a52', 'belirsiz'],
      ['#e61029', 'sıkıştı'],
    ],
    get soz() {
      const o = (a, z) => {
          const L = semt.filter(s => s.yv !== null && Math.hypot(s.x + 2, s.y - 1.5) >= a && Math.hypot(s.x + 2, s.y - 1.5) < z);
          return L.reduce((t, s) => t + s.yv, 0) / L.length;
        },
        c = o(20, 99);
      return `Yoğun saatte yollar, gecesine oranla merkezden 20 km ötede ortalama %${tl(Math.abs(c), 0)} yavaşladı. 5–20 km arasında yoğun saat hızı da yaklaşık %3–4 düştü, ama geceler de yavaşladığı için oran bunu az gösteriyor.`;
    },
    yaz(c, a, B) {
      const s = st.semt;
      if (!s) {
        c.append(
          B(`${semt.filter(q => q.yb && q.yv < 0).length} semt`),
          ' sıkıştı, ',
          B(`${semt.filter(q => q.yb && q.yv > 0).length}`),
          ' semt geceye göre rahatladı.',
        );
        a.textContent = 'Gri semtlerde belirgin bir değişim yok ya da ölçüm az.';
        return;
      }
      c.append(
        `${s.ad}: `,
        B(s.yb ? (s.yv < 0 ? 'sıkıştı' : 'rahatladı') : s.yv === null ? 'ölçüm az' : 'belirgin değişim yok'),
        '.',
      );
      a.textContent = '';
    },
    sec(s, h, B) {
      return s.yv === null
        ? ['Çevresinde karşılaştırmaya yetecek ölçüm yok.']
        : [
            s.L ? `${s.L.length} mahallenin ortalaması. ` : '',
            'Yoğun saatte yollar, gecesine oranla 2020’dekinden ',
            B(s.yb ? `%${Math.round(Math.abs(s.yv))} ${s.yv < 0 ? 'yavaş' : 'hızlı'}` : 'belirgin biçimde farklı değil'),
            '.',
          ];
    },
  },
};
const enAz = (T, L) => L.reduce((m, [n, c]) => Math.min(m, T[n] + c), 1e9);
// 1,5 km’den yakın hastaneye ana yola çıkmadan, ara sokaktan saatte 15 km; arada su yoksa
const yakinSokak = (s, q) => {
  const m = Math.hypot(s.x * 1000 - q[1], s.y * 1000 - q[2]);
  return m < 1500 && !ag.suVar(s.x * 1000, s.y * 1000, q[1], q[2]) ? (m * 1.5) / 250 : 1e9;
};
const hastaneAd = (s, h) => {
  const T = ag.ulas(s.nl, (W0 ||= ag.sureler(0))[h]).T;
  return ol.hastane.reduce(
    (e, q) => {
      const t = Math.min(enAz(T, q.n), yakinSokak(s, q));
      return t < e[1] ? [q[0], t] : e;
    },
    ['', 1e9],
  )[0];
};
function hastaneHesap() {
  if (semt[0].h) return;
  const w = (W0 ||= ag.sureler(0)),
    N = ol.hastane.flatMap(q => (q.n = ag.yakinlar(q[1], q[2])));
  for (const s of semt) {
    s.nl = ag.yakinlar(s.x * 1000, s.y * 1000);
    s.h = [];
    s.ys = Math.min(...ol.hastane.map(q => yakinSokak(s, q)));
  }
  for (let h = 0; h < 24; h++) {
    const T = ag.ulasTers(N, w[h]);
    for (const s of semt) s.h[h] = Math.min(enAz(T, s.nl), s.ys);
  }
}
function olcuSec(o) {
  st.olcu = o;
  if (o === 'hastane') hastaneHesap();
  if (o === 'kopru') {
    ekHesap();
    if (!st.kapali) kapaliKoy(1);
  } else if (st.kapali) kapaliKoy(0);
  olcuRenk();
  if (st.semt?.L) st.semt = topla(st.semt);
  for (const x of $('#olcu').children) x.setAttribute('aria-pressed', x.dataset.o === o);
  if (o === 'yil') oynat(false);
  st.semtDilim = -1;
  if (st.kip === 'semt') {
    semtYaz();
    lejant();
    yazilar();
  }
}
function olcuRenk() {
  const v = st.olcu === 'yil' && !st.ev;
  G.U.uIki.value = v ? 1 : 0;
  document.body.classList.toggle('yilolcu', v);
  if (v) {
    semt.forEach((s, i) => {
      G.semtR.array[i] = s.yb ? -Math.sign(s.yv) : 0;
    });
    G.semtR.needsUpdate = true;
  }
}
// ilçe: mahallelerinin ortalaması
function topla(y) {
  const L = y.L,
    o = f => Array.from({ length: 24 }, (_, i) => L.reduce((n, s) => n + f(s)[i], 0) / L.length),
    t = o(s => s.t),
    V = L.filter(s => s.yv !== null),
    yv = V.length ? V.reduce((n, s) => n + s.yv, 0) / V.length : null,
    yb = yv !== null && Math.abs(yv) >= 3 && L.filter(s => s.yb && Math.sign(s.yv) === Math.sign(yv)).length > L.length / 2;
  return {
    ...y,
    t,
    k: t.map(v => Math.max(0, v / t[4] - 1)),
    h: L[0].h && o(s => s.h),
    tb: L[0].tb && o(s => s.tb),
    ek: L[0].ek && o(s => s.ek),
    yv,
    yb,
    yl: new Array(24).fill(yb ? Math.abs(yv) : 0),
  };
}
const semtAd = s => (s.il && s.il !== s.ad ? `${s.ad}, ${s.il}` : s.ad);
function semtYakin(x, y, ad) {
  return semt.reduce(
    (e, s) => {
      const m = Math.hypot(s.x - x, s.y - y) - (s.ad === ad ? 0.7 : 0);
      return m < e[1] ? [s, m] : e;
    },
    [null, 1e9],
  )[0];
}
// arama: ilçe adı bütün ilçenin ortalamasını, semt adı en yakın kayıtlı mahalleyi seçer
function semtAra(y) {
  const L = y.o === 1 ? semt.filter(s => s.il === y.ad) : [];
  if (!L.length) {
    const s = semtYakin(y.x, y.y, y.ad);
    return semtSec(s, sade(s.ad) === sade(y.ad) ? '' : y.ad, true);
  }
  semtSec(topla({ ad: y.ad, il: '', x: y.x, y: y.y, L }), '', true);
}
function semtSec(s, aranan = '', git2) {
  st.semt = s;
  st.aranan = aranan;
  semt.forEach((q, i) => {
    G.semtS.array[i] = s && (q === s || (s.L && s.L.includes(q))) ? 1 : 0;
  });
  G.semtS.needsUpdate = true;
  oynat(false);
  if (s && git2) uc(s.x, s.y + (innerWidth < 760 ? 6 : 2), innerWidth < 760 ? 40 : 30, 0.95, 0.28, 1.8);
  const ic = $('#semtkart').contains(document.activeElement);
  semtYaz();
  yazilar();
  if (ic) (s ? $('#semtbas') : $('#semtliste button') || $('#semtbas')).focus({ preventScroll: true });
}
const dilimSoz = o =>
  o <= 0.05
    ? 'Yolu en çok uzayan %5 içinde.'
    : o <= 0.25
      ? 'Yolu en çok uzayan dörtte birin içinde.'
      : o < 0.75
        ? 'Şehrin ortalarında.'
        : 'Trafikten en az etkilenen dörtte birin içinde.';
// sütunlar saat dilimleri arasında yumuşak geçer, yazılar dilimin değerini gösterir
function semtCiz() {
  const [i, j, f] = kare(),
    D = G.semtK.array,
    o = OLCU[st.olcu],
    bo = s => {
      const q = o.dizi(s);
      return o.boy(q[i] * (1 - f) + q[j] * f);
    };
  semt.forEach((s, n) => {
    D[n] = bo(s);
  });
  G.semtK.needsUpdate = true;
  if (st.semtDilim !== dilim()) semtYaz();
  for (const q of st.semE) if (q.sem) q.kh = bo(q.sem) * 4.2 + 0.3;
}
function semtYaz() {
  if (st.kip !== 'semt' || st.ev) return;
  const o = OLCU[st.olcu],
    V = q => o.dizi(q)[h],
    h = (st.semtDilim = dilim()),
    r = semtSira(),
    s = st.semt,
    esik = { trafik: 0.05, hastane: 1, kopru: 0.7, yil: 1 }[st.olcu],
    B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    };
  const et = [s];
  for (const q of r) {
    if (et.length === 4 || V(q) < esik) break;
    if (q !== s && et.every(k => !k || Math.hypot(k.x - q.x, k.y - q.y) > 5)) et.push(q);
  }
  st.semE.forEach((q, i) => {
    const k = et[i];
    q.sem = k;
    q.ad = k ? k.ad : '';
    q.ev = null;
    q.e.classList.remove('isyeri');
    q.e.textContent = q.ad;
    q.en = 0;
    if (k) {
      q.x = k.x;
      q.y = k.y;
    }
  });
  $('#semtis').hidden = !!s || st.olcu !== 'trafik';
  $('#semtkapat').hidden = $('#semtislem').hidden = !s;
  $('#semtgrafik').toggleAttribute('hidden', !s);
  const bas = s ? semtAd(s) + (s.L ? ' ilçesi' : '') : o.bas;
  $('#kopruler').hidden = st.olcu !== 'kopru';
  [...$('#kopruler').children].forEach((x, k) => {
    const z = !!((st.kapali >> k) & 1);
    x.setAttribute('aria-pressed', z);
    x.disabled = !z && (st.kapali | (1 << k)) === 15;
  });
  if ($('#semtbas').textContent !== bas) $('#semtbas').textContent = bas;
  if (s) {
    const n = r.filter(q => q.k[h] > s.k[h] + 1e-9).length / semt.length,
      D = o.dizi(s);
    if (st.olcu !== 'trafik')
      $('#semtsoz').replaceChildren(...(st.aranan ? [`${st.aranan} için en yakın kayıtlı mahalle. `] : []), ...o.sec(s, h, B));
    else
      $('#semtsoz').replaceChildren(
        ...(st.aranan ? [`${st.aranan} için en yakın kayıtlı mahalle. `] : []),
        s.L ? `${s.L.length} mahallenin ortalaması. ` : '',
        'Öteki semtlere yol ',
        B(`${Math.round(s.t[h])} dk`),
        `, gece 04’te ${Math.round(s.t[4])} dk`,
        ...(s.k[h] >= 0.05 ? [': ', B(`+${Math.round(s.t[h] - s.t[4])} dk`), `. ${dilimSoz(n)}`] : ['.']),
      );
    const w = $('#semtgrafik').clientWidth || 290,
      H = ($('#semtgrafik').clientHeight || 80) - 18,
      bw = w / 24,
      mx = Math.max(...D) || 1;
    $('#semtgrafik').toggleAttribute('hidden', st.olcu === 'yil' || mx < esik);
    $('#semtgrafik').innerHTML =
      D.map(
        (v, i) =>
          `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - (v / mx) * (H - 4) - 1).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${((v / mx) * (H - 4) + 1).toFixed(1)}" rx="2" fill="${i === h ? '#ffd27a' : '#6d7376'}"/>`,
      ).join('') +
      [0, 6, 12, 18]
        .map(i => `<text x="${(i + 0.5) * bw}" y="${H + 16}" text-anchor="middle">${String(i).padStart(2, '0')}</text>`)
        .join('');
  } else $('#semtsoz').textContent = o.soz;
  // düğmeler yeniden kurulmaz: klavye odağı saat değişince kaybolmasın
  const l = $('#semtliste'),
    yl = st.olcu === 'yil',
    tek = L => L.filter((q, i) => L.findIndex(z => z.il === q.il) === i),
    by = yl && semt.filter(q => q.yb).sort((p, q) => p.yv - q.yv),
    sat = yl
      ? [...tek(by).slice(0, 3), ...tek([...by].reverse()).slice(0, 2)]
      : V(r[0]) < esik
        ? []
        : [...r.slice(0, 4), r.at(-1)];
  l.hidden = !!s || !sat.length;
  if (!l.children.length)
    for (let i = 0; i < 5; i++) {
      const e = document.createElement('li'),
        x = document.createElement('button');
      x.type = 'button';
      x.append(document.createElement('span'), document.createElement('b'));
      x.onclick = () => semtSec(x.sem, '', true);
      e.append(x);
      l.append(e);
    }
  sat.forEach((q, i) => {
    const x = l.children[i].firstChild;
    x.sem = q;
    x.firstChild.textContent = (i === 4 && !yl ? 'En az: ' : '') + semtAd(q);
    x.lastChild.textContent = yl ? `%${Math.round(Math.abs(q.yv))} ${q.yv < 0 ? 'yavaş' : 'hızlı'}` : o.et(V(q));
  });
}
// ---------- nerede otursam: iş yerine 08’de gidiş, 18’de dönüş; uzun olanı istenen süreye sığan semtler
function evAc(y, sakli) {
  if (st.olcu !== 'trafik' || st.kapali) olcuSec('trafik');
  if (st.kip !== 'semt') kipSec('semt', true);
  semtSec(null);
  oynat(false);
  st.hedefSaat = null;
  if (sakli) $('#evsinir').value = sakli.sinir;
  st.ev = { is: sakli ? sakli.is : [], sinir: +$('#evsinir').value, sec: null, arac: sakli ? sakli.arac : 'araba' };
  st.evSakla = null;
  olcuRenk();
  document.body.classList.add('evde');
  if (sakli) {
    st.eskiGun = sakli.gun;
    evHesap();
    evKamera();
  } else if (y) evIs(y);
  else {
    evHesap();
    uc(1.5, 1, innerWidth < 760 ? 52 : 46, 0.9, 0.2, 2);
  }
  kartCiz();
  lejant();
  $('#evbas').focus({ preventScroll: true });
}
function evBirak() {
  st.ev = null;
  document.body.classList.remove('evde');
  G.semtS.array.fill(0);
  G.semtS.needsUpdate = true;
  $('#arama').placeholder = 'Semtinizi arayın';
  st.semtDilim = -1;
  olcuRenk();
}
function evIs(y) {
  const e = st.ev,
    q = noktaYap(y);
  if (y.o === 1 || y.L) q.ad += ' merkezi';
  if (e.is.some(i => i.n === q.n)) return;
  if (e.is.length === 2) e.is.pop();
  e.is.push(q);
  e.sec = null;
  evHesap();
  evKamera();
}
function evKamera() {
  const I = st.ev.is,
    A = I[0],
    Z = I.at(-1),
    t = innerWidth < 760;
  if (A)
    uc(
      (A.x + Z.x) / 2,
      (A.y + Z.y) / 2 + (t ? 3 : 1),
      Math.min(70, Math.max(t ? 52 : 40, Math.hypot(A.x - Z.x, A.y - Z.y) * (t ? 3.4 : 2))),
      0.9,
      0.2,
      2,
    );
}
function evHesap() {
  const e = st.ev,
    w = (W0 ||= ag.sureler(0)),
    y = (WYS[0] ||= ag.sureler(0, d.hy)),
    I = e.is,
    tu = e.arac === 'toplu' && I.map(q => [8, 18].map(h => tp.ulas(q.x * 1000, q.y * 1000, { saat: h }))),
    git1 = (v, s) => I.map(q => ag.ulasTers(q.n, v[s])),
    don = (v, s) => I.map(q => ag.ulas(q.n, v[s]).T),
    g = git1(w, 8),
    a = don(w, 18),
    gy = git1(y, 8),
    ay = don(y, 18);
  for (const s of semt) {
    s.n ??= ag.yakin(s.x * 1000, s.y * 1000);
    s.ev = I.map((_, i) => {
      if (!tu) return [g[i][s.n], a[i][s.n]];
      return tu[i].map(U => tp.var(U, s.x * 1000, s.y * 1000)[0]);
    });
    s.em = I.length ? Math.max(...s.ev.flat()) : 999;
    s.uz = Math.min(99, ...I.map(q => Math.hypot(q.x - s.x, q.y - s.y)));
    s.ey = tu ? s.em : I.length ? Math.max(s.em, ...I.map((_, i) => Math.max(gy[i][s.n], ay[i][s.n]))) : 999;
  } // ey: yavaş gün
  e.en = Math.min(...semt.map(s => s.em));
  if (I.length && e.en > e.sinir) {
    e.sinir = Math.min(75, Math.ceil(e.en / 5) * 5 + 5);
    $('#evsinir').value = e.sinir;
  }
  for (const x of $('#evarac').children) x.setAttribute('aria-pressed', x.dataset.a === e.arac);
  $('#evnot').textContent = tu
    ? 'Yürüme, bekleme ve aktarma dahil. Sabah yolu, işten eve doğru hesaplanır. Minibüs ve dolmuş yok.'
    : 'Arabayla, hafta içi ortalaması: 08’de gidiş, 18’de dönüş. Park ve kavşak yok.'; // boş haritayla açılmasın
  $('#arama').placeholder = ['İş yerinizi arayın', 'İkinci iş yeri ekleyin', 'İkinci iş yerini değiştirin'][I.length];
  $('#evis').replaceChildren(
    ...I.map((q, i) => {
      const l = document.createElement('li'),
        x = document.createElement('button');
      l.append(document.createElement('i'), q.ad);
      x.type = 'button';
      x.textContent = '×';
      x.setAttribute('aria-label', q.ad + ' iş yerini kaldır');
      x.onclick = () => {
        I.splice(i, 1);
        e.sec = null;
        evHesap();
        $('#evbas').focus({ preventScroll: true });
      };
      l.append(x);
      return l;
    }),
  );
  evYaz();
}
const sigan = () => semt.filter(s => s.em <= st.ev.sinir);
function evYaz() {
  const e = st.ev,
    B = t => {
      const x = document.createElement('b');
      x.textContent = t;
      return x;
    },
    r = sigan(),
    I = e.is,
    tu = e.arac === 'toplu',
    cift = I.length > 1,
    bos = !I.length,
    dk = v => Math.round(Math.max(...v));
  semt.forEach((s, i) => {
    G.semtR.array[i] = s.em;
    G.semtS.array[i] = s === e.sec ? 1 : 0;
  });
  G.semtR.needsUpdate = G.semtS.needsUpdate = true;
  $('#evsure').textContent = `${e.sinir} dakika`;
  $('#evsinir').setAttribute('aria-valuetext', `${e.sinir} dakika`);
  $('#evarac').hidden = $('#evsinir').hidden = $('#evetiket').hidden = $('#evnot').hidden = bos;
  const L = [],
    ilce = new Set();
  for (const s of [...r].sort((p, q) => p.em - q.em)) {
    if (ilce.has(s.il) || s.uz < 1) continue;
    ilce.add(s.il);
    L.push(s);
    if (L.length === 5) break;
  }
  const s = e.sec,
    fazla = s ? Math.round(s.em) - e.sinir : 0,
    yv = r.filter(q => q.ey <= e.sinir).length;
  if (bos)
    $('#evsoz').textContent =
      'İş yerinizi arayın ya da haritada dokunun. Sabah gidişi ve akşam dönüşü istediğiniz süreye sığan semtler yükselir.';
  else if (s)
    $('#evsoz').replaceChildren(
      B(semtAd(s)),
      s.em > 1e8
        ? ': toplu taşımayla uygun yol yok.'
        : ': ' +
            s.ev
              .map((v, i) => `${cift ? I[i].ad + ' ' : ''}${tu ? '' : `sabah ${Math.round(v[0])}, akşam `}${Math.round(v[1])} dk`)
              .join('; ') +
            `.${tu ? '' : ` Kötü günde ${Math.round(s.ey)} dk.`}${fazla > 0 ? ` Sınırınızı ${fazla} dk aşıyor.` : ''}`,
    );
  else if (!r.length) $('#evsoz').textContent = 'Bu süreye sığan semt yok. Süreyi uzatın.';
  else if (tu) $('#evsoz').replaceChildren(B(`${r.length} semt`), ' sığıyor. İlçe ilçe en yakınları:');
  else
    $('#evsoz').replaceChildren(B(`${r.length} semt`), ' sığıyor; kötü günde de sığan ', B(`${yv}`), '. İlçe ilçe en yakınları:');
  $('#evyol').hidden = !s;
  $('#evliste').hidden = !!s || !L.length;
  $('#evliste').replaceChildren(
    ...L.map(q => {
      const l = document.createElement('li'),
        x = document.createElement('button'),
        n = document.createElement('span');
      x.type = 'button';
      n.textContent = semtAd(q);
      x.append(n, B(q.ev.map(dk).join(' ve ') + ' dk'));
      x.onclick = () => {
        evSec(q);
        $('#evyol').focus({ preventScroll: true });
      };
      l.append(x);
      return l;
    }),
  );
  const et = [
    ...I,
    ...(cift ? [] : [null]),
    ...(s ? [s] : L.filter(q => I.every(k => Math.hypot(k.x - q.x, k.y - q.y) > 3)).slice(0, 2)),
  ];
  st.semE.forEach((q, i) => {
    const k = et[i];
    q.sem = null;
    q.ev = k && !I.includes(k) ? k : null;
    q.ad = k ? k.ad : '';
    q.e.textContent = q.ad;
    q.e.classList.toggle('isyeri', !!k && I.includes(k));
    q.en = 0;
    q.kh = 0.35;
    if (k) {
      q.x = k.x;
      q.y = k.y;
    }
  });
  evYazi();
}
function evSec(s) {
  st.ev.sec = s;
  evYaz();
}
function evYol() {
  const e = st.ev,
    s = e.sec,
    q = e.is.reduce((a, k, i) => (Math.max(...s.ev[i]) > a[1] ? [k, Math.max(...s.ev[i])] : a), [null, -1])[0],
    sakli = { arac: e.arac, is: e.is, sinir: e.sinir, gun: st.eskiGun };
  st.eskiGun = 'hici';
  kipSec('erisim', true);
  saatKoy(8.5);
  sonKoy(null, true);
  orgKoy(s, true);
  sonKoy(q);
  sakli.org = st.org.n;
  sakli.son = st.son.n;
  st.evSakla = sakli;
  kartCiz();
  $('#kartbas').focus({ preventScroll: true });
}
function evYazi() {
  const e = st.ev,
    bos = !e.is.length,
    x = document.createElement('b');
  $('#gunadi').textContent = 'İşe tek yön en çok';
  $('#saat').textContent = `${e.sinir} dk`;
  x.textContent = `${sigan().length} semt`;
  $('#cumle').replaceChildren(...(bos ? ['İş yeriniz nerede?'] : [`${semt.length} semtin içinde `, x, ' sığıyor.']));
  $('#altcumle').textContent = '';
}
// sığan semtler yükselir: en yakın semt hep aynı boyda, sınırdakiler en kısa
const evBoy = s =>
  s.em > st.ev.sinir
    ? s === st.ev.sec
      ? 0.12
      : 0
    : st.ev.is.length
      ? 0.12 + (0.95 * (st.ev.sinir - s.em)) / Math.max(5, st.ev.sinir - st.ev.en)
      : 0;
function evCiz(dt) {
  const D = G.semtK.array,
    k = az ? 1 : Math.min(1, dt * 5);
  semt.forEach((s, i) => {
    D[i] += (evBoy(s) - D[i]) * k;
  });
  G.semtK.needsUpdate = true;
  for (const q of st.semE) q.kh = (q.ev ? evBoy(q.ev) : st.ev.is.length > 1 ? 0 : 0.95) * 4.2 + 0.3;
}
// tıklanan yere ekranda en yakın sütun; üst üste gelirse öndeki
function sutunBul(cx, cy) {
  const P = new THREE.Vector3(),
    w = innerWidth,
    h = innerHeight,
    D = G.semtK.array,
    ek = (x, y, z) => {
      P.set(x, y, z).project(G.C);
      return [((P.x + 1) / 2) * w, ((1 - P.y) / 2) * h, P.z];
    };
  let en = null,
    em = 1e9;
  semt.forEach((s, i) => {
    const z = yukAl(s.x, s.y),
      [ax, ay, az1] = ek(s.x, z, -s.y);
    if (az1 > 1) return;
    const [bx, by] = ek(s.x, z + D[i] * 4.2, -s.y),
      L = (bx - ax) ** 2 + (by - ay) ** 2,
      t = L ? Math.max(0, Math.min(1, ((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / L)) : 0,
      m = Math.hypot(ax + (bx - ax) * t - cx, ay + (by - ay) * t - cy),
      y = Math.max(m, 5) + az1 * 300;
    if (m < (telefon ? 26 : 18) && y < em) {
      em = y;
      en = s;
    }
  });
  return en;
}
function noktaYap(y) {
  return { ad: y.ad, x: y.x, y: y.y, n: ag.yakin(y.x * 1000, y.y * 1000) };
}
function kazaKoy(v) {
  st.kaza = v;
  if (v && !kazaN) {
    kazaN = G.kazaKur(kz.nokta, yukAl);
    for (const [ad, x, y, n] of kz.yer.slice(0, 6)) {
      const q = { e: document.createElement('span'), ad, x, y, o: 7.5, n: ag.yakin(x * 1000, y * 1000), en: 0, kaza: true },
        s = document.createElement('b');
      q.e.className = 'kazaet';
      s.textContent = tl(n);
      q.e.append(ad + ' ', s);
      $('#etiketler').append(q.e);
      etiketler.push(q);
    }
  }
  $('#kazaac').setAttribute('aria-pressed', v);
  if (v) uc(-11, -0.5, innerWidth < 760 ? 46 : 36, 0.85, 0.1, 2);
  lejant();
  yazilar();
}
function etiketYaz(q, o) {
  q.e.textContent = o ? o.ad : '';
  q.en = 0;
  if (o) {
    q.x = o.x;
    q.y = o.y;
    q.n = o.n;
  }
}
function orgKoy(y, sessiz) {
  st.org = noktaYap(y);
  G.U.uOrg.value.set(st.org.x, st.org.y);
  etiketYaz(st.orgE, st.org);
  if (st.son && st.son.n === st.org.n) sonKoy(null, true);
  yenidenHesapla();
  if (!sessiz && st.kip === 'trafik') kipSec('erisim');
  $('#arama').value = '';
  $('#arama').placeholder = 'Nereye gideceksiniz?';
}
function sonKoy(y, bek) {
  if (y && st.org && ag.yakin(y.x * 1000, y.y * 1000) === st.org.n) {
    $('#arama').value = '';
    $('#arama').placeholder = $('#kartipuc').textContent = 'Başka bir yer seçin';
    return;
  }
  if (!y) st.bulus = false;
  st.son = y ? noktaYap(y) : null;
  sonYol = undefined;
  etiketYaz(st.sonE, st.son);
  if (!bek) {
    yenidenHesapla();
    if (y && st.kip !== 'buk' && tur < 0) ikisi();
  }
  $('#arama').value = '';
}
function temizle() {
  st.org = st.son = null;
  sonYol = undefined;
  etiketYaz(st.orgE);
  etiketYaz(st.sonE);
  $('#arama').placeholder = 'Nereden çıkıyorsunuz?';
  if (st.kip !== 'trafik') kipSec('trafik');
  yenidenHesapla();
}
function adBul(x, y) {
  let en = 9,
    r = null;
  for (const q of yerler) {
    const m = Math.hypot(q.x - x, q.y - y) * (q.o === 2 ? 0.8 : q.o === 1 ? 1.3 : 1);
    if (m < en) {
      en = m;
      r = q;
    }
  }
  return r && en < 2.5 ? r.ad : 'Seçilen nokta';
}
function tikla(e) {
  if (st.kip === 'semt') {
    const i = sutunBul(e.clientX, e.clientY);
    if (i) st.ev ? (st.ev.is.length ? evSec(i) : evIs(i)) : semtSec(i);
    return;
  }
  const r = new THREE.Raycaster();
  r.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), G.C);
  const o = r.ray.origin,
    v = r.ray.direction;
  if (v.y >= 0) return;
  let x, y;
  if (G.U.uMorf.value > 0.5) {
    const t = -o.y / v.y,
      X = o.x + v.x * t,
      Y = -(o.z + v.z * t);
    let en = 1e9,
      n = 0;
    for (let i = 0; i < ag.N; i++) {
      const [a, c] = ag.dugum(i),
        q = bukNokta(a / 1000, c / 1000, i),
        m = (q[0] - X) ** 2 + (q[1] - Y) ** 2;
      if (m < en) {
        en = m;
        n = i;
      }
    }
    if (en > 9) return;
    [x, y] = ag.dugum(n).map(a => a / 1000);
  } else {
    let t = 0;
    const son = -o.y / v.y;
    for (t = (o.y - 1) / -v.y; t < son; t += 0.04) if (o.y + v.y * t <= yukAl(o.x + v.x * t, -(o.z + v.z * t))) break;
    x = o.x + v.x * t;
    y = -(o.z + v.z * t);
  }
  if (x < G.bb[0] || x > G.bb[2] || y < G.bb[1] || y > G.bb[3]) return;
  const n = ag.yakin(x * 1000, y * 1000),
    c = ag.dugum(n);
  if (Math.hypot(c[0] / 1000 - x, c[1] / 1000 - y) > 2.5) return;
  const ad = adBul(x, y),
    q = { ad, x: c[0] / 1000, y: c[1] / 1000 };
  if (!st.org || st.kip === 'trafik') {
    sonKoy(null, true);
    orgKoy(q);
    if (st.kip === 'trafik') kipSec('erisim', true);
  } else sonKoy(q);
}
const sade = s =>
  s
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i');
function arayuz() {
  const gk = $('#gunler');
  for (const g in GUN) {
    const x = document.createElement('button');
    x.type = 'button';
    x.dataset.gun = g;
    x.textContent = g === 'guncel' ? 'Son dört hafta' : GUN[g][0];
    x.setAttribute('aria-pressed', g === st.gun);
    x.onclick = () => gunSec(g);
    gk.append(x);
  }
  for (const y of yerler.slice(0, 5)) {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = y.ad.replace(' İskele', '');
    x.onclick = () => {
      if (st.org && st.kip !== 'trafik') sonKoy(y);
      else {
        sonKoy(null, true);
        orgKoy(y);
      }
    };
    $('#hizli').append(x);
  }
  for (const x of document.querySelectorAll('#kip button')) x.onclick = () => kipSec(x.dataset.kip);
  $('#oynat').onclick = () => {
    ucusBitir();
    if (!st.oynuyor && tekGun() && st.saat > 23.9) saatKoy(0);
    oynat(!st.oynuyor);
  };
  $('#surgu').oninput = e => {
    ucusBitir();
    oynat(false);
    saatKoy(+e.target.value / 60);
  };
  $('#grafik').onclick = e => {
    const r = $('#grafik').getBoundingClientRect();
    git(Math.min(23, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 24))) + 0.5);
  };
  {
    const s = $('#varis');
    for (let t = 0; t < 24; t += 0.5) s.add(new Option(`${String(Math.floor(t)).padStart(2, '0')}:${t % 1 ? '30' : '00'}`, t));
    s.value = varis;
    s.onchange = () => {
      varis = +s.value;
      st.simdi = null;
      yetisYaz();
    };
  }
  {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = 'Şu an';
    x.id = 'simdi';
    x.onclick = () => {
      const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Istanbul',
          weekday: 'short',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        })
          .formatToParts(new Date())
          .map(q => [q.type, q.value]),
      );
      ucusBitir(true);
      const saat = +p.hour + p.minute / 60;
      st.anlikSaat = saat;
      saatKoy(saat); // önce saat: gunSec rotayı bu saate göre hesaplar
      st.simdi = saat;
      gunSec('guncel', false, { gun: p.weekday, saat });
      canliOku().then(() => {
        if (canli && st.gun === 'guncel' && st.guncel.tur === 'anlik' && !st.guncel.canli)
          gunSec('guncel', false, { gun: p.weekday, saat: +p.hour });
      });
      oynat(false);
      yetisYaz();
    };
    gk.prepend(x);
  }
  for (const x of document.querySelectorAll('#sekme button'))
    x.onclick = () => {
      st.yilda = x.dataset.s === 'yil';
      for (const y of document.querySelectorAll('#sekme button')) y.setAttribute('aria-pressed', y === x);
      mesaiYaz();
    };
  for (const m of MESAI) {
    const x = document.createElement('button'),
      s = `${String(m).padStart(2, '0')}–${m + 10}`;
    x.type = 'button';
    x.append(document.createElement('b'), document.createElement('i'), s);
    x.setAttribute('aria-label', `${m} gidiş, ${m + 10} dönüş`);
    x.onclick = () => {
      mesai = m;
      mesaiYaz();
    };
    $('#mesai').append(x);
  }
  for (const o in OLCU) {
    const x = document.createElement('button');
    x.type = 'button';
    x.dataset.o = o;
    x.textContent = OLCU[o].ad;
    x.setAttribute('aria-pressed', o === st.olcu);
    x.onclick = () => olcuSec(o);
    $('#olcu').append(x);
  }
  GECIS.forEach(([ad], k) => {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = ['15 Temmuz', 'FSM', 'Avrasya', 'Yavuz Selim'][k];
    x.setAttribute('aria-label', ad + ' kapalı');
    x.onclick = () => kapaliKoy(st.kapali ^ (1 << k));
    $('#kopruler').append(x);
  });
  $('#kapaliyaz').onclick = () => {
    kapaliKoy(0);
    $('#kartbas').focus({ preventScroll: true });
  };
  for (const x of $('#evarac').children)
    x.onclick = () => {
      st.ev.arac = x.dataset.a;
      evHesap();
    };
  $('#resimyap').onclick = resimYap;
  $('#baglanti').hidden = !!window.claude;
  $('#baglanti').onclick = async () => {
    const u = baglantiYaz();
    try {
      await navigator.clipboard.writeText(u);
      $('#resimsoz').textContent = 'Bağlantı kopyalandı. Açan kişi aynı yolu ve saati görür.';
    } catch {
      $('#resimsoz').textContent = u;
    }
  };
  {
    const y = Math.round((gun.duzey - 1) * 100);
    $('#duzey').textContent = y ? `%${Math.abs(y)} ${y > 0 ? 'fazla' : 'az'}` : 'aynı';
  }
  addEventListener('hashchange', baglantiAc);
  $('#indeksac').onclick = indeksAc;
  $('#kazaac').onclick = () => kazaKoy(!st.kaza);
  $('#indekskapat').onclick = () => $('#indeks').close();
  $('#indeksgit').onclick = () => {
    $('#indeks').close();
    if (st.kip === 'semt') kipSec('trafik');
    gunSec('guncel');
    saatKoy(18.5);
    oynat(false);
  };
  $('#resimkapat').onclick = () => $('#resim').close();
  $('#resimindir').onclick = resimKaydet;
  $('#ucur').onclick = ucusBasla;
  $('#ucusbit').onclick = () => ucusBitir();
  $('#bulus').onclick = () => {
    st.bulus = !st.bulus;
    st.bulE.ad = null;
    sonYol = undefined;
    yenidenHesapla();
  };
  $('#kartkapat').onclick = () => {
    if (st.bulus) {
      $('#bulus').click();
      return;
    }
    if (st.son) sonKoy(null);
    else temizle();
  };
  $('#semtkapat').onclick = () => semtSec(null);
  $('#semtgit').onclick = () => {
    const s = st.semt;
    orgKoy(s, true);
    kipSec('erisim');
    if (st.son) ikisi();
    $('#arama').focus({ preventScroll: true });
  };
  $('#semtev').onclick = () => evAc(st.semt);
  $('#kartev').onclick = () => evAc(st.org);
  $('#evkapat').onclick = () => {
    evBirak();
    kartCiz();
    lejant();
    yazilar();
    $('#semtbas').focus({ preventScroll: true });
  };
  $('#evsinir').oninput = e => {
    st.ev.sinir = +e.target.value;
    evYaz();
  };
  $('#evyol').onclick = evYol;
  $('#semtis').onclick = () => evAc(null);
  $('#evdon').onclick = () => evAc(null, st.evSakla);
  $('#semtgrafik').onclick = e => {
    const r = $('#semtgrafik').getBoundingClientRect();
    git(Math.min(23, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 24))) + 0.5);
  };
  $('#yakin').onclick = () => yakinlas(0.62);
  $('#uzak').onclick = () => yakinlas(1.6);
  $('#basla').onclick = () => (st.kip === 'buk' ? buk(1.4) : bakis('ana', 1.6));
  $('#hakkinda').onclick = () => $('#bilgi').showModal();
  $('#bilgikapat').onclick = () => $('#bilgi').close();
  $('#bilgi').onclick = e => {
    if (e.target === $('#bilgi')) $('#bilgi').close();
  };
  const t = $('#sahne');
  let bx, by, bz;
  t.addEventListener('pointerdown', e => {
    bx = e.clientX;
    by = e.clientY;
    bz = e.timeStamp;
    $('#arama').blur();
  });
  t.addEventListener('pointerup', e => {
    if (
      Math.hypot(e.clientX - bx, e.clientY - by) < 6 &&
      e.timeStamp - bz < 450 &&
      !ucak &&
      !document.body.classList.contains('turda')
    )
      tikla(e);
  });
  t.tabIndex = 0;
  t.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k) {
      const m = G.C.position.distanceTo(K.target) * 0.08;
      for (const p of [G.C.position, K.target]) {
        p.x += k[0] * m;
        p.z -= k[1] * m;
      }
      e.preventDefault();
    } else if (e.key === '+' || e.key === '=') yakinlas(0.75);
    else if (e.key === '-') yakinlas(1.33);
    else if (e.key === 'Enter') {
      tikla({ clientX: innerWidth / 2 - kx, clientY: innerHeight / 2 - ky });
      e.preventDefault();
    } else if (e.key === ' ') {
      oynat(!st.oynuyor);
      e.preventDefault();
    }
  });
  const a = $('#arama'),
    l = $('#sonuclar');
  let bul = [],
    sec = 0,
    bos = false;
  const ciz = () => {
    l.replaceChildren(
      ...bul.map((y, i) => {
        const x = document.createElement('li');
        x.setAttribute('role', 'option');
        x.setAttribute('aria-selected', i === sec);
        x.textContent = y.ad;
        const s = document.createElement('span');
        s.textContent = y.il;
        x.append(s);
        x.onpointerdown = e => {
          e.preventDefault();
          yereGit(y);
        };
        return x;
      }),
    );
    if (bos && !bul.length) {
      const x = document.createElement('li');
      x.className = 'bos';
      x.textContent = 'Bulunamadı ya da karayoluyla gidilmiyor.';
      l.append(x);
    }
    a.setAttribute('aria-expanded', bul.length > 0);
  };
  const yereGit = y => {
    bul = [];
    ciz();
    bos = false;
    ciz();
    a.blur();
    if (st.ev) {
      evIs(y);
      a.value = '';
      return;
    }
    if (st.kip === 'semt') {
      semtAra(y);
      a.value = '';
      return;
    }
    if (st.org && st.kip !== 'trafik') sonKoy(y);
    else {
      sonKoy(null, true);
      orgKoy(y);
      uc(y.x, y.y, 26, 0.85, 0.2, 2);
    }
  };
  a.oninput = () => {
    const s = sade(a.value.trim());
    bos = s.length > 1;
    bul =
      s.length < 2
        ? []
        : yerler
            .map(y => [y, sade(y.ad)])
            .filter(([, n]) => n.includes(s))
            .sort((p, q) => q[1].startsWith(s) - p[1].startsWith(s) || q[0].o - p[0].o || p[1].length - q[1].length)
            .slice(0, 6)
            .map(p => p[0]);
    sec = 0;
    ciz();
  };
  a.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      sec = (sec + (e.key === 'ArrowDown' ? 1 : bul.length - 1)) % (bul.length || 1);
      ciz();
      e.preventDefault();
    } else if (e.key === 'Enter' && bul[sec]) yereGit(bul[sec]);
    else if (e.key === 'Escape') {
      bos = false;
      bul = [];
      ciz();
    }
  };
  a.onblur = () => {
    bul = [];
    bos = false;
    ciz();
  };
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (tur >= 0) turBitir();
      else if (st.ev) st.ev.sec ? evSec(null) : $('#evkapat').click();
      else if (st.kip === 'semt' && st.semt) semtSec(null);
      else ucusBitir();
    }
  });
  $('#kartac').onclick = () => {
    const a = $('#kart').classList.toggle('acik');
    $('#kartac').textContent = a ? 'Saatleri gizle' : 'Saat saat göster';
    $('#kartac').setAttribute('aria-expanded', a);
    kartCiz();
  };
  addEventListener('resize', boyut);
  $('#goster').onclick = () => {
    girisKapat();
    turBaslat();
  };
  $('#gec').onclick = girisKapat;
  $('#hikaye').onclick = turBaslat;
  $('#turileri').onclick = () => turGit(tur + 1);
  $('#turgeri').onclick = () => turGit(tur - 1);
  $('#turkapat').onclick = turBitir;
  lejant();
}
// ---------- paylaşım kartı
let resimB = null;
const dosya = () => new File([resimB], 'istanbul-kac-dakika.png', { type: 'image/png' });
// ---------- 2015’ten bugüne trafik indeksi
const yilSon = y => {
  const L = gun.seri.filter(p => p[0] === y && p[1] > 10);
  return L.length ? L.reduce((t, p) => t + p[2], 0) / L.length : null;
}; // Kasım–Aralık
const sonYil = () => gun.seri.filter(p => p[1] > 10).at(-1)[0],
  yilDa = y => `${y}’${['da', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'][y % 10]}`; // Kasım–Aralık’ı olan son yıl
function indeksCiz(sec) {
  const s = $('#indekscizim svg'),
    S = gun.seri,
    w = s.clientWidth,
    h = s.clientHeight,
    x0 = 2015.5,
    x1 = S.at(-1)[0] + 1.05,
    X = p => 30 + ((p[0] + (p[1] - 0.5) / 12 - x0) / (x1 - x0)) * (w - 40),
    Y = v => h - 24 - (v / 50) * (h - 40),
    ns = (t, o, ic) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', t);
      for (const k in o) e.setAttribute(k, o[k]);
      if (ic !== undefined) e.textContent = ic;
      s.append(e);
      return e;
    };
  s.replaceChildren();
  s.setAttribute('viewBox', `0 0 ${w} ${h}`);
  for (const v of [0, 20, 40]) {
    ns('line', { x1: 30, x2: w - 10, y1: Y(v), y2: Y(v), class: 'cizgi' });
    ns('text', { x: 22, y: Y(v) + 5, 'text-anchor': 'end' }, v);
  }
  for (let y = 2016; y <= S.at(-1)[0]; y += w < 480 ? 2 : 1) ns('text', { x: X([y, 6.5]), y: h - 4, 'text-anchor': 'middle' }, y);
  let q = '',
    o = null;
  for (const p of S) {
    const a = p[0] * 12 + p[1];
    q += `${o !== null && a - o < 3 ? 'L' : 'M'}${X(p).toFixed(1)} ${Y(p[2]).toFixed(1)}`;
    o = a;
  }
  ns('path', { d: q, class: 'yolu' });
  const nis = S.reduce((m, p) => (p[0] === 2020 && p[2] < m[2] ? p : m), [0, 0, 99]);
  ns('text', { x: X(nis), y: Y(nis[2]) + 19, 'text-anchor': 'middle', class: 'ad' }, 'Salgın');
  const u = $('#indeksucu'),
    p = sec || S.at(-1);
  ns('circle', { cx: X(p), cy: Y(p[2]), r: 5, class: 'nokta' });
  u.hidden = false;
  u.textContent = `${AYLAR[p[1] - 1]} ${p[0]}: ${Math.round(p[2])}`;
  u.style.left = Math.min(w - u.offsetWidth, Math.max(30, X(p) - u.offsetWidth / 2)) + 'px';
  u.style.top = Math.max(0, Y(Math.max(p[2], 44)) - 34) + 'px';
  s.tabIndex = 0;
  s.onkeydown = e => {
    const i = S.indexOf(p) + { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (S[i]) {
      e.preventDefault();
      indeksCiz(S[i]);
    }
  };
  s.onpointermove = s.onpointerdown = e => {
    const r = s.getBoundingClientRect(),
      x = e.clientX - r.left;
    const n = S.reduce((m, k) => (Math.abs(X(k) - x) < Math.abs(X(m) - x) ? k : m));
    if (n !== sec) indeksCiz(n);
  };
}
function indeksAc() {
  const f = y => Math.round(yilSon(y)),
    Y = sonYil();
  $('#indeksbas').textContent = f(Y) > f(2015) + 2 ? 'Trafik 2015’ten daha ağır' : 'Trafik 2015’ten bugüne';
  $('#indekssoz').textContent =
    `Şehir indeksi Kasım–Aralık 2015’te ${f(2015)}, 2017’de ${f(2017)}, ${yilDa(Y)} ${f(Y)}.${yilSon(Y - 1) ? ` Bir yıl önce, ${yilDa(Y - 1)} ${f(Y - 1)} idi.` : ''}`;
  $('#indeks').showModal();
  indeksCiz();
}
async function resimYap() {
  if (sure.filter(x => x).length < 24) return;
  await document.fonts?.ready;
  const h = dilim(),
    T = yil && Math.max(0, Math.round(yil[2][0]) + Math.round(yil[2][1])),
    g = Math.min(...sure),
    r = topluSimdi(),
    yilli = T > 4 && st.gun === 'hici',
    kp = st.kapali ? `${kapaliAd()} kapalıyken ` : '';
  G.R.render(G.S, G.C);
  const t = document.createElement('canvas');
  t.width = G.R.domElement.width;
  t.height = G.R.domElement.height;
  t.getContext('2d').drawImage(G.R.domElement, 0, 0);
  const v = {
    ad: `${st.org.ad} – ${st.son.ad}`,
    buyuk: yilli ? `Trafik bu yolda yılda ${T} saatimi alıyor` : `${Math.round(sure[h])} dakika`,
    alt: yilli
      ? `Her iş günü 08’de gidip 18’de dönünce. Saat ${String(h).padStart(2, '0')}’de ${Math.round(sure[h])} dakika, en açık saatte ${Math.round(g)}.${r && r.adim.length ? ` ${hatAd(r)} ${Math.round(r.dk)} dakika.` : ''}`
      : `${kp}${GUN[st.gun][1]}, saat ${aralik(h)} arası. Günün en açık saatinde ${Math.round(g)} dakika.`,
    sure,
    saat: h,
    tuval: t,
    yil: st.gun === 'guncel' ? '2024; indeks 2026' : GUN[st.gun][2][0],
  };
  resimB = await kartResmi(v);
  const i = $('#resimg');
  if (i.src) URL.revokeObjectURL(i.src);
  i.src = URL.createObjectURL(resimB);
  i.alt = `${v.ad}. ${v.buyuk}. ${v.alt}`;
  $('#resimsoz').textContent = 'Telefonda resme basılı tutarak da kaydedebilirsiniz.';
  $('#resim').showModal();
}
// ---------- bağlantı: #a=x,y&z=x,y&s=saat&g=gün&k=kip (km). Açan kişi aynı yolu görür
const baglantiYaz = () => {
  const q = new URLSearchParams({ a: [st.org.x, st.org.y].map(v => v.toFixed(2)).join() });
  if (st.son) q.set('z', [st.son.x, st.son.y].map(v => v.toFixed(2)).join());
  q.set('s', st.saat.toFixed(2));
  q.set('g', st.gun === 'guncel' && st.anlik && Math.abs(st.saat - st.anlikSaat) < 0.02 ? 'simdi' : st.gun);
  if (st.kip === 'buk') q.set('k', 'buk');
  if (st.kapali) q.set('b', st.kapali);
  return location.href.split('#')[0] + '#' + q.toString().replaceAll('%2C', ',');
};
let adresS = 0; // adres çubuğu ekrandaki yolu izler
function adresYaz() {
  clearTimeout(adresS);
  if (window.claude || document.body.classList.contains('acilis')) return;
  adresS = setTimeout(() => {
    const v = st.org && (st.kip === 'erisim' || st.kip === 'buk') && tur < 0;
    if (v || location.hash)
      try {
        history.replaceState(null, '', v ? baglantiYaz() : location.href.split('#')[0]);
      } catch {
        /* gömülü sayfada izin yok */
      }
  }, 500);
}
function baglantiAc(olay) {
  const hash = olay?.newURL ? new URL(olay.newURL).hash : location.hash, // adresYaz bu arada adresi değiştirmiş olabilir
    q = new URLSearchParams(hash.slice(1)),
    yer = t => {
      const m = /^(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(t || '');
      if (!m) return null;
      const x = +m[1],
        y = +m[2];
      if (x < G.bb[0] || x > G.bb[2] || y < G.bb[1] || y > G.bb[3]) return null;
      const e = yerler.find(k => Math.hypot(k.x - x, k.y - y) < 0.02),
        c = ag.dugum(ag.yakin(x * 1000, y * 1000));
      return e || (Math.hypot(c[0] / 1000 - x, c[1] / 1000 - y) > 2.5 ? null : { ad: adBul(x, y), x, y });
    },
    A = yer(q.get('a')),
    Z = yer(q.get('z'));
  if (!A) {
    if (!hash && st.org && st.kip !== 'semt') temizle(); // geri tuşuyla bağlantısız adrese dönüldü
    return;
  }
  if (tur >= 0) turBitir();
  st.eskiGun = null; // Semtler’den çıkarken bağlantının günü ezilmesin
  girisKapat();
  oynat(false);
  const s = parseFloat(q.get('s'));
  saatKoy(s >= 0 && s < 24 ? s : 18.5);
  if (q.get('g') === 'simdi') $('#simdi').click();
  else gunSec(Object.hasOwn(GUN, q.get('g')) ? q.get('g') : 'hici');
  const m = +q.get('b');
  sonKoy(null, true);
  orgKoy(A);
  kipSec(q.get('k') === 'buk' ? 'buk' : 'erisim');
  kapaliKoy(Number.isInteger(m) && m > 0 && m < 15 ? m : 0);
  if (Z) sonKoy(Z);
  else if (q.get('k') !== 'buk') uc(A.x, A.y, 34, 0.8, 0.2, 0);
}
async function resimKaydet() {
  const s = $('#resimsoz');
  try {
    if (window.claude?.use) {
      const i = await window.claude.use('downloads');
      if (i) {
        await i.save({ filename: 'istanbul-kac-dakika.png', data: resimB });
        s.textContent = 'Kaydedildi.';
      } else s.textContent = 'Bu görünümde kaydetme kapalı. Resme basılı tutun ya da sağ tıklayıp kaydedin.';
      return;
    }
    const f = dosya();
    if (telefon && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
    else {
      const a = document.createElement('a');
      a.href = $('#resimg').src;
      a.download = f.name;
      a.click();
    }
  } catch (e) {
    if (e.name !== 'AbortError') s.textContent = 'Kaydedilmedi. Resme basılı tutun ya da sağ tıklayıp kaydedin.';
  }
}
function yakinlas(k) {
  const p = G.C.position.clone().sub(K.target).multiplyScalar(k);
  const u = Math.max(1.5, Math.min(85, p.length()));
  p.setLength(u);
  ucus = { a: G.C.position.clone(), b: K.target.clone().add(p), c: K.target.clone(), d: K.target.clone(), t: 0, s: 0.45 };
}
function girisKapat() {
  $('#giris').classList.add('git');
  document.body.classList.remove('acilis');
  setTimeout(() => ($('#giris').hidden = true), 900);
  boyut();
  oynat(!az);
}

// ---------- hikâyeler: her sayı veriden o anda hesaplanır
let tur = -1;
const yz = (g, s) => Math.round((1 - b.ozet[g][s][0]) * 100),
  git = (s, hiz = 7, bekle = 0) => {
    oynat(false);
    st.hiz = hiz;
    st.bekle = performance.now() + (az ? 0 : bekle);
    st.hedefSaat = s;
  };
const taksim = () => {
  const n = noktaYap(yerler[0]).n,
    w = ag.sureler(0),
    f = s => Math.round(ag.alan(ag.ulas(n, w[s]).T, w[s], 30) / 10) * 10;
  return [f(4), f(18)];
};
const HIKAYE = [
  [
    'Aynı şehir, iki ayrı büyüklük',
    () => {
      const [a, c] = taksim();
      return `Taksim’den çıkıp yarım saat gidin. Saat 04’te önünüzde **${tl(a)} km** ana yol var, 18’de yalnız **${tl(c)} km**. Renkler kaç dakikada varıldığını gösteriyor.`;
    },
    () => {
      gunSec('hici');
      sonKoy(null, true);
      orgKoy(yerler[0], true);
      kipSec('erisim', true);
      bakis('ana', 2.6);
      saatKoy(4.5);
      git(18.5, 2.4, 4200);
    },
  ],
  [
    'Şimdi haritayı dakikayla çizelim',
    () =>
      'Her yer, Taksim’e kaç dakika uzaksa o kadar uzağa taşındı. Gece şehir büzülüyor, akşam şişiyor. ' +
      (az ? 'Oynat düğmesine basıp bir günü izleyin.' : 'Bir gün boyunca nefes alışını izleyin.'),
    () => {
      gunSec('hici');
      if (!st.org) orgKoy(yerler[0], true);
      kipSec('buk', true);
      buk(2.6);
      saatKoy(4.5);
      st.oynuyor = false;
      setTimeout(() => {
        if (tur === 1) oynat(!az);
      }, 2600);
    },
  ],
  [
    'Aynı yolda iki yolcu',
    () => {
      const A = noktaYap(yerler[1]).n,
        Z = noktaYap(yerler[2]).n,
        w = ag.sureler(0),
        f = s => Math.round(ag.ulas(A, w[s]).T[Z]);
      return `Sarı ışık Kadıköy’den Levent’e akşam 18’de çıkıyor: **${f(18)} dakika**. Mavi ışık gece 04’te: **${f(4)} dakika**. İkisi de o saatte ölçülen hızla gidiyor.`;
    },
    () => {
      gunSec('hici');
      kipSec('erisim', true);
      st.hedefSaat = null;
      st.oynuyor = false;
      saatKoy(18.5);
      sonKoy(null, true);
      orgKoy(yerler[1], true);
      sonKoy(yerler[2]);
      if (az) uc(1, 3, 22, 0.8, 0.2, 0);
      else {
        const bek = () => {
          if (tur !== 2) return;
          sure.filter(x => x).length === 24 ? ucusBasla() : setTimeout(bek, 200);
        };
        bek();
      }
    },
  ],
  [
    'Cuma namazında küçük bir nefes',
    () => {
      const c = b.ozet.cum,
        f = i => Math.round((1 - c[i][0]) * 1000) / 10;
      return `Cuma günleri saat 13’te şehir **%${tl(f(13), 1)}** yavaş; bir saat önce %${tl(f(12), 1)}, bir saat sonra %${tl(f(14), 1)}. Fark küçük ama yalnız cuma var; diğer günler o saatte yavaşlamayı sürdürüyor.`;
    },
    () => {
      gunSec('cum');
      kipSec('trafik', true);
      bakis('bogaz', 2.6);
      git(13.5);
    },
  ],
  [
    'İftarda yollar boşalıyor',
    () =>
      `2024 Ramazan’ında hafta içi saat 18’de şehir **%${yz('ramazan', 18)}** yavaştı. Saat 19’da, iftar vaktinde, **%${yz('ramazan', 19)}**. Sıradan bir hafta içi o saatte hâlâ %${yz('hici', 19)}.`,
    () => {
      gunSec('ramazan');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      if (st.saat > 18.5 || st.saat < 16) saatKoy(17.5);
      git(19.5);
    },
  ],
  [
    'Beş yılın en yavaş saati',
    () =>
      `24 Ocak 2022, kar fırtınası. Saat 23’te şehir gece hızının **yarısından** azına düştü. O saatte yollar normalde bomboştur: sıradan bir hafta içi yavaşlama %${yz('hici', 23)}.`,
    () => {
      gunSec('kar');
      kipSec('trafik', true);
      bakis('bogaz', 2.6);
      if (st.saat < 12) saatKoy(17.5);
      git(23.4);
    },
  ],
  [
    'Şehrin sustuğu gün',
    () => {
      const t = g => b.ozet[g].reduce((s, a) => s + a[1], 0);
      return `12 Nisan 2020, sokağa çıkma yasağı. Ölçülen araç sayısı 2024’ün sıradan bir hafta sonunun **%${Math.round((t('yasak') / t('hsonu')) * 100)}**’i kadar; beş yılın en boş günlerinden biri. Akşam trafiği hiç başlamadı.`;
    },
    () => {
      gunSec('yasak');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      git(18.5);
    },
  ],
  [
    'Akşam uzağa taşınan semtler',
    () => {
      const m = semt.find(s => s.ad === 'Maslak');
      return `Her sütun bir semt. Gece 04’te Maslak’tan öteki semtlere yol ortalama **${Math.round(m.t[4])} dakika**, akşam 18’de **${Math.round(m.t[18])}**. Sütun yükseldikçe semt geceye göre daha çok uzaklaşıyor.`;
    },
    () => {
      gunSec('hici');
      st.semt = null;
      kipSec('semt');
      saatKoy(4.5);
      git(18.5, 3.2, 2400);
    },
  ],
  [
    'İki köprü birden kapansa',
    () => {
      const k = ol.kap,
        n = semt.length,
        e = m => {
          let t = 0;
          for (let i = 0; i < n; i++) t += k[(m * 24 + 8) * n + i];
          return t / n / 3;
        };
      return `Herkes öteki geçişe kaysa ve orada hiç kuyruk olmasa bile, sabah 08’de 15 Temmuz kapanınca karşıya yol ortalama **${tl(e(1), 1)} dakika** uzar. Haritadaki gibi Fatih Sultan Mehmet de kapanırsa **${tl(e(3), 1)} dakika**. Kuyruk eklenince gerçek kayıp çok daha büyük olur.`;
    },
    () => {
      gunSec('hici');
      st.semt = null;
      kipSec('semt');
      olcuSec('kopru');
      kapaliKoy(3);
      git(8.5, 7);
    },
  ],
  [
    'Çeperde yoğun saat ağırlaştı',
    () =>
      OLCU.yil.soz +
      ' Kırmızı semtler sıkıştı, mavi semtler geceye göre rahatladı, gri olanlarda değişim belirsiz ya da ölçüm az. Karşılaştırılan aylar 2020 ile 2024’ün Ocak ve Şubatı.',
    () => {
      gunSec('hici');
      st.semt = null;
      kipSec('semt');
      olcuSec('yil');
    },
  ],
  [
    'Peki bugün?',
    () => {
      const f = s => Math.round((1 - b.ozet.guncel[s][0]) * 100);
      return `İBB kare kare hızları Ocak 2025’te kesti, ama şehir indeksi hâlâ yayında. 2024 ölçümünü bu indeksle son dört haftaya taşıdık: akşam 18’de şehir gece hızından yaklaşık **%${f(18)}** yavaş, 2024 ortalamasında %${yz('hici', 18)}. İndeks 2015’in son iki ayında ${Math.round(yilSon(2015))}, 2017’de ${Math.round(yilSon(2017))}, ${yilDa(sonYil())} **${Math.round(yilSon(sonYil()))}**.`;
    },
    () => {
      gunSec('guncel');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      git(18.5);
    },
  ],
  [
    'Sizin İstanbul’unuz kaç dakika?',
    () =>
      'Evinizi ya da işinizi arayın, haritaya dokunun, şehri bükün. İkinci bir yer seçince en iyi saati, hangi köprüden geçileceğini ve ortada nerede buluşulacağını görürsünüz. “Semtler”den işinize yakın oturulacak yerleri bulabilirsiniz.',
    () => {
      gunSec('hici');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      oynat(!az);
    },
  ],
];
function turGit(i) {
  if (i < 0) return;
  if (st.olcu !== 'trafik' || st.kapali) olcuSec('trafik');
  if (st.ev) evBirak();
  if (i >= HIKAYE.length) return turBitir();
  tur = i;
  ucusBitir(true);
  const [a, s, f] = HIKAYE[i];
  document.body.classList.add('turda');
  $('#tur').hidden = false;
  $('#kart').hidden = true;
  f();
  $('#tursay').textContent = `${i + 1} / ${HIKAYE.length}`;
  $('#turbas').textContent = a;
  $('#tursoz').replaceChildren(
    ...s()
      .split('**')
      .map((t, k) => {
        if (k % 2) {
          const e = document.createElement('b');
          e.textContent = t;
          return e;
        }
        return t;
      }),
  );
  turGrafik(i === 3);
  $('#turgeri').hidden = i === 0;
  $('#turkapat').hidden = i === HIKAYE.length - 1;
  $('#turileri').textContent = i === HIKAYE.length - 1 ? 'Kendim deneyeyim' : 'Devam';
}
// cuma ile öteki hafta içi günler, 10–17 arası yavaşlama
function turGrafik(v) {
  const s = $('#turgrafik');
  s.toggleAttribute('hidden', !v);
  if (!v) return;
  const w = s.clientWidth,
    h = s.clientHeight,
    S = [10, 11, 12, 13, 14, 15, 16],
    y0 = g => S.map(i => (1 - b.ozet[g][i][0]) * 100),
    c = y0('cum'),
    o = S.map((_, k) => ['pzt', 'sal', 'car', 'per'].reduce((t, g) => t + y0(g)[k], 0) / 4),
    hep = [...c, ...o],
    a = Math.min(...hep),
    z = Math.max(...hep);
  const X = k => 14 + (k / 6) * (w - 150),
    Y = v => h - 24 - ((v - a) / (z - a)) * (h - 38),
    yol = q => q.map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  s.setAttribute('aria-label', 'Saat 13’te yalnız cuma günü yavaşlama azalıyor');
  s.innerHTML =
    `<path d="${yol(o)}" fill="none" stroke="#9aa3a6" stroke-width="2"/><path d="${yol(c)}" fill="none" stroke="#ffd27a" stroke-width="3"/><circle cx="${X(3)}" cy="${Y(c[3])}" r="5" fill="#ffd27a"/><text x="${X(6) + 10}" y="${Y(c[6]) + (c[6] > o[6] ? 0 : 10)}" style="fill:#ffd27a">Cuma</text><text x="${X(6) + 10}" y="${Y(o[6]) + (c[6] > o[6] ? 12 : 0)}">Pazartesi–perşembe</text>` +
    S.map((t, k) => `<text x="${X(k)}" y="${h - 4}" text-anchor="middle">${t}</text>`).join('');
}
function turBaslat() {
  turGit(0);
  $('#turileri').focus({ preventScroll: true });
}
function turBitir() {
  tur = -1;
  ucusBitir(true);
  $('#tur').hidden = true;
  st.hedefSaat = null;
  document.body.classList.remove('turda');
  if (st.gun !== 'hici') gunSec('hici');
  if (st.kip === 'trafik') temizle();
  kartCiz();
  $('#arama').focus({ preventScroll: true });
}

window.__uyg = {
  kazaKoy,
  get kz() {
    return kz;
  },
  yazilar,
  get K() {
    return K;
  },
  olcuSec,
  kapaliKoy,
  kartResmi,
  get tp() {
    return tp;
  },
  get topY() {
    return topY;
  },
  get ol() {
    return ol;
  },
  st,
  saatKoy,
  gunSec,
  kipSec,
  orgKoy,
  sonKoy,
  ucusBasla,
  uc,
  get ucak() {
    return ucak;
  },
  get gecisS() {
    return gecisS;
  },
  get yavasS() {
    return yavasS;
  },
  get bulusS() {
    return bulusS;
  },
  oynat,
  get ag() {
    return ag;
  },
  get b() {
    return b;
  },
  get d() {
    return d;
  },
  get G() {
    return G;
  },
  semtSec,
  semtAra,
  evAc,
  evIs,
  evSec,
  sigan,
  get semt() {
    return semt;
  },
  get alan() {
    return alan;
  },
  get sure() {
    return sure;
  },
  get yerler() {
    return yerler;
  },
};
basla().catch(e => {
  console.error(String((e && e.stack) || e));
  $('#yukle').hidden = true;
  $('#girissoz').textContent =
    'Harita açılamadı. Bu sayfa WebGL 2 destekleyen güncel bir tarayıcı istiyor; sayfayı yenilemeyi deneyin.';
});
