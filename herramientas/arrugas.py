"""Mapa común de la edad: todas las caras comparten el mismo despliegue, así que un solo dibujo de arrugas sirve para todas.
R y G: relieve (normales) · B: sombra dentro del surco · A: manchas de la piel. Uso: python3 arrugas.py salida.webp"""
import sys, numpy as np
from PIL import Image, ImageFilter
N = 1024; K = 2; n = N * K; rng = np.random.default_rng(11)
Y, X = np.mgrid[0:n, 0:n].astype(np.float32); X = (X + .5) / n; Y = (Y + .5) / n
def ruido(f, s):
    r = np.random.default_rng(s).random((f, f)).astype(np.float32); return np.asarray(Image.fromarray(r).resize((n, n), Image.BICUBIC)) - .5
X0, Y0 = X, Y; X = X + ruido(26, 21) * .008 + ruido(80, 22) * .0032; Y = Y + ruido(26, 23) * .008 + ruido(80, 24) * .0036
surco = np.zeros((n, n), np.float32); bulto = np.zeros((n, n), np.float32)
def linea(P, w, h, fino=.35):
    """Surco a lo largo de una curva: ancho w, hondo h, que se afina hacia las puntas."""
    global surco
    P = np.array(P, float); t = np.linspace(0, 1, 90); m = len(P) - 1
    from math import comb
    C = sum(comb(m, i) * ((1 - t) ** (m - i) * t ** i)[:, None] * P[i] for i in range(m + 1))
    r = 4 * w + .008; x0, x1 = C[:, 0].min() - r, C[:, 0].max() + r; y0, y1 = C[:, 1].min() - r, C[:, 1].max() + r
    a, b, c, d = [int(np.clip(v * n, 0, n)) for v in (y0, y1, x0, x1)]
    x, y = X[a:b, c:d], Y[a:b, c:d]; q = np.zeros_like(x)
    for i in range(len(C) - 1):
        A, B = C[i], C[i + 1]; v = B - A; L = (v ** 2).sum() + 1e-12; k = np.clip(((x - A[0]) * v[0] + (y - A[1]) * v[1]) / L, 0, 1); D = np.hypot(x - A[0] - k * v[0], y - A[1] - k * v[1]); s = (i + .5) / len(C); e = fino + (1 - fino) * np.sin(np.pi * s) ** .6; q = np.maximum(q, (np.exp(-(D / (w * e)) ** 2 * 1.6) * .62 + np.exp(-(D / (w * 2.6)) ** 2) * .38) * e)
    surco[a:b, c:d] = np.maximum(surco[a:b, c:d], q * h)
def globo(x, y, rx, ry, h):
    global bulto; bulto += h * np.exp(-(((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2))
J = lambda v: float(rng.uniform(-v, v))
# frente
for i, y in enumerate([.166, .181, .196, .211, .224]):
    for lado in (-1, 1):
        linea([(.5 + lado * -.006, y + J(.002)), (.5 + lado * .03, y - .004 + J(.002)), (.5 + lado * .062, y - .001), (.5 + lado * (.088 - abs(i - 2) * .008), y + .009 + J(.002))], .0024, .85 - abs(i - 2) * .13)
# entrecejo
for lado in (-1, 1): linea([(.5 + lado * .013, .262), (.5 + lado * .0125, .247), (.5 + lado * .016, .232)], .0022, .9)
linea([(.488, .268), (.5, .271), (.512, .268)], .0018, .5)
for l in (-1, 1):
    e = lambda u: .5 + l * u
    # patas de gallo
    for a, L, h in [(-.5, .034, .7), (-.2, .042, .95), (.08, .044, 1), (.36, .04, .85), (.64, .032, .6)]:
        x0, y0 = .107, .284 + a * .008; linea([(e(x0), y0), (e(x0 + L * .5), y0 + a * L * .42), (e(x0 + L), y0 + a * L * .95 + .004)], .0017, h)
    # párpado caído, ojeras y bolsas
    linea([(e(.036), .262), (e(.07), .2515), (e(.104), .266)], .0022, .75)
    linea([(e(.038), .294), (e(.066), .308), (e(.1), .2985)], .0022, .8); linea([(e(.036), .299), (e(.062), .321), (e(.106), .309)], .0027, 1); linea([(e(.044), .313), (e(.07), .33), (e(.1), .322)], .0018, .45)
    globo(e(.068), .304, .03, .0085, .5)
    # surco de la nariz a la boca, y de la boca a la barbilla
    linea([(e(.0345), .334), (e(.047), .35), (e(.056), .378), (e(.0635), .398), (e(.066), .412)], .0036, 1.25, .5); globo(e(.074), .372, .02, .03, .55)
    linea([(e(.0535), .404), (e(.06), .42), (e(.0585), .447)], .003, 1.05); globo(e(.082), .444, .024, .02, .55)
    # mejillas y mandíbula
    for k in range(2): linea([(e(.108 + k * .022), .355 + k * .006), (e(.116 + k * .022), .385), (e(.108 + k * .024), .418)], .0024, .2)
    # labio de arriba
    for u in (.006, .014, .022, .031): linea([(e(u), .378 + u * .12), (e(u * 1.04), .392 + u * .2)], .0012, .6)
    for u in (.008, .018, .028): linea([(e(u), .43), (e(u * 1.05), .419)], .001, .38)
# barbilla y cuello
linea([(.476, .437), (.5, .4315), (.524, .437)], .0026, .7)
for y, h in ((.522, .8), (.552, 1), (.583, .8), (.615, .55)): linea([(.36, y + .012 + J(.004)), (.43, y - .006), (.5, y + .006 + J(.004)), (.57, y - .006), (.64, y + .012 + J(.004))], .0032, h)
for l in (-1, 1): linea([(.5 + l * .022, .505), (.5 + l * .027, .55), (.5 + l * .021, .612)], .0045, .6)
X, Y = X0, Y0
# textura: cuadrícula fina de piel seca
fina = np.abs(ruido(300, 1)) * .5 + np.abs(ruido(520, 2)) * .5; media = ruido(90, 3)
cara = np.exp(-(np.maximum(0, np.abs(X - .5) - .2) / .05) ** 2) * np.exp(-(np.maximum(0, .15 - Y) / .03) ** 2) * np.exp(-(np.maximum(0, Y - .62) / .05) ** 2)
ojos = np.zeros_like(X)
for l in (-1, 1): ojos = np.maximum(ojos, np.exp(-(np.maximum(0, ((X - .5 - l * .07) / .034) ** 2 + ((Y - .281) / .0125) ** 2 - .75) * 3)))
boca = np.exp(-np.maximum(0, ((X - .5) / .05) ** 2 + ((Y - .405) / .021) ** 2 - .8) * 4)
quita = (1 - ojos) * (1 - boca * .75)
surco *= quita * np.clip(.78 + ruido(40, 4) * 1.5, .12, 1.4); alto = -surco * .0034 + bulto * .004 + (media * .0004 - fina * .00055) * cara * quita
gy, gx = np.gradient(alto * n * cara); s = 1.0
baja = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((N, N), Image.BOX))
nx, ny = baja(-gx * s), baja(gy * s); cav = baja(np.clip(surco * .8 + np.clip(-bulto, 0, 1) + fina * .12 * cara, 0, 1))
man = np.clip((ruido(46, 7) + ruido(120, 8) * .7 - .33) * 4.2, 0, 1) * cara * quita * np.clip(np.abs(X - .5) / .08, .25, 1); man = baja(man)
f = lambda a: np.clip(a * 127.5 + 127.5, 0, 255).astype(np.uint8)
im = Image.merge('RGBA', [Image.fromarray(v) for v in (f(nx * 1.2), f(ny * 1.2), (cav * 255).astype(np.uint8), (255 - man * 200).astype(np.uint8))]); im.save(sys.argv[1], quality=88, method=6, exact=True, alpha_quality=70)
Image.merge('RGB', [Image.fromarray((np.clip(cav, 0, 1) * 255).astype(np.uint8))] * 3).save(sys.argv[2]) if len(sys.argv) > 2 else None
print(float(np.abs(nx).max()), float(cav.max()), float(man.max()))
