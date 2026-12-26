# TEST 1 doğruluk: sayfanın kullandığı değerler ham Zenodo dosyalarından, ayrı kodla yeniden hesaplanır
import numpy as np,pandas as pd,json,glob,random,pickle
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
D='z/y8-istanbul-rain-speed/01_VERI/'; b=json.load(open('site/veri.json')); bl=open('out/veri.bin','rb').read(); T={'u1':'u1','i2':'<i2','u2':'<u2','f4':'<f4'}
g={k:np.frombuffer(bl,T[t],n,o) for k,(o,n,t) in b['p'].items()}; H=pd.read_csv(D+'hucreler_cok_yil.csv')
P=[]
for f in sorted(glob.glob(D+'PANEL_AYLIK/panel_2024*.npz'))+[D+'PANEL_AYLIK/panel_202201.npz',D+'PANEL_AYLIK/panel_202004.npz']:
    q=np.load(f); P.append(pd.DataFrame({k:q[k] for k in('cell','t','vavg','nveh')}))
d=pd.concat(P); d['z']=pd.Timestamp('2020-01-01')+pd.to_timedelta(d.t,unit='h'); d['h']=d.z.dt.hour; d['g']=d.z.dt.normalize(); d['v']=d.vavg.round().clip(1,254)
y=d[d.z.dt.year==2024]; base=y[y.h.isin([2,3,4])].groupby('cell').v.median()
tat=set(pd.to_datetime(['2024-01-01','2024-04-23','2024-05-01','2024-07-15','2024-08-30','2024-10-28','2024-10-29']))|set(pd.date_range('2024-04-09','2024-04-12'))|set(pd.date_range('2024-06-15','2024-06-19'))
ram=y.g.between('2024-03-11','2024-04-08'); n=~y.g.isin(tat)&~ram; w=y.z.dt.dayofweek
S={'hici':y[n&(w<5)],'cum':y[n&(w==4)],'ramazan':y[ram&(w<5)],'kar':d[d.g=='2022-01-24'],'yasak':d[d.g=='2020-04-12']}
rng=random.Random(1); top=0;kotu=0;mx=0
for k,q in S.items():
    m=q.groupby(['cell','h']).agg(v=('v','mean'),c=('nveh','sum')); gi=b['gun'].index(k)
    hh=q.groupby('h').g.nunique()
    gl=(m.v/base.reindex(m.index.get_level_values(0)).values)
    ii=((H.lon-29)*111320*np.cos(np.radians(41.02))-b['x0'])//b['dx']; jj=((H.lat-41.02)*111070-b['y0'])//b['dy']; ic=set(H.index[ii.between(0,b['NX']-1)&jj.between(0,b['NY']-1)&(H.ay_sayisi>=12)]); gs=pd.Series(gl,m.index); gs=gs[gs.index.get_level_values(0).isin(ic)].groupby(level=1).mean()
    for (c,h) in rng.sample([i for i in m.index if i[0] in base.index],120):
        la,lo=H.lat[c],H.lon[c]; i=int((((lo-29)*111320*np.cos(np.radians(41.02)))-b['x0'])//b['dx']); j=int(((la-41.02)*111070-b['y0'])//b['dy'])
        if not(0<=i<b['NX'] and 0<=j<b['NY']) or H.ay_sayisi[c]<12: continue
        s=g['hiz'][(gi*24+h)*b['NX']*b['NY']+j*b['NX']+i]/200; N=m.c[(c,h)]; r=(m.v[(c,h)]/base[c]*N+gs[h]*25)/(N+25); r=min(1.25,max(.12,r)); f=abs(s-r); mx=max(mx,f); top+=1; kotu+=f>.006
print('hücre değeri: denenen',top,'tutmayan',kotu,'en büyük fark',round(mx,4))
# erişim: scipy ile
E=len(g['yn']); hz=g['hiz']; u=1.25; yp=g['yp'].reshape(-1,3).astype(float); bas=np.r_[0,np.cumsum(g['yn'].astype(int))]; W={}
for h in(4,18):
    a=yp[:-1,:2]*u; z=yp[1:,:2]*u; mi=(a+z)/2; i=np.clip(((mi[:,0]-b['x0'])//b['dx']).astype(int),0,b['NX']-1); j=np.clip(((mi[:,1]-b['y0'])//b['dy']).astype(int),0,b['NY']-1); L=np.hypot(*(z-a).T); e=np.repeat(np.arange(E),g['yn'])[:-1]; ok=np.ones(len(L),bool); ok[bas[1:-1]-1]=False
    t=np.bincount(e[ok],(L/(hz[h*b['NX']*b['NY']+j*b['NX']+i]/200))[ok],E)/g['yv']*.06; W[h]=t
yd=g['yd'].reshape(-1,2).astype(int); F=(g['yt']&16)>0; B=(g['yt']&32)>0; dn=g['dn'].reshape(-1,2)*1.25; o=np.array([(28.985-29)*111320*np.cos(np.radians(41.02)),(41.037-41.02)*111070]); s0=np.hypot(*(dn-o).T).argmin(); k0=np.array([(29.0235-29)*111320*np.cos(np.radians(41.02)),(40.9925-41.02)*111070]); k1=np.hypot(*(dn-k0).T).argmin()
for h in(4,18):
    r=np.r_[yd[F,0],yd[B,1]];c=np.r_[yd[F,1],yd[B,0]];w=np.r_[W[h][F],W[h][B]]; df=pd.DataFrame({'r':r,'c':c,'w':w}).groupby(['r','c']).w.min().reset_index(); T=dijkstra(csr_matrix((df.w,(df.r,df.c)),(len(dn),)*2),indices=s0)
    p=np.where(F,np.clip((30-T[yd[:,0]])/W[h],0,1),0)+np.where(B,np.clip((30-T[yd[:,1]])/W[h],0,1),0); print(h,'saat: 30 dk km',round((g['yl']*np.minimum(p,1)).sum()/1000,1),'Taksim-Kadıköy',round(T[k1],2),'dk')
