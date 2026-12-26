# 2024 ölçümünü bugüne taşıyan katsayılar: İBB Trafik İndeksi (şehir geneli, 0–100) -> site/guncel.json. Çalışma klasöründen çalıştırılır.
# Girdiler: ../dis/ibb-trafik-indeks (github.com/mveyseldelibas/ibb-trafik-indeks, saatlik, Ekim 2025’ten bugüne; her çalıştırmada güncellenir)
#           ../dis/kg/traffic_index.csv (İBB “İstanbul Trafik İndeksi” günlük, Ağustos 2015 – Eylül 2024; Kaggle fatihardazengin/istanbul-traffic-index)
#           V.npy, hiz.pkl (kup.py, hiz.py)
import numpy as np,pandas as pd,pickle,json,pathlib,subprocess
R=pathlib.Path(__file__).resolve().parent.parent/'site'; D='../dis/'
subprocess.run(['git','-C',D+'ibb-trafik-indeks','pull','-q'],timeout=60)
# 1) indeks -> şehir geneli gecikme (gece serbest süreye ek pay): günlük, 2022–2024
K=pd.read_csv('z/y8-istanbul-rain-speed/01_VERI/hucreler_cok_yil.csv'); V=np.load('V.npy',mmap_mode='r'); t=pd.date_range('2020-01-01',periods=len(V),freq='h'); ok=np.nonzero((K.ay_sayisi>=50).values)[0]; ok=ok[np.hypot((K.lon.values[ok]-29)*84,(K.lat.values[ok]-41.03)*111)<30][::2]
m0=t.year>=2022; v=np.asarray(V[np.nonzero(m0)[0]][:,ok]).astype('f4'); v[v==0]=np.nan; tt=t[m0]; f=np.nanpercentile(v[tt.year==2024],90,axis=0); d=np.nanmean(np.minimum(f/v,6)-1,1); d[np.isfinite(v).mean(1)<.35]=np.nan; S=pd.Series(d,tt); g=S.resample('D').agg(['mean','count']); g=g[g['count']>=20]['mean']
I=pd.read_csv(D+'kg/traffic_index.csv'); I=pd.Series(I.average_traffic_index.values,pd.to_datetime(I.trafficindexdate.str[:10])).sort_index(); m=pd.concat([g.rename('d'),I.rename('i')],axis=1).dropna()
q=m[m.index.year<2024]; b,a=np.polyfit(q.i,q.d,1); s=m[m.index.year==2024]; h=(1+a+b*s.i)/(1+s.d)-1; print(f'gecikme = {a:.4f} + {b:.5f} × indeks (2022–23, {len(q)} gün); 2024 sınaması {len(s)} gün: korelasyon {s.d.corr(s.i):.2f}, yolculuk süresi hatası ort. %{abs(h).mean()*100:.1f}, yanlılık %{h.mean()*100:.1f}, onda dokuzu < %{np.percentile(abs(h),90)*100:.1f}')
# 2) saatlik indeks
s=pd.concat([pd.read_csv(f'{D}ibb-trafik-indeks/gecmis/{y}.csv') for y in range(2025,2028) if pathlib.Path(f'{D}ibb-trafik-indeks/gecmis/{y}.csv').exists()]).dropna(); s=pd.Series(s.indeks.values,pd.to_datetime(s.zaman)).sort_index(); s=s[~s.index.duplicated()]; bit=s.index[-1]; can=json.load(open(D+'ibb-trafik-indeks/canli.json'))
TT=[f'{y}-{x}' for y in(2025,2026) for x in('01-01','04-23','05-01','05-19','07-15','08-30','10-29')]+['2025-10-28','2026-10-28']+[str(x.date()) for x in list(pd.date_range('2026-03-19','2026-03-22'))+list(pd.date_range('2026-05-26','2026-05-30'))] # resmî tatiller
s1=s[~s.index.normalize().isin(pd.to_datetime(TT))]; tur=lambda x:np.where(x.dayofweek>4,2,np.where(x.dayofweek==4,1,0)); s0=s1.resample('D').agg(['mean','count']); s0=s0[s0['count']>20]['mean']; s1=s1[s1.index>bit-pd.Timedelta(days=365)]
def dilim(z,tek): k=tur(z.index); return [[round(float(z[(z.index.hour==h)&((k==n) if n or tek else (k<2))].mean()),1) for h in range(24)] for n in range(3)]
SON=s1[s1.index>bit-pd.Timedelta(days=28)]; yil=dilim(s1,0); son=dilim(SON,0) # 0 hafta içi (cuma dahil, ölçülen “hafta içi” gibi), 1 cuma, 2 hafta sonu
# 3) düzey farkı: 2024’ün ölçülen ayları ile son bir yılın aynı ayları, hafta içi
gu=lambda z:z[z.index.dayofweek<5]; s2=s1.resample('D').agg(['mean','count']); s2=s2[s2['count']>20]['mean']; ay=lambda z:gu(z).groupby(gu(z).index.month).mean(); e=ay(I[(I.index.year==2024)&(I.index<'2024-09-01')&~I.index.strftime('%Y-%m-%d').isin(['2024-01-01','2024-04-09','2024-04-10','2024-04-11','2024-04-12','2024-04-23','2024-05-01','2024-06-17','2024-06-18','2024-06-19','2024-07-15','2024-08-30'])]); y=ay(s2); o=[x for x in e.index if x in y.index]; print('ay ay 2024 → son yıl',{x:(round(e[x]),round(y[x])) for x in o}); duzey=float((a+b*y[o].mean())/(a+b*e[o].mean())); print('indeks düzeyi',e[o].mean().round(1),'→',y[o].mean().round(1),'gecikme katsayısı',round(duzey,3))
# 4) aylık dizi (hafta içi ortalaması)
seri=[]; 
for kay in(I,s0):
    z=gu(kay); 
    for (yy,x),w in z.groupby([z.index.year,z.index.month]): 
        if len(w)>=8 and not any(p[0]==yy and p[1]==x for p in seri): seri.append([yy,x,round(float(w.mean()),1)])
print(len(seri),'ay',seri[0],seri[-1]); yo=lambda yy,z:gu(z)[(gu(z).index.year==yy)&gu(z).index.month.isin([10,11,12])].mean(); print('Ekim–Aralık hafta içi',[(yy,round(yo(yy,I),1)) for yy in range(2015,2024)],[(yy,round(yo(yy,s0),1)) for yy in(2025,2026)])
g18=s[s.index.hour.isin([17,18,19])].resample('D').mean().dropna(); print('en yoğun akşamlar',g18.sort_values().tail(5).round().to_dict())
json.dump(dict(a=round(a,4),b=round(b,5),duzey=round(duzey,3),yil=yil,son=son,bas=str((bit-pd.Timedelta(days=28)).date()),bit=bit.strftime('%Y-%m-%dT%H:%M'),an=[can['TI'],can['TI_An'],can['TI_Av'],can['zaman']],seri=seri),open(R/'guncel.json','w'),separators=(',',':'))
for n in(0,2): k=[(a+b*u)/(a+b*w)*duzey for u,w in zip(son[n],yil[n])]; print(['hafta içi','','hafta sonu'][n],'son 4 hafta / 2024 gecikme oranı',[round(x,2) for x in k])
