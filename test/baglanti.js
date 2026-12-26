// Paylaşılan bağlantı aynı yolu açar; bozuk bağlantı sayfayı bozmaz
const cek = require('./cek.js'),
  K = [
    [
      'yol',
      '#a=1.64,-3.00&z=1.20,6.70&s=8.50&g=cum',
      s => s.org && s.son && s.gun === 'cum' && s.saat === 8.5 && s.kip === 'erisim' && s.giris,
    ],
    ['bük', '#a=-1.25,1.89&s=18.00&g=guncel&k=buk', s => s.org && !s.son && s.kip === 'buk' && s.gun === 'guncel'],
    ['bozuk', '#a=<b>,9&z=1,2&s=99&g=__proto__', s => !s.org && !s.giris],
    ['harita dışı', '#a=900,900', s => !s.org],
    ['bozuk gün', '#a=1.64,-3.00&g=constructor&s=-4', s => s.org && s.gun === 'hici' && s.saat === 18.5],
  ];
const kayit = console.log;
console.log = (...a) => {
  if (a[0] === 'KALDI') process.exitCode = 1;
  kayit(...a);
};
(async () => {
  for (const [ad, hash, den] of K.slice(+process.argv[2] || 0, +process.argv[3] || 9))
    await cek(
      async (p, h) => {
        await p.evaluate(() => __uyg.G.R.setPixelRatio(0.3)); // yazılımla çizimde tıklama kare beklemesin
        await p.waitForTimeout(1500);
        const s = await p.evaluate(() => {
          const u = __uyg.st;
          return {
            org: u.org?.ad,
            son: u.son?.ad,
            gun: u.gun,
            saat: u.saat,
            kip: u.kip,
            giris: document.querySelector('#giris').classList.contains('git'),
          };
        });
        let e = '';
        if (ad === 'yol') {
          await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
          await p.evaluate(() => document.querySelector('#resimyap').click());
          await p.waitForSelector('#resim[open]');
          await p.evaluate(() => document.querySelector('#baglanti').click());
          await p.waitForTimeout(300);
          e = await p.textContent('#resimsoz');
        }
        if (ad === 'bük') {
          // açık sayfada başka bağlantıya geçiş eski yolu, kipi ve köprüyü temizler
          const git = async h => {
            await p.evaluate(h => (location.hash = h), h);
            await p.waitForTimeout(5000);
            return p.evaluate(() =>
              [__uyg.st.org?.ad, __uyg.st.son?.ad, __uyg.st.kip, __uyg.st.kapali, __uyg.st.gun, !!__uyg.st.anlik].join('|'),
            );
          };
          const x = await git('#a=1.64,-3.00&z=1.20,6.70&s=8.50&g=cum&b=3&k=buk'),
            y = await git('#a=-1.25,1.89&s=9.00&g=simdi');
          await p.evaluate(() => {
            __uyg.gunSec('hsonu');
            __uyg.kipSec('semt');
          });
          const w = await git('#a=1.64,-3.00&s=9.00&g=ramazan');
          console.log(w === 'Kadıköy İskele||erisim|0|ramazan|false' ? 'GEÇTİ' : 'KALDI', 'Semtler’den', w);
          await git('#a=-1.25,1.89&s=9.00&g=simdi');
          const adres = await p.evaluate(() => location.hash);
          console.log(x === 'Kadıköy İskele|Levent|buk|3|cum|false' ? 'GEÇTİ' : 'KALDI', 'köprülü', x);
          console.log(
            y === 'Taksim||erisim|0|guncel|true' && /g=simdi/.test(adres) && !/s=0.00/.test(adres) ? 'GEÇTİ' : 'KALDI',
            'temizlenir',
            y,
            adres,
          );
        }
        console.log(den(s) ? 'GEÇTİ' : 'KALDI', ad, JSON.stringify(s), e);
      },
      { w: 1280, h: 760, hash, kalite: 'dusuk' },
    );
})();
