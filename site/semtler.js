// Semt sütunları ve ölçüler
import { cev } from './dil.js';
import { $, tl, ortak, st } from './durum.js';
import { kare, dilim, aralik } from './zaman.js';
import { kapaliAd, kapaliKoy, ekHesap } from './sureler.js';
import { uc } from './cizim.js';
import { den, yazilar, lejant, oynat } from './panel.js';
import { sade } from './arayuz.js';

export const kat = v => {
  const s = tl(1 + v, 1);
  return cev`${s} kat`;
};
export const semtSira = () => {
  const h = dilim(),
    o = OLCU[st.olcu];
  return [...ortak.semt].sort((p, q) => o.dizi(q)[h] - o.dizi(p)[h]);
};
const DK = v => (v < 1 ? cev('1 dk altı') : cev`${Math.round(v)} dk`),
  RMP = ['#33687a', '#f5d699', '#ff8f33', '#c01030'];
export const OLCU = {
  trafik: {
    ad: cev('Trafik'),
    dizi: s => s.k,
    boy: v => v,
    bas: cev('Trafik en çok hangi semti uzaklaştırıyor?'),
    soz: cev('Sütunun boyu, o semtten çıkan yola geceye göre eklenen süredir. Bir sütuna dokunun ya da semtinizi arayın.'),
    et: v => cev`+%${Math.round(v * 100)}`,
  },
  hastane: {
    ad: cev('Hastane'),
    dizi: s => s.h,
    boy: v => v / 25,
    bas: cev('En yakın kamu hastanesi kaç dakika?'),
    soz: cev('Sütun yükseldikçe hastane uzaklaşıyor. Arabayla; ambulans süresi değildir. Acil durumda 112’yi arayın.'),
    et: DK,
    lej: () => RMP.map((r, i) => [r, ['0', '10', '17', cev('25 dk')][i]]),
    yaz(c, a, B) {
      const h = dilim(),
        s = st.semt || semtSira()[0];
      c.append(
        st.semt ? cev`${s.ad}${den(s.ad)} hastaneye ` : cev`En uzak ${s.ad}: hastaneye `,
        B(cev`${Math.round(s.h[h])} dakika`),
        '.',
      );
      a.textContent = cev`Saat ${aralik(h)} arası; gece 04’te ${Math.round(s.h[4])} dakika.`;
    },
    sec(s, h, B) {
      return [
        s.L ? cev`${s.L.length} mahallenin ortalaması. ` : cev`En yakını ${hastaneAd(s, h)}. `,
        B(DK(s.h[h])),
        cev`, gece 04’te ${DK(s.h[4])}. Ambulans süresi değildir.`,
      ];
    },
  },
  kopru: {
    ad: cev('Köprü kapansa'),
    dizi: s => s.ek,
    boy: v => v / st.ekMx,
    bas: cev('Hangi geçiş kapansın?'),
    soz: cev(
      'Sütun, karşı yakaya yola eklenen süredir. Kapanan geçişin araçlarının ötekileri tıkaması hesapta yok; gerçekte kayıp çok daha büyük olur.',
    ),
    et: v => cev`+${Math.round(v)} dk`,
    lej: () => RMP.map((r, i) => [r, `+${Math.round(st.ekMx * [0, 0.4, 0.7, 1][i])}${i === 3 ? cev(' dk') : ''}`]),
    yaz(c, a, B) {
      const h = dilim(),
        s = st.semt,
        o = f => ortak.semt.reduce((t, q) => t + f(q), 0) / ortak.semt.length;
      if (!st.kapali) {
        c.append(cev('Bütün geçişler açık.'));
        a.textContent = cev('Bir geçiş seçip kapatın.');
        return;
      }
      const e = s ? s.ek[h] : o(q => q.ek[h]),
        t = s ? s.tb[h] : o(q => q.tb[h]);
      c.append(cev`${kapaliAd()} kapalı: karşıya `, B(cev`+${tl(e, 1)} dakika`), '.');
      a.textContent = cev`${s ? s.ad + den(s.ad) : cev('Ortalama')} ${Math.round(t)} yerine ${Math.round(t + e)} dakika, saat ${aralik(h)} arası.`;
    },
    sec(s, h, B) {
      return [
        s.L ? cev`${s.L.length} mahallenin ortalaması. ` : '',
        cev('Karşı yakaya yol '),
        B(DK(s.tb[h] + s.ek[h])),
        cev`, geçişler açıkken ${DK(s.tb[h])}. Öteki geçişlerin tıkanması hesapta yok.`,
      ];
    },
  },
  yil: {
    ad: '2020–24',
    dizi: s => s.yl,
    boy: v => Math.min(1.3, v / 15),
    bas: cev('Çeperde yoğun saat ağırlaştı'),
    et: v => cev`%${Math.round(v)}`,
    lej: () => [
      ['#1f9edb', cev('rahatladı')],
      ['#3d4a52', cev('belirsiz')],
      ['#c01030', cev('sıkıştı')],
    ],
    get soz() {
      const o = (a, z) => {
          const L = ortak.semt.filter(
            s => s.yv !== null && Math.hypot(s.x + 2, s.y - 1.5) >= a && Math.hypot(s.x + 2, s.y - 1.5) < z,
          );
          return L.reduce((t, s) => t + s.yv, 0) / L.length;
        },
        c = o(20, 99);
      return cev`Yoğun saatte yollar, gecesine oranla merkezden 20 km ötede ortalama %${tl(Math.abs(c), 0)} yavaşladı. 5–20 km arasında yoğun saat hızı da yaklaşık %3–4 düştü, ama geceler de yavaşladığı için oran bunu az gösteriyor.`;
    },
    yaz(c, a, B) {
      const s = st.semt;
      if (!s) {
        c.append(
          B(cev`${ortak.semt.filter(q => q.yb && q.yv < 0).length} semt`),
          cev(' sıkıştı, '),
          B(`${ortak.semt.filter(q => q.yb && q.yv > 0).length}`),
          cev(' semt geceye göre rahatladı.'),
        );
        a.textContent = cev('Gri semtlerde belirgin bir değişim yok ya da ölçüm az.');
        return;
      }
      c.append(
        `${s.ad}: `,
        B(s.yb ? (s.yv < 0 ? cev('sıkıştı') : cev('rahatladı')) : s.yv === null ? cev('ölçüm az') : cev('belirgin değişim yok')),
        '.',
      );
      a.textContent = '';
    },
    sec(s, h, B) {
      return s.yv === null
        ? [cev('Çevresinde karşılaştırmaya yetecek ölçüm yok.')]
        : [
            s.L ? cev`${s.L.length} mahallenin ortalaması. ` : '',
            cev('Yoğun saatte yollar, gecesine oranla 2020’dekinden '),
            B(
              s.yb
                ? cev`%${Math.round(Math.abs(s.yv))} ${s.yv < 0 ? cev('yavaş') : cev('hızlı')}`
                : cev('belirgin biçimde farklı değil'),
            ),
            '.',
          ];
    },
  },
};
const enAz = (T, L) => L.reduce((m, [n, c]) => Math.min(m, T[n] + c), 1e9);
// 1,5 km’den yakın hastaneye ana yola çıkmadan, ara sokaktan saatte 15 km; arada su yoksa
const yakinSokak = (s, q) => {
  const m = Math.hypot(s.x * 1000 - q[1], s.y * 1000 - q[2]);
  return m < 1500 && !ortak.ag.suVar(s.x * 1000, s.y * 1000, q[1], q[2]) ? (m * 1.5) / 250 : 1e9;
};
const hastaneAd = (s, h) => {
  const T = ortak.ag.ulas(s.nl, (ortak.W0 ||= ortak.ag.sureler(0)), false, [h + 0.5, 1]).T;
  return ortak.ol.hastane.reduce(
    (e, q) => {
      const t = Math.min(enAz(T, q.n), yakinSokak(s, q));
      return t < e[1] ? [q[0], t] : e;
    },
    ['', 1e9],
  )[0];
};
function hastaneHesap() {
  if (ortak.semt[0].h) return;
  const w = (ortak.W0 ||= ortak.ag.sureler(0)),
    N = ortak.ol.hastane.flatMap(q => (q.n = ortak.ag.yakinlar(q[1], q[2])));
  for (const s of ortak.semt) {
    s.nl = ortak.ag.yakinlar(s.x * 1000, s.y * 1000);
    s.h = [];
    s.ys = Math.min(...ortak.ol.hastane.map(q => yakinSokak(s, q)));
  }
  for (let h = 0; h < 24; h++) {
    const T = ortak.ag.ulasTers(N, w, h + 0.5);
    for (const s of ortak.semt) s.h[h] = Math.min(enAz(T, s.nl), s.ys);
  }
}
export function olcuSec(o) {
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
export function olcuRenk() {
  const v = st.olcu === 'yil' && !st.ev;
  ortak.G.U.uIki.value = v ? 1 : 0;
  document.body.classList.toggle('yilolcu', v);
  if (v) {
    ortak.semt.forEach((s, i) => {
      ortak.G.semtR.array[i] = s.yb ? -Math.sign(s.yv) : 0;
    });
    ortak.G.semtR.needsUpdate = true;
  }
}
// ilçe: mahallelerinin ortalaması
export function topla(y) {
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
export const semtAd = s => (s.il && s.il !== s.ad ? `${s.ad}, ${s.il}` : s.ad);
function semtYakin(x, y, ad) {
  return ortak.semt.reduce(
    (e, s) => {
      const m = Math.hypot(s.x - x, s.y - y) - (s.ad === ad ? 0.7 : 0);
      return m < e[1] ? [s, m] : e;
    },
    [null, 1e9],
  )[0];
}
// arama: ilçe adı bütün ilçenin ortalamasını, semt adı en yakın kayıtlı mahalleyi seçer
export function semtAra(y) {
  const L = y.o === 1 ? ortak.semt.filter(s => s.il === y.ad) : [];
  if (!L.length) {
    const s = semtYakin(y.x, y.y, y.ad);
    return semtSec(s, sade(s.ad) === sade(y.ad) ? '' : y.ad, true);
  }
  semtSec(topla({ ad: y.ad, il: '', x: y.x, y: y.y, L }), '', true);
}
export function semtSec(s, aranan = '', git2) {
  st.semt = s;
  st.aranan = aranan;
  ortak.semt.forEach((q, i) => {
    ortak.G.semtS.array[i] = s && (q === s || (s.L && s.L.includes(q))) ? 1 : 0;
  });
  ortak.G.semtS.needsUpdate = true;
  oynat(false);
  if (s && git2) uc(s.x, s.y + (innerWidth < 760 ? 6 : 2), innerWidth < 760 ? 40 : 30, 0.95, 0.28, 1.8);
  const ic = $('#semtkart').contains(document.activeElement);
  semtYaz();
  yazilar();
  if (ic) (s ? $('#semtbas') : $('#semtliste button') || $('#semtbas')).focus({ preventScroll: true });
}
const dilimSoz = o =>
  o <= 0.05
    ? cev('Yolu en çok uzayan %5 içinde.')
    : o <= 0.25
      ? cev('Yolu en çok uzayan dörtte birin içinde.')
      : o < 0.75
        ? cev('Şehrin ortalarında.')
        : cev('Trafikten en az etkilenen dörtte birin içinde.');
// sütunlar saat dilimleri arasında yumuşak geçer, yazılar dilimin değerini gösterir
export function semtCiz() {
  const [i, j, f] = kare(),
    D = ortak.G.semtK.array,
    o = OLCU[st.olcu],
    bo = s => {
      const q = o.dizi(s);
      return o.boy(q[i] * (1 - f) + q[j] * f);
    };
  ortak.semt.forEach((s, n) => {
    D[n] = bo(s);
  });
  ortak.G.semtK.needsUpdate = true;
  if (st.semtDilim !== dilim()) semtYaz();
  for (const q of st.semE) if (q.sem) q.kh = bo(q.sem) * 4.2 + 0.3;
}
export function semtYaz() {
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
    q.e.classList.remove('isyeri', 'oneri', 'kisa');
    q.kisa = false;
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
  const bas = s ? semtAd(s) + (s.L ? cev(' ilçesi') : '') : o.bas;
  $('#kopruler').hidden = st.olcu !== 'kopru';
  [...$('#kopruler').children].forEach((x, k) => {
    const z = !!((st.kapali >> k) & 1);
    x.setAttribute('aria-pressed', z);
    x.disabled = !z && (st.kapali | (1 << k)) === 15;
  });
  if ($('#semtbas').textContent !== bas) $('#semtbas').textContent = bas;
  if (s) {
    const n = r.filter(q => q.k[h] > s.k[h] + 1e-9).length / ortak.semt.length,
      D = o.dizi(s);
    if (st.olcu !== 'trafik')
      $('#semtsoz').replaceChildren(...(st.aranan ? [cev`${st.aranan} için en yakın kayıtlı mahalle. `] : []), ...o.sec(s, h, B));
    else
      $('#semtsoz').replaceChildren(
        ...(st.aranan ? [cev`${st.aranan} için en yakın kayıtlı mahalle. `] : []),
        s.L ? cev`${s.L.length} mahallenin ortalaması. ` : '',
        cev('Öteki semtlere yol '),
        B(cev`${Math.round(s.t[h])} dk`),
        cev`, gece 04’te ${Math.round(s.t[4])} dk`,
        ...(s.k[h] >= 0.05 ? [': ', B(cev`+${Math.round(s.t[h] - s.t[4])} dk`), `. ${dilimSoz(n)}`] : ['.']),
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
    by = yl && ortak.semt.filter(q => q.yb).sort((p, q) => p.yv - q.yv),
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
    x.firstChild.textContent = (i === 4 && !yl ? cev('En az: ') : '') + semtAd(q);
    x.lastChild.textContent = yl ? cev`%${Math.round(Math.abs(q.yv))} ${q.yv < 0 ? cev('yavaş') : cev('hızlı')}` : o.et(V(q));
  });
}
