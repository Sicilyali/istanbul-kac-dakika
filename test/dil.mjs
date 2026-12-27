// Her İngilizce metnin Türkçe karşılığı kodda duruyor mu, yer tutucular eşit mi, sarılmamış metin kaldı mı
import fs from 'node:fs';
const S = new URL('../site/', import.meta.url),
  oku = f => fs.readFileSync(new URL(f, S), 'utf8');
const { METIN, SAYFA } = await import('data:text/javascript;base64,' + Buffer.from(oku('en.js')).toString('base64'));
const kod = fs
    .readdirSync(S)
    .filter(f => f.endsWith('.js') && !['en.js', 'dil.js'].includes(f))
    .map(oku)
    .join('\n'),
  html = oku('index.html').replace(/\s+/g, ' ');
let kotu = 0;
const hata = (...a) => (console.log('KALDI', ...a), kotu++);
// koddaki anahtarlar: cev('…') ve cev`…`; iç içe şablonları sayarak okur
const K = new Set();
for (const m of kod.matchAll(/\bcev(?:\(\s*(['"])((?:\\.|(?!\1).)*)\1|(`))/g)) {
  if (!m[3]) {
    K.add(m[2].replace(/\\'/g, "'"));
    continue;
  }
  let i = m.index + m[0].length,
    k = '',
    n = 0;
  const yaz = () => {
    // ${…} içini atla
    for (let d = 1; d; i++) {
      if (kod[i] === '{') d++;
      else if (kod[i] === '}') d--;
      else if (kod[i] === '`') for (i++; kod[i] !== '`'; i++) if (kod[i] === '$' && kod[i + 1] === '{') ((i += 2), yaz(), i--);
    }
  };
  for (; kod[i] !== '`';) {
    if (kod[i] === '$' && kod[i + 1] === '{') {
      i += 2;
      yaz();
      k += `{${n++}}`;
    } else k += kod[i++];
  }
  K.add(k);
}
for (const m of oku('sehir.js').matchAll(/'([^']*)'/g)) if (m[1] in METIN) K.add(m[1]); // şehir dosyasındaki adlar yüklenirken çevrilir
for (const k of K) if (!(k in METIN)) hata('İngilizcesi yok:', k);
for (const [k, v] of Object.entries(METIN)) {
  if (!K.has(k)) hata('kodda yok:', k);
  const y = t => [...new Set(t.match(/\{\d\}/g))].sort().join();
  if (y(k) !== y(v) && k !== '{0}’{1}') hata('yer tutucu:', k, '=>', v);
}
for (const k of Object.keys(SAYFA)) if (!html.includes(k)) hata('sayfada yok:', k);
console.log(K.size, 'metin,', Object.keys(SAYFA).length, 'sayfa yazısı, kalan', kotu);
process.exit(kotu ? 1 : 0);
