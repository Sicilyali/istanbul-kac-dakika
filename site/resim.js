// Paylaşım kartı: 1080 × 1350 resim. v: { ad, buyuk, alt, sure[24], saat, toplu, tuval }
import { cev } from './dil.js';
export function kartResmi(v) {
  const c = document.createElement('canvas'),
    w = (c.width = 1080),
    h = (c.height = 1350),
    x = c.getContext('2d'),
    B = '"Sofia Sans Condensed","Arial Narrow",sans-serif',
    N = '"Sofia Sans",system-ui,sans-serif';
  x.fillStyle = '#0d1418';
  x.fillRect(0, 0, w, h);
  if (v.tuval) {
    const a = v.tuval,
      k = Math.max(w / a.width, h / a.height) * 1.02;
    x.drawImage(a, (w - a.width * k) / 2, (h - a.height * k) / 2, a.width * k, a.height * k);
  }
  const g = x.createLinearGradient(0, 0, 0, h);
  for (const [p, r] of [
    [0, 0.9],
    [0.34, 0.62],
    [0.5, 0.12],
    [0.62, 0.5],
    [0.74, 0.93],
    [1, 0.97],
  ])
    g.addColorStop(p, `rgba(9,14,17,${r})`);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  const sar = (t, y, boy, ag, en, renk, ara = 1.12, f = B) => {
    x.fillStyle = renk;
    let k = boy;
    const bol = () => {
      x.font = `${ag} ${k}px ${f}`;
      const S = [''];
      for (const q of t.split(' ')) {
        const d = S.at(-1) ? S.at(-1) + ' ' + q : q;
        if (x.measureText(d).width > w - 128 && S.at(-1)) S.push(q);
        else S[S.length - 1] = d;
      }
      return S;
    };
    let S = bol();
    while (S.length > en && k > 26) {
      k -= 4;
      S = bol();
    }
    for (const q of S) {
      x.fillText(q, 64, y);
      y += k * ara;
    }
    return y;
  };
  x.textBaseline = 'top';
  let y = sar(v.ad, 64, 58, 600, 2, '#f4efe6');
  y = sar(v.buyuk, y + 20, 128, 700, 3, '#ffd27a', 0.98);
  sar(v.alt, y + 20, 36, 500, 3, '#e5e0d6', 1.3, N);
  // günün 24 saati
  const T = 1010,
    H = 190,
    bw = (w - 128) / 24,
    mx = Math.max(...v.sure);
  x.font = `500 30px ${N}`;
  x.fillStyle = '#e5e0d6';
  x.fillText(cev('Arabayla kaç dakika, saat saat'), 64, T - 56);
  v.sure.forEach((t, i) => {
    const b = (t / mx) * H;
    x.fillStyle = i === v.saat ? '#ffd27a' : '#75838a';
    x.beginPath();
    x.roundRect(64 + i * bw + 3, T + H - b, bw - 6, b, [6, 6, 0, 0]);
    x.fill();
  });
  x.font = `600 26px ${N}`;
  x.textAlign = 'center';
  x.fillStyle = '#ffd27a';
  x.fillText(Math.round(v.sure[v.saat]), 64 + (v.saat + 0.5) * bw, T + H - (v.sure[v.saat] / mx) * H - 32);
  x.fillStyle = '#cbc6bc';
  x.font = `500 26px ${N}`;
  for (const i of [0, 4, 8, 12, 18, 22]) x.fillText(String(i).padStart(2, '0'), 64 + (i + 0.5) * bw, T + H + 10);
  x.textAlign = 'left';
  x.font = `600 38px ${B}`;
  x.fillStyle = '#f4efe6';
  x.fillText(cev('İstanbul kaç dakika?'), 64, 1268);
  x.textAlign = 'right';
  x.font = `500 25px ${N}`;
  x.fillStyle = '#cbc6bc';
  x.fillText(cev`Tahmin; İBB hız verisi ${v.yil}, TomTom’a göre ayarlı`, w - 64, 1276);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
