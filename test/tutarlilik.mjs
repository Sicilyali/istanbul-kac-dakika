// Aynı yolculuk bütün ekranlarda aynı dakikayı göstermeli: karar soruları (Plan) ile yol kartı (guzergah). node test/tutarlilik.mjs
import { a, S } from './yuk.mjs';
import { Plan, YOK, EN_AZ } from '../site/plan.js';
const W = a.sureler(0),
  p = new Plan({ ag: a, W, WY: W }),
  yer = S.map(s => ({ ad: s[0] + ', ' + s[1], x: s[2] / 1000, y: s[3] / 1000 })),
  bul = (...L) => L.map(ad => yer.find(y => y.ad.startsWith(ad)) || console.log('yok', ad)),
  is = bul('Maslak', 'Levent', 'Kozyatağı', 'Caferağa', 'Güneşli', 'Barbaros');
let kalan = 0;
const den = (ad, ok) => {
  if (!ok) kalan++;
  console.log(ok ? 'geçti' : 'KALDI', ad);
};
a.bogaz();
const F = [], // sabah: kartın dakikası – sorudaki dakika
  D = [], // akşam
  U = [], // uçuşun ve en geç çıkışın tutması
  G = [];
for (const z of is) {
  const R = p.sureler({ is: z, arac: 'araba', varis: 9, cikis: 18 }, yer),
    don = a.ulas(a.kapi(z), W, true, [18, 1]);
  for (let i = is.indexOf(z); i < yer.length; i += 23) {
    if (yer[i] === z || R[i][0] >= YOK) continue;
    D.push(a.guzergah(don, yer[i]).dk - R[i][1]);
    const c = 9 - R[i][0] / 60,
      q = a.ulas(a.kapi(yer[i]), W, true, [c, 1]),
      g = a.guzergah(q, z);
    F.push(g.dk - R[i][0]);
    if (!g.yol.length) continue;
    const s = a.serit(g.yol, 0, c);
    U.push(Math.abs(s.at(-1)[3] - g.ham), Math.abs(a.ileriYuru(null, g.yol, c, a.d.hiz, 0) - g.dk));
    U.push(Math.abs((9 - a.geriYuru(null, g.yol, 9, a.d.hiz, 0)) * 60 - g.dk));
    if (a.kita[yer[i].kapi[0][0]] !== a.kita[z.kapi[0][0]]) {
      const r = a.gecisler(q.T, a.ulasTers(a.kapi(z), W, c + g.ham / 60), W, [c, 1]);
      G.push(Math.abs(Math.min(...r) - g.ham));
    }
  }
}
const mx = L => Math.max(...L.map(Math.abs));
den(`sabah ${F.length} yol, en büyük fark ${mx(F).toFixed(2)} dk`, F.length > 180 && mx(F) < 0.5);
den(`akşam ${D.length} yol, en büyük fark ${mx(D).toFixed(2)} dk`, D.length > 180 && mx(D) < 0.01);
den(`uçuş ve en geç çıkış, en büyük fark ${mx(U).toFixed(2)} dk`, mx(U) < 1.5);
den(`köprü karşılaştırması, ${G.length} yol, en büyük fark ${mx(G).toFixed(2)} dk`, G.length > 50 && mx(G) < 0.5);
const [m] = is,
  g = a.guzergah(a.ulas(a.kapi(m), W, true, [8.5, 1]), { x: m.x + 0.05, y: m.y });
den('kısa yol en az 5 dk', g.dk === EN_AZ);
console.log('KALAN', kalan);
process.exit(kalan ? 1 : 0);
