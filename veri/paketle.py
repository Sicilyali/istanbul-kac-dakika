# out/veri.bin -> site/yol-paket.json ve site/bina-paket.json (gzip + base64), out/*.png -> site/*.webp. Hepsi kayıpsız; sayfa hesap.js'teki coz() ile açar.
# Diziler gzip'ten önce farka çevrilir, böylece paket üçte bir küçülür:
#   f<w>: w sütunlu tam sayılar; her sütunda bir öncekiyle fark   s: hız çizelgesi; hücre hücre, saatten saate fark   b: bina köşeleri
import gzip, base64, hashlib, json, pathlib, subprocess
import numpy as np
from PIL import Image

S = pathlib.Path(__file__).resolve().parent.parent / 'site'
TUR = {'u1': '<u1', 'i2': '<i2', 'u2': '<u2', 'f4': '<f4'}
KOD = {'yp': 'f3', 'yd': 'f2', 'dn': 'f2', 'kp': 'f2', 'hiz': 's', 'arac': 's', 'hy': 's', 'bp': 'b'}
TELEFON = 45000  # telefonun çizdiği bina sayısı; kalanı ayrı dosyada, yalnız büyük ekranda iner


def bayt(v):  # 16 bit fark: işareti en alt bite alınır, üst baytlar önce yazılır
    v = np.asarray(v).astype('<i2').astype('i4')  # 2^16’ya göre kalan yeter: açılırken de 16 bitte toplanır
    v = ((v << 1) ^ (v >> 31)) & 0xFFFF
    return (v >> 8).astype('u1').tobytes() + (v & 255).astype('u1').tobytes()


fark = lambda a: np.diff(a.astype('i4'), prepend=0)


def kodla(ad, a, b, bn):
    k = KOD.get(ad)
    if not k: return a.tobytes()
    if k == 's': return np.diff(a.reshape(-1, 24, b['NX'] * b['NY']), axis=1, prepend=0).astype('u1').transpose(0, 2, 1).tobytes()
    if k[0] == 'f': return b''.join(bayt(fark(a[i :: int(k[1])])) for i in range(int(k[1])))
    # bina: ilk köşeler kendi arasında; ötekiler bir öncekine fark, 4. köşeden sonra karşı kenarın tersi beklenir
    bas = np.r_[0, np.cumsum(bn.astype(int))[:-1]]
    no = np.arange(len(a) // 2) - np.repeat(bas, bn)
    c = b''
    for i in (0, 1):
        v = a[i::2].astype('i4')
        d = fark(v)
        r = d.copy()
        r[2:] += np.where(no[2:] >= 3, d[:-2], 0)
        c += bayt(fark(v[bas])) + bayt(r[no > 0])
    return c


def yaz(dosya, D, b):
    p, c = {}, b''
    for ad, a in D.items():
        v = kodla(ad, a, b, D.get('bn'))
        c += bytes(-len(c) % 4)
        p[ad] = [len(c), len(a), a.dtype.str[1:]] + ([KOD[ad]] if ad in KOD else [])
        c += v
    json.dump({'gzip': base64.b64encode(gzip.compress(c, 9, mtime=0)).decode()}, open(S / dosya, 'w'))
    return p


ham = open('out/veri.bin', 'rb').read()
b = json.load(open('out/veri.json'))
D = {ad: np.frombuffer(ham, TUR[t], n, yer) for ad, (yer, n, t) in b['p'].items()}
B = {ad: D[ad] for ad in ('bn', 'bi', 'bh', 'bp')}
k = int(B['bn'][:TELEFON].astype(int).sum())
kes = {'bn': TELEFON, 'bh': TELEFON, 'bi': (k - 2 * TELEFON) * 3, 'bp': 2 * k}
b['p'] = yaz('yol-paket.json', {ad: a[: kes[ad]] if ad in kes else a for ad, a in D.items()}, b)
b['pb'] = yaz('bina-paket.json', {ad: a[kes[ad] :] for ad, a in B.items()}, b)
b['oz'] = {ad: hashlib.sha256(a.tobytes()).hexdigest()[:16] for ad, a in D.items()}  # test/paket.mjs açılmış dizileri bununla karşılaştırır
json.dump(b, open(S / 'bilgi.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for f in ('zemin', 'yukselti'):
    i = Image.open(f'out/{f}.png')
    i.save(S / f'{f}.webp', lossless=True, quality=100, method=6, exact=True)
    assert (np.array(Image.open(S / f'{f}.webp').convert(i.mode)) == np.array(i)).all()
subprocess.run(['node', str(S.parent / 'test/paket.mjs')], check=True)
