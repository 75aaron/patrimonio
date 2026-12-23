# Icono: una manzana del Eixample vista desde arriba, con sus chaflanes, en amarillo taxi sobre asfalto.
import sys
from PIL import Image, ImageDraw, ImageFilter
S = 4096; k = S / 1024
def cha(x0, y0, x1, y1, c): return [(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)]
base = Image.new('RGBA', (S, S), (0, 0, 0, 0)); m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rounded_rectangle([100 * k, 100 * k, 924 * k, 924 * k], 186 * k, fill=255)
f = Image.new('RGBA', (S, S), (38, 41, 44, 255)); d = ImageDraw.Draw(f)
P = 330; g = 78; w = P - g
for i in range(-2, 4):
  for j in range(-2, 4):
    x = (512 - w / 2 + (i - .0) * P) * k; y = (512 - w / 2 + (j - .0) * P) * k; mio = i == 0 and j == 0; e = w * k
    t = (236, 182, 58, 255) if mio else (214, 209, 199, 255); d.polygon([(a, b + 16 * k) for a, b in cha(x, y, x + e, y + e, 58 * k)], fill=(20, 21, 23, 255)); d.polygon(cha(x, y, x + e, y + e, 58 * k), fill=t)
    q = 74 * k; d.polygon(cha(x + q, y + q, x + e - q, y + e - q, 26 * k), fill=(38, 41, 44, 255) if mio else (128, 146, 112, 255))
r = f.rotate(45, resample=Image.BICUBIC, center=(S / 2, S / 2))
if len(sys.argv) > 2:  # para la web: sin marco ni esquinas, que cada móvil recorta a su manera
    c = r.crop([int(v * k) for v in (162, 162, 862, 862)]).convert('RGB')
    for t in (180, 192, 512): c.resize((t, t), Image.LANCZOS).save(f'{sys.argv[1]}/icono-{t}.png', optimize=True)
    sys.exit()
base.paste(r, (0, 0), m); so = Image.new('RGBA', (S, S), (0, 0, 0, 0)); so.paste((0, 0, 0, 90), (0, int(12 * k)), m); so = so.filter(ImageFilter.GaussianBlur(14 * k)); so.alpha_composite(base)
so.resize((1024, 1024), Image.LANCZOS).save(sys.argv[1])
