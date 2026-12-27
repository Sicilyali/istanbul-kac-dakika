// Otoyol dışı yollarda saatlik gecikmeyi TomTom'un büyükşehir ortalamasına göre ayarlar -> site/ayar.js
// node veri/ayar.mjs [kaydedilmiş-tomtom-sayfası.html]   Sınaması: test/tomtom.mjs (merkez ve yol türü verisi ayarda kullanılmaz)
import fs from 'fs';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { a, S } from '../test/yuk.mjs';
import { oku, olc, GUNLER } from '../test/tomtom-oku.mjs';
const N = S.map(q => a.yakin(q[2], q[3]));
if (isMainThread) {
  const T = await oku(process.argv[2]),
    r = await Promise.all(
      Object.entries(GUNLER).map(
        ([gun, G]) =>
          new Promise((ok, ol) =>
            new Worker(fileURLToPath(import.meta.url), { workerData: { gun, hedef: T.saat('metro', G) } })
              .on('message', k => ok([gun, k]))
              .on('error', ol),
          ),
      ),
    );
  fs.writeFileSync(
    new URL('../site/ayar.js', import.meta.url),
    `// Otoyol dışı yollarda gecikme katsayısı, saat saat (veri/ayar.mjs üretir). 1 = İBB ölçümü olduğu gibi\nexport const AYAR = {\n${r
      .map(([g, k]) => `  ${g}: [${k.join(', ')}],`)
      .join('\n')}\n};\n`,
  );
  for (const [g, k] of r)
    console.log(
      g,
      k.join(' '),
      '| sınıra dayanan saatler:',
      k.flatMap((v, s) => (v < 0.52 || v > 1.98 ? [s] : [])).join(' ') || 'yok',
    );
} else {
  const { gun, hedef } = workerData,
    K = [];
  for (let s = 0; s < 24; s++) {
    // gece gecikme sıfıra yakın: katsayı gürültüye uyar, bu yüzden ölçüm olduğu gibi kalır
    if (s < 6) {
      K.push(1);
      continue;
    }
    let l = 0.5,
      u = 2;
    for (let i = 0; i < 7; i++) {
      const k = (l + u) / 2;
      a.ayar = { [gun]: Array(24).fill(k) };
      if (olc(a, N, a.sureler(a.b.gun.indexOf(gun), null, s)[s], 3, 20, 24)[0] < hedef[s]) l = k;
      else u = k;
    }
    K.push(+((l + u) / 2).toFixed(2));
  }
  parentPort.postMessage(K);
}
