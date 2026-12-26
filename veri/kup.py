import numpy as np,pandas as pd,glob
D='z/y8-istanbul-rain-speed/01_VERI/'; H=pd.read_csv(D+'hucreler_cok_yil.csv'); n=len(H); N=61*31*24
V=np.zeros((N,n),'u1'); C=np.zeros((N,n),'u2')
for f in sorted(glob.glob(D+'PANEL_AYLIK/*.npz')):
    d=np.load(f); V[d['t'],d['cell']]=np.clip(np.round(d['vavg']),1,254); C[d['t'],d['cell']]=np.minimum(d['nveh'],65535)
e=np.nonzero(V.any(1))[0][-1]+1; V=V[:e]; C=C[:e]; np.save('V.npy',V); np.save('C.npy',C); print(V.shape,(V>0).mean())
