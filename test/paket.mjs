// Sıkıştırılmış veri paketleri kayıpsız açılıyor mu: her dizinin özeti, veri/paketle.py'nin ham veriden yazdığıyla aynı olmalı
import fs from 'fs';
import zlib from 'zlib';
import { createHash } from 'crypto';
import { coz } from '../site/hesap.js';
const J = f => JSON.parse(fs.readFileSync(new URL('../site/' + f, import.meta.url))),
  ac = f => {
    const h = zlib.gunzipSync(Buffer.from(J(f).gzip, 'base64'));
    return h.buffer.slice(h.byteOffset, h.byteOffset + h.length);
  },
  bayt = a => (a ? Buffer.from(a.buffer, a.byteOffset, a.byteLength) : Buffer.alloc(0)),
  b = J('bilgi.json'),
  D = coz(ac('yol-paket.json'), b),
  B = coz(ac('bina-paket.json'), { p: b.pb }),
  kotu = Object.keys(b.oz).filter(
    k =>
      createHash('sha256')
        .update(Buffer.concat([bayt(D[k]), bayt(B[k])]))
        .digest('hex')
        .slice(0, 16) !== b.oz[k],
  );
console.log(Object.keys(b.oz).length, 'dizi, bozuk:', kotu.join(' ') || 'yok');
if (kotu.length || Object.keys(D).length !== Object.keys(b.oz).length) process.exit(1);
