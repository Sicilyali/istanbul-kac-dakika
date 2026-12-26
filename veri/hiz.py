import numpy as np,pandas as pd,pickle,json
from scipy.optimize import nnls
from scipy.ndimage import distance_transform_edt
from ag_sabit import *
H=pd.read_csv('z/y8-istanbul-rain-speed/01_VERI/hucreler_cok_yil.csv'); DX,DY=360/2**15,180/2**15
E,XY,Ln=pickle.load(open('ag.pkl','rb'))
i0=int(np.floor((BB[0]+180)/DX)); j0=int(np.floor((BB[1]+90)/DY)); NX=int(np.ceil((BB[2]+180)/DX))-i0; NY=int(np.ceil((BB[3]+90)/DY))-j0
ci=np.floor((H.lon+180)/DX).astype(int)-i0; cj=np.floor((H.lat+90)/DY).astype(int)-j0
ok=(H.ay_sayisi>=12)&ci.between(0,NX-1)&cj.between(0,NY-1); ix=np.nonzero(ok.values)[0]; ci,cj=ci.values[ix],cj.values[ix]
V=np.load('V.npy',mmap_mode='r'); C=np.load('C.npy',mmap_mode='r'); v=np.asarray(V[:,ix]).astype('f4'); v[v==0]=np.nan; c=np.asarray(C[:,ix]).astype('f4')
t=pd.date_range('2020-01-01',periods=len(v),freq='h'); D=t.normalize(); hr=t.hour.values
gece=(t.year==2024)&(hr>=2)&(hr<5); base=np.nanmedian(v[gece],0); hepsi=np.nanmedian(v[(hr>=2)&(hr<5)],0); base=np.where(np.isfinite(base),base,hepsi); 
base=np.where(np.isfinite(base),base,np.nanmedian(base))
TAT=pd.to_datetime(['2024-01-01','2024-04-23','2024-05-01','2024-07-15','2024-08-30','2024-10-28','2024-10-29']+[str(x.date()) for a,b in(('2024-04-09','2024-04-12'),('2024-06-15','2024-06-19')) for x in pd.date_range(a,b)])
ram=(D>='2024-03-11')&(D<='2024-04-08'); y24=(t.year==2024)&~D.isin(TAT)
wd=t.dayofweek.values
S={'hici':y24&(wd<5)&~ram,'hsonu':y24&(wd>=5)&~ram,'ramazan':ram&(wd<5),'kar':D=='2022-01-24','yasak':D=='2020-04-12','mart8':D=='2024-03-08'}
for k,w in enumerate(['pzt','sal','car','per','cum','cmt','paz']): S[w]=y24&(wd==k)&~ram
for k,m in S.items(): print(k,'saat',m.sum(),'gün',len(set(D[m])))
def izgara(a,fill):
    G=np.full((NY,NX),np.nan); G[cj,ci]=a; m=np.isnan(G); G2=np.where(m,fill,G)
    if m.any() and (~m).any():
        d,(jj,ii)=distance_transform_edt(m,return_indices=True); G2=np.where(m,np.where(d<3,G[jj,ii],fill),G)
    return G2
ag=np.nansum(c,0); out={}; ozet={}
for k,m in S.items():
    R=[];Cn=[];oz=[]
    for h in range(24):
        q=m&(hr==h); x=v[q]; w=c[q]
        if not len(x): raise SystemExit((k,h,'yok'))
        r=np.nanmean(x,0)/base if len(x)>1 else x[0]/base
        cn=np.nansum(w,0)/len(x); glob=np.nanmean(r); 
        guv=np.nansum(np.where(np.isfinite(x),w,0),0); r=np.where(np.isfinite(r),(r*guv+glob*25)/(guv+25),np.nan) # az araçlı hücreyi şehre yaklaştır
        R.append(izgara(np.clip(r,.12,1.25),glob)); G=np.zeros((NY,NX)); G[cj,ci]=cn; Cn.append(G); oz.append([round(float(np.nanmean(r)),4),int(cn.sum())])
    out[k]=(np.round(np.stack(R)*200).astype('u1'),np.stack(Cn)); ozet[k]=oz; print(k,[o[0] for o in oz])
# yavaş gün: o gün türünden, her saat için şehri en yavaş %5–15 dilimindeki gerçek günlerin ortalaması
# AYAR: rotaların gerçek günlerdeki geç kalma payına göre bulundu (test/yavas-gun.py); tek yolun oynaklığı şehir ortalamasından büyüktür
AYAR=dict(hici=.95,cum=.95,hsonu=.95,ramazan=.95); Yv=[]
for k in AYAR:
    R=[]
    for h in range(24):
        q=S[k]&(hr==h); x=v[q]; w=c[q]; o=np.nanmean(x/base,1); a,z=np.nanpercentile(o,[5,15]) if len(o)>60 else np.nanpercentile(o,[0,20]); q=(o>=a)&(o<=z); r=np.nanmean(x[q],0)/base; glob=np.nanmean(r); guv=np.nansum(np.where(np.isfinite(x[q]),w[q],0),0)
        r=np.where(np.isfinite(r),(r*guv+glob*25)/(guv+25),np.nan); R.append(izgara(np.clip(r*AYAR[k],.12,1.25),glob*AYAR[k]))
    Yv.append(np.stack(R))
yavas=np.round(np.stack(Yv)*200).astype('u1')
# serbest akış: hücre gece hızı ~ sınıf payları
NB=izgara(base,np.nanmedian(base)); A=np.zeros((NY*NX,5)); 
P=[];
for e in E:
    p=e[2]; q=(p[:-1]+p[1:])/2; l=np.hypot(*np.diff(p,axis=0).T); lon=q[:,0]/M[0]+O[0]; lat=q[:,1]/M[1]+O[1]; I=np.clip(np.floor((lon+180)/DX).astype(int)-i0,0,NX-1); J=np.clip(np.floor((lat+90)/DY).astype(int)-j0,0,NY-1); P.append((I,J,l)); np.add.at(A[:,e[3]],J*NX+I,l)
W=np.array([14,9,3.5,1.6,.7]) # araç yoğunluğu ağırlığı (yaklaşık), ana yola daha çok ölçüm düşer
B=A*W; pay=B/np.maximum(B.sum(1,keepdims=True),1e-9); cell=cj*NX+ci; use=(A[cell].sum(1)>500)
ff,res=nnls(pay[cell][use],base[use]); pr=pay[cell][use]@ff; print('serbest akış',dict(zip(K,ff.round(1))),'R2',1-((base[use]-pr)**2).sum()/((base[use]-base[use].mean())**2).sum(),'MAE',np.abs(base[use]-pr).mean())
ff=np.maximum(ff,[80,68,45,36,28]); mix=(pay@ff).reshape(NY,NX); adj=np.where(A.sum(1).reshape(NY,NX)>0,NB/np.maximum(mix,1),1); adj=np.clip(adj,.7,1.35)
vn=np.array([ (l.sum()/np.sum(l/(ff[e[3]]*adj[J,I]))) for e,(I,J,l) in zip(E,P)])
vn*=np.where([e[9] for e in E],.7,1); print('gece hızı', pd.Series(vn).groupby([K[e[3]] for e in E]).describe().round(0).to_string())
pickle.dump(dict(yavas=yavas,out=out,ozet=ozet,vn=vn,NX=NX,NY=NY,i0=i0,j0=j0,DX=DX,DY=DY,base=NB,ci=ci,cj=cj),open('hiz.pkl','wb'))
