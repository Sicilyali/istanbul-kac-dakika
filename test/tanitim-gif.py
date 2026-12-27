# tanitim-gif.js karelerinden GIF: her kare bir kez, kendi paleti ve süresiyle. python3 test/tanitim-gif.py <klasör> <çıktı.gif>
import re, sys
from PIL import Image
d, cikti = sys.argv[1:]
L = re.findall(r"file '(.+)'\nduration ([\d.]+)", open(d + '/liste.txt').read())
K = [Image.open(f'{d}/{f}').convert('RGB') for f, _ in L]
# süre renkleri azınlıkta kalır, palete elle eklenir (lejant ve sütunlar)
SABIT = [(255, 186, 71), (255, 96, 64), (176, 58, 142), (52, 119, 190), (255, 210, 122), (224, 96, 94), (45, 140, 210), (255, 255, 255)]


def indir(k):
    k = k.resize((880, round(k.height * 880 / k.width)), Image.LANCZOS)
    p = k.quantize(256 - len(SABIT), Image.Quantize.MEDIANCUT).getpalette()[: 3 * (256 - len(SABIT))]
    y = Image.new('P', (1, 1))
    y.putpalette(p + [v for r in SABIT for v in r])
    return k.quantize(palette=y, dither=Image.Dither.NONE)


K = [indir(k) for k in K]
K[0].save(cikti, save_all=True, append_images=K[1:], duration=[int(float(s) * 1000) for _, s in L], loop=0, optimize=False)
