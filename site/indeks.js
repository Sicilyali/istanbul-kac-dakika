// 2015’ten bugüne trafik indeksi penceresi
import { cev } from './dil.js';
import { $, ortak } from './durum.js';
import { AYLAR } from './zaman.js';

export const dosya = () => new File([ortak.resimB], 'istanbul-kac-dakika.png', { type: 'image/png' });
export const yilSon = y => {
  const L = ortak.gun.seri.filter(p => p[0] === y && p[1] > 10);
  return L.length ? L.reduce((t, p) => t + p[2], 0) / L.length : null;
}; // Kasım–Aralık
export const sonYil = () => ortak.gun.seri.filter(p => p[1] > 10).at(-1)[0],
  yilDa = y => cev`${y}’${['da', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'][y % 10]}`; // Kasım–Aralık’ı olan son yıl
function indeksCiz(sec) {
  const s = $('#indekscizim svg'),
    S = ortak.gun.seri,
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
  ns('text', { x: X(nis), y: Y(nis[2]) + 19, 'text-anchor': 'middle', class: 'ad' }, cev('Salgın'));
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
export function indeksAc() {
  const f = y => Math.round(yilSon(y)),
    Y = sonYil();
  $('#indeksbas').textContent = f(Y) > f(2015) + 2 ? cev('Trafik 2015’ten daha ağır') : cev('Trafik 2015’ten bugüne');
  $('#indekssoz').textContent =
    cev`Şehir indeksi Kasım–Aralık 2015’te ${f(2015)}, 2017’de ${f(2017)}, ${yilDa(Y)} ${f(Y)}.${yilSon(Y - 1) ? cev` Bir yıl önce, ${yilDa(Y - 1)} ${f(Y - 1)} idi.` : ''}`;
  $('#indeks').showModal();
  indeksCiz();
}
