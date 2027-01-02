// Saat saat süreler, kapalı köprü, toplu taşıma, buluşma
import { cev, dil } from './dil.js';
import { $, telefon, ortak, st, etiketler, GECIS, WYS, nefes } from './durum.js';
import { yavasNo, kare, tekGun, dilim, arterBul, MESAI } from './zaman.js';
import { yukAl } from './cizim.js';
import { yazilar, egriCiz, kartCiz, lejant } from './panel.js';
import { topla, semtYaz } from './semtler.js';
import { Plan, EN_AZ } from './plan.js';

// planAl'ın ağır parçaları, aralarında ekrana nefes verilebilsin diye ayrı ayrı
export const planHazirla = [
  () => (ortak.W0 ||= ortak.ag.sureler(0)),
  () => (WYS[0] ||= ortak.ag.sureler(0, ortak.d.hy)),
  () => ortak.tpTers(),
];
// sıradan hafta içi hesabı: karar soruları ve “Nerede otursam?” aynı nesneyi kullanır
export const planAl = () =>
  (ortak.plan ||= new Plan({
    ag: ortak.ag,
    W: (ortak.W0 ||= ortak.ag.sureler(0)),
    WY: (WYS[0] ||= ortak.ag.sureler(0, ortak.d.hy)),
    ileri: ortak.tp,
    geri: ortak.tpTers(),
  }));
// h diliminde yola çıkış saati: dilimin ortası; yol başka bir ekrandan geldiyse oradaki çıkış saati
// st.cikis: [başlangıç, varış, çıkış saati, toplu taşımanın sefer dilimi]
export const kesinCikis = () => {
  const P = st.cikis;
  return P && P[0] === st.org?.n && P[1] === st.son?.n ? P : null;
};
export function cikisSaat(h) {
  const P = kesinCikis();
  return P && Math.floor(P[2]) === h ? P[2] : h + 0.5;
}
// sıradan hafta içi, varis saatinde orada olmak için en geç çıkış: [ortalama gün, yavaş gün]. Yol kartıyla aynı yöntem:
// yavaş gün önceden bilinmez, ortalama günün yolları yavaş günün hızıyla yürünür
export function enGec(A, Z, varis) {
  const ag = ortak.ag,
    { W } = planAl(),
    Y = W.map((_, h) => ag.guzergah(ag.ulas(ag.kapi(A), W, true, [h + 0.5, 1]), Z).yol),
    o = ag.enGecCikis(null, Y, varis, ortak.d.hiz, 0).cikis;
  return [o, Math.min(o, ag.enGecCikis(null, Y, varis, ortak.d.hy, 0).cikis)];
}

// birkaç seçimi birlikte yapar (yer, gün, görünüm), süreleri sonda bir kez hesaplar
let bekle = 0;
export function birlikte(is) {
  bekle++;
  // aradaki yazılar yeni yolun adını eski yolun süresiyle göstermesin
  ortak.sure = [];
  ortak.alan = [];
  ortak.kisi = [];
  ortak.bulusS = [];
  try {
    is();
  } finally {
    bekle--;
  }
  yenidenHesapla();
}
let gunW = []; // son seçilen günün yol süreleri (bellek için tek gün); son dört hafta ve canlı veri saklanmaz
function gunSureleri() {
  const g = ortak.b.gun.indexOf(st.gun);
  if (st.gun === 'guncel') return ortak.ag.sureler(g);
  if (!g) return (ortak.W0 ||= ortak.ag.sureler(0));
  if (gunW[0] !== g) gunW = [g, ortak.ag.sureler(g)];
  return gunW[1];
}
let yilNe = ''; // yıllık fazlanın hesaplandığı yol: gün ve saat değişince yeniden gerekmez
export async function yenidenHesapla() {
  if (bekle) return;
  ortak.W = gunSureleri();
  arterBul();
  ortak.ag.bogaz();
  const WA = ortak.W;
  ortak.W = kapat(ortak.W);
  ortak.sureA = [];
  topluHesap();
  ortak.alan = [];
  ortak.kisi = [];
  ortak.sure = [];
  ortak.yollar = [];
  ortak.gecisS = [];
  ortak.bulusS = [];
  ortak.yavasS = [];
  const yi = yavasNo(),
    yv = yi >= 0 && st.son && !st.bulus,
    WY = yv && kapat((WYS[yi] ||= ortak.ag.sureler(yi, ortak.d.hy)));
  ortak.SB = st.bulus && st.son ? [] : null;
  const kars = st.org && st.son && ortak.ag.kita[st.org.n] !== ortak.ag.kita[st.son.n];
  const no = ++ortak.sira;
  let son = performance.now();
  // telefonda uzun hesap parçalara bölünür, ekran donmaz; bu arada başka seçim yapıldıysa bırakılır
  const dolu = () => telefon && performance.now() - son >= 60;
  const ara = async () => {
    await nefes();
    son = performance.now();
    return no === ortak.sira;
  };
  const yn = st.org && st.son && !st.kapali ? [st.org.x, st.org.y, st.son.x, st.son.y].join() : '';
  if (yn !== yilNe) {
    ortak.yil = null;
    yilNe = '';
  }
  if (st.org) {
    ortak.SO = [];
    const [i, j] = kare(),
      hepsi = [i, j, ...Array.from({ length: 24 }, (_, k) => k).filter(k => k !== i && k !== j)];
    for (const s of hepsi) {
      const ag = ortak.ag,
        an = [cikisSaat(s), 1, tekGun()],
        K = ag.kapi(st.org),
        q = ag.ulas(K, ortak.W, true, an);
      ortak.SO[s] = q.T;
      ortak.alan[s] = ag.alan(q.T, ortak.W[s], 30);
      if (!st.son) ortak.kisi[s] = ag.kisi(q.T, 30);
      if (st.son) {
        const L = ag.kapi(st.son),
          g = ag.guzergah(q, st.son),
          sure = W => Math.max(EN_AZ, ag.enErken(ag.ulas(K, W, false, an).T, L)[0]);
        ortak.sure[s] = g.dk;
        ortak.yollar[s] = g.yol;
        if (st.kapali) ortak.sureA[s] = sure(WA);
        if (yv) ortak.yavasS[s] = Math.max(g.dk, sure(WY));
        if (kars) {
          const r = ag.gecisler(q.T, ag.ulasTers(L, ortak.W, an[0] + Math.min(1e4, g.ham) / 60, tekGun()), ortak.W, an),
            f = g.dk - Math.min(...r); // en kısa geçiş, yolun süresiyle aynı görünsün
          ortak.gecisS[s] = r.map(v => (v > 1e8 ? v : v + f));
        }
        if (ortak.SB) {
          ortak.SB[s] = ag.ulas(L, ortak.W, false, an).T;
          ortak.bulusS[s] = bulusBul(s);
        }
      }
      if (dolu() && !(await ara())) return; // ara verilmeyecekse await de yok: bölünen hesap değişmiş seçimle sürerdi
    }
  } else ortak.SO = null;
  if (yn && yn !== yilNe) {
    const Y = ortak.ag.yillikParca(st.org, st.son, (ortak.W0 ||= ortak.ag.sureler(0)), MESAI);
    let r;
    while (!(r = Y.next()).done) if (dolu() && !(await ara())) return;
    ortak.yil = r.value;
    yilNe = yn;
  }
  ortak.kirli = true;
  kartCiz();
  egriCiz();
  yazilar();
}
const kapat = w =>
  st.kapali
    ? w.map(a => {
        const c = a.slice();
        for (const [e, g] of ortak.ag.gecis) if ((st.kapali >> g) & 1) c[e] = 1e9;
        return c;
      })
    : w;
export const kapaliAd = () =>
  GECIS.filter((_, k) => (st.kapali >> k) & 1)
    .map((g, _, L) =>
      dil === 'en' ? cev(g[0]) : L.length > 1 && g[0][0] === 'F' ? 'FSM' : g[0].replace(/ (Köprüsü|Tüneli)$/, ''),
    )
    .join(', ')
    .replace(/, ([^,]*)$/, cev(' ve $1'));
export function kapaliKoy(m) {
  if (m === st.kapali || m === 15) return;
  st.kapali = m;
  ortak.canlan = true;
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
      q.e.textContent = cev(q.ad) + ((m >> q.gc) & 1 ? cev(' kapalı') : '');
      q.en = 0;
    }
}
export function ekHesap() {
  const n = ortak.semt.length,
    m = st.kapali,
    K = ortak.ol.kap;
  ortak.semt.forEach((s, i) => {
    s.tb = Array.from({ length: 24 }, (_, h) => K[h * n + i] / 2);
    s.ek = Array.from({ length: 24 }, (_, h) => (m ? K[(m * 24 + h) * n + i] / 3 : 0));
  });
  st.ekMx = Math.max(8, ...ortak.semt.flatMap(s => s.ek));
}
export const hucre = (x, y) => {
    const i = Math.min(ortak.b.NX - 1, Math.max(0, Math.floor((x - ortak.b.x0) / ortak.b.dx))),
      j = Math.min(ortak.b.NY - 1, Math.max(0, Math.floor((y - ortak.b.y0) / ortak.b.dy)));
    return j * ortak.b.NX + i;
  },
  yavasla = Object.assign((x, y, h, g = 0) => ortak.ag.yavas(hucre(x, y), h, g), {
    hucre,
  });
const topluYol = (A, Z, dl, kapali, an) =>
  ortak.tp.yol(
    ortak.tp.ulas(A.x * 1000, A.y * 1000, { saat: dl, kapali, gun: ortak.b.gun.indexOf(st.gun), an }),
    Z.x * 1000,
    Z.y * 1000,
  );
function topluHesap() {
  ortak.topY = !st.org || !st.son || st.bulus || tekGun() ? null : { s: [], son: null };
  if (!ortak.topY) ortak.G.topluCiz([]);
}
export function topluSimdi() {
  if (!ortak.topY) return null;
  const h = dilim(),
    an = cikisSaat(h),
    dl = an === kesinCikis()?.[2] ? kesinCikis()[3] : h; // karar soruları bütün yolu varış diliminin sefer aralığıyla hesaplar
  return ortak.topY.s[h] !== undefined ? ortak.topY.s[h] : (ortak.topY.s[h] = topluYol(st.org, st.son, dl, st.kapali, an));
}
function topluSerit() {
  const r = topluSimdi();
  if (ortak.topY.son === r) return;
  ortak.topY.son = r;
  if (!r || !r.adim.length) return ortak.G.topluCiz([]);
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
    I = i => [ortak.tp.X[i] / 1000, ortak.tp.Y[i] / 1000],
    P = [];
  let o = [st.org.x, st.org.y];
  for (const a of r.adim) {
    P.push({ renk: '#f4efe6', yaya: true, nok: N(o, I(a.ist[0])) });
    P.push({ renk: a.hat[2], nok: a.ist.slice(1).flatMap((k, i) => N(I(a.ist[i]), I(k))) });
    o = I(a.ist.at(-1));
  }
  P.push({ renk: '#f4efe6', yaya: true, nok: N(o, [st.son.x, st.son.y]) });
  ortak.G.topluCiz(P);
}
export function topluYaz() {
  const p = $('#toplu'),
    v = !!ortak.topY;
  p.hidden = !v;
  if (!v) return;
  topluSerit();
  const r = topluSimdi(),
    B = document.createElement('b');
  if (!r) {
    p.textContent = cev('Bu saatte toplu taşımayla uygun yol bulunamadı.');
    return;
  }
  B.textContent = cev`${Math.round(r.dk)} dk`;
  if (!r.adim.length) {
    p.replaceChildren(cev('Yürüyerek '), B);
    return;
  }
  p.replaceChildren(
    hatAd(r),
    ' ',
    B,
    cev`, ${Math.round(r.yuru)} dakikası yürüyüş `,
    ...r.adim.map(a => {
      const e = document.createElement('i');
      e.textContent = a.hat[0].replace(' vapuru', '').replace(' hattı', '');
      e.style.borderColor = a.hat[2];
      return e;
    }),
  );
}
export const hatAd = r => {
  if (dil === 'en') {
    const EN = { o: 'bus', b: 'metrobüs', v: 'ferry', t: 'tram' },
      a = [...new Set(r.adim.map(a => EN[a.hat[1]] || (a.hat[0] === 'Marmaray' ? 'Marmaray' : 'metro')))];
    return 'By ' + (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0]);
  }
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
    s = a.length > 1 ? a.slice(0, -1).join(', ') + cev(' ve ') + a.at(-1) : a[0];
  return (
    s[0].toLocaleUpperCase('tr') +
    s.slice(1) +
    { metro: 'yla', otobüs: 'le', metrobüs: 'le', vapur: 'la', tramvay: 'la', Marmaray: '’la' }[a.at(-1)]
  );
};
// iki yerden de en geç kalanın en erken vardığı semtler
function bulusBul(s) {
  const A = ortak.SO[s],
    B = ortak.SB[s],
    r = ortak.yerler
      .filter(
        y => !y.tur && !/Havalimanı/.test(y.tr ?? y.ad) && [st.org, st.son].every(u => Math.hypot(u.x - y.x, u.y - y.y) > 1),
      )
      .map(y => {
        const K = ortak.ag.kapi(y);
        return { y, a: Math.max(EN_AZ, ortak.ag.enErken(A, K)[0]), b: Math.max(EN_AZ, ortak.ag.enErken(B, K)[0]) };
      })
      .sort((p, q) => Math.max(p.a, p.b) + (p.a + p.b) * 0.12 - Math.max(q.a, q.b) - (q.a + q.b) * 0.12),
    sec = [];
  for (const q of r) {
    if (sec.every(k => Math.hypot(k.y.x - q.y.x, k.y.y - q.y.y) > 1.6)) sec.push(q);
    if (sec.length === 3) break;
  }
  return sec;
}
let cizili = false; // haritada yol çizgisi var
export function dokular() {
  if (!st.son && cizili) {
    const e = ortak.G.ken.image.data;
    for (let n = 0; n < ortak.ag.E; n++) e[n * 2 + 1] = 0;
    ortak.G.ken.needsUpdate = true;
    cizili = false;
    ortak.sonYol = undefined;
  }
  if (!ortak.SO || !ortak.SO[23]) return;
  const [i, j, f] = kare(),
    a = ortak.SO[i],
    c = ortak.SO[j];
  if (!a || !c) return;
  const D = ortak.G.dug.image.data;
  for (let n = 0; n < ortak.ag.N; n++) {
    D[n] = a[n] * (1 - f) + c[n] * f;
    if (ortak.SB && ortak.SB[i] && ortak.SB[j]) D[n] = Math.max(D[n], ortak.SB[i][n] * (1 - f) + ortak.SB[j][n] * f);
  }
  ortak.G.dug.needsUpdate = true;
  const e = ortak.G.ken.image.data,
    wa = ortak.W[i],
    wc = ortak.W[j];
  for (let n = 0; n < ortak.ag.E; n++) e[n * 2] = Math.min(999, wa[n] * (1 - f) + wc[n] * f);
  const y = st.son && !st.bulus ? ortak.yollar[f < 0.5 ? i : j] : null;
  if (y !== ortak.sonYol) {
    for (let n = 0; n < ortak.ag.E; n++) e[n * 2 + 1] = 0;
    cizili = !!y;
    if (y) for (const n of y) e[n * 2 + 1] = 1;
    ortak.sonYol = y;
  }
  ortak.G.ken.needsUpdate = true;
}
