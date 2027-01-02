// TEST 2 çalışıyor mu: gerçek tıklama, arama, klavye, hikâyeler, günler; verilen ekran boyunda
const [, , w, h, tel, bolum] = process.argv.map((x, i) => (i == 4 ? +x : x));
let ok = 0,
  kotu = [];
const T0 = Date.now(),
  den = (a, s) => {
    if (process.env.SES) console.log(((Date.now() - T0) / 1e3).toFixed(0) + ' sn', s ? '+' : '-', a);
    s ? ok++ : kotu.push(a);
  };
require('./cek.js')(
  async (p, H) => {
    const kare = (n = 6) =>
        p.evaluate(
          n =>
            new Promise(r => {
              const s = window.__kare + n,
                f = () => (window.__kare >= s ? r() : setTimeout(f, 60));
              f();
            }),
          n,
        ),
      D = () =>
        p.evaluate(() => ({
          kip: __uyg.st.kip,
          org: __uyg.st.org?.ad,
          son: __uyg.st.son?.ad,
          saat: __uyg.st.saat,
          gun: __uyg.st.gun,
          c: document.querySelector('#cumle').textContent,
          k: !document.querySelector('#kart').hidden,
          ks: document.querySelector('#kartsoz').textContent,
        }));
    await p.evaluate(() => {
      const G = __uyg.G;
      G.R.setPixelRatio(0.2);
      G.duvar.geometry.instanceCount = 300;
      G.cati.geometry.setDrawRange(0, 900);
      G.zemin.geometry.setDrawRange(0, 3000);
      G.halo.material.visible = false;
      G.sutun.geometry.instanceCount = 40;
      G.yol.geometry.instanceCount = 4000;
    });
    den('giriş düğmesi', await p.locator('#goster').isVisible());
    let d;
    p.setDefaultTimeout(15000);
    if (bolum == 'tur') {
      await p.click('#goster');
      await kare(3);
      let once = '';
      for (let i = 0; i < 12; i++) {
        const t = await p.locator('#turbas').textContent(),
          s = await p.locator('#tursoz').textContent();
        den('hikâye ' + i, t.length > 5 && !/NaN|undefined|Infinity/.test(s));
        den('metin değişir ' + i, s !== once);
        once = s;
        const r = await p.locator('#tur').boundingBox();
        den('tur ekranda ' + i, r.x >= 0 && r.x + r.width <= +w && r.y > 0 && r.y + r.height <= +h);
        await kare(2);
        await p.evaluate(() => document.querySelector('#turileri').click());
      }
      den('tur bitti', await p.locator('#tur').isHidden());
      await p.evaluate(() => __uyg.oynat(false));
    } else if (bolum == 'yeni') {
      await p.click('#gec');
      await p.waitForTimeout(1100);
      await p.evaluate(() => __uyg.oynat(false));
      const tx = s => p.locator(s).textContent(),
        rota = () =>
          p.waitForFunction(
            () =>
              __uyg.sure.filter(x => x).length === 24 && (!__uyg.st.kapali || document.querySelector('#kapaliek').textContent),
          );
      await p.evaluate(() => {
        const u = __uyg;
        u.saatKoy(18.5);
        u.orgKoy(u.yerler[1]);
        u.sonKoy(u.yerler[2]);
      });
      await rota();
      await kare(3);
      den('toplu ' + (await tx('#toplu')), /^[A-ZOM].*(le|la) \d+ dk, \d+ dakikası yürüyüş .*Metrobüs/.test(await tx('#toplu')));
      den('şerit çizilir', await p.evaluate(() => __uyg.G.toplu.visible && __uyg.G.toplu.children.length > 3));
      den('üst yazı', /[ae]?l[ae] \d+ dakika\./.test(await tx('#altcumle')));
      const sg = async (a, s) => {
        const k = await p.locator(s).boundingBox(),
          z = await p.locator('#oynat').boundingBox(),
          c = await p.locator('#cumle').boundingBox();
        den(
          a + ' sığar ' + [k.y, k.y + k.height, z.y].map(Math.round),
          k.y >= c.y + c.height - 2 &&
            k.y + k.height <= ((await p.locator('#zaman').isVisible()) ? z.y + 40 : +h) &&
            k.x >= 0 &&
            k.x + k.width <= +w,
        );
      };
      await sg('rota kartı', '#kart');
      await p.evaluate(() => __uyg.saatKoy(3.5));
      den('gece ' + (await tx('#toplu')), /le \d+ dk|bulunamadı/.test(await tx('#toplu')));
      await p.evaluate(() => __uyg.saatKoy(18.5));
      const once = await p.evaluate(() => __uyg.sure[18]);
      await p.locator('#gecis .on button').click();
      await rota();
      await kare(3);
      const k1 = await p.evaluate(() => [__uyg.st.kapali, __uyg.sure[18]]);
      den('geçiş kapanır ' + once + ' ' + k1, k1[0] > 0 && k1[1] > once);
      den('uzama ' + (await tx('#kapaliek')), /dakika uzatıyor/.test(await tx('#kapaliek')));
      den('kapalı yazısı', /kapalı\. Aç/.test(await tx('#kapaliyaz')));
      await sg('kapalı kart', '#kart');
      den('yıllık gizli', !(await p.locator('#sekme').isVisible()));
      await p.evaluate(() => {
        const u = __uyg;
        u.kapaliKoy(7);
      });
      await rota();
      den(
        'üçü kapalı: YSS',
        await p.evaluate(() => {
          const g = __uyg.gecisS[18];
          return g[3] < 1e8 && g[0] > 1e8 && Math.abs(g[3] - __uyg.sure[18]) < 0.1;
        }),
      );
      den(
        'hepsi kapanmaz',
        await p.evaluate(() => {
          __uyg.kapaliKoy(15);
          return __uyg.st.kapali === 7;
        }),
      );
      await p.click('#kapaliyaz');
      await rota();
      den('açınca aynı', await p.evaluate(o => __uyg.st.kapali === 0 && Math.abs(__uyg.sure[18] - o) < 1e-6, once));
      await p.click('#resimyap');
      await p.waitForFunction(() => document.querySelector('#resim').open);
      {
        const r = await p.evaluate(async () => {
          const i = document.querySelector('#resimg');
          await i.decode();
          return [i.naturalWidth, i.naturalHeight, i.alt, Math.round(__uyg.yil[2][0]) + Math.round(__uyg.yil[2][1])];
        });
        den('kart ' + r, r[0] === 1080 && r[1] === 1350 && r[3] > 60 && r[2].includes(`yılda ${r[3]} saat`));
      }
      {
        const b = await p.locator('#resim').boundingBox();
        den('kart ekranda', b.y >= 0 && b.y + b.height <= +h);
      }
      const ind = p.waitForEvent('download', { timeout: 4000 }).catch(() => 0);
      if (!+tel) {
        await p.click('#resimindir');
        den('iner', !!(await ind));
      }
      await p.click('#resimkapat');
      await p.click('[data-kip=semt]');
      await p.waitForFunction(() => __uyg.G.U.uSemt.value > 0.95);
      for (const [o, r] of [
        ['hastane', /hastaneye \d+ dakika/],
        ['kopru', /kapalı: karşıya \+\d+,\d dakika/],
        ['yil', /\d+ semt sıkıştı, \d+ semt geceye göre rahatladı/],
      ]) {
        await p.click(`[data-o=${o}]`);
        await kare(3);
        den(o + ' ' + (await tx('#cumle')), r.test(await tx('#cumle')));
        await sg(o, '#semtkart');
        await p.locator('#semtliste button').first().click();
        await kare(2);
        const s = await tx('#semtsoz');
        den(o + ' seçili: ' + s, s.length > 20 && !/NaN|undefined|Infinity/.test(s + (await tx('#cumle'))));
        await sg(o + ' seçili', '#semtkart');
        await p.fill('#arama', 'tuzla');
        await p.keyboard.press('Enter');
        await kare(2);
        den(o + ' ilçe', /mahallenin ortalaması/.test(await tx('#semtsoz')) && !/NaN/.test(await tx('#semtsoz')));
        await p.keyboard.press('Escape');
      }
      den('ölçü değişince köprü açılır', await p.evaluate(() => __uyg.st.kapali === 0));
      await p.click('[data-o=kopru]');
      await p.evaluate(() => {
        const u = __uyg;
        u.semtSec(u.semt.find(s => s.ad === 'Levent'));
      });
      await p.click('#semtgit');
      await kare(2);
      den('kapalıyken yola geçer', await p.evaluate(() => __uyg.st.kapali === 1 && __uyg.st.kip === 'erisim'));
      await p.click('[data-kip=trafik]');
      den('trafikte açılır', await p.evaluate(() => __uyg.st.kapali === 0));
      await p.evaluate(() => {
        const u = __uyg;
        u.kapaliKoy(0);
        u.sonKoy(null);
      });
      await p.click('[data-kip=trafik]');
      await p.click('[data-gun=guncel]');
      await kare(3);
      den(
        'güncel gün ' + (await tx('#gunadi')) + ' ' + (await tx('#altcumle')),
        /^(Son dört hafta|Eski veri)$/.test(await tx('#gunadi')) && /iş günleri, tahmin/.test(await tx('#altcumle')),
      );
      den('güncel akşam 2024’ten yavaş', await p.evaluate(() => __uyg.b.ozet.guncel[18][0] < __uyg.b.ozet.hici[18][0]));
      await p.click('#simdi');
      await kare(3);
      await p.click('[data-kip=semt]');
      await kare(2);
      await p.click('[data-kip=trafik]');
      await kare(3);
      den('Şu an dönünce kalır', (await p.getAttribute('#simdi', 'aria-pressed')) === 'true');
      den(
        'şu an ' + (await tx('#altcumle')),
        /tahmin/.test(await tx('#altcumle')) && (await p.getAttribute('#simdi', 'aria-pressed')) === 'true',
      );
      {
        const ac = await p.locator('#indeksac').isVisible();
        den('indeks düğmesi', ac);
        if (ac) {
          await p.click('#indeksac');
          await kare(2);
          den(
            'indeks ' + (await tx('#indekssoz')),
            /2015’te [1-9]\d, 2017’de [1-9]\d, 2026’da [1-9]\d\. .* [1-9]\d idi/.test(await tx('#indekssoz')),
          );
          const e = await p.locator('#indeks').boundingBox();
          den('indeks sığar ' + Math.round(e.y + e.height), e.y >= 0 && e.y + e.height <= +h && e.x >= 0 && e.x + e.width <= +w);
          await p.locator('#indekscizim svg').click({ position: { x: 90, y: 90 } });
          den('indeks okunur ' + (await tx('#indeksucu')), / 201\d: \d+/.test(await tx('#indeksucu')));
          await p.click('#indeksgit');
          await kare(2);
          den('haritada güncel', await p.evaluate(() => __uyg.st.gun === 'guncel' && __uyg.st.saat === 18.5));
        }
      }
      {
        await p.click('#kazaac');
        await p
          .waitForFunction(
            () =>
              [...document.querySelectorAll('#etiketler span')].some(
                e => /\d \D*$|\d$/.test(e.textContent) && +getComputedStyle(e).opacity > 0.5,
              ),
            null,
            { timeout: 15000 },
          )
          .catch(() => {});
        await kare(4);
        den('kaza ' + (await tx('#cumle')), /%\d+’i D100/.test(await tx('#cumle')));
        den(
          'kaza etiketi',
          (await p.evaluate(() => [...document.querySelectorAll('.kazaet')].filter(e => +e.style.opacity > 0).length)) >=
            (+w < 500 ? 1 : 2),
        );
        den('taşma yok', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await p.click('#kazaac');
        await kare(2);
        den(
          'kaza kapanır',
          await p.evaluate(() => !__uyg.st.kaza && [...document.querySelectorAll('.kazaet')].every(e => +e.style.opacity === 0)),
        );
      }
      await p.evaluate(() => __uyg.gunSec('hici'));
      await p.evaluate(() => {
        const u = __uyg;
        u.evAc(u.yerler.find(y => y.ad === 'Maslak'));
      });
      await kare(2);
      await p.click('[data-a=toplu]');
      den('toplu ev ' + (await tx('#evsoz')), /\d+ semt sığıyor\. İlçe/.test(await tx('#evsoz')));
      await p.locator('#evliste button').first().click();
      den('toplu semt ' + (await tx('#evsoz')), /: sabah \d+, akşam \d+ dk\.$/.test(await tx('#evsoz')));
      {
        const e = await p.locator('#evkart').boundingBox();
        den('ev kartı ekranda', e.y + e.height <= +h);
      }
      await p.click('#evyol');
      await rota();
      await p.click('#evdon');
      den('dönüşte araç kalır', await p.evaluate(() => __uyg.st.ev.arac === 'toplu'));
    } else if (bolum == 'ev') {
      await p.click('#gec');
      await p.waitForTimeout(1100);
      await p.evaluate(() => __uyg.oynat(false));
      await p.fill('#arama', 'maslak');
      await p.keyboard.press('Enter');
      await kare(2);
      await p.click('#kartev');
      await kare(3);
      const N = () => p.evaluate(() => __uyg.sigan().length),
        ek = async () => {
          const s = await p.locator('#evkart').boundingBox(),
            c = await p.locator('#cumle').boundingBox();
          return s.y >= c.y + c.height - 1 && s.y + s.height <= +h;
        };
      const n30 = await N();
      den('30 dk ' + n30, n30 > 20 && n30 < 300);
      den('kart sığar', await ek());
      den('listede iş yerinin kendisi yok', !/ 0 dk|Maslak,/.test(await p.locator('#evliste').innerText()));
      den(
        'iş etiketi',
        await p.evaluate(() => [...document.querySelectorAll('.isyeri')].map(e => e.textContent).join() === 'Maslak'),
      );
      den(
        'liste',
        (await p.locator('#evliste button').count()) === 5 &&
          /kötü günde de sığan \d+/.test(await p.locator('#evsoz').textContent()),
      );
      await p.locator('#evsinir').focus();
      await p.keyboard.press('ArrowRight');
      den('süre uzar, semt artar', (await N()) > n30);
      den('büyük sayı', (await p.locator('#saat').textContent()) === '35 dk');
      den(
        'sayılar rota ile aynı',
        await p.evaluate(() => {
          const u = __uyg,
            s = u.sigan()[5],
            w = u.ag.sureler(0),
            i = u.st.ev.is[0],
            [g, d] = s.ev[0],
            f = (a, z, c) => u.ag.guzergah(u.ag.ulas(u.ag.kapi(a), w, true, [c, 1]), z).dk;
          return Math.abs(f(s, i, 9 - g / 60) - g) < 0.5 && Math.abs(f(i, s, 18) - d) < 0.05;
        }),
      );
      await p.fill('#arama', 'kozyata');
      await p.keyboard.press('Enter');
      await kare(3);
      den('iki iş yeri', (await p.locator('#evis li').count()) === 2 && (await N()) > 0);
      den('iki işle kart sığar', await ek());
      den(
        'etiket okunur',
        await p.evaluate(() => getComputedStyle(document.querySelector('.isyeri')).color !== 'rgb(255, 255, 255)'),
      );
      await p.locator('#evliste button').first().click();
      den('semt seçilir', /sabah \d+, akşam \d+ dk; Kozyatağı.*Kötü günde \d+/.test(await p.locator('#evsoz').textContent()));
      den('odak yolda', await p.evaluate(() => document.activeElement.id === 'evyol'));
      den('seçiliyken sığar', await ek());
      await p.keyboard.press('Escape');
      den('esc seçimi kaldırır', await p.locator('#evliste').isVisible());
      await p.locator('#evis button').first().click();
      den('iş yeri kaldırılır', (await p.locator('#evis li').count()) === 1);
      await p.locator('#evliste button').first().click();
      const sb = +(await p.locator('#evsoz').textContent()).match(/sabah (\d+)/)[1];
      await p.click('#evyol');
      await kare(3);
      await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
      const ks = await p.evaluate(() => __uyg.sure[Math.floor(__uyg.st.saat)]);
      den(`yol kartı aynı sabah süresi: ${sb} / ${ks.toFixed(1)}`, Math.abs(ks - sb) <= 1);
      d = await D();
      den(
        'yola geçer',
        d.kip === 'erisim' &&
          !!d.son &&
          d.k &&
          !(await p.locator('#evkart').isVisible()) &&
          (await p.locator('#zaman').isVisible()),
      );
      den('odak yol kartında', await p.evaluate(() => document.activeElement.id === 'kartbas'));
      {
        const s = await p.locator('#kart').boundingBox(),
          z = await p.locator('#zaman').boundingBox();
        den('yol kartı sığar ' + (s.y + s.height) + ' ' + z.y, s.y > 0 && s.y + s.height <= z.y + 40);
      }
      await p.locator('#evdon').click();
      await kare(2);
      den(
        'listeye dönülür',
        (await p.locator('#evis li').count()) === 1 && /^\d+ semt/.test(await p.locator('#evsoz').textContent()),
      );
      {
        const k = await p.evaluate(() => {
          const u = __uyg,
            o = u.st.ev.sinir;
          u.evSec(u.semt.find(s => s.em > o + 20));
          return [o, u.st.ev.sinir, document.querySelector('#evsoz').textContent];
        });
        den('sınır değişmez', k[0] === k[1] && /aşıyor/.test(k[2]));
      }
      await p.click('#evkapat');
      {
        const s = await p.locator('#semtis').boundingBox(),
          z = await p.locator('#zaman').boundingBox();
        den('düğme açıkta', s.y + s.height <= z.y + 20);
      }
      await p.click('#semtis');
      den('işsiz açılış', /İş yerinizi arayın/.test(await p.locator('#evsoz').textContent()));
      await p.fill('#arama', 'tuzla');
      await p.keyboard.press('Enter');
      await kare(2);
      den('ilçe merkezi', /Tuzla merkezi/.test(await p.locator('#evis').textContent()));
      await kare(2);
      await p.click('#evkapat');
      den(
        'kapat semtlere döner',
        (await p.locator('#semtkart').isVisible()) && /\d\d:\d\d/.test(await p.locator('#saat').textContent()),
      );
      await p.click('[data-kip=trafik]');
      den(
        'trafik temiz',
        await p.evaluate(() => !document.body.classList.contains('evde') && !document.body.classList.contains('semtte')),
      );
    } else if (bolum == 'semt') {
      await p.click('#gec');
      await p.waitForTimeout(1100);
      await p.evaluate(() => __uyg.oynat(false));
      const x = +w * 0.62,
        y = +h * (tel ? 0.45 : 0.42);
      await p.click('[data-kip=semt]');
      await p.evaluate(() => __uyg.saatKoy(18.5));
      await p.waitForFunction(() => __uyg.G.U.uSemt.value > 0.95 && !0);
      await kare(3);
      den('semt özeti', /En çok uzayan .*katı/.test((await D()).c) && (await p.locator('#semtliste li button').count()) === 5);
      {
        const sb = await p.locator('#semtkart').boundingBox(),
          zz = await p.locator('#oynat').boundingBox();
        den('semt kartı sığar', sb.y > 0 && sb.y + sb.height <= zz.y + 2);
      }
      await p.fill('#arama', 'moda');
      await p.keyboard.press('Enter');
      await kare(2);
      den(
        'semt arama ' + (await p.locator('#semtbas').textContent()),
        /Moda|Caferağa|Osmanağa/.test(await p.locator('#semtbas').textContent()),
      );
      {
        const sb = await p.locator('#semtkart').boundingBox(),
          zz = await p.locator('#oynat').boundingBox();
        den('seçili kart sığar', sb.y > 0 && sb.y + sb.height <= zz.y + 2);
      }
      den('ad açıklaması', /^Moda için en yakın/.test(await p.locator('#semtsoz').textContent()));
      await p.fill('#arama', 'tuzla');
      await p.keyboard.press('Enter');
      await kare(2);
      den(
        'ilçe',
        /Tuzla ilçesi/.test(await p.locator('#semtbas').textContent()) &&
          /mahallenin ortalaması/.test(await p.locator('#semtsoz').textContent()),
      );
      await p.waitForTimeout(2300);
      await kare(3);
      {
        const e = await p.evaluate(() => {
          const e = [...document.querySelectorAll('.secili')][0].getBoundingClientRect();
          return [e.x, e.y, innerWidth, innerHeight];
        });
        den('seçilen ekranda ' + e, e[0] > 0 && e[0] < e[2] && e[1] > (e[2] < 760 ? 255 : 0) && e[1] < e[3]);
      }
      await p.keyboard.press('Escape');
      den('esc', await p.evaluate(() => !__uyg.st.semt));
      await p.locator('#semtliste button').first().focus();
      await p.evaluate(() => __uyg.saatKoy(8.5));
      den('odak kalır', await p.evaluate(() => !!document.activeElement.closest('#semtliste')));
      await p.keyboard.press('Enter');
      den('odak başlıkta', await p.evaluate(() => document.activeElement.id === 'semtbas'));
      await p.click('#semtkapat');
      await p.evaluate(() => {
        __uyg.uc(2, 0, 30, 0.7, 0, 0);
      });
      await kare(3);
      tel ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y);
      await kare(2);
      den('sütuna dokunma', await p.evaluate(() => !!__uyg.st.semt));
      if (await p.evaluate(() => !!__uyg.st.semt)) {
        await p.click('#semtgit');
        await kare(2);
        d = await D();
        den('semtten erişime', d.kip === 'erisim' && !!d.org);
        await p.click('[data-gun=ramazan]');
        await p.click('[data-kip=semt]');
        await p.click('[data-kip=trafik]');
        den('gün geri gelir', (await D()).gun === 'ramazan');
      }
    } else {
      await p.click('#gec');
      await p.waitForTimeout(1100);
      await p.evaluate(() => __uyg.oynat(false));
      await p.fill('#arama', 'kadikoy');
      await p.keyboard.press('Enter');
      await kare(3);
      d = await D();
      den('Türkçesiz arama', /Kadıköy/.test(d.org || '') && d.kip == 'erisim' && d.k);
      den('ek', /Kadıköy.*’(den|ten|nden)/.test(d.c));
      await p.evaluate(() => {
        const u = __uyg;
        u.uc(2, 0, 20, 0.7, 0, 0);
      });
      await kare(3);
      const x = +w * 0.62,
        y = +h * (tel ? 0.45 : 0.42);
      tel ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y);
      await kare(3);
      await p.waitForFunction(() => __uyg.st.son && __uyg.sure.filter(x => x).length === 24).catch(() => 0);
      await kare(2);
      d = await D();
      den('haritaya dokunma varış seçer ' + JSON.stringify(d).slice(0, 160), !!d.son && /dk/.test(d.ks));

      await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
      await p.evaluate(() => {
        const u = __uyg;
        u.orgKoy(u.yerler[1]);
        u.sonKoy(u.yerler[2]);
      });
      await kare(2);
      den('köprü listesi', (await p.locator('#gecis li').count()) === 4);
      den('yıllık', /yaklaşık \d+ saat/.test(await p.locator('#mesaisoz').textContent()));
      for (let i = 0; i < 3; i++) {
        await p.evaluate(() => window.dispatchEvent(new Event('resize')));
        den('ilk sekme çıkış ' + i, (await p.locator('#yetis').isVisible()) && !(await p.locator('#yillik').isVisible()));
      }
      await p.click('[data-s=yil]');
      {
        const m = await p.locator('#mesaisoz').boundingBox(),
          i = await p.locator('#islem').boundingBox();
        den('yıllık açıkta', m.y + m.height <= i.y + 2 && !(await p.locator('#yetis').isVisible()));
      }
      await p.locator('#mesai button').nth(4).click();
      {
        const t = await p.locator('#mesaisoz').textContent();
        den('mesai kayar ' + t, /10:00.*20:00.*saat az/.test(t));
      }
      await p.locator('#mesai button').nth(2).click();
      await p.click('[data-s=cikis]');
      if (!+tel) {
        const o = await p.evaluate(() => {
          const k = document.querySelector('#kart');
          return [k.scrollHeight, k.clientHeight];
        });
        den('kart taşmaz ' + o, o[0] <= o[1] + 2);
      }
      const kb = await p.locator('#ucur').boundingBox(),
        zb = await p.locator('#zaman').boundingBox();
      den('düğme görünür', kb.y + kb.height <= zb.y + 36);
      await p.evaluate(() => __uyg.saatKoy(18.5));
      await p.click('#ucur');
      await p.evaluate(() => {
        __uyg.ucak.t = 99;
      });
      await kare(3);
      {
        const b = await p.evaluate(() => Math.round(__uyg.sure[18]));
        den('uçuş biter ' + b, (await D()).c.includes(`Vardınız: ${b} dakika`) && b > 25);
      }
      await p.click('#ucusbit');
      await p.click('#bulus');
      await kare(3);
      den('buluşma', /Ortada: ./.test((await D()).c));
      await p.click('#kartkapat');

      await p.evaluate(() => {
        const u = __uyg;
        u.sonKoy(null);
        u.sonKoy({ ad: 'x', x: u.st.org.x, y: u.st.org.y });
      });
      den('aynı yer reddi', !(await D()).son);
      await p.evaluate(() => {
        const u = __uyg;
        u.sonKoy(u.yerler[2]);
      });
      await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
      const kr = await p.locator('#kartkapat').boundingBox();
      den(
        'kapat üstü boş',
        await p.evaluate(([x, y]) => document.elementFromPoint(x, y).id === 'kartkapat', [kr.x + 22, kr.y + 22]),
      );
      if (!+tel) {
        const gr = await p.locator('#grafik').boundingBox();
        await p.mouse.click(gr.x + gr.width * (8.5 / 24), gr.y + 20);
        await p.waitForFunction(() => __uyg.st.hedefSaat === null);
        den('grafikten saat', Math.abs((await D()).saat - 8.5) < 0.1);
        await p.evaluate(() => __uyg.saatKoy(18.5));
      }
      await p.selectOption('#varis', '9');
      const ci = await p.locator('#cikis').textContent();
      den('yetiş ' + ci, /çıkış 08:\d\d: yol \d+ dakika, \d+ dakikası/.test(ci));
      await p.click('#ucur');
      await p.waitForFunction(() => __uyg.ucak.t > 4);
      const uy = await p.evaluate(() => {
        const v = __uyg.G.ben.position.clone().project(__uyg.G.C);
        return (1 - v.y) / 2;
      });
      den('ışık görünür ' + uy.toFixed(2), uy > 0.3 && uy < 0.8);
      await p.click('[data-gun=kar]');
      await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
      den('gün uçuşu bitirir', await p.evaluate(() => !__uyg.ucak && document.querySelector('#yillik').hidden));
      await p
        .waitForFunction(() => __uyg.G.C.position.y > 9, null, { timeout: 9000 })
        .then(
          () => ok++,
          () => kotu.push('kamera yerde'),
        );
      await p.click('[data-gun=hici]');
      await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
      den(
        'ada yok',
        await p.evaluate(
          () => !__uyg.yerler.some(y => /Heybeli|Burgaz|Kınalı|^Adalar/.test(y.ad)) && __uyg.yerler.some(y => y.ad === 'Beykoz'),
        ),
      );
      await p.evaluate(() => __uyg.sonKoy(null));
      await p.fill('#arama', 'istanbul hava');
      den('havalimanı', /İstanbul Havalimanı/.test(await p.locator('#sonuclar').textContent()));
      await p.fill('#arama', 'zzzz');
      den('boş sonuç', /Bulunamadı/.test(await p.locator('#sonuclar').textContent()));
      await p.keyboard.press('Escape');
      await p.click('[data-kip=buk]');
      den(
        'bükme',
        await p
          .waitForFunction(() => __uyg.G.U.uMorf.value > 0.95)
          .then(
            () => true,
            () => false,
          ),
      );
      await p.click('[data-kip=trafik]');
      for (const g of ['hsonu', 'cum', 'ramazan', 'kar', 'yasak', 'mart8', 'hici']) {
        await p.click(`[data-gun=${g}]`);
        await kare(2);
        d = await D();
        den('gün ' + g, d.gun == g && /%|kadar/.test(d.c));
      }
      await p.locator('#surgu').focus();
      await p.keyboard.press('ArrowRight');
      const a = (await D()).saat;
      await p.keyboard.press('ArrowRight');
      den('klavye saat', (await D()).saat > a);
      await p.click('#simdi');
      await p.waitForFunction(() => __uyg.st.hedefSaat === null);
      {
        const s = await p.evaluate(() => {
          const q = new Date(Date.now() + 108e5);
          return Math.abs(__uyg.st.saat - (q.getUTCHours() + q.getUTCMinutes() / 60));
        });
        den('şu an', s < 0.1);
      }
      await p.click('#hakkinda');
      den('bilgi', await p.locator('#bilgi').isVisible());
      await p.keyboard.press('Escape');
      den('yatay taşma', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    const gl = await p.evaluate(() => {
      const g = document.querySelector('canvas').getContext('webgl2');
      return g.getError();
    });
    den('WebGL hata ' + gl, gl === 0);
    const g = H.filter(x => !/GPU stall|status of 5\d\d/.test(x));
    den('konsol ' + g.join('|'), !g.length);
    console.log('EKRAN', bolum, w, h, 'geçen', ok, 'kalan', kotu.length, kotu);
    if (kotu.length) process.exitCode = 1;
  },
  { w: +w, h: +h, tel: +tel },
);
