# Beş yılda ne değişti: Ocak–Şubat, hafta içi 07–10 ve 16–20; hız kendi yılının gecesine (01–06) oranlanır -> out/yil.json [[değişim %, belirgin mi], ...] semt.json sırasında
# Ham hız karşılaştırılmaz: veri gönderen araçlar yıldan yıla değişmiş (Sultanbeyli’de araç +%60, gece hızı −%13).
import numpy as np,pandas as pd,pickle,json,pathlib
R=pathlib.Path(__file__).resolve().parent.parent/'site'; H=pickle.load(open('hiz.pkl','rb')); K=pd.read_csv('z/y8-istanbul-rain-speed/01_VERI/hucreler_cok_yil.csv')
i=np.floor((K.lon+180)/H['DX']).astype(int)-H['i0']; j=np.floor((K.lat+90)/H['DY']).astype(int)-H['j0']; ix=np.nonzero(((K.ay_sayisi>=12)&i.between(0,H['NX']-1)&j.between(0,H['NY']-1)).values)[0]
V=np.load('V.npy',mmap_mode='r'); t=pd.date_range('2020-01-01',periods=len(V),freq='h'); D=t.normalize(); xy=np.c_[(K.lon.values[ix]-29)*111320*np.cos(np.radians(41.02)),(K.lat.values[ix]-41.02)*111070]
S=json.load(open(R/'semt.json')); SX=np.array([[s[2],s[3]] for s in S],float); dd=np.hypot(SX[:,None,0]-xy[None,:,0],SX[:,None,1]-xy[None,:,1]); YG=[7,8,9,16,17,18,19]; GC=[1,2,3,4,5]
def gun(y):
    m=(t.year==y)&(t.month<=2)&(t.dayofweek<5)&(D!=f'{y}-01-01')
    if y==2023: m&=~((D>='2023-02-06')&(D<='2023-02-19')) # deprem
    if y==2022: m&=~((D>='2022-01-24')&(D<='2022-01-28')) # kar
    v=np.asarray(V[np.nonzero(m)[0]][:,ix]).astype('f4'); v[v==0]=np.nan; v=v.reshape(-1,24,len(ix)); v=v[np.isfinite(v).mean((1,2))>.5]; return np.nanmean(v[:,YG],1),np.nanmean(v[:,GC],1)
def ham(y,k,q=None): p=G[y][k]; return np.log(np.nanmean(p if q is None else p[q],0))
G={y:gun(y) for y in(2020,2022,2023,2024)}; print({y:len(G[y][0]) for y in G})
ok=np.all([np.isfinite(G[y][0]).mean(0)>.5 for y in(2020,2024)]+[np.isfinite(G[y][1]).mean(0)>.3 for y in(2020,2024)],0); w=np.exp(-(dd/1500)**2)*(dd<3000)*ok
def oran(y,q=None): p,g=G[y]; q=slice(None) if q is None else q; return np.log(np.nanmean(p[q],0)/np.nanmean(g[q],0))
def fark(a,b): r=b-a; f=np.isfinite(r); return (np.exp((w*f)@np.nan_to_num(r)/np.maximum((w*f).sum(1),1e-9))-1)*100
A=oran(2020); d={y:fark(A,oran(y)) for y in(2022,2023,2024)}; r=np.random.default_rng(1); c=lambda y:r.integers(0,len(G[y][0]),len(G[y][0]))
bo=[(c(2020),c(2024)) for _ in range(80)]; se=np.stack([fark(oran(2020,p),oran(2024,q)) for p,q in bo]).std(0); hy=fark(ham(2020,0),ham(2024,0)); hg=fark(ham(2020,1),ham(2024,1)); hs=np.stack([fark(ham(2020,0,p),ham(2024,0,q)) for p,q in bo]).std(0); az=w.sum(1)<1.5; bel=(abs(d[2024])>2*se)&(abs(d[2024])>=3)&(np.sign(d[2023])==np.sign(d[2024]))&(np.sign(d[2022])==np.sign(d[2024]))&(np.sign(hy)==np.sign(d[2024]))&(abs(hy)>2*hs)&~az
print('se',se[~az].mean().round(2),'sıkışan',(bel&(d[2024]<0)).sum(),'rahatlayan',(bel&(d[2024]>0)).sum(),'belirsiz',(~bel&~az).sum(),'veri az',az.sum(),'şehir ort',d[2024][~az].mean().round(1),'2022-24 aynı yön',np.mean(np.sign(d[2022][bel])==np.sign(d[2024][bel])).round(2))
m=np.hypot(SX[:,0]-(-2000),SX[:,1]-1500)/1000; print('merkeze uzaklıkla',np.corrcoef(m[~az],d[2024][~az])[0,1].round(2)); 
for a,b in((0,5),(5,10),(10,15),(15,20),(20,40)): q=~az&(m>=a)&(m<b); print(a,b,'km',q.sum(),d[2024][q].mean().round(1),'ham yoğun',hy[q].mean().round(1),'ham gece',hg[q].mean().round(1),'sıkışan/rahatlayan',(bel&q&(d[2024]<0)).sum(),(bel&q&(d[2024]>0)).sum())
o=[k for k in np.argsort(d[2024]) if bel[k]]; print([(S[k][0],S[k][1],round(float(d[2024][k]),1)) for k in o[:6]+o[-6:]])
json.dump([[round(float(v),1) if not z else None,int(b)] for v,b,z in zip(d[2024],bel,az)],open('out/yil.json','w'))
