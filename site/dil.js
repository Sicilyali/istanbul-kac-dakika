// Dil: Türkçe metin kodun içindedir; İngilizcesi en.js'te aynı metinle aranır
import { METIN, SAYFA, BILGI } from './en.js';

const ANAHTAR = 'istanbul-kac-dakika-dil', // github.io'da bütün projeler aynı depoyu paylaşır
  gecerli = d => d === 'tr' || d === 'en',
  sor = new URLSearchParams(location.search).get('dil'); // yalnız bu açılış için; tercih düğmeyle saklanır
let sakli = null;
try {
  sakli = localStorage.getItem(ANAHTAR);
} catch {
  /* saklama kapalı */
}
export const dil = [sor, sakli].find(gecerli) || (window.claude || /^tr\b/i.test(navigator.language) ? 'tr' : 'en');
const ing = dil === 'en';
const bul = k => (ing ? METIN[k] : undefined) ?? k.split('¦')[0]; // “¦” sonrası yalnız çevirmene nottur

// cev('metin') ya da cev`${n} dakika`
export function cev(m, ...d) {
  if (typeof m === 'string') return bul(m);
  const k = m.reduce((t, p, i) => t + `{${i - 1}}` + p);
  return bul(k).replace(/\{(\d)\}/g, (_, i) => d[i]);
}

if (ing) {
  document.documentElement.lang = 'en';
  document.title = SAYFA['İstanbul kaç dakika?'];
  const kapat = document.querySelector('#bilgikapat');
  document.querySelector('#bilgi').innerHTML = BILGI;
  document.querySelector('#bilgi').append(kapat);
  const ara = t => SAYFA[t.trim()],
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
  d.textContent = ing ? 'TR' : 'EN';
  d.lang = ing ? 'tr' : 'en';
  d.setAttribute('aria-label', ing ? 'Türkçe' : 'English');
  d.onclick = () => {
    const yeni = ing ? 'tr' : 'en',
      u = new URL(location.href);
    u.searchParams.delete('dil');
    try {
      localStorage.setItem(ANAHTAR, yeni);
    } catch {
      u.searchParams.set('dil', yeni); // saklama kapalıysa tercih adreste kalır
    }
    history.replaceState(null, '', u);
    location.reload();
  };
}
