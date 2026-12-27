// Otoyol dışı yollarda saatlik gecikmeyi TomTom'un merkez ve büyükşehir ortalamalarına göre ayarlar -> site/ayar.js
// node veri/ayar.mjs [kaydedilmiş-tomtom-sayfası.html]   Denetimi: test/tomtom.mjs (yol türü sayıları ayarda kullanılmaz)
import fs from 'fs';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { a, S } from '../test/yuk.mjs';
import { oku, olc, cevre, GUNLER } from '../test/tomtom-oku.mjs';
if (isMainThread) {
  const T = await oku(process.argv[2]),
    r = await Promise.all(
      Object.entries(GUNLER).map(
        ([gun, G]) =>
          new Promise((ok, ol) =>
            new Worker(fileURLToPath(import.meta.url), {
              workerData: { gun, metro: T.saat('metro', G), merkez: T.saat('center', G) },
            })
              .on('message', k => ok([gun, k]))
              .on('error', ol),
          ),
      ),
    );
  fs.writeFileSync(
    new URL('../site/ayar.js', import.meta.url),
    `// Otoyol dışı yollarda gecikme katsayısı, saat saat (veri/ayar.mjs üretir). 1 = İBB ölçümü olduğu gibi\n// merkez: Taksim'in 6 km çevresi, cevre: 10 km'den uzağı, arası kademeli\nexport const AYAR = {\n${r
      .map(([g, k]) => `  ${g}: {\n    merkez: [${k.merkez.join(', ')}],\n    cevre: [${k.cevre.join(', ')}],\n  },`)
      .join('\n')}\n};\n`,
  );
  for (const [g, k] of r)
    for (const b of ['merkez', 'cevre'])
      console.log(
        g,
        b,
        k[b].join(' '),
        '| sınıra dayanan saatler:',
        k[b].flatMap((v, s) => (v < 0.52 || v > 1.98 ? [s] : [])).join(' ') || 'yok',
      );
} else {
  const { gun, metro, merkez } = workerData,
    g = a.b.gun.indexOf(gun),
    N = cevre(a, S, 99),
    M = cevre(a, S, 8),
    K = { merkez: Array(24).fill(1), cevre: Array(24).fill(1) };
  a.ayar = { [gun]: K };
  // gece (00–05) gecikme sıfıra yakın: katsayı gürültüye uyar, bu yüzden ölçüm olduğu gibi kalır
  for (let s = 6; s < 24; s++) {
    const bul = (b, hedef, ...o) => {
      let l = 0.5,
        u = 2;
      for (let i = 0; i < 7; i++) {
        const k = (K[b][s] = (l + u) / 2);
        if (olc(a, o[0], a.sureler(g, null, s)[s], 3, o[1], 24)[0] < hedef[s]) l = k;
        else u = k;
      }
      K[b][s] = (l + u) / 2;
    };
    // iki bölge birbirini etkiler: sırayla iki kez
    for (let t = 0; t < 2; t++) {
      bul('merkez', merkez, M, 12);
      bul('cevre', metro, N, 20);
    }
  }
  for (const b in K) K[b] = K[b].map(v => +v.toFixed(2));
  parentPort.postMessage(K);
}
