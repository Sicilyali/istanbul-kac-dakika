// Ana ekrandaki yedi soru: gerçek yazma ve tıklamayla örnek senaryolar. node test/gorev.js 390 844 1 iki|diger|yer|ayni
const [, , w, h, tel, bolum] = process.argv;
let ok = 0;
const kotu = [],
  den = (a, s) => (s ? ok++ : kotu.push(a));
require('./cek.js')(
  async p => {
    const dis = [];
    p.on('request', q => !/localhost|^blob|^data/.test(q.url()) && dis.push(q.url()));
    await p.evaluate(() => {
      const G = __uyg.G;
      G.R.setPixelRatio(0.2);
      G.duvar.geometry.instanceCount = 300;
      G.cati.geometry.setDrawRange(0, 900);
      G.zemin.geometry.setDrawRange(0, 3000);
      G.halo.material.visible = false;
    });
    const I = p.locator('#plan input[type=search]'),
      yaz = async (i, m) => {
        await I.nth(i).fill(m);
        await p.keyboard.press('Enter');
      },
      S = () => p.locator('#plansonuc').innerText(),
      bekle = re =>
        p.waitForFunction(r => new RegExp(r).test(document.querySelector('#plansonuc').innerText), re.source, { timeout: 20000 }),
      dk = t => [...t.matchAll(/gidiş (\d+), dönüş (\d+)/g)].map(m => [+m[1], +m[2]]);
    den('yedi soru', (await p.locator('#isler button').count()) === 7);
    den('yatay taşma yok', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const sor = async is => {
      if (await p.locator('#plan').isVisible()) await p.click('#planmenu');
      await p.click(`[data-is=${is}]`);
    };
    if (bolum === 'ayni') {
      await sor('kac');
      // en geç çıkış: soru ile kart aynı
      await yaz(0, 'akpınar');
      await yaz(1, 'hırka');
      await bekle(/Kötü güne/);
      const pc = (await S()).match(/\d\d:\d\d/)[0];
      await p.locator('.dugmeler button').last().click();
      await p.waitForFunction(
        () => __uyg.sure.filter(x => x).length === 24 && /\d\d:\d\d/.test(document.querySelector('#cikis').textContent),
      );
      const kc = (await p.locator('#cikis').textContent()).match(/\d\d:\d\d/)[0],
        dkk = s => +s.slice(0, 2) * 60 + +s.slice(3);
      den(`en geç çıkış panel ${pc}, kart ${kc}`, Math.abs(dkk(pc) - dkk(kc)) <= 1);
      await p.click('#plandon');
      await sor('arac');
      // toplu taşıma: panel, harita kartı ve paylaşılan bağlantı aynı dakikayı verir
      await yaz(0, 'sultançiftliği');
      const eski = await S();
      await yaz(1, 'gümüşpınar');
      await p.waitForFunction(t => document.querySelector('#plansonuc').innerText !== t, eski);
      await p.waitForTimeout(700);
      const pt = +(await p.locator('.cubuklar li').last().innerText()).match(/(\d+) dk/)[1];
      const kart = () =>
        p
          .waitForFunction(() => __uyg.sure.filter(x => x).length === 24 && document.querySelector('#toplu').textContent)
          .then(() => p.evaluate(() => [__uyg.topY.s[Math.floor(__uyg.st.saat)].dk, __uyg.sure[Math.floor(__uyg.st.saat)]]));
      await p.locator('.dugmeler button').last().click();
      await p.waitForTimeout(500);
      const k1 = await kart(),
        bag = await p.evaluate(() => __uyg.baglantiYaz());
      den(`toplu taşıma panel ${pt}, kart ${k1[0]}`, Math.abs(pt - k1[0]) <= 1.5);
      den('kesin çıkış yeni seçimde silinir', await p.evaluate(() => (__uyg.sonKoy(null), __uyg.st.cikis === null)));
      await p.evaluate(b => (location.hash = new URL(b).hash), bag);
      await p.waitForFunction(() => __uyg.st.son && __uyg.st.cikis);
      const k2 = await kart();
      den(
        `bağlantı aynı: ${k1} / ${k2}`,
        k1.every((v, i) => Math.abs(v - k2[i]) < 0.6),
      );
      await p.click('#plandon');
    } else if (bolum === 'yer') {
      // aynı adlı yakın yerler ayırt edilir; aynı ad ve açıklama iki kez yazılmaz
      den(
        'aynı adlı yerlerin açıklaması farklı',
        await p.evaluate(() => {
          const L = __uyg.yerler,
            yakin = (a, b) => a !== b && a.ad === b.ad && Math.hypot(a.x - b.x, a.y - b.y) < 2.5;
          return L.every(a => L.every(b => !yakin(a, b) || (a.not || a.il) !== (b.not || b.il)));
        }),
      );
      // ilçe merkezi noktası, o ilçenin çarşısından uzakta olmasın
      den(
        'ilçe merkezleri yerinde',
        await p.evaluate(() => {
          const L = __uyg.yerler,
            uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
            m = a => L.find(y => y.o === 1 && y.ad === a),
            b = a => L.find(y => y.ad === a && y.o !== 1);
          return (
            uz(m('Pendik'), b('Pendik Sahil Meydanı')) < 1 &&
            uz(m('Eyüpsultan'), b('Eyüpsultan Meydanı')) < 1 &&
            uz(m('Beykoz'), b('Beykoz İskelesi')) < 3
          );
        }),
      );
      await sor('bulus');
      await I.nth(0).fill('kozyata');
      const iki = await p.locator('.yerler [role=option]').allInnerTexts();
      den('iki Kozyatağı: ' + iki.join(' / ').replaceAll('\n', ' '), /metro çevresi/.test(iki[0]) && /mahalle/.test(iki[1]));
      await yaz(0, 'taksim');
      await yaz(1, 'kozyata');
      await bekle(/En uygun buluşma yeri/);
      den('buluşma listesi', (await p.locator('.sonuclar li').count()) === 5);
      const arabayla = await S();
      await p.getByRole('group', { name: 'Arkadaşınızın ulaşım türü' }).getByText('Toplu taşıma').click();
      await p.waitForFunction(t => document.querySelector('#plansonuc').innerText !== t, arabayla);
      den('toplu taşımayla gelen arkadaş', /En uygun buluşma yeri/.test(await S()));
      await p.getByText('Semtler', { exact: true }).last().click();
      await p.waitForTimeout(600);
      den('semtte buluşma', (await p.locator('.sonuclar li').count()) === 5);
      // listeden seçme: ilçe, sonra mahalle; ya da tür, sonra yer
      await p.locator('.listeac').first().click();
      await p.locator('.liste select').first().selectOption({ label: 'Kadıköy' });
      const mah = await p.locator('.liste select').last().locator('option').allInnerTexts();
      den('Kadıköy mahalleleri: ' + (mah.length - 1), mah.length > 28 && mah.includes('Caferağa') && mah.includes('Moda'));
      await p.locator('.liste select').first().selectOption({ label: 'Meydanlar' });
      await p.locator('.liste select').last().selectOption({ label: 'Boğa Heykeli (Altıyol)' });
      den('listeden seçilen yer', (await I.nth(0).inputValue()) === 'Boğa Heykeli (Altıyol), Kadıköy');
      // klavyeyle listede gezerken liste kapanmaz
      await p.locator('.liste select').last().focus();
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('ArrowDown');
      den('liste açık kalır', (await p.locator('.liste select').count()) === 2);
      // günlük yazım, İngilizce ad, kapsam dışı
      for (const [m, ad] of [
        ['cevahir avm', 'İstanbul Cevahir'],
        ['kapalı çarşı', 'Kapalıçarşı'],
        ['blue mosque', 'Sultanahmet Camii'],
        ['ytü', 'Yıldız Teknik'],
        ['üsküdar meydanı', 'Üsküdar İskele'],
        ['galata tower', 'Galata Kulesi'],
      ]) {
        await I.nth(1).fill(m);
        den(m, (await p.locator('#plan .yerler li').allInnerTexts()).join().includes(ad));
      }
      await I.nth(1).fill('adalar');
      den('kapsam dışı söylenir', /bu haritada yok/.test(await p.locator('#planform').innerText()));
      // gece kapalı yer önerilmez
      await yaz(0, 'bostanc');
      await yaz(1, 'levent');
      await p.getByText('Bilinen yerler', { exact: true }).last().click();
      await p.locator('#planform select[id]').last().selectOption('2');
      await bekle(/Bu saatte yalnız meydan/);
      den('gece AVM yok', !/Hilltown|Zorlu|Kanyon/.test(await S()));
      await p.click('#planharita');
      await p.waitForFunction(
        () => {
          const L = [...document.querySelectorAll('.sonuclar li b')].map(b => b.textContent.split(',')[0]);
          return (
            [...document.querySelectorAll('#etiketler .sut')].filter(e => +e.style.opacity > 0 && L.includes(e.textContent))
              .length > 1
          );
        },
        null,
        { timeout: 15000 },
      );
      den('önerilen yerler haritada', true);
    } else if (bolum === 'iki') {
      await p.click('[data-is=iki]');
      den('boş formda sonuç yok', (await S()) === '');
      await yaz(0, 'levent');
      await yaz(2, 'kozyata');
      await bekle(/semt ikisinin/);
      const n = parseInt(await S());
      den('semt sayısı ' + n, n > 100 && n < 500);
      den('beş sonuç', (await p.locator('.sonuclar button').count()) === 5);
      den(
        'hepsi sınır içinde',
        dk(await S()).every(q => Math.max(...q) <= 45),
      );
      den(
        'harita: ilk beş sarı, ötekiler mavi',
        await p.evaluate(() => {
          const s = __uyg.semt;
          return s.filter(q => q.boy === 1).length === 5 && s.filter(q => q.boy > 0).length > 100;
        }),
      );
      const ilk = await p.locator('.sonuclar').innerText();
      await p.locator('#plansonuc .ikili button').nth(0).click();
      await p.waitForFunction(t => document.querySelector('.sonuclar').innerText !== t, ilk);
      const [a, b] = dk(ilk);
      den(`dengeli: ${a} ile ${b}`, Math.abs(a[0] + a[1] - b[0] - b[1]) / 2 < 5);
      // yıllık zaman
      await yaz(1, 'esenler');
      await yaz(3, 'pendik');
      await bekle(/İki kişinin toplamı/);
      await p.locator('.sonuclar button').first().click();
      await p.waitForSelector('.secilen');
      const T = await p.locator('.secilen table').first().innerText(),
        y = T.match(/Yılda\s+([\d.]+) saat\s+([\d.]+) saat\s+−([\d.]+) saat/);
      den('yıllık tablo: şimdi − yeni = fark', y && +y[1] - +y[2] === +y[3]);
      den('kötü gün var', /kötü günde gidiş \d+/.test(await S()));
      den('odak seçilende', await p.evaluate(() => document.activeElement.closest('.secilen') !== null));
      // imkânsız istek
      await p.keyboard.press('Escape');
      await p.waitForSelector('.sonuclar');
      await yaz(0, 'beylikdüzü m');
      await yaz(2, 'tuzla');
      for (const i of [0, 1])
        await p
          .locator('#plan input[type=range]')
          .nth(i)
          .evaluate(e => {
            e.value = 20;
            e.dispatchEvent(new Event('input'));
          });
      await bekle(/sığan semt yok/);
      den('imkânsızda semt önerilmez', (await p.locator('.sonuclar').count()) === 0);
      den('imkânsızda sütun yok', await p.evaluate(() => __uyg.semt.every(s => !s.boy)));
      const o = p.locator('.oneriler button').last();
      den('öneri var', (await o.count()) === 1);
      await o.click();
      await bekle(/ikisinin de süresine sığıyor/);
      den('öneri uygulanınca semt çıkar', parseInt(await S()) > 0);
      // gizlilik
      den('adrese yazılmaz', await p.evaluate(() => !location.hash));
      den('saklanmaz', await p.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0 && !document.cookie));
      den('dışarı istek yok: ' + dis.join(), dis.length === 0);
      // haritaya geçiş
      await p.locator('.sonuclar button').first().click();
      await p.waitForSelector('.secilen');
      const g = dk(await S())[0][0];
      await p.locator('.dugmeler button').first().click();
      await p.waitForFunction(() => __uyg.sure.filter(x => x).length === 24);
      const m = await p.evaluate(() => [
        __uyg.sure[Math.floor(__uyg.st.saat)],
        __uyg.st.kip,
        document.querySelector('#plan').hidden,
        location.hash,
      ]);
      den(`haritadaki yol paneldekiyle aynı: ${g} / ${m[0].toFixed(1)}`, Math.abs(m[0] - g) <= 1);
      den('harita açılır, panel kapanır', m[1] === 'erisim' && m[2]);
      await p.waitForTimeout(700);
      den('yol da adrese yazılmaz', await p.evaluate(() => !location.hash));
      await p.click('#plandon');
      await bekle(/ikisinin de süresine sığıyor/);
      den('sonuçlara dönülür, girdiler durur', (await I.nth(2).inputValue()).startsWith('Tuzla'));
    } else {
      await sor('yakin');
      await yaz(0, 'maslak');
      await bekle(/semt sürenize sığıyor/);
      den('tek kişide ölçüt düğmesi yok', (await p.locator('#plansonuc .ikili').count()) === 0);
      const ar = parseInt(await S());
      await p.locator('#planform .ikili button').nth(1).click();
      await p.waitForFunction(n => parseInt(document.querySelector('#plansonuc').innerText) !== n, ar);
      den('toplu taşıma ayrı sonuç', /Tarife/.test(await p.locator('.dayanak').textContent()));
      await p.locator('#planform .ikili button').nth(0).click();
      await sor('tasin');
      den('girilen iş durur', (await I.nth(0).inputValue()).startsWith('Maslak'));
      await yaz(1, 'beylikdüzü m');
      await yaz(2, 'mecidiye');
      await bekle(/saat kazanır/);
      den('taşınma tablosu', (await p.locator('#plansonuc tbody tr').count()) === 3);
      await yaz(2, 'beylikdüzü m');
      await bekle(/İki yer aynı/);
      await sor('kac');
      await bekle(/Kötü güne de yetişmek/);
      const c = await S(),
        s = c.match(/\d\d:\d\d/g).map(t => t.split(':')[0] * 60 + +t.split(':')[1]);
      den('kötü gün çıkışı daha erken: ' + s, s[0] <= s[1] && s[1] < 540 && s[0] > 360);
      await sor('arac');
      await bekle(/Otomobil süresinde park/);
      den('iki çubuk', (await p.locator('.cubuklar li').count()) === 2);
      await sor('sure');
      await yaz(0, 'taksim');
      await bekle(/30 dakikada/);
      den('varılan bilinen yerler', /[1-9]\d* bilinen yer/.test(await S()));
      den('kişi sayısı', /yaklaşık [\d,]+ milyon kişi/.test(await S()));
      await p.locator('#planform select').selectOption('2');
      await sor('yakin');
      await bekle(/sürenize sığıyor/);
      den('başka sorunun saati karışmaz', /çıkış 18:00/.test(await p.locator('#planform summary').innerText()));
      await sor('tasin');
      await yaz(2, 'polonez');
      await bekle(/süresine güvenmeyin: .*Polonez/);
      await sor('sure');
      await bekle(/30 dakikada/);
      // bilinmeyen yer
      await I.nth(0).fill('qqqq');
      den('bulunamadı der', /Bulunamadı/.test(await p.locator('#plan .uyari').first().textContent()));
      den('eski sonuç silinir', await p.waitForFunction(() => !document.querySelector('#plansonuc').innerText).then(() => true));
      // eski görünümler duruyor
      await p.keyboard.press('Escape');
      await p.click('#gec');
      den('serbest harita', (await p.locator('#kip').isVisible()) && !(await p.locator('#plan').isVisible()));
      await p.click('#kip [data-kip=semt]');
      den('Semtler görünümü çalışır', await p.locator('#semtkart').isVisible());
      await p.click('#semtis');
      den('eski “Nerede otursam?” çalışır', await p.locator('#evkart').isVisible());
      await p.keyboard.press('Escape');
    }
    den('yatay taşma yok (sonda)', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('EKRAN gorev', bolum, w, h, 'geçen', ok, 'kalan', kotu.length, kotu);
    if (kotu.length) process.exitCode = 1;
  },
  { w: +w, h: +h, tel: +tel },
);
