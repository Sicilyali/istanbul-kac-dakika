import numpy as np,math,urllib.request,io,concurrent.futures as cf,pandas as pd,shapely
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter
from ag_sabit import *
z=12; n=2**z; X=lambda lon:(lon+180)/360*n; Y=lambda lat:(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
x0,x1,y0,y1=int(X(BB[0])),int(X(BB[2])),int(Y(BB[3])),int(Y(BB[1]))
def al(a): 
    im=Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{a[0]}/{a[1]}.png',timeout=40).read())).convert('RGB'); q=np.asarray(im).astype('f4'); return a,q[...,0]*256+q[...,1]+q[...,2]/256-32768
G=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f4')
with cf.ThreadPoolExecutor(12) as ex:
    for (a,b),q in ex.map(al,[(a,b) for a in range(x0,x1+1) for b in range(y0,y1+1)]): G[(b-y0)*256:(b-y0+1)*256,(a-x0)*256:(a-x0+1)*256]=q
W,Hh=1120,926; lon=np.linspace(BB[0],BB[2],W); lat=np.linspace(BB[3],BB[1],Hh)
D=map_coordinates(gaussian_filter(G,.8),np.meshgrid([ (Y(l)-y0)*256 for l in lat],[(X(l)-x0)*256 for l in lon],indexing='ij'),order=1); print('yükseklik',D.min(),D.max())
# su ve park
RW,RH=6720,5554
def cizgi(ps,im):
    d=ImageDraw.Draw(im); T=lambda c:list(map(tuple,np.column_stack([(c[:,0]-BB[0])/(BB[2]-BB[0])*RW,(BB[3]-c[:,1])/(BB[3]-BB[1])*RH])))
    for p in ps:
        for q in getattr(p,'geoms',[p]):
            if q.geom_type!='Polygon' or q.is_empty or len(q.exterior.coords)<3: continue
            if len(q.interiors)==0: d.polygon(T(np.asarray(q.exterior.coords)[:,:2]),fill=255)
            else:
                m=Image.new('L',(RW,RH)); e=ImageDraw.Draw(m); e.polygon(T(np.asarray(q.exterior.coords)[:,:2]),fill=255)
                for r in q.interiors:
                    if len(r.coords)>3: e.polygon(T(np.asarray(r.coords)[:,:2]),fill=0)
                im.paste(255,mask=m)
w=pd.read_parquet('ov/su.parquet',columns=['subtype','class','geometry']); wg=shapely.from_wkb(w.geometry.values); box=shapely.box(*BB)
wg=shapely.intersection(shapely.make_valid(wg),box); wk=np.array([a.geom_type in('Polygon','MultiPolygon') and a.area*M[0]*M[1]>4000 for a in wg]); im=Image.new('L',(RW,RH)); cizgi(wg[wk],im); S=np.asarray(im)>0; print('su payı',S.mean())
a=pd.read_parquet('ov/alan.parquet',columns=['class','geometry']); a=a[a['class'].isin(['park','forest','cemetery','recreation_ground','golf_course','nature_reserve','grass','wood','meadow','military'])]; print(a['class'].value_counts().to_dict())
pg=shapely.intersection(shapely.make_valid(shapely.from_wkb(a.geometry.values)),box); im=Image.new('L',(RW,RH)); cizgi(pg,im); P=np.asarray(im)
sd=np.where(S,distance_transform_edt(S)-.5,-(distance_transform_edt(~S)-.5))*10
q=(2688,2222); r=lambda a:np.asarray(Image.fromarray(a.astype('f4')).resize(q,Image.BOX))
R=np.clip(128+r(np.clip(sd,-400,400))*.6,0,255); Pk=np.asarray(Image.fromarray(P).resize(q,Image.BOX))
Image.fromarray(np.stack([R.round().astype('u1'),(Pk//16*16).astype('u1'),(Pk*0)],-1)).save('out/zemin.png',optimize=True)
sk=np.asarray(Image.fromarray(sd.astype('f4')).resize((W,Hh),Image.BOX)); D=np.where(sk>12,np.minimum(D,0)*0,np.maximum(D,1.5)); h=np.round(np.clip(D,0,650)*64).astype('u2')
Image.fromarray(np.stack([(h>>8).astype('u1'),(h&255).astype('u1'),(h*0).astype('u1')],-1)).save('out/yukselti.png',optimize=True); np.save('dem.npy',D); np.save('sd.npy',sd.astype('f4')[::2,::2])
