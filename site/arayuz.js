// Düğmeler, arama kutusu, klavye
import { kiyasCiz } from './kiyas.js';
import { cev } from './dil.js';
import { SEHIR } from './sehir.js';
import { $, GUN, st, ortak, GECIS } from './durum.js';
import { canli, canliOku, tekGun, MESAI } from './zaman.js';
import { yenidenHesapla, kapaliKoy } from './sureler.js';
import { ucusBasla, ikisi, ucusBitir } from './ucus.js';
import { boyut, kx, ky, uc, bakis, buk, yakinlas, girisKapat } from './cizim.js';
import { yazilar, kartCiz, mesaiYaz, yetisYaz, lejant, saatKoy, oynat, gunSec, kipSec } from './panel.js';
import { OLCU, olcuSec, semtAra, semtSec } from './semtler.js';
import { evAc, evBirak, evIs, evHesap, evYaz, evSec, evYol } from './ev.js';
import { kazaKoy, orgKoy, sonKoy, temizle, tikla } from './secim.js';
import { indeksAc } from './indeks.js';
import { resimYap, paylasAdres, baglantiAc, resimKaydet } from './paylas.js';
import { gorevKur, gorevKac } from './gorev.js';
import { tur, git, turGit, turBaslat, turBitir } from './hikaye.js';

export const sade = s =>
  s
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i');
export function yerAra(metin) {
  // “cevahir avm”, “kapalı çarşı” gibi günlük yazımlar da bulunur
  const s = sade(metin.trim()).replace(/(?<=\S.*) (avm|alisveris merkezi|mall)$/, ''),
    bit = s.replaceAll(' ', '');
  return s.length < 2
    ? []
    : ortak.yerler
        .map(y => [y, sade([y.ad, y.tr !== y.ad && y.tr, y.takma].filter(Boolean).join(' '))])
        .filter(([, n]) => n.includes(s) || n.replaceAll(' ', '').includes(bit))
        .sort((p, q) => q[1].startsWith(s) - p[1].startsWith(s) || q[0].o - p[0].o || p[1].length - q[1].length)
        .slice(0, 6)
        .map(p => p[0]);
}
export function arayuz() {
  const gk = $('#gunler');
  for (const g in GUN) {
    const x = document.createElement('button');
    x.type = 'button';
    x.dataset.gun = g;
    x.textContent = g === 'guncel' ? cev('Son dört hafta') : GUN[g][0];
    x.setAttribute('aria-pressed', g === st.gun);
    x.onclick = () => gunSec(g);
    gk.append(x);
  }
  for (const y of ortak.yerler.slice(0, 5)) {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = y.ad.replace(/ (İskele|Pier)$/, '');
    x.onclick = () => {
      if (st.org && st.kip !== 'trafik') sonKoy(y);
      else {
        sonKoy(null, true);
        orgKoy(y);
      }
    };
    $('#hizli').append(x);
  }
  for (const x of document.querySelectorAll('#kip button')) x.onclick = () => kipSec(x.dataset.kip);
  $('#oynat').onclick = () => {
    ucusBitir();
    if (!st.oynuyor && tekGun() && st.saat > 23.9) saatKoy(0);
    oynat(!st.oynuyor);
  };
  $('#surgu').oninput = e => {
    ucusBitir();
    oynat(false);
    saatKoy(+e.target.value / 60);
  };
  $('#grafik').onclick = e => {
    const r = $('#grafik').getBoundingClientRect();
    git(Math.min(23, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 24))) + 0.5);
  };
  {
    const s = $('#varis');
    for (let t = 0; t < 24; t += 0.5) s.add(new Option(`${String(Math.floor(t)).padStart(2, '0')}:${t % 1 ? '30' : '00'}`, t));
    s.value = ortak.varis;
    s.onchange = () => {
      ortak.varis = +s.value;
      st.simdi = null;
      yetisYaz();
    };
  }
  {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = cev('Şu an');
    x.id = 'simdi';
    x.onclick = () => {
      const p = Object.fromEntries(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: SEHIR.saatDilimi,
          weekday: 'short',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        })
          .formatToParts(new Date())
          .map(q => [q.type, q.value]),
      );
      ucusBitir(true);
      const saat = +p.hour + p.minute / 60;
      st.anlikSaat = saat;
      saatKoy(saat); // önce saat: gunSec rotayı bu saate göre hesaplar
      st.simdi = saat;
      gunSec('guncel', false, { gun: p.weekday, saat });
      canliOku().then(() => {
        if (canli && st.gun === 'guncel' && st.guncel.tur === 'anlik' && !st.guncel.canli)
          gunSec('guncel', false, { gun: p.weekday, saat: +p.hour });
      });
      oynat(false);
      yetisYaz();
    };
    gk.prepend(x);
  }
  for (const x of document.querySelectorAll('#sekme button'))
    x.onclick = () => {
      st.yilda = x.dataset.s === 'yil';
      for (const y of document.querySelectorAll('#sekme button')) y.setAttribute('aria-pressed', y === x);
      mesaiYaz();
    };
  for (const m of MESAI) {
    const x = document.createElement('button'),
      s = `${String(m).padStart(2, '0')}–${m + 10}`;
    x.type = 'button';
    x.append(document.createElement('b'), document.createElement('i'), s);
    x.setAttribute('aria-label', cev`${m} gidiş, ${m + 10} dönüş`);
    x.onclick = () => {
      ortak.mesai = m;
      mesaiYaz();
    };
    $('#mesai').append(x);
  }
  for (const o in OLCU) {
    const x = document.createElement('button');
    x.type = 'button';
    x.dataset.o = o;
    x.textContent = OLCU[o].ad;
    x.setAttribute('aria-pressed', o === st.olcu);
    x.onclick = () => olcuSec(o);
    $('#olcu').append(x);
  }
  GECIS.forEach(([ad], k) => {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = [cev('15 Temmuz'), 'FSM', cev('Avrasya'), 'Yavuz Selim'][k];
    x.setAttribute('aria-label', ad + cev(' kapalı'));
    x.onclick = () => kapaliKoy(st.kapali ^ (1 << k));
    $('#kopruler').append(x);
  });
  $('#kapaliyaz').onclick = () => {
    kapaliKoy(0);
    $('#kartbas').focus({ preventScroll: true });
  };
  for (const x of $('#evarac').children)
    x.onclick = () => {
      st.ev.arac = x.dataset.a;
      evHesap();
    };
  $('#resimyap').onclick = resimYap;
  $('#baglanti').hidden = !!window.claude;
  $('#baglanti').onclick = async () => {
    const u = paylasAdres(); // dil ve deneme ayarları bağlantıya girmesin
    try {
      await navigator.clipboard.writeText(u);
      $('#resimsoz').textContent = cev('Bağlantı kopyalandı. Açan kişi aynı yolu ve saati görür.');
    } catch {
      $('#resimsoz').textContent = u;
    }
  };
  {
    const y = Math.round((ortak.gun.duzey - 1) * 100);
    $('#duzey').textContent = y ? (y > 0 ? cev`%${Math.abs(y)} fazla` : cev`%${Math.abs(y)} az`) : cev('aynı');
  }
  addEventListener('hashchange', baglantiAc);
  $('#indeksac').onclick = indeksAc;
  $('#kazaac').onclick = () => kazaKoy(!st.kaza);
  $('#indekskapat').onclick = () => $('#indeks').close();
  $('#indeksgit').onclick = () => {
    $('#indeks').close();
    if (st.kip === 'semt') kipSec('trafik');
    gunSec('guncel');
    saatKoy(18.5);
    oynat(false);
  };
  $('#resimkapat').onclick = () => $('#resim').close();
  $('#resimindir').onclick = resimKaydet;
  $('#ucur').onclick = ucusBasla;
  $('#ucusbit').onclick = () => ucusBitir();
  $('#bulus').onclick = () => {
    st.bulus = !st.bulus;
    st.bulE.ad = null;
    ortak.sonYol = undefined;
    yenidenHesapla();
  };
  $('#kartkapat').onclick = () => {
    if (st.bulus) {
      $('#bulus').click();
      return;
    }
    if (st.son) sonKoy(null);
    else temizle();
  };
  $('#semtkapat').onclick = () => semtSec(null);
  $('#semtgit').onclick = () => {
    const s = st.semt;
    orgKoy(s, true);
    kipSec('erisim');
    if (st.son) ikisi();
    $('#arama').focus({ preventScroll: true });
  };
  $('#semtev').onclick = () => evAc(st.semt);
  $('#kartev').onclick = () => evAc(st.org);
  $('#evkapat').onclick = () => {
    evBirak();
    kartCiz();
    lejant();
    yazilar();
    $('#semtbas').focus({ preventScroll: true });
  };
  $('#evsinir').oninput = e => {
    st.ev.sinir = +e.target.value;
    evYaz();
  };
  $('#evyol').onclick = evYol;
  $('#semtis').onclick = () => evAc(null);
  $('#evdon').onclick = () => evAc(null, st.evSakla);
  $('#semtgrafik').onclick = e => {
    const r = $('#semtgrafik').getBoundingClientRect();
    git(Math.min(23, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 24))) + 0.5);
  };
  $('#yakin').onclick = () => yakinlas(0.62);
  $('#uzak').onclick = () => yakinlas(1.6);
  $('#basla').onclick = () => (st.kip === 'buk' ? buk(1.4) : bakis('ana', 1.6));
  $('#hakkinda').onclick = () => {
    $('#bilgi').showModal();
    kiyasCiz();
  };
  $('#bilgikapat').onclick = () => $('#bilgi').close();
  $('#bilgi').onclick = e => {
    if (e.target === $('#bilgi')) $('#bilgi').close();
  };
  const t = $('#sahne');
  let bx, by, bz;
  t.addEventListener('pointerdown', e => {
    bx = e.clientX;
    by = e.clientY;
    bz = e.timeStamp;
    $('#arama').blur();
  });
  t.addEventListener('pointerup', e => {
    if (
      Math.hypot(e.clientX - bx, e.clientY - by) < 6 &&
      e.timeStamp - bz < 450 &&
      !ortak.ucak &&
      !document.body.classList.contains('turda')
    )
      tikla(e);
  });
  t.tabIndex = 0;
  t.addEventListener('keydown', e => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k) {
      const m = ortak.G.C.position.distanceTo(ortak.K.target) * 0.08;
      for (const p of [ortak.G.C.position, ortak.K.target]) {
        p.x += k[0] * m;
        p.z -= k[1] * m;
      }
      e.preventDefault();
    } else if (e.key === '+' || e.key === '=') yakinlas(0.75);
    else if (e.key === '-') yakinlas(1.33);
    else if (e.key === 'Enter') {
      tikla({ clientX: innerWidth / 2 - kx, clientY: innerHeight / 2 - ky });
      e.preventDefault();
    } else if (e.key === ' ') {
      oynat(!st.oynuyor);
      e.preventDefault();
    }
  });
  const a = $('#arama'),
    l = $('#sonuclar');
  let bul = [],
    sec = 0,
    bos = false;
  const ciz = () => {
    l.replaceChildren(
      ...bul.map((y, i) => {
        const x = document.createElement('li');
        x.setAttribute('role', 'option');
        x.setAttribute('aria-selected', i === sec);
        x.textContent = y.ad;
        const s = document.createElement('span');
        s.textContent = y.o === 1 && st.kip === 'semt' && !st.ev ? cev('ilçe geneli') : y.not || y.il;
        x.append(s);
        x.onpointerdown = e => {
          e.preventDefault();
          yereGit(y);
        };
        return x;
      }),
    );
    if (bos && !bul.length) {
      const x = document.createElement('li');
      x.className = 'bos';
      x.textContent = cev('Bulunamadı ya da karayoluyla gidilmiyor.');
      l.append(x);
    }
    a.setAttribute('aria-expanded', bul.length > 0);
  };
  const yereGit = y => {
    bul = [];
    ciz();
    bos = false;
    ciz();
    a.blur();
    if (st.ev) {
      evIs(y);
      a.value = '';
      return;
    }
    if (st.kip === 'semt') {
      semtAra(y);
      a.value = '';
      return;
    }
    if (st.org && st.kip !== 'trafik') sonKoy(y);
    else {
      sonKoy(null, true);
      orgKoy(y);
      uc(y.x, y.y, 26, 0.85, 0.2, 2);
    }
  };
  a.oninput = () => {
    const s = sade(a.value.trim());
    bos = s.length > 1;
    bul = yerAra(a.value);
    sec = 0;
    ciz();
  };
  a.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      sec = (sec + (e.key === 'ArrowDown' ? 1 : bul.length - 1)) % (bul.length || 1);
      ciz();
      e.preventDefault();
    } else if (e.key === 'Enter' && bul[sec]) yereGit(bul[sec]);
    else if (e.key === 'Escape') {
      bos = false;
      bul = [];
      ciz();
    }
  };
  a.onblur = () => {
    bul = [];
    bos = false;
    ciz();
  };
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (tur >= 0) turBitir();
      else if (gorevKac()) return;
      else if (st.ev) st.ev.sec ? evSec(null) : $('#evkapat').click();
      else if (st.kip === 'semt' && st.semt) semtSec(null);
      else ucusBitir();
    }
  });
  $('#kartac').onclick = () => {
    const a = $('#kart').classList.toggle('acik');
    $('#kartac').textContent = a ? cev('Saatleri gizle') : cev('Saat saat göster');
    $('#kartac').setAttribute('aria-expanded', a);
    kartCiz();
  };
  addEventListener('resize', boyut);
  $('#goster').onclick = () => {
    girisKapat();
    turBaslat();
  };
  $('#gec').onclick = girisKapat;
  $('#hikaye').onclick = turBaslat;
  $('#turileri').onclick = () => turGit(tur + 1);
  $('#turgeri').onclick = () => turGit(tur - 1);
  $('#turkapat').onclick = turBitir;
  gorevKur();
  lejant();
}
