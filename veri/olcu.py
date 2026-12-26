# out/hastane.json, out/yil.json, out/kapali.f4 -> site/olcu.json
import json,gzip,base64,numpy as np,pathlib
R=pathlib.Path(__file__).resolve().parent.parent/'site'; n=len(json.load(open(R/'semt.json'))); k=np.fromfile('out/kapali.f4','f4').reshape(15,24,n); ek=np.maximum(0,k[1:]-k[0]); print('en uzun taban',k[0].max(),'en çok ek',ek.max(),[round(float(e[8].mean()),1) for e in ek])
u=np.concatenate([np.round(k[:1]*2),np.round(np.minimum(ek*3,255))]).astype('u1'); assert k[0].max()<127
json.dump(dict(hastane=json.load(open('out/hastane.json')),yil=json.load(open('out/yil.json')),kapali=base64.b64encode(gzip.compress(u.tobytes(),9,mtime=0)).decode()),open(R/'olcu.json','w'),ensure_ascii=False,separators=(',',':')); print((R/'olcu.json').stat().st_size)
