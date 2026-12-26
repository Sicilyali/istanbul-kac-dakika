# Kamu hastaneleri (genel, acili olması beklenen): Overture/OpenStreetMap -> out/hastane.json. Çalışma klasöründen çalıştırılır.
import pandas as pd,shapely,json,re
from ag_sabit import *; O0=O
nm=lambda n:(n or {}).get('primary') if isinstance(n,dict) else None; O=[]
KAMU=re.compile(r'devlet hast|eğitim ve araştırma|(?<!ata)(?<!bahçe)şehir hastanesi|cerrahpaşa tıp fakültesi|acil durum hast',re.I)
DEGIL=re.compile(r'göğüs|kadın|ruh|fizik|ek hizmet|ek bina|polikl|toplum|kalp|gebze|çatalca|meslek|yerleşke|acil servis|helipad',re.I)
def ekle(a,c,g):
    b=(a or '').replace('İ','i').replace('I','ı').lower()
    if KAMU.search(b) and not DEGIL.search(b) and 28.55<c.x<BB[2] and BB[1]<c.y<BB[3]: O.append([a,round((c.x-O0[0])*M[0]),round((c.y-O0[1])*M[1]),g])
for f in('alan','bina'):
    d=pd.read_parquet('ov/%s.parquet'%f); d=d[d['class'].astype(str)=='hospital']
    for _,r in d.iterrows(): g=shapely.from_wkb(r.geometry); ekle(nm(r.names),g.centroid,0)
# haritada binası adsız olan iki hastane, adını taşıyan otobüs durağından; Çapa (İstanbul Tıp Fakültesi) kampüsünün ortası
d=pd.read_parquet('ov/altyapi.parquet'); d=d[d['class'].astype(str)=='bus_stop']
for _,r in d.iterrows():
    a=nm(r.names) or ''
    if re.match('(Arnavutköy|Çekmeköy) Devlet Hastanesi$',a): ekle(a,shapely.from_wkb(r.geometry).centroid,1)
class P: x,y=28.933,41.0165
O.append(['İstanbul Tıp Fakültesi (Çapa)',round((P.x-O0[0])*M[0]),round((P.y-O0[1])*M[1]),1])
S=[]; ks=lambda a:re.sub(r'[^a-zçğıöşü]','',a.replace('İ','i').replace('I','ı').lower())[:9]
for q in O: # aynı hastanenin ikinci kaydı
    if q[0].startswith('Şişli'): continue # Şişli Etfal’in boşaltılan binası ve Gümüşsuyu’ndaki eski askerî hastane; yerine Seyrantepe ve Sarıyer listede
    if all((q[1]-k[1])**2+(q[2]-k[2])**2>(600 if ks(q[0])==ks(k[0]) else 150)**2 for k in S): S.append(q)
json.dump([q[:3] for q in S],open('out/hastane.json','w'),ensure_ascii=False); print(len(S)); print('\n'.join(q[0]+(' (durak)' if q[3] else '') for q in S))
