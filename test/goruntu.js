const HZ = (u, f) => {
  const g = () => (u.sure.filter(x => x).length === 24 ? f() : setTimeout(g, 50));
  g();
};
const S = {
  kaza: u => {
    u.kipSec('trafik');
    u.saatKoy(18.5);
    u.kazaKoy(true);
  },
  guncel: u => {
    u.kipSec('trafik');
    u.gunSec('guncel');
    u.saatKoy(18.5);
  },
  indeks: u => {
    u.kipSec('trafik');
    setTimeout(() => document.querySelector('#indeksac').click(), 900);
  },
  otobus: u => {
    u.saatKoy(18.5);
    const y = a => u.yerler.find(q => q.ad === a);
    u.orgKoy(y('Beykoz'));
    u.sonKoy(y('Levent'));
  },
  kopru: u => {
    u.saatKoy(8.5);
    u.kipSec('semt');
    u.olcuSec('kopru');
    u.kapaliKoy(3);
  },
  hastane: u => {
    u.saatKoy(18.5);
    u.kipSec('semt');
    u.olcuSec('hastane');
  },
  besyil: u => {
    u.kipSec('semt');
    u.olcuSec('yil');
  },
  toplu: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    u.uc(1, 3, 26, 0.6, 0.2, 0);
  },
  kapali: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    u.kapaliKoy(3);
  },
  resim: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    HZ2(u, () => setTimeout(() => document.querySelector('#resimyap').click(), 3000));
  },
  evt: u => {
    u.evAc(u.yerler.find(y => y.ad === 'Maslak'));
    document.querySelector('[data-a=toplu]').click();
  },
  ucus: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    HZ2(u, () => {
      u.ucusBasla();
      u.ucak.t = 16;
    });
  },
  gecis: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    u.uc(1, 2, 26, 0.8, 0.2, 0);
  },
  bulus: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    u.uc(1, 2, 30, 0.7, 0.2, 0);
    HZ2(u, () => document.querySelector('#bulus').click());
  },
  gece: u => {
    u.saatKoy(22);
  },
  buk4: u => {
    u.saatKoy(4);
    u.orgKoy(u.yerler[0]);
    u.kipSec('buk', true);
    u.uc(-0.5, 0, 96, 0.3, 0, 0);
  },
  buk18: u => {
    u.saatKoy(18.4);
    u.orgKoy(u.yerler[0]);
    u.kipSec('buk', true);
    u.uc(-0.5, 0, 96, 0.3, 0, 0);
  },
  kar: u => {
    u.gunSec('kar');
    u.saatKoy(16);
    u.uc(2.5, 3, 9, 1.15, -0.5, 0);
  },
  yakin: u => {
    u.saatKoy(16.5);
    u.uc(3, 3, 6, 1.05, -0.5, 0);
  },
  yil: u => {
    u.saatKoy(18.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
    document.querySelector('[data-s=yil]').click();
  },
  ev: u => {
    u.evAc(u.yerler.find(y => y.ad === 'Maslak'));
  },
  ev2: u => {
    u.evAc(u.yerler.find(y => y.ad === 'Maslak'));
    u.evIs(u.yerler.find(y => y.ad === 'Kozyatağı'));
  },
  semt: u => {
    u.saatKoy(18.5);
    u.kipSec('semt');
  },
  semts: u => {
    u.saatKoy(18.5);
    u.kipSec('semt');
    u.semtAra(u.yerler.find(y => (y.ad === 'Maslak' && !y.o) || y.ad === 'Maslak'));
  },
  rota: u => {
    u.saatKoy(8.5);
    u.orgKoy(u.yerler[1]);
    u.sonKoy(u.yerler[2]);
  },
  safak: u => {
    u.saatKoy(7.6);
  },
  ogle: u => {
    u.saatKoy(12.5);
  },
  trafik: u => {
    u.saatKoy(18.2);
  },
};
const [, , ad, w, h, tel] = process.argv;
require('./cek.js')(
  async p => {
    await p.evaluate(() => {
      document.querySelector('#gec').click();
      __uyg.oynat(false);
    });
    await p.evaluate(() => {
      window.HZ2 = (u, f) => {
        const g = () => (u.sure.filter(x => x).length === 24 ? f() : setTimeout(g, 50));
        g();
      };
    });
    await p.evaluate(`(${S[ad]})(__uyg)`);
    const k = await p.evaluate(() => window.__kare);
    await p
      .waitForFunction(k => window.__kare > k, k + (+process.env.K || 22), { timeout: 45000 })
      .catch(() => console.log('yavaş'));
    await p.screenshot({ path: `/tmp/g_${ad}${tel ? '_t' : ''}.png`, timeout: 60000 });
  },
  { w: +w || 1100, h: +h || 680, tel },
);
