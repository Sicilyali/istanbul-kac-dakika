# out/veri.bin -> site/veri-paket.json (gzip + base64)
import gzip,base64,json,shutil,pathlib
S=pathlib.Path(__file__).resolve().parent.parent/'site'
json.dump({"gzip":base64.b64encode(gzip.compress(open('out/veri.bin','rb').read(),9,mtime=0)).decode()},open(S/'veri-paket.json','w'))
for f in('veri.json','zemin.png','yukselti.png'): shutil.copy('out/'+f,S/f)
