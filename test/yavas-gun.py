# Her rota için 2024'ün bütün hafta içi günlerinde süre: gerçek %90'lık gün ile sayfadaki "yavaş gün" (çalışma klasöründen: V.npy, hiz.pkl)
import numpy as np,pandas as pd,json,sys,pickle
o=json.load(open(sys.argv[1])); H=pickle.load(open('hiz.pkl','rb')); V=np.load('V.npy',mmap_mode='r'); K=pd.read_csv('z/y8-istanbul-rain-speed/01_VERI/hucreler_cok_yil.csv'); NX=H['NX']
ix=np.nonzero(((K.ay_sayisi>=12)&(np.floor((K.lon+180)/H['DX']).astype(int)-H['i0']).between(0,NX-1)&(np.floor((K.lat+90)/H['DY']).astype(int)-H['j0']).between(0,H['NY']-1)).values)[0]; kare={int(j*NX+i):n for n,(i,j) in enumerate(zip(H['ci'],H['cj']))}
t=pd.date_range('2020-01-01',periods=len(V),freq='h'); g=t.normalize(); tat=pd.to_datetime(['2024-01-01','2024-04-23','2024-05-01','2024-07-15','2024-08-30','2024-10-28','2024-10-29'])
m=(t.year==2024)&(t.dayofweek<5)&~g.isin(tat)&~((g>='2024-03-11')&(g<='2024-04-12'))&~((g>='2024-06-15')&(g<='2024-06-19')); base=H['base'].ravel(); R=[]
D={}
for s in(7,8,12,15,18,21): v=np.asarray(V[m&(t.hour==s)][:,ix]).astype(float); v[v==0]=np.nan; D[s]=v[np.isfinite(v).mean(1)>.3]
for r in o:
    v=D[r['s']]; T=np.zeros(len(v)); top=0;var=0
    for c,w in r['h'].items():
        c=int(c); top+=w
        if c in kare: x=v[:,kare[c]]/base[c]; x=np.where(np.isfinite(x),x,np.nanmean(x) if np.isfinite(x).any() else .8); T+=w/np.clip(x,.12,1.25); var+=w
        else: T+=w/.8
    R.append((r['ad'],r['s'],r['ort'],np.median(T),np.percentile(T,90),r['yavas'],(T>r['yavas']).mean(),(T>r['ort']).mean()))
R=pd.DataFrame(R,columns=['rota','saat','sayfa_ort','gercek_ortanca','gercek_p90','sayfa_yavas','gec_yavas','gec_ort']); print(R.iloc[::13].round(1).to_string()); print(R.groupby('saat')[['gec_yavas','gec_ort']].mean().round(3)); print('geç kalınan gün payı: yavaş güne göre',R.gec_yavas.mean().round(3),'ortalamaya göre',R.gec_ort.mean().round(3))
