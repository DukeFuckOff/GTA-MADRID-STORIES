# Monta el edit: python edit.py <carpeta de tomas> <salida.mp4> [musica.wav]   ·   prueba: python edit.py <carpeta> hoja.jpg 0.5,2.1,…
# 1080x1920 a 60 fps y 180 BPM: un golpe son 20 fotogramas. Necesita opencv-python-headless, pillow, fonttools y brotli.
import sys, os, math, subprocess, numpy as np, cv2, functools; from PIL import Image, ImageDraw, ImageFont; from multiprocessing import Pool
cv2.setNumThreads(1); D = sys.argv[1] + '/'; W, H, FPS, G = 1080, 1920, 60, 20; NG = 46; AQUI = os.path.dirname(os.path.abspath(__file__))
F = D + '_letra.ttf'
if not os.path.exists(F): from fontTools.ttLib import TTFont; t = TTFont(AQUI + '/../gabarito.woff2'); t.flavor = None; t.save(F)
sal = lambda u, k=3: 1 - (1 - min(1, max(0, u))) ** k
ent = lambda u, k=3: min(1, max(0, u)) ** k
def rebote(u): u = min(1, max(0, u)); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2
@functools.lru_cache(64)
def letra(t, p=800):
    f = ImageFont.truetype(F, t)
    try: f.set_variation_by_axes([p])
    except OSError: pass
    return f
hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
@functools.lru_cache(200)
def cuantos(n): import glob, re; return max([0] + [int(re.search(r'_(\d+)\.png$', f)[1]) for f in glob.glob(D + n + '_*.png') if re.fullmatch(re.escape(D + n) + r'_\d+\.png', f)]) + 1
@functools.lru_cache(14)
def capa(n, i):  # toma con transparencia ya multiplicada, en BGR
    N = cuantos(n); i = max(0, min(N - 1, i)); f = '%s%s_%02d.png' % (D, n, i)
    if not os.path.exists(f): import glob; f = min(glob.glob(D + n + '_[0-9]*.png'), key=lambda q: abs(int(q[-7:-4].strip('_')) - i))  # en pruebas faltan fotogramas: el más cercano
    a = cv2.imread(f, -1); a = np.dstack([a, np.full(a.shape[:2], 255, np.uint8)]) if a.shape[2] == 3 else a; a = a.astype(np.float32) / 255; a[..., :3] *= a[..., 3:]; return a
def pega(im, a, esc=1., x=W / 2, y=H / 2, giro=0., op=1., sombra=0., aplasta=1.):  # centra la capa en x, y
    h, w = a.shape[:2]; k = W / w * esc; c, s = math.cos(giro) * k, math.sin(giro) * k; M = np.float32([[c * aplasta, -s, x - c * aplasta * w / 2 + s * h / 2], [s * aplasta, c, y - s * aplasta * w / 2 - c * h / 2]])
    q = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_CUBIC if k > 1 else cv2.INTER_AREA, borderMode=cv2.BORDER_CONSTANT)
    np.clip(q, 0, 1, q); q *= op
    if sombra: z = cv2.resize(q[..., 3], (W // 8, H // 8), interpolation=cv2.INTER_AREA); z = cv2.GaussianBlur(z, (0, 0), 7); z = cv2.warpAffine(z, np.float32([[1, 0, 0], [0, 1, 9]]), (W // 8, H // 8)); im *= 1 - sombra * cv2.resize(z, (W, H))[..., None]
    im *= 1 - q[..., 3:]; im += q[..., :3]; return im
@functools.lru_cache(40)
def fondo(a, b, cx=.5, cy=.42):  # degradado de b (centro) a a (bordes)
    y, x = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32); d = np.sqrt(((x / (W // 4) - cx) * .75) ** 2 + (y / (H // 4) - cy) ** 2) / .72; d = np.clip(d, 0, 1)[..., None]; d = d * d * (3 - 2 * d); A, B_ = [np.float32(hexa(c)[::-1]) / 255 for c in (a, b)]; return cv2.resize(B_ * (1 - d) + A * d, (W, H), interpolation=cv2.INTER_CUBIC)
@functools.lru_cache(60)
def texto(lin, col):  # lin: ((texto, tamaño, peso), …) -> capa ajustada
    L = [(t, letra(s, p)) for t, s, p in lin]; an = int(max(f.getlength(t) for t, f in L)) + 60; al = sum(int(f.size * 1.08) for _, f in L) + 50; im = Image.new('RGBA', (an, al), (*hexa(col), 0)); d = ImageDraw.Draw(im); y = 10
    for t, f in L: d.text((an / 2, y), t, font=f, fill=(*hexa(col), 255), anchor='ma'); y += int(f.size * 1.08)
    a = np.asarray(im).astype(np.float32)[..., [2, 1, 0, 3]] / 255; a[..., :3] *= a[..., 3:]; return a
@functools.lru_cache(40)
def halo(lin): a = np.pad(texto(lin, '#000000')[..., 3], 60); h = cv2.GaussianBlur(a, (0, 0), 16) * 1.1; h = np.clip(h, 0, 1); return np.dstack([np.zeros((*h.shape, 3), np.float32), h.astype(np.float32)])
def rotulo(im, lin, col, t, y=330, dur=99, x=W / 2, hal=0.):  # entra con golpe desde abajo; t en golpes
    if t < 0 or t > dur: return
    a = texto(lin, col); u = rebote(t / .55); o = min(1, t / .18) * min(1, (dur - t) / .15 if dur < 90 else 1); hal and pega(im, halo(lin), (a.shape[1] + 120) / W * (.86 + .14 * u), x, y + 46 * (1 - u) + 5, 0, o * hal); pega(im, a, a.shape[1] / W * (.86 + .14 * u), x, y + 46 * (1 - u), 0, o)
def tinte(im, col, t, n=.42, f=.9):  # flash de color que se apaga
    if 0 <= t < n: k = f * (1 - t / n) ** 1.5; im *= 1 - k; im += np.float32(hexa(col)[::-1]) / 255 * k
B = 1; NG_ = '#ffffff'; TI = '#14151c'
# (golpe, dura, toma, fondo, sombra, color del flash, texto)
C = [(8, 4, 'abre', ('#05040d', '#4b2f9e'), 0, '#8f6bff', [(0, 4, (('Introducing', 62, 500), ('Armpal', 190, 800)), NG_)]),
     (12, 2, 'cams', ('#04060c', '#1d2b57'), 0, '#ffffff', [(.05, 1, (('Three', 78, 500), ('cameras.', 150, 800)), NG_), (1, 1, (('And a', 78, 500), ('flash.', 150, 800)), NG_)]),
     (14, 2, 'puertos', ('#04100d', '#125c49'), 0, '#19d3a2', [(.05, 1, (('USB-A.', 160, 800),), NG_), (1, 1, (('And USB-C.', 160, 800),), NG_)]),
     (16, 2, 'sim', ('#d5dae6', '#ffffff'), .30, '#38b6ff', [(.05, 2, (('Yes, a real', 74, 500), ('SIM tray.', 160, 800)), TI)]),
     (18, 2, 'boton', ('#070510', '#3a2a78'), 0, '#ff3d5a', [(.05, 2, (('Actual', 74, 500), ('buttons.', 160, 800)), NG_)]),
     (20, 4, 'pliega', ('#d5dae6', '#ffffff'), .30, '#ffd21f', [(.05, 1.9, (('It folds.', 170, 800),), TI), (2, 2, (('It unfolds.', 170, 800),), TI)]),
     (28, 2, 'correa', ('#d5dae6', '#ffffff'), .30, '#38b6ff', [(.05, 2, (('Straps to', 74, 500), ('your arm.', 160, 800)), TI)]),
     (30, 2, 'bisagra', ('#04100d', '#0f5a4c'), 0, '#19d3a2', [(.05, 2, (('That', 74, 500), ('hinge.', 170, 800)), NG_)]),
     (32, 4, 'piezas', ('#0d0503', '#7a2f14'), 0, '#ff7a2f', [(.05, 4, (('Every', 74, 500), ('piece.', 180, 800)), NG_)]),
     (36, 4, 'final', ('#cfd6e6', '#ffffff'), .30, '#8f6bff', [(.05, 4, (('Your phone.', 130, 800), ('On your arm.', 130, 800)), TI)])]
TEMAS = [('cosmos', '#5a35c8'), ('aurora', '#0f8a5c'), ('solar', '#b8501c'), ('neon', '#8a1c9c'), ('orbita', '#2a4fb0'), ('nubes', '#3f8fd0'), ('armpal', '#2f9fe0'), ('liquido', '#5f86c8')]
# lo que se cuela por encima antes de un corte: golpe del corte, recorte, lado
CUELA = {12: ('cerrado', 1), 16: ('tema_armpal', -1), 20: ('canto', 1), 24: ('tema_cosmos', -1), 32: ('tema_solar', 1), 36: ('canto', -1)}
def marcador(b):  # la intro: gráfica de aura y carta de reverse
    im = fondo('#dfe5f1', '#ffffff').copy(); z = 1 + .05 * b / 8; tr = b - 5; P = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(P); giro = tr >= 0; mv = sal(tr / .7)
    d.text((70, 250), 'WHO HAS MORE', font=letra(58, 600), fill=(90, 98, 120, 255)); d.text((64, 306), 'AURA?', font=letra(190, 800), fill=(18, 20, 28, 255))
    k = 1 + b * .32; V = [('Your phone', '#f0365a', int(4210 * k + 90 * math.sin(b * 9))), ("Your friend's phone", '#ff9d1f', int(3650 * k + 140 * math.sin(b * 7 + 1))), ('The fridge', '#25b36b', int(1480 * k)), ('Armpal', '#6a45ff', 12)]
    mx = V[0][2] * 1.12
    for i, (n, c, v) in enumerate(V):
        fila = i
        if giro: fila = 3 * (1 - mv) if i == 3 else i + mv; v = int(12 + 999987 * sal(tr / 1.1, 4)) if i == 3 else int(v * (1 - mv) - (404 * mv if i == 0 else 0)) if i == 0 else int(v * (1 - .8 * mv))
        y = 640 + fila * 225; an = (16 + 640 * v / mx) if not (giro and i == 3) else 16 + 1300 * sal(tr / .8, 2); an = max(16, an); d.rounded_rectangle((64, y + 56, 64 + an, y + 146), 24, fill=(*hexa(c), 255)); d.text((70, y), n, font=letra(46, 700), fill=(40, 44, 58, 255)); s = f'{v:,}'
        if giro and i == 3: d.text((104, y + 101), s, font=letra(64, 800), fill=(255, 255, 255, 255), anchor='lm')
        else: d.text((64 + an + 22, y + 101), s, font=letra(56, 800), fill=(18, 20, 28, 255), anchor='lm')
    a = np.asarray(P).astype(np.float32)[..., [2, 1, 0, 3]] / 255; a[..., :3] *= a[..., 3:]; sx = sy = 0
    if giro and tr < .8: q = 26 * (1 - tr / .8) ** 2; sx, sy = q * math.sin(tr * 47), q * math.cos(tr * 39)
    pega(im, a, z, W / 2 + sx, H / 2 + sy - 20 * (z - 1))
    c0 = b - 4.35
    if 0 <= c0 < 2.3:
        c = carta(); u = min(1, c0 / .65); x = W + 300 + (430 - W - 300) * sal(u, 2); y = 700 + (1240 - 700) * ent(u, 1.4); r = -5.4 * (1 - sal(u, 2)) - .16 + (max(0, tr) * .1); e = (1.5 - .62 * ent(u, 2)) * c.shape[1] / W
        if c0 > 1.7: y += 1500 * ent((c0 - 1.7) / .6, 2); r += (c0 - 1.7) * 1.2
        pega(im, c, e, x, y, r, sombra=.28)
    tinte(im, '#8f6bff', tr, .5, .75)
    if b > 6.9: u = (b - 6.9) / 1.1; pega(im, capa('tema_cosmos', 0), .75 + .5 * ent(u, 2), W / 2 + 60 * (1 - u), H * (1.45 - .92 * sal(u, 2)), .35 * (1 - u), sombra=.4)
    return im
@functools.lru_cache(1)
def carta():  # carta de cambio de sentido, dibujo propio
    q = Image.new('RGBA', (560, 800)); d = ImageDraw.Draw(q); d.rounded_rectangle((6, 6, 554, 794), 60, fill=(255, 255, 255, 255)); d.rounded_rectangle((34, 34, 526, 766), 42, fill=(106, 69, 255, 255))
    for s in (0, 1):
        g = Image.new('RGBA', q.size); e = ImageDraw.Draw(g); e.line([(170, 470), (170, 330), (230, 260), (330, 260)], fill=(255, 255, 255, 255), width=58, joint='curve'); e.polygon([(318, 170), (318, 350), (432, 260)], fill=(255, 255, 255, 255)); q.alpha_composite(g if not s else g.rotate(180))
    a = np.asarray(q).astype(np.float32)[..., [2, 1, 0, 3]] / 255; a[..., :3] *= a[..., 3:]; return a
def cuela(im, b):
    for c, (n, l) in CUELA.items():
        t = b - (c - .8)
        if 0 <= t < .8: u = t / .8; pega(im, capa(n, 0), .34 + .42 * ent(u, 2.2), W / 2 + l * (620 - 560 * sal(u, 1.6)), H * (1.04 - .42 * sal(u, 1.7)), l * (1.5 * (1 - sal(u, 2)) + .1), sombra=.35)
def cuadro(f):
    b = f / G
    if b < 8: im = marcador(b)
    elif 24 <= b < 28:
        k = min(7, int((b - 24) * 2)); n, c = TEMAS[k]; t = (b - 24) * 2 % 1; im = fondo('#07070f', c).copy(); a = texto((('14 looks.', 210, 800),), NG_); u = rebote((b - 24) / .5); pega(im, a, a.shape[1] / W * (.85 + .15 * u), W / 2, 400 + 40 * (1 - u), op=min(1, (b - 24) * 6)); pega(im, capa('tema_' + n, 0), 1.06 + .07 * (1 - sal(t, 3)) + .01 * (b - 24), W / 2, H * .53)
        cuela(im, b)
    elif b >= 40:
        t = b - 40; a = capa('foto', 0); z = 1.0 + .16 * (1 - sal(t / 1.2, 3)) + .012 * t; im = np.zeros((H, W, 3), np.float32); pega(im, a, z, W / 2, H / 2); 
        s = np.ones((H, 1, 1), np.float32); s[:620, 0, 0] = np.linspace(.45, 1, 620); s[1330:, 0, 0] = np.linspace(1, .3, H - 1330); im *= s
        rotulo(im, (('Armpal', 230, 800),), NG_, t, 250); rotulo(im, (('Would you wear it?', 84, 700),), NG_, t - 1, 420); rotulo(im, (('3D design. The foldable isn’t built yet.', 46, 700),), NG_, t - .3, 1545)
        tinte(im, '#ffffff', t, .6, .85)
        if t > 5.55: im *= 1 - .9 * (t - 5.55) / .45  # enlaza con el principio
    else:
        g0, n, toma, fo, so, fl, tx = [c for c in C if c[0] <= b < c[0] + c[1]][0]; t = b - g0; im = fondo(*fo).copy()
        k = f / G - g0; fr = int(t / n * (40 if n == 4 else 20)); fr = int(6 * t if t < 1 else 6 + 14 * (t - 1)) if toma == 'cams' else fr; z = 1.02 + .16 * (1 - sal(t / .7, 3)) + .02 * t; mac = toma in ('cams', 'puertos', 'sim', 'boton', 'correa', 'bisagra'); q = 14 * max(0, 1 - (t % 2) / .4) ** 2 if t % 2 < .4 else 0
        if not mac:
            for t0, du, l, co in tx: rotulo(im, l, co, t - t0, 330, du)  # detrás del producto
        pega(im, capa(toma, fr), z, W / 2 + q * math.sin(t * 40), H * (.53 if mac else .56) + q * math.cos(t * 33), .035 * (1 - sal(t / .7)) * (1 if g0 % 4 else -1), sombra=so)
        if toma == 'cams':  # el flash dispara: destello en su sitio y luz por todo el cuadro
            u = t - 1
            if u >= 0: e = max(0, 1 - u / .7) ** 2; lx, ly = led(fr); im += e * np.float32([.9, .97, 1]) * destello(round(W / 2 + (lx - W / 2) * z), round(H * .53 + (ly - H / 2) * z))[..., None]
        if mac:
            y = np.ones((H, 1, 1), np.float32); osc = fo[1] != '#ffffff'; r = np.linspace(1, 0, 760, dtype=np.float32)[:, None, None] ** (1.3 if osc else .8) * (.8 if osc else .95); im[:760] = im[:760] * (1 - r) + (0 if osc else 1) * r
            for t0, du, l, co in tx: rotulo(im, l, co, t - t0, 360, du)
        tinte(im, fl, t, .42, .85); cuela(im, b)
    im = im * VIN + grano(f); return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)
def led(fr):  # dónde cae el flash en la toma de las cámaras: misma cámara que t_cams en tomas.py
    u = min(1, fr / 19); e = u * u * (3 - 2 * u) * .7 + u * .3; de = np.array([-60, 95, 175.]) * (1 - e) + np.array([-165, -60, 115.]) * e; a = np.array([-62, 4, 10.]) * (1 - u) + np.array([-66, 6, 10.]) * u
    z = a - de; z /= np.linalg.norm(z); x = np.cross(z, [0, 0, 1]); x /= np.linalg.norm(x); y = np.cross(x, z); q = np.array([-68.3, 22, 11.4]) - de; k = 75 / 36 * H / (q @ z); return W / 2 + k * (q @ x), H / 2 - k * (q @ y)
@functools.lru_cache(2)
def destello(cx, cy): y, x = np.mgrid[0:H, 0:W].astype(np.float32); d = np.hypot(x - cx, y - cy); r = 1.6 * np.exp(-d / 60) + .55 * np.exp(-d / 420); return r + .8 * np.exp(-np.abs(y - cy) / 5) * np.exp(-np.abs(x - cx) / 300)
y_, x_ = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]; VIN = (1 - .13 * np.clip(x_ ** 2 + y_ ** 2 - .5, 0, 2)).astype(np.float32)[..., None]
RU = [np.random.default_rng(i).normal(0, .011, (H, W, 1)).astype(np.float32) for i in range(5)]
def grano(f): return RU[f % 5]
def trozo(a):
    n, i, j = a; s = '%s_v%d.mp4' % (D, n); p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-threads', '1', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', s], stdin=subprocess.PIPE)
    for f in range(i, j): p.stdin.write(FN[0](f).tobytes())
    p.stdin.close(); assert p.wait() == 0; return s
FN = [cuadro]
def monta(fn, golpes, g=G):  # hoja de prueba (en golpes) o vídeo entero, según los argumentos; g: fotogramas por golpe
    FN[0] = fn
    if len(sys.argv) > 3 and not sys.argv[3].endswith('.wav'):
        T = [float(x) for x in sys.argv[3].split(',')]
        with Pool(4) as p: L = p.map(fn, [int(t * g) for t in T], 1)
        L = [cv2.resize(i, (270, 480), interpolation=cv2.INTER_AREA) for i in L]; c = 8; L += [np.zeros_like(L[0])] * (-len(L) % c); cv2.imwrite(sys.argv[2], np.vstack([np.hstack(L[i:i + c]) for i in range(0, len(L), c)]))
    else:
        N = int(golpes * g); Q = 8; T = [(k, N * k // Q, N * (k + 1) // Q) for k in range(Q)]
        with Pool(4) as p: L = p.map(trozo, T, 1)
        open(D + '_l.txt', 'w').write(''.join("file '%s'\n" % os.path.abspath(s) for s in L)); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', D + '_l.txt', '-i', sys.argv[3], '-t', '%.4f' % (N / FPS), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-13:TP=-2:LRA=11,lowpass=f=15500,alimiter=limit=0.7:level=false,alimiter=limit=0.7:level=disabled', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', sys.argv[2]], check=True); print(N / FPS)
if __name__ == '__main__': monta(cuadro, NG)
