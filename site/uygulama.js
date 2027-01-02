// Yükleme ve başlatma
import { cev } from './dil.js';
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { coz, Ag } from './hesap.js';
import { sahneKur, BUYUT } from './sahne.js';
import { Toplu } from './toplu.js';
import { kartResmi } from './resim.js';
import { $, tl, nufusYaz, telefon, az, km, YER, HALK, GUN, ortak, st, nefes } from './durum.js';
import { SEHIR } from './sehir.js';
import { guncelKur } from './zaman.js';
import { kapaliKoy, yavasla } from './sureler.js';
import { dongu, boyut, uc, bakis, etiketKur } from './cizim.js';
import { ucusBasla } from './ucus.js';
import { yazilar, saatKoy, oynat, gunSec, kipSec } from './panel.js';
import { olcuSec, semtAra, semtSec } from './semtler.js';
import { evAc, evIs, sigan, evSec } from './ev.js';
import { kazaKoy, orgKoy, sonKoy } from './secim.js';
import { arayuz } from './arayuz.js';
import { baglantiAc, baglantiYaz } from './paylas.js';
import { taksim } from './hikaye.js';

class InmediHata extends Error {}
// bağlantı bir an koparsa ya da 20 sn hiç veri gelmezse iki kez daha dener; yarım inen sayılmaz
async function indir(u, ilerle, hak = 2) {
  for (let k = 0; ; k++) {
    let n = 0;
    try {
      return await indirBir(u, b => {
        n += b;
        ilerle(b);
      });
    } catch (e) {
      ilerle(-n);
      if (k === hak || e.kalici) throw new InmediHata(u + ' inmedi: ' + e.message);
      await new Promise(r => setTimeout(r, 800 * (k + 1)));
    }
  }
}
async function indirBir(u, ilerle) {
  const dur = new AbortController();
  let bek;
  const kur = () => {
    clearTimeout(bek);
    bek = setTimeout(() => dur.abort(), 20000);
  };
  kur();
  try {
    const r = await fetch(u, { signal: dur.signal });
    if (!r.ok) throw Object.assign(Error(String(r.status)), { kalici: r.status >= 400 && r.status < 500 && r.status !== 429 });
    if (/text\/html/.test(r.headers.get('content-type'))) throw Error('veri yerine sayfa geldi'); // ör. otel ağının giriş sayfası
    const o = r.body.getReader(),
      p = [];
    for (;;) {
      const { done, value } = await o.read();
      if (done) break;
      kur();
      p.push(value);
      ilerle(value.length);
    }
    return new Uint8Array(await new Blob(p).arrayBuffer());
  } finally {
    clearTimeout(bek);
  }
}
// yol-paket.json: gzip’lenmiş ikili veri, base64 metin olarak
async function ac_gz(a) {
  const m = atob(JSON.parse(new TextDecoder().decode(a)).gzip),
    c = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) c[i] = m.charCodeAt(i);
  return new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function resim(a) {
  const i = await createImageBitmap(new Blob([a], { type: 'image/webp' }), {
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
async function basla() {
  let n = 0;
  const il = k => {
    n += k;
    $('#dolu').style.width = Math.min(96, n / (telefon ? 57600 : 72500)) + '%';
  };
  // uzak binalar yalnız büyük ekranda ve isteğe bağlı: bir kez istenir, inmezse harita onlarsız açılır
  const uzak = telefon ? null : indir(SEHIR.dosyalar.bina, il, 0).catch(() => null);
  const [v, j, z, y, sm, om, hm, gm, om2, km2, nm, ym] = await Promise.all(
    [
      SEHIR.dosyalar.yol,
      SEHIR.dosyalar.bilgi,
      SEHIR.dosyalar.zemin,
      SEHIR.dosyalar.yukselti,
      SEHIR.dosyalar.semt,
      SEHIR.dosyalar.olcu,
      SEHIR.dosyalar.hat,
      SEHIR.dosyalar.guncel,
      SEHIR.dosyalar.otobus,
      SEHIR.dosyalar.kaza,
      SEHIR.dosyalar.nufus,
      SEHIR.dosyalar.yerler,
    ].map(u => indir(u, il)),
  );
  const bm = await Promise.race([uzak, new Promise(r => setTimeout(r, 6000, null))]);
  ortak.b = JSON.parse(new TextDecoder().decode(j));
  ortak.d = coz(await ac_gz(v), ortak.b);
  if (bm) {
    const B = coz(await ac_gz(bm), { p: ortak.b.pb });
    for (const k in B) {
      const c = new ortak.d[k].constructor(ortak.d[k].length + B[k].length);
      c.set(ortak.d[k]);
      c.set(B[k], ortak.d[k].length);
      ortak.d[k] = c;
    }
  }
  ortak.gun = JSON.parse(new TextDecoder().decode(gm));
  {
    const n = ortak.b.NX * ortak.b.NY * 24,
      E = a => {
        const c = new Uint8Array(a.length + n);
        c.set(a);
        return c;
      };
    ortak.d.hiz = E(ortak.d.hiz);
    ortak.d.arac = E(ortak.d.arac);
    ortak.b.gun.push('guncel');
    GUN.guncel[2] = ortak.gun.bit.slice(0, 10).split('-').map(Number);
    guncelKur('ay');
  }
  await nefes();
  ortak.ag = new Ag(ortak.d, ortak.b, SEHIR);
  await nefes();
  ortak.semt = JSON.parse(new TextDecoder().decode(sm)).map(([ad, il, x, y, ...t]) => ({
    ad,
    il,
    x: x / 1000,
    y: y / 1000,
    t,
    k: t.map(v => Math.max(0, v / t[4] - 1)),
  }));
  {
    const J = a => JSON.parse(new TextDecoder().decode(a));
    ortak.ol = J(om);
    ortak.ol.kap = new Uint8Array(await ac_gz(new TextEncoder().encode(JSON.stringify({ gzip: ortak.ol.kapali }))));
    ortak.ol.yil.forEach(([v, b], i) => {
      ortak.semt[i].yv = v;
      ortak.semt[i].yb = b;
      ortak.semt[i].yl = new Array(24).fill(b ? Math.abs(v) : 0);
    });
    const [H, O] = [J(hm), J(om2)];
    ortak.tp = new Toplu(H, O, yavasla, SEHIR);
    ortak.tpTers = () => (ortak.tpT ||= new Toplu(H, O, yavasla, { ...SEHIR, ters: true })); // yalnız gerekirse
    ortak.kz = J(km2);
    ortak.ag.nufusKur(J(nm));
  }
  const zi = await resim(z),
    yi = await resim(y);
  ortak.yw = yi.width;
  ortak.yh = yi.height;
  const hf = new Uint16Array(ortak.yw * ortak.yh);
  ortak.yuk = new Float32Array(ortak.yw * ortak.yh);
  for (let i = 0; i < ortak.yuk.length; i++) {
    ortak.yuk[i] = ((yi.data[i * 4] * 256 + yi.data[i * 4 + 1]) / 64000) * BUYUT;
    hf[i] = THREE.DataUtils.toHalfFloat(ortak.yuk[i]);
  }
  await nefes();
  ortak.G = sahneKur(
    $('#sahne'),
    ortak.d,
    ortak.b,
    ortak.ag,
    { yuk: hf, yw: ortak.yw, yh: ortak.yh, semt: ortak.semt, zem: zi.data, zw: zi.width, zh: zi.height },
    telefon,
  );
  ortak.K = new MapControls(ortak.G.C, ortak.G.R.domElement);
  ortak.K.enableDamping = true;
  ortak.K.dampingFactor = 0.09;
  ortak.K.minDistance = 1.2;
  ortak.K.maxDistance = 85;
  ortak.K.maxPolarAngle = 1.32;
  ortak.K.zoomToCursor = true;
  ortak.K.addEventListener('start', () => {
    ortak.ucus = null;
  });
  ortak.bilinen = JSON.parse(new TextDecoder().decode(ym)).map(([ad, tur, x, y, il, takma]) => ({
    takma,
    ad,
    tur,
    il,
    x: x / 1000,
    y: y / 1000,
    o: 1.4,
    cift: [...YER, ...HALK].find(([a, lo, la, not]) => {
      const [u, v] = km(lo, la),
        m = Math.hypot(u - x / 1000, v - y / 1000);
      if (/^(meydan|iskele)/.test(not) && (ad === a + ' Meydanı' || ad === a + ' İskelesi')) return m < 0.3;
      return (a === ad || (/İskele$/.test(a) && a + 'si' === ad)) && m < 0.7;
    }),
  }));
  ortak.yerler = [
    ...YER.map(([a, lo, la, not]) => {
      const [x, y] = km(lo, la);
      return { ad: cev(a), tr: a, il: '', not: not && cev(not), x, y, o: 2 };
    }),
    ...HALK.map(([a, lo, la, il]) => {
      const [x, y] = km(lo, la);
      return { ad: a, il, x, y, o: 1.5 };
    }),
    // bilinen yerler (yerler.json); aynı yer yukarıda varsa aramada iki kez çıkmaz
    ...ortak.bilinen.filter(q => !q.cift),
    ...ortak.b.yer.map(([a, il, x, y, o]) => ({ ad: a, il, x: x / 1000, y: y / 1000, o })),
  ];
  for (const y of ortak.yerler) if (y.o === 1 && SEHIR.ilceMerkez[y.ad]) [y.x, y.y] = km(...SEHIR.ilceMerkez[y.ad]);
  for (const q of ortak.bilinen)
    if (q.cift) {
      const y = ortak.yerler.find(y => (y.tr || y.ad) === q.cift[0]);
      y.takma = [y.takma, q.ad !== y.ad && q.ad, q.takma].filter(Boolean).join(', ');
    }
  for (const y of ortak.yerler) {
    y.n = ortak.ag.yakin(y.x * 1000, y.y * 1000);
    const c = ortak.ag.dugum(y.n);
    y.uzak = Math.hypot(c[0] / 1000 - y.x, c[1] / 1000 - y.y) > 1.5;
  }
  {
    // aynı ad iki kez çıkmasın: 300 m’den yakınsa tek yer sayılır, uzaksa hangisi olduğu yazılır
    const ayni = y => ortak.yerler.filter(q => q !== y && (q.tr || q.ad) === y.ad && Math.hypot(q.x - y.x, q.y - y.y) < 2.5),
      fazla = new Set();
    for (const y of ortak.yerler) {
      if (y.o === 1) y.not = cev('ilçe merkezi');
      if (y.o) continue;
      const L = ayni(y),
        k = L.find(q => q.o !== 1 && Math.hypot(q.x - y.x, q.y - y.y) < 0.3); // ilçe kaydı Semtler’de bütün ilçeyi açar, mahalleyle birleşmez
      if (k) {
        fazla.add(y);
        k.il ||= y.il;
      } else if (L.some(q => q.o)) y.not = cev`${y.il}, mahalle`;
    }
    ortak.yerler = ortak.yerler.filter(y => !fazla.has(y));
  }
  etiketKur();
  ortak.yerler = ortak.yerler.filter(y => !y.uzak);
  ortak.W = ortak.ag.sureler(0);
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
      cev`Taksim’den yarım saatte, sabaha karşı dörtte ${nufusYaz(a)} kişinin oturduğu yere varılır. Akşam altıda bu haritaya göre ${nufusYaz(c)}.`;
  }
  st.oynuyor = !az;
  baglantiAc();
  document.body.dataset.hazir = 1;
}
window.__uyg = {
  kazaKoy,
  get kz() {
    return ortak.kz;
  },
  yazilar,
  get yil() {
    return ortak.yil;
  },
  get K() {
    return ortak.K;
  },
  olcuSec,
  kapaliKoy,
  kartResmi,
  baglantiYaz,
  get tp() {
    return ortak.tp;
  },
  get topY() {
    return ortak.topY;
  },
  get ol() {
    return ortak.ol;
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
    return ortak.ucak;
  },
  get gecisS() {
    return ortak.gecisS;
  },
  get yavasS() {
    return ortak.yavasS;
  },
  get bulusS() {
    return ortak.bulusS;
  },
  oynat,
  get ag() {
    return ortak.ag;
  },
  get b() {
    return ortak.b;
  },
  get d() {
    return ortak.d;
  },
  get yuk() {
    return ortak.yuk;
  },
  get G() {
    return ortak.G;
  },
  semtSec,
  semtAra,
  evAc,
  evIs,
  evSec,
  sigan,
  get semt() {
    return ortak.semt;
  },
  get alan() {
    return ortak.alan;
  },
  get kisi() {
    return ortak.kisi;
  },
  get sure() {
    return ortak.sure;
  },
  get yerler() {
    return ortak.yerler;
  },
};
basla().catch(e => {
  console.error(String((e && e.stack) || e));
  $('#yukle').hidden = true;
  $('#girissoz').textContent =
    e instanceof InmediHata
      ? cev('Harita verisi inemedi. Bağlantınızı denetleyip sayfayı yenileyin.')
      : cev('Harita açılamadı. Bu sayfa WebGL 2 destekleyen güncel bir tarayıcı istiyor; sayfayı yenilemeyi deneyin.');
});
