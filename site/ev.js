// “Nerede otursam?”
import { cev } from './dil.js';
import { $, az, ortak, st, WYS } from './durum.js';
import { uc } from './cizim.js';
import { kartCiz, lejant, saatKoy, oynat, kipSec } from './panel.js';
import { olcuSec, olcuRenk, semtAd, semtSec } from './semtler.js';
import { noktaYap, orgKoy, sonKoy } from './secim.js';

export function evAc(y, sakli) {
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
export function evBirak() {
  if (st.ev?.plan) {
    document.body.classList.remove('planda', 'haritada');
    $('#plan').hidden = true;
  }
  st.ev = null;
  document.body.classList.remove('evde');
  ortak.G.semtS.array.fill(0);
  ortak.G.semtS.needsUpdate = true;
  $('#arama').placeholder = cev('Semtinizi arayın');
  st.semtDilim = -1;
  olcuRenk();
}
export function evIs(y) {
  const e = st.ev,
    q = noktaYap(y);
  if (y.o === 1 || y.L) q.ad += cev(' merkezi');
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
export function evHesap() {
  const e = st.ev,
    w = (ortak.W0 ||= ortak.ag.sureler(0)),
    y = (WYS[0] ||= ortak.ag.sureler(0, ortak.d.hy)),
    I = e.is,
    tu = e.arac === 'toplu' && I.map(q => [8, 18].map(h => ortak.tp.ulas(q.x * 1000, q.y * 1000, { saat: h }))),
    git1 = (v, s) => I.map(q => ortak.ag.ulasTers(q.n, v[s])),
    don = (v, s) => I.map(q => ortak.ag.ulas(q.n, v[s]).T),
    g = git1(w, 8),
    a = don(w, 18),
    gy = git1(y, 8),
    ay = don(y, 18);
  for (const s of ortak.semt) {
    s.n ??= ortak.ag.yakin(s.x * 1000, s.y * 1000);
    s.ev = I.map((_, i) => {
      if (!tu) return [g[i][s.n], a[i][s.n]];
      return tu[i].map(U => ortak.tp.var(U, s.x * 1000, s.y * 1000)[0]);
    });
    s.em = I.length ? Math.max(...s.ev.flat()) : 999;
    s.uz = Math.min(99, ...I.map(q => Math.hypot(q.x - s.x, q.y - s.y)));
    s.ey = tu ? s.em : I.length ? Math.max(s.em, ...I.map((_, i) => Math.max(gy[i][s.n], ay[i][s.n]))) : 999;
  } // ey: yavaş gün
  e.en = Math.min(...ortak.semt.map(s => s.em));
  if (I.length && e.en > e.sinir) {
    e.sinir = Math.min(75, Math.ceil(e.en / 5) * 5 + 5);
    $('#evsinir').value = e.sinir;
  }
  for (const x of $('#evarac').children) x.setAttribute('aria-pressed', x.dataset.a === e.arac);
  $('#evnot').textContent = tu
    ? cev('Yürüme, bekleme ve aktarma dahil. Sabah yolu, işten eve doğru hesaplanır. Minibüs ve dolmuş yok.')
    : cev('Arabayla, hafta içi ortalaması: 08’de gidiş, 18’de dönüş. Park ve kavşak yok.'); // boş haritayla açılmasın
  $('#arama').placeholder = [cev('İş yerinizi arayın'), cev('İkinci iş yeri ekleyin'), cev('İkinci iş yerini değiştirin')][
    I.length
  ];
  $('#evis').replaceChildren(
    ...I.map((q, i) => {
      const l = document.createElement('li'),
        x = document.createElement('button');
      l.append(document.createElement('i'), q.ad);
      x.type = 'button';
      x.textContent = '×';
      x.setAttribute('aria-label', q.ad + cev(' iş yerini kaldır'));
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
export const sigan = () => ortak.semt.filter(s => s.em <= st.ev.sinir);
export function evYaz() {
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
  ortak.semt.forEach((s, i) => {
    ortak.G.semtR.array[i] = s.em;
    ortak.G.semtS.array[i] = s === e.sec ? 1 : 0;
  });
  ortak.G.semtR.needsUpdate = ortak.G.semtS.needsUpdate = true;
  $('#evsure').textContent = cev`${e.sinir} dakika`;
  $('#evsinir').setAttribute('aria-valuetext', cev`${e.sinir} dakika`);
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
    $('#evsoz').textContent = cev(
      'İş yerinizi arayın ya da haritada dokunun. Sabah gidişi ve akşam dönüşü istediğiniz süreye sığan semtler yükselir.',
    );
  else if (s)
    $('#evsoz').replaceChildren(
      B(semtAd(s)),
      s.em > 1e8
        ? cev(': toplu taşımayla uygun yol yok.')
        : ': ' +
            s.ev
              .map(
                (v, i) =>
                  cev`${cift ? I[i].ad + ' ' : ''}${tu ? '' : cev`sabah ${Math.round(v[0])}, akşam `}${Math.round(v[1])} dk`,
              )
              .join('; ') +
            `.${tu ? '' : cev` Kötü günde ${Math.round(s.ey)} dk.`}${fazla > 0 ? cev` Sınırınızı ${fazla} dk aşıyor.` : ''}`,
    );
  else if (!r.length) $('#evsoz').textContent = cev('Bu süreye sığan semt yok. Süreyi uzatın.');
  else if (tu) $('#evsoz').replaceChildren(B(cev`${r.length} semt`), cev(' sığıyor. İlçe ilçe en yakınları:'));
  else
    $('#evsoz').replaceChildren(
      B(cev`${r.length} semt`),
      cev(' sığıyor; kötü günde de sığan '),
      B(`${yv}`),
      cev('. İlçe ilçe en yakınları:'),
    );
  $('#evyol').hidden = !s;
  $('#evliste').hidden = !!s || !L.length;
  $('#evliste').replaceChildren(
    ...L.map(q => {
      const l = document.createElement('li'),
        x = document.createElement('button'),
        n = document.createElement('span');
      x.type = 'button';
      n.textContent = semtAd(q);
      x.append(n, B(q.ev.map(dk).join(cev(' ve ')) + cev(' dk')));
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
    q.e.classList.remove('oneri', 'kisa');
    q.kisa = false;
    q.en = 0;
    q.kh = 0.35;
    if (k) {
      q.x = k.x;
      q.y = k.y;
    }
  });
  evYazi();
}
export function evSec(s) {
  st.ev.sec = s;
  evYaz();
}
export function evYol() {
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
export function evYazi() {
  if (st.ev.plan) return;
  const e = st.ev,
    bos = !e.is.length,
    x = document.createElement('b');
  $('#gunadi').textContent = cev('İşe tek yön en çok');
  $('#saat').textContent = cev`${e.sinir} dk`;
  x.textContent = cev`${sigan().length} semt`;
  $('#cumle').replaceChildren(
    ...(bos ? [cev('İş yeriniz nerede?')] : [cev`${ortak.semt.length} semtin içinde `, x, cev(' sığıyor.')]),
  );
  $('#altcumle').textContent = '';
}
// sığan semtler yükselir: en yakın semt hep aynı boyda, sınırdakiler en kısa
const evBoy = s =>
  st.ev.plan
    ? s.boy || 0
    : s.em > st.ev.sinir
      ? s === st.ev.sec
        ? 0.12
        : 0
      : st.ev.is.length
        ? 0.12 + (0.95 * (st.ev.sinir - s.em)) / Math.max(5, st.ev.sinir - st.ev.en)
        : 0;
export function evCiz(dt) {
  const D = ortak.G.semtK.array,
    k = az ? 1 : Math.min(1, dt * 5);
  ortak.semt.forEach((s, i) => {
    D[i] += (evBoy(s) - D[i]) * k;
  });
  ortak.G.semtK.needsUpdate = true;
  for (const q of st.semE) q.kh = (q.ev ? evBoy(q.ev) || 0.05 : st.ev.is.length > 1 ? 0 : 0.95) * 4.2 + 0.3;
}
