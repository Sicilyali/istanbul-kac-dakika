// Üst yazılar, yol kartı, zaman çizgisi, gün ve görünüm seçimi
import { cev, dil } from './dil.js';
import { acik, cift, $, tl, nufusYaz, az, GUN, ortak, st, GECIS } from './durum.js';
import { guncelKur, yavasNo, tekGun, dilim, ara, aralik, arter, MESAI } from './zaman.js';
import { yenidenHesapla, kapaliAd, kapaliKoy, topluSimdi, topluYaz, hatAd } from './sureler.js';
import { ucusBitir } from './ucus.js';
import { uc, buk } from './cizim.js';
import { kat, semtSira, OLCU, olcuSec, semtCiz, semtYaz } from './semtler.js';
import { evBirak, evYazi } from './ev.js';
import { noktaYap, etiketYaz, orgKoy } from './secim.js';
import { adresYaz } from './paylas.js';
import { tur } from './hikaye.js';

export const den = a => {
  if (dil === 'en') return '';
  const s = a.toLocaleLowerCase('tr'),
    u = [...s].filter(h => 'aıoueiöü'.includes(h)).at(-1) || 'e',
    iy =
      /(kulesi|hisarı|kavağı|evleri|havalimanı|çiftliği|konakları|konutları|sitesi|tepesi|deresi|meydanı|köşkü|bahçesi|çeşmesi|feneri|pazarı|yolu|ağzı|burnu|önü|içi|camii|oğlu|limanı|dağı|yatağı|ağacı|suyu|boyu|bölgesi|bağları|alanı|yeri|beyi|kulluğu|sarayı|kuyusu)$/.test(
        s,
      ),
    osb = /OSB$/.test(a),
    k = 'fstkçşhp'.includes(s.at(-1)) ? 't' : 'd',
    i = 'aıou'.includes(u) ? 'an' : 'en';
  return '’' + (osb ? 'den' : iy ? 'nd' + i : k + i);
};
const ss = s => {
  const m = (Math.round((s * 60) / 5) * 5) % 1440;
  return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
const oz = () => ortak.b.ozet[st.gun].map(a => a[0]);
const degis = (e, t) => e.textContent !== t && (e.textContent = t);
export function yazilar() {
  adresYaz();
  if (st.ev) return evYazi();
  if (ortak.ucak) return;
  if (st.bulus && ortak.bulusS.length === 24) {
    const q = ortak.bulusS[dilim()][0];
    if (st.bulE.ad !== q.y.ad) {
      etiketYaz(st.bulE, noktaYap(q.y));
      st.bulE.ad = q.y.ad;
    }
  }
  if (st.kip === 'semt') semtCiz();
  const yil = st.kip === 'semt' && st.olcu === 'yil';
  degis($('#saat'), yil ? '2020–24' : ss(st.saat));
  const dakika = String(Math.round(st.saat * 60) % 1440);
  if ($('#surgu').value !== dakika) {
    $('#surgu').value = dakika;
    $('#surgu').setAttribute('aria-valuetext', ss(st.saat));
  }
  const o = ara(oz()),
    y = Math.round((1 - o) * 100);
  // ayrı kurulur, ancak değiştiyse sayfaya konur: oynatırken her karede yerleşim yeniden hesaplanmaz
  const c = document.createElement('p'),
    a = document.createElement('p');
  const B = t => {
    const e = document.createElement('b');
    e.textContent = t;
    return e;
  };
  $('#kazaac').hidden = $('#indeksac').hidden = st.kip !== 'trafik' || !$('#kart').hidden || tur >= 0;
  $('#kapaliyaz').hidden = !st.kapali || st.kip === 'semt';
  if (st.kapali) $('#kapaliyaz').textContent = cev`${kapaliAd()} kapalı. Aç`;
  if (st.kip === 'semt' && st.olcu !== 'trafik') OLCU[st.olcu].yaz(c, a, B);
  else if (st.kip === 'semt') {
    const s = st.semt || semtSira()[0],
      v = s.k[dilim()];
    if (v < 0.05) {
      c.append(cev('Bütün semtler gece hızında.'));
      a.textContent = cev('Saati ilerletin, sütunlar yükselsin.');
    } else {
      c.append(
        st.semt ? cev`${s.ad}${den(s.ad)} yol gecenin ` : cev`En çok uzayan ${s.ad}: gecenin `,
        B(kat(v) + cev('ı')),
        cev('.¦gece'),
      );
      a.textContent = cev`Öteki semtlere yol, gece 04’tekinin ${kat(v)}ı. Saat ${aralik(dilim())} arası.`;
    }
  } else if (st.org && ortak.alan.filter(x => x).length === 24 && st.kip !== 'trafik') {
    if (st.bulus) {
      const q = ortak.bulusS[dilim()][0];
      c.append(cev('Ortada: '), B(q.y.ad));
      a.textContent = cev`Saat ${aralik(dilim())} arasında iki taraf da en geç ${Math.round(Math.max(q.a, q.b))} dakikada varır.`;
    } else if (st.son) {
      c.append(
        `${st.org.ad === st.son.ad ? cift(st.org, st.son) : `${st.org.ad} – ${st.son.ad}`} `,
        B(cev`${Math.round(ara(ortak.sure))} dakika`),
      );
      const r = topluSimdi();
      a.textContent = cev`Saat ${aralik(dilim())} arası. ${r && r.adim.length ? cev`${hatAd(r)} ${Math.round(r.dk)} dakika.` : cev`Günün en kısası ${Math.round(Math.min(...ortak.sure))} dakika.`}`;
    } else {
      c.append(
        cev`${st.org.ad}${den(st.org.ad)} `,
        B(cev('arabayla 30 dakikada')),
        cev(' ¦var'),
        B(nufusYaz(ara(ortak.kisi))),
        cev(' kişinin oturduğu yere varılıyor.'),
      );
      a.textContent =
        st.kip === 'buk'
          ? cev('Bu haritada uzaklık kilometre değil, dakikadır. Her halka 15 dakika.')
          : cev`Saat ${aralik(dilim())} arası. Günün en çoğu ${nufusYaz(Math.max(...ortak.kisi))} kişi. ${cev`Varılan ana yol ${tl(Math.round(ara(ortak.alan) / 10) * 10)} km.`}`;
    }
  } else if (st.kaza && tur < 0) {
    c.append(cev('Kaza noktalarındaki duyuruların '), B(cev`%${Math.round(ortak.kz.d100 * 100)}`), cev('’i D100’de.'));
    a.textContent = cev`${y >= 2 ? cev`Şehir geneli gece hızından %${y} yavaş. ` : ''}Kazalar: Ocak 2024 – Ekim 2026, en az 8 duyuru yapılan 150 metrelik noktalar. Sayılar 1 km çevrededir; risk değil, duyuru sayısıdır.`;
  } else {
    c.append(
      ...(y >= 2 ? [cev('Şehir geneli gece hızından '), B(cev`%${y}`), cev(' yavaş.')] : [cev('Yollar gece kadar açık.')]),
    );
    a.textContent =
      arter[dilim()] >= 2 ? cev`Otoyol ve ekspres yollarda %${arter[dilim()]}. ${GUN[st.gun][1]}.` : GUN[st.gun][1] + '.';
  }
  if ($('#cumle').innerHTML !== c.innerHTML) $('#cumle').replaceChildren(...c.childNodes);
  degis($('#altcumle'), a.textContent);
  degis($('#gunadi'), yil ? cev('Ocak–Şubat, hafta içi yoğun saatler') : GUN[st.gun][st.kip === 'trafik' ? 0 : 1]);
  imKoy();
  kartIm();
}
// genişlik egriCiz'de ölçülür (ekran boyu değişince o da çalışır): oynatırken her karede yeniden yerleşim hesaplanmaz
let egriEn = 0;
const imKoy = () => $('#egri .im')?.setAttribute('transform', `translate(${(st.saat / 24) * egriEn},0)`);
export function egriCiz() {
  if (!ortak.b) return;
  const s = $('#egri'),
    w = (egriEn = $('#cizelge').clientWidth),
    h = Math.max(0, $('#cizelge').clientHeight - 18), // çizelge gizliyken 0
    a = oz(),
    n = ortak.b.ozet.hici.map(x => x[0]),
    alt = Math.min(0.68, Math.min(...a) - 0.02),
    y = v => 3 + ((Math.min(1.02, v) - alt) / (1.02 - alt)) * (h - 5);
  // yukarı = daha yavaş
  const uc2 = i => (tekGun() ? Math.min(23, Math.max(0, i)) : (i + 24) % 24),
    ters = q => {
      let t = '';
      for (let i = -1; i <= 24; i++) t += (i < 0 ? 'M' : 'L') + (((i + 0.5) / 24) * w).toFixed(1) + ' ' + y(q[uc2(i)]).toFixed(1);
      return t;
    };
  s.innerHTML =
    `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y(0.7)}" y2="${y(1)}"><stop offset="0" stop-color="#c4122f"/><stop offset=".4" stop-color="#ff9a3d"/><stop offset=".72" stop-color="#f2dcae"/><stop offset="1" stop-color="#8fc2cc"/></linearGradient><clipPath id="k"><rect width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#k)">${st.gun !== 'hici' ? `<path d="${ters(n)}" fill="none" stroke="#f4efe6" stroke-opacity=".35" stroke-dasharray="3 4"/>` : ''}<path d="${ters(a)}L${w * 1.03} ${h}L${-w * 0.03} ${h}Z" fill="url(#g)" opacity=".22"/><path d="${ters(a)}" fill="none" stroke="url(#g)" stroke-width="2.5"/></g>` +
    [0, 3, 6, 9, 12, 15, 18, 21]
      .map(k => `<text x="${(k / 24) * w}" y="${h + 16}"${k ? ' text-anchor="middle"' : ''}>${String(k).padStart(2, '0')}</text>`)
      .join('') +
    `<g class="im"><path d="M0 -4V${h}" stroke="#fff" stroke-width="2"/><circle cy="${h}" r="6" fill="#fff"/></g>`;
  imKoy();
}
export function kartCiz() {
  const k = $('#kart');
  $('#evkart').hidden = !st.ev || !!st.ev.plan;
  $('#kartev').hidden = !!st.son || !st.org;
  $('#plandon').hidden = !(st.planDon && st.org?.n === st.planDon[0] && st.son?.n === st.planDon[1]);
  $('#evdon').hidden = !(st.evSakla && st.org && st.son && st.org.n === st.evSakla.org && st.son.n === st.evSakla.son);
  $('#semtkart').hidden = st.kip !== 'semt' || !!st.ev || document.body.classList.contains('turda');
  if (st.kip === 'semt') {
    k.hidden = $('#hizli').hidden = true;
    semtYaz();
    return;
  }
  if (!st.org || st.kip === 'trafik' || document.body.classList.contains('turda')) {
    k.hidden = true;
    $('#hizli').hidden = false;
    return;
  }
  k.hidden = false;
  $('#hizli').hidden = true;
  document.body.classList.toggle('rotali', !!st.son);
  const a = st.bulus && st.son ? ortak.bulusS.map(q => Math.max(q[0].a, q[0].b)) : st.son ? ortak.sure : ortak.kisi;
  $('#islem').hidden = !st.son;
  mesaiYaz();
  $('#ucur').hidden = az || st.bulus || ortak.yollar.some(y => !y.length);
  $('#bulus').textContent = st.bulus ? cev('Yola dön') : cev('Ortada buluş');
  if (a.filter(x => x !== undefined).length < 24) return;
  const w = $('#grafik').clientWidth || 290,
    h = $('#grafik').clientHeight || 96;
  let mx = Math.max(...a);
  const eb = st.son ? a.indexOf(Math.min(...a)) : a.indexOf(mx),
    ek = st.son ? a.indexOf(mx) : a.indexOf(Math.min(...a));
  $('#kartbas').textContent = st.son ? cift(st.org, st.son) : cev`${acik(st.org)}: yarım saatte neresi?`;
  const B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    },
    s2 = aralik;
  if (st.bulus && st.son) {
    $('#kartbas').textContent = cev('Ortada nerede buluşmalı?');
    $('#kartsoz').replaceChildren(
      cev`Biri ${st.org.ad}${den(st.org.ad)}, öteki ${st.son.ad}${den(st.son.ad)} çıkarsa, geç kalanın en erken vardığı semtler:`,
    );
    $('#kartnot').textContent = cev('Saat saat, geç varanın süresi');
    $('#kartipuc').textContent = cev('Renkler ikisinin de vardığı dakikayı gösterir.');
  } else if (st.son) {
    const g = [...Array(13).keys()].map(i => i + 7),
      en = g.reduce((x, i) => (a[i] < a[x] ? i : x), 7);
    $('#kartsoz').replaceChildren(
      cev`En uzun `,
      B(cev`${Math.round(mx)} dk`),
      cev` (${s2(ek)}). Gündüz en az `,
      B(cev`${Math.round(a[en])} dk`),
      ` (${s2(en)}).`,
    );
    const L = ortak.yollar[ek]
      ? Math.max(
          1,
          ortak.yollar[ek].reduce((t, e) => t + ortak.d.yl[e], (ortak.yollar[ek].uc.ta + ortak.yollar[ek].uc.tz) * 333) / 1000,
        )
      : 0; // ara sokaklar saatte 20 km
    $('#kartnot').textContent =
      cev`Yaklaşık ${tl(L)} km. Dakikalar tahmindir.${ortak.gecisS.length ? cev(' Geçiş ücretleri hesapta yok.') : ''}`;
    $('#kartipuc').textContent = cev('Başka bir varış için haritaya dokunun.');
  } else {
    $('#kartsoz').replaceChildren(
      cev('En çok '),
      B(cev`${nufusYaz(mx)} kişi`),
      cev` (${s2(eb)}), en az `,
      B(cev`${nufusYaz(a[ek])} kişi`),
      ` (${s2(ek)}).${a[ek] / mx > 0.85 ? cev(' Gün boyu neredeyse aynı.') : ''}`,
    );
    $('#kartnot').textContent = cev('Saat saat, arabayla 30 dakikada varılan yerlerde oturan kişi sayısı');
    $('#kartipuc').textContent = cev('Nereye gideceksiniz? Haritaya dokunun.');
  }
  yetisYaz();
  const yg = ortak.yavasS.length === 24 && st.son && !st.bulus;
  if (yg) {
    mx = Math.max(...ortak.yavasS);
  }
  $('#grafikad').hidden = !yg;
  const bw = w / 24,
    H = h - 18;
  $('#grafik').innerHTML =
    (yg
      ? ortak.yavasS
          .map(
            (v, i) =>
              `<path d="M${(i * bw + 1).toFixed(1)} ${H}v${((-v / mx) * (H - 4)).toFixed(1)}h${(bw - 2).toFixed(1)}V${H}z" fill="#f4efe6" fill-opacity=".2"/>`,
          )
          .join('')
      : '') +
    a
      .map(
        (v, i) =>
          `<rect data-i="${i}" x="${(i * bw + 1).toFixed(1)}" y="${(H - (v / mx) * (H - 4)).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${((v / mx) * (H - 4)).toFixed(1)}" rx="2" fill="#6d7376"${ortak.gecisS[i] && !st.bulus ? ` data-r="${GECIS[ortak.gecisS[i].indexOf(Math.min(...ortak.gecisS[i]))][1]}"` : ''}/>`,
      )
      .join('') +
    [0, 6, 12, 18]
      .map(i => `<text x="${(i + 0.5) * bw}" y="${h - 2}" text-anchor="middle">${String(i).padStart(2, '0')}</text>`)
      .join('');
  $('#grafik').setAttribute(
    'aria-label',
    st.son ? cev('Saate göre yolculuk süresi') : cev('Saate göre yarım saatte varılan yerlerde oturan kişi'),
  );
  sonIm = -1;
  kartIm();
}
// her iş günü bu yolu gidip dönenin yıllık kaybı; saat kaydırılınca 08–18’e göre farkı
export function mesaiYaz() {
  const T = ortak.yil && ortak.yil.map(a => Math.max(0, Math.round(a[0]) + Math.round(a[1]))),
    v = st.son && !st.bulus && !tekGun() && T && T[2] > 4;
  $('#sekme').hidden = !v;
  $('#kart').classList.toggle('yilda', !!(v && st.yilda));
  $('#yillik').hidden = !v;
  if (!v) return;
  const B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    },
    i = MESAI.indexOf(ortak.mesai),
    f = T[2] - T[i],
    mx = Math.max(...T);
  [...$('#mesai').children].forEach((x, k) => {
    x.setAttribute('aria-pressed', k === i);
    x.children[0].textContent = T[k];
    x.children[1].style.height = `${Math.max(2, (T[k] / mx) * 34)}px`;
  });
  $('#mesaisoz').replaceChildren(
    cev`Her iş günü ${ortak.mesai}:00’de gidip ${ortak.mesai + 10}:00’de dönerken trafik yılda `.replace(/\b(\d):/g, '0$1:'),
    B(cev`yaklaşık ${T[i]} saat`),
    cev(' ekliyor'),
    ...(i === 2
      ? ['.']
      : [
          cev('; 08–18’e göre '),
          B(Math.abs(f) < 3 ? cev('belirgin fark yok') : cev`${Math.abs(f)} saat ${f > 0 ? cev('az¦saat') : cev('çok')}`),
          '.',
        ]),
  );
}
// “şu saatte orada ol”: ortalama güne ve yavaş güne göre en geç çıkış
export function yetisYaz() {
  const v = !!st.son && !st.bulus && !tekGun() && ortak.sure.filter(x => x).length === 24;
  $('#yetis').hidden = !v;
  if (!v) return;
  const yaz = c => {
      const m = Math.floor(c * 60 + 1e-6) % 1440;
      return String((m / 60) | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    },
    B = t => {
      const e = document.createElement('b');
      e.textContent = t;
      return e;
    };
  const n = 24 * ortak.ag.hucre,
    gi = ortak.b.gun.indexOf(st.gun),
    yi = yavasNo();
  if (st.simdi !== null) {
    ortak.varis = (Math.ceil((st.simdi + (ortak.yavasS[dilim()] || ortak.sure[dilim()]) / 60) * 2) / 2) % 24;
    $('#varis').value = ortak.varis;
    st.simdi = null;
  }
  const o = ortak.ag.enGecCikis(null, ortak.yollar, ortak.varis, ortak.d.hiz, gi * n).cikis,
    k = Math.min(o, ortak.ag.enGecCikis(null, ortak.yollar, ortak.varis, ortak.d.hy, yi * n).cikis),
    pay = Math.round((o - k) * 60);
  $('#cikis').replaceChildren(
    cev('En geç çıkış '),
    B(yaz((k + 24) % 24)),
    cev`: yol ${Math.floor((ortak.varis - k) * 60 + 0.999)} dakika${pay ? cev`, ${pay} dakikası yavaş güne pay` : ''}. On günün dokuzunda yetişirsiniz.`,
  );
}
let sonIm = -1;
function kartIm() {
  const i = Math.floor(st.saat);
  for (const r of $('#grafik').querySelectorAll('rect'))
    r.setAttribute('fill', +r.dataset.i === i ? r.dataset.r || '#ffd27a' : r.dataset.r ? r.dataset.r + '66' : '#6d7376');
  if (i !== sonIm) {
    sonIm = i;
    dilimYaz();
  }
}
// kartın o saate göre değişen kısmı: geçiş karşılaştırması ya da buluşma yerleri
function dilimYaz() {
  topluYaz();
  {
    const e = $('#kapaliek'),
      f = Math.round(ortak.sure[dilim()] || 0) - Math.round(ortak.sureA[dilim()] || 0),
      v = st.kapali && st.son && !st.bulus && ortak.sureA.length === 24;
    e.hidden = !v;
    if (v) {
      const x = document.createElement('b');
      x.textContent = f > 0 ? cev`${f} dakika uzatıyor` : cev('uzatmıyor');
      e.replaceChildren(cev('Kapanma bu yolu '), x, '.');
    }
  }
  const g = $('#gecis'),
    i = dilim();
  g.replaceChildren();
  const sat = (r, ad, dk, on, kp) => {
    const e = document.createElement('li'),
      n = document.createElement('i'),
      s = document.createElement('b');
    n.style.background = r;
    s.textContent = dk;
    e.append(n, ad, s);
    if (kp !== undefined) {
      const x = document.createElement('button'),
        z = (st.kapali >> kp) & 1;
      x.type = 'button';
      x.textContent = z ? cev('Aç') : cev('Kapat');
      x.setAttribute('aria-label', `${ad}: ${z ? cev('aç') : cev('kapat')}`);
      x.disabled = !z && (st.kapali | (1 << kp)) === 15;
      x.onclick = () => {
        kapaliKoy(st.kapali ^ (1 << kp));
        $('#kartbas').focus({ preventScroll: true });
      };
      e.append(x);
    }
    if (on) e.className = 'on';
    g.append(e);
  };
  if (st.bulus && ortak.bulusS[i])
    ortak.bulusS[i].forEach((q, k) =>
      sat(
        k ? '#6d7376' : '#fff',
        q.y.ad + (q.y.not || q.y.il ? `, ${q.y.not || q.y.il}` : ''),
        cev`${Math.round(q.a)} + ${Math.round(q.b)} dk`,
        !k,
      ),
    );
  else if (ortak.gecisS[i])
    ortak.gecisS[i]
      .map((t, k) => [t, k])
      .sort((p, q) => p[0] - q[0])
      .forEach(([t, k], s) => sat(GECIS[k][1], GECIS[k][0], t > 1e8 ? cev('kapalı') : cev`${Math.round(t)} dk`, !s, k));
}
export function lejant() {
  $('#lejant').innerHTML =
    st.kip === 'semt' && !st.ev && st.olcu !== 'trafik'
      ? OLCU[st.olcu]
          .lej()
          .map(([r, y]) => `<div><i style="background:${r}"></i>${y}</div>`)
          .join('')
      : st.kip === 'semt' && !st.ev
        ? [
            ['#33687a', cev('+%0')],
            ['#f5d699', cev('+%40')],
            ['#ff8f33', cev('+%70')],
            ['#c01030', cev('+%100')],
          ]
            .map(([r, y]) => `<div><i style="background:${r}"></i>${y}</div>`)
            .join('')
        : st.kip === 'trafik' && st.kaza
          ? cev('<div class="mor"><i></i>Kaza duyurusu: büyük halka, çok duyuru</div>')
          : st.kip === 'trafik'
            ? [
                ['#7fb0bd', cev('açık')],
                ['#f2dcae', ''],
                ['#ff9a3d', ''],
                ['#c4122f', cev('yavaş¦lejant')],
              ]
                .map(([r, y]) => `<div><i style="background:${r}"></i>${y || '&nbsp;'}</div>`)
                .join('')
            : [
                ['#ffb040', '15'],
                ['#fb5638', '30'],
                ['#b0388a', '45'],
                ['#2f6fb5', cev('60 dk')],
              ]
                .map(([r, y]) => `<div><i style="background:${r}"></i>${y}</div>`)
                .join('');
}
export function saatKoy(s) {
  st.saat = (s + 24) % 24;
  ortak.G.U.uSaat.value = st.saat;
  if (ortak.SO) ortak.kirli = true;
  yazilar();
}
export function oynat(v) {
  st.oynuyor = v;
  st.hedefSaat = null;
  $('#oynat').setAttribute('aria-label', v ? cev('Durdur') : cev('Oynat'));
  $('#oynat path').setAttribute('d', v ? 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z' : 'M8 5l12 7-12 7z');
}
export function gunSec(g, ilk, anlik) {
  ucusBitir(true);
  st.anlik = anlik;
  if (g === 'guncel') guncelKur(anlik ? 'anlik' : 'ay', anlik);
  $('#simdi')?.setAttribute('aria-pressed', !!anlik);
  if (!ilk && g === st.gun && g !== 'guncel') return;
  st.gun = g;
  st.cikis = null;
  if (!ilk) ortak.G.gun(ortak.b.gun.indexOf(g));
  ortak.karHedef = g === 'kar' ? 1 : 0;
  for (const x of document.querySelectorAll('#gunler button'))
    if (x.id !== 'simdi') x.setAttribute('aria-pressed', x.dataset.gun === g && !anlik);
  yenidenHesapla();
}
export function kipSec(k, ucma) {
  ucusBitir(true);
  if (st.ev) evBirak();
  if (k === 'trafik' && st.kapali) kapaliKoy(0);
  if (k === 'semt' && st.kip !== 'semt') olcuSec(st.kapali ? 'kopru' : st.olcu === 'kopru' ? 'trafik' : st.olcu);
  if (k === 'semt') {
    if (st.kip !== 'semt') {
      st.eskiGun = st.gun;
      st.eskiAn = st.anlik;
    }
    gunSec('hici');
  } else if (st.kip === 'semt' && tur < 0 && st.eskiGun) gunSec(st.eskiGun, false, st.eskiGun === 'guncel' && st.eskiAn);
  if (k !== 'semt' && k !== 'trafik' && !st.org) orgKoy((st.kip === 'semt' && st.semt) || ortak.yerler[0], true);
  const es = st.kip;
  st.kip = k;
  ortak.semtHedef = k === 'semt' ? 1 : 0;
  document.body.classList.toggle('semtte', k === 'semt');
  $('#arama').placeholder =
    k === 'semt' ? cev('Semtinizi arayın') : st.org ? cev('Nereye gideceksiniz?') : cev('Nereden çıkıyorsunuz?');
  ortak.erHedef = k === 'erisim' || k === 'buk' ? 1 : 0;
  ortak.morfHedef = k === 'buk' ? 1 : 0;
  for (const x of document.querySelectorAll('#kip button')) x.setAttribute('aria-pressed', x.dataset.kip === k);
  if (!ucma) {
    if (k === 'buk') buk(2.4);
    else if (k === 'semt') uc(1.5, 1, innerWidth < 760 ? 52 : 46, 1.02, 0.28, 2.4);
    else if (es === 'buk' || (es === 'semt' && k === 'erisim')) uc(st.org.x, st.org.y, 34, 0.8, 0.2, 2.2);
  }
  lejant();
  kartCiz();
  yazilar();
}
