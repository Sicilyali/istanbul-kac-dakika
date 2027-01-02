// Pil: dokunulmayan haritada çizim seyrekleşir, dokununca ve zaman oynarken tam hıza döner
const cek = require('./cek.js');
const normal = () =>
  cek(
    async p => {
      const den = (ad, d, x) => {
        console.log(d ? 'GEÇTİ' : 'KALDI', ad, x);
        if (!d) process.exitCode = 1;
      };
      // yalnız çağrı sayılır; yazılım çiziciyle gerçek çizim kare hızını zaten düşürür
      await p.evaluate(() => {
        window.__ciz = 0;
        __uyg.G.R.render = () => window.__ciz++;
        document.querySelector('#giris').hidden = true;
        document.body.classList.remove('acilis');
      });
      const say = () =>
          p.evaluate(async () => {
            let k = 0,
              dur = false;
            const t = performance.now(),
              c = window.__ciz,
              f = () => dur || (k++, requestAnimationFrame(f));
            requestAnimationFrame(f);
            await new Promise(r => setTimeout(r, 2000));
            dur = true;
            const s = (performance.now() - t) / 1000;
            return { kare: Math.round(k / s), cizim: Math.round((window.__ciz - c) / s) };
          }),
        dur = () => p.evaluate(() => document.querySelector('#oynat').click());
      if (!(await p.evaluate(() => __uyg.st.oynuyor))) await dur();
      const oyun = await say();
      den('oynarken her kare', oyun.kare >= 5 && oyun.cizim >= oyun.kare * 0.9, oyun);
      await dur();
      await p.waitForTimeout(3500);
      const bos = await say();
      den('dokunulmayınca en çok 32', bos.cizim <= 32 && bos.cizim >= 10, bos);
      await p.mouse.move(600, 400);
      await p.mouse.down();
      const surukle = say();
      for (let i = 0; i < 30; i++) {
        await p.mouse.move(600 + i * 4, 400);
        await p.waitForTimeout(50);
      }
      const s = await surukle;
      await p.mouse.up();
      den('sürüklerken her kare', s.kare >= 5 && s.cizim >= s.kare * 0.85, s);
      await p.waitForTimeout(3500); // sürükleme yavaşça dursun
      await p.evaluate(() => {
        const n = performance.now.bind(performance),
          r = requestAnimationFrame.bind(window);
        window.requestAnimationFrame = f => r(z => f(z + 7e4)); // 70 sn sonrası
        performance.now = () => n() + 7e4;
      });
      await p.waitForTimeout(1500);
      const uzun = await say();
      den('bir dakika sonra en çok 17', uzun.cizim <= 17 && uzun.cizim >= 5, uzun);
    },
    { w: 1280, h: 800 },
  );
// yavaş ekran kartı ve hareket azaltma: sakinken saniyede 3–5 çizim; çözünürlük düşünce tuval silinir, aynı karede yeniden çizilmeli
const yavas = () =>
  cek(
    async p => {
      const r = await p.evaluate(async () => {
        const R = __uyg.G.R,
          oran = R.setPixelRatio.bind(R);
        let bos = 0,
          dusus = 0,
          ciz = 0,
          bek = 100;
        R.render = () => {
          const t = performance.now();
          while (performance.now() - t < bek);
          ciz++;
          bos = 0;
        };
        R.setPixelRatio = x => {
          oran(x);
          dusus++;
          bos = 1;
        };
        let kara = 0;
        const bak = () => {
          kara += bos;
          requestAnimationFrame(bak);
        };
        requestAnimationFrame(bak); // dongu'dan sonra sıraya girer: o karede çizilmediyse bos hâlâ 1
        document.querySelector('#giris').hidden = true;
        document.body.classList.remove('acilis');
        for (let i = 0; i < 70 && dusus < 2; i++) await new Promise(r => setTimeout(r, 500)); // iki düşüş görülene dek, en çok 35 sn
        await new Promise(r => setTimeout(r, 600));
        bek = 0;
        const c = ciz;
        await new Promise(r => setTimeout(r, 2000));
        return { dusus, kara, saniyede: (ciz - c) / 2 };
      });
      const den = (ad, d) => {
        console.log(d ? 'GEÇTİ' : 'KALDI', ad, r);
        if (!d) process.exitCode = 1;
      };
      den('çözünürlük düşerken harita kararmaz', r.dusus >= 2 && r.kara === 0);
      den('hareket azaltmada saniyede 3–5 çizim', r.saniyede >= 3 && r.saniyede <= 5);
    },
    { w: 1280, h: 800, d: 2, kalite: 'otomatik', az: true },
  );
normal().then(yavas);
