const [, , w, h, tel, ...A] = process.argv;
require('./cek.js')(
  async p => {
    await p.screenshot({ path: __dirname + `/t_${w}_g.png` });
    await p.click('#goster');
    const k = n =>
      p.evaluate(
        n =>
          new Promise(r => {
            const s = window.__kare + n,
              f = () => (window.__kare >= s ? r() : setTimeout(f, 60));
            f();
          }),
        n,
      );
    for (const i of A) {
      for (;;) {
        const s = await p.locator('#tursay').textContent();
        if (+s[0] > i) break;
        await p.evaluate(() => document.querySelector('#turileri').click());
      }
      if (i != '1')
        await p.evaluate(() => {
          if (__uyg.st.hedefSaat !== null) {
            __uyg.saatKoy(__uyg.st.hedefSaat);
            __uyg.st.hedefSaat = null;
          }
        });
      await k(9);
      await p.screenshot({ path: __dirname + `/t_${w}_${i}.png`, timeout: 60000 });
    }
  },
  { w: +w, h: +h, tel: +tel },
);
