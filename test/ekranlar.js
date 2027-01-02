// Alışılmadık ekranlar: her görünümde düğme örtülmez, ekrandan taşmaz, paneller birbirine binmez
// node test/ekranlar.js 844 390 1
const [, , w = 844, hh = 390, tel = 1] = process.argv;
require('./cek.js')(
  async p => {
    await p.evaluate(() => {
      const { R, duvar, cati, halo } = __uyg.G;
      R.setPixelRatio(0.2);
      duvar.geometry.instanceCount = 300;
      cati.geometry.setDrawRange(0, 900);
      halo.visible = false;
    });
    const bas = k => p.evaluate(k => document.querySelector(k).click(), k),
      bak = async ad => {
        await p.waitForTimeout(700);
        const r = await p.evaluate(() => {
          const W = innerWidth,
            H = innerHeight,
            o = [],
            gor = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
            kayar = e => {
              for (let k = e; k && k !== document.body; k = k.parentElement)
                if (/auto|scroll/.test(getComputedStyle(k).overflow)) return true;
              return false;
            };
          if (document.documentElement.scrollWidth > W) o.push('yana taşma');
          for (const e of document.querySelectorAll('button,a[href],input,select')) {
            const r = e.getBoundingClientRect();
            if (!gor(e) || !r.width || kayar(e)) continue;
            const n = (e.id || e.textContent).trim().slice(0, 24),
              t = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
            if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) o.push('dışarıda ' + n);
            else if (t && t !== e && !e.contains(t) && !t.contains(e)) o.push(`${n} örtülü: ${t.id || t.className || t.tagName}`);
          }
          // görünür paneller: kesişen çift olmamalı
          const P = ['#kart', '#semtkart', '#tur', '#ara', '#kip', '#lejant', '#alet', '#saat', '#cumle', '#cizelge']
            .map(k => [k, document.querySelector(k)])
            .filter(([, e]) => gor(e) && e.getBoundingClientRect().height)
            .map(([k, e]) => [k, e.getBoundingClientRect()]);
          P.forEach(([a, r], i) =>
            P.slice(i + 1).forEach(([b, q]) => {
              const x = Math.min(r.right, q.right) - Math.max(r.left, q.left),
                y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
              if (x > 3 && y > 3) o.push(`${a} ile ${b} üst üste (${Math.round(x)}×${Math.round(y)})`);
            }),
          );
          return o;
        });
        console.log(r.length ? 'KALDI' : 'GEÇTİ', `${w}×${hh} ${ad}`, r.slice(0, 8).join(' | '));
        if (r.length) process.exitCode = 1;
      };
    await bak('açılış');
    await bas('[data-is=iki]');
    await bak('soru');
    const I = p.locator('#plan input[type=search]');
    for (const [i, m] of [
      [0, 'levent'],
      [2, 'kozyata'],
    ]) {
      await I.nth(i).fill(m);
      await I.nth(i).press('Enter');
    }
    await p.waitForSelector('.sonuclar button');
    await bak('sonuç');
    await bas('.sonuclar button');
    await p.waitForSelector('.dugmeler button');
    await bas('.dugmeler button');
    await p.waitForFunction(() => /Altunizade/.test(document.querySelector('#kartbas').textContent));
    await bak('yol kartı');
    await bas('#kip [data-kip=semt]');
    await bak('semtler');
    await bas('#kip [data-kip=trafik]');
    await bak('trafik');
    await bas('#hikaye');
    await bak('hikâye');
  },
  { w: +w, h: +hh, tel: +tel },
);
