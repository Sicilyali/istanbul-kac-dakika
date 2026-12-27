// Paylaşım kartı ve bağlantı
import { cev, dil } from './dil.js';
import { kartResmi } from './resim.js';
import { cift, $, telefon, GUN, st, ortak } from './durum.js';
import { dilim, aralik } from './zaman.js';
import { kapaliAd, kapaliKoy, topluSimdi, hatAd, kesinCikis, birlikte } from './sureler.js';
import { uc, girisKapat } from './cizim.js';
import { saatKoy, oynat, gunSec, kipSec } from './panel.js';
import { orgKoy, sonKoy, temizle, adBul } from './secim.js';
import { dosya } from './indeks.js';
import { tur, turBitir } from './hikaye.js';

export async function resimYap() {
  if (ortak.sure.filter(x => x).length < 24) return;
  await document.fonts?.ready;
  const h = dilim(),
    T = ortak.yil && Math.max(0, Math.round(ortak.yil[2][0]) + Math.round(ortak.yil[2][1])),
    g = Math.min(...ortak.sure),
    r = topluSimdi(),
    yilli = T > 4 && st.gun === 'hici',
    kp = st.kapali ? cev`${kapaliAd()} kapalıyken ` : '';
  ortak.G.R.render(ortak.G.S, ortak.G.C);
  const t = document.createElement('canvas');
  t.width = ortak.G.R.domElement.width;
  t.height = ortak.G.R.domElement.height;
  t.getContext('2d').drawImage(ortak.G.R.domElement, 0, 0);
  const v = {
    ad: cift(st.org, st.son),
    buyuk: yilli ? cev`Trafik bu yolda yılda ${T} saatimi alıyor` : cev`${Math.round(ortak.sure[h])} dakika`,
    alt: yilli
      ? cev`Her iş günü 08’de gidip 18’de dönünce. Saat ${String(h).padStart(2, '0')}’de ${Math.round(ortak.sure[h])} dakika, en açık saatte ${Math.round(g)}.${r && r.adim.length ? cev` ${hatAd(r)} ${Math.round(r.dk)} dakika.` : ''}`
      : cev`${kp}${GUN[st.gun][1]}, saat ${aralik(h)} arası. Günün en açık saatinde ${Math.round(g)} dakika.`,
    sure: ortak.sure,
    saat: h,
    tuval: t,
    yil: st.gun === 'guncel' ? cev('2024; indeks 2026') : GUN[st.gun][2][0],
  };
  ortak.resimB = await kartResmi(v);
  const i = $('#resimg');
  if (i.src) URL.revokeObjectURL(i.src);
  i.src = URL.createObjectURL(ortak.resimB);
  i.alt = `${v.ad}. ${v.buyuk}. ${v.alt}`;
  $('#resimsoz').textContent = cev('Telefonda resme basılı tutarak da kaydedebilirsiniz.');
  $('#resim').showModal();
}
export const baglantiYaz = () => {
  const q = new URLSearchParams({ a: [st.org.x, st.org.y].map(v => v.toFixed(2)).join() });
  if (st.son) q.set('z', [st.son.x, st.son.y].map(v => v.toFixed(2)).join());
  q.set('s', st.saat.toFixed(2));
  const c = kesinCikis();
  if (c) q.set('c', c[2].toFixed(3) + ',' + c[3]); // kartın hesapladığı kesin çıkış saati: açan aynı dakikayı görür
  q.set('g', st.gun === 'guncel' && st.anlik && Math.abs(st.saat - st.anlikSaat) < 0.02 ? 'simdi' : st.gun);
  if (st.kip === 'buk') q.set('k', 'buk');
  if (st.kapali) q.set('b', st.kapali);
  return location.href.split('#')[0] + '#' + q.toString().replaceAll('%2C', ',');
};
// İngilizce sayfadan paylaşılınca önizleme kartı da İngilizce olsun; açan kişi kendi tarayıcı dilinde görür
export const paylasAdres = () =>
  location.href.split(/[?#]/)[0].replace(/index\.html$/, '') + (dil === 'en' ? 'en/' : '') + new URL(baglantiYaz()).hash;
let adresS = 0; // adres çubuğu ekrandaki yolu izler
export function adresYaz() {
  clearTimeout(adresS);
  if (window.claude || st.gizli || document.body.classList.contains('acilis')) return;
  adresS = setTimeout(() => {
    const v = st.org && (st.kip === 'erisim' || st.kip === 'buk') && tur < 0;
    if (v || location.hash)
      try {
        history.replaceState(null, '', v ? baglantiYaz() : location.href.split('#')[0]);
      } catch {
        /* gömülü sayfada izin yok */
      }
  }, 500);
}
export function baglantiAc(olay) {
  const hash = olay?.newURL ? new URL(olay.newURL).hash : location.hash, // adresYaz bu arada adresi değiştirmiş olabilir
    q = new URLSearchParams(hash.slice(1)),
    yer = t => {
      const m = /^(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(t || '');
      if (!m) return null;
      const x = +m[1],
        y = +m[2];
      if (x < ortak.G.bb[0] || x > ortak.G.bb[2] || y < ortak.G.bb[1] || y > ortak.G.bb[3]) return null;
      const e = ortak.yerler.find(k => Math.hypot(k.x - x, k.y - y) < 0.02),
        c = ortak.ag.dugum(ortak.ag.yakin(x * 1000, y * 1000));
      return e || (Math.hypot(c[0] / 1000 - x, c[1] / 1000 - y) > 2.5 ? null : { ad: adBul(x, y), x, y });
    },
    A = yer(q.get('a')),
    Z = yer(q.get('z'));
  if (!A) {
    if (!hash && st.org && st.kip !== 'semt') temizle(); // geri tuşuyla bağlantısız adrese dönüldü
    return;
  }
  if (tur >= 0) turBitir();
  st.eskiGun = null; // Semtler’den çıkarken bağlantının günü ezilmesin
  girisKapat();
  oynat(false);
  const s = parseFloat(q.get('s'));
  saatKoy(s >= 0 && s < 24 ? s : 18.5);
  birlikte(() => {
    if (q.get('g') === 'simdi') $('#simdi').click();
    else gunSec(Object.hasOwn(GUN, q.get('g')) ? q.get('g') : 'hici');
    const m = +q.get('b');
    sonKoy(null, true);
    orgKoy(A);
    kipSec(q.get('k') === 'buk' ? 'buk' : 'erisim');
    kapaliKoy(Number.isInteger(m) && m > 0 && m < 15 ? m : 0);
    if (Z) {
      sonKoy(Z);
      const c = /^(\d{1,2}\.\d{3}),(\d{1,2})$/.exec(q.get('c') || '');
      if (c && +c[1] < 24 && +c[2] < 24 && st.son) st.cikis = [st.org.n, st.son.n, +c[1], +c[2]];
    } else if (q.get('k') !== 'buk') uc(A.x, A.y, 34, 0.8, 0.2, 0);
  });
}
export async function resimKaydet() {
  const s = $('#resimsoz');
  try {
    if (window.claude?.use) {
      const i = await window.claude.use('downloads');
      if (i) {
        await i.save({ filename: 'istanbul-kac-dakika.png', data: ortak.resimB });
        s.textContent = cev('Kaydedildi.');
      } else s.textContent = cev('Bu görünümde kaydetme kapalı. Resme basılı tutun ya da sağ tıklayıp kaydedin.');
      return;
    }
    const f = dosya();
    if (telefon && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] });
    else {
      const a = document.createElement('a');
      a.href = $('#resimg').src;
      a.download = f.name;
      a.click();
    }
  } catch (e) {
    if (e.name !== 'AbortError') s.textContent = cev('Kaydedilmedi. Resme basılı tutun ya da sağ tıklayıp kaydedin.');
  }
}
