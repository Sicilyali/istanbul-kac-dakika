# Ürün raporu ve yol haritası

Aralık 2026. Amaç: haritayı, günlük bir kararı vermeye yarayan bir ulaşım ve erişilebilirlik aracına çevirmek.

## Güçlü yanlar

- Ölçülmüş saatlik hız: İBB'nin 2020 – Ocak 2025 kayıtları, yaklaşık 900 × 600 metrelik kareler.
- Hesap tarayıcıda yapılır; sunucu, hesap ya da ücretli servis yok. Girilen yer dışarı gitmez.
- Araba ve toplu taşıma aynı yerde. Ortalama günün yanında kötü gün de var.
- Dış kaynakla karşılaştırma yapılmış, sapmalar yazılmış.

## Zayıf yanlar ve durumları

| Sorun | Durum |
|:--|:--|
| Açılışta ne işe yaradığı anlaşılmıyordu; önce harita, sonra soru geliyordu | Düzeldi: yedi soruluk ana ekran |
| “Nerede otursam?” iki kişiye tek araç, tek süre ve sabit 08–18 saatleri veriyordu | Düzeldi: kişi başına ayrı araç, saat, süre ve gün |
| Toplu taşımada sabah yolu da işten eve doğru hesaplanıyordu | Yeni ekranlarda düzeldi. Eski “Nerede otursam?” değişmedi |
| Tek yol noktasına bağlanmak bölünmüş yolun ters şeridine düşüyordu; örnek Maslak'ta süre ortanca 7 dakika uzun çıkıyordu | Düzeldi: yol kartı, “Nerede otursam?”, semt sütunları ve köprü tablosu da artık yeni ekranların hesabını kullanır (`test/tutarlilik.mjs`). TomTom ayarı kilometre başına süreyi karşılaştırdığı için olduğu gibi bırakıldı |
| 45 ve 60 dakikanın renkleri kırmızı körlüğünde ayırt edilemiyordu | Düzeldi |
| Toplu taşımada kısa yollarda Boğaz yürüyerek geçiliyordu (Ortaköy–Beylerbeyi 34 dakika) | Düzeldi, eski görünümlerde de |
| Şehre özgü sayılar hesap koduna dağılmıştı | Düzeldi: `site/sehir.js` |
| Yönler ayrı ölçülmüyor; akşam tek yönlü kuyruk görünmüyor | Açık: veri yok |
| Toplu taşıma süreleri gerçek varışlarla sınanmadı | Açık: Türkiye'den bağlanan bilgisayar gerek |
| Kira, minibüs, dolmuş yok | Açık: güvenilir açık veri yok ya da aranmadı |
| Gerçek kullanıcılarla ve gerçek telefonla denenmedi | Açık |

## Öncelik sırası

1. **Yapıldı.** İki kişinin ortak yaşam alanı ve yıllık zaman farkı; öteki beş sorunun kısa cevapları.
2. **Doğruluk.** Eski görünümleri çok noktalı bağlantıya geçirmek, ardından TomTom ayarını ve tabloları yeniden üretmek. Otobüs sürelerini gerçek varışlarla sınamak.
3. **Kullanıcı denemesi.** Beş altı kişiyle, telefonda, yardım etmeden: iki iş yeri için semt bulabiliyorlar mı?
4. **Kapsam.** Park-et-devam-et (araba + raylı hat), haftanın farklı günlerinde farklı iş yeri.
5. **Başka şehir.** İstanbul'un doğruluğu oturduktan sonra.

## Hesap nasıl çalışıyor? (`site/plan.js`)

- **Adaylar:** haritadaki 801 semt. Dakika, semtin orta noktasından ölçülür; mahalle içinde fark olabilir.
- **Araba:** sabah, işe varış saatinden geriye; akşam, çıkış saatinden ileriye aranır. Yol boyunca saat ilerler. Yolculuk en az 5 dakika sayılır (bizim varsayımımız). Kötü gün, on günde bir yaşanan yavaş gündür.
- **Toplu taşıma:** sabah için bütün hatların ters çevrildiği ikinci bir ağ kullanılır. Yürüme (toplam en çok 40 dakika), aktarma ve sefer aralığının yarısı kadar bekleme (ilk araçta en çok 12, sonrakilerde 20 dakika) dahildir. Her binişte hattın o anda çalışıp çalışmadığına bakılır. Boğaz yürüyerek geçilmez; Haliç, göller ve otoyollar için böyle bir denetim yoktur, oralarda yürüme kısa çıkabilir. Otobüsün gecikmesi tek saat diliminden alınır: 09:00'da varan 08, 18:00'de çıkan 18.
- **Uygunluk:** her kişinin gidişi ve dönüşü kendi sınırına sığmalıdır.
- **Üç sıralama:** haftalık toplam dakika; en uzun tek yolculuk; denge (tek yön ortalamalarının farkı + ikisinin ortalamasının dörtte biri). İki kişide başlangıç seçeneği dengedir. Dörtte birlik ağırlık bizim seçimimizdir: yalnız farka bakılsa ikisine de eşit uzaklıktaki kötü yerler öne geçerdi.
- **Sığan yer yoksa:** tek kişinin sınırı, ikisinin sınırı ya da ulaşım türü değiştirilerek yeniden denenir; yalnız gerçekten işe yarayan değişiklik önerilir.
- **Yıllık saat:** günlük gidiş + dönüş × haftadaki gün × yıldaki hafta (başlangıçta 46). Günde 5 dakikadan ya da %10'dan küçük farka “belirgin fark yok” denir; bu eşik ölçülmüş bir hata payı değil, bizim seçimimizdir.

## Örnek senaryolar (`node test/plan.mjs`)

| Senaryo | Sonuç |
|:--|:--|
| Levent + Kozyatağı, ikisi de araba, 45 dk | 306 semt. Dengeli: Altunizade, 16/22 ve 19/22 dk (gidiş/dönüş) |
| Maslak araba + Kadıköy toplu taşıma, 60 dk | 273 semt. Dengeli: Altunizade, 29/41 ve 35/34 dk |
| Eminönü + Levent, ikisi de toplu taşıma, 45 dk | 142 semt |
| Beylikdüzü + Tuzla, 30 dk | Sığan semt yok; ikisinin sınırı da 43 dk uzarsa oluyor |

Test, yerleri elle yazılmış koordinatlarla dener; sayfada aynı seçim birkaç semt farklı çıkabilir (ilk satır 303).

Testin denetledikleri: ters toplu taşıma ağı üç hedefe, 70 dakikadan kısa 120 yolda, sabah 09 varışında tek tek ileri aramayla (en büyük sapma 0,3 dk; başka saatte ve daha uzun yollarda sapma büyüyebilir, bir denemede 06 diliminde 5 dakika, çok uzun bir yolda 40 dakikayı aştı); araba varış saati 35 yolda (en büyük sapma 0,3 dk); sınırların aşılmaması; her sıralamanın gerçekten en iyiyi vermesi; önerilerin bir dakika eksiğinin yetmemesi. Bunlar hesabın kendi içinde tuttuğunu gösterir, **gerçek yolculuk süreleriyle sınama değildir**.

## Bilimsel sınırlar

- Tek tek yolların hata payı bilinmiyor. TomTom karşılaştırması yalnız ortalamalar içindir.
- Hızlar 2024 ortalamasıdır, canlı değildir. Yeni açılan yol ve hatların otomobil trafiğine etkisi görünmez.
- 54 semtin çevresinde sabah araç kaydı yok denecek kadar azdır; otomobil sonuçlarında bu semtler adıyla uyarılır.
- Araba süresinde kavşak ve park arama yoktur; araba bu yüzden kayırılır. Park payını kullanıcı ekler.
- Sıralamada komşu semtlerin farkı hatadan küçüktür; ilk sıra kesin sonuç değildir.
- Silivri, Çatalca, Şile ve Adalar aday değildir.

## Başka şehir eklemek

`site/sehir.js` şehrin adını, saat dilimini, yer adlarını, su geçişlerini, günlerini, süre ayarını ve veri dosyalarının adını tutar. `hesap.js`, `toplu.js` ve `plan.js` şehri bilmez. Hâlâ İstanbul'a bağlı olanlar: hikâyeler, giriş cümlesi, bilgi penceresi, geçiş düğmelerinin kısa adları ve `veri/` altındaki betikler.
