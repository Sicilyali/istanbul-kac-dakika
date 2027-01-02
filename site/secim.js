// Haritadan ve aramadan yer seçme
import { cev } from './dil.js';
import * as THREE from 'three';
import { $, tl, telefon, ortak, st, etiketler } from './durum.js';
import { yenidenHesapla } from './sureler.js';
import { ikisi } from './ucus.js';
import { uc, yukAl, bukNokta } from './cizim.js';
import { yazilar, lejant, kipSec } from './panel.js';
import { semtSec } from './semtler.js';
import { evIs, evSec } from './ev.js';
import { tur } from './hikaye.js';

// tıklanan yere ekranda en yakın sütun; üst üste gelirse öndeki
function sutunBul(cx, cy) {
  const P = new THREE.Vector3(),
    w = innerWidth,
    h = innerHeight,
    D = ortak.G.semtK.array,
    ek = (x, y, z) => {
      P.set(x, y, z).project(ortak.G.C);
      return [((P.x + 1) / 2) * w, ((1 - P.y) / 2) * h, P.z];
    };
  let en = null,
    em = 1e9;
  ortak.semt.forEach((s, i) => {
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
export function noktaYap(y) {
  return { ad: y.ad, not: y.not, x: y.x, y: y.y, n: ortak.ag.yakin(y.x * 1000, y.y * 1000), kapi: ortak.ag.kapi(y) }; // n: kimlik; süre kapi’den hesaplanır
}
export function kazaKoy(v) {
  ortak.canlan = true;
  st.kaza = v;
  if (v && !ortak.kazaN) {
    ortak.kazaN = ortak.G.kazaKur(ortak.kz.nokta, yukAl);
    for (const [ad, x, y, n] of ortak.kz.yer.slice(0, 6)) {
      const q = { e: document.createElement('span'), ad, x, y, o: 7.5, n: ortak.ag.yakin(x * 1000, y * 1000), en: 0, kaza: true },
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
export function etiketYaz(q, o) {
  ortak.canlan = true;
  q.e.textContent = o ? o.ad : '';
  q.en = 0;
  if (o) {
    q.x = o.x;
    q.y = o.y;
    q.n = o.n;
  }
}
export function orgKoy(y, sessiz) {
  st.org = noktaYap(y);
  st.cikis = null;
  ortak.G.U.uOrg.value.set(st.org.x, st.org.y);
  etiketYaz(st.orgE, st.org);
  if (st.son && st.son.n === st.org.n) sonKoy(null, true);
  yenidenHesapla();
  if (!sessiz && st.kip === 'trafik') kipSec('erisim');
  $('#arama').value = '';
  $('#arama').placeholder = cev('Nereye gideceksiniz?');
}
export function sonKoy(y, bek) {
  if (y && st.org && ortak.ag.yakin(y.x * 1000, y.y * 1000) === st.org.n) {
    $('#arama').value = '';
    $('#arama').placeholder = $('#kartipuc').textContent = cev('Başka bir yer seçin');
    return;
  }
  if (!y) st.bulus = false;
  st.son = y ? noktaYap(y) : null;
  st.cikis = null;
  ortak.sonYol = undefined;
  etiketYaz(st.sonE, st.son);
  if (!bek) {
    yenidenHesapla();
    if (y && st.kip !== 'buk' && tur < 0) ikisi();
  }
  $('#arama').value = '';
}
export function temizle() {
  st.org = st.son = null;
  ortak.sonYol = undefined;
  etiketYaz(st.orgE);
  etiketYaz(st.sonE);
  $('#arama').placeholder = cev('Nereden çıkıyorsunuz?');
  if (st.kip !== 'trafik') kipSec('trafik');
  yenidenHesapla();
}
export function adBul(x, y) {
  let en = 9,
    r = null;
  for (const q of ortak.yerler) {
    if (q.tur && q.tur !== 'semt' && Math.hypot(q.x - x, q.y - y) > 0.15) continue; // AVM, müze gibi tek bir yapı çevresine adını vermez
    const m = Math.hypot(q.x - x, q.y - y) * (q.o === 2 ? 0.8 : q.o === 1 ? 1.3 : 1);
    if (m < en) {
      en = m;
      r = q;
    }
  }
  return r && en < 2.5 ? r.ad : cev('Seçilen nokta');
}
export function tikla(e) {
  if (st.kip === 'semt') {
    const i = sutunBul(e.clientX, e.clientY);
    if (i && st.ev?.plan) st.ev.sec(i);
    else if (i) st.ev ? (st.ev.is.length ? evSec(i) : evIs(i)) : semtSec(i);
    return;
  }
  const r = new THREE.Raycaster();
  r.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), ortak.G.C);
  const o = r.ray.origin,
    v = r.ray.direction;
  if (v.y >= 0) return;
  let x, y;
  if (ortak.G.U.uMorf.value > 0.5) {
    const t = -o.y / v.y,
      X = o.x + v.x * t,
      Y = -(o.z + v.z * t);
    let en = 1e9,
      n = 0;
    for (let i = 0; i < ortak.ag.N; i++) {
      const [a, c] = ortak.ag.dugum(i),
        q = bukNokta(a / 1000, c / 1000, i),
        m = (q[0] - X) ** 2 + (q[1] - Y) ** 2;
      if (m < en) {
        en = m;
        n = i;
      }
    }
    if (en > 9) return;
    [x, y] = ortak.ag.dugum(n).map(a => a / 1000);
  } else {
    let t = 0;
    const son = -o.y / v.y;
    for (t = (o.y - 1) / -v.y; t < son; t += 0.04) if (o.y + v.y * t <= yukAl(o.x + v.x * t, -(o.z + v.z * t))) break;
    x = o.x + v.x * t;
    y = -(o.z + v.z * t);
  }
  if (x < ortak.G.bb[0] || x > ortak.G.bb[2] || y < ortak.G.bb[1] || y > ortak.G.bb[3]) return;
  const n = ortak.ag.yakin(x * 1000, y * 1000),
    c = ortak.ag.dugum(n);
  if (Math.hypot(c[0] / 1000 - x, c[1] / 1000 - y) > 2.5) return;
  const ad = adBul(x, y),
    q = { ad, x: c[0] / 1000, y: c[1] / 1000 };
  if (!st.org || st.kip === 'trafik') {
    sonKoy(null, true);
    orgKoy(q);
    if (st.kip === 'trafik') kipSec('erisim', true);
  } else sonKoy(q);
}
