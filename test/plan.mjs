// Ortak yaşam alanı: ters arama tek tek hesapla tutar, sınırlar aşılmaz, ölçütler gerçekten en iyisini verir,
// sığmayınca verilen öneriler işe yarar, yıllık saat elle hesapla aynıdır
import fs from 'fs';
import { a, t, S } from './yuk.mjs';
import { Toplu } from '../site/toplu.js';
import { Plan, YOK, sigar, sirala, seyrelt, gevset, haftalik, fark, zaman, belirsiz, azOlcum } from '../site/plan.js';
import { SEHIR } from '../site/sehir.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../site/' + f, import.meta.url))),
  p = new Plan({
    ag: a,
    W: a.sureler(0),
    WY: a.sureler(0, a.d.hy),
    ileri: t,
    geri: new Toplu(J('hat.json'), J('otobus.json'), t.yavas, { ...SEHIR, ters: true }),
  }),
  yer = S.map(s => ({ ad: s[0], il: s[1], x: s[2] / 1000, y: s[3] / 1000 })),
  K = (ad, x, y, o) => ({ is: { ad, x, y }, arac: 'araba', varis: 9, cikis: 18, sinir: 45, gun: 5, park: 0, ...o }),
  P = {
    Levent: [1.2, 6.7],
    Maslak: [1.7, 10.2],
    Kozyatağı: [8.2, -4.9],
    Kadıköy: [1.64, -3],
    Beylikdüzü: [-30, -2.1],
    Tuzla: [25.5, -22.5],
    Eminönü: [-2.1, -0.2],
  },
  kisi = (ad, o) => K(ad, ...P[ad], o);
let kotu = 0;
const den = (ad, v) => (console.log(v ? 'geçti' : 'KALDI', ad), v || kotu++);

// 1. sabah toplu taşıma: ters ağ = her semtten tek tek ileri arama
{
  const k = kisi('Levent', { arac: 'toplu' }),
    R = p.sureler(k, yer),
    f = [];
  for (let i = 0; i < yer.length; i += 6) {
    const g = t.var(t.ulas(S[i][2], S[i][3], { saat: 8 }), 1200, 6700)[0];
    if (g > 1e8 !== R[i][0] >= YOK) f.push(99);
    else if (g < 1e8) f.push(Math.abs(g - R[i][0]));
  }
  f.sort((x, y) => x - y);
  den(
    `ters toplu taşıma: ${f.length} yolda en büyük sapma ${f.at(-1).toFixed(1)} dk, ortanca ${f[f.length >> 1].toFixed(1)}`,
    f[Math.floor(f.length * 0.95)] < 1 && f.at(-1) < 6,
  );
}
// 2. araba: 09’da varan, bulunan sürede önce çıkınca gerçekten 09’da varır (ileri arama ile denetim)
{
  const k = kisi('Maslak'),
    R = p.sureler(k, yer),
    B = p.kapi(k.is),
    f = [];
  for (let i = 0; i < yer.length; i += 23) {
    const T = a.ulas(p.kapi(yer[i]), p.W, false, [9 - R[i][0] / 60, 1]).T;
    f.push(Math.abs(Math.min(...B.map(([n, e]) => T[n] + e)) - R[i][0]));
  }
  den(`araba varış saati tutar: ${f.length} yolda en büyük sapma ${Math.max(...f).toFixed(2)} dk`, Math.max(...f) < 1);
  den('sabah ve akşam farklı', R.filter(q => Math.abs(q[0] - q[1]) > 3).length > 100);
  const E = p.sureler({ ...k, varis: 5, cikis: 23 }, yer);
  den('gece saatleri kısa', E.every((q, i) => q[0] <= R[i][0] + 0.01) && E[0][0] < R[0][0] * 0.8);
  den('kötü gün ortalamadan kısa değil', p.sureler(k, yer, true).filter((q, i) => q[0] < R[i][0] - 0.5).length === 0);
  den('park payı eklenir', Math.abs(p.sureler({ ...k, park: 10 }, yer)[7][1] - R[7][1] - 10) < 1e-6);
}
// 3. senaryolar
const say = {};
for (const [ad, kisiler] of Object.entries({
  'Levent + Kozyatağı, araba 45': [kisi('Levent'), kisi('Kozyatağı')],
  'Maslak araba + Kadıköy toplu, 60': [kisi('Maslak', { sinir: 60 }), kisi('Kadıköy', { arac: 'toplu', sinir: 60, gun: 3 })],
  'Eminönü + Levent toplu 45': [kisi('Eminönü', { arac: 'toplu' }), kisi('Levent', { arac: 'toplu' })],
  'Beylikdüzü + Tuzla, 30': [kisi('Beylikdüzü', { sinir: 30 }), kisi('Tuzla', { sinir: 30 })],
  'tek kişi, Levent toplu 40': [kisi('Levent', { arac: 'toplu', sinir: 40 })],
})) {
  const R = p.satirlar(kisiler, yer),
    U = R.filter(r => sigar(r, kisiler));
  say[ad] = U.length;
  console.log(`\n${ad}: ${U.length} yer sığıyor`);
  if (!U.length) {
    const D = kisiler.map(k => p.sureler({ ...k, arac: k.arac === 'araba' ? 'toplu' : 'araba' }, yer)),
      O = gevset(R, kisiler, D);
    for (const o of O) {
      console.log('  öneri', JSON.stringify({ ...o, yer: o.yer?.ad }));
      const y = kisiler.map((k, i) => ({
        ...k,
        sinir: o.tur === 'ikisi' ? k.sinir + o.ek : o.tur === 'sinir' && o.kisi === i ? o.sinir : k.sinir,
      }));
      if (o.tur !== 'arac') {
        den(
          '  öneri işe yarıyor',
          R.some(r => sigar(r, y)),
        );
        const e = y.map((k, i) => ({ ...k, sinir: k.sinir > kisiler[i].sinir ? k.sinir - 1 : k.sinir }));
        den('  bir dakika azı yetmiyor', !R.some(r => sigar(r, e)));
      }
    }
    den('  öneri var', O.length > 0);
    continue;
  }
  const L = Object.fromEntries(['toplam', 'enuzun', 'denge'].map(o => [o, sirala(R, kisiler, o)]));
  for (const o in L) {
    for (const r of seyrelt(L[o], 3))
      console.log(
        `  ${o}: ${r.yer.ad}, ${r.yer.il}  ${r.s.map(q => q.map(Math.round).join('/')).join(' | ')}  haftada ${Math.round(haftalik(r, kisiler))} dk`,
      );
    den(
      `  ${o}: hepsi sınır içinde`,
      L[o].every(r => r.s.every((q, i) => Math.max(...q) <= kisiler[i].sinir)),
    );
  }
  const uz = r => Math.max(...r.s.flat());
  den(
    '  toplam en küçük',
    U.every(r => haftalik(r, kisiler) >= haftalik(L.toplam[0], kisiler) - 1e-6),
  );
  den(
    '  en uzun en küçük',
    U.every(r => uz(r) >= uz(L.enuzun[0]) - 1e-6),
  );
  den(
    '  denge: fark en az toplam seçeneğindeki kadar küçük; iki kişide 10 dakikanın altında',
    fark(L.denge[0]) <= fark(L.toplam[0]) + 0.5 && fark(L.denge[0]) < 10,
  );
}
den('imkânsız istek boş döner', say['Beylikdüzü + Tuzla, 30'] === 0);
// 4. zaman: 40 + 50 dk, haftada 5 gün, 46 hafta = 345 saat
{
  const z = zaman([40, 50], 5, 46);
  den('yıllık saat', z.gun === 90 && z.hafta === 450 && Math.abs(z.yil - 345) < 1e-9);
  den('küçük fark belirsiz sayılır', belirsiz([40, 50], [42, 51]) && !belirsiz([40, 50], [25, 30]));
}
console.log('\naz ölçümlü semt', yer.filter(y => azOlcum(a, y)).length, '/', yer.length);
console.log('KALAN', kotu);
process.exit(kotu ? 1 : 0);
