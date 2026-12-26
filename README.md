# İstanbul kaç dakika?

[English](README.en.md)

Haritalar kilometreyi çizer, bu harita dakikayı çiziyor. İstanbul'un ölçülmüş saatlik trafik hızıyla (2020 – Ocak 2025) çalışan 3B bir sayfa.

![İstanbul kaç dakika? Taksim'e göre dakikayla çizilmiş İstanbul](site/kapak.jpg)

- **Trafik:** Şehrin bir günü. Hafta içi, cuma, Ramazan, 24 Ocak 2022 kar fırtınası, 12 Nisan 2020 yasağı.
- **Kaç dakika?:** Bir yerden 15, 30, 45 ve 60 dakikada nereye varılır?
- **Şehri bük:** Uzaklık kilometre değil dakika olunca şehir gece büzülür, akşam şişer.
- **Yolu uç:** Rotada ölçülen hızla uçuş, yanında günün en açık saatinde çıkan ikinci ışık.
- **Hangi köprü?** ve **Ortada buluşalım:** Boğaz geçişlerinin karşılaştırması, iki kişi için en uygun semt.
- **Mesaini kaydır:** Aynı iş yoluna bir ya da iki saat erken veya geç çıkmak yılda kaç saat kazandırır? (`test/mesai.mjs`)
- **Nerede otursam?:** İş yerini (istenirse iki iş yerini) seçin; sabah 08 gidişi ve akşam 18 dönüşü istediğiniz süreye sığan semtler yükselir.
- **Semtler:** 801 semtin öteki semtlere yolu, geceye göre kaç kat uzuyor? Her semt bir sütun, gün boyunca yükselip alçalır (`veri/semt.mjs`).
- **Toplu taşıma:** Aynı yol arabayla ve otobüs, metro, metrobüs, vapurla kaç dakika? 1.223 İETT hat yönü ve 27 raylı, metrobüs ve vapur hattı; en çok dört araç (`site/toplu.js`, `veri/otobus.py`, `veri/hat.py`).
- **Bugün:** “Aralık 2026” ve “Şu an”, 2024’te kare kare ölçülen gecikmeyi İBB’nin hâlâ yayımladığı şehir indeksiyle bugüne taşır (`veri/guncel.py`). Ölçüm değil, tahmindir.
- **2015’ten bugüne:** Trafik indeksinin aylık çizgisi.
- **Kaza noktaları:** Ocak 2024 – Ekim 2026 kaza duyurularının yoğunlaştığı yerler (`veri/kaza.py`). Duyuru sayısıdır, risk değil.
- **Köprü kapansa:** Bir ya da birkaç geçişi kapatın; rota, bükülen şehir ve semtler değişir. Kayan araçların ötekileri tıkaması hesapta yok, gerçek kayıp daha büyüktür (`veri/kapali.mjs`).
- **Hastane:** Her semtten en yakın kamu hastanesine saat saat süre (`veri/hastane.py`).
- **2020–24:** Yoğun saat nerede ağırlaştı? Çeperde belirgin, merkezde değil (`veri/yil.py`)
- **Paylaş:** Yolunuzu resim olarak kaydedin. Bir günün videosu: `test/film.js`.
- **Kaçta çıkmalı?:** Varış saatini seçin, on günün dokuzunda yetiştiren çıkış saatini söyler. 146 yolda gerçek günlerle sınandı: hafta içi günlerin yaklaşık %4’ünde geç kalır, en kötü yolda %18; varış saatine göre sonuçlar için `test/yavas-gun.mjs` ve `test/yavas-gun.py`.

- **Bağlantı:** Paylaş penceresindeki bağlantı aynı yolu, günü ve saati açar.

## Güncel kalması

`.github/workflows/indeks.yml` her pazartesi şehir indeksini tazeler (`veri/yenile.py`, ek paket istemez). Kaynak eski ya da eksikse hiçbir şeyi değiştirmeden durur. `sayfa.yml`, GitHub Pages açıldığında siteyi oraya koyar; açılmadıkça çalışmaz.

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

Veriyi yeniden üretmek için aşağıdaki Zenodo arşivi `z/y8-istanbul-rain-speed/` altına, Overture katmanları `ov/` altına indirilir (`overturemaps download`, yollar için kutu 28.4,40.78,29.5,41.32). Betikler sırayla çalışır: `kup`, `ag`, `zemin`, `hiz`, `paket`, `paketle`; ardından `semt.mjs`, `hat`, `otobus`, `guncel`, `kaza`, `hastane`, `yil`, `kapali.mjs`, `olcu`.

## Sınırlar

- Dakikalar tahmindir ve iyimserdir: kavşak beklemesi, park arama, dönüş yasağı, ara sokak ve geçiş ücreti yok.
- Hız, yaklaşık 900 × 600 metrelik kare başına tek sayıdır; yönler ayrılmaz.
- Ölçümü hangi araçların ürettiği açıklanmıyor. İBB kare kare hızı Ocak 2025'ten sonra yayımlamadı; sıradan gün 2024 ortalamasıdır, “Aralık 2026” şehir geneli indeksle ölçeklenmiş tahmindir.
- Otobüsün saatlik gecikmesi, İETT'nin tek süresinin gün ortalaması sayılıp o yolun saatlik hızına oranlanmasıdır; gerçek varış saatleriyle sınanmadı. Minibüs, dolmuş ve hafta sonu tarifesi yok.
- Bina yüksekliklerinin çoğu tahmindir.

## Kaynaklar

- Trafik: İBB Açık Veri Portalı, Saatlik Trafik Yoğunluk Veri Seti; düzenlenmiş hali [Mazlum, Y. (2026), Zenodo](https://doi.org/10.5281/zenodo.24531129), CC BY 4.0. İstanbul Büyükşehir Belediyesi Açık Veri Lisansı kapsamında kamu sektörü bilgisi içerir.
- Trafik indeksi: İBB Açık Veri Portalı; [saatlik besleyici](https://github.com/mveyseldelibas/ibb-trafik-indeks) ve [2015–2024 günlük kopya](https://www.kaggle.com/datasets/fatihardazengin/istanbul-traffic-index).
- Kaza duyuruları: İBB Açık Veri Portalı; derleme [trafik-nabzi](https://github.com/mveyseldelibas/trafik-nabzi).
- Otobüs: İETT GTFS, İBB Açık Veri Portalı; [Metro-Istanbul-General-City-Map](https://github.com/Hero4mohamed/Metro-Istanbul-General-City-Map) derlemesi. Tek yön süreler: iett.istanbul, metro.istanbul, uab.gov.tr.
- Yollar, binalar, kıyı: © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright) (ODbL) ve [Overture Maps](https://overturemaps.org).
- Yükseklik: Terrain Tiles. Kar yağışı: ERA5, Copernicus İklim Değişikliği Servisi.
- Fikir: Narinthon Yangngam, [Bangkok, 99 cameras](https://github.com/fournarin/bkk-cctv-dsde). Kod ve hesap baştan yazıldı.
