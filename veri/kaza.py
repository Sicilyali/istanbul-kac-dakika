# Kaza duyuruları -> site/kaza.json. Kaynak: İBB trafik duyuruları (İBB Açık Veri), trafik-nabzi deposunun derlemesi:
# 2024 Ocak – 2026 Ekim, ~150 m’lik karelerden en az 8 duyurulu olanlar + Ekim 2026’nın bütün olayları. Sayılar duyurudur; araç sayısına bölünmemiştir.
import pandas as pd, numpy as np, json, pathlib
from ag_sabit import *
R=pathlib.Path(__file__).resolve().parent.parent/'site'; bb=json.load(open(R/'bilgi.json'))['bb']
k=pd.read_parquet('../dis/hf/kaza_kara_noktalari.parquet'); x=((k.lon-O[0])*M[0]).values; y=((k.lat-O[1])*M[1]).values; n=k.kaza_sayisi.values; ic=(x>bb[0])&(x<bb[2])&(y>bb[1])&(y<bb[3])
yol=k.yer.str.extract(r'(D100|TEM|O-3|Basın Ekspres)')[0].fillna('öteki'); print(len(k),n.sum(),'harita içi',ic.sum(),k.kaza_sayisi.groupby(yol).sum().to_dict())
sol=ic.copy(); yer=[]
for _ in range(10): # en yoğun 1 km’lik daireler, üst üste binmeden
    t=np.array([n[sol&(np.hypot(x-x[i],y-y[i])<1000)].sum() if sol[i] else 0 for i in range(len(k))]); i=t.argmax(); m=sol&(np.hypot(x-x[i],y-y[i])<1000); w=n[m]
    yer.append([round(float((x[m]*w).sum()/w.sum())/1000,2),round(float((y[m]*w).sum()/w.sum())/1000,2),int(t[i])]); print(yer[-1],k.yer[m].value_counts().head(4).to_dict()); sol&=np.hypot(x-x[i],y-y[i])>=2000
o=pd.read_parquet('../dis/hf/olaylar_son30gun.parquet'); q=o[o.tur=='kaza']; s=pd.to_datetime(q.zaman).dt.hour.value_counts().reindex(range(24),fill_value=0).tolist()
AD=json.load(open(pathlib.Path(__file__).parent/'kaza_ad.json')) if (pathlib.Path(__file__).parent/'kaza_ad.json').exists() else []
json.dump(dict(nokta=[[round(a/1000,3),round(b/1000,3),int(c)] for a,b,c in zip(x[ic],y[ic],n[ic])],yer=[[a,*v] for a,v in zip(AD,yer)],top=int(n.sum()),d100=round(float(n[yol=='D100'].sum()/n.sum()),3),ekim=dict(kaza=len(q),ariza=int((o.tur=='araç arızası').sum()),orta=int(q.sure_dk.median()),saat=s)),open(R/'kaza.json','w'),ensure_ascii=False,separators=(',',':')); print((R/'kaza.json').stat().st_size/1e3,'KB')
