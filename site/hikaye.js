// Hikâyeler
import { cev } from './dil.js';
import { $, nufusYaz, az, ortak, st, tl } from './durum.js';
import { kapaliKoy } from './sureler.js';
import { ucusBasla, ucusBitir } from './ucus.js';
import { uc, bakis, buk } from './cizim.js';
import { kartCiz, saatKoy, oynat, gunSec, kipSec } from './panel.js';
import { OLCU, olcuSec } from './semtler.js';
import { evBirak } from './ev.js';
import { noktaYap, orgKoy, sonKoy, temizle } from './secim.js';
import { yilSon, sonYil, yilDa } from './indeks.js';
import { bayat, haftalar } from './zaman.js';

export let tur = -1;
export const yz = (g, s) => Math.round((1 - ortak.b.ozet[g][s][0]) * 100),
  git = (s, hiz = 7, bekle = 0) => {
    oynat(false);
    st.hiz = hiz;
    st.bekle = performance.now() + (az ? 0 : bekle);
    st.hedefSaat = s;
  };
export const taksim = () => {
  const y = ortak.yerler[0],
    w = ortak.ag.sureler(0),
    f = s => ortak.ag.kisiCevre(y.x * 1000, y.y * 1000, w, 30, [s + 0.5, 1]);
  return [f(4), f(18)];
};
const HIKAYE = [
  [
    cev('Aynı şehir, iki ayrı büyüklük'),
    () => {
      const [a, c] = taksim();
      return cev`Taksim’den çıkıp yarım saat gidin. Saat 04’te **${nufusYaz(a)}** kişinin oturduğu yere varırsınız, 18’de bu haritaya göre yalnız **${nufusYaz(c)}** kişinin. Renkler kaç dakikada varıldığını gösteriyor.`;
    },
    () => {
      gunSec('hici');
      sonKoy(null, true);
      orgKoy(ortak.yerler[0], true);
      kipSec('erisim', true);
      bakis('ana', 2.6);
      saatKoy(4.5);
      git(18.5, 2.4, 4200);
    },
  ],
  [
    cev('Şimdi haritayı dakikayla çizelim'),
    () =>
      cev('Her yer, Taksim’e kaç dakika uzaksa o kadar uzağa taşındı. Gece şehir büzülüyor, akşam şişiyor. ') +
      (az ? cev('Oynat düğmesine basıp bir günü izleyin.') : cev('Bir gün boyunca nefes alışını izleyin.')),
    () => {
      gunSec('hici');
      if (!st.org) orgKoy(ortak.yerler[0], true);
      kipSec('buk', true);
      buk(2.6);
      saatKoy(4.5);
      st.oynuyor = false;
      setTimeout(() => {
        if (tur === 1) oynat(!az);
      }, 2600);
    },
  ],
  [
    cev('Aynı yolda iki yolcu'),
    () => {
      const ag = ortak.ag,
        K = ag.kapi(ortak.yerler[1]),
        w = (ortak.W0 ||= ag.sureler(0)),
        f = s => Math.round(ag.enErken(ag.ulas(K, w, false, [s + 0.5, 1]).T, ag.kapi(ortak.yerler[2]))[0]);
      return cev`Sarı ışık Kadıköy’den Levent’e akşam 18’de çıkıyor: **${f(18)} dakika**. Mavi ışık gece 04’te: **${f(4)} dakika**. Hız, yol boyunca saatle birlikte değişiyor.`;
    },
    () => {
      gunSec('hici');
      kipSec('erisim', true);
      st.hedefSaat = null;
      st.oynuyor = false;
      saatKoy(18.5);
      sonKoy(null, true);
      orgKoy(ortak.yerler[1], true);
      sonKoy(ortak.yerler[2]);
      if (az) uc(1, 3, 22, 0.8, 0.2, 0);
      else {
        const bek = () => {
          if (tur !== 2) return;
          ortak.sure.filter(x => x).length === 24 ? ucusBasla() : setTimeout(bek, 200);
        };
        bek();
      }
    },
  ],
  [
    cev('Cuma namazında küçük bir nefes'),
    () => {
      const c = ortak.b.ozet.cum,
        f = i => Math.round((1 - c[i][0]) * 1000) / 10;
      return cev`Cuma günleri saat 13’te şehir **%${tl(f(13), 1)}** yavaş; bir saat önce %${tl(f(12), 1)}, bir saat sonra %${tl(f(14), 1)}. Fark küçük ama yalnız cuma var; diğer günler o saatte yavaşlamayı sürdürüyor.`;
    },
    () => {
      gunSec('cum');
      kipSec('trafik', true);
      bakis('bogaz', 2.6);
      git(13.5);
    },
  ],
  [
    cev('İftarda yollar boşalıyor'),
    () =>
      cev`2024 Ramazan’ında hafta içi saat 18’de şehir **%${yz('ramazan', 18)}** yavaştı. Saat 19’da, iftar vaktinde, **%${yz('ramazan', 19)}**. Sıradan bir hafta içi o saatte hâlâ %${yz('hici', 19)}.`,
    () => {
      gunSec('ramazan');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      if (st.saat > 18.5 || st.saat < 16) saatKoy(17.5);
      git(19.5);
    },
  ],
  [
    cev('Beş yılın en yavaş saati'),
    () =>
      cev`24 Ocak 2022, kar fırtınası. Saat 23’te şehir gece hızının **yarısından** azına düştü. O saatte yollar normalde bomboştur: sıradan bir hafta içi yavaşlama %${yz('hici', 23)}.`,
    () => {
      gunSec('kar');
      kipSec('trafik', true);
      bakis('bogaz', 2.6);
      if (st.saat < 12) saatKoy(17.5);
      git(23.4);
    },
  ],
  [
    cev('Şehrin sustuğu gün'),
    () => {
      const t = g => ortak.b.ozet[g].reduce((s, a) => s + a[1], 0);
      return cev`12 Nisan 2020, sokağa çıkma yasağı. Ölçülen araç sayısı 2024’ün sıradan bir hafta sonunun **%${Math.round((t('yasak') / t('hsonu')) * 100)}**’i kadar; beş yılın en boş günlerinden biri. Akşam trafiği hiç başlamadı.`;
    },
    () => {
      gunSec('yasak');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      git(18.5);
    },
  ],
  [
    cev('Akşam uzağa taşınan semtler'),
    () => {
      const m = ortak.semt.find(s => s.ad === 'Maslak');
      return cev`Her sütun bir semt. Gece 04’te Maslak’tan öteki semtlere yol ortalama **${Math.round(m.t[4])} dakika**, akşam 18’de **${Math.round(m.t[18])}**. Sütun yükseldikçe semt geceye göre daha çok uzaklaşıyor.`;
    },
    () => {
      gunSec('hici');
      st.semt = null;
      kipSec('semt');
      saatKoy(4.5);
      git(18.5, 3.2, 2400);
    },
  ],
  [
    cev('İki köprü birden kapansa'),
    () => {
      const k = ortak.ol.kap,
        n = ortak.semt.length,
        e = m => {
          let t = 0;
          for (let i = 0; i < n; i++) t += k[(m * 24 + 8) * n + i];
          return t / n / 3;
        };
      return cev`Herkes öteki geçişe kaysa ve orada hiç kuyruk olmasa bile, sabah 08’de 15 Temmuz kapanınca karşıya yol ortalama **${tl(e(1), 1)} dakika** uzar. Haritadaki gibi Fatih Sultan Mehmet de kapanırsa **${tl(e(3), 1)} dakika**. Kuyruk eklenince gerçek kayıp çok daha büyük olur.`;
    },
    () => {
      gunSec('hici');
      st.semt = null;
      kipSec('semt');
      olcuSec('kopru');
      kapaliKoy(3);
      git(8.5, 7);
    },
  ],
  [
    cev('Çeperde yoğun saat ağırlaştı'),
    () =>
      OLCU.yil.soz +
      cev(
        ' Kırmızı semtler sıkıştı, mavi semtler geceye göre rahatladı, gri olanlarda değişim belirsiz ya da ölçüm az. Karşılaştırılan aylar 2020 ile 2024’ün Ocak ve Şubatı.',
      ),
    () => {
      gunSec('hici');
      st.semt = null;
      kipSec('semt');
      olcuSec('yil');
    },
  ],
  [
    cev('Peki bugün?'),
    () => {
      const f = s => Math.round((1 - ortak.b.ozet.guncel[s][0]) * 100);
      return cev`İBB kare kare hızları Ocak 2025’te kesti, ama şehir indeksi hâlâ yayında. 2024 ölçümünü bu indeksle ${bayat() ? cev`ölçülen son dört haftaya (${haftalar()})` : cev('son dört haftaya')} taşıdık: akşam 18’de şehir gece hızından yaklaşık **%${f(18)}** yavaş, 2024 ortalamasında %${yz('hici', 18)}. İndeks 2015’in son iki ayında ${Math.round(yilSon(2015))}, 2017’de ${Math.round(yilSon(2017))}, ${yilDa(sonYil())} **${Math.round(yilSon(sonYil()))}**.`;
    },
    () => {
      gunSec('guncel');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      git(18.5);
    },
  ],
  [
    cev('Sizin İstanbul’unuz kaç dakika?'),
    () =>
      cev(
        'Evinizi ya da işinizi arayın, haritaya dokunun, şehri bükün. İkinci bir yer seçince en iyi saati, hangi köprüden geçileceğini ve ortada nerede buluşulacağını görürsünüz. “Semtler”den işinize yakın oturulacak yerleri bulabilirsiniz.',
      ),
    () => {
      gunSec('hici');
      kipSec('trafik', true);
      bakis('ana', 2.6);
      oynat(!az);
    },
  ],
];
export function turGit(i) {
  if (i < 0) return;
  if (st.olcu !== 'trafik' || st.kapali) olcuSec('trafik');
  if (st.ev) evBirak();
  if (i >= HIKAYE.length) return turBitir();
  tur = i;
  ucusBitir(true);
  const [a, s, f] = HIKAYE[i];
  document.body.classList.add('turda');
  $('#tur').hidden = false;
  $('#kart').hidden = true;
  f();
  $('#tursay').textContent = `${i + 1} / ${HIKAYE.length}`;
  $('#turbas').textContent = a;
  $('#tursoz').replaceChildren(
    ...s()
      .split('**')
      .map((t, k) => {
        if (k % 2) {
          const e = document.createElement('b');
          e.textContent = t;
          return e;
        }
        return t;
      }),
  );
  turGrafik(i === 3);
  $('#turgeri').hidden = i === 0;
  $('#turkapat').hidden = i === HIKAYE.length - 1;
  $('#turileri').textContent = i === HIKAYE.length - 1 ? cev('Kendim deneyeyim') : cev('Devam');
}
// cuma ile öteki hafta içi günler, 10–17 arası yavaşlama
function turGrafik(v) {
  const s = $('#turgrafik');
  s.toggleAttribute('hidden', !v);
  if (!v) return;
  const w = s.clientWidth,
    h = s.clientHeight,
    S = [10, 11, 12, 13, 14, 15, 16],
    y0 = g => S.map(i => (1 - ortak.b.ozet[g][i][0]) * 100),
    c = y0('cum'),
    o = S.map((_, k) => ['pzt', 'sal', 'car', 'per'].reduce((t, g) => t + y0(g)[k], 0) / 4),
    hep = [...c, ...o],
    a = Math.min(...hep),
    z = Math.max(...hep);
  const X = k => 14 + (k / 6) * (w - 150),
    Y = v => h - 24 - ((v - a) / (z - a)) * (h - 38),
    yol = q => q.map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  s.setAttribute('aria-label', cev('Saat 13’te yalnız cuma günü yavaşlama azalıyor'));
  s.innerHTML =
    `<path d="${yol(o)}" fill="none" stroke="#9aa3a6" stroke-width="2"/><path d="${yol(c)}" fill="none" stroke="#ffd27a" stroke-width="3"/><circle cx="${X(3)}" cy="${Y(c[3])}" r="5" fill="#ffd27a"/><text x="${X(6) + 10}" y="${Y(c[6]) + (c[6] > o[6] ? 0 : 10)}" style="fill:#ffd27a">${cev('Cuma')}</text><text x="${X(6) + 10}" y="${Y(o[6]) + (c[6] > o[6] ? 12 : 0)}">${cev('Pazartesi–perşembe')}</text>` +
    S.map((t, k) => `<text x="${X(k)}" y="${h - 4}" text-anchor="middle">${t}</text>`).join('');
}
export function turBaslat() {
  turGit(0);
  $('#turileri').focus({ preventScroll: true });
}
export function turBitir() {
  tur = -1;
  ucusBitir(true);
  $('#tur').hidden = true;
  st.hedefSaat = null;
  document.body.classList.remove('turda');
  if (st.gun !== 'hici') gunSec('hici');
  if (st.kip === 'trafik') temizle();
  kartCiz();
  $('#arama').focus({ preventScroll: true });
}
