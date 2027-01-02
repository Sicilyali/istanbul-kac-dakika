// Işık, kalite ayarı ve kare döngüsü
import { cev } from './dil.js';
import * as THREE from 'three';
import { KDK } from './sahne.js';
import { $, telefon, az, km, GUN, KAR, ortak, st, etiketler } from './durum.js';
import { tekGun, ara } from './zaman.js';
import { dokular } from './sureler.js';
import { ucusAdim } from './ucus.js';
import { egriCiz, kartCiz, saatKoy, oynat } from './panel.js';
import { evCiz } from './ev.js';
import { tur } from './hikaye.js';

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
    U = ortak.G.U;
  U.uGunes.value.set(x, y, -kz);
  const s = (a, c, t) => {
      t = Math.min(1, Math.max(0, (t - a) / (c - a)));
      return t * t * (3 - 2 * t);
    },
    gu = s(-0.05, 0.28, y),
    al = s(-0.26, 0.02, y) * (1 - s(0.08, 0.36, y)),
    k = ortak.karHedef ? 0.45 : 1;
  U.uGunRenk.value.set(
    (0.0 + 1.75 * gu + 1.7 * al * s(-0.03, 0.06, y)) * k,
    (1.55 * gu + 0.62 * al * s(-0.03, 0.06, y)) * k,
    (1.25 * gu + 0.2 * al * s(-0.03, 0.06, y)) * k,
  );
  U.uGok.value.set(0.05 + 0.2 * gu + 0.1 * al, 0.075 + 0.27 * gu + 0.085 * al, 0.14 + 0.36 * gu + 0.15 * al);
  U.uGece.value = 1 - s(-0.12, 0.1, y);
  document.body.classList.toggle('gunduz', y > 0.06 && U.uMorf.value < 0.5);
  const u = [0.008 + 0.1 * gu + 0.085 * al, 0.014 + 0.17 * gu + 0.035 * al, 0.024 + 0.22 * gu + 0.035 * al];
  if (ortak.karHedef) for (let i = 0; i < 3; i++) u[i] = u[i] * 0.7 + 0.05 * (1 + gu * 4);
  U.uUfuk.value.set(...u);
  const t = c => {
    c *= 1.05;
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    return Math.pow(c, 1 / 2.2);
  };
  ortak.G.R.setClearColor(
    new THREE.Color(...u.map((c, i) => t(c * (1 - U.uMorf.value) + [0.006, 0.011, 0.017][i] * U.uMorf.value))),
  );
  ortak.G.am.color.setScalar(0.75 - 0.3 * U.uGece.value);
  ortak.G.hm.color.setScalar(0.8 - 0.25 * U.uGece.value);
}
let once = 0,
  basKare = 0,
  yav = 0,
  olc = 0,
  oranP = 0;
const ayar = new URLSearchParams(location.search).get('kalite'), // testler için: sabit ya da en düşük çizim
  sabit = ayar === 'sabit' || ayar === 'dusuk';
let cizildi = 0; // ekran kartı olmayan test makinesinde kareler sırada birikmesin
// yavaş ekran kartında çözünürlüğü kademeli düşür
function kalite(dt) {
  if (sabit || document.hidden || document.body.classList.contains('acilis')) return;
  yav += dt;
  if (++olc < 45) return;
  const o = yav / olc;
  yav = olc = 0;
  const p = ortak.G.R.getPixelRatio();
  if (o > 0.034 && p > 0.7) {
    oranP = Math.max(0.7, p * 0.8);
    ortak.G.R.setPixelRatio(oranP);
    cizildi = -1e9; // tuval silindi: bu kare mutlaka çizilir, harita kararmasın
  }
}
// Pil: kimse dokunmuyor ve görüntüde yalnız araçlar akıyorsa saniyede en çok 30, bir dakika sonra 15 kare çizilir.
// Hareket azaltma açıksa akış da yoktur, saniyede 4 kare yeter. Dokununca ya da bir şey değişince tam hıza dönülür.
let sonDok = 0,
  sonHar = 0,
  iz = '',
  cizdi = false;
for (const o of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchmove', 'input', 'resize'])
  addEventListener(o, () => (sonDok = performance.now()), { passive: true, capture: true });
document.addEventListener('visibilitychange', () => (sonDok = performance.now()));
function kareArasi(z) {
  if (ortak.canlan) {
    // etiketler değişti: hemen yeniden yerleşsin
    ortak.canlan = false;
    sonHar = z;
    sayac = 0;
  }
  const { C, U, kar } = ortak.G,
    yeni = [...C.matrixWorld.elements, C.view?.offsetX, C.view?.offsetY, C.fov]
      .concat([U.uSaat, U.uMorf, U.uErisim, U.uKar, U.uSemt, U.uEv, U.uGecis].map(u => u.value))
      .map(v => Math.round((v || 0) * 2000))
      .join();
  if (yeni !== iz || ortak.ucus || ortak.ucak || kar.visible) sonHar = z;
  iz = yeni;
  const sakin = z - Math.max(sonHar, sonDok);
  return sakin < 400 ? 0 : az ? 250 : sakin < 6e4 ? 1000 / 30 : 1000 / 15;
}
export function dongu(z) {
  requestAnimationFrame(dongu);
  const dt = Math.min(0.1, (z - once) / 1000 || 0);
  once = z;
  if (cizdi) kalite(dt); // çizilmeyen karenin süresi ekran kartını olduğundan hızlı gösterir
  const U = ortak.G.U;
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
  yak(U.uMorf, ortak.morfHedef, az ? 99 : 2.1);
  yak(U.uErisim, ortak.erHedef, az ? 99 : 4);
  yak(U.uKar, ortak.karHedef, 2);
  yak(U.uSemt, ortak.semtHedef, az ? 99 : 2.2);
  yak(U.uEv, st.ev ? 1 : 0, az ? 99 : 5);
  if (st.ev) evCiz(dt);
  ortak.G.sutun.visible = U.uSemt.value > 0.002;
  U.uGecis.value = Math.min(1, U.uGecis.value + dt * 2);
  if (ortak.kirli) {
    sonHar = z;
    dokular();
    ortak.kirli = false;
  }
  if (ortak.ucus) {
    ortak.ucus.t = Math.min(1, ortak.ucus.t + dt / ortak.ucus.s);
    const e = ortak.ucus.t < 0.5 ? 4 * ortak.ucus.t ** 3 : 1 - (-2 * ortak.ucus.t + 2) ** 3 / 2;
    ortak.G.C.position.lerpVectors(ortak.ucus.a, ortak.ucus.b, e);
    ortak.K.target.lerpVectors(ortak.ucus.c, ortak.ucus.d, e);
    if (ortak.ucus.t === 1) ortak.ucus = null;
  }
  if (ortak.ucak) ucusAdim(dt);
  if (ortak.kazaN) {
    ortak.kazaN.visible = !!st.kaza && st.kip === 'trafik' && tur < 0;
    ortak.kazaN.material.uniforms.uP.value = ortak.G.R.getPixelRatio();
  }
  ortak.G.toplu.visible = !!ortak.topY && st.kip === 'erisim' && !ortak.ucak && tur < 0 && U.uMorf.value < 0.02;
  ortak.K.update();
  const T = ortak.K.target;
  T.x = Math.max(ortak.G.bb[0], Math.min(ortak.G.bb[2], T.x));
  T.z = Math.max(-ortak.G.bb[3], Math.min(-ortak.G.bb[1], T.z));
  const uz = ortak.G.C.position.distanceTo(T);
  U.uUzak.value = 34 + uz * 1.35;
  ortak.G.C.near = Math.max(0.05, uz * 0.02);
  ortak.G.C.far = 120 + uz * 2;
  kaydir(dt);
  gunes();
  const bina = U.uMorf.value < 0.97;
  ortak.G.duvar.visible = ortak.G.cati.visible = bina;
  ortak.G.ayak.visible = U.uMorf.value < 0.02;
  ortak.G.zemin.visible = U.uMorf.value < 0.995;
  ortak.G.kiyi.visible = ortak.G.halka.visible = U.uMorf.value > 0.02;
  if (ortak.G.halka.visible && st.org) {
    ortak.G.halka.position.set(st.org.x, 0.01, -st.org.y);
    for (const l of ortak.G.halka.children) l.material.opacity = U.uMorf.value * 0.55;
  }
  const kr = st.gun === 'kar' ? ara(KAR) : 0;
  ortak.G.kar.visible = kr > 0.01 && !az;
  ortak.G.karM.uniforms.uY.value = Math.min(1, 0.25 + kr * 1.3);
  ortak.G.karM.uniforms.uB.value = Math.max(3, uz * 1.1);
  ortak.G.karM.uniforms.uH.value.copy(ortak.G.C.position).lerp(T, 0.5);
  // −4 ms: ekranın kare anları aralığa tam denk gelmez
  cizdi = z - cizildi >= (ayar === 'dusuk' ? 2500 : kareArasi(z) - 4);
  if (!cizdi && ayar !== 'dusuk') return;
  if (cizdi) {
    cizildi = z;
    ortak.G.R.render(ortak.G.S, ortak.G.C);
  }
  etiketYerles();
  basKare++;
  window.__kare = basKare;
}
export function boyut() {
  const w = innerWidth,
    h = innerHeight;
  ortak.G.R.setPixelRatio(ayar === 'dusuk' ? 0.2 : oranP || Math.min(devicePixelRatio, telefon ? 1.6 : 2));
  ortak.G.R.setSize(w, h, false);
  cizildi = -1e9;
  ortak.G.C.aspect = w / h;
  ortak.G.C.fov = w < h ? 52 : 38;
  ortak.G.C.updateProjectionMatrix();
  ortak.G.U.uPx.value = (Math.tan((ortak.G.C.fov * Math.PI) / 360) / h) * 2 * 0.62;
  kartCiz();
  egriCiz();
}
// haritanın ortasını panellerin açık bıraktığı alana kaydır
export let kx = 0,
  ky = 0,
  ustAlt = 0;
// yan çevrilmiş telefon: paneller altta değil soldadır (stil.css’in son bölümüyle aynı koşul)
const yatik = () => innerHeight <= 500 && innerWidth >= 560 && innerWidth > innerHeight;
let olcSay = 0,
  olcY = 0,
  olcNe = '';
function kaydir(dt) {
  const w = innerWidth,
    h = innerHeight,
    tu = document.body.classList.contains('turda'),
    ac = document.body.classList.contains('acilis');
  let x = 0,
    y = 0;
  if (!ac) {
    if (yatik()) x = -w * (st.ev?.plan ? (w > 760 ? 0.24 : 0) : 0.2);
    else if (w > 760 && st.ev?.plan) x = -220;
    else if (w > 760) x = -Math.min(w * 0.13, 190);
    else {
      // panellerin yeri altı karede bir ölçülür (etiketlerle aynı sıklık); görünüm değişince hemen
      const ne = [w, h, tu, st.kip, !!st.ev, !!st.ev?.plan, !!ortak.ucak, $('#kart').hidden].join();
      if (olcSay++ % 6 === 0 || ne !== olcNe) {
        olcNe = ne;
        const u = $('#ust').getBoundingClientRect().bottom,
          k = tu ? $('#tur') : st.ev?.plan ? $('#plan') : st.ev ? $('#evkart') : st.kip === 'semt' ? $('#semtkart') : $('#kart'),
          a0 = u + 8,
          a = k.hidden || (ortak.ucak && !tu) ? h - 140 : k.getBoundingClientRect().top;
        olcY = h / 2 - (u + a) / 2;
        if (a0 !== ustAlt) document.body.style.setProperty('--ustalt', (ustAlt = a0) + 'px');
      }
      y = olcY;
    }
  }
  const e = az ? 1 : Math.min(1, dt * 3);
  kx += (x - kx) * e;
  ky += (y - ky) * e;
  ortak.G.C.setViewOffset(w, h, kx, ky, w, h);
}
const BAKIS = { ana: [1.5, 1.5, 30, 0.92, 0.28], bogaz: [2.2, 3, 13, 1.12, -0.45], bukuk: null, genis: [2, 1, 58, 0.62, 0] };
export function uc(x, y, uz, egim, yon, s = 2.2) {
  const k = innerWidth < innerHeight ? 1.25 : 1,
    c = new THREE.Vector3(x, 0, -y),
    p = new THREE.Vector3(
      x + Math.sin(yon) * Math.sin(egim) * uz * k,
      Math.cos(egim) * uz * k,
      -y + Math.cos(yon) * Math.sin(egim) * uz * k,
    );
  if (!s || az) {
    ortak.G.C.position.copy(p);
    ortak.K.target.copy(c);
    ortak.ucus = null;
  } else ortak.ucus = { a: ortak.G.C.position.clone(), b: p, c: ortak.K.target.clone(), d: c, t: 0, s };
}
export const bakis = (a, s) => uc(...BAKIS[a], s);
export const buk = s => uc(st.org.x, st.org.y - 2, 88, 0.3, 0, s);
export function etiketKur() {
  const k = $('#etiketler'),
    ekle = (ad, x, y, o, s) => {
      const e = document.createElement('span');
      e.textContent = ad;
      if (s) e.className = s;
      k.append(e);
      etiketler.push({ e, ad, x, y, o, n: ortak.ag.yakin(x * 1000, y * 1000), en: 0 });
      return etiketler.at(-1);
    };
  for (const y of ortak.yerler) if (y.o === 1) ekle(y.ad, y.x, y.y, 1);
  for (const [a, lo, la] of [
    ['15 Temmuz Şehitler Köprüsü', 29.034, 41.0455],
    [cev('Fatih Sultan Mehmet Köprüsü'), 29.0612, 41.0912],
    [cev('Yavuz Sultan Selim Köprüsü'), 29.1115, 41.203],
  ]) {
    const q = ekle(a, ...km(lo, la), 0);
    q.gc = a[0] === '1' ? 0 : a[0] === 'F' ? 1 : 3;
  }
  for (const t of [15, 30, 45, 60]) ekle(t + cev(' dakika'), 0, 0, 3, 'halka').dk = t;
  st.orgE = ekle('', 0, 0, 9, 'nokta');
  st.sonE = ekle('', 0, 0, 8, 'nokta varis');
  st.semE = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const q = ekle('', 0, 0, i ? 7 - i * 0.1 : 8.6, i ? 'sut' : 'sut secili');
    q.ad = '';
    q.s = 1;
    return q;
  });
  st.bulE = ekle('', 0, 0, 8.5, 'nokta bulus');
}
export const yukAl = (x, y) => {
  const u = ((x - ortak.G.bb[0]) / (ortak.G.bb[2] - ortak.G.bb[0])) * (ortak.yw - 1),
    v = ((ortak.G.bb[3] - y) / (ortak.G.bb[3] - ortak.G.bb[1])) * (ortak.yh - 1);
  return u < 0 || v < 0 || u >= ortak.yw || v >= ortak.yh ? 0 : ortak.yuk[Math.round(v) * ortak.yw + Math.round(u)];
};
const dugT = n => ortak.G.dug.image.data[n],
  yerT = K => K.reduce((m, [n, t]) => Math.min(m, dugT(n) + t), 1e9);
// kapi: yerin yola bağlandığı kavşaklar (varsa süre karttakiyle aynı hesaplanır)
export function bukNokta(x, y, n, kapi) {
  const m = ortak.G.U.uMorf.value;
  if (!m || !st.org) return [x, y];
  const a = x - st.org.x,
    c = y - st.org.y,
    l = Math.hypot(a, c) || 1,
    t = (kapi ? yerT(kapi) : dugT(n)) * KDK;
  return [x + (st.org.x + (a / l) * t - x) * m, y + (st.org.y + (c / l) * t - y) * m];
}
const V3 = new THREE.Vector3();
let sayac = 0;
function etiketYerles() {
  const w = innerWidth,
    h = innerHeight,
    m = ortak.G.U.uMorf.value,
    uz = ortak.G.C.position.distanceTo(ortak.K.target),
    kutu = [],
    hesapla = sayac++ % 6 === 0,
    ya = hesapla && yatik(),
    hz = hesapla && st.kip === 'trafik' ? $('#hizli').getBoundingClientRect() : null,
    sol = hz && hz.height ? hz.bottom + 6 : 0,
    panel = hesapla && w <= 760 && st.ev?.plan ? $('#plan').getBoundingClientRect().top : 0, // yeni panelde üst çubuk yok, harita panelin üstünde kalır
    planda = !!st.ev?.plan, // karar sorularında sağdaki menü ve görünüm düğmeleri yok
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
      if (gor) [x, y] = bukNokta(q.x, q.y, q.n, q.o === 8 && st.son.kapi);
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
    V3.set(x, (q.s ? q.kh * ortak.G.U.uSemt.value : 0) + (q.o === 0 ? 0.1 : yukAl(q.x, q.y)) * (1 - m) + 0.03, -y).project(
      ortak.G.C,
    );
    const sx = ((V3.x + 1) / 2) * w,
      sy = ((1 - V3.y) / 2) * h;
    if (!q.en) q.en = q.e.offsetWidth || 60;
    const X = Math.round((sx - q.en / 2) * 2) / 2,
      Y = Math.round((sy - (q.o >= 8 ? 32 : 8)) * 2) / 2;
    q.e.style.transform = `translate(${q.e.classList.contains('kisa') ? Math.round(sx - 11) : X}px,${Y}px)`;
    if (hesapla) {
      let r = [X - 8, Y - 6, X + q.en + 8, Y + (q.o >= 8 ? 46 : 22)];
      const bos = (r, X, en) =>
        !(q.o < 8 && (w > 760 || ya) && !planda && X + en > w - 290 && Y < 120) &&
        !(ya && !planda && X + en > w - 366 && Y > h - 190) &&
        V3.z < 1 &&
        X > 4 &&
        X + en < w - (w > 760 && !planda && !ya ? 128 : 4) &&
        Y > 0 &&
        Y < (panel ? panel - 30 : h - 130) &&
        !(q.o < 8 && X < 370 && Y < Math.max(320, sol) && (w > 760 || ya)) &&
        !(q.o < 8 && w <= 760 && !ya && !panel && Y < Math.max(q.s ? 262 : 250, st.kip === 'trafik' ? araAlt : 0)) &&
        !kutu.some(k => r[0] < k[2] && r[2] > k[0] && r[1] < k[3] && r[3] > k[1]);
      gor = bos(r, X, q.en);
      if (q.kisa) {
        // ad başka bir etikete çarpıyor: yalnız sıra numarası
        const k = [sx - 13, Y - 4, sx + 13, Y + 22];
        const kisa = !gor && bos(k, sx - 11, 22);
        if (kisa) [gor, r] = [true, k];
        q.e.classList.toggle('kisa', kisa);
      }
      if (gor) kutu.push(r);
      q.e.style.opacity = gor ? (q.o === 1 || q.o === 0 ? 0.85 : 1) : 0;
    }
  }
}
export function yakinlas(k) {
  const p = ortak.G.C.position.clone().sub(ortak.K.target).multiplyScalar(k);
  const u = Math.max(1.5, Math.min(85, p.length()));
  p.setLength(u);
  ortak.ucus = {
    a: ortak.G.C.position.clone(),
    b: ortak.K.target.clone().add(p),
    c: ortak.K.target.clone(),
    d: ortak.K.target.clone(),
    t: 0,
    s: 0.45,
  };
}
export function girisKapat() {
  if ($('#giris').hidden) return;
  $('#giris').classList.add('git');
  document.body.classList.remove('acilis');
  setTimeout(() => $('#giris').classList.contains('git') && ($('#giris').hidden = true), 900);
  boyut();
  oynat(!az);
}
