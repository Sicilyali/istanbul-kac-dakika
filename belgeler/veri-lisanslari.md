# Veri kaynakları ve lisansları

Aralık 2026'da bakıldı. Hukuki görüş değildir.

| Kaynak | Kullanım | Lisans | Durum |
|:--|:--|:--|:--|
| İBB saatlik trafik yoğunluğu, [Zenodo derlemesi](https://doi.org/10.5281/zenodo.24531129) | Araba süreleri | Zenodo kaydında CC BY 4.0; ham veri İBB Açık Veri Lisansı | Kaynak gösteriliyor |
| [İBB trafik indeksi](https://github.com/mveyseldelibas/ibb-trafik-indeks), [kaza duyuruları](https://github.com/mveyseldelibas/trafik-nabzi) | İndeks, kaza noktaları | Kod MIT; veri İBB Açık Veri Lisansı, kaynak göstermek şart (depoların beyanı) | Kaynak gösteriliyor |
| [2015–2024 indeks kopyası, Kaggle](https://www.kaggle.com/datasets/fatihardazengin/istanbul-traffic-index) | 2015'ten bugüne çizgisi | Kopyanın lisansına bakılmadı; veri İBB'nin | **Doğrulanmalı** |
| İETT GTFS, [derleme](https://github.com/Hero4mohamed/Metro-Istanbul-General-City-Map) | Durak ve sefer | Derlemenin MIT lisansı yalnız kodu kapsar; veri İBB ve OpenStreetMap (ODbL) koşullarında | Kaynak gösteriliyor |
| iett.istanbul, metro.istanbul, uab.gov.tr sayfaları | Hat süreleri, sefer aralıkları | Açık lisans beyanı görülmedi. Kullanılan, tek tek süre ve aralık bilgisi | **Belirsiz**: ürünleşmeden önce izin istenmeli |
| OpenStreetMap, Overture Maps, geoBoundaries | Yol, bina, kıyı, ilçe sınırı, hastane, bilinen yerler | ODbL: kaynak göster, türetilen veritabanını aynı lisansla paylaş | `yol-paket.json`, `bina-paket.json`, `nufus.json`, `yerler.json` ODbL |
| WorldPop R2025A | Nüfus | CC BY 4.0 | Kaynak ve değişiklik belirtiliyor |
| TÜİK ADNKS 2025, nufusu.com derlemesi | İlçe toplamları | Derlemenin lisansı belirtilmiyor | **Doğrudan TÜİK'ten alınmalı** |
| [TomTom Traffic Index](https://www.tomtom.com/traffic-index/press/) | Otoyol dışı süre ayarı | Yalnız ticari olmayan kullanım, kaynak göstererek | **Ürün ücretli ya da reklamlı olursa kullanılamaz.** Kapatma: `NOTICE` |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles) | Yükselti | Kaynak göstermek gerekir ([liste](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)) | Eksikti, README'ye eklendi |
| ERA5, Copernicus | 24 Ocak 2022 kar yağışı | Copernicus koşulları | Kaynak gösteriliyor; güncel metin bu incelemede açılmadı |

İBB'nin [lisans sayfası](https://data.ibb.gov.tr/license) bu incelemenin yapıldığı bilgisayardan açılmadı; koşulları, onu kullanan depoların beyanından alındı. Ticari kullanım öncesinde sayfanın kendisi okunmalı.

Dış istekler: three.js ve yazı tipleri sitenin içindedir; açılışta başka bir sunucuya istek gitmez. Yalnız “Şu an” düğmesine basılınca canlı şehir indeksi GitHub'dan (raw.githubusercontent.com) okunur; GitHub ziyaretçinin IP adresini görür, girilen yerleri görmez. Eski harita görünümünde yol seçilince yaklaşık konum adres çubuğuna yazılır; yeni ekranlardan geçildiğinde yazılmaz.
