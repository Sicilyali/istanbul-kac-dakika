"""Nüfus karelerini (WorldPop 2025, 100 m) TÜİK ilçe toplamlarına oranlar -> nufus-kare.json; ardından nufus.mjs yol düğümlerine dağıtır.
Kullanım: python3 veri/nufus.py <worldpop.tif> <geoBoundaries-TUR-ADM2.geojson> <çıktı.json>   (rasterio, shapely, numpy ister)
Kaynaklar: WorldPop R2025A, CC BY 4.0; ilçe sınırı geoBoundaries/OpenStreetMap, ODbL; TÜİK ADNKS, 31 Aralık 2025."""
import json
import math
import sys

import numpy as np
import rasterio
from rasterio.features import rasterize
from shapely.geometry import box, shape

TUIK = {
    "Esenyurt": 1003905,
    "Küçükçekmece": 785270,
    "Pendik": 752033,
    "Ümraniye": 728913,
    "Bağcılar": 707635,
    "Bahçelievler": 539035,
    "Başakşehir": 536797,
    "Sultangazi": 529306,
    "Maltepe": 525044,
    "Üsküdar": 514294,
    "Sancaktepe": 507500,
    "Gaziosmanpaşa": 478395,
    "Kartal": 475630,
    "Kadıköy": 458573,
    "Kağıthane": 446420,
    "Avcılar": 440663,
    "Eyüpsultan": 425216,
    "Beylikdüzü": 422988,
    "Esenler": 419878,
    "Ataşehir": 412125,
    "Sultanbeyli": 378908,
    "Arnavutköy": 358469,
    "Fatih": 351786,
    "Sarıyer": 344883,
    "Çekmeköy": 315959,
    "Tuzla": 313865,
    "Büyükçekmece": 283239,
    "Zeytinburnu": 275471,
    "Bayrampaşa": 272978,
    "Şişli": 261959,
    "Güngören": 251242,
    "Beykoz": 246833,
    "Silivri": 240029,
    "Bakırköy": 218204,
    "Beyoğlu": 215991,
    "Beşiktaş": 165895,
    "Çatalca": 81143,
    "Şile": 50090,
    "Adalar": 17489,
}
sade = lambda s: s.replace("İ", "i").replace("I", "ı").lower().translate(str.maketrans("âçğıöşü", "acgiosu"))
B = (27.9, 40.75, 29.97, 41.62)
ad = {sade(k): k for k in TUIK} | {"prince islands": "Adalar"}
sinir = {}
for f in json.load(open(sys.argv[2]))["features"]:
    g = shape(f["geometry"])
    k = ad.get(sade(f["properties"]["shapeName"]))
    if k and g.representative_point().within(box(*B)):
        sinir[k] = g
assert set(sinir) == set(TUIK), set(TUIK) - set(sinir)
with rasterio.open(sys.argv[1]) as r:
    w = rasterio.windows.from_bounds(*B, r.transform).round_offsets().round_lengths()
    a = r.read(1, window=w, masked=True).filled(0).astype(float)
    t = r.window_transform(w)
L = sorted(sinir)
z = rasterize([(sinir[k], i + 1) for i, k in enumerate(L)], out_shape=a.shape, transform=t)
for i, k in enumerate(L):
    m = z == i + 1
    oran = TUIK[k] / a[m].sum()
    print(k, round(1 / oran, 2))
    a[m] *= oran
a[z == 0] = 0  # il dışı
MX, MY = 111320 * math.cos(math.radians(41.02)), 111070
kare = {}  # 200 m'lik karede ağırlıklı orta
for j, i in zip(*np.nonzero(a)):
    x, y = t * (i + 0.5, j + 0.5)
    x, y, p = (x - 29) * MX, (y - 41.02) * MY, a[j, i]
    q = kare.setdefault((x // 200, y // 200), [0, 0, 0])
    q[0] += x * p
    q[1] += y * p
    q[2] += p
json.dump([[round(x / p), round(y / p), round(p, 1)] for x, y, p in kare.values()], open(sys.argv[3], "w"))
print("kare", len(kare), "kişi", round(sum(q[2] for q in kare.values())))
