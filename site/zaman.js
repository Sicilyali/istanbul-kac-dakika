// Günler, güncel indeks, saat dilimi
import { cev, dil } from './dil.js';
import { dogrusal } from './hesap.js';
import { GUN, ortak, st, YAVAS, WYS } from './durum.js';

export let canli = null;
export const AYLAR = [
    cev('Ocak'),
    cev('Şubat'),
    cev('Mart'),
    cev('Nisan'),
    cev('Mayıs'),
    cev('Haziran'),
    cev('Temmuz'),
    cev('Ağustos'),
    cev('Eylül'),
    cev('Ekim'),
    cev('Kasım'),
    cev('Aralık'),
  ],
  gecik = i => ortak.gun.a + ortak.gun.b * i;
// haftalık yenileme üç haftadır durmuşsa “son dört hafta” denmez
export const bayat = () => Date.now() - Date.parse(ortak.gun.bit.slice(0, 10)) > 21 * 864e5;
export const sonAd = () => (bayat() ? cev('Eski veri') : cev('Son dört hafta'));
// haftalık verinin kapsadığı günler: “30 Kasım – 28 Aralık 2026”
export const haftalar = () => {
  const [, A, G2] = ortak.gun.bit.slice(0, 10).split('-').map(Number),
    [, a1, g1] = ortak.gun.bas.split('-').map(Number);
  return `${g1} ${AYLAR[a1 - 1]} – ${G2} ${AYLAR[A - 1]} ${ortak.gun.bit.slice(0, 4)}`;
};
// tur 'ay': son dört haftanın iş günleri; 'anlik': bugünün türü, içinde bulunulan saat canlı indeksle (yoksa son dört haftanın o saatiyle)
export function guncelKur(tur, an) {
  const [t, tb] = tur === 'ay' ? [0, 'hici'] : { Fri: [1, 'cum'], Sat: [2, 'hsonu'], Sun: [2, 'hsonu'] }[an.gun] || [0, 'hici'],
    n = ortak.b.NX * ortak.b.NY,
    o = ortak.b.gun.indexOf(tb) * 24 * n,
    y = ortak.b.gun.indexOf('guncel') * 24 * n,
    H = ortak.gun.son[t].slice(),
    c = tur === 'anlik' && canli && Math.abs(Date.now() - Date.parse(canli.zaman)) < 54e5;
  if (c) H[Math.floor(an.saat)] = canli.TI;
  const kt = H.map((i, h) => Math.min(3, Math.max(0.3, (gecik(i) / gecik(ortak.gun.yil[t][h])) * ortak.gun.duzey))),
    f = (r, k) => (r >= 1 ? r : 1 / (1 + (1 / Math.max(r, 0.05) - 1) * k));
  for (let h = 0; h < 24; h++)
    for (let i = 0; i < n; i++) ortak.d.hiz[y + h * n + i] = Math.round(f(ortak.d.hiz[o + h * n + i] / 200, kt[h]) * 200);
  ortak.d.arac.set(ortak.d.arac.subarray(o, o + 24 * n), y);
  {
    const m = YAVAS.length * 24 * n,
      e = YAVAS.indexOf(tb) * 24 * n;
    if (ortak.d.hy.length === m) {
      const z = new ortak.d.hy.constructor(m + 24 * n);
      z.set(ortak.d.hy);
      ortak.d.hy = z;
    }
    for (let h = 0; h < 24; h++)
      for (let i = 0; i < n; i++) ortak.d.hy[m + h * n + i] = Math.round(f(ortak.d.hy[e + h * n + i] / 200, kt[h]) * 200);
    WYS[YAVAS.length] = null;
  }
  /* yavaş gün de aynı katsayıyla */ ortak.b.ozet.guncel = ortak.b.ozet[tb].map(([r, s], h) => [f(r, kt[h]), s]);
  st.guncel = { tur, tb, canli: c };
  ortak.b.guncelTur = tb;
  GUN.guncel[1] =
    tur === 'ay'
      ? cev`${haftalar()} iş günleri, tahmin`
      : c
        ? cev`Canlı şehir indeksi ${canli.TI}; tahmin`
        : bayat()
          ? cev`Son ölçülen dört haftanın ${[cev('iş günleri'), cev('cumaları'), cev('hafta sonları')][t]}, tahmin`
          : cev`Son dört haftanın ${[cev('iş günleri'), cev('cumaları'), cev('hafta sonları')][t]}, tahmin`;
  GUN.guncel[0] = tur === 'ay' ? sonAd() : cev('Şu an');
  ortak.G?.tazele(ortak.b.gun.indexOf('guncel'));
  ortak.tp?.unut();
}
export const canliOku = async () => {
  try {
    const r = await fetch('https://raw.githubusercontent.com/mveyseldelibas/ibb-trafik-indeks/main/canli.json', {
      signal: AbortSignal.timeout(4000),
    });
    if (r.ok) canli = await r.json();
  } catch {
    /* sayfa dışarıya kapalıysa ya da bağlantı yoksa son dört hafta kullanılır */
  }
};
export const yavasNo = () => (st.gun === 'guncel' ? YAVAS.length : YAVAS.indexOf(st.gun));
export const kare = () => {
  const [i, j, f] = dogrusal(st.saat, tekGun());
  return [i, j, f];
};
export const tekGun = () => ['kar', 'yasak', 'mart8'].includes(st.gun);
export const dilim = () => Math.floor(st.saat + 1e-6) % 24,
  ara = a => a[dilim()],
  aralik = i => [i, i + 1].map(h => String(h).padStart(2, '0') + (dil === 'en' ? ':00' : '')).join('–'); // yazılar ölçümün saat dilimini gösterir
export let arter = []; // otoyol ve ekspres yolların saat saat yavaşlaması (%)
const arterG = {}; // gün başına bir kez hesaplanır; son dört hafta ve canlı veri değişebildiği için saklanmaz
export function arterBul() {
  if (st.gun !== 'guncel' && arterG[st.gun]) {
    arter = arterG[st.gun];
    return;
  }
  const { yt, yl, yv } = ortak.d;
  // “Trafik” görünümü İBB ölçümüdür: süre ayarı burada kapalı
  const ayar = ortak.ag.ayar;
  ortak.ag.ayar = null;
  const W = ortak.ag.sureler(ortak.b.gun.indexOf(st.gun));
  ortak.ag.ayar = ayar;
  arter = W.map(w => {
    let g = 0,
      s = 0;
    for (let e = 0; e < ortak.ag.E; e++)
      if ((yt[e] & 7) < 2) {
        g += (yl[e] / yv[e]) * 0.06;
        s += w[e];
      }
    return Math.round((1 - g / s) * 100);
  });
  if (st.gun !== 'guncel') arterG[st.gun] = arter;
}
export const MESAI = [6, 7, 8, 9, 10, 11]; // yil: her gidiş saati için [sabah, akşam] yıllık fazla (saat)
