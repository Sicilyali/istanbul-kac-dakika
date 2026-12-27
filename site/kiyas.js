// Bilgi penceresi: merkezde 10 km kaç dakika, 2024 hafta içi (test/tomtom.mjs çıktısının “merkez” satırları)
// TT dizisinin ve ayarın kaynağı: TomTom Traffic Index, © TomTom International BV; yalnız ticari olmayan kullanım, MIT kapsamında değil
import { cev } from './dil.js';
import { $, tl } from './durum.js';
const BIZ = [
    17.6, 16.6, 16.0, 15.8, 15.5, 15.9, 16.5, 20.5, 24.2, 22.2, 21.7, 22.1, 22.9, 22.7, 24.4, 26.6, 29.2, 31.2, 31.7, 26.3, 20.9,
    18.5, 17.8, 17.4,
  ],
  HAM = [
    17.6, 16.6, 16.0, 15.8, 15.5, 15.9, 17.2, 20.6, 23.7, 23.1, 22.8, 22.9, 23.4, 23.5, 24.4, 25.3, 26.0, 27.2, 27.7, 25.1, 21.9,
    20.2, 19.5, 18.7,
  ],
  TT = [
    15.8, 15.1, 14.9, 14.9, 14.5, 13.7, 14.8, 20.6, 24.2, 22.3, 21.7, 22.0, 22.7, 22.6, 24.1, 26.4, 28.8, 30.9, 31.3, 26.3, 20.8,
    18.6, 17.9, 17.0,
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
    `<p class="kiyasad"><span><i style="background:#c98f1f"></i>${cev('Bu harita')}</span><span><i style="background:#3f97d6"></i>TomTom</span><span><i class="ham"></i>${cev('Ayardan önce')}</span></p>` +
    `<svg width="${w}" height="${h}" role="img" aria-label="${cev('Merkezde 10 kilometrenin saat saat süresi: 04’te iki kaynakta da yaklaşık 15, 18’de bu haritada 32, TomTom’da 31 dakika')}">` +
    [0, 10, 20, 30]
      .map(
        v =>
          `<path d="M${sol} ${y(v)}H${w - 8}" stroke="#f4efe6" stroke-opacity=".14"/><text x="${sol - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
      )
      .join('') +
    [0, 6, 12, 18].map(i => `<text x="${x(i)}" y="${h - 4}" text-anchor="middle">${String(i).padStart(2, '0')}</text>`).join('') +
    `<path class="iz" stroke="#f4efe6" stroke-opacity=".5"/><path d="${yol(HAM)}" fill="none" stroke="#9aa3a6" stroke-width="1.5" stroke-dasharray="4 4"/><path d="${yol(TT)}" fill="none" stroke="#3f97d6" stroke-width="2"/><path d="${yol(BIZ)}" fill="none" stroke="#c98f1f" stroke-width="2"/></svg><p class="kiyasoku" aria-live="off"></p>`;
  const oku = i => {
    k.querySelector('.iz').setAttribute('d', `M${x(i)} ${ust}V${alt}`);
    k.querySelector('.kiyasoku').textContent =
      cev`Saat ${String(i).padStart(2, '0')}: bu haritada ${tl(BIZ[i], 1)}, TomTom’da ${tl(TT[i], 1)} dakika.`;
  };
  oku(18);
  k.onpointermove = k.onpointerdown = e =>
    oku(Math.max(0, Math.min(23, Math.round(((e.clientX - k.getBoundingClientRect().left - sol) / (w - sol - 8)) * 23))));
}
