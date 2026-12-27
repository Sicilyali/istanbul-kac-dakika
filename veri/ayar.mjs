// Otoyol dışı yollarda saatlik gecikmeyi TomTom'un merkez ve büyükşehir ortalamalarına göre ayarlar -> site/ayar.js
// node veri/ayar.mjs <tarayıcıda-kaydedilmiş-tomtom-sayfası.html>   Denetimi: test/tomtom.mjs (yol türü sayıları ayarda kullanılmaz)
import fs from 'fs';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath } from 'url';
import { a, S } from '../test/yuk.mjs';
import { oku, olc, cevre, GUNLER } from '../test/tomtom-oku.mjs';
const KAY = [0, 2, 3]; // ayarda kullanılan yolculuk örnekleri; 1 denetim için ayrıldı
if (isMainThread) {
  const T = oku(process.argv[2]),
    H = Object.fromEntries(
      Object.entries(GUNLER).map(([g, G]) => [g, { metro: T.saat('metro', G), merkez: T.saat('center', G) }]),
    ),
    K = Object.fromEntries(Object.keys(H).map(g => [g, { merkez: Array(24).fill(1), cevre: Array(24).fill(1) }])),
    // gece (00–05) gecikme sıfıra yakın: katsayı gürültüye uyar, bu yüzden ölçüm olduğu gibi kalır
    is = Object.keys(H).flatMap(g => Array.from({ length: 18 }, (_, s) => [g, s + 6])),
    kos = adim =>
      Promise.all(
        [0, 1, 2, 3].map(
          i =>
            new Promise((ok, ol) =>
              new Worker(fileURLToPath(import.meta.url), { workerData: { H, K, adim, is: is.filter((_, j) => j % 4 === i) } })
                .on('message', L => ok(L.forEach(([g, s, m, c]) => ([K[g].merkez[s], K[g].cevre[s]] = [m, c]))))
                .on('error', ol),
            ),
        ),
      );
  await kos(['merkez', 'cevre', 'merkez', 'cevre']);
  // çevre az yolculuğa dayanır: komşu saatlerle 1-2-1 yumuşatılır, merkez buna göre yeniden bulunur
  for (const k of Object.values(K)) {
    const c = k.cevre;
    k.cevre = c.map((v, s) => (s < 6 ? 1 : (c[Math.max(6, s - 1)] + 2 * v + c[Math.min(23, s + 1)]) / 4));
  }
  await kos(['merkez']);
  const yaz = q => q.map(v => +v.toFixed(2)).join(', ');
  fs.writeFileSync(
    new URL('../site/ayar.js', import.meta.url),
    `// Otoyol dışı yollarda gecikme katsayısı, saat saat (veri/ayar.mjs üretir). 1 = İBB ölçümü olduğu gibi\n// Kaynak: TomTom Traffic Index, © TomTom International BV; yalnız ticari olmayan kullanım. MIT lisansı bu sayıları kapsamaz\n// merkez: Taksim'in 6 km çevresi, cevre: 10 km'den uzağı, arası kademeli\nexport const AYAR = {\n${Object.entries(
      K,
    )
      .map(([g, k]) => `  ${g}: {\n    merkez: [${yaz(k.merkez)}],\n    cevre: [${yaz(k.cevre)}],\n  },`)
      .join('\n')}\n};\n`,
  );
  for (const [g, k] of Object.entries(K)) for (const b in k) console.log(g, b, yaz(k[b]));
} else {
  const { H, K, adim, is } = workerData,
    N = { merkez: cevre(a, S, 8), cevre: cevre(a, S, 99) };
  a.ayar = K;
  const L = is.map(([gun, s]) => {
    const g = a.b.gun.indexOf(gun),
      dene = (b, k) => {
        K[gun][b][s] = k;
        const w = a.sureler(g, null, s)[s];
        return KAY.reduce((t, q) => t + olc(a, N[b], w, 3, b === 'merkez' ? 12 : 20, 24, q)[0], 0) / KAY.length;
      };
    for (const b of adim) {
      // süre katsayıyla neredeyse doğrusal artar: kiriş yöntemi, 0,5–2 arasında
      const hedef = H[gun][b === 'merkez' ? 'merkez' : 'metro'][s];
      let x = K[gun][b][s],
        y = dene(b, x),
        X = x > 1.2 ? x - 0.3 : x + 0.3;
      for (let i = 0; i < 3; i++) {
        const Y = dene(b, X),
          e = (Y - y) / (X - x);
        [x, y] = [X, Y];
        X = Math.min(2, Math.max(0.5, e > 0 ? X + (hedef - Y) / e : X));
        if (Math.abs(X - x) < 0.005) break;
      }
      K[gun][b][s] = X;
    }
    return [gun, s, K[gun].merkez[s], K[gun].cevre[s]];
  });
  parentPort.postMessage(L);
}
