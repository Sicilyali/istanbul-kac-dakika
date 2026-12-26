# Haftalık yenileme: açık trafik indeksini indirir, site/guncel.json içindeki güncel bölümleri tazeler. Ek paket ve ham hız verisi istemez.
# Kullanım: python3 veri/yenile.py [indeks klasörü]   (klasör verilmezse GitHub’dan okur). guncel.py’nin hesabının aynısıdır.
import csv, io, json, pathlib, sys, urllib.request
from datetime import date, datetime, timedelta
G = pathlib.Path(__file__).resolve().parent.parent / 'site' / 'guncel.json'; K = 'https://raw.githubusercontent.com/mveyseldelibas/ibb-trafik-indeks/main/'
ara = lambda a, z: [a + timedelta(i) for i in range((z - a).days + 1)]
# resmî tatiller; dinî bayramlar her yıl elle eklenir
SON_YIL = 2027
TATIL = {date(y, a, g) for y in range(2025, SON_YIL + 1) for a, g in ((1, 1), (4, 23), (5, 1), (5, 19), (7, 15), (8, 30), (10, 28), (10, 29))} | set(ara(date(2026, 3, 19), date(2026, 3, 22)) + ara(date(2026, 5, 26), date(2026, 5, 30)) + ara(date(2027, 3, 8), date(2027, 3, 11)) + ara(date(2027, 5, 15), date(2027, 5, 19)))
def oku(ad):
    if len(sys.argv) > 1: p = pathlib.Path(sys.argv[1]) / ad; return p.read_text('utf-8') if p.exists() else None
    try:
        with urllib.request.urlopen(K + ad, timeout=30) as r: return r.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        if e.code == 404: return None
        raise
def main():
    g = json.loads(G.read_text('utf-8')); S = {}
    for y in range(2025, date.today().year + 1):
        t = oku(f'gecmis/{y}.csv')
        for r in csv.DictReader(io.StringIO(t or '')):
            if r['indeks'].strip(): S.setdefault(datetime.fromisoformat(r['zaman']), float(r['indeks']))
    if len(S) < 24 * 300: sys.exit(f'Yetersiz veri: {len(S)} saat')
    if not all(0 <= v <= 100 for v in S.values()): sys.exit('0–100 dışında indeks var')
    bit = max(S)
    if bit < datetime.fromisoformat(g['bit']): sys.exit('Kaynak, sayfadakinden eski')
    if bit.year > SON_YIL: sys.exit(f'{bit.year} tatillerini TATIL listesine ekleyin')
    S = {t: v for t, v in S.items() if t.date() not in TATIL}; ort = lambda L: sum(L) / len(L); tur = lambda t: 2 if t.weekday() > 4 else 1 if t.weekday() == 4 else 0
    def dilim(D): return [[round(ort([v for t, v in D.items() if t.hour == h and (tur(t) == n if n else tur(t) < 2)]), 1) for h in range(24)] for n in range(3)]
    kes = lambda n: {t: v for t, v in S.items() if t > bit - timedelta(n)}; Y = kes(365); g['yil'] = dilim(Y); g['son'] = dilim(kes(28))
    def gunluk(D):
        q = {}
        for t, v in D.items(): q.setdefault(t.date(), []).append(v)
        return {d: ort(L) for d, L in q.items() if len(L) > 20 and d.weekday() < 5}
    ay = {}
    for d, v in gunluk(Y).items(): ay.setdefault(d.month, []).append(v)
    o = [int(a) for a in g['ay24'] if int(a) in ay]; g['duzey'] = round((g['a'] + g['b'] * ort([ort(ay[a]) for a in o])) / (g['a'] + g['b'] * ort([g['ay24'][str(a)] for a in o])), 3)
    seri = {(y, a): v for y, a, v in g['seri']}; q = {}
    for d, v in gunluk(S).items(): q.setdefault((d.year, d.month), []).append(v)
    seri.update({k: round(ort(v), 1) for k, v in q.items() if len(v) >= 8}); g['seri'] = [[*k, v] for k, v in sorted(seri.items())]
    c = json.loads(oku('canli.json')); g['an'] = [c['TI'], c['TI_An'], c['TI_Av'], c['zaman']]; g['bas'] = str((bit - timedelta(28)).date()); g['bit'] = bit.strftime('%Y-%m-%dT%H:%M')
    if not .7 < g['duzey'] < 1.5: sys.exit(f"Şüpheli düzey: {g['duzey']}")
    G.write_text(json.dumps(g, separators=(',', ':')), 'utf-8'); print('son saat', g['bit'], '| düzey', g['duzey'], '| ay', len(g['seri']), g['seri'][-1])
if __name__ == '__main__': main()
