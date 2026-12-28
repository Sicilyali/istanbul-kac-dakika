# İstanbul kaç dakika?

[English](README.en.md)

Haritalar kilometreyi çizer, bu harita dakikayı çiziyor. İstanbul'un ölçülmüş saatlik trafik hızıyla (2020 – Ocak 2025) çalışan 3B bir sayfa.

![İstanbul kaç dakika? Taksim'e göre dakikayla çizilmiş İstanbul](site/kapak.jpg)

**Örnek:** Biri Levent’te, öteki Kozyatağı’nda çalışıyor; ikisi de arabayla en çok 45 dakika yol istiyor. İkisine de uyan semtler, ardından seçilen semtin yolu:

![İki iş yeri yazılır, ikisine de uyan semtler sıralanır, seçilen semtin yolu haritada açılır](gorsel/ornek.gif)

**Şehri bük:** Uzaklık dakika olunca şehir gece büzülür, akşam şişer.

![Bir gün boyunca bükülen şehir: gece büzülür, akşam şişer](gorsel/sehri-buk.gif)

## Neler sorabilirsiniz?

- **İki kişi için ortak yaşam bölgesi neresi?** Her kişi için ayrı iş yeri, ulaşım türü, saat, gün ve en uzun yol süresi. İkisine de sığan semtler üç ölçüte göre sıralanır: en az toplam yol, en kısa “en uzun yol”, denge. Sığan yer yoksa hangi koşulun ne kadar değişmesi gerektiğini söyler.
- **Taşınırsam yılda kaç saat kazanırım?** Şimdiki ev ile yeni yer arasında günlük, haftalık ve yıllık fark.
- **Mahalle mahalle, yer yer:** 36 ilçede 801 semt ve mahalle; ayrıca meydan, iskele, AVM, park, müze, stadyum ve üniversite gibi 179 bilinen yer (`veri/yerler.py`). Yazarak ya da listeden seçilir. Buluşma önerisi bu yerlerden gelir.
- **İşime yakın nerede yaşayabilirim? Kaçta çıkmalıyım? Nerede buluşalım?** Yöntem ve sınırlar: [ürün raporu](belgeler/urun-raporu.md). Girilen yerler saklanmaz ve sayfadan çıkmaz.
- **30 dakikada nereye varırım?** Her saat için 15, 30, 45 ve 60 dakikalık alan ve yarım saatte kaç kişinin oturduğu yere ulaşıldığı: Taksim’den 04’te yaklaşık 9,8 milyon, 18’de 2,0 milyon. “Şehri bük” haritayı dakikaya göre yeniden çizer.
- **Araba mı, toplu taşıma mı?** 1.223 İETT hat yönü ile 27 raylı, metrobüs ve vapur hattında kapıdan kapıya süre.
- **Hangi köprü?** Dört Boğaz geçişinin dakikaları yan yana.

<details><summary>Bütün özellikler</summary>

- **Trafik:** Şehrin bir günü. Hafta içi, cuma, Ramazan, 24 Ocak 2022 kar fırtınası, 12 Nisan 2020 yasağı.
- **Son dört hafta ve Şu an:** 2024’te kare kare ölçülen gecikme, İBB’nin hâlâ yayımladığı şehir indeksiyle bugüne taşınır (`veri/guncel.py`). Ölçüm değil, tahmindir.
- **2015’ten bugüne:** Trafik indeksinin aylık çizgisi.
- **Kaza noktaları:** Ocak 2024 – Ekim 2026 kaza duyurularının yoğunlaştığı yerler (`veri/kaza.py`). Duyuru sayısıdır, risk değil.
- **Yolu uç:** Rotada, yol boyunca ilerleyen saatin hızıyla uçuş, yanında günün en açık saatinde çıkan ikinci ışık.
- **Mesaini kaydır:** Bir iki saat erken ya da geç çıkmak yılda kaç saat kazandırır? (`test/mesai.mjs`)
- **Nerede otursam?:** Bir ya da iki iş yerine istediğiniz sürede varılan semtler.
- **Semtler:** 801 semtin öteki semtlere yolu, geceye göre kaç kat uzuyor? (`veri/semt.mjs`)
- **Köprü kapansa:** Dört geçişten en çok üçünü kapatın. Kayan araçların ötekileri tıkaması hesapta yok, gerçek kayıp daha büyüktür (`veri/kapali.mjs`).
- **Hastane:** Her semtten en yakın kamu hastanesine saat saat süre (`veri/hastane.py`).
- **2020–24:** Yoğun saat nerede ağırlaştı? Çeperde belirgin, merkezde değil (`veri/yil.py`).
- **İngilizce:** Tarayıcısı Türkçe olmayana sayfa İngilizce açılır; sağdaki TR/EN düğmesiyle değişir.
- **Paylaş:** Yolunuz resim ya da bağlantı olarak. Bağlantı aynı yolu, günü, saati ve kapalı köprüyü açar.

</details>

## Ne kadar doğru?

- **TomTom’a göre ayar:** Otoyol dışındaki akşam yolculukları fazla hızlı çıkıyordu; olası bir neden, İBB’nin iki yönün ortalamasını yayımlaması. Bu yolların gecikmesi 06–23 arasında saat saat, merkez ve büyükşehir ortalamaları [TomTom Traffic Index](https://www.tomtom.com/traffic-index/city/istanbul/)’e yaklaşacak biçimde ayarlandı; Taksim’in çevresi ile uzak ilçeler ayrı katsayı alır (`veri/ayar.mjs`). Ayarda kullanılmayan semt çiftleriyle ölçüldü (`test/tomtom.mjs`): merkezde hafta içi saat başına sapma %7’den %3’e, 16–19 farkı %11’den %1’e indi. Harita hâlâ yavaş: merkezde gece %6–16, hafta sonu sabahları %4–13, yoğun saatte otoyollarda %10–21. Merkez sınırı 8 km varsayıldı; 5–10 km arasında sapma %3–7. Ramazan ve kar günü hafta içinin, 8 Mart cumanın, yasak günü hafta sonunun ayarını kullanır; bunlar denetlenemedi. Otoyol, OpenStreetMap’in `motorway` sınıfıdır; E-5 (D-100) gibi ekspres yollar ayarlananlar arasındadır. Denetim aynı kaynaktan geldiği için bağımsız değildir; semt düzeyinde sınanamadı.
- **Nüfus:** WorldPop 2025 kareleri her ilçede TÜİK toplamına oranlandı; oranlamadan önce en büyük fark %15’ti (`veri/nufus.py`). Oturanları sayar, o saatte orada bulunanları değil.
- **Çıkış saati:** 146 yolda gerçek günlerle sınandı. Önerilen saatte çıkan, hafta içi günlerin yaklaşık %4’ünde geç kalır; en kötü yol ve saatte %19. Bu pay 2024’ten ayarlandığı için ayrıca 2023 ile de denendi: ortalama yine yaklaşık %4, en kötüde %26 (`test/yavas-gun.py`). Günün süresi ortalama günden, günlerin yarısında 2 dakikadan az, onda dokuzunda 6 dakikadan az sapar; en uzun yollarda 13 dakikayı bulur. Hız ölçümünün kendi hatası buna dahil değildir. Bu sınama TomTom ayarı olmadan yapıldı.
- **Bugüne taşıma:** 2022–23 ile kuruldu, 2024’ün 220 gününde günlük ve şehir geneli yolculuk süresini ortalama %1,3 hatayla bildi. Tek tek saat ve semtler için sınanamadı.
- **Toplu taşıma:** Süreler gerçek varış saatleriyle sınanmadı.

## Güncel kalması

`.github/workflows/indeks.yml` her pazartesi şehir indeksini tazeler (`veri/yenile.py`, ek paket istemez). Kaynak eski, eksik ya da olağan dışıysa hiçbir şeyi değiştirmeden durur. Dinî bayramlar 2031 sonuna kadar işlidir; sonrası için `TATIL` listesine yeni bayramları ekleyip `SON_YIL` değerini artırın. `test.yml`, site ya da test dosyaları değişince testleri çalıştırır. `sayfa.yml`, GitHub Pages açıldığında siteyi oraya koyar; açılmadıkça çalışmaz.

## Çalıştırma

```bash
node sun.mjs
```

Sonra tarayıcıda `http://localhost:8080`. Testler: `npm test`; sayfa testleri için `npm install && npx playwright install chromium`, ardından `npm run test:sayfa`. three.js 0.180.0 `site/three/` içindedir (MIT, kendi lisansıyla), yazı tipleri `site/yazi/` içindedir (Sofia Sans, SIL OFL); derleme adımı yoktur.

## Dosyalar

| Klasör | İçinde |
|:--|:--|
| `site/` | Sayfa. `sehir.js` İstanbul'a özgü ayarlar, `hesap.js` süreler ve rotalar, `plan.js` ortak yaşam alanı ve zaman maliyeti, `gorev.js` ana ekrandaki sorular, `toplu.js` toplu taşıma, `sahne.js` 3B sahne; arayüz `uygulama.js`'ten başlayıp konu konu dosyalara ayrılır (`panel`, `semtler`, `ev`, `hikaye` …). `dil.js` ve `en.js` İngilizce |
| `veri/` | Ham veriden sayfanın verisini üreten Python betikleri |
| `belgeler/` | Ürün raporu, yöntem, sınırlar, veri lisansları |
| `test/` | Doğruluk ve işlev testleri |

Veriyi yeniden üretmek için aşağıdaki Zenodo arşivi `z/y8-istanbul-rain-speed/` altına, Overture katmanları `ov/` altına indirilir (`overturemaps download`, yollar için kutu 28.4,40.78,29.5,41.32). Betikler sırayla çalışır: `kup`, `ag`, `zemin`, `hiz`, `paket`, `paketle`; ardından `semt.mjs`, `hat`, `otobus`, `guncel`, `kaza`, `hastane`, `yil`, `kapali.mjs`, `olcu`, `nufus`, `nufus.mjs`. `ayar.mjs` değişirse `semt.mjs`, `kapali.mjs` ve `olcu` yeniden çalıştırılır.

## Sınırlar

- Dakikalar tahmindir: park arama, dönüş yasağı, ara sokak ve geçiş ücreti yok; kapıdan kapıya süre daha uzun olabilir.
- Hız, yaklaşık 900 × 600 metrelik kare başına tek sayıdır; yönler ayrılmaz.
- Ölçümü hangi araçların ürettiği açıklanmıyor. İBB kare kare hızı Ocak 2025'ten sonra yayımlamadı; sıradan gün 2024 ortalamasıdır, “Son dört hafta” şehir geneli indeksle ölçeklenmiş tahmindir.
- Otobüsün saatlik gecikmesi, İETT'nin tek süresinin gün ortalaması sayılıp o yolun saatlik hızına oranlanmasıdır; gerçek varış saatleriyle henüz sınanmadı. Sınamak için Türkiye'den bağlanan bir bilgisayarda `python3 veri/sefer.py veri/sefer.json 20261201 20261202 20261203`, ardından `node test/otobus-olcum.mjs`. Minibüs, dolmuş ve hafta sonu tarifesi yok.
- Bina yüksekliklerinin çoğu tahmindir.

## Kaynaklar

- Trafik: İBB Açık Veri Portalı, Saatlik Trafik Yoğunluk Veri Seti; düzenlenmiş hali [Mazlum, Y. (2026), Zenodo](https://doi.org/10.5281/zenodo.24531129), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.tr); kare ve saat ortalamalarına çevrildi. İstanbul Büyükşehir Belediyesi Açık Veri Lisansı kapsamında kamu sektörü bilgisi içerir.
- Trafik indeksi: İBB Açık Veri Portalı; [saatlik besleyici](https://github.com/mveyseldelibas/ibb-trafik-indeks) ve [2015–2024 günlük kopya](https://www.kaggle.com/datasets/fatihardazengin/istanbul-traffic-index).
- Kaza duyuruları: İBB Açık Veri Portalı; derleme [trafik-nabzi](https://github.com/mveyseldelibas/trafik-nabzi).
- Otobüs: İETT GTFS, İBB Açık Veri Portalı; [Metro-Istanbul-General-City-Map](https://github.com/Hero4mohamed/Metro-Istanbul-General-City-Map) derlemesi. Tek yön süreler: iett.istanbul, metro.istanbul, uab.gov.tr.
- Yollar, binalar, kıyı: © [OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright) ([ODbL](https://opendatacommons.org/licenses/odbl/); yol ağı ve bina verisi, yani `yol-paket.json`, `bina-paket.json`, `nufus.json` ve `yerler.json` bu lisansla paylaşılır) ve [Overture Maps](https://overturemaps.org).
- Nüfus: [WorldPop](https://www.worldpop.org) R2025A (2025), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.tr), değiştirildi; ilçe toplamları TÜİK ADNKS 2025 ([derleme](https://www.nufusu.com/il/istanbul-nufusu)); ilçe sınırları [geoBoundaries](https://www.geoboundaries.org), © OpenStreetMap katkıcıları, ODbL.
- Süre ayarı ve karşılaştırma: [TomTom Traffic Index](https://www.tomtom.com/traffic-index/city/istanbul/), © TomTom International BV, Aralık 2026’da okundu. Kaynak gösterilerek [yalnız ticari olmayan kullanıma](https://www.tomtom.com/traffic-index/press/) izin verir. TomTom’un bu projeyle bağı yoktur.
- Yükseklik: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles), © Mapzen, OpenStreetMap ve [diğerleri](https://github.com/tilezen/joerd/blob/master/docs/attribution.md); Avrupa için EU-DEM, Copernicus verisiyle üretilmiştir. Kar yağışı: ERA5, Copernicus İklim Değişikliği Servisi.
- Fikir: Narinthon Yangngam, [Bangkok, 99 cameras](https://github.com/fournarin/bkk-cctv-dsde). Kod ve hesap baştan yazıldı.

## Lisans

Kod [MIT](LICENSE) lisanslıdır. TomTom Traffic Index’ten gelen ya da onunla hesaplanan sayılar ve görseller MIT kapsamında değildir ve TomTom’dan izin alınmadan ticari amaçla kullanılmamalıdır; dosya listesi ve haritayı bu ayar olmadan çalıştırma adımları [NOTICE](NOTICE) dosyasında. Uyarlanmış sayıların yayımlanması için TomTom’dan ayrıca yazılı izin alınmadı. Veri dosyaları kendi kaynaklarının lisansını taşır; yukarıdaki listeye ve [lisans incelemesine](belgeler/veri-lisanslari.md) bakın.
