// Bilgi penceresi: merkezde 10 km kaç dakika, bu harita ve TomTom Traffic Index 2025 (sayılar test/tomtom.mjs çıktısı)
import { cev } from './dil.js';
import { $, tl } from './durum.js';
const BIZ = [
    17.5, 16.5, 15.9, 15.7, 15.5, 16, 17.2, 20.5, 23.6, 22.9, 22.5, 22.7, 23, 23.1, 23.9, 25, 25.8, 26.9, 27.3, 24.9, 21.6, 20,
    19.2, 18.5,
  ],
  TT = [
    16.5, 15.7, 15.6, 15.5, 15.1, 14.3, 15.5, 21.5, 25.3, 23.2, 22.6, 22.9, 23.7, 23.6, 25.2, 27.5, 30.1, 32.3, 32.6, 27.4, 21.7,
    19.4, 18.7, 17.8,
  ];
export function kiyasCiz() {
  const k = $('#kiyas'),
    w = k.clientWidth,
    h = 190,
    sol = 26,
    ust = 14,
    alt = h - 22,
    x = i => sol + (i / 23) * (w - sol - 8),
    y = v => alt - (v / 35) * (alt - ust),
    yol = q => q.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
  k.innerHTML =
    `<p class="kiyasad"><i style="background:#c98f1f"></i>${cev('Bu harita, 2024')}<i style="background:#3f97d6"></i>TomTom, 2025</p>` +
    `<svg width="${w}" height="${h}" role="img" aria-label="${cev('Merkezde 10 kilometrenin saat saat süresi: 04’te iki kaynakta da yaklaşık 15, 18’de bu haritada 27, TomTom’da 33 dakika')}">` +
    [0, 10, 20, 30]
      .map(
        v =>
          `<path d="M${sol} ${y(v)}H${w - 8}" stroke="#f4efe6" stroke-opacity=".14"/><text x="${sol - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
      )
      .join('') +
    [0, 6, 12, 18].map(i => `<text x="${x(i)}" y="${h - 4}" text-anchor="middle">${String(i).padStart(2, '0')}</text>`).join('') +
    `<path class="iz" stroke="#f4efe6" stroke-opacity=".5"/><path d="${yol(TT)}" fill="none" stroke="#3f97d6" stroke-width="2"/><path d="${yol(BIZ)}" fill="none" stroke="#c98f1f" stroke-width="2"/></svg><p class="kiyasoku" aria-live="off"></p>`;
  const oku = i => {
    k.querySelector('.iz').setAttribute('d', `M${x(i)} ${ust}V${alt}`);
    k.querySelector('.kiyasoku').textContent =
      cev`Saat ${String(i).padStart(2, '0')}: bu haritada ${tl(BIZ[i], 1)}, TomTom’da ${tl(TT[i], 1)} dakika.`;
  };
  oku(18);
  k.onpointermove = k.onpointerdown = e =>
    oku(Math.max(0, Math.min(23, Math.round(((e.clientX - k.getBoundingClientRect().left - sol) / (w - sol - 8)) * 23))));
}
