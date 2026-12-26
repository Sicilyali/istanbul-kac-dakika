# İstanbul kaç dakika?

Haritalar kilometreyi çizer, bu harita dakikayı çiziyor. İstanbul'un beş yıllık ölçülmüş saatlik trafik hızıyla çalışan 3B bir sayfa.

![Şehri bük: Taksim'e göre dakikayla çizilmiş İstanbul](gorsel/sehri-buk.jpg)

- **Trafik:** Şehrin bir günü. Hafta içi, cuma, Ramazan, 24 Ocak 2022 kar fırtınası, 12 Nisan 2020 yasağı.
- **Kaç dakika?:** Bir yerden 15, 30, 45 ve 60 dakikada nereye varılır?
- **Şehri bük:** Uzaklık kilometre değil dakika olunca şehir gece büzülür, akşam şişer.
- **Yolu uç:** Rotada ölçülen hızla uçuş, yanında günün en açık saatinde çıkan ikinci ışık.
- **Hangi köprü?** ve **Ortada buluşalım:** Boğaz geçişlerinin karşılaştırması, iki kişi için en uygun semt.
- **Kaçta çıkmalı?:** Varış saatini seçin, on günün dokuzunda yetiştiren çıkış saatini söyler. Öneri, 90 yolun 2024'teki gerçek günlerine göre ayarlandı (`test/yavas-gun.py`): önerilen saatte çıkan günlerin %8'inde, ortalamaya güvenen %61'inde geç kalırdı.

## Çalıştırma

```bash
node sun.mjs
```

Sonra tarayıcıda `http://localhost:8080`. three.js ve yazı tipleri internetten gelir; derleme adımı yoktur.

## Dosyalar

| Klasör | İçinde |
|:--|:--|
| `site/` | Sayfa. `hesap.js` süreler ve rotalar, `sahne.js` 3B sahne, `uygulama.js` arayüz |
| `veri/` | Ham veriden sayfanın verisini üreten Python betikleri |
| `test/` | Doğruluk ve işlev testleri |

Veriyi yeniden üretmek için aşağıdaki Zenodo arşivi `z/y8-istanbul-rain-speed/` altına, Overture katmanları `ov/` altına indirilir (`overturemaps download`, yollar için kutu 28.4,40.78,29.5,41.32). Betikler sırayla çalışır: `kup`, `ag`, `zemin`, `hiz`, `paket`, `paketle`.

## Sınırlar

- Dakikalar tahmindir ve iyimserdir: kavşak beklemesi, park arama, dönüş yasağı, ara sokak ve geçiş ücreti yok.
- Hız, yaklaşık 900 × 600 metrelik kare başına tek sayıdır; yönler ayrılmaz.
- Ölçümü hangi araçların ürettiği açıklanmıyor. Veri Ocak 2025'te bitiyor.
- Bina yüksekliklerinin çoğu tahmindir.

## Kaynaklar

- Trafik: İBB Açık Veri Portalı, Saatlik Trafik Yoğunluk Veri Seti; düzenlenmiş hali [Mazlum, Y. (2026), Zenodo](https://doi.org/10.5281/zenodo.24531129), CC BY 4.0. İstanbul Büyükşehir Belediyesi Açık Veri Lisansı kapsamında kamu sektörü bilgisi içerir.
- Yollar, binalar, kıyı: © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright) (ODbL) ve [Overture Maps](https://overturemaps.org).
- Yükseklik: Terrain Tiles. Kar yağışı: ERA5, Copernicus İklim Değişikliği Servisi.
- Fikir: Narinthon Yangngam, [Bangkok, 99 cameras](https://github.com/fournarin/bkk-cctv-dsde). Kod ve hesap baştan yazıldı.
