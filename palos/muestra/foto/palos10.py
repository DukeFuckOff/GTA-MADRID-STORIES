# PalOS 10: python palos10.py <carpeta con p10/ (capturas10.js) y las tomas y_*, abre> <salida> <musica.wav | golpes>. 150 BPM, 24 fotogramas por golpe.
# Todo lo que se ve del sistema es PalOS de verdad, grabado de `web/`. Los fondos vivos van acelerados y el vídeo lo dice.
from edit import *
P0 = D + 'p10/'; OS = ('#05040d', '#4b2f9e')
H0, PA, IC, VI, FE, TE, FI, TOT = 6, 10, 24, 30, 38, 47, 54, 62
# tema, material, tinta del rótulo
PAL = [('armpal', 'Felt.', 1), ('liquido', 'Milk.', 1), ('cristal', 'Porcelain.', 1), ('nubes', 'Cotton.', 1), ('clasico', 'Clay.', 0), ('neon', 'Enamel.', 0), ('aurora', 'Ice.', 0), ('abismo', 'Water.', 0), ('cosmos', 'Resin.', 0), ('alba', 'Moon rock.', 0), ('onix', 'Marble.', 0), ('solar', 'Lava.', 0)]
VIV = [('solar_d', 'Planets orbit.'), ('alba_d', 'Earth spins.'), ('cosmos_saturno', 'Moons circle.'), ('abismo_medusas', 'Jellyfish swim.')]
TM = [('cosmos', 'Cosmos'), ('solar', 'Solar System'), ('aurora', 'Aurora'), ('neon', 'Enamel'), ('abismo', 'Abyss'), ('onix', 'Onyx'), ('bunker', 'Bunker'), ('orbita', 'Vector'), ('clasico', 'Classic'), ('alba', 'Dawn'), ('nubes', 'Clouds'), ('liquido', 'Liquid'), ('cristal', 'Porcelain'), ('armpal', 'Armpal')]
@functools.lru_cache(40)
def foto(n): a = cv2.imread(P0 + n, -1).astype(np.float32) / 255; a = a if a.shape[2] == 4 else np.dstack([a, np.ones(a.shape[:2], np.float32)]); a[..., :3] *= a[..., 3:]; return a
@functools.lru_cache(8)
def serie(d, i): import glob; L = sorted(glob.glob(P0 + d + '/*.jpg')); return cv2.imread(L[max(0, min(len(L) - 1, i))]).astype(np.float32) / 255
@functools.lru_cache(20)
def muro(t, bl=0, k=1.): a = cv2.resize(foto('muro/' + t + '.png')[..., :3], (W, H)); a = cv2.resize(cv2.GaussianBlur(cv2.resize(a, (W // 4, H // 4)), (0, 0), bl), (W, H)) if bl else a; return a * k
def llena(a, z=1., dx=0, dy=0): h, w = a.shape[:2]; k = max(W / w, H / h) * z; return cv2.warpAffine(a[..., :3], np.float32([[k, 0, W / 2 - k * w / 2 + dx], [0, k, H / 2 - k * h / 2 + dy]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
@functools.lru_cache(6)
def mascara(w, h, r=56): m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255); return np.asarray(m).astype(np.float32)[..., None] / 255
def ventana(im, a, x0, y0, an, t, cy=1010, w=1000, h=900, sombra=.45):  # un trozo de la pantalla (en puntos de 842 x 360) en una tarjeta grande
    k = w / an * 842 / a.shape[1]; q = cv2.warpAffine(a[..., :3], np.float32([[k, 0, -x0 * w / an], [0, k, -y0 * w / an]]), (w, h), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); m = mascara(w, h); c = np.dstack([q * m, m]); u = rebote(t / .6); pega(im, c, w / W * (.84 + .16 * u), W / 2, cy + 120 * (1 - u), .05 * (1 - u), min(1, t / .15), sombra)
def velo(im, y1, k): y = np.arange(H, dtype=np.float32)[:, None, None]; im *= 1 - k * np.clip((y1 - y) / y1 * 1.6, 0, 1)
@functools.lru_cache(20)
def pildora(t, c, tc): f = letra(48, 800); w = int(f.getlength(t)) + 68; P = Image.new('RGBA', (w, 80)); d = ImageDraw.Draw(P); d.rounded_rectangle((0, 0, w - 1, 79), 40, fill=(*hexa(c), 255)); d.text((w / 2, 41), t, font=f, fill=(*hexa(tc), 255), anchor='mm'); a = np.asarray(P).astype(np.float32)[..., [2, 1, 0, 3]] / 255; a[..., :3] *= a[..., 3:]; return a
def pon_pildora(im, t, c, u, y, tc='#ffffff'): a = pildora(t, c, tc); u > 0 and pega(im, a, a.shape[1] / W * (.7 + .3 * rebote(u / .45)), W / 2, y, 0, min(1, max(0, u / .12)))
FU = [(3.0, 230, 560, '#ffd21f'), (3.35, 860, 470, '#8fd6ff'), (3.9, 520, 380, '#ff7ad9'), (4.5, 190, 430, '#7dffb0'), (4.9, 880, 620, '#ffb35c')]
def fuegos(im, b):  # cohetes de año nuevo
    L = np.zeros((H // 2, W // 2, 3), np.float32)
    for n, (b0, x, y, c) in enumerate(FU):
        s = b - b0
        if not 0 <= s < 2.4: continue
        R = np.random.default_rng(n); co = np.float32(hexa(c)[::-1]) / 255
        for j in range(70):
            a, v = R.uniform(0, 6.283), R.uniform(.35, 1) ** .6 * 300; f = 1 - math.exp(-s * 2.1); f2 = 1 - math.exp(-max(0, s - .12) * 2.1); p = [(x + math.cos(a) * v * g, y + math.sin(a) * v * g + 60 * q * q) for g, q in ((f, s), (f2, max(0, s - .12)))]
            k = max(0, 1 - s / 2.4) ** 1.3 * (.6 + .4 * math.sin(s * 30 + j)); cv2.line(L, *[(int(px / 2), int(py / 2)) for px, py in p], (co * k).tolist(), 2, cv2.LINE_AA)
    L = L + cv2.GaussianBlur(L, (0, 0), 7) * 1.8; im += cv2.resize(L, (W, H))
@functools.lru_cache(4)
def diez(): f = letra(1000, 800); P = Image.new('L', (W, 1000)); ImageDraw.Draw(P).text((W / 2, 500), '10', font=f, fill=255, anchor='mm'); return np.asarray(P).astype(np.float32)[..., None] / 255
@functools.lru_cache(2)
def relieve(): m = diez()[..., 0]; g = cv2.GaussianBlur(m, (0, 0), 14); dy = np.roll(g, 10, 0) - np.roll(g, -10, 0); dx = np.roll(g, 10, 1) - np.roll(g, -10, 1); return np.clip(-(dy + dx * .6), -1, 1)[..., None] * m[..., None]
def numero(im, t, esc, y):
    tx = muro(t); q = cv2.resize(tx[300:1600], (W, 1000)); q = q if q.mean() > .4 else np.clip(q * min(3.2, .42 / q.mean()) + .05, 0, 1); m = diez(); r = relieve(); q = np.clip(q * (1 - .45 * np.clip(-r, 0, 1)) + .6 * np.clip(r, 0, 1), 0, 1); pega(im, np.dstack([q * m, m]), esc, W / 2, y, sombra=.5)
def laminas(im, n, t, z=300):  # los iconos, en filas que se cruzan
    a = foto('ico_%s.png' % n); 
    for r in range(-1, 8):
        for c in range(-1, 6):
            i = (r * 11 + c * 3 + 5) % 39; ic = a[i // 8 * 224:i // 8 * 224 + 224, i % 8 * 224:i % 8 * 224 + 224]; x = (c * z + (t * 150 + r * 130) * (-1) ** r) % (z * 6) - z; y = 120 + r * z * .98; e = .9 * rebote((t + .5) / .5) if t < .1 else .9 + .05 * math.sin(t * 3 + r + c); pega_chico(im, ic, z * e, x, y)
def pega_chico(im, a, l, x, y):
    l = int(l); q = cv2.resize(a, (l, l), interpolation=cv2.INTER_CUBIC); np.clip(q, 0, 1, q); x0, y0 = int(x - l / 2), int(y - l / 2); X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W, x0 + l), min(H, y0 + l)
    if X1 <= X0 or Y1 <= Y0: return
    q = q[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; im[Y0:Y1, X0:X1] = im[Y0:Y1, X0:X1] * (1 - q[..., 3:]) + q[..., :3]
AV = (('Real PalOS screens. The foldable isn’t built yet.', 42, 700),)
def cuadro(f):
    b = f / 24; osc = True; q = 0
    if b < H0:  # 23:59 -> 00:00, en el reloj de PalOS
        n = b >= 3; s = b - 3; im = muro('cosmos', 9, .55).copy(); a = foto('ui/r_%d.png' % n); z = 4 * max(0, 1 - s / .5) ** 2 * n * 6; an = 332 - 7 * min(3, b) if not n else 842 - 516 * (1 - sal((s - 1.4) / 1)) if s > 1.4 else 326 - 14 * (1 - sal(s / .5)); lat = .012 * max(0, 1 - (b % 1) / .4) if not n else 0
        k = min(1, max(0, (an - 326) / 516)); hh = int(900 - 472 * k); ventana(im, a, 0, 4 * (1 - k), an * (1 - lat), b + .6, 1030 + z * math.sin(s * 40), h=hh)
        fuegos(im, b); rotulo(im, (('New year.', 190, 800),), NG_, b + .6, 330, 3.55, hal=.6); rotulo(im, (('New update.', 166, 800),), NG_, s, 330, hal=.6); tinte(im, '#ffffff', s, .45, .8)
    elif b < PA:  # el 10, hecho de cada tema
        t = b - H0; k = int(t * 2); j = ('armpal', 'liquido', 'cosmos', 'solar', 'clasico', 'aurora', 'neon', 'abismo')[k]; im = fondo('#04030b', '#2c2268').copy(); q = 20 * max(0, 1 - t / .5); e = 1.0 + .05 * max(0, 1 - (t * 2 % 1) / .5) + .5 * (1 - sal(t / .35)); numero(im, j, e, 1010); rotulo(im, (('PalOS', 230, 800),), NG_, t + .1, 400); rotulo(im, (('The biggest one yet.', 78, 700),), NG_, t - 1, 1465); tinte(im, '#8f6bff', t, .45, .8)
    elif b < IC:  # Pal, de qué está hecho
        t = b - PA; k = max(0, min(11, int(t - 2))) if t >= 2 else 0; s = t - 2 - k if t >= 2 else t; n, l, cl = PAL[k]; im = muro(n, 5, 1 if cl else .7).copy(); osc = not cl; co = NG_ if osc else TI
        if t < 2: u = rebote(t / .6); e, y, ap = .62 + .38 * u, 1010, 1
        else: d = math.exp(-s * 4.5) * math.cos(s * 15); e, y, ap = 1 + .02 * s, 1010, 1 + .13 * d
        a = foto('pal/%s.png' % n); h, w = a.shape[:2]; kk = W / w * e * 1.0; M = np.float32([[kk * ap, 0, W / 2 - kk * ap * w / 2], [0, kk / ap, y + 120 * (1 - 1 / ap) - kk / ap * h / 2]]); sh = np.zeros((H // 4, W // 4), np.float32); cv2.ellipse(sh, (W // 8, int(y + 400) // 4), (int(85 * ap), 13), 0, 0, 360, .5, -1); sh = cv2.resize(cv2.GaussianBlur(sh, (0, 0), 9), (W, H))[..., None]; im *= 1 - sh; c = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_CUBIC); np.clip(c, 0, 1, c); im *= 1 - c[..., 3:]; im += c[..., :3]
        if t < 2: rotulo(im, (('Pal got a', 120, 700), ('new body.', 190, 800)), co, t, 360)
        else: pon_pildora(im, 'Pal is now', '#14151c' if cl else '#ffffff', t - 1.95, 240, '#ffffff' if cl else '#14151c'); rotulo(im, ((l, 220 if len(l) < 8 else 186, 800),), co, s + .12, 395, hal=.5 if osc else 0)
        k == 11 and rotulo(im, (('Yes. Lava.', 84, 800),), NG_, s + .05, 1470, hal=.7)
    elif b < VI:  # iconos cosidos y de leche
        t = b - IC; g = t >= 3; s = t - 3 * g; n = ('armpal', 'liquido')[g]; im = muro(n, 2).copy(); laminas(im, n, s); osc = False; y = np.arange(H, dtype=np.float32)[:, None, None]; v = np.clip(1.35 - np.abs(y - 330) / 260, 0, 1) * .93; im = im * (1 - v) + v; v = np.clip(1.5 - np.abs(y - 1605) / 70, 0, 1) * .9; im = im * (1 - v) + v
        rotulo(im, ((('Every icon.', 110, 700), ('Stitched.', 200, 800)), (('Or poured,', 110, 700), ('like milk.', 200, 800)))[g], TI, s + .08, 335); tinte(im, '#38b6ff', s, .35, .6)
    elif b < FE:  # fondos vivos
        t = b - VI; k = int(t // 2); s = t - 2 * k; d, l = VIV[k]; im = llena(serie('vivo/' + d, int(s * 24)), 1.02 + .05 * s / 2 + .08 * (1 - sal(s / .5))); velo(im, 640, .5); pon_pildora(im, 'Live wallpapers', '#ffffff', t + .05, 225, TI); rotulo(im, ((l, 158 if len(l) < 15 else 138, 800),), NG_, s + .08, 370, hal=.6); tinte(im, '#ffffff', s, .3, .45); a = texto((('sped up', 40, 600),), NG_); pega(im, a, a.shape[1] / W, W / 2, 490, 0, .85)
    elif b < TE:  # cómo se mueve y qué sabe hacer
        t = b - FE
        if t < 3: s = t; im = muro('armpal', 10, .95).copy(); i = 36 + int(s * 21); u = s / 3; ventana(im, serie('ui/pal', min(101, i)), 842 - 372 - 60 * u, 20, 372, s + .05, h=860); osc = False; rotulo(im, (('Tap Pal.', 190, 800), ('He hops out to play.', 66, 700)), TI, s + .08, 350)
        elif t < 5: s = t - 3; im = muro('liquido', 10, .95).copy(); i = 1 + int(s * 24); ventana(im, serie('ui/musica', i), 0, 0, 842, s + .6, 815, 1000, 428); ventana(im, serie('ui/calc', max(1, i - 11)), 0, 0, 842, s + .35, 1285, 1000, 428); osc = False; rotulo(im, (('Apps', 110, 700), ('have weight.', 164, 800)), TI, s + .08, 360)
        elif t < 7: s = t - 5; im = muro('solar', 10, 1.).copy(); ventana(im, foto('ui/s_link1.png'), 13, 55, 500 - 12 * s, s, h=520, cy=960); rotulo(im, (('Your laptop?', 110, 700), ('Run it from here.', 124, 800)), NG_, s + .08, 350, hal=.6)
        else: s = t - 7; im = muro('nubes', 10, .95).copy(); ventana(im, foto('ui/s_pal1.png'), 0, 0, 842, s + .1, 815, 1000, 428); a = foto('pal/nubes.png'); u = rebote((s - .25) / .6); s > .25 and pega(im, a, .62 * u, W / 2, 1290 + 9 * math.sin(s * 7), .05 * math.sin(s * 5), 1, .25); osc = False; rotulo(im, (('Pal thinks now.', 148, 800), ('With the AI you pick.', 78, 700)), TI, s + .08, 360)
        tinte(im, '#ffffff', s, .3, .5)
    elif b < FI:  # los catorce, en el Armpal
        t = b - TE; k = min(13, int(t * 2)); s = t * 2 - k; n, l = TM[k]; cl = k >= 9; im = fondo(*(('#cfd6e6', '#ffffff') if cl else OS)).copy(); osc = not cl; pega(im, capa('y_' + n, 0), 1.04 + .05 * (1 - sal(s / .6)), W / 2, 1085, .02 * (-1) ** k * (1 - sal(s / .6)), sombra=.3 if cl else 0); rotulo(im, (('14 themes.', 190, 800),), NG_ if osc else TI, t + .1, 300, hal=.5 if osc else 0); a = texto((('%d. %s' % (k + 1, l), 84, 700),), NG_ if osc else TI); pega(im, a, a.shape[1] / W, W / 2, 445); tinte(im, '#8f6bff', t, .4, .75)
    else:
        t = b - FI; im = fondo(*OS).copy(); q = 14 * max(0, 1 - t / .5); pega(im, capa('abre', int(39 * min(1, t / 3.2))), 0.88 + .008 * t + .12 * (1 - sal(t / .8)), W / 2 + q * math.sin(t * 50), 1040 + q * math.cos(t * 41)); velo(im, 620, .5); rotulo(im, (('PalOS 10', 226, 800),), NG_, t + .05, 320, hal=.5); rotulo(im, (('New year, new brain.', 74, 700),), NG_, t - .8, 455, hal=.6); rotulo(im, (('Which Pal is yours?', 96, 800),), '#ffd21f', t - 2.6, 1465, hal=.9); tinte(im, '#8f6bff', t, .5, .85)
    a = texto(AV, NG_ if osc else TI); osc and pega(im, halo(AV), (a.shape[1] + 120) / W, W / 2, 1605, 0, .8); pega(im, a, a.shape[1] / W, W / 2, 1605); return (np.clip(im * (VIN if osc else 1) + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, TOT, 24)
