// Yol uçuşu
import { cev } from './dil.js';
import * as THREE from 'three';
import { BUYUT } from './sahne.js';
import { $, st, ortak } from './durum.js';
import { dilim, aralik, tekGun } from './zaman.js';
import { cikisSaat } from './sureler.js';
import { uc, yukAl } from './cizim.js';
import { yazilar, saatKoy, oynat, kipSec } from './panel.js';
import { tur } from './hikaye.js';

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
export function ucusBasla() {
  if (!st.son || ortak.sure.filter(x => x).length < 24 || ortak.yollar.some(y => !y.length)) return; // aynı kavşaktan çıkan iki yer: uçulacak yol yok
  const g = ortak.b.gun.indexOf(st.gun),
    h = dilim();
  let e = ortak.sure.indexOf(Math.min(...ortak.sure)),
    ters = false;
  if (e === h) {
    e = ortak.sure.indexOf(Math.max(...ortak.sure));
    ters = true;
  }
  oynat(false);
  saatKoy(h + 0.5);
  if (st.kip === 'buk') kipSec('erisim', true);
  const s = ortak.ag.serit(ortak.yollar[h], g, cikisSaat(h), ortak.sure[h], tekGun());
  let u = 0;
  ortak.ucak = {
    s,
    r: ortak.ag.serit(ortak.yollar[e], g, cikisSaat(e), ortak.sure[e], tekGun()),
    h,
    e,
    ters,
    t: 0,
    son: s.at(-1)[3],
    bit: false,
    yon: null,
    u,
    kip: st.kip,
  };
  document.body.classList.add('ucusta');
  ortak.erHedef = 0;
  ortak.G.U.uVar.value = 1;
  ortak.G.ben.visible = ortak.G.hayalet.visible = true;
  ortak.ucus = null;
  $('#ucusbit').hidden = false;
  $('#ucusbit').textContent = cev('Uçuşu bitir');
  $('#gunadi').textContent = `${st.org.ad} – ${st.son.ad}`;
}
const V1 = new THREE.Vector3(),
  V2 = new THREE.Vector3();
let yazT = 0;
export function ucusAdim(dt) {
  const u = ortak.ucak;
  u.t = Math.min(u.son + 2, u.t + dt * Math.max(0.8, u.son / 42));
  const yk = p => Math.max(yukAl(p[0], p[1]), p[2] * 0.001 * BUYUT) + 0.012,
    p = yerAl(u.s, u.t),
    q = yerAl(u.r, u.t),
    o = yerAl(u.s, Math.min(u.son, u.t + 1.6)),
    ge = yerAl(u.s, Math.max(0, u.t - 0.8));
  ortak.G.ben.position.set(p[0], yk(p), -p[1]);
  ortak.G.hayalet.position.set(q[0], yk(q), -q[1]);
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
  ortak.K.target.lerp(V1, u.t < 0.1 ? k * 0.6 : Math.min(1, k * 2));
  ortak.G.C.position.lerp(V2, k);
  if ((yazT += dt) < 0.12 && !p[6]) return;
  yazT = 0;
  const B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    },
    dk = Math.min(u.t, u.son),
    sf = cikisSaat(u.h) + dk / 60;
  $('#saat').textContent =
    `${String(Math.floor(sf) % 24).padStart(2, '0')}:${String(Math.floor((sf % 1) * 60)).padStart(2, '0')}`;
  if (p[6]) {
    if (!u.bit) {
      u.bit = true;
      const f = Math.round(u.son) - Math.round(u.r.at(-1)[3]);
      $('#cumle').replaceChildren(cev('Vardınız: '), B(cev`${Math.round(u.son)} dakika`));
      $('#altcumle').textContent =
        cev`Saat ${aralik(u.e)} arasında çıkan ${Math.abs(f)} dakika ${f >= 0 ? cev('daha erken') : cev('daha geç')} varır.`;
      $('#ucusbit').textContent = cev('Haritaya dön');
    }
    return;
  }
  $('#cumle').replaceChildren(B(cev`${Math.floor(dk) + 1}. dakika`), cev`, saatte ${Math.round(p[5])} km`);
  const kal = Math.ceil(u.r.at(-1)[3] - u.t),
    kb = Math.ceil(u.son - u.t);
  $('#altcumle').textContent =
    q[6] && !p[6]
      ? cev`Mavi ışık ${aralik(u.e)} arasında çıktı ve çoktan vardı.`
      : cev`Mavi ışık ${aralik(u.e)} arasında çıktı: varmasına ${kal} dakika, size ${kb} dakika.`;
}
// başlangıç ve varışı birlikte çerçevele
export function ikisi() {
  const A = st.org,
    Z = st.son || A,
    m = Math.hypot(A.x - Z.x, A.y - Z.y);
  uc((A.x + Z.x) / 2, (A.y + Z.y) / 2, Math.min(70, Math.max(16, m * (innerWidth < 760 ? 4.8 : 2))), 0.75, 0.2, 2);
}
export function ucusBitir(sessiz) {
  if (!ortak.ucak) return;
  ortak.ucak = null;
  document.body.classList.remove('ucusta');
  $('#ucusbit').hidden = true;
  ortak.G.U.uVar.value = 0;
  ortak.G.ben.visible = ortak.G.hayalet.visible = false;
  ortak.erHedef = st.kip === 'trafik' ? 0 : 1;
  if (!sessiz || tur < 0) ikisi();
  yazilar();
}
