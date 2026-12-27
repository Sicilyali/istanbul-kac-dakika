// Ana ekrandaki sorular ve cevap paneli. Hesap plan.js’tedir; burada yalnız form, sonuç metni ve harita boyama var.
// Girilen yerler yalnız bu dosyadaki değişkenlerde durur: saklanmaz, adrese yazılmaz, bir yere gönderilmez.
import { cev } from './dil.js';
import { $, tl, az, nufusYaz, ortak, st, WYS, nefes } from './durum.js';
import { SEHIR } from './sehir.js';
import { Plan, YOK, sirala, seyrelt, gevset, zaman, belirsiz, azOlcum } from './plan.js';
import { uc, girisKapat } from './cizim.js';
import { kipSec, saatKoy, oynat } from './panel.js';
import { olcuSec, olcuRenk } from './semtler.js';
import { kapaliKoy, yenidenHesapla } from './sureler.js';
import { orgKoy, sonKoy } from './secim.js';
import { evBirak } from './ev.js';
import { yerAra, sade } from './arayuz.js';

const ISLER = {
  iki: [cev('İki kişi için ortak yaşam bölgesi neresi?'), cev('İki iş yerine ya da okula birden uyan semtler')],
  yakin: [cev('İşime yakın nerede yaşayabilirim?'), cev('Yol sürenize sığan semtler')],
  tasin: [cev('Taşınırsam yılda kaç saat kazanırım?'), cev('Şimdiki eviniz ile yeni yer arasındaki fark')],
  kac: [cev('Evden kaçta çıkmalıyım?'), cev('Ortalama ve kötü günde çıkış saati')],
  arac: [cev('Otomobil mi, toplu taşıma mı?'), cev('Aynı yol, iki süre')],
  bulus: [cev('Arkadaşımla nerede buluşmalıyım?'), cev('İkinize de yakın meydan, iskele, AVM ya da semt')],
  sure: [cev('Belirli sürede nerelere ulaşabilirim?'), cev('Seçtiğiniz dakikada varılan semtler')],
};
const yeniKisi = () => ({ is: null, ev: null, arac: 'araba', varis: 9, cikis: 18, sinir: 45, gun: 5, park: 0 }),
  // soruların saati ve yeri aynı anlama gelmez: her küme kendi girdisini tutar
  KUME = { iki: 'ev', yakin: 'ev', tasin: 'ev', kac: 'yol', arac: 'yol', bulus: 'bulus', sure: 'sure' },
  girdi = {},
  g = { is: null, kisi: null, olcut: 'denge', hafta: 46, sec: null, yeni: null, dk: 30, bulusTur: 'bilinen' },
  // yerler.json’daki türler
  TUR = {
    meydan: cev('Meydanlar'),
    iskele: cev('İskeleler'),
    avm: cev('Alışveriş merkezleri'),
    park: cev('Parklar ve tepeler'),
    kultur: cev('Müze, sahne ve tarihî yerler'),
    spor: cev('Stadyum ve spor salonları'),
    uni: cev('Üniversiteler'),
    ulasim: cev('Gar, otogar ve terminal'),
  },
  BULUS = ['meydan', 'iskele', 'avm', 'park', 'kultur'];
let plan = null,
  sira = 0;

function h(ad, oz = {}, ...ic) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz))
    if (k === 'on') for (const o in v) e.addEventListener(o, v[o]);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  e.append(...ic.flat().filter(x => x !== null && x !== undefined && x !== false && x !== ''));
  return e;
}
const B = t => h('b', {}, t),
  saatYaz = t => {
    const m = (Math.round(t * 60) + 2880) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  },
  sureYaz = m => {
    const d = Math.round(m);
    if (d < 60) return cev`${d} dk`;
    return d % 60 ? cev`${Math.floor(d / 60)} sa ${d % 60} dk` : cev`${d / 60} sa`;
  },
  yerAd = y => (y.il ? `${y.ad}, ${y.il}` : y.ad),
  kisiler = () => g.kisi.slice(0, g.is === 'iki' ? 2 : 1),
  kisiAd = i => (g.is === 'iki' ? cev`${i + 1}. kişi` : cev('Siz')),
  aracAd = a => (a === 'araba' ? cev('Otomobil') : cev('Toplu taşıma'));

// ---------- form parçaları ----------
let no = 0,
  bekle = 0;
function degis() {
  g.sec = null;
  clearTimeout(bekle);
  bekle = setTimeout(hesapla, 120);
}
// yazmadan seçmek için: önce ilçe ya da tür, sonra yer
let gruplar = null;
function grupKur() {
  if (gruplar) return gruplar;
  const sirala = L => L.sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    il = {};
  for (const y of ortak.semt) (il[y.il] ||= []).push(y);
  for (const k in il) if (SEHIR.disarida.split(/, | ve /).includes(k)) delete il[k]; // kapsam dışı ilçenin sınırda kalan tek semti
  for (const y of ortak.yerler)
    if ((y.o === 1.5 || y.tur === 'semt') && il[y.il] && !il[y.il].some(q => q.ad === y.ad)) il[y.il].push(y);
  return (gruplar = [
    [cev('Bilinen yerler'), Object.keys(TUR).map(t => [TUR[t], sirala(ortak.bilinen.filter(y => y.tur === t))])],
    [
      cev('Mahalleler, ilçeye göre'),
      Object.keys(il)
        .sort((a, b) => a.localeCompare(b, 'tr'))
        .map(k => [k, sirala(il[k])]),
    ],
  ]);
}
function listeden(ad, sec) {
  const G = grupKur(),
    L = G.flatMap(q => q[1]),
    bos = t => h('option', { value: '' }, t),
    b = h('select', { 'aria-label': cev`${ad}: hangi yer` }),
    a = h(
      'select',
      { 'aria-label': cev`${ad}: ilçe ya da yer türü` },
      bos(cev('İlçe ya da yer türü')),
      G.map(([t, K]) =>
        h(
          'optgroup',
          { label: t },
          K.map(k => h('option', { value: L.indexOf(k) }, k[0])),
        ),
      ),
    );
  b.hidden = true;
  a.onchange = () => {
    b.hidden = !a.value;
    if (a.value) b.replaceChildren(bos(cev('Yer seçin')), ...L[a.value][1].map((y, i) => h('option', { value: i }, y.ad)));
  };
  // liste açık kalır: klavyeyle gezerken her adım yeni bir seçimdir
  b.onchange = () => b.value && sec(L[a.value][1][b.value]);
  return h('div', { className: 'liste' }, a, b);
}
function yerAlani(ad, al, koy, ipucu = cev('Mahalle, meydan, iskele, AVM…')) {
  const id = 'y' + ++no,
    l = h('ul', { id: id + 'l', role: 'listbox', className: 'yerler' }),
    uyari = h('p', { className: 'uyari', id: id + 'u', role: 'alert' }),
    i = h('input', {
      id,
      type: 'search',
      autocomplete: 'off',
      placeholder: ipucu,
      role: 'combobox',
      'aria-expanded': 'false',
      'aria-controls': id + 'l',
      'aria-describedby': id + 'u',
      value: al() ? yerAd(al()) : '',
    });
  let bul = [],
    s = 0;
  const ciz = () => {
      l.replaceChildren(
        ...bul.map((y, k) =>
          h(
            'li',
            {
              role: 'option',
              id: id + 'o' + k,
              'aria-selected': String(k === s),
              on: {
                pointerdown: e => {
                  e.preventDefault();
                  sec(y);
                },
              },
            },
            y.ad,
            h('span', {}, y.il),
          ),
        ),
      );
      i.setAttribute('aria-expanded', String(!!bul.length));
      if (bul.length) i.setAttribute('aria-activedescendant', id + 'o' + s);
      else i.removeAttribute('aria-activedescendant');
    },
    sec = y => {
      bul = [];
      ciz();
      koy({ ad: y.ad, il: y.il, x: y.x, y: y.y });
      i.value = yerAd(y);
      uyari.textContent = '';
      degis();
    };
  i.oninput = () => {
    if (al()) {
      koy(null);
      degis();
    }
    bul = yerAra(i.value);
    s = 0;
    ciz();
    const a = sade(i.value.trim());
    uyari.textContent =
      a.length > 2 && SEHIR.disarida.split(/, | ve /).some(q => sade(q).startsWith(a))
        ? cev`${cev(SEHIR.disarida)} bu haritada yok.`
        : a.length > 1 && !bul.length
          ? cev('Bulunamadı. Sokak adresi değil, mahalle ya da bilinen bir yer yazın veya listeden seçin.')
          : '';
  };
  i.onkeydown = e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && bul.length) {
      s = (s + (e.key === 'ArrowDown' ? 1 : bul.length - 1)) % bul.length;
      ciz();
      e.preventDefault();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (bul[s]) sec(bul[s]);
    } else if (e.key === 'Escape' && bul.length) {
      bul = [];
      ciz();
      e.stopPropagation();
    }
  };
  i.onblur = () => {
    if (!al() && bul.length && i.value.trim()) uyari.textContent = cev('Listeden bir yer seçin.');
    bul = [];
    ciz();
  };
  const ac = h(
      'button',
      { type: 'button', className: 'listeac', 'aria-expanded': 'false', 'aria-label': cev`${ad}: listeden seç` },
      cev('Listeden seç'),
    ),
    kap = h('div', {});
  ac.onclick = () => {
    const v = !kap.firstChild;
    kap.replaceChildren(...(v ? [listeden(ad, sec)] : []));
    ac.setAttribute('aria-expanded', String(v));
    if (v) kap.querySelector('select').focus();
  };
  return h(
    'div',
    { className: 'alan yer' },
    h('div', { className: 'yerbas' }, h('label', { htmlFor: id }, ad), ac),
    i,
    l,
    uyari,
    kap,
  );
}
function secim(ad, deger, liste, koy) {
  const id = 's' + ++no,
    s = h(
      'select',
      { id },
      liste.map(([v, t]) => new Option(t, v)),
    );
  s.value = deger;
  s.onchange = () => {
    koy(+s.value);
    degis();
  };
  return h('div', { className: 'alan' }, h('label', { htmlFor: id }, ad), s);
}
const SAATLER = Array.from({ length: 48 }, (_, i) => [i / 2, saatYaz(i / 2)]);
const saatAlani = (ad, k, a) => secim(ad, k[a], SAATLER, v => (k[a] = v)),
  parkAlani = k =>
    secim(
      cev('Park payı, her yolculukta'),
      k.park,
      [0, 5, 10, 15, 20].map(v => [v, v ? cev`${v} dk` : cev('ekleme')]),
      v => (k.park = v),
    );
function ikili(ad, liste, deger, koy) {
  const d = h('div', { className: 'ikili', role: 'group', 'aria-label': ad });
  d.append(
    ...liste.map(([v, t]) =>
      h(
        'button',
        {
          type: 'button',
          'aria-pressed': String(v === deger),
          on: {
            click: e => {
              for (const x of d.children) x.setAttribute('aria-pressed', String(x === e.currentTarget));
              koy(v);
            },
          },
        },
        t,
      ),
    ),
  );
  return d;
}
const aracAlani = (k, sonra, ad = cev('Ulaşım türü')) =>
  ikili(
    ad,
    ['araba', 'toplu'].map(a => [a, aracAd(a)]),
    k.arac,
    v => {
      k.arac = v;
      sonra?.();
      degis();
    },
  );
function sureAlani(ad, al, koy) {
  const id = 'r' + ++no,
    b = B(cev`${al()} dakika`),
    i = h('input', { id, type: 'range', min: 10, max: 120, step: 5 });
  i.value = al();
  i.oninput = () => {
    koy(+i.value);
    b.textContent = cev`${al()} dakika`;
    i.setAttribute('aria-valuetext', b.textContent);
    degis();
  };
  return h('div', { className: 'alan' }, h('label', { htmlFor: id }, ad, ' ', b), i);
}
function kisiKarti(k, i) {
  const oz = h('summary'),
    park = h('div', {}, parkAlani(k)),
    ozet = () => {
      park.hidden = k.arac !== 'araba';
      oz.textContent = cev`İşte ${saatYaz(k.varis)}, çıkış ${saatYaz(k.cikis)}, haftada ${k.gun} gün`;
    },
    d = h(
      'details',
      { on: { change: ozet } },
      oz,
      h(
        'div',
        { className: 'izgara' },
        saatAlani(cev('İşe varış'), k, 'varis'),
        saatAlani(cev('İşten çıkış'), k, 'cikis'),
        secim(
          cev('Haftada gün'),
          k.gun,
          [1, 2, 3, 4, 5, 6, 7].map(v => [v, v]),
          v => (k.gun = v),
        ),
        park,
      ),
    );
  ozet();
  return h(
    'fieldset',
    {},
    h('legend', { className: g.is === 'iki' ? '' : 'gizli' }, kisiAd(i)),
    yerAlani(
      cev('İş, okul ya da hedef'),
      () => k.is,
      y => (k.is = y),
    ),
    aracAlani(k, ozet),
    g.is !== 'tasin' &&
      sureAlani(
        cev('Tek yön en çok'),
        () => k.sinir,
        v => (k.sinir = v),
      ),
    d,
    yerAlani(
      g.is === 'tasin' ? cev('Şu an oturduğunuz yer') : cev('Şu an oturduğu yer (isteğe bağlı)'),
      () => k.ev,
      y => (k.ev = y),
      g.is === 'tasin' ? undefined : cev('Kazanılan saati görmek için'),
    ),
  );
}
const haftaAlani = () =>
  secim(cev('Yılda çalışılan hafta'), g.hafta, Array.from({ length: 53 }, (_, i) => [i, i]).slice(20), v => (g.hafta = v));
function formCiz() {
  const k = g.kisi[0],
    z = g.kisi[1];
  $('#planform').replaceChildren(
    ...{
      iki: () => [kisiKarti(k, 0), kisiKarti(z, 1), haftaAlani()],
      yakin: () => [kisiKarti(k, 0), haftaAlani()],
      tasin: () => [
        kisiKarti(k, 0),
        yerAlani(
          cev('Düşündüğünüz yeni yer'),
          () => g.yeni,
          y => (g.yeni = y),
        ),
        haftaAlani(),
      ],
      kac: () => {
        const p = h('div', { hidden: k.arac !== 'araba' }, parkAlani(k));
        return [
          evAlani(cev('Nereden çıkıyorsunuz?')),
          isAlani(cev('Nereye gideceksiniz?')),
          aracAlani(k, () => (p.hidden = k.arac !== 'araba')),
          h('div', { className: 'izgara' }, saatAlani(cev('Orada olma saati'), k, 'varis'), p),
        ];
      },
      arac: () => [
        evAlani(cev('Nereden çıkıyorsunuz?')),
        isAlani(cev('Nereye gideceksiniz?')),
        h('div', { className: 'izgara' }, saatAlani(cev('Orada olma saati'), k, 'varis'), parkAlani(k)),
      ],
      bulus: () => [
        evAlani(cev('Siz nereden çıkıyorsunuz?')),
        aracAlani(k, null, cev('Sizin ulaşım türünüz')),
        yerAlani(
          cev('Arkadaşınız nereden çıkıyor?'),
          () => z.ev,
          y => (z.ev = y),
        ),
        aracAlani(z, null, cev('Arkadaşınızın ulaşım türü')),
        saatAlani(cev('Yola çıkış saati'), k, 'cikis'),
        h('p', { className: 'kucuk' }, cev('Nerede buluşulsun?')),
        ikili(
          cev('Nerede buluşulsun?'),
          [
            ['bilinen', cev('Bilinen yerler')],
            ['semt', cev('Semtler')],
          ],
          g.bulusTur,
          v => {
            g.bulusTur = v;
            degis();
          },
        ),
      ],
      sure: () => [
        evAlani(cev('Nereden çıkıyorsunuz?')),
        aracAlani(k),
        sureAlani(
          cev('En çok'),
          () => g.dk,
          v => (g.dk = v),
        ),
        saatAlani(cev('Yola çıkış saati'), k, 'cikis'),
      ],
    }[g.is](),
  );
}
const evAlani = ad =>
    yerAlani(
      ad,
      () => g.kisi[0].ev,
      y => (g.kisi[0].ev = y),
    ),
  isAlani = ad =>
    yerAlani(
      ad,
      () => g.kisi[0].is,
      y => (g.kisi[0].is = y),
    );

// ---------- açma, kapama ----------
export function gorevKur() {
  $('#isler').replaceChildren(
    ...Object.entries(ISLER).map(([k, [ad, alt]]) =>
      h('li', {}, h('button', { type: 'button', 'data-is': k, on: { click: () => gorevAc(k) } }, B(ad), h('span', {}, alt))),
    ),
  );
  $('#menu').onclick = $('#planmenu').onclick = menuAc;
  $('#planform').onsubmit = e => e.preventDefault();
  $('#plandon').onclick = async () => {
    const sec = g.sec;
    gorevAc(g.is, sec);
    await hesapla();
    sonucaGit();
  };
  $('#plangit').onclick = sonucaGit;
  $('#plan').addEventListener('scroll', sonucGorunur, { passive: true });
  $('#planharita').onclick = () => haritada(!document.body.classList.contains('haritada'));
}
// klavye ve ekran okuyucu da sonuca gider
function sonucaGit() {
  $('#plansonuc').scrollIntoView({ behavior: az ? 'auto' : 'smooth' });
  sonucOdak();
}
function sonucOdak() {
  const b = $('#plansonuc h3, #plansonuc h4, #plansonuc p');
  if (!b) return;
  b.tabIndex = -1;
  b.focus({ preventScroll: true });
}
// "sonuca git" düğmesi yalnız sonucun başı ekranın altındayken durur
function sonucGorunur() {
  $('#plangit').classList.toggle('gerek', $('#plansonuc').getBoundingClientRect().top > innerHeight - 160);
}
function haritada(v) {
  document.body.classList.toggle('haritada', v);
  $('#planharita').textContent = v ? cev('Ayarlara dön') : cev('Haritayı gör');
  $('#planharita').setAttribute('aria-pressed', String(v));
  $('#plan').scrollTop = 0;
}
export function menuAc() {
  if (st.kip !== 'trafik') kipSec('trafik', true); // paneli de kapatır (evBirak)
  oynat(false);
  $('#giris').hidden = false;
  $('#giris').classList.remove('git');
  document.body.classList.add('acilis');
  $('#isbas').focus({ preventScroll: true });
}
export function gorevAc(is, sec = null) {
  g.is = is;
  g.kisi = girdi[KUME[is]] ||= [yeniKisi(), yeniKisi()];
  if (KUME[is] === 'yol' && girdi.ev && !g.kisi[0].is && !g.kisi[0].ev) {
    g.kisi[0].is = girdi.ev[0].is;
    g.kisi[0].ev = girdi.ev[0].ev;
  }
  g.sec = sec;
  st.gizli = true;
  if (location.hash)
    try {
      history.replaceState(null, '', location.href.split('#')[0]);
    } catch {
      /* gömülü sayfada izin yok */
    }
  girisKapat();
  if (st.kapali) kapaliKoy(0);
  if (st.olcu !== 'trafik') olcuSec('trafik');
  kipSec('semt', true);
  oynat(false);
  st.ev = { plan: true, is: [], sinir: 0, sec: haritadanSec };
  olcuRenk();
  document.body.classList.add('evde', 'planda');
  haritada(false);
  $('#plan').hidden = false;
  $('#planbas').textContent = ISLER[is][0];
  $('#plansoz').textContent = {
    iki: cev('Her kişi için gideceği yeri ve kabul ettiği süreyi seçin. İkisine de sığan semtleri sıralayalım.'),
    yakin: cev('İşinizi ve kabul ettiğiniz süreyi seçin. Sabah gidişi ve akşam dönüşü sığan semtleri sıralayalım.'),
    tasin: cev('İşinizi, şimdiki evinizi ve düşündüğünüz yeri seçin.'),
    kac: cev('Nerede, saat kaçta olmanız gerektiğini seçin.'),
    arac: cev('İki yeri ve orada olmanız gereken saati seçin. Sabah ve akşam farkı sonuca yansır.'),
    bulus: cev('Aynı saatte yola çıktığınız varsayılır.'),
    sure: cev('Çıkış yerinizi ve süreyi seçin.'),
  }[is];
  formCiz();
  boya([], [], []);
  uc(1.5, 1, 52, 0.9, 0.2, 2);
  hesapla();
  $('#planbas').focus({ preventScroll: true });
}
// Escape: önce seçim, sonra menü
export function gorevKac() {
  if (!st.ev?.plan) return false;
  if (g.sec) {
    g.sec = null;
    hesapla();
  } else menuAc();
  return true;
}
function haritadanSec(s) {
  if (!['iki', 'yakin'].includes(g.is) || !kisiler().every(k => k.is)) return;
  g.sec = s;
  hesapla();
}
// ---------- harita: sarı = ilk sıradakiler, mavi = sığan ötekiler, koyu = sığmayan ----------
function boya(isler, uygun, ilk) {
  const U = new Set(uygun),
    L = new Set(ilk);
  st.ev.is = isler;
  ortak.semt.forEach((s, i) => {
    s.boy = L.has(s) ? 1 : U.has(s) ? 0.32 : 0;
    ortak.G.semtR.array[i] = L.has(s) ? 1000 : 900;
    ortak.G.semtS.array[i] = s === g.sec ? 1 : 0;
  });
  ortak.G.semtR.needsUpdate = ortak.G.semtS.needsUpdate = true;
  const et = [...isler, ...ilk].slice(0, st.semE.length);
  st.semE.forEach((q, i) => {
    const k = et[i];
    q.sem = null;
    q.ev = k && !isler.includes(k) ? k : null;
    q.ad = k ? k.ad : '';
    q.e.textContent = q.ad;
    q.e.classList.toggle('isyeri', isler.includes(k));
    q.e.classList.toggle('oneri', !!q.ev);
    q.e.classList.remove('kisa');
    q.kisa = q.ev && !g.sec; // adı sığmazsa haritada yalnız sıra numarası kalır
    if (q.kisa) q.e.dataset.no = i - isler.length + 1;
    else delete q.e.dataset.no;
    q.en = 0;
    if (k) {
      q.x = k.x;
      q.y = k.y;
    }
  });
}
function kamera(L, enAz = 1) {
  if (!L.length) return;
  const X = L.map(q => q.x),
    Y = L.map(q => q.y),
    a = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)],
    t = innerWidth < 760,
    uz = Math.min(75, Math.max((t ? 46 : 34) * enAz, Math.hypot(a[1] - a[0], a[3] - a[2]) * (t ? 2.6 : 1.8)));
  uc((a[0] + a[1]) / 2, (a[2] + a[3]) / 2 + (t ? uz / 23 : 0), uz, 0.85, 0.2, 1.6);
}
const LEJANT = () =>
  h(
    'p',
    { className: 'planlej' },
    h('i', { className: 'ilk' }),
    cev('ilk sıradakiler'),
    h('i', { className: 'sigan' }),
    cev('sığan öteki semtler'),
  );

// ---------- hesap ----------
async function hazirla(benim) {
  if (!plan) {
    const ag = ortak.ag;
    plan = new Plan({
      ag,
      W: (ortak.W0 ||= ag.sureler(0)),
      WY: (WYS[0] ||= ag.sureler(0, ortak.d.hy)),
      ileri: ortak.tp,
      geri: ortak.tpTers(),
    });
  }
  let son = performance.now();
  for (const s of ortak.semt) {
    plan.kapi(s);
    if (performance.now() - son > 150) {
      await nefes();
      if (benim !== sira) return false;
      son = performance.now();
    }
  }
  return true;
}
async function hesapla() {
  clearTimeout(bekle);
  const benim = ++sira,
    k = g.kisi[0],
    gerek = {
      iki: [k.is, g.kisi[1].is],
      yakin: [k.is],
      tasin: [k.is, k.ev, g.yeni],
      kac: [k.ev, k.is],
      arac: [k.ev, k.is],
      bulus: [k.ev, g.kisi[1].ev],
      sure: [k.ev],
    }[g.is];
  const S = $('#plansonuc');
  if (!gerek.every(Boolean)) {
    S.replaceChildren();
    $('#planharita').hidden = $('#plangit').hidden = true;
    boya(gerek.filter(Boolean), [], []);
    return;
  }
  if (!plan || !ortak.semt.at(-1).kapi) S.replaceChildren(h('p', {}, cev('Hesaplanıyor…')));
  await nefes();
  if (benim !== sira || !(await hazirla(benim))) return;
  const ic = { iki: ortakYaz, yakin: ortakYaz, tasin: tasinYaz, kac: kacYaz, arac: aracYaz, bulus: bulusYaz, sure: sureCevap }[
    g.is
  ]();
  const odak = S.contains(document.activeElement) && document.activeElement.textContent;
  S.replaceChildren(...ic.flat().filter(Boolean));
  if (odak !== false) {
    const b = [...S.querySelectorAll('button')].find(q => q.textContent === odak);
    if (b) b.focus({ preventScroll: true });
    else sonucOdak();
  }
  $('#plangit').hidden = false;
  $('#plangit').textContent = `${$('#plansonuc .cevap')?.textContent.replace(/\.$/, '') || cev('Sonuç hazır')} ↓`;
  sonucGorunur();
  $('#planharita').hidden = false;
}
const ayni = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 0.3;

const YAKIN = 0.8, // km, kuş uçuşu
  yurur = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < YAKIN,
  // araba süresi verilen yerlerden çevresinde ölçüm olmayanlar
  olcumUyari = (yerler, K) => {
    const L = K.some(k => k.arac === 'araba') ? yerler.filter(y => y && azOlcum(ortak.ag, y)) : [];
    return (
      L.length > 0 &&
      h(
        'p',
        { className: 'asan' },
        cev`Çevresinde araç ölçümü yok denecek kadar az, süresine güvenmeyin: ${[...new Set(L.map(y => y.ad))].join(', ')}.`,
      )
    );
  };
// ---------- 1 ve 2: nerede yaşanabilir ----------
function ortakYaz() {
  const K = kisiler(),
    R = plan.satirlar(K, ortak.semt),
    U = sirala(R, K, K.length > 1 ? g.olcut : 'toplam'),
    L = seyrelt(U, 5),
    isler = K.map(k => k.is),
    sec = g.sec && R.find(r => r.yer === g.sec);
  boya(
    isler,
    U.map(r => r.yer),
    [...(sec ? [sec.yer] : []), ...L.map(r => r.yer).filter(y => y !== g.sec)].slice(0, 5),
  );
  if (!sec) kamera([...isler, ...L.map(r => r.yer)]);
  if (!U.length && !sec) return [...yokYaz(R, K), dayanak(K)];
  const sayi = cev`${U.length} semt`;
  return [
    h('h3', { className: 'cevap' }, B(sayi), K.length > 1 ? cev(' ikisinin de süresine sığıyor.') : cev(' sürenize sığıyor.')),
    K.length > 1 && [
      ikili(
        cev('Neye göre sıralansın?'),
        [
          ['toplam', cev('En az toplam yol')],
          ['enuzun', cev('En uzun yolu kısalt')],
          ['denge', cev('Dengeli dağıt')],
        ],
        g.olcut,
        v => {
          g.olcut = v;
          g.sec = null;
          hesapla();
        },
      ),
      h(
        'p',
        { className: 'kucuk' },
        {
          toplam: cev('İki kişinin haftada yolda geçirdiği toplam süre en az olsun. Bir kişinin yolu uzun kalabilir.'),
          enuzun: cev('En uzun tek yolculuk, kimin olursa olsun, en kısa olsun.'),
          denge: cev('İki kişinin yol süreleri birbirine yakın olsun; ikisini de uzağa atan yerler öne geçmesin.'),
        }[g.olcut],
      ),
    ],
    sec ? secilenYaz(sec, K) : L.length && listeYaz(L, K),
    !sec && olcumUyari([...L.map(r => r.yer), ...isler], K),
    !sec && zamanYaz(L[0], K),
    LEJANT(),
    h(
      'p',
      { className: 'kucuk' },
      cev(
        'Sıralamadaki komşu semtlerin farkı küçüktür; ilk sırayı kesin sonuç saymayın. Kira hesapta yok; güvenilir açık verisi olmadan sayı göstermiyoruz.',
      ),
    ),
    dayanak(K),
  ];
}
const yonler = q => (q.some(v => v >= YOK) ? cev('uygun yol yok') : cev`gidiş ${Math.round(q[0])}, dönüş ${Math.round(q[1])} dk`);
function listeYaz(L, K) {
  return h(
    'ol',
    { className: 'sonuclar' },
    L.map(r =>
      h(
        'li',
        {},
        h(
          'button',
          {
            type: 'button',
            on: {
              click: () => {
                g.sec = r.yer;
                hesapla().then(() => $('#plansonuc .secilen h4')?.focus({ preventScroll: false }));
              },
            },
          },
          B(yerAd(r.yer)),
          ...r.s.map((q, i) =>
            h(
              'span',
              {},
              `${K.length > 1 ? kisiAd(i) + ': ' : ''}${yonler(q)}${yurur(r.yer, K[i].is) ? cev(', yürüme mesafesi') : ''}`,
            ),
          ),
        ),
      ),
    ),
  );
}
function secilenYaz(r, K) {
  const asan = r.s.map((q, i) => Math.ceil(Math.max(...q) - 1e-9) - K[i].sinir);
  return h(
    'div',
    { className: 'secilen' },
    h('h4', { tabIndex: -1 }, yerAd(r.yer)),
    K.map((k, i) => {
      const q = r.s[i],
        var_ = q.every(v => v < YOK),
        kotu = k.arac === 'araba' && var_ && plan.sureler(k, [r.yer], true)[0];
      return h(
        'p',
        {},
        B(K.length > 1 ? `${kisiAd(i)}, ${aracAd(k.arac)}: ` : `${aracAd(k.arac)}: `),
        yonler(q) + '.',
        kotu && ' ' + cev`On günde bir yaşanan kötü günde gidiş ${Math.round(kotu[0])}, dönüş ${Math.round(kotu[1])} dk.`,
        var_ && asan[i] > 0 && h('span', { className: 'asan' }, ' ' + cev`Sınırı ${asan[i]} dk aşıyor.`),
      );
    }),
    olcumUyari([r.yer, ...K.map(k => k.is)], K),
    zamanYaz(r, K),
    h(
      'div',
      { className: 'dugmeler' },
      K.map(
        (k, i) =>
          r.s[i].every(v => v < YOK) &&
          !yurur(r.yer, k.is) &&
          h(
            'button',
            { type: 'button', on: { click: () => yoluGoster(r.yer, k.is, k.varis - 0.5, k.arac) } },
            K.length > 1 ? `${kisiAd(i)}: ${yolDugme(k.arac)}` : yolDugme(k.arac),
          ),
      ),
      h(
        'button',
        {
          type: 'button',
          on: {
            click: () => {
              g.sec = null;
              hesapla();
            },
          },
        },
        cev('Listeye dön'),
      ),
    ),
  );
}
// hiçbir yer sığmayınca: hangi koşul, ne kadar değişmeli
function yokYaz(R, K) {
  const D = K.map(k => plan.sureler({ ...k, arac: k.arac === 'araba' ? 'toplu' : 'araba' }, ortak.semt)),
    O = gevset(R, K, D),
    enCok = 120,
    uygula = f => () => {
      f();
      formCiz();
      hesapla();
      $('#planbas').focus({ preventScroll: true });
    },
    sat = (metin, f) => h('li', {}, f ? h('button', { type: 'button', on: { click: uygula(f) } }, metin) : metin);
  return [
    h('h3', { className: 'cevap' }, cev('Bu koşullara sığan semt yok.')),
    h(
      'p',
      {},
      O.length
        ? cev('Şunlardan biri değişirse en az bir semt sığıyor:')
        : cev('Seçilen saatte ve araçla uygun yol bulunamadı. Saati ya da ulaşım türünü değiştirin.'),
    ),
    h(
      'ul',
      { className: 'oneriler' },
      O.map(o => {
        const yuvarla = v => Math.ceil(v / 5) * 5;
        if (o.tur === 'sinir') {
          const s = yuvarla(o.sinir);
          return sat(
            cev`${kisiAd(o.kisi)}: tek yön süre ${K[o.kisi].sinir} yerine ${o.sinir} dakika olursa ${yerAd(o.yer)} sığar.`,
            s <= enCok && (() => (K[o.kisi].sinir = s)),
          );
        }
        if (o.tur === 'ikisi')
          return sat(
            cev`İkisinin de süresi ${o.ek} dakika uzarsa ${yerAd(o.yer)} sığar.`,
            K.every(k => yuvarla(k.sinir + o.ek) <= enCok) && (() => K.forEach(k => (k.sinir = yuvarla(k.sinir + o.ek)))),
          );
        const a = K[o.kisi].arac === 'araba' ? 'toplu' : 'araba';
        return sat(cev`${kisiAd(o.kisi)}: ulaşım “${aracAd(a)}” olursa ${o.adet} semt sığar.`, () => (K[o.kisi].arac = a));
      }),
    ),
    h('p', { className: 'kucuk' }, cev('Bir satıra dokunursanız koşul değişir.')),
  ];
}
// ---------- zaman maliyeti ----------
function zamanYaz(r, K) {
  if (!r) return null;
  const t = K.map((k, i) => {
      const yeni = r.s[i],
        eski = k.ev && plan.sureler(k, [k.ev])[0];
      return [k, yeni, eski];
    }),
    P = t
      .map(([k, yeni, eski], i) => {
        if (yeni.some(v => v >= YOK)) return null;
        if (eski && eski.some(v => v >= YOK))
          return h('p', {}, cev`${kisiAd(i)}: şimdiki evden bu araçla uygun yol bulunamadı, karşılaştırma yapılamıyor.`);
        return zamanTablo(k, yeni, eski, r.yer, K.length > 1 ? kisiAd(i) : '');
      })
      .filter(Boolean),
    iki = t.length > 1 && t.every(([, y, e]) => e && [...y, ...e].every(v => v < YOK));
  if (!P.length) return null;
  const top =
    iki && t.reduce((m, [k, y, e]) => m + (belirsiz(y, e) ? 0 : zaman(e, k.gun, g.hafta).yil - zaman(y, k.gun, g.hafta).yil), 0);
  return h(
    'div',
    { className: 'zaman' },
    h('h4', {}, cev`Zaman maliyeti: ${r.yer.ad}`),
    iki &&
      Math.round(top) !== 0 &&
      h(
        'p',
        {},
        t.some(([, y, e]) => belirsiz(y, e))
          ? cev('Belirgin farkı olanların toplamı: yılda ')
          : cev('İki kişinin toplamı: yılda '),
        B(cev`yaklaşık ${tl(Math.abs(top))} saat`),
        top > 0 ? cev(' kazanç.') : cev(' kayıp.'),
      ),
    ...P,
    !K.every(k => k.ev) &&
      h('p', { className: 'kucuk' }, cev('Kazanılan ya da kaybedilen saati görmek için yukarıda şu an oturulan yeri yazın.')),
  );
}
function zamanTablo(k, yeni, eski, yer, ad) {
  const Y = zaman(yeni, k.gun, g.hafta),
    E = eski && zaman(eski, k.gun, g.hafta),
    f = E && Math.round(E.yil) - Math.round(Y.yil),
    kucuk = E && belirsiz(yeni, eski),
    gun = k.gun * g.hafta,
    saat = v => cev`${tl(v)} saat`,
    fk = (v, yaz) => (Math.round(v) ? (v > 0 ? '−' : '+') + yaz(Math.abs(v)) : '0'),
    sat = (b, a, yaz) =>
      h(
        'tr',
        {},
        h('th', { scope: 'row' }, b),
        E && h('td', {}, yaz(E[a])),
        h('td', {}, yaz(Y[a])),
        E && h('td', {}, fk(Math.round(E[a]) - Math.round(Y[a]), yaz)),
      );
  return h(
    'div',
    {},
    E &&
      h(
        'p',
        { className: 'kazanc' },
        ad && ad + ': ',
        kucuk
          ? cev`belirgin fark yok (yılda ${tl(Math.abs(f))} saat; hesabımız bu kadar küçük farkı ayırt edemez).`
          : [
              B(cev`yılda yaklaşık ${tl(Math.abs(f))} saat ${f > 0 ? cev('kazanır') : cev('kaybeder')}`),
              cev`, yani ${tl(Math.abs(f) / 24, 1)} tam gün. Yılda ${gun} iş günü sayıldı.`,
            ],
      ),
    h(
      'table',
      {},
      h('caption', { className: E ? 'gizli' : '' }, `${ad ? ad + ', ' : ''}${cev`yılda ${gun} iş günü`}`),
      E &&
        h(
          'thead',
          {},
          h(
            'tr',
            {},
            h('td'),
            h('th', { scope: 'col' }, cev('Şimdi')),
            h('th', { scope: 'col' }, yer.ad),
            h('th', { scope: 'col' }, cev('Fark')),
          ),
        ),
      h('tbody', {}, sat(cev('Günde'), 'gun', sureYaz), sat(cev('Haftada'), 'hafta', sureYaz), sat(cev('Yılda'), 'yil', saat)),
    ),
  );
}
function tasinYaz() {
  const k = g.kisi[0],
    [e, y] = plan.sureler(k, [k.ev, g.yeni]);
  boya([k.is, k.ev, g.yeni], [], []);
  kamera([k.is, k.ev, g.yeni]);
  if (ayni(k.ev, g.yeni)) return [h('p', {}, cev('İki yer aynı. Başka bir yer seçin.'))];
  if ([...e, ...y].some(v => v >= YOK))
    return [
      h('h3', { className: 'cevap' }, cev('Karşılaştırma yapılamıyor.')),
      h(
        'p',
        {},
        cev`${yerAd(e.some(v => v >= YOK) ? k.ev : g.yeni)} ile hedef arasında bu saatte ve araçla uygun yol bulunamadı.`,
      ),
      dayanak([k]),
    ];
  return [
    h('h3', { className: 'cevap' }, yerAd(g.yeni)),
    h('p', {}, cev('Şimdi: '), yonler(e), h('br'), cev('Yeni yer: '), yonler(y)),
    zamanTablo(k, y, e, g.yeni, ''),
    olcumUyari([k.is, k.ev, g.yeni], [k]),
    dayanak([k]),
  ];
}
// ---------- 4: kaçta çıkmalı ----------
function kacYaz() {
  if (yurur(g.kisi[0].ev, g.kisi[0].is)) return [h('h3', { className: 'cevap' }, cev('Bu iki yer yürüme mesafesinde.'))];
  const k = g.kisi[0],
    t = plan.sureler(k, [k.ev])[0][0],
    kotu = k.arac === 'araba' ? plan.sureler(k, [k.ev], true)[0][0] : 0;
  boya([k.ev, k.is], [], []);
  kamera([k.ev, k.is]);
  if (t >= YOK) return [h('h3', { className: 'cevap' }, cev('Bu saatte ve araçla uygun yol bulunamadı.')), dayanak([k])];
  const cik = m => saatYaz(Math.floor(k.varis * 60 - m) / 60);
  return [
    h('h3', { className: 'cevap' }, kotu ? cev('Kötü güne de yetişmek için ') : cev('En geç çıkış '), B(cik(Math.max(t, kotu)))),
    kotu
      ? h(
          'p',
          {},
          cev`Ortalama bir günde yol ${Math.round(t)} dakika; ${cik(t)} çıkışı yeter, ama günlerin yaklaşık yarısında geç kalırsınız. On günde bir yaşanan kötü günde yol ${Math.round(Math.max(t, kotu))} dakika.`,
        )
      : h(
          'p',
          {},
          cev`Yol yaklaşık ${Math.round(t)} dakika: yürüme, ortalama bekleme ve aktarma dahil. Kötü gün için toplu taşıma verimiz yok; kendi payınızı ekleyin.`,
        ),
    olcumUyari([k.ev, k.is], [k]),
    haritaDugme(k.ev, k.is, k.varis - 0.5, k.arac),
    dayanak([k]),
  ];
}
const yolDugme = a => (a === 'araba' ? cev('Yolu haritada gör') : cev('Haritada gör, otomobille yan yana'));
const haritaDugme = (a, z, s, arac = 'araba') =>
  h(
    'div',
    { className: 'dugmeler' },
    h('button', { type: 'button', on: { click: () => yoluGoster(a, z, s, arac) } }, yolDugme(arac)),
  );
// ---------- 5: otomobil mi toplu taşıma mı ----------
function aracYaz() {
  if (yurur(g.kisi[0].ev, g.kisi[0].is)) return [h('h3', { className: 'cevap' }, cev('Bu iki yer yürüme mesafesinde.'))];
  const k = g.kisi[0],
    [a, t] = ['araba', 'toplu'].map(arac => plan.sureler({ ...k, arac }, [k.ev])[0][0]),
    mx = Math.max(...[a, t].filter(v => v < YOK), 1),
    bas =
      t >= YOK
        ? cev('Toplu taşımayla uygun yol bulunamadı.')
        : Math.abs(a - t) < Math.max(5, 0.1 * Math.max(a, t))
          ? cev('Süreler birbirine yakın.')
          : a < t
            ? cev`Otomobil yaklaşık ${Math.round(t - a)} dakika kısa.`
            : cev`Toplu taşıma yaklaşık ${Math.round(a - t)} dakika kısa.`;
  boya([k.ev, k.is], [], []);
  kamera([k.ev, k.is]);
  return [
    h('h3', { className: 'cevap' }, bas),
    h(
      'ul',
      { className: 'cubuklar' },
      [
        ['araba', a],
        ['toplu', t],
      ].map(([n, v]) =>
        h(
          'li',
          {},
          h('span', {}, aracAd(n)),
          B(v >= YOK ? '–' : cev`${Math.round(v)} dk`),
          h('i', { className: n, style: `width:${v >= YOK ? 0 : (v / mx) * 100}%` }),
        ),
      ),
    ),
    !k.park &&
      h(
        'p',
        {},
        cev('Otomobil süresinde park arama yok; bu, karşılaştırmayı otomobil lehine çevirir. Yukarıdan pay ekleyebilirsiniz.'),
      ),
    olcumUyari([k.ev, k.is], [{ arac: 'araba' }]),
    haritaDugme(k.ev, k.is, k.varis - 0.5, 'toplu'),
    dayanak([
      { ...k, arac: 'araba' },
      { ...k, arac: 'toplu' },
    ]),
  ];
}
// ---------- 3: buluşma (haritadaki mevcut hesap) ----------
function bulusYaz() {
  const [k, z] = g.kisi;
  boya([k.ev, z.ev], [], []);
  kamera([k.ev, z.ev]);
  if (ayni(k.ev, z.ev)) return [h('p', {}, cev('İki yer aynı. Başka bir yer seçin.'))];
  const K = [k, z].map(q => ({ is: q.ev, arac: q.arac, varis: 9, cikis: k.cikis, park: 0 })),
    bilinen = g.bulusTur === 'bilinen',
    gece = k.cikis >= 21.5 || k.cikis < 9,
    R = plan
      .satirlar(K, bilinen ? ortak.bilinen.filter(y => (gece ? ['meydan', 'iskele'] : BULUS).includes(y.tur)) : ortak.semt)
      .map(r => ({ yer: r.yer, s: r.s.map(q => q[1]) })),
    puan = r => Math.max(...r.s) + (r.s[0] + r.s[1]) * 0.12,
    L = seyrelt(
      R.filter(r => r.s.every(v => v < YOK) && [k.ev, z.ev].every(e => !ayni(e, r.yer))).sort((p, q) => puan(p) - puan(q)),
      5,
    );
  boya(
    [k.ev, z.ev],
    [],
    L.map(r => r.yer),
  );
  if (!L.length) return [h('h3', { className: 'cevap' }, cev('Uygun yol bulunamadı.'))];
  kamera([k.ev, z.ev, ...L.map(r => r.yer)], 0.35);
  return [
    h('h3', { className: 'cevap' }, cev('En uygun buluşma yeri: '), B(yerAd(L[0].yer)), '.'),
    h(
      'ol',
      { className: 'sonuclar' },
      L.map(r =>
        h(
          'li',
          { className: 'duz' },
          B(yerAd(r.yer)),
          h('span', {}, cev`Siz ${Math.round(r.s[0])}, arkadaşınız ${Math.round(r.s[1])} dk`),
        ),
      ),
    ),
    olcumUyari([k.ev, z.ev, ...L.map(r => r.yer)], K),
    gece && bilinen && h('p', { className: 'kucuk' }, cev('Bu saatte yalnız meydan ve iskeleler önerilir.')),
    h(
      'p',
      { className: 'kucuk' },
      cev('Sıralama, geç kalanın en erken vardığı yere göredir. Açılış saati ve park yeri bilgisi yok.'),
    ),
    dayanak(K),
  ];
}
// ---------- 7: belirli sürede nereler ----------
function sureCevap() {
  const k = { ...g.kisi[0], is: g.kisi[0].ev, park: 0 },
    R = plan.sureler(k, ortak.semt).map((q, i) => [q[1], ortak.semt[i]]),
    B_ = ortak.bilinen.filter(y => y.tur !== 'semt'),
    Y = plan
      .sureler(k, B_)
      .map((q, i) => [q[1], B_[i]])
      .filter(r => r[0] <= g.dk && !yurur(r[1], k.is))
      .sort((p, q) => p[0] - q[0]),
    U = R.filter(r => r[0] <= g.dk).sort((p, q) => q[0] - p[0]),
    L = seyrelt(
      U.map(r => ({ yer: r[1], dk: r[0] })),
      5,
      4,
    ),
    kisi = k.arac === 'araba' && ortak.ag.kisi(ortak.ag.ulas(plan.kapi(k.is), plan.W, false, [k.cikis, 1]).T, g.dk);
  boya(
    [k.is],
    U.map(r => r[1]),
    L.map(r => r.yer),
  );
  kamera([k.is, ...U.map(r => r[1])]);
  return [
    h('h3', { className: 'cevap' }, cev`${g.dk} dakikada `, B(cev`${U.length} semt`)),
    kisi && h('p', {}, cev`Bu alanda yaklaşık ${nufusYaz(kisi)} kişi oturuyor.`),
    L.length > 0 && [
      h('p', {}, cev('Varılan en uzak semtlerden bazıları:')),
      h(
        'ol',
        { className: 'sonuclar' },
        L.map(r => h('li', { className: 'duz' }, B(yerAd(r.yer)), h('span', {}, cev`${Math.round(r.dk)} dk`))),
      ),
    ],
    Y.length > 0 &&
      h(
        'details',
        { className: 'bilinenler' },
        h('summary', {}, cev`Bu sürede varılan ${Y.length} bilinen yer`),
        h(
          'ul',
          {},
          Y.map(r => h('li', {}, r[1].ad, h('span', {}, cev`${Math.round(r[0])} dk`))),
        ),
      ),
    h(
      'p',
      { className: 'planlej' },
      h('i', { className: 'ilk' }),
      cev('listedekiler'),
      h('i', { className: 'sigan' }),
      cev('ulaşılan öteki semtler'),
    ),
    olcumUyari([k.is, ...L.map(r => r.yer)], [k]),
    dayanak([k]),
  ];
}
// ---------- neye dayanıyor ----------
function dayanak(K) {
  const ar = K.some(k => k.arac === 'araba'),
    to = K.some(k => k.arac === 'toplu'),
    li = (tur, m) => h('li', {}, h('b', { className: 'tur' }, tur), ' ', m);
  return h(
    'details',
    { className: 'dayanak' },
    h('summary', {}, cev('Bu bir tahmindir, canlı trafik değildir. Neye dayanıyor?')),
    h(
      'ul',
      {},
      ar && li(cev('Ölçüm'), cev('İBB’nin yollarda saat saat ölçtüğü araç hızları, 2024 hafta içi ortalaması.')),
      to && li(cev('Tarife'), cev('İETT, Metro İstanbul ve vapur hatlarının durakları, sefer aralıkları ve süreleri, 2026.')),
      ar &&
        li(
          cev('Model'),
          cev(
            'Otomobil süresi, bu hızlarla ana yol ağındaki en kısa yoldur. Yol boyunca saat ilerler. Otoyol dışındaki yollar TomTom ortalamalarına göre ayarlandı.',
          ),
        ),
      to &&
        li(
          cev('Model'),
          cev(
            'Toplu taşıma süresine yürüme (toplam en çok 40 dakika), sefer aralığının yarısı kadar bekleme ve aktarma dahildir. Sabah evden işe, akşam işten eve ayrı hesaplanır.',
          ),
        ),
      to &&
        li(
          cev('Tahmin'),
          cev(
            'Otobüsün saate göre gecikmesi, aynı yoldaki araçların yavaşlamasından tahmin edilir. Gerçek varışlarla sınanmadı.',
          ),
        ),
      li(
        cev('Yok'),
        cev`Kira, minibüs, dolmuş, kavşak beklemesi ve ${cev(SEHIR.disarida)}. Park süresi yalnız siz eklerseniz var.`,
      ),
      li(cev('Gizlilik'), cev('Yazdığınız yerler bu sayfadan çıkmaz ve saklanmaz.')),
    ),
  );
}
// ---------- mevcut haritaya geçiş ----------
function yoluGoster(A, Z, saat, arac) {
  const varis = (saat + 0.5) % 24;
  if (arac === 'toplu') {
    // toplu taşımada harita gerçek çıkış saatini gösterir
    const t = plan.sureler({ is: Z, arac, varis, cikis: 18 }, [A])[0][0];
    if (t < YOK) saat = varis - t / 60;
  }
  saat = (saat + 24) % 24;
  const s = Math.floor(saat),
    en = (T, L) => L.reduce((m, [n, t]) => (T[n] + t < m[1] ? [n, T[n] + t] : m), [L[0][0], 1e9])[0],
    a = en(ortak.ag.ulasTers(plan.kapi(Z), plan.W[s]), plan.kapi(A)),
    z = en(ortak.ag.ulas(a, plan.W[s]).T, plan.kapi(Z));
  st.eskiGun = 'hici';
  evBirak();
  kipSec('erisim', true);
  sonKoy(null, true);
  orgKoy({ ...A, nokta: a }, true);
  sonKoy({ ...Z, nokta: z });
  st.planDon = [st.org.n, st.son.n, saat];
  ortak.varis = varis;
  $('#varis').value = varis;
  saatKoy(arac === 'toplu' ? saat : s + 0.5);
  oynat(false);
  yenidenHesapla();
  $('#kartbas').focus({ preventScroll: true });
}
