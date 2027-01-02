// Bağlantı koparsa: bir kez kopan dosya yeniden istenir ve harita açılır; hiç inmeyen dosyada açık bir uyarı çıkar; haftalık veri eskiyse öyle yazar
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  { chromium } = require('playwright'),
  K = path.join(__dirname, '../site'),
  TUR = {
    html: 'text/html',
    css: 'text/css',
    js: 'text/javascript',
    json: 'application/json',
    webp: 'image/webp',
    woff2: 'font/woff2',
  };
(async () => {
  const b = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    }),
    den = (ad, d, x) => {
      console.log(d ? 'GEÇTİ' : 'KALDI', ad, d ? '' : x);
      if (!d) process.exitCode = 1;
    };
  // bozuk(ad, kaçıncı istek): 'kes' yarıda keser, 'sus' yarıda susar, 'giris' veri yerine sayfa verir, 404/503 hata kodu, metin ise içeriği değiştirir
  const ac = async (bozuk, bak, buyuk) => {
    const say = {},
      s = http.createServer((q, r) => {
        const f = q.url.split('?')[0].replace(/\/$/, '/index.html').slice(1),
          d = fs.existsSync(path.join(K, f)) ? fs.readFileSync(path.join(K, f)) : null,
          h = bozuk(f, (say[f] = (say[f] || 0) + 1), d);
        if (!d || h === 404) return r.writeHead(404).end();
        if (h === 503) return r.writeHead(503).end();
        if (h === 'giris') return r.writeHead(200, { 'content-type': 'text/html' }).end('<html>giriş yapın</html>');
        r.writeHead(200, { 'content-type': TUR[f.split('.').pop()] || 'text/plain', 'content-length': d.length });
        if (h === 'kes') return r.write(d.subarray(0, d.length >> 1), () => setTimeout(() => r.destroy(), 50));
        if (h === 'sus') return r.write(d.subarray(0, 1000));
        r.end(h || d);
      });
    await new Promise(r => s.listen(0, r));
    const p = await b.newPage(
      buyuk
        ? { viewport: { width: 1280, height: 800 } }
        : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    );
    // bekleme süreleri 10 kat kısa
    await p.addInitScript(() => {
      const s = setTimeout;
      window.setTimeout = (f, t, ...a) => s(f, t >= 800 ? t / 10 : t, ...a);
    });
    await p.goto(`http://localhost:${s.address().port}/?kalite=dusuk&dil=tr`);
    await p
      .waitForFunction(() => document.body.dataset.hazir || document.querySelector('#yukle').hidden, { timeout: 40000 })
      .catch(() => {});
    await bak(
      say,
      await p.evaluate(() => ({
        hazir: !!document.body.dataset.hazir,
        soz: document.querySelector('#girissoz').textContent,
        gun: document.querySelector('[data-gun=guncel]')?.textContent,
      })),
    );
    await p.close();
    s.closeAllConnections();
    s.close();
  };
  await ac(
    (f, n) => f === 'yol-paket.json' && n === 1 && 'kes',
    (say, d) => den('bir kez kopan dosya', d.hazir && say['yol-paket.json'] === 2, [say['yol-paket.json'], d]),
  );
  await ac(
    f => f === 'semt.json' && 404,
    (say, d) =>
      den('hiç inmeyen dosya', !d.hazir && /verisi inemedi/.test(d.soz) && say['semt.json'] === 1, [say['semt.json'], d]),
  );
  await ac(
    (f, n, d) => f === 'guncel.json' && Buffer.from(String(d).replace(/"bit": ?"20\d\d/, m => m.slice(0, -4) + '2020')),
    (say, d) => den('eski haftalık veri', d.hazir && d.gun === 'Eski veri', d),
  );
  await ac(
    (f, n) => f === 'semt.json' && n === 1 && 'sus',
    (say, d) => den('susan dosya yeniden istenir', d.hazir && say['semt.json'] === 2, [say['semt.json'], d]),
  );
  for (const h of [503, 'giris'])
    await ac(
      f => f === 'semt.json' && h,
      (say, d) =>
        den(h + ': üç istek, sonra uyarı', !d.hazir && /verisi inemedi/.test(d.soz) && say['semt.json'] === 3, [
          say['semt.json'],
          d,
        ]),
    );
  for (const h of [503, 'sus'])
    await ac(
      f => f === 'bina-paket.json' && h,
      (say, d) =>
        den('uzak binalar ' + h + ': harita yine açılır', d.hazir && say['bina-paket.json'] === 1, [say['bina-paket.json'], d]),
      true,
    );
  await b.close();
})();
