// README'deki kullanım GIF'inin kareleri: soru, cevap, yol. node test/tanitim-gif.js <klasör> (DIL=en: İngilizce)
// Sonra: python3 test/tanitim-gif.py <klasör> gorsel/ornek.gif
const [, , dir] = process.argv,
  fs = require('fs'),
  en = process.env.DIL === 'en';
fs.mkdirSync(dir, { recursive: true });
require('./cek.js')(
  async p => {
    p.setDefaultTimeout(20000);
    const L = [];
    let no = 0;
    // harita yalnız istenince çizilir: yazılım çiziciyle bir kare saniyeler sürüyor. Beklerken küçük, karede tam boy
    const kare = (oran, n) =>
        p.evaluate(
          ([oran, n]) =>
            new Promise(r => {
              const { R, duvar, cati, halo } = __uyg.G,
                hafif = oran < 1;
              window.tam ||= [duvar.geometry.instanceCount, cati.geometry.drawRange.count];
              R.setPixelRatio(oran);
              duvar.geometry.instanceCount = hafif ? 300 : window.tam[0];
              cati.geometry.setDrawRange(0, hafif ? 900 : window.tam[1]);
              halo.material.visible = !hafif;
              const son = window.__kare + n,
                f = () => (window.__kare >= son ? ((window.dur = true), r()) : setTimeout(f, 5));
              window.dur = false;
              window.devam();
              f();
            }),
          [oran, n],
        ),
      cek = async (sn, harita = false) => {
        if (harita) {
          await kare(0.15, 40);
          await kare(1, 2);
        }
        const f = String(no++).padStart(3, '0') + '.png';
        await p.screenshot({ path: `${dir}/${f}` });
        console.log(f, Math.round(performance.now() / 1000));
        L.push(`file '${f}'\nduration ${sn}`);
      },
      git = async s => {
        const b = await s.boundingBox();
        await p.evaluate(
          ([x, y]) => {
            const e = document.querySelector('#imlec');
            e.style.left = x + 'px';
            e.style.top = y + 'px';
          },
          [b.x + b.width * 0.86, b.y + b.height * 0.6],
        );
      },
      bas = async s => {
        await git(s);
        await cek(0.7);
        await s.evaluate(e => e.click());
      },
      I = p.locator('#plan input[type=search]'),
      yaz = async (i, m) => {
        await I.nth(i).focus();
        await git(I.nth(i));
        for (const k of [Math.ceil(m.length / 2), m.length]) {
          await I.nth(i).fill(m.slice(0, k));
          await cek(k === m.length ? 0.7 : 0.35);
        }
        await p.keyboard.press('Enter');
      };
    await p.evaluate(() => {
      const raf = window.requestAnimationFrame.bind(window),
        bek = [];
      window.requestAnimationFrame = f => (window.dur ? bek.push(f) : raf(f));
      window.devam = () => bek.splice(0).forEach(f => raf(f));
      const e = document.createElement('i');
      e.id = 'imlec';
      e.style.cssText =
        'position:fixed;left:90%;top:90%;z-index:99;width:22px;height:22px;margin:-11px;border-radius:50%;background:#ffffffb0;border:2px solid #0f171c;pointer-events:none';
      document.body.append(e);
    });
    await cek(1.4, true);
    await bas(p.locator('[data-is=iki]'));
    await cek(1.6, true); // 45 dakika sınırı okunsun
    await yaz(0, 'levent');
    await yaz(2, en ? 'kozyatagi' : 'kozyatağı');
    await p.waitForSelector('.sonuclar button');
    await p.evaluate(() => {
      document.activeElement.blur();
      document.querySelector('#plansonuc').scrollIntoView({ block: 'start' });
      document.querySelector('#imlec').style.cssText += ';left:44%;top:92%';
    });
    await cek(5, true);
    await bas(p.locator('.sonuclar button').first());
    await p.waitForSelector('.secilen');
    await p.evaluate(() => {
      document.querySelector('#plansonuc').scrollIntoView({ block: 'start' });
      document.querySelector('#imlec').style.cssText += ';left:44%;top:92%';
    });
    await cek(2.6, true);
    await p.locator('.dugmeler button').first().scrollIntoViewIfNeeded();
    await bas(p.locator('.dugmeler button').first());
    await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
    await p.evaluate(() => document.querySelector('#imlec').remove());
    await cek(4.2, true);
    fs.writeFileSync(`${dir}/liste.txt`, L.join('\n') + `\nfile '${String(no - 1).padStart(3, '0')}.png'\n`);
  },
  { w: 1000, h: 720 },
);
