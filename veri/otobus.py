# İETT otobüsleri -> site/otobus.json. Durak ve sefer: İETT GTFS (İBB Açık Veri), Metro-Istanbul-General-City-Map deposundaki işlenmiş hali; tek yön süreleri iett.istanbul hat sayfalarından (../dis/iett, Aralık 2026).
# Süresi okunmayan hatlarda km ve durak sayısından, okunanlara uydurulan modelle. Metrobüs (34…) hat.py’de.
import json,re,numpy as np,pathlib
from ag_sabit import *
R=pathlib.Path(__file__).resolve().parent.parent/'site'; J=json.load(open('../dis/Metro-Istanbul-General-City-Map/transit_data/bus-data-istanbul.json')); xy=lambda la,lo:((lo-O[0])*M[0],(la-O[1])*M[1]); bb=json.load(open(R/'bilgi.json'))['bb']
MB=re.compile(r'34(A|AS|B|BZ|C|G|T|U|Z)?$'); BOG=[(28.985,40.985),(29.006,41.020),(29.024,41.040),(29.036,41.050),(29.050,41.066),(29.061,41.080),(29.054,41.092),(29.066,41.110),(29.068,41.128),(29.055,41.145),(29.080,41.165),(29.095,41.190),(29.125,41.235)]
def bogaz(p,q): # iki durak arası Boğaz’ı geçiyorsa hangi geçiş: 0 15 Temmuz, 1 FSM, 2 Avrasya, 3 Yavuz Selim
    for a,b in zip(BOG,BOG[1:]):
        c=lambda u,v,w:(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0])
        if c(p,q,a)*c(p,q,b)<0 and c(a,b,p)*c(a,b,q)<0: y=(p[1]+q[1])/2; return 2 if y<41.015 else 0 if y<41.068 else 1 if y<41.14 else 3
    return -1
seg=lambda p:min(np.hypot(*(np.array(p)-(np.array(a)+np.clip(np.dot(np.array(p)-a,np.array(b)-a)/np.dot(np.array(b)-a,np.array(b)-a),0,1)*(np.array(b)-a))))*100 for a,b in zip(BOG,BOG[1:]))
bogaz2=lambda p,q:bogaz(p,q) if seg(p)>.45 and seg(q)>.45 else -1 # iki uç da kıyı boyunda değilse
sa=lambda t:int(t[:2])+int(t[3:])/60; D={}; DU=[]; H=[]; ham=[]
YN={}; ringmi=lambda r,y:any(x['dir']==y and '(Ring)' in x['head'] for x in J['sched'].get(r,[])); KES=set()
for g in J['graph']: YN.setdefault(g['ref'],{})[g['dir']]=[xy(s[0],s[1]) for s in g['stops']]
boy=lambda P:np.hypot(*np.diff(np.array(P),axis=0).T).sum() if len(P)>1 else 0
kes=0
for g in J['graph']:
    # bazı hatlarda gidiş listesi dönüşü de içeriyor (207 hat): dönüşün ilk durağında kes
    o=YN[g['ref']].get(1-g['dir'])
    if o and boy(YN[g['ref']][g['dir']])>1.35*boy(o):
        u=np.hypot(*(np.array(YN[g['ref']][g['dir']])-np.array(o[0])).T); c=np.nonzero(u<700)[0]; c=c[c>=3]
        if len(c): j=c[0]+int(np.argmin(u[c[0]:c[0]+6])); g['stops']=g['stops'][:j+1]; kes+=1; KES.add((g['ref'],g['dir']))
print('kesilen',kes)
for g in J['graph']:
    if MB.match(g['ref']): continue
    w=next((x['wd'] for x in J['sched'].get(g['ref'],[]) if x['dir']==g['dir']),None)
    don=(g['ref'],1-g['dir']) in KES and next((x['wd'] for x in J['sched'][g['ref']] if x['dir']==1-g['dir']),None) # öteki yön gidiş-dönüş turuysa bu yönün seferlerini o tur yapar
    if don and (not w or don['n']>w['n']): w=dict(don,don=w or True)
    if not w or w['n']<8: continue
    ic=[s for s in g['stops'] if bb[0]<xy(s[0],s[1])[0]<bb[2] and bb[1]<xy(s[0],s[1])[1]<bb[3]]
    if len(ic)<3: continue
    P=np.array([xy(s[0],s[1]) for s in ic]); m=np.hypot(*np.diff(P,axis=0).T); tam=np.array([xy(s[0],s[1]) for s in g['stops']]); mt=np.hypot(*np.diff(tam,axis=0).T)
    p=pathlib.Path('../dis/iett')/(g['ref'].replace('/','_')+'.txt'); r=int(p.read_text() or 0) if p.exists() else 0
    if r and (ringmi(g['ref'],g['dir']) or np.hypot(*(tam[0]-tam[-1]))<300) and (g['ref'],g['dir']) not in KES and mt.sum()*1.2/1000/r*60>38: r*=2; cift=globals().get('cift',0)+1 # halka hatta tek yön süresi: tur iki katı
    ham.append((g,w,ic,m,mt,r))
hz=lambda m:np.where(m>1500,m*1.15/650,m*1.25/330) # km/dk: uzun aralık çevre yolu
A=np.array([[hz(h[4]).sum(),len(h[4]),1] for h in ham if h[5]]); y=np.array([h[5] for h in ham if h[5]],float); f=np.ones(len(y),bool)
for _ in range(4): k=np.linalg.lstsq(A[f]/y[f,None],np.ones(f.sum()),rcond=None)[0]; e=A@k/y-1; f=abs(e)<.45
print('model',k.round(3),'n',len(y),'aykırı',(~f).sum(),'ort. mutlak hata %',(abs(e[f]).mean()*100).round(1)); km=np.array([h[4].sum()/1000*1.2 for h in ham if h[5]]); print('ortalama ticari hız',(km.sum()/y.sum()*60).round(1),'km/sa'); n=0; gec=0; RS=set()
for g,w,ic,m,mt,r in ham:
    par=hz(m)*k[0]+k[1]+k[2]/max(1,len(mt)); top=(hz(mt)*k[0]+k[1]).sum()+k[2]
    if r and .45<r/top<2.6: par=par*r/top; n+=1; RS.add(g['ref'])
    idx=[]
    for s in ic:
        q=tuple(round(v/2) for v in xy(s[0],s[1]))
        if q not in D: D[q]=len(DU)//2; DU.extend(q)
        idx.append(D[q])
    B=[[i,b] for i in range(len(ic)-1) if m[i]>700 and (b:=bogaz2((ic[i][1],ic[i][0]),(ic[i+1][1],ic[i+1][0])))>=0]; gec+=len(B)>0
    ilk,son=sa(w['first']),sa(w['last']); T=sum(par)/60; ilk,son=((ilk+T)%24,(son+T)%24) if w.get('don') else (ilk,son)
    if isinstance(w.get('don'),dict): u=lambda v:v+24 if v<3 else v; q=w['don']; ilk=min(ilk,sa(q['first'])); son=max(u(son),u(sa(q['last'])))%24 # yönün kendi seferleri de sayılır
    aralik=w['hw'] or round(((son-ilk)%24 or 24)*60/w['n']); H.append([g['ref'],int(min(aralik,90)),round(ilk,1),round(son,1),idx,[0]+np.maximum(1,(par*10).round()).astype(int).tolist(),B])
print('hat yönü',len(H),'durak',len(DU)//2,'resmî süreli',n,'(hat',len(RS),') halka ×2',globals().get('cift',0),'Boğaz geçen',gec,sorted({h[0] for h in H if h[6]})[:60]); json.dump(dict(durak=DU,hat=H),open(R/'otobus.json','w'),ensure_ascii=False,separators=(',',':')); print((R/'otobus.json').stat().st_size/1e3,'KB'); print([(h[0],sum(h[5])/10,h[1]) for h in H if h[0] in('500T','15F','E-3','62','36Z','30A','98','SG-2')])
