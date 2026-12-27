// Tanıtım videosunun kareleri, 1080 × 1350: node test/tanitim.js <klasör> <sahne 0–4> [ilk] [son]. Kapak: ... <klasör> kapak
const [, , dir, no, A = 0, Z = 1e9] = process.argv,
  fs = require('fs'),
  kapak = no === 'kapak';
fs.mkdirSync(dir, { recursive: true });
const S = [
    {
      n: 48,
      y: 'Haritalar kilometreyi çizer.\nBu harita dakikayı çiziyor.',
      k: 'İstanbul, bir iş günü',
      kur: u => {
        u.kipSec('trafik', true);
        u.gunSec('guncel');
      },
      saat: t => 5 + t * 14,
      kam: () => [0, -1, 50, 0.8, 0.05],
    },
    {
      n: 58,
      y: 'Taksim’den 30 dakikada\nnereye varılır?',
      k: 'Sarı 15, turuncu 30, mor 45 dakika',
      kur: u => {
        u.orgKoy(u.yerler[0]);
        u.kipSec('erisim', true);
      },
      saat: t => 4 + t * 14.5,
      kam: () => [0, -1, 62, 0.5, 0.1],
    },
    {
      n: 72,
      y: 'Uzaklık dakika olunca\nşehir akşam şişer.',
      k: 'Her halka 15 dakika',
      kur: u => {
        u.orgKoy(u.yerler[0]);
        u.kipSec('buk', true);
      },
      saat: t => 4 + t * 14.5,
      kam: () => [1, -3, 112, 0.14, 0],
    },
    {
      n: 48,
      y: '801 semt, her biri bir sütun:\nyol gecenin kaç katı?',
      k: 'Öteki semtlere ortalama yol',
      kur: u => {
        u.kipSec('semt', true);
      },
      saat: t => 4 + t * 14.5,
      kam: () => [0, 0, 62, 0.95, 0.2],
    },
    {
      n: 40,
      y: 'Kaza duyuruları\nen çok nerede?',
      k: 'Ocak 2024 – Ekim 2026. Duyuru sayısıdır, risk değil.',
      kur: u => {
        u.kipSec('trafik', true);
        u.saatKoy(18);
        u.kazaKoy(true);
      },
      saat: () => 18,
      kam: t => [-10 + 7 * t, -1, 44, 0.75, 0.1],
    },
  ],
  q = S[kapak ? 2 : +no];
require('./cek.js')(
  async p => {
    await p.evaluate(
      ([q, kapak, process_pr]) => {
        const u = __uyg;
        document.querySelector('#gec').click();
        document.querySelector('#giris').hidden = true;
        u.oynat(false);
        u.G.R.setPixelRatio(kapak ? 1.5 : +process_pr);
        const s = document.createElement('style');
        s.textContent = `body::before,#kip,#lejant,#alet,#zaman,#kart,#ara,#hizli,#kapaliyaz,#ekler,#gunadi,#altcumle,#semtkart,#olcu,#semtliste,.sut,body #lejant.cam,body>#lejant,html body #lejant{display:none!important}#ust{left:30px!important;top:${kapak ? -900 : 26}px!important;right:30px;width:auto!important}#saat{font-size:74px!important}#cumle{font-size:24px!important;max-width:none!important}#film{position:fixed;left:${kapak ? 56 : 30}px;right:30px;bottom:${kapak ? 52 : 30}px;z-index:9;text-shadow:0 1px 14px #000,0 0 3px #000}#film h1{font:700 ${kapak ? (document.documentElement.lang === 'en' ? 68 : 84) : 42}px/1.04 var(--bas);white-space:pre-line}#film p{color:var(--sol);font-size:${kapak ? 27 : 16}px;line-height:1.35;margin-top:10px;white-space:pre-line}`;
        document.head.append(s);
        const f = document.createElement('div');
        f.id = 'film';
        const h = document.createElement('h1'),
          a = document.createElement('p');
        const en = document.documentElement.lang === 'en'; // DIL=en ile İngilizce kapak
        h.textContent = kapak ? (en ? 'How many minutes\nis Istanbul?' : 'İstanbul\nkaç dakika?') : q.y;
        a.textContent = kapak
          ? en
            ? 'Istanbul drawn in minutes, not kilometres.\nWhere to live, when to leave, where to meet?'
            : 'Kilometreyle değil, dakikayla çizilmiş İstanbul.\nNerede oturmalı, kaçta çıkmalı, nerede buluşmalı?'
          : q.k;
        f.append(h, a);
        document.body.append(f);
      },
      [{ y: q.y, k: q.k }, kapak, process.env.PR || 1.5],
    );
    await p.evaluate(`(${q.kur})(__uyg)`);
    await p.evaluate(() => {
      __uyg.K.maxDistance = 250;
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
    if (+no === 1 || +no === 2 || kapak) await p.waitForFunction(() => __uyg.alan.filter(x => x).length === 24);
    await p.waitForTimeout(5000);
    await N(3);
    if (kapak) {
      await p.evaluate(() => {
        __uyg.saatKoy(18.5);
        __uyg.uc(-10, -4, 94, 0.3, 0, 0);
      });
      await N(4);
      // halkaların kaç dakika olduğu küçük önizlemede de okunsun
      await p.evaluate(() => {
        const { halka, C } = __uyg.G,
          en = document.documentElement.lang === 'en';
        // az ama büyük ilçe adı: iki yaka da küçük önizlemede okunsun
        const buyuk = ['Taksim', 'Kadıköy', 'Bakırköy', 'Beylikdüzü', 'Maltepe', 'Esenler'];
        document.querySelectorAll('#etiketler span').forEach(e => {
          e.style.visibility = 'hidden';
          const no = buyuk.indexOf(e.textContent);
          if (no < 0) return;
          buyuk[no] = null;
          const r = e.getBoundingClientRect(),
            b = document.createElement('b');
          b.textContent = e.textContent;
          b.style.cssText = `position:fixed;z-index:9;left:${r.x + r.width / 2}px;top:${r.y + 8}px;transform:translate(-50%,-50%);font:600 23px/1 var(--bas);color:#fff;background:#0f171cd9;padding:4px 9px;border-radius:6px`;
          document.body.append(b);
        });
        [15, 30, 45].forEach((t, i) => {
          const l = halka.children[i],
            a = l.geometry.attributes.position,
            v = halka.position
              .clone()
              .fromBufferAttribute(a, Math.round(a.count * 0.3))
              .add(halka.position)
              .project(C),
            e = document.createElement('b');
          e.textContent = t + (en ? ' min' : ' dk');
          e.style.cssText = `position:fixed;z-index:9;left:${((v.x + 1) / 2) * innerWidth}px;top:${((1 - v.y) / 2) * innerHeight}px;transform:translate(-50%,-50%);font:600 25px/1 var(--bas);color:#ffd27a;background:#0f171c;padding:3px 9px;border-radius:6px`;
          document.body.append(e);
        });
      });
      await p.screenshot({ path: dir + '/kapak.jpg', type: 'jpeg', quality: 88 });
      return;
    }
    const t0 = Date.now(),
      son = Math.min(+Z, q.n);
    for (let i = +A; i < son; i++) {
      const t = i / (q.n - 1);
      await p.evaluate(
        ([s, k]) => {
          __uyg.saatKoy(s);
          const u = __uyg,
            sv = u.G.C.setViewOffset;
          if (!u.sab) {
            u.sab = 1;
            u.G.C.setViewOffset = (w, h, x, y, a, c) => sv.call(u.G.C, w, h, 0, 0, a, c);
          }
          u.uc(...k, 0);
        },
        [q.saat(t), q.kam(t)],
      );
      await N(1);
      await p.screenshot({ path: `${dir}/${no}-${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
    console.log('kare başı ms', Math.round((Date.now() - t0) / (son - A)));
  },
  kapak ? { w: 1200, h: 630 } : { w: 540, h: 675, d: 2 },
);
