// Süreleri TomTom Traffic Index'le karşılaştırır (10 km kaç dakika, 2024 hafta içi). node test/tomtom.mjs <kaydedilmiş-sayfa.html>
// Ayar (site/ayar.js) büyükşehrin ve merkezin saatlik ortalamasını gördü; yol türü sayılarını ve buradaki yolculukları (KAY) görmedi.
// Aynı kaynaktan geldikleri ve toplamla örtüştükleri için bu, bağımsız sınama değil tutarlılık denetimidir.
// Sayfa tarayıcıdan elle kaydedilir (TomTom otomatik veri toplamaya izin vermez); düzeni değişirse betik durur. "Merkez" satırları site/kiyas.js'te
import { a, S, nufus } from './yuk.mjs';
import { oku, olc, cevre, GUNLER } from './tomtom-oku.mjs';
const T = oku(process.argv[2]),
  ayar = a.ayar,
  KAY = 1, // ayardakinden başka çıkış ve varış semtleri
  ort = q => q.reduce((x, y) => x + y, 0) / q.length,
  r = (q, k = 1) => q.map(v => v.toFixed(k)).join(', '),
  sapma = (q, t) => (ort(q.map((v, i) => Math.abs(v / t[i] - 1))) * 100).toFixed(1),
  fark = (q, t, b, s) => ((ort(q.slice(b, s)) / ort(t.slice(b, s)) - 1) * 100).toFixed(0);
a.nufusKur(nufus);
for (const [ad, alan, R, az, cok] of [
  ['büyükşehir', 'metro', 99, 3, 20],
  ['merkez', 'center', 8, 3, 12],
]) {
  const t = T.saat(alan, GUNLER.hici),
    D = cevre(a, S, R);
  console.log(`\n${ad}\n TomTom   ${r(t)}`);
  for (const [ne, k] of [
    ['ayarsız', null],
    ['ayarlı', ayar],
  ]) {
    a.ayar = k;
    const m = a.sureler(0).map(w => olc(a, D, w, az, cok, 36, KAY)),
      h = m.map(q => q[0]);
    console.log(
      ` ${ne.padEnd(8)} ${r(h)}\n   saat başına sapma %${sapma(h, t)}, 16–19 farkı %${fark(h, t, 16, 19)}, 24 saat %${fark(h, t, 0, 24)}`,
    );
    for (const [s, an] of [
      [8, 'am'],
      [18, 'pm'],
    ])
      console.log(
        `   saat ${s}: otoyol dışı ${m[s][2].toFixed(1)} (TomTom ${T.tur(alan, 'nonHighways', an).toFixed(1)}), otoyol ${m[s][1].toFixed(1)} (${T.tur(alan, 'highways', an).toFixed(1)})`,
      );
  }
}
const M = cevre(a, S, 8);
console.log('\nmerkez, öteki günler');
for (const g of ['cum', 'hsonu'])
  for (const k of [null, ayar]) {
    a.ayar = k;
    const t = T.saat('center', GUNLER[g]),
      h = a.sureler(a.b.gun.indexOf(g)).map(w => olc(a, M, w, 3, 12, 36, KAY)[0]);
    console.log(` ${g} ${k ? 'ayarlı ' : 'ayarsız'} saat başına sapma %${sapma(h, t)}, 16–19 farkı %${fark(h, t, 16, 19)}`);
  }
for (const k of [null, ayar]) {
  a.ayar = k;
  const W = a.sureler(0);
  console.log(
    k ? 'ayarlı ' : 'ayarsız',
    'Taksim 30 dk, milyon kişi 04/08/13/18:',
    r(
      [4, 8, 13, 18].map(s => a.kisiCevre(-1259, 1888, W[s], 30) / 1e6),
      2,
    ),
  );
}
