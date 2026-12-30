# Nochevieja sobre la ciudad: python nochevieja.py <toma c_ciudad> <salida> <musica.wav | golpes>. 120 BPM, 30 fotogramas por golpe. Los fuegos son partículas pintadas aquí.
from edit import *
from ciudad import cielo
MED = 10  # golpe de la medianoche
COL = [(1, .35, .25), (1, .78, .30), (.45, .70, 1), (.80, .45, 1), (.40, 1, .65), (1, .55, .80), (1, .95, .85)]
R = np.random.default_rng(27); FU = []
for k in range(44):
    t = MED + (k * .16 if k < 6 else .96 + (k - 6) * .27 + R.uniform(-.08, .08)); FU.append((t, R.uniform(110, 970), R.uniform(250, 640) if k % 3 else R.uniform(330, 520), R.uniform(.75, 1.35), COL[int(R.integers(7))], COL[int(R.integers(7))], int(R.integers(1 << 30)), k % 4))
def fuegos(b):
    s = 1; c = np.zeros((H, W, 3), np.uint8); luz = np.zeros(3, np.float32)
    for t0, x, y, z, c1, c2, se, ti in FU:
        t = (b - t0) / 2  # segundos
        if -.55 < t < 0:  # sube
            u = 1 + t / .55; yy = 1050 + (y - 1050) * sal(u, 2); cv2.line(c, (int(x / s), int(yy / s)), (int(x / s), int((yy + 46 * (1 - u) + 10) / s)), (128, 190, 255), 4, cv2.LINE_AA)
        if not 0 <= t < 1.9: continue
        G = np.random.default_rng(se); n = 90 if ti != 2 else 60; a = G.uniform(0, 2 * math.pi, n); r = (np.sqrt(G.uniform(.05, 1, n)) if ti != 1 else np.where(np.arange(n) % 3 == 0, .5, 1.)) * 330 * z; v = (1 - t / 1.9) ** 1.5; q = 1 - math.exp(-t * 3.4); q0 = 1 - math.exp(-max(0, t - .12 - .10 * (ti == 2)) * 3.4); g = 150 * t * t; g0 = 150 * max(0, t - .12) ** 2; luz += np.float32(c1) * v * z
        for i in range(n):
            f = v * (1 if t < .9 or G.random() < .6 else .25); co = np.float32(c1 if i % 3 else c2) * f + max(0, .5 - t * 2); p = lambda e, gg: (int((x + math.cos(a[i]) * r[i] * e) / s), int((y + math.sin(a[i]) * r[i] * e + gg) / s)); cv2.line(c, p(q0, g0), p(q, g), tuple(float(w) for w in np.clip(co[::-1], 0, 1) * 255), 3 if t < .4 else 2, cv2.LINE_AA)
    c = c.astype(np.float32) / 255; h = cv2.resize(cv2.GaussianBlur(cv2.resize(c, (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), 7), (W, H)); return c * 1.3 + h * 1.5, np.clip(luz, 0, 3)
PA = None
def reloj(q, i, hora, dia):  # borra la hora de la pantalla ya renderizada y escribe otra (posiciones: python noche.py <toma> pantalla c_ciudad 124 240)
    global PA
    if PA is None: PA = np.load(sys.argv[1] + '/_pantalla_c_ciudad.npz')
    e = PA['p'][i - int(PA['f0'])]; h, w = q.shape[:2]; TW, TH = 954, 816; M = cv2.getPerspectiveTransform(np.float32([(u * TW, (1 - v) * TH) for u, v, _, _ in e]), np.float32([(x * w, y * h) for _, _, x, y in e])); aw, ah = 368, 176
    r = np.clip(cv2.warpPerspective(q[..., :3], M, (aw, ah), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP), 0, 1); r8 = (r * 255).astype(np.uint8); m = np.zeros((ah, aw), np.uint8); m[24:172, 14:352] = 255; lim = cv2.inpaint(cv2.GaussianBlur(r8, (3, 3), 0), m, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255; lim = cv2.GaussianBlur(lim, (0, 0), 5)
    from PIL import Image, ImageDraw
    t = Image.new('L', (aw, ah)); d = ImageDraw.Draw(t); d.text((24, 80), hora, font=letra(130, 400), fill=255, anchor='lm'); d.text((24, 160), dia, font=letra(21, 400), fill=190, anchor='lm'); t = np.float32(t)[..., None] / 255; r = lim * (1 - t) + np.float32([.98, .93, .95]) * t
    b = np.zeros((ah, aw), np.float32); b[16:-2, 8:-8] = 1; b = cv2.GaussianBlur(b, (0, 0), 3); a = cv2.warpPerspective(b, M, (w, h), flags=cv2.INTER_AREA)[..., None]; r = cv2.warpPerspective(r, M, (w, h), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE); q[..., :3] = q[..., :3] * (1 - a) + r * a * q[..., 3:]; return q
def cuadro(f):
    b = f / 30; u = min(239, 124 + f * .184); i = int(u); u -= i; im = cielo().copy() * .9; fu, luz = fuegos(b) if b > MED - 1.3 else (0, np.zeros(3, np.float32)); di = ('11:59', 'Thursday 31 December') if b < MED else ('12:00', 'Friday 1 January'); q = reloj(capa('c_ciudad', i).copy(), i, *di); q = q if u < .03 else q * (1 - u) + reloj(capa('c_ciudad', i + 1).copy(), i + 1, *di) * u; k = 10 * max(0, 1 - abs(b - MED - .1) / .5); im = im + fu; q[..., :3] *= 1.10 + .13 * luz[::-1]; pega(im, q, 1.02, W / 2 + k * math.sin(b * 70), 960 + k * math.cos(b * 57)); im = im + (fu * .10 if b > MED - 1.3 else 0)
    rotulo(im, (('Almost there…', 130, 800),), NG_, b + .4, 270, 4.9, hal=.6)
    for n in range(5): t = b - (5 + n); 0 <= t < 1 and rotulo(im, ((str(5 - n), int(420 - 60 * sal(t * 2)), 800),), NG_, t + .15, 330, hal=.5)
    rotulo(im, (('2027', 380, 800),), '#ffd76a', b - MED, 340, 3.9, hal=.6); rotulo(im, (('What are you', 118, 800), ('building this year?', 118, 800)), NG_, b - MED - 5.7, 260, hal=.85)
    rotulo(im, (('3D animation. The foldable isn’t built yet.', 46, 700),), '#ffffff', 9, 1590, hal=.9); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 21, 30)
