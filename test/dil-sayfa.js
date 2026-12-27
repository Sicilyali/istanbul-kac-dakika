// İngilizce sayfada Türkçe yazı kalmıyor (yer adları dışında) ve dil düğmesi çalışıyor
let kotu = 0;
require('./cek.js')(
  async (p, h) => {
    const TR =
        /’[dtnl][aeıi]|\b(dakika|dk|yol|saat|semt(ler)?|mahalle|gece|için|hangi|ilçe|nerede|yavaş|kapalı|kapat|kaydedildi|havalimanı|iskele|meydan|arabayla|toplu)\b/i,
      bak = async ad => {
        await p.waitForTimeout(500);
        const k = await p.evaluate(() => {
          const o = [],
            y = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n; (n = y.nextNode());) {
            const e = n.parentElement;
            if (!e.closest('script,style,#etiketler') && (e.offsetParent || e.closest('svg,dialog[open]'))) o.push(n.data.trim());
          }
          for (const e of document.querySelectorAll('[aria-label],[placeholder]'))
            if (e.id !== 'dil') o.push(e.getAttribute('aria-label') || '', e.placeholder || '');
          return o;
        });
        const t = k.filter(x => TR.test(x));
        if (t.length) kotu++;
        console.log(t.length ? 'KALDI' : 'GEÇTİ', ad, t.join(' ¦ ').slice(0, 300));
      };
    await p.evaluate(() => __uyg.G.R.setPixelRatio(0.3));
    await p.click('#gec');
    await bak('trafik');
    await p.evaluate(() => __uyg.kazaKoy(true));
    await bak('kaza');
    await p.evaluate(() => {
      const y = a => __uyg.yerler.find(q => q.ad === a);
      __uyg.kipSec('erisim');
      __uyg.orgKoy(y('Taksim'));
      __uyg.sonKoy(y('Kadıköy Pier'));
    });
    await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24 && __uyg.yavasS.length === 24);
    await bak('yol');
    await p.evaluate(() => __uyg.kipSec('semt'));
    for (const o of ['trafik', 'hastane', 'kopru', 'yil']) {
      await p.evaluate(o => __uyg.olcuSec(o), o);
      await bak('semtler: ' + o);
    }
    await p.evaluate(() => {
      __uyg.evAc();
      __uyg.evIs(__uyg.yerler.find(q => q.ad === 'Levent'));
    });
    await bak('nerede otursam');
    await p.evaluate(() => document.querySelector('#bilgi').showModal());
    await bak('veri penceresi');
    await p.evaluate(() => document.querySelector('#bilgi').close());
    const ara = await p.evaluate(() => {
      __uyg.kipSec('trafik');
      const a = document.querySelector('#arama');
      a.value = 'havalimanı';
      a.dispatchEvent(new Event('input'));
      return document.querySelector('#sonuclar').textContent;
    });
    if (!/Istanbul Airport/.test(ara)) kotu++;
    console.log(/Istanbul Airport/.test(ara) ? 'GEÇTİ' : 'KALDI', 'Türkçe adla arama', ara);
    await p.evaluate(() => {
      history.replaceState(null, '', location.pathname + '?kalite=dusuk');
      document.querySelector('#dil').click();
    });
    await p.waitForFunction(() => document.documentElement.lang === 'tr', null, { timeout: 60000 });
    await p.waitForFunction(() => document.body.dataset.hazir);
    const g = await p.evaluate(() => document.documentElement.lang + ' ' + document.querySelector('[data-kip=buk]').textContent);
    if (g !== 'tr Şehri bük') kotu++;
    console.log(g === 'tr Şehri bük' ? 'GEÇTİ' : 'KALDI', 'dil düğmesi', g);
    const e = h.filter(x => !/GPU stall/.test(x));
    if (e.length) (kotu++, console.log('KALDI', e));
  },
  { dil: 'en', kalite: 'dusuk', w: 390, h: 844, tel: 1 },
).then(() => process.exit(kotu ? 1 : process.exitCode || 0));
