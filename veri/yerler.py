# Bilinen yerler ve halkın kullandığı semt adları -> site/yerler.json: [ad, tür, x, y (m), ilçe]
# Hangi yerlerin listeye gireceği elle seçildi; konumların tamamı OpenStreetMap'ten (ODbL) gelir.
# python3 veri/yerler.py KLASOR: klasörde Overpass yanıtları (*.json) yoksa indirilir.
import json, math, os, re, sys, time, urllib.parse, urllib.request
K = sys.argv[1]
SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
KUTU = '(40.78,28.4,41.32,29.5)'
SORGU = {
    'a': "nwr[shop=mall][name]{B};nwr[leisure=stadium][name][wikidata]{B};nwr[amenity=university][name][wikidata]{B};nwr[amenity=ferry_terminal][name]{B};nwr[place=square][name]{B};nwr[aeroway=aerodrome][name]{B};nwr[amenity=bus_station][name]{B};",
    'b': "nwr[leisure=park][name][wikidata]{B};nwr[tourism~'museum|attraction'][name][wikidata]{B};nwr[historic][name][wikidata]{B};nwr[railway=station][name][wikidata]{B};nwr[amenity~'theatre|arts_centre|marketplace'][name][wikidata]{B};",
    'c': "node[place~'^(suburb|neighbourhood|quarter)$'][name]{B};nwr[railway=station][name]{B};nwr[tourism=artwork][name~'Boğa|Kartal']{B};nwr[name~'^(Galatasaray Meydanı|Tünel Meydanı|Pierre Loti|Moda Sahil|İsfanbul)'][name]{B};",
    'd': "nwr[name~'^(Mall of|Akasya|Palladium|Piazza|Maltepe Piazza|İstanbul Teknik Üniversitesi|Koç Üniversitesi|Kadıköy İskelesi|Kadıköy Vapur|Beşiktaş Vapur|Beşiktaş İskelesi)'][!highway][!public_transport]{B};",
    'e': "nwr[name~'^(Capitol|MetroCity|Büyük Çamlıca Camii|Sinan Erdem|Belgrad Ormanı|Neşet Suyu|Orhangazi Şehir Parkı|Küçükçiftlik|Galataport)'][!highway][!public_transport]{B};way[highway][name='Bağdat Caddesi'](40.955,29.05,40.975,29.09);way[highway=pedestrian][name='İstiklal Caddesi'](41.028,28.972,41.037,28.986);",
}
for f, q in SORGU.items():
    yol = os.path.join(K, f + '.json')
    if os.path.exists(yol): continue
    d = '[out:json][timeout:45];(' + q.replace('{B}', KUTU) + ');out center tags;'
    for deneme in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request('https://overpass.kumi.systems/api/interpreter', urllib.parse.urlencode({'data': d}).encode(), {'User-Agent': 'generic-client'}), timeout=60).read()
            json.loads(r); open(yol, 'wb').write(r); break
        except Exception as e: print(f, e); time.sleep(10)
    else: sys.exit('OpenStreetMap sunucusu yanıt vermedi')
OGE = {}
for f in SORGU:
    for e in json.load(open(os.path.join(K, f + '.json')))['elements']:
        c = e.get('center') or e
        OGE[(e['type'], e['id'])] = (e['tags'], c['lon'], c['lat'])
OGE = list(OGE.values())
xy = lambda lo, la: ((lo - 29) * 111320 * math.cos(math.radians(41.02)), (la - 41.02) * 111070)
S = json.load(open(os.path.join(SITE, 'semt.json')))

# tür: { gösterilen ad: (OpenStreetMap adı, yaklaşık semt) }; semt aynı adlı yerleri ayırır, konum olarak kullanılmaz
Y = {
    'meydan': {
        'Taksim Meydanı': ('Taksim Meydanı', 'Beyoğlu'), 'Galatasaray Meydanı': ('Galatasaray Meydanı', 'Beyoğlu'),
        'Boğa Heykeli (Altıyol)': ('Boğa Heykeli', 'Kadıköy'), 'Beşiktaş Meydanı': ('Beşiktaş Meydanı', 'Beşiktaş'),
        'İstiklal Caddesi': ('İstiklal Caddesi', 'Beyoğlu'), 'Bağdat Caddesi (Şaşkınbakkal)': ('Bağdat Caddesi', 'Kadıköy'),
        'Kadıköy Rıhtım Meydanı': ('Rıhtım Meydanı', 'Kadıköy'), 'Eminönü Meydanı': ('Eminönü Meydanı', 'Fatih'), 'Sultanahmet Meydanı': ('Sultanahmet Meydanı', 'Fatih'),
        'Beyazıt Meydanı': ('Beyazıt Meydanı', 'Fatih'), 'Mecidiyeköy Meydanı': ('Mecidiyeköy Meydanı', 'Şişli'),
        'Şişli Meydanı': ('Şişli Meydanı', 'Şişli'), 'Çağlayan Meydanı': ('Çağlayan Meydanı', 'Kâğıthane'),
        'Bakırköy Özgürlük Meydanı': ('Özgürlük Meydanı', 'Bakırköy'), 'Şirinevler Meydanı': ('Şirinevler Meydanı', 'Bahçelievler'),
        'Eyüpsultan Meydanı': ('Eyüpsultan Meydanı', 'Eyüpsultan'), 'Gaziosmanpaşa Meydanı': ('Gaziosmanpaşa Meydanı', 'Gaziosmanpaşa'),
        'Küçükçekmece Meydanı': ('Küçükçekmece Meydanı', 'Küçükçekmece'), 'Başakşehir Kent Meydanı': ('Başakşehir Kent Meydanı', 'Başakşehir'),
        'Pendik Sahil Meydanı': ('Pendik Sahil Meydanı', 'Pendik'), 'Sultanbeyli Meydanı': ('Sultanbeyli Meydanı', 'Sultanbeyli'),
        'Ümraniye 15 Temmuz Şehitler Meydanı': ('Ümraniye 15 Temmuz Şehitler Meydanı', 'Ümraniye'),
    },
    'iskele': {
        'Kadıköy İskelesi': ('Kadıköy İskelesi', 'Kadıköy'), 'Üsküdar İskelesi': ('Üsküdar İskelesi|Üsküdar', 'Üsküdar'),
        'Beşiktaş İskelesi': ('Beşiktaş', 'Beşiktaş'), 'Kabataş İskelesi': ('Kabataş İskelesi|Kabataş', 'Beyoğlu'),
        'Karaköy İskelesi': ('Karaköy', 'Beyoğlu'), 'Eminönü İskelesi': ('Eminönü İskelesi|Eminönü', 'Fatih'),
        'Moda İskelesi': ('Moda İskelesi|Tarihi Moda İskelesi', 'Kadıköy'), 'Bostancı İskelesi': ('Bostancı Vapur İskelesi|Bostancı İskelesi|Bostancı', 'Kadıköy'),
        'Ortaköy İskelesi': ('Ortaköy', 'Beşiktaş'), 'Bebek İskelesi': ('Bebek İskelesi|Bebek', 'Beşiktaş'),
        'Emirgan İskelesi': ('Emirgan Vapur İskelesi|Emirgan', 'Sarıyer'), 'İstinye İskelesi': ('İstinye', 'Sarıyer'),
        'Sarıyer İskelesi': ('Sarıyer', 'Sarıyer'), 'Kuzguncuk İskelesi': ('Kuzguncuk İskelesi|Kuzguncuk', 'Üsküdar'),
        'Beylerbeyi İskelesi': ('Beylerbeyi İskelesi', 'Üsküdar'), 'Çengelköy İskelesi': ('Çengelköy İskelesi', 'Üsküdar'),
        'Kanlıca İskelesi': ('Kanlıca İskelesi|Kanlıca', 'Beykoz'), 'Beykoz İskelesi': ('Beykoz', 'Beykoz'),
        'Eyüp İskelesi': ('Eyüp Vapur İskelesi', 'Eyüpsultan'), 'Balat İskelesi': ('Balat İskelesi|Balat iskelesi', 'Fatih'),
        'Galataport': ('Galataport', 'Beyoğlu'), 'Kız Kulesi (Salacak İskelesi)': ('Salacak İskelesi', 'Üsküdar'), 'Harem İskelesi': ('Harem', 'Üsküdar'), 'Maltepe İskelesi': ('Maltepe Vapur İskelesi|Maltepe', 'Maltepe'),
         
         
    },
    'park': {
        n: (n, i) for n, i in {
            'Maçka Demokrasi Parkı': 'Şişli', 'Gülhane Parkı': 'Fatih', 'Yıldız Parkı': 'Beşiktaş', 'Emirgan Korusu': 'Sarıyer',
            'Bebek Parkı': 'Beşiktaş', 'Abbasağa Parkı': 'Beşiktaş', 'Ulus Parkı': 'Beşiktaş', 'Fenerbahçe Parkı': 'Kadıköy',
            'Kalamış Parkı': 'Kadıköy', 'Özgürlük Parkı': 'Kadıköy', 'Göztepe 60. Yıl Parkı': 'Kadıköy', 'Yoğurtçu Parkı': 'Kadıköy',
            'Moda Sahil Parkı': 'Kadıköy', 'Mihrabat Korusu': 'Beykoz', 'Beykoz Korusu': 'Beykoz',
            'Topkapı Şehir Parkı': 'Zeytinburnu', 'Atatürk Havalimanı Millet Bahçesi': 'Bakırköy', 'Atatürk Arboretumu': 'Sarıyer',
        }.items()
    } | {'Belgrad Ormanı (Neşet Suyu)': ('Neşet Suyu Tabiat Parkı', 'Sarıyer'), 'Maltepe sahili (Orhangazi Şehir Parkı)': ('Orhangazi Şehir Parkı', 'Maltepe'),
            'Büyük Çamlıca Tepesi': ('Büyük Çamlıca', 'Üsküdar'), 'Pierre Loti Tepesi': ('Pierre Loti Tepesi', 'Eyüpsultan')},
    'avm': {
        'İstanbul Cevahir': ('İstanbul Cevahir Alışveriş ve Eğlence Merkezi', 'Şişli'), 'Zorlu Center': ('Zorlu Center', 'Beşiktaş'),
        'Kanyon': ('Kanyon AVM', 'Şişli'), 'Özdilek Park': ('ÖzdilekPark İstanbul', 'Şişli'), 'Sapphire': ('Sapphire', 'Kâğıthane'), 'Akmerkez': ('Akmerkez', 'Beşiktaş'),
        'City’s Nişantaşı': ("City's Nişantaşı", 'Şişli'), 'Trump AVM': ('Trump Alışveriş Merkezi', 'Şişli'), 'İstinyePark': ('İstinyePark|İstinye park', 'Sarıyer'),
        'Vadistanbul': ('Vadistanbul Alışveriş Merkezi', 'Sarıyer'), 'Forum İstanbul': ('Forum İstanbul Alışveriş ve Yaşam Merkezi', 'Bayrampaşa'),
        'Marmara Forum': ('Marmara Forum', 'Bakırköy'), 'Capacity': ('Capacity Alışveriş ve Yaşam Merkezi', 'Bakırköy'), 'Aqua Florya': ('Aqua Florya Alışveriş Merkezi', 'Bakırköy'),
        'Mall of İstanbul': ('Mall of İstanbul|Mall of Istanbul', 'Başakşehir'), '212 Outlet': ('212 Outlet', 'Bağcılar'), 'ArenaPark': ('ArenaPark Alışveriş Ve Yaşam Merkezi', 'Küçükçekmece'),
        'Akbatı': ('Akbatı AVYM', 'Esenyurt'), 'Marmara Park': ('Marmara Park', 'Esenyurt'), 'Torium': ('Torium Avm', 'Esenyurt'), 'Perlavista': ('Perlavista Alışveriş Merkezi', 'Beylikdüzü'),
        'Pelican Mall': ('Pelican Mall', 'Avcılar'), 'İsfanbul (Vialand)': ('Vialand Alışveriş Merkezi', 'Eyüpsultan'), 'Tersane İstanbul': ('Tersane İstanbul', 'Beyoğlu'),
        'Capitol': ('Capitol', 'Üsküdar'), 'MetroCity': ('MetroCity', 'Şişli'), 'Nautilus': ('Tepe Nautilus Alışveriş Merkezi', 'Kadıköy'), 'Akasya': ('Akasya Alışveriş Merkezi', 'Üsküdar'), 'Emaar Square': ('Emaar Square AVM', 'Üsküdar'),
        'Metropol İstanbul': ('Metropol İstanbul|Metropol AVM', 'Ataşehir'), 'Watergarden': ('Watergarden AVM', 'Ataşehir'), 'Brandium': ('Brandium AVM', 'Ataşehir'), 'Palladium': ('Palladium Ataşehir Alışveriş Merkezi', 'Ataşehir'),
        'Meydan İstanbul': ('Meydan İstanbul Alışveriş ve Yaşam Merkezi', 'Ümraniye'), 'Buyaka': ('Buyaka AVM', 'Ümraniye'), 'Canpark': ('Canpark Alışveriş Merkezi', 'Ümraniye'),
        'Optimum': ('Optimum Premium Outlet', 'Ataşehir'), 'Hilltown': ('Hilltown AVM', 'Maltepe'), 'Maltepe Park': ('Maltepe Park', 'Maltepe'), 'Maltepe Piazza': ('Piazza AVM', 'Maltepe'),
        'Pendorya': ('Pendorya AVM', 'Pendik'), 'Neomarin': ('Neomarin', 'Pendik'), 'Viaport': ('Via/Port Asia Outlet AVM', 'Pendik'),
    },
    'kultur': {
        'Galata Kulesi': ('Galata Kulesi', 'Beyoğlu'), 'Sultanahmet Camii': ('Sultanahmet Camii', 'Fatih'), 'Büyük Çamlıca Camii': ('Büyük Çamlıca Camii', 'Üsküdar'), 'Ayasofya': ('Ayasofya', 'Fatih'), 'Topkapı Sarayı': ('Topkapı Sarayı', 'Fatih'),
        'Kapalıçarşı': ('Kapalı Çarşı', 'Fatih'), 'Mısır Çarşısı': ('Mısır Çarşısı', 'Fatih'), 'Yerebatan Sarnıcı': ('Yerebatan Sarnıcı', 'Fatih'),
        'Dolmabahçe Sarayı': ('Dolmabahçe Sarayı', 'Beşiktaş'), 'Fatih Camii': ('Fatih Camii', 'Fatih'), 'Kariye Camii': ('Kariye Camii', 'Fatih'),
        'Atatürk Kültür Merkezi (AKM)': ('Atatürk Kültür Merkezi', 'Beyoğlu'), 'İstanbul Modern': ('İstanbul Modern Sanat Müzesi', 'Beyoğlu'),
        'Arter': ('ARTER', 'Beyoğlu'), 'Pera Müzesi': ('Pera Müzesi', 'Beyoğlu'), 'Rahmi M. Koç Müzesi': ('Rahmi M. Koç Müzesi', 'Beyoğlu'),
        'Miniatürk': ('Miniatürk Açıkhava Müzesi', 'Beyoğlu'), 'Rumeli Hisarı': ('Rumeli Hisarı', 'Sarıyer'), 'Sakıp Sabancı Müzesi': ('Sabancı Üniversitesi Sakıp Sabancı Müzesi', 'Sarıyer'),
        'Müze Gazhane': ('Müze Gazhane', 'Kadıköy'), 'Süreyya Operası': ('Süreyya Operası', 'Kadıköy'), 'İstanbul Oyuncak Müzesi': ('İstanbul Oyuncak Müzesi', 'Kadıköy'),
        'Beylerbeyi Sarayı': ('Beylerbeyi Sarayı', 'Üsküdar'), 'Anadolu Hisarı': ('Anadolu Hisarı', 'Beykoz'), 'Yedikule Hisarı': ('Yedikule Zindanları', 'Fatih'),
        'Panorama 1453': ('Panorama 1453 Tarih Müzesi', 'Zeytinburnu'),
        'Harbiye Açıkhava': ('Harbiye Cemil Topuzlu Açık Hava Tiyatrosu', 'Şişli'), 'KüçükÇiftlik Park': ('Küçükçiftlik Park', 'Şişli'), 'Cemal Reşit Rey (CRR)': ('Cemal Reşit Rey Konser Salonu', 'Şişli'), 'Bostancı Gösteri Merkezi': ('Bostancı Gösteri Merkezi', 'Kadıköy'),
    },
    'spor': {
        'Şükrü Saracoğlu Stadı (Chobani)': ('Chobani Stadyumu', 'Kadıköy'), 'Beşiktaş Stadı (Tüpraş)': ('Tüpraş Stadyumu', 'Beşiktaş'),
        'Ali Sami Yen (RAMS Park)': ('RAMS Park', 'Sarıyer'), 'Başakşehir Fatih Terim Stadı': ('Başakşehir Fatih Terim Stadyumu', 'Başakşehir'),
        'Atatürk Olimpiyat Stadı': ('Atatürk Olimpiyat Stadyumu', 'Başakşehir'), 'Kasımpaşa Stadı': ('Recep Tayyip Erdoğan Stadyumu', 'Beyoğlu'),
        'Sinan Erdem Spor Salonu': ('Sinan Erdem Spor Salonu', 'Bakırköy'), 'Ülker Spor ve Etkinlik Salonu': ('Fenerbahçe Ülker Spor ve Etkinlik Salonu', 'Ataşehir'),
    },
    'uni': {
        'İstanbul Üniversitesi (Beyazıt)': ('İstanbul Üniversitesi', 'Fatih'), 'İTÜ Ayazağa': ('İTÜ-Ayazağa', 'Sarıyer'), 'Yıldız Teknik (Davutpaşa)': ('Yıldız Teknik Üniversitesi Davutpaşa Yerleşkesi', 'Esenler'),
        'Yıldız Teknik (Beşiktaş)': ('Yıldız Teknik Üniversitesi', 'Beşiktaş'), 'Boğaziçi Üniversitesi': ('Boğaziçi Üniversitesi/Hisarüstü', 'Sarıyer'),
        'Galatasaray Üniversitesi': ('Galatasaray Üniversitesi', 'Beşiktaş'), 'Mimar Sinan Üniversitesi (Fındıklı)': ('Mimar Sinan Güzel Sanatlar Üniversitesi', 'Beyoğlu'),
        'Koç Üniversitesi': ('Koç Üniversitesi', 'Sarıyer'), 'Sabancı Üniversitesi': ('Sabancı Üniversitesi', 'Tuzla'), 'Yeditepe Üniversitesi': ('Yeditepe Üniversitesi', 'Ataşehir'),
        'Özyeğin Üniversitesi': ('Özyeğin Üniversitesi', 'Çekmeköy'), 'Bahçeşehir Üniversitesi (Beşiktaş)': ('BAU Beşiktaş', 'Beşiktaş'), 'Bilgi Üniversitesi (Santral)': ('santralistanbul Kampüsü', 'Eyüpsultan'),
        'İstanbul Üniversitesi-Cerrahpaşa (Avcılar)': ('İstanbul Üniversitesi-Cerrahpaşa Avcılar Yerleşkesi', 'Avcılar'),
        'İstanbul Aydın Üniversitesi': ('İstanbul Aydın Üniversitesi', 'Küçükçekmece'), 'Türk-Alman Üniversitesi': ('Türk-Alman Üniversitesi', 'Beykoz'),
    },
    'ulasim': {
        'Esenler Otogarı': ('Uluslararası İstanbul Otogarı|Esenler Otogarı', 'Bayrampaşa'), 'Harem Otogarı': ('Harem Otogarı', 'Üsküdar'), 'Alibeyköy Cep Otogarı': ('Alibeyköy Cep Otogarı', 'Eyüpsultan'),
        'Yenikapı İDO Terminali': ('İDO Yenikapı Terminali', 'Fatih'), 'Bakırköy İDO Terminali': ('İDO Bakırköy Terminali', 'Bakırköy'), 'Pendik İDO Terminali': ('İDO Pendik Terminali', 'Pendik'), 'Kartal İDO Terminali': ('İDO Kartal Terminali', 'Kartal'),
        'Söğütlüçeşme': ('Söğütlüçeşme', 'Kadıköy'), 'Halkalı Garı': ('Halkalı', 'Küçükçekmece'), 'Pendik Garı': ('Pendik', 'Pendik'), 'Ayrılık Çeşmesi': ('Ayrılık Çeşmesi', 'Kadıköy'),
        'Yenikapı aktarma': ('Yenikapı', 'Fatih'), 'Gayrettepe metro': ('Gayrettepe', 'Beşiktaş'), 'Hacıosman metro': ('Hacıosman', 'Sarıyer'),
    },
    # halkın kullandığı, resmî mahalle listesinde olmayan adlar
    'semt': {
        n: (n, i) for n, i in {
            'Ataköy': 'Bakırköy', 'Bahçeşehir': 'Başakşehir', 'Halkalı': 'Küçükçekmece', 'Sefaköy': 'Küçükçekmece', 'Ispartakule': 'Avcılar', 'Haramidere': 'Esenyurt', 'Beykent': 'Büyükçekmece',
            'Galata': 'Beyoğlu', 'Tophane': 'Beyoğlu', 'Kabataş': 'Beyoğlu', 'Kasımpaşa': 'Beyoğlu', 'Hasköy': 'Beyoğlu', 'Dolapdere': 'Beyoğlu', 'Tarlabaşı': 'Beyoğlu', 'Talimhane': 'Beyoğlu', 'Tünel': 'Beyoğlu',
            'Pangaltı': 'Şişli', 'Akaretler': 'Beşiktaş', 'Aşiyan': 'Beşiktaş', 'Yeldeğirmeni': 'Kadıköy', 'Şaşkınbakkal': 'Kadıköy', 'Selamiçeşme': 'Kadıköy', 'Kızıltoprak': 'Kadıköy', 'Çiftehavuzlar': 'Kadıköy', 'Şenesenevler': 'Kadıköy',
            'Cağaloğlu': 'Fatih', 'Kumkapı': 'Fatih', 'Samatya': 'Fatih', 'Vefa': 'Fatih', 'Cevizlibağ': 'Zeytinburnu', 'Rami': 'Eyüpsultan', 'Batı Ataşehir': 'Ataşehir', 'Doğu Ataşehir': 'Ataşehir', 'Dudullu': 'Ümraniye',
            'Validebağ': 'Üsküdar', 'Fıstıkağacı': 'Üsküdar', 'Vaniköy': 'Üsküdar', 'Yakacık': 'Kartal', 'Soğanlık': 'Kartal', 'Süreyyaplajı': 'Maltepe', 'Boyacıköy': 'Sarıyer', 'Bahçeköy': 'Sarıyer', 'Çavuşbaşı': 'Beykoz',
        }.items()
    },
}
# aramada tanınan öteki adlar ve İngilizceleri
TAKMA = {
    'Taksim Meydanı': 'Taksim Square', 'Galatasaray Meydanı': 'Galatasaray Lisesi', 'Boğa Heykeli (Altıyol)': 'Kadıköy Boğa, Bull Statue', 'Kadıköy Rıhtım Meydanı': 'Kadıköy Meydanı, Kadikoy Square',
    'Beşiktaş Meydanı': 'Besiktas Square', 'Eminönü Meydanı': 'Eminonu Square', 'Sultanahmet Meydanı': 'Sultanahmet Square, Hippodrome', 'İstiklal Caddesi': 'Istiklal Street', 'Bağdat Caddesi (Şaşkınbakkal)': 'Bagdat Avenue',
    'Üsküdar İskelesi': 'Üsküdar Meydanı, Uskudar Square, Uskudar Pier', 'Ortaköy İskelesi': 'Ortaköy Meydanı, Ortakoy Square', 'Kadıköy İskelesi': 'Kadikoy Pier', 'Kız Kulesi (Salacak İskelesi)': "Maiden's Tower",
    'Galata Kulesi': 'Galata Tower', 'Ayasofya': 'Hagia Sophia', 'Sultanahmet Camii': 'Blue Mosque', 'Büyük Çamlıca Camii': 'Çamlıca Camii, Camlica Mosque', 'Topkapı Sarayı': 'Topkapi Palace', 'Dolmabahçe Sarayı': 'Dolmabahce Palace',
    'Kapalıçarşı': 'Kapalı Çarşı, Grand Bazaar', 'Mısır Çarşısı': 'Spice Bazaar, Egyptian Bazaar', 'Yerebatan Sarnıcı': 'Basilica Cistern', 'Beylerbeyi Sarayı': 'Beylerbeyi Palace', 'Rumeli Hisarı': 'Rumeli Fortress', 'Fatih Camii': 'Fatih Mosque',
    'Kariye Camii': 'Chora', 'İstanbul Modern': 'Istanbul Modern', 'Atatürk Kültür Merkezi (AKM)': 'Ataturk Cultural Centre', 'Gülhane Parkı': 'Gulhane Park', 'Yıldız Parkı': 'Yildiz Park', 'Belgrad Ormanı (Neşet Suyu)': 'Belgrad Forest',
    'Pierre Loti Tepesi': 'Pierre Loti Hill', 'Büyük Çamlıca Tepesi': 'Çamlıca Tepesi, Camlica Hill', 'Maltepe sahili (Orhangazi Şehir Parkı)': 'Maltepe Seaside',
    'İTÜ Ayazağa': 'İstanbul Teknik Üniversitesi, Maslak, Istanbul Technical University', 'Yıldız Teknik (Davutpaşa)': 'YTÜ, Yıldız Teknik Üniversitesi', 'Yıldız Teknik (Beşiktaş)': 'YTÜ, Yıldız Teknik Üniversitesi',
    'Boğaziçi Üniversitesi': 'BOUN, Bogazici University', 'Galatasaray Üniversitesi': 'GSÜ', 'Mimar Sinan Üniversitesi (Fındıklı)': 'MSGSÜ', 'Bilgi Üniversitesi (Santral)': 'Santralistanbul', 'Bahçeşehir Üniversitesi (Beşiktaş)': 'BAU',
    'İstanbul Üniversitesi (Beyazıt)': 'İÜ, Istanbul University', 'Koç Üniversitesi': 'Koc University', 'Sabancı Üniversitesi': 'Sabanci University',
    'Şükrü Saracoğlu Stadı (Chobani)': 'Fenerbahçe Stadı, Kadıköy Stadı', 'Beşiktaş Stadı (Tüpraş)': 'Vodafone Park, İnönü Stadı, Dolmabahçe', 'Ali Sami Yen (RAMS Park)': 'Galatasaray Stadı, Türk Telekom, Seyrantepe',
    'İstanbul Cevahir': 'Şişli Cevahir', 'Nautilus': 'Tepe Nautilus', 'Emaar Square': 'Emaar', 'İsfanbul (Vialand)': 'Vialand', 'Esenler Otogarı': 'Büyük Otogar, Bus Terminal', 'Zorlu Center': 'Zorlu PSM', 'Trump AVM': 'Trump Towers',
}
ILCE = {}
for q in S: ILCE.setdefault(q[1], []).append(q)
uz = lambda x, y, q: math.hypot(q[2] - x, q[3] - y)
C, yok = [], []
for tur, L in Y.items():
    for ad, v in L.items():
        if not v: continue
        adlar, il = v
        aday = []
        for sira, a in enumerate(adlar.split('|')):
            for t, lo, la in OGE:
                if t['name'].strip() != a: continue
                if tur == 'semt' and not t.get('place'): continue
                if tur not in ('semt', 'meydan') and t.get('place'): continue  # Anadolu Hisarı kale, aynı adlı semt değil
                if tur == 'avm' and not (t.get('shop') or t.get('landuse')): continue
                if a == 'Neşet Suyu Tabiat Parkı' and la < 41.187: continue  # iki parçanın kapıya yakın olanı
                if tur == 'iskele' and t.get('amenity') != 'ferry_terminal' and not t.get('historic') and t.get('building') != 'transportation': continue
                if tur == 'ulasim' and not (t.get('railway') or t.get('amenity') == 'ferry_terminal' or t.get('amenity') == 'bus_station'): continue
                x, y = xy(lo, la)
                d = min(uz(x, y, q) for q in ILCE[il])
                if d < (6000 if tur == 'uni' else 2500): aday.append((sira, d, x, y))
        if not aday: yok.append((tur, ad)); continue
        _, _, x, y = min(aday)
        if 'Caddesi' in ad:
            mx, my = (sum(q[i] for q in aday) / len(aday) for i in (2, 3))
            _, _, x, y = min(aday, key=lambda q: math.hypot(q[2] - mx, q[3] - my))
        for q in aday:
            if q[0] == min(aday)[0] and math.hypot(q[2] - x, q[3] - y) > 400: print('birden çok kayıt:', ad, [(round(q[2]), round(q[3])) for q in aday]); break
        yakin = min(S, key=lambda q: uz(x, y, q))
        C.append([ad, tur, round(x), round(y), il] + ([TAKMA[ad]] if ad in TAKMA else []))
        if yakin[1] != il: print('en yakın semt başka ilçede:', ad, il, '->', yakin[0], yakin[1])
print('bulunamadı:', yok)
json.dump(C, open(os.path.join(SITE, 'yerler.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(C), {t: sum(q[1] == t for q in C) for t in Y})
