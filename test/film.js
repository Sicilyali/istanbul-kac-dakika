// (DIL=en: İngilizce) Bir gün, 20 saniye: Taksim'e göre bükülen şehir. Kareler: node test/film.js <klasör> <ilk> <son> [toplam]; 1080 × 1920
const [, , dir, A, Z, T = 300] = process.argv;
require('fs').mkdirSync(dir, { recursive: true });
require('./cek.js')(
  async p => {
    await p.evaluate(() => {
      const u = __uyg;
      document.querySelector('#gec').click();
      document.querySelector('#giris').hidden = true;
      u.oynat(false);
      u.saatKoy(4);
      u.orgKoy(u.yerler[0]);
      u.kipSec('buk', true);
      const s = document.createElement('style');
      s.textContent = `body::before,#kip,#lejant,#alet,#zaman,#kart,#ara,#hizli,#kapaliyaz,#gunadi{display:none!important}#ust{left:34px;top:54px;right:34px;width:auto}#saat{font-size:104px}#cumle{font-size:32px;max-width:none}#altcumle{display:none!important}#etiketler span{font-size:15px}#film{position:fixed;left:34px;right:34px;bottom:44px;z-index:9;text-shadow:0 1px 12px #000}#film h1{font:700 44px/1 var(--bas)}#film p{color:var(--sol);font-size:16px;margin-top:8px}`;
      document.head.append(s);
      const f = document.createElement('div');
      f.id = 'film';
      f.innerHTML =
        document.documentElement.lang === 'en'
          ? '<h1>How many minutes is Istanbul?</h1><p>Distance on this map is driving minutes from Taksim, not kilometres. Each ring is 15 minutes. Weekday average, IBB speed data 2024, adjusted to the TomTom Traffic Index.</p>'
          : '<h1>İstanbul kaç dakika?</h1><p>Haritada uzaklık kilometre değil, Taksim’den arabayla dakika. Her halka 15 dakika. Hafta içi ortalaması, İBB hız verisi 2024, TomTom Traffic Index’e göre ayarlı.</p>';
      document.body.append(f);
      u.uc(-0.5, -1, 118, 0.3, 0, 0);
      u.G.R.setPixelRatio(devicePixelRatio);
    });
    await p.waitForFunction(() => __uyg.alan.filter(x => x).length === 24);
    await p.evaluate(() => {
      document.querySelector('#kart').hidden = true;
      __uyg.K.maxDistance = 200;
      __uyg.uc(1, 0, 120, 0.12, 0, 0);
    });
    const N = n =>
      p.evaluate(
        n =>
          new Promise(r => {
            const s = window.__kare + n,
              f = () => (window.__kare >= s ? r() : setTimeout(f, 8));
            f();
          }),
        n,
      );
    await p.waitForFunction(() => __uyg.alan.filter(x => x).length === 24);
    await p.waitForFunction(() => __uyg.G.U.uMorf.value === 1, { timeout: 60000 });
    await N(3);
    const t = Date.now();
    for (let i = +A; i < +Z; i++) {
      await p.evaluate(s => __uyg.saatKoy(s), (3 + (i / T) * 24) % 24);
      await N(1);
      await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
    console.log('kare başı ms', Math.round((Date.now() - t) / (Z - A)));
  },
  { w: 540, h: 960, d: +process.env.PR || 2 },
);
