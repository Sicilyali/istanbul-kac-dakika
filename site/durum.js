// Değişen durum, yerler ve sabitler
import { cev, dil } from './dil.js';
import { SEHIR } from './sehir.js';

export const $ = s => document.querySelector(s),
  tl = (n, k = 0) => n.toLocaleString(dil === 'en' ? 'en-GB' : 'tr-TR', { maximumFractionDigits: k, minimumFractionDigits: k });
// yuvarlak kişi sayısı: 3,4 milyon ya da 850.000
export const nufusYaz = n => (n >= 1e6 ? cev`${tl(n / 1e6, 1)} milyon` : tl(Math.round(n / 1e4) * 1e4));
export const telefon = matchMedia('(max-width:760px),(pointer:coarse)').matches,
  az = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const M = [111320 * Math.cos((SEHIR.orta[1] * Math.PI) / 180), 111070],
  km = (lo, la) => [((lo - SEHIR.orta[0]) * M[0]) / 1000, ((la - SEHIR.orta[1]) * M[1]) / 1000];
// aynı adlı yerleri ayıran açıklamayla ad: “Kozyatağı (metro çevresi)”
export const acik = y => (y.not ? `${y.ad} (${y.not})` : y.ad),
  cift = (a, b) => `${acik(a)} – ${acik(b)}`;
export const YER = SEHIR.yerler,
  HALK = SEHIR.halk,
  KAR = SEHIR.kar,
  GUN = Object.fromEntries(Object.entries(SEHIR.gunler).map(([k, [a, b, t]]) => [k, [cev(a), b && cev(b), t]])),
  GECIS = SEHIR.gecisler.map(([a, r]) => [cev(a), r]);
export const st = {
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
  gizli: false, // menüden girilen ev ve iş adres çubuğuna (tarayıcı geçmişine) yazılmaz
};
export const etiketler = [];
export const YAVAS = ['hici', 'cum', 'hsonu', 'ramazan'],
  WYS = []; // yavaş gün hızları (veri: hy)
export const nefes = () => new Promise(r => setTimeout(r));
// başka dosyalardan da değiştirilen durum
export const ortak = {
  semt: [],
  ol: null,
  tp: null,
  topY: null,
  sureA: [],
  d: undefined,
  b: undefined,
  ag: undefined,
  G: undefined,
  K: undefined,
  W: undefined,
  SO: null,
  yerler: undefined,
  yuk: undefined,
  yw: undefined,
  yh: undefined,
  alan: [],
  kisi: [],
  sure: [],
  yollar: [],
  morfHedef: 0,
  erHedef: 0,
  semtHedef: 0,
  karHedef: 0,
  ucus: null,
  kirli: true,
  yavasS: [],
  varis: 9,
  gecisS: [],
  SB: null,
  bulusS: [],
  ucak: null,
  kz: null,
  kazaN: null,
  gun: null,
  sira: 0,
  W0: null,
  yil: null,
  mesai: 8,
  sonYol: null,
  resimB: null,
};
