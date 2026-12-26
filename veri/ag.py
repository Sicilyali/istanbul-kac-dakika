# Yol ağı: Overture yolları -> düğüm/kenar; serbest akış hızları gece ölçümünden
import numpy as np,pandas as pd,shapely,collections,pickle
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.optimize import nnls
O=(29.0,41.02); M=(111320*np.cos(np.radians(O[1])),111070); BB=(28.60,40.80,29.40,41.30)
K=['motorway','trunk','primary','secondary','tertiary']
t=pd.read_parquet('ov/yol.parquet',columns=['names','class','subclass','connectors','access_restrictions','road_flags','geometry']); t=t[t['class'].isin(K)].reset_index(drop=True)
g=shapely.from_wkb(t.geometry.values); t=t[shapely.intersects(g,shapely.box(*BB))]; g=shapely.from_wkb(t.geometry.values); g=shapely.transform(g,lambda c:(c-O)*M)
def yon(a):
    f=b=True
    if a is None: return f,b
    for r in a:
        w=r.get('when') or {}
        if r['access_type']!='denied' : continue
        if w.get('mode') is not None and len(w['mode']) and not ({'motor_vehicle','car','vehicle'}&set(w['mode'])): continue
        if any(w.get(k) is not None and len(np.atleast_1d(w.get(k))) for k in('during','using','recognized','vehicle')): continue
        if r.get('between') is not None and len(r['between']): continue
        h=w.get('heading')
        if h=='backward': b=False
        elif h=='forward': f=False
        elif h is None: f=b=False
    return f,b
def bayrak(v):
    s=set()
    if v is not None:
        for q in v: s|=set(q['values'])
    return s
say=collections.Counter()
for c in t.connectors: say.update({x['connector_id'] for x in c})
nid={}; E=[]
def nd(c): return nid.setdefault(c,len(nid))
for (i,r),ln in zip(t.iterrows(),g):
    f,b=yon(r.access_restrictions)
    if not(f or b): continue
    cs=sorted(r.connectors,key=lambda x:x['at']); keep=[x for j,x in enumerate(cs) if j in(0,len(cs)-1) or say[x['connector_id']]>1]
    fl=bayrak(r.road_flags); nm=(r['names'] or {}).get('primary') if r['names'] is not None else None
    L=ln.length; co=np.asarray(ln.coords); d=np.r_[0,np.cumsum(np.hypot(*np.diff(co,axis=0).T))]
    for a,z in zip(keep,keep[1:]):
        x,y=a['at']*L,z['at']*L
        if y-x<.2: continue
        m=(d>x+.1)&(d<y-.1); p=np.vstack([ [np.interp(x,d,co[:,k]) for k in(0,1)],co[m],[np.interp(y,d,co[:,k]) for k in(0,1)]])
        E.append([nd(a['connector_id']),nd(z['connector_id']),p,K.index(r['class']),f,b,'is_bridge' in fl,'is_tunnel' in fl,nm,r.subclass=='link'])
print('kenar',len(E),'düğüm',len(nid))
# derece-2 birleştirme
inc=collections.defaultdict(set)
for i,e in enumerate(E): inc[e[0]].add(i); inc[e[1]].add(i)
def ters(e): return [e[1],e[0],e[2][::-1],e[3],e[5],e[4],*e[6:]]
for n in list(inc):
    s=inc[n]
    if len(s)!=2: continue
    i,j=s; a,b=E[i],E[j]
    if a[0]==a[1] or b[0]==b[1]: continue
    if a[1]!=n: a=ters(a)
    if b[0]!=n: b=ters(b)
    if a[3:8]!=b[3:8] or a[9]!=b[9]: continue
    if len(a[2])+len(b[2])>240: continue
    if a[0]==b[1]: continue
    E[i]=[a[0],b[1],np.vstack([a[2],b[2][1:]]),*a[3:8],a[8] or b[8],a[9]]; E[j]=None
    inc[b[1]].discard(j); inc[b[1]].add(i); inc[n]=set()
E=[e for e in E if e]
u=np.array([[e[0],e[1]] for e in E]); F=np.array([e[4] for e in E]);B=np.array([e[5] for e in E]); n=len(nid)
s=np.r_[u[F,0],u[B,1]]; d=np.r_[u[F,1],u[B,0]]; _,lab=connected_components(csr_matrix((np.ones(len(s)),(s,d)),(n,n)),directed=True,connection='strong'); big=np.bincount(lab).argmax()
E=[e for e in E if lab[e[0]]==big and lab[e[1]]==big]; ids={}
for e in E:
    for k in(0,1): e[k]=ids.setdefault(e[k],len(ids))
XY=np.zeros((len(ids),2))
for e in E: XY[e[0]]=e[2][0]; XY[e[1]]=e[2][-1]
Ln=np.array([np.hypot(*np.diff(e[2],axis=0).T).sum() for e in E]); print('son kenar',len(E),'düğüm',len(ids),'km',Ln.sum()/1000, collections.Counter(K[e[3]] for e in E))
print(collections.Counter(e[8] for e in E if e[8] and ('Köprüsü' in e[8] or 'Tünel' in e[8])).most_common(40))
pickle.dump((E,XY,Ln),open('ag.pkl','wb'))
