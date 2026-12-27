const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const K = require('path').join(__dirname, '..', 'site'),
  T = {
    html: 'text/html',
    css: 'text/css',
    js: 'text/javascript',
    json: 'application/json',
    png: 'image/png',
    bin: 'application/octet-stream',
  };
module.exports = async (is, o = {}) => {
  const s = http.createServer((q, r) => {
    const f = path.join(K, q.url.split('?')[0].replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, d) => {
      r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'text/plain' });
      r.end(d);
    });
  });
  await new Promise(r => s.listen(0, r));
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const p = await b.newPage({
      viewport: { width: o.w || 1280, height: o.h || 760 },
      ...(o.d ? { deviceScaleFactor: o.d } : {}),
      ...(o.tel ? { hasTouch: true, isMobile: true } : {}),
    }),
    h = [];
  p.on('console', m => ['error', 'warning'].includes(m.type()) && h.push(m.text().slice(0, 900)));
  p.on('pageerror', e => h.push('SAYFA ' + String(e.stack).slice(0, 600)));
  await p.goto(
    'http://localhost:' +
      s.address().port +
      '/?kalite=' +
      (o.kalite || 'sabit') +
      '&dil=' +
      (o.dil || process.env.DIL || 'tr') +
      (o.hash || ''),
  );
  const t = Date.now();
  await p.waitForFunction(() => document.body.dataset.hazir, { timeout: 50000 }).catch(() => h.push('HAZIR OLMADI'));
  console.log('açılış', Date.now() - t, 'ms');
  try {
    await is(p, h);
  } catch (e) {
    h.push('BETİK ' + e.message.slice(0, 300));
  }
  console.log('hatalar', [...new Set(h)]);
  if (h.some(x => /^(BETİK|HAZIR|SAYFA)/.test(x))) process.exitCode = 1;
  await b.close();
  s.close();
};
