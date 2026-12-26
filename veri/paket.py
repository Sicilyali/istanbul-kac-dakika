import pandas as pd,shapely,pickle,numpy as np,json
from shapely import STRtree
from ag_sabit import *
E,XY,Ln=pickle.load(open('ag.pkl','rb')); Hz=pickle.load(open('hiz.pkl','rb')); sd=np.load('sd.npy')
def su(p): 
    x=(p[:,0]/M[0]+O[0]-BB[0])/(BB[2]-BB[0])*(sd.shape[1]-1); y=(BB[3]-(p[:,1]/M[1]+O[1]))/(BB[3]-BB[1])*(sd.shape[0]-1); return sd[np.clip(y.round().astype(int),0,sd.shape[0]-1),np.clip(x.round().astype(int),0,sd.shape[1]-1)]
blob=b''; idx={}
def ekle(ad,a):
    global blob
    a=np.ascontiguousarray(a); blob+=b'\0'*(-len(blob)%4); idx[ad]=[len(blob),int(a.size),a.dtype.str[1:]]; blob+=a.tobytes()
kp0=pickle.load(open('kopru.pkl','rb')); bulk=lambda L:{next(i for i,e in enumerate(E) if np.hypot(*(e[2][0]-a))<3 and np.hypot(*(e[2][-1]-b))<3) for a,b in L}
KOP=bulk(kp0['kop']); AV=bulk(kp0['av']); print(KOP,AV); pts=[];n=[];ek=[]; top=0
for i,e in enumerate(E):
    ls=shapely.LineString(e[2]); s=ls.simplify(5); s=shapely.segmentize(s,60 if i in KOP or i in AV else 220); p=np.asarray(s.coords); h=np.zeros(len(p))
    if i in KOP:
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; w=su(p)>0; a,b=d[w][0]-60,d[w][-1]+60; h=66*np.clip(1-np.maximum(np.maximum(a-d,d-b),0)/420,0,1)**.7
        if d[w][-1]-d[w][0]>1500: print('dikkat',i,d[w][0],d[w][-1])
    tun=e[7] and not e[6] or e[8]=='Avrasya Tüneli'
    n.append(len(p)); pts.append(np.column_stack([p/1.25,h])); ek.append((e[3]|(tun<<3)|(e[4]<<4)|(e[5]<<5)))
P=np.vstack(pts); print('nokta',len(P),max(n))
ekle('yn',np.array(n,'<u2')); ekle('yp',P.round().astype('<i2')); ekle('yd',np.array([[e[0],e[1]] for e in E],'<u2')); ekle('yt',np.array(ek,'u1')); ekle('yl',np.array(Ln,'<f4')); ekle('yv',np.round(Hz['vn']).astype('u1'))
ekle('dn',(XY/1.25).round().astype('<i2'))
G=['hici','hsonu','ramazan','kar','yasak','mart8','pzt','sal','car','per','cum','cmt','paz']
ekle('hiz',np.stack([Hz['out'][k][0] for k in G])); C=np.stack([Hz['out'][k][1] for k in G]); cm=np.sqrt(C); mx=np.percentile(cm[0][cm[0]>0],99.5); ekle('arac',np.clip(cm/mx*255,0,255).round().astype('u1'))
ekle('hy',Hz['yavas'])
# bina
b=pd.read_parquet('ov/bina.parquet',columns=['height','num_floors','geometry']); g=shapely.transform(shapely.from_wkb(b.geometry.values),lambda c:(c-O)*M); ar=shapely.area(g); c=shapely.centroid(g); cx,cy=shapely.get_x(c),shapely.get_y(c)
kn=b.height.fillna(b.num_floors*3.2).to_numpy(float); rng=np.random.default_rng(4); gu=np.clip(5+ar**.42*.95*rng.lognormal(0,.22,len(ar)),6,38); h=np.where(np.isfinite(kn)&(kn>2),kn,gu)
ok=(ar>70)&(ar<90000)&(np.abs(cx)<16200)&(np.abs(cy)<16200); print('bilinen yükseklik',np.isfinite(kn).mean())
u=np.exp(-((np.hypot(cx-600,cy-1500)/9000)**2)); rk=np.where(ok,np.sqrt(ar)*np.sqrt(h)*(.25+u),0); best=np.argsort(-rk)[:150000]
import mapbox_earcut as me
N=[];HH=[];Q=[];BI=[]
for p,hh in zip(shapely.simplify(g[best],2.2),h[best]):
    for q in getattr(p,'geoms',[p]):
        if q.geom_type!='Polygon' or q.is_empty: continue
        r=np.asarray(shapely.orient_polygons(q).exterior.coords)[:-1]
        if 3<=len(r)<200: N.append(len(r));HH.append(min(hh,250));Q.append(r); f=me.triangulate_float64(r,np.array([len(r)],'u4')); f=f if len(f)==3*(len(r)-2) else np.array([[0,k,k+1] for k in range(1,len(r)-1)]).ravel(); BI.append(f)
Q=np.vstack(Q); print('bina',len(N),'köşe',len(Q)); ekle('bn',np.array(N,'u1')); ekle('bi',np.concatenate(BI).astype('u1')); ekle('bh',np.array(HH).round().astype('u1')); ekle('bp',(Q*2).round().clip(-32767,32767).astype('<i2'))
# kıyı çizgisi (en yakın düğümle birlikte bükülür)
from skimage.measure import find_contours
from scipy.spatial import cKDTree
T=cKDTree(XY); kn=[];kp=[];kd=[]
for q in find_contours(sd[::2,::2],0):
    x=((q[:,1]/(sd[::2,::2].shape[1]-1)*(BB[2]-BB[0])+BB[0])-O[0])*M[0]; y=((BB[3]-q[:,0]/(sd[::2,::2].shape[0]-1)*(BB[3]-BB[1]))-O[1])*M[1]
    l=shapely.LineString(np.column_stack([x,y]))
    if l.length<4000: continue
    r=np.asarray(shapely.segmentize(l.simplify(35),250).coords); u=T.query(r)[0]; ken=(np.abs(r[:,0]-(BB[0]-O[0])*M[0])<150)|(np.abs(r[:,0]-(BB[2]-O[0])*M[0])<150)|(np.abs(r[:,1]-(BB[1]-O[1])*M[1])<150)|(np.abs(r[:,1]-(BB[3]-O[1])*M[1])<150)
    iyi=(u<1500)&~ken; bas=0
    for q2 in np.split(np.arange(len(r)),np.nonzero(np.diff(iyi.astype(int)))[0]+1):
        if not iyi[q2[0]] or len(q2)<12: continue
        c=r[q2]; kn.append(len(c)); kp.append(c); w,k=T.query(c,k=4); w=1/(w+60)**2; kd.append(np.column_stack([k,np.round(w/w.sum(1,keepdims=True)*60000)]).ravel())
ekle('kn',np.array(kn,'<u2')); ekle('kp',(np.vstack(kp)/1.25).round().astype('<i2')); ekle('kd',np.concatenate(kd).astype('<u2')); print('kıyı',sum(kn))
open('out/veri.bin','wb').write(blob)
m=pd.read_parquet('ov/mahalle.parquet',columns=['subtype','names','geometry','hierarchies']); g=shapely.from_wkb(m.geometry.values); lo,la=shapely.get_x(g),shapely.get_y(g); yer=[]
for (_,r),x,y in zip(m.iterrows(),lo,la):
    if not(BB[0]+.01<x<BB[2]-.01 and BB[1]+.01<y<BB[3]-.01): continue
    ad=r['names']['primary']; hi=[q['name'] for q in r.hierarchies[0] if q['subtype']=='county']; il=hi[0] if hi else ''
    if r.subtype=='county': yer.append([ad,'',x,y,1])
    elif r.subtype in('macrohood','neighborhood'): yer.append([ad.replace(' Mahallesi',''),il,x,y,0])
gor=set(); Y=[]
for a in sorted(yer,key=lambda a:-a[4]):
    k=(a[0],a[1]); 
    if k in gor: continue
    gor.add(k); Y.append([a[0],a[1],round((a[2]-O[0])*M[0]),round((a[3]-O[1])*M[1]),a[4]])
print('yer',len(Y),Y[:3],Y[-3:])
json.dump(dict(p=idx,NX=Hz['NX'],NY=Hz['NY'],gun=G,x0=((Hz['i0']*Hz['DX']-180)-O[0])*M[0],y0=((Hz['j0']*Hz['DY']-90)-O[1])*M[1],dx=Hz['DX']*M[0],dy=Hz['DY']*M[1],bb=[(BB[0]-O[0])*M[0],(BB[1]-O[1])*M[1],(BB[2]-O[0])*M[0],(BB[3]-O[1])*M[1]],amax=float(mx),ozet=Hz['ozet'],yer=Y),open('out/veri.json','w'),ensure_ascii=False,separators=(',',':')); print(len(blob)/1e6)
