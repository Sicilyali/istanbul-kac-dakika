# İstanbul kaç dakika?

Haritalar kilometreyi çizer, bu harita dakikayı çiziyor. İstanbul'un beş yıllık ölçülmüş saatlik trafik hızıyla çalışan 3B bir sayfa.

![Şehri bük: Taksim'e göre dakikayla çizilmiş İstanbul](gorsel/sehri-buk.jpg)

- **Trafik:** Şehrin bir günü. Hafta içi, cuma, Ramazan, 24 Ocak 2022 kar fırtınası, 12 Nisan 2020 yasağı.
- **Kaç dakika?:** Bir yerden 15, 30, 45 ve 60 dakikada nereye varılır?
- **Şehri bük:** Uzaklık kilometre değil dakika olunca şehir gece büzülür, akşam şişer.
- **Yolu uç:** Rotada ölçülen hızla uçuş, yanında günün en açık saatinde çıkan ikinci ışık.
- **Hangi köprü?** ve **Ortada buluşalım:** Boğaz geçişlerinin karşılaştırması, iki kişi için en uygun semt.
- **Mesaini kaydır:** Aynı iş yoluna bir ya da iki saat erken veya geç çıkmak yılda kaç saat kazandırır? (`test/mesai.mjs`)
- **Nerede otursam?:** İş yerini (istenirse iki iş yerini) seçin; sabah 08 gidişi ve akşam 18 dönüşü istediğiniz süreye sığan semtler yükselir.
- **Semtler:** 801 semtin öteki semtlere yolu, geceye göre kaç kat uzuyor? Her semt bir sütun, gün boyunca yükselip alçalır (`veri/semt.mjs`).
- **Kaçta çıkmalı?:** Varış saatini seçin, on günün dokuzunda yetiştiren çıkış saatini söyler. 146 yolda gerçek günlerle sınandı: hafta içi günlerin yaklaşık %4’ünde geç kalır, en kötü yolda %18; varış saatine göre sonuçlar için `test/yavas-gun.mjs` ve `test/yavas-gun.py`.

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
- Ölçümü hangi araçların ürettiği açıklanmıyor. İBB veri setini Ocak 2025'ten sonra güncellemedi; sıradan gün 2024 ortalamasıdır.
- Bina yüksekliklerinin çoğu tahmindir.

## Kaynaklar

- Trafik: İBB Açık Veri Portalı, Saatlik Trafik Yoğunluk Veri Seti; düzenlenmiş hali [Mazlum, Y. (2026), Zenodo](https://doi.org/10.5281/zenodo.24531129), CC BY 4.0. İstanbul Büyükşehir Belediyesi Açık Veri Lisansı kapsamında kamu sektörü bilgisi içerir.
- Yollar, binalar, kıyı: © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright) (ODbL) ve [Overture Maps](https://overturemaps.org).
- Yükseklik: Terrain Tiles. Kar yağışı: ERA5, Copernicus İklim Değişikliği Servisi.
- Fikir: Narinthon Yangngam, [Bangkok, 99 cameras](https://github.com/fournarin/bkk-cctv-dsde). Kod ve hesap baştan yazıldı.
