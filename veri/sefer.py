# İETT'nin gerçekleşen sefer arşivinden (İBB Açık Veri, ibb360 GetIettArsivGorev_json) hat, yön ve saat başına ortanca sefer süresi.
# Araç ya da sürücü bilgisi kaydedilmez, yalnız toplam yazılır. api.ibb.gov.tr'ye erişim ister ve bu servis yurt dışından yanıt vermiyor: Türkiye'den bağlanan bir bilgisayarda çalıştırın.
# Kullanım: python3 veri/sefer.py cikti.json 20261201 20261202 ...
import html, json, re, sys, time, urllib.request
from statistics import median

URL = 'https://api.ibb.gov.tr/iett/ibb/ibb360.asmx'
AD = 'GetIettArsivGorev_json'
ZARF = ('<?xml version="1.0" encoding="utf-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body>'
        f'<{AD} xmlns="http://tempuri.org/"><Tarih>%s</Tarih></{AD}></soap:Body></soap:Envelope>')


def gun(tarih):
    istek = urllib.request.Request(URL, (ZARF % tarih).encode(), {'Content-Type': 'text/xml; charset=utf-8', 'SOAPAction': f'"http://tempuri.org/{AD}"'})
    with urllib.request.urlopen(istek, timeout=180) as r:
        t = r.read().decode('utf-8')
    m = re.search(f'<{AD}Result>(.*)</{AD}Result>', t, re.S)
    return json.loads(html.unescape(m.group(1))) if m else []


def dakika(v):
    m = re.match(r'/Date\((-?\d+)', v or '')
    return int(m.group(1)) / 60000 if m else None


def main():
    cikti, gunler = sys.argv[1], sys.argv[2:]
    S, dolu = {}, 0
    for i, g in enumerate(gunler):
        if i:
            time.sleep(15)
        q, durum, iyi = {}, {}, 0
        try:
            kayit = gun(g)
        except OSError as e:
            print(g, 'alınamadı:', e, flush=True)
            continue
        for r in kayit:
            d = r.get('SGOREVDURUM')
            durum[d] = durum.get(d, 0) + 1
            a, z = dakika(r.get('DTBASLAMAZAMANI')), dakika(r.get('DTBITISZAMANI'))
            if d != 'T' or a is None or z is None or not 5 <= z - a <= 240:
                continue
            q.setdefault(r['SGUZERGAHKODU'], {}).setdefault(int((a + 180) // 60 % 24), []).append(z - a)
            iyi += 1
        dolu += iyi > 0
        for k, saat in q.items():
            S.setdefault(k, {})[g] = [[h, round(median(L), 1), len(L)] for h, L in sorted(saat.items())]
        print(g, 'kayıt', len(kayit), 'kullanılan', iyi, 'durum', durum, 'güzergâh', len(q), flush=True)
    if not dolu:
        sys.exit('Hiç sefer alınamadı; dosya yazılmadı')
    # günde ortalama sekizden az seferi olan güzergâhlar atılır
    S = {k: v for k, v in S.items() if sum(n for d in v.values() for _, _, n in d) >= 8 * dolu}
    json.dump({'gun': gunler, 'hat': S}, open(cikti, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('yazılan güzergâh', len(S))


if __name__ == '__main__':
    main()
