// Kısa deneme, her tarayıcıda: açılır, veri doğru çözülür, iki soru cevaplanır, kart ve görünümler çalışır, ekrana harita çizilir
// TARAYICI=firefox node test/duman.js [en] [boy] [telefon 0|1]
const { createHash } = require('crypto');
const fs = require('fs'),
  path = require('path'),
  [, , w = 390, hh = 844, tel = 1] = process.argv;
require('./cek.js')(
  async p => {
    p.setDefaultTimeout(60000);
    const den = (ad, d) => {
        console.log(d ? 'GEÇTİ' : 'KALDI', ad);
        if (!d) process.exitCode = 1;
      },
      oz = JSON.parse(fs.readFileSync(path.join(__dirname, '../site/bilgi.json'))).oz,
      // yazılım çiziciyle beklememek için az bina, küçük tuval
      hafif = n =>
        p.evaluate(n => {
          const { R, duvar, cati, halo } = __uyg.G;
          R.setPixelRatio(n);
          duvar.geometry.instanceCount = 300;
          cati.geometry.setDrawRange(0, 900);
          halo.material.visible = false;
        }, n);
    await hafif(w > 900 ? 0.15 : 0.25);
    const v = await p.evaluate(() => {
      const { d, yuk } = { d: __uyg.d, yuk: __uyg.yuk },
        c = {};
      for (const k of ['yp', 'yd', 'dn', 'kp']) c[k] = [...new Uint8Array(d[k].buffer, d[k].byteOffset, d[k].byteLength)];
      return [c, yuk && [yuk.length, yuk.reduce((a, b) => a + b, 0)]];
    });
    for (const k in v[0])
      den('veri ' + k, createHash('sha256').update(Buffer.from(v[0][k])).digest('hex').slice(0, 16) === oz[k]);
    console.log('yükseklik toplamı', v[1]);
    den('yükseklik haritası', v[1] && Math.abs(v[1][1] - 111313.5) < 1);
    const I = p.locator('#plan input[type=search]'),
      yaz = async (i, m) => {
        await I.nth(i).fill(m);
        await I.nth(i).press('Enter');
      };
    await p.click('[data-is=iki]');
    await yaz(0, 'levent');
    await yaz(2, 'kozyata');
    await p.waitForSelector('.sonuclar button');
    den('303 semt', /^303/.test((await p.locator('#plansonuc').innerText()).trim()));
    await p.locator('.sonuclar button').first().click();
    await p.locator('.dugmeler button').first().click();
    await p.waitForFunction(() => /Altunizade/.test(document.querySelector('#kartbas').textContent)).catch(() => {});
    den('yol kartı', /Altunizade.*Levent/.test(await p.locator('#kartbas').textContent()));
    const dk = +(await p.locator('#cumle').innerText()).match(/(\d+)\s*dakika/)?.[1];
    den('Altunizade–Levent 13–19 dk: ' + dk, dk >= 13 && dk <= 19);
    for (const k of ['buk', 'semt', 'trafik']) {
      await p.click(`#kip [data-kip=${k}]`);
      await p.waitForTimeout(800);
      den('görünüm ' + k, await p.evaluate(k => __uyg.st.kip === k, k));
    }
    // arazi, yollar ve sütunlar gerçekten çiziliyor mu: her biri gizlenince kare belirgin değişmeli
    const cizim = await p.evaluate(() => {
      const { R, S, C, zemin, yol, ayak } = __uyg.G,
        g = R.getContext(),
        [W, H] = [g.drawingBufferWidth, g.drawingBufferHeight],
        kare = () => {
          const a = new Uint8Array(W * H * 4);
          R.render(S, C);
          g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, a);
          return a;
        },
        tam = kare(),
        fark = m => {
          const v = m.visible;
          m.visible = false;
          const a = kare();
          m.visible = v;
          let n = 0;
          for (let i = 0; i < a.length; i += 4)
            if (Math.abs(a[i] - tam[i]) + Math.abs(a[i + 1] - tam[i + 1]) + Math.abs(a[i + 2] - tam[i + 2]) > 12) n++;
          return +((400 * n) / a.length).toFixed(2);
        };
      return { zemin: fark(zemin), yol: fark(yol), ayak: ayak?.isObject3D ? fark(ayak) : null };
    });
    console.log('gizlenince değişen %', cizim);
    den('arazi çiziliyor', cizim.zemin > 5);
    den('yollar çiziliyor', cizim.yol > 0.3);
    // hikâyeyi ortasında bitirmek: hesap sürerken seçim silinir
    const bas = k => p.evaluate(k => document.querySelector(k).click(), k); // yavaş çizimde düğmenin durulmasını beklemeden
    await bas('#hikaye');
    for (let i = 0; i < 4; i++) {
      await bas('#turileri');
      await p.waitForTimeout(300);
    }
    await bas('#turkapat');
    await p.waitForTimeout(1500);
    den('hikâye bitti', await p.evaluate(() => !__uyg.st.org && document.querySelector('#tur').hidden));
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    den('yana taşma yok', tasma <= 0);
    fs.mkdirSync('goruntu', { recursive: true });
    await p.screenshot({ path: `goruntu/${process.env.TARAYICI || 'chromium'}-${w}.png` });
  },
  { w: +w, h: +hh, tel: +tel },
);
