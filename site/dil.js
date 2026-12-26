// Dil: Türkçe metin kodun içindedir; İngilizcesi en.js'te aynı metinle aranır
const sor = new URLSearchParams(location.search).get('dil');
let sakli = null;
try {
  sakli = localStorage.getItem('dil');
  if (sor === 'tr' || sor === 'en') localStorage.setItem('dil', sor);
} catch {
  /* saklama kapalı */
}
const sec = [sor, sakli].find(d => d === 'tr' || d === 'en');
export const dil = sec || (window.claude || /^tr\b/i.test(navigator.language) ? 'tr' : 'en');
const E = dil === 'en' ? await import('./en.js') : null;
const bul = k => E?.METIN[k] ?? k.split('¦')[0]; // “¦” sonrası yalnız çevirmene nottur

// cev('metin') ya da cev`${n} dakika`
export function cev(m, ...d) {
  if (typeof m === 'string') return bul(m);
  const k = m.reduce((t, p, i) => t + `{${i - 1}}` + p);
  return bul(k).replace(/\{(\d)\}/g, (_, i) => d[i]);
}

if (E) {
  document.documentElement.lang = 'en';
  document.title = E.SAYFA['İstanbul kaç dakika?'];
  const kapat = document.querySelector('#bilgikapat');
  document.querySelector('#bilgi').innerHTML = E.BILGI;
  document.querySelector('#bilgi').append(kapat);
  const ara = t => E.SAYFA[t.trim()],
    y = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = y.nextNode());) if (ara(n.data)) n.data = n.data.replace(n.data.trim(), ara(n.data));
  for (const e of document.querySelectorAll('[aria-label],[placeholder]'))
    for (const a of ['aria-label', 'placeholder']) {
      const t = ara(e.getAttribute(a) || '');
      if (t) e.setAttribute(a, t);
    }
}
{
  const d = document.querySelector('#dil');
  d.hidden = !!window.claude; // artifact içinde sayfa adresi değiştirilemiyor
  d.textContent = dil === 'en' ? 'TR' : 'EN';
  d.lang = dil === 'en' ? 'tr' : 'en';
  d.setAttribute('aria-label', dil === 'en' ? 'Türkçe' : 'English');
  d.onclick = () => {
    const u = new URL(location.href);
    u.searchParams.set('dil', dil === 'en' ? 'tr' : 'en');
    location.href = u;
  };
}
