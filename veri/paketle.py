# out/veri.bin -> site/veri-paket.json (gzip + base64)
import gzip,base64,json
json.dump({"gzip":base64.b64encode(gzip.compress(open('out/veri.bin','rb').read(),9,mtime=0)).decode()},open('site/veri-paket.json','w'))
