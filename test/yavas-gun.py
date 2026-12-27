# Önerilen saatte çıkan, gerçek günlerin kaçında geç kalırdı? Yolculuk saat ilerledikçe değişen o günün hızıyla yürütülür.
# Çalışma klasöründen (V.npy, hiz.pkl, z/): python yavas-gun.py öneriler.json [yıl]
from scipy.ndimage import distance_transform_edt
import numpy as np,pandas as pd,json,sys,pickle
o=json.load(open(sys.argv[1])); yil=int(sys.argv[2]) if len(sys.argv)>2 else 2024; H=pickle.load(open('hiz.pkl','rb')); V=np.load('V.npy',mmap_mode='r'); K=pd.read_csv('z/y8-istanbul-rain-speed/01_VERI/hucreler_cok_yil.csv'); NX,NY=H['NX'],H['NY']
ix=np.nonzero(((K.ay_sayisi>=12)&(np.floor((K.lon+180)/H['DX']).astype(int)-H['i0']).between(0,NX-1)&(np.floor((K.lat+90)/H['DY']).astype(int)-H['j0']).between(0,NY-1)).values)[0]; kc=np.asarray(H['cj'])*NX+np.asarray(H['ci'])
t=pd.date_range('2020-01-01',periods=len(V),freq='h'); gn=pd.date_range(t[0],periods=len(V)//24); aral={2024:[('2024-01-01','2024-01-01'),('2024-04-09','2024-04-12'),('2024-04-23','2024-04-23'),('2024-05-01','2024-05-01'),('2024-06-15','2024-06-19'),('2024-07-15','2024-07-15'),('2024-08-30','2024-08-30'),('2024-10-28','2024-10-29')],2023:[('2023-01-01','2023-01-01'),('2023-04-20','2023-04-23'),('2023-05-01','2023-05-01'),('2023-05-19','2023-05-19'),('2023-06-27','2023-07-01'),('2023-07-15','2023-07-15'),('2023-08-30','2023-08-30'),('2023-10-28','2023-10-29')]}[yil]; ra={2024:('2024-03-11','2024-04-08'),2023:('2023-03-23','2023-04-19')}[yil]
ta=np.zeros(len(gn),bool)
for a,b in aral: ta|=(gn>=a)&(gn<=b)
ram=(gn>=ra[0])&(gn<=ra[1]); w=gn.dayofweek; Y=(gn.year==yil)&~ta; M=dict(hici=Y&~ram&(w<5),cum=Y&~ram&(w==4),hsonu=Y&~ram&(w>=5),ramazan=Y&ram&(w<5)); base=H['base'].ravel(); D={}
for k,m in M.items():
    v=np.stack([np.asarray(V[i*24:i*24+24][:,ix]) for i in np.nonzero(m)[0]]).astype('f4'); v[v==0]=np.nan; v=v[np.isfinite(v).mean((1,2))>.4]; r=v/base[kc]; r=np.where(np.isfinite(r),r,np.nanmean(r,0)); r=np.where(np.isfinite(r),r,np.nanmean(r)); m=np.ones((NY,NX),bool); m.ravel()[kc]=False; uz,(jj,ii)=distance_transform_edt(m,return_indices=True); yer=np.full(NX*NY,-1); yer[kc]=np.arange(len(kc)); en=yer[(jj*NX+ii).ravel()]; G=np.where((uz.ravel()<3)[None,None],r[:,:,en],r.mean(2)[:,:,None]).astype('f4') # ölçümsüz kare: sayfadaki gibi komşusu ya da şehir
    D[k]=np.clip(G,.12,1.25)
R=[]; HEP=[]
for r in o:
    G=D[r['g']]; n=np.arange(len(G)); L=[]
    for bas in(r['c'],r['ort']):
        s=np.full(len(G),bas+r['uc'][0]/60)
        for c,dk in r['l']: x=(s-.5)%24; i=np.floor(x).astype(int)%24; f=x-np.floor(x); s=s+dk/60/(G[n,i,c]*(1-f)+G[n,(i+1)%24,c]*f)
        s=np.maximum(s+r['uc'][1]/60,bas+5/60); L.append((s>r['v']+.5/60).mean()) # ara sokak payları ve en az 5 dakika
    L+=[np.median(np.abs(s-r['v'])*60),np.percentile(np.abs(s-r['v'])*60,90)] # ortalama güne göre çıkanın gerçek günde şaşması
    if r['g']=='hici': HEP.append(np.abs(s-r['v'])*60)
    R.append((r['g'],r['yeni'],r['ad'],r['v'],(r['v']-r['c'])*60,(r['ort']-r['c'])*60,*L))
R=pd.DataFrame(R,columns=['gun','yeni_yol','yol','varis','sure','pay','gec','gec_ort','sapma','sapma90']); print(yil,{k:len(x) for k,x in D.items()}); print((R.pivot_table(index='gun',columns='varis',values='gec')*100).round(0).astype(int).to_string()); print((R.groupby(['gun','yeni_yol'])[['gec','gec_ort']].mean()*100).round(1).assign(pay=R.groupby(['gun','yeni_yol']).pay.mean().round(1)).to_string())
e=R[R.gun=='hici'].sort_values('gec')[::-1]; print('hafta içi: önerilerin',(100*(e.gec>.1).mean()).round(1),'% kadarı on günde birden sık geç kalıyor; en kötüleri'); print(e.head(4)[['yol','varis','sure','gec']].round(2).to_string(index=False))
u=np.concatenate(HEP); print('gerçek hafta içi günü ortalama günden kaç dakika sapıyor (bütün yol, saat ve günler): ortanca',np.median(u).round(1),'| %90',np.percentile(u,90).round(1),'| en oynak yolun %90’ı',e.sapma90.max().round(1),e.yol[e.sapma90.idxmax()],'| 6 dk altı %',(100*(u<6).mean()).round(1))
print('yol',e.yol.nunique(),'öneri',len(e),'geç %',(100*e.gec.mean()).round(1),'en kötü yol ve saat %',(100*e.gec.max()).round(1))
