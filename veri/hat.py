# Raylı hatlar, metrobüs ve başlıca vapurlar -> site/hat.json. İstasyon yerleri Overture/OpenStreetMap; süre ve sefer aralığı: metro.istanbul, iett.istanbul ve uab.gov.tr sayfaları (Metro-Istanbul-General-City-Map deposundaki LINE_TIMING derlemesi, okuma 23 Kasım 2026).
# Süresi yayımlanmamış hatlarda (T = True) süre, bilinen hatlara uydurulan km ve durak sayısı modeliyle tahmindir. Çalışma klasöründen çalıştırılır.
import pandas as pd,shapely,collections,json,re,numpy as np,pathlib
from ag_sabit import *
nm=lambda n:(n or {}).get('primary') if isinstance(n,dict) else None
a=pd.read_parquet('ov/altyapi.parquet'); D=collections.defaultdict(list)
for _,r in a[a['class'].isin(['subway_station','railway_station','stop_position','platform','bus_station','bus_stop'])].iterrows():
    n=nm(r.names)
    if not n: continue
    t=str(r.source_tags); c=shapely.from_wkb(r.geometry).centroid; k='M' if r['class']=='subway_station' else 'R' if r['class']=='railway_station' else 'T' if 'tram' in t else 'B' if 'etrob' in t+n or r['class']=='bus_stop' and re.search('SG|etrob',t+n) else None
    if k: D[k,re.sub(r' (Metrobüs|\(Metrobüs\)|Metrobüs İstasyonu|Metrobüs durağı)$','',n)].append((c.x,c.y))
EK={('B','Zincirlikuyu'):(29.0125,41.0665),('M','Göztepe Mahallesi'):(28.8425,41.0578)}
def yer(k,n,once):
    p=D.get((k,n)) or ([EK[k,n]] if (k,n) in EK else None)
    if not p: raise SystemExit(f'yok: {k} {n}')
    if once is not None and len(p)>1: p=sorted(p,key=lambda q:(q[0]-once[0])**2+(q[1]-once[1])**2)
    q=p[0]; y=[z for z in p if abs(z[0]-q[0])+abs(z[1]-q[1])<.004]; return np.mean([z[0] for z in y]),np.mean([z[1] for z in y])
s=lambda t:[x.strip() for x in t.split(',')]
# ad, tür, renk, dakika (None = model), sefer aralığı (yoğun, seyrek), duraklar
H=[('M1A','M','#ee3a43',35,(5,10),s('Yenikapı, Aksaray, Emniyet - Fatih, Topkapı Ulubatlı, Bayrampaşa-Maltepe, Sağmalcılar, Kocatepe, Otogar, Terazidere, Davutpaşa - YTÜ, Merter, Zeytinburnu, Bakırköy-İncirli, Bahçelievler, Ataköy-Şirinevler, Yenibosna, DTM-İstanbul Fuar Merkezi, Atatürk Havalimanı')),
('M1B','M','#ee3a43',25,(6,10),s('Yenikapı, Aksaray, Emniyet - Fatih, Topkapı Ulubatlı, Bayrampaşa-Maltepe, Sağmalcılar, Kocatepe, Otogar, Esenler, Menderes, Üçyüzlü, Bağcılar Meydan, Kirazlı')),
('M2','M','#2fa35c',32,(4,9),s('Yenikapı, Vezneciler-İstanbul Üniversitesi, Haliç, Şişhane, Taksim, Osmanbey, Şişli-Mecidiyeköy, Gayrettepe, Levent, 4. Levent, Sanayi, İTÜ-Ayazağa, Atatürk Oto Sanayi, Darüşşafaka, Hacıosman')),
('M2 Seyrantepe','M','#2fa35c',None,(6,12),s('Sanayi, Seyrantepe')),
('M3','M','#2aa7df',44,(5,10),s('Bakırköy Sahil, Özgürlük Meydanı, İncirli, Haznedar, İlkyuva, Yıldıztepe, Molla Gürani, Kirazlı, Yeni Mahalle, Mahmutbey, İSTOÇ, İkitelli Sanayi, Turgut Özal, Siteler, Başak Konutları, Metrokent, Onurkent, Şehir Hastanesi, Toplu Konutlar, Kayaşehir Merkez')),
('M4','M','#f0569a',52,(4,8),s('Kadıköy, Ayrılık Çeşmesi, Acıbadem, Ünalan, Göztepe, Yenisahra, Kozyatağı, Bostancı, Küçükyalı, Maltepe, Huzurevi, Gülsuyu, Esenkent, Hastane Adliye, Soğanlık, Kartal, Yakacık—Adnan Kahveci, Pendik, Tavşantepe, Fevzi Çakmak - Hastane, Yayalar-Şeyhli, Kurtköy, Sabiha Gökçen Havalimanı')),
('M5','M','#a466c9',50,(4,8),s('Üsküdar, Fıstıkağacı, Bağlarbaşı, Altunizade, Kısıklı, Bulgurlu, Ümraniye, Çarşı, Yamanevler, Çakmak, Ihlamurkuyu, Altınşehir, İmam Hatip Lisesi, Dudullu, Necip Fazıl, Çekmeköy, Meclis, Sarıgazi, Sancaktepe Şehir Hastanesi, Sancaktepe, Samandıra Merkez, Veysel Karani, Hasanpaşa, Sultanbeyli')),
('M6','M','#c8a46a',7,(6,10),s('Levent, Nispetiye, Etiler, Boğaziçi Üniversitesi/Hisarüstü')),
('M7','M','#f5a3bd',36,(5,9),s('Yıldız, Fulya, Mecidiyeköy, Çağlayan, Kağıthane, Nurtepe, Alibeyköy, Çırçır, Veysel Karani-Akşemsettin, Yeşilpınar, Kâzım Karabekir, Yenimahalle, Karadeniz Mahallesi, Giyimkent-Tekstilkent, Oruç Reis, Göztepe Mahallesi, Mahmutbey')),
('M8','M','#6f9bd6',26,(5,9),s('Bostancı, Emin Ali Paşa, Ayşekadın, Kozyatağı, Küçükbakkalköy, İçerenköy, Kayışdağı, Mevlana, İMES, MODOKO-KEYAP, Dudullu, Huzur, Parseller')),
('M9','M','#ffd53d',26,(6,10),s('Ataköy, Yenibosna, Çobançeşme, 29 Ekim Cumhuriyet, Doğu Sanayi, Mimar Sinan, 15 Temmuz, Halkalı Caddesi, Atatürk Mahallesi, Bahariye, MASKO, İkitelli Sanayi, Ziya Gökalp, Olimpiyat')),
('M11','M','#b073b5',57,(8,12),s('Gayrettepe, Kağıthane, Hasdal, Kemerburgaz, Göktürk, İhsaniye, İstanbul Havalimanı, Kargo Terminali, Taşoluk, Arnavutköy Hastane, İbn Haldun Üniversitesi, Kayaşehir, Olimpiyatköy, Halkalı Stadı, Halkalı')),
('Marmaray','R','#8fb4c8',108,(15,15),s('Halkalı, Mustafa Kemal, Küçükçekmece, Florya, Florya Akvaryum, Yeşilköy, Yeşilyurt, Ataköy, Bakırköy, Yenimahalle, Zeytinburnu-Fişekhane, Kazlıçeşme, Yenikapı, Sirkeci, Üsküdar, Ayrılık Çeşmesi, Söğütlüçeşme, Feneryolu, Göztepe, Erenköy, Suadiye, Bostancı, Küçükyalı, İdealtepe, Süreyya Plajı, Maltepe, Cevizli, Atalar, Başak, Kartal, Yunus, Pendik, Kaynarca, Tersane, Güzelyalı, Aydıntepe, İçmeler, Tuzla, Çayırova, GTÜ-Fatih, Osmangazi, Darıca, Gebze')),
('Metrobüs','B','#c9b18a',83,(1,4),s('Beylikdüzü Sondurak, Beykent, Cumhuriyet Mahallesi, Beylikdüzü Belediye, Beylikdüzü, Güzelyurt, Haramidere, Haramidere Sanayi, Saadetdere Mahallesi, Mustafa Kemalpaşa, Cihangir-Üniversite Mahallesi, Avcılar Merkez-Üniversite Kampüsü, Şükrübey, İBB Sosyal Tesisler, Küçükçekmece, Cennet Mahallesi, Florya, Beşyol, Sefaköy, Yenibosna, Şirinevler, Bahçelievler, İncirli, Zeytinburnu, Merter, Cevizlibağ, Topkapı - Şehit Mustafa Cambaz, Bayrampaşa - Maltepe / Koç Üniversitesi Hastanesi, Edirnekapı, Ayvansaray Eyüpsultan, Halıcıoğlu, Okmeydanı, Darülaceze - Perpa, Okmeydanı Hastane, Çağlayan, Mecidiyeköy, Zincirlikuyu, 15 Temmuz Şehitler Köprüsü, Burhaniye, Altunizade, Acıbadem, Uzunçayır, Fikirtepe, Söğütlüçeşme')),
('T1','T','#3d74c4',65,(5,10),s('Kabataş, Fındıklı - MSÜ, Tophane, Karaköy, Eminönü, Sirkeci, Gülhane, Sultanahmet, Çemberlitaş, Beyazıt - Kapalı Çarşı, Laleli-Üniversite, Aksaray, Yusufpaşa, Haseki, Fındıkzade, Çapa Şehremini, Pazartekke, Topkapı, Cevizlibağ-A.Ö.Y., Merkez Efendi, Seyitnizam-Akşemsettin, Mithatpaşa, Zeytinburnu, Mehmet Akif, Merter Tekstil Merkezi, Güngören, Akıncılar, Soğanlı, Yavuz Selim, Güneştepe, Bağcılar')),
('T4','T','#f58a3c',45,(7,12),s('Topkapı, Fetihkapı, Vatan, Edirnekapı, Şehitlik, Demirkapı, Topçular, Rami, Uluyol-Bereç, Sağmalcılar, Bosna-Çukurçeşme, Ali Fuat Başgil, Taşköprü, Karadeniz, KİPTAŞ Venezia, Cumhuriyet Mahallesi, 50. Yıl-Baştabya, Hacı Şükrü, Yeni Mahalle, Sultançiftliği, Cebeci, Mescid-i Selam')),
('T5','T','#8d8fc9',32,(6,10),s('Eminönü, Küçükpazar, Cibali, Fener, Balat, Ayvansaray, Feshane, Eyüpsultan Teleferik, Eyüpsultan Devlet Hastanesi, Silahtarağa Mahallesi, Üniversite, Alibeyköy Merkez, Alibeyköy Metro, Alibeyköy Cep Otogarı')),
('F1','R','#9aa3a6',2.5,(4,5),s('Taksim, Kabataş')),('F4','R','#9aa3a6',2.5,(5,8),s('Boğaziçi Üniversitesi/Hisarüstü, Aşiyan')),('Sirkeci–Kazlıçeşme hattı','R','#7f8c8d',21,(8,15),s('Sirkeci, Cankurtaran, Kumkapı, Yenikapı, Cerrahpaşa, Kocamustafapaşa, Yedikule, Kazlıçeşme'))]
ISK={'Kadıköy':(29.0195,40.9930),'Eminönü':(28.9745,41.0180),'Karaköy':(28.9775,41.0215),'Beşiktaş':(29.0068,41.0407),'Üsküdar':(29.0133,41.0270),'Kabataş':(28.9945,41.0337)}
VAP=[('Kadıköy','Eminönü'),('Kadıköy','Karaköy'),('Kadıköy','Beşiktaş'),('Üsküdar','Eminönü'),('Üsküdar','Beşiktaş'),('Üsküdar','Kabataş')]
IST=[]; L=[]; xy=lambda p:((p[0]-O[0])*M[0],(p[1]-O[1])*M[1])
for ad,k,renk,dk,ar,dur in H:
    once=yer(k,dur[1],None); P=[]
    for n in dur: once=yer(k,n,once); P.append(xy(once))
    m=np.hypot(*np.diff(np.array(P),axis=0).T); L.append([ad,k,renk,dk,ar,dur,P,m])
    if m.max()>4500 or m.min()<250: print(ad,'uzak/yakın:',[(dur[i],dur[i+1],int(m[i])) for i in range(len(m)) if m[i]>4500 or m[i]<250])
bil=[l for l in L if l[3] and l[1] in 'MR' and l[0] not in('F1','F4','M6','M11')]; A=np.array([[l[7].sum()/1000,len(l[7])] for l in bil]); y=np.array([l[3] for l in bil],float); k,_,_,_=np.linalg.lstsq(A,y,rcond=None); print('model dk/km, dk/durak',k.round(2),[(l[0],l[3],round(float(q@k),1)) for l,q in zip(bil,A)])
SON=[]
for ad,t,renk,dk,ar,dur,P,m in L:
    w=k[0]*m/1000+k[1] if t!='T' else m/1000/18*60; T=dk is None; w=w if T else w/w.sum()*dk; top=w.sum(); idx=[]
    for n,p in zip(dur,P):
        i=next((i for i,q in enumerate(IST) if np.hypot(q[1]-p[0],q[2]-p[1])<2 ),None)
        if i is None: IST.append([re.sub(r'(?<=\w)—|(?<=\w) - ',' – ',n).replace('Boğaziçi Üniversitesi/',''),round(p[0]),round(p[1])]); i=len(IST)-1
        idx.append(i)
    print(ad,round(m.sum()/1000,1),'km',round(top,1),'dk','TAHMİN' if T else '',round(m.sum()/1000/top*60),'km/sa'); SON.append([ad,t.lower(),renk,ar,int(T),idx,[0]+[round(float(x),1) for x in np.cumsum(w)]])
# Marmaray’ın sık çalışan orta bölümü (Ataköy–Pendik, 8 dakikada bir) ayrı hat gibi
m=next(h for h in SON if h[0]=='Marmaray'); a,z=[next(k for k,i in enumerate(m[5]) if IST[i][0]==n) for n in('Ataköy','Pendik')]; SON.append(['Marmaray','r',m[2],(5,8),0,m[5][a:z+1],[round(x-m[6][a],1) for x in m[6][a:z+1]]])
V={n:len(IST)+i for i,n in enumerate(ISK)}; IST+=[[n+' İskelesi',round(xy(p)[0]),round(xy(p)[1])] for n,p in ISK.items()]
for x,z in VAP: d=np.hypot(*(np.array(xy(ISK[x]))-np.array(xy(ISK[z]))))/1000; dk=round(d/20*60+5,1); print('vapur',x,z,round(d,1),dk); SON.append([f'{x}–{z} vapuru','v','#e8f1f2',(15,30) if (x,z)==('Kadıköy','Beşiktaş') else (20,20),1,[V[x],V[z]],[0,dk]])
json.dump(dict(ist=IST,hat=SON),open(pathlib.Path(__file__).resolve().parent.parent/'site'/'hat.json','w'),ensure_ascii=False,separators=(',',':')); print(len(IST),'durak',len(SON),'hat')
