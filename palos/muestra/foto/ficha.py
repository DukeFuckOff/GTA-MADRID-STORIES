# Ficha con nota: python ficha.py <tomas abre, cerrado, l_cams, l_puertos, m_monta, y_*, s_*, k_*> <salida> <musica.wav | golpes>. 150 BPM, 24 fotogramas por golpe.
# Las specs salen de la lista de componentes (despiece/piezas.js). Las notas son un cachondeo nuestro: el plegable no está fabricado, y el vídeo lo dice.
from edit import *
OS, CL = ('#05040d', '#4b2f9e'), ('#cfd6e6', '#ffffff'); YT = ['cosmos', 'aurora', 'neon', 'solar', 'nubes', 'orbita', 'liquido', 'abismo', 'bunker', 'onix', 'armpal', 'cristal']
E0, DE = 5, 3  # golpe en que empiezan las specs, golpes de cada una
SPEC = [  # categoría, dato, detalle, fondo, color del destello, toma, fotogramas, zoom, desplazamiento
 ('SCREEN', '7.6”', 'And it folds. Absolute cinema.', OS, '#8f6bff', 'abre', (4, 39), 1.02, (0, 210)),
 ('SCREEN 2', '5”', 'Another one outside. Why not.', ('#04060c', '#2b3f7a'), '#38b6ff', 'cerrado', (0, 0), 1.2, (0, 60)),
 ('CAMERAS', '3 × 13 MP', 'Plus a flash. Main character.', ('#120604', '#8a3a1a'), '#ffffff', 'l_cams', (14, 53), 1.05, (0, 120)),
 ('BRAIN', '8 cores', '5G. Wi-Fi 6E. Two fans. A unit.', ('#03110c', '#14634c'), '#19d3a2', 'm_monta', (56, 82), 1.5, (0, 40)),
 ('PORTS', 'USB-A', 'AND USB-C. Goated.', ('#070510', '#3a2a78'), '#ffd21f', 'l_puertos', (6, 50), 1.05, (0, 130)),
 ('OLD SCHOOL', 'SIM tray', 'And real buttons. We’re so back.', CL, '#38b6ff', 'm_monta', (147, 178), 1.12, (0, 110)),
 ('BATTERY', '2,200 mAh', 'Two batteries. All heart.', ('#1a0507', '#8a1f2a'), '#ff3d5a', 'm_monta', (22, 54), 1.6, (0, -40)),
 ('SOFTWARE', '14 themes', 'And Pal lives in it. He’s perfect.', ('#07070f', '#5a35c8'), '#ff7ad9', None, None, 1.06, (0, 150))]
U0, DU = E0 + DE * len(SPEC), 2
USO = [('cocina', 'Recipes.', 'Hands full? Fine.'), ('calle', 'Maps.', 'Just look at your arm. Genius.'), ('gamer', 'Games.', 'Double screen. Double aura.'), ('patio', 'Homework.', 'Allegedly.'), ('bosque', 'Hikes.', 'It can’t fall out of a pocket.'), ('noche', 'Bedtime.', 'One more video.')]
N0, DN = U0 + DU * len(USO), 2
NOTA = [('Screen', 10.0), ('Cameras', 9.5), ('Power', 9.7), ('Battery', 9.0), ('Ports', 10.0), ('Comfort', 9.8), ('Not dropping it', 10.0), ('Aura', 9999)]
FI = N0 + 1 + DN * len(NOTA) + 1; TOT = FI + 9
color = lambda n: '#ffb300' if n > 10 else '#22c07a' if n >= 8.5 else '#7bbf2e' if n >= 7 else '#f5a623' if n >= 5.5 else '#f0365a'
def capa_pil(P): a = np.asarray(P).astype(np.float32)[..., [2, 1, 0, 3]] / 255; a[..., :3] *= a[..., 3:]; return a
@functools.lru_cache(20)
def pildora(t, c, tc='#ffffff'): f = letra(50, 800); w = int(f.getlength(t)) + 72; P = Image.new('RGBA', (w, 84)); d = ImageDraw.Draw(P); d.rounded_rectangle((0, 0, w - 1, 83), 42, fill=(*hexa(c), 255)); d.text((w / 2, 43), t, font=f, fill=(*hexa(tc), 255), anchor='mm'); return capa_pil(P)
def pon_pildora(im, t, c, u, y, tc='#ffffff'): a = pildora(t, c, tc); pega(im, a, a.shape[1] / W * (.7 + .3 * rebote(u / .45)), W / 2, y, 0, min(1, max(0, u / .12)))
def velo(im, y1, k, abajo=False): y = np.arange(H, dtype=np.float32)[:, None, None]; im *= 1 - k * (np.clip((y - (H - y1)) / y1 * 1.6, 0, 1) if abajo else np.clip((y1 - y) / y1 * 1.6, 0, 1))
def tabla(im, b):  # las notas, una a una
    t = b - N0; P = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(P); d.rounded_rectangle((44, 420, 1036, 1500), 56, fill=(255, 255, 255, 255))
    for i, (n, v) in enumerate(NOTA):
        s = t - 1 - DN * i; y = 462 + 127 * i
        if s < -.1 and i: d.rounded_rectangle((84, y + 66, 744, y + 90), 12, fill=(232, 235, 243, 255)); d.text((84, y + 2), n, font=letra(50, 700), fill=(178, 184, 200, 255)); continue
        k = sal(s / 1.0, 3) if s > 0 else 0; x = v * k; au = v > 10; c = hexa(color(v)); d.text((84, y + 2), n, font=letra(50, 800), fill=(20, 21, 28, 255)); d.rounded_rectangle((84, y + 66, 744, y + 90), 12, fill=(232, 235, 243, 255)); x > .3 and d.rounded_rectangle((84, y + 66, 84 + (66 * x if not au else 1100 * k), y + 90), 12, fill=(*c, 255))
        g = 1 + .16 * max(0, 1 - s / .5) if s > 0 else 1; w, h = 78 * g, 44 * g; cx, cy = 850, y + 56; d.rounded_rectangle((cx - w, cy - h, cx + w, cy + h), 26 * g, fill=(*(hexa('#ff4f1f') if au else c), 255)); d.text((cx, cy + 2), '%d' % x if au else '10' if x >= 9.95 else '%.1f' % x, font=letra(int((50 if au else 60) * g), 800), fill=(255, 255, 255, 255), anchor='mm')
    e = sal(t / .7); pega(im, capa_pil(P), 1, W / 2, H / 2 + 900 * (1 - e), .06 * (1 - e), sombra=.3)
AV = (('Planned specs. Scores by us. Yes, we’re biased.', 42, 700), ('The foldable isn’t built yet.', 42, 700))
def cuadro(f):
    b = f / 24; osc = True; q = 0
    if b < E0:  # entrada: el móvil y la nota dando vueltas
        im = fondo(*OS).copy(); pega(im, capa('abre', int(8 + b * 6)), 1.16 + .14 * (1 - sal((b + .3) / 1.1)), W / 2, H * .56); rotulo(im, (('Armpal', 210, 800), ('Full specs. Zero humility.', 74, 700)), NG_, b + .5, 215, E0 + .4)
        r = ((f // 3 * 37 + 64) % 100) / 10; a = pildora('Score: %.1f / 10' % r if b < E0 - 1 else 'Score: ? / 10', '#ffd21f', '#14151c'); pega(im, a, a.shape[1] / W * 1.35, W / 2, 1440, .02 * math.sin(b * 6))
    elif b < U0:
        k = int((b - E0) // DE); t = b - E0 - DE * k; ca, da, de, fo, fl, to, fr, z, (dx, dy) = SPEC[k]; im = fondo(*fo).copy(); osc = fo is not CL; co = NG_ if osc else TI; q = 14 * max(0, 1 - t / .4) ** 2; zz = z + .14 * (1 - sal(t / .7)) + .02 * t; x, y = W / 2 + dx + q * math.sin(t * 40), H / 2 + dy + q * math.cos(t * 33)
        if to: v = fr[0] + (fr[1] - fr[0]) * min(1, t / DE); pega(im, capa(to, int(v)), zz, x, y, .03 * (1 - sal(t / .7)) * (-1) ** k, sombra=0 if osc else .3)
        else: j = min(len(YT) - 1, int(t / DE * len(YT))); pega(im, capa('y_' + YT[j], 0), zz, x, y)
        if osc: velo(im, 760, .8)
        else: y_ = np.clip((760 - np.arange(H, dtype=np.float32)) / 760 * 1.6, 0, 1)[:, None, None] * .9; im = im * (1 - y_) + y_
        pon_pildora(im, ca, fl if fl != '#ffffff' else '#ff7a2f', t + .1, 215, TI if fl in ('#ffd21f', '#ffffff', '#19d3a2', '#38b6ff', '#ff7ad9') else NG_); rotulo(im, ((da, 200 if len(da) < 9 else 176, 800),), co, t, 370, hal=.7 if osc else 0); rotulo(im, ((de, 60, 700),), co, t - .35, 512, hal=.8 if osc else 0); tinte(im, fl, t, .4, .8)
    elif b < N0:
        k = int((b - U0) // DU); t = b - U0 - DU * k; s, l, l2 = USO[k]; im = np.zeros((H, W, 3), np.float32); pega(im, capa('s_' + s, 0), 1.07 + .10 * (1 - sal(t / .6)) + .03 * t); velo(im, 760, .72); pon_pildora(im, 'WHAT FOR?', '#6a45ff', b - U0 + .1, 215); rotulo(im, ((l, 200 if len(l) < 9 else 180, 800),), NG_, t + .05, 370, hal=.9); rotulo(im, ((l2, 64, 700),), NG_, t - .25, 512, hal=.95); tinte(im, '#ffffff', t, .3, .55)
    elif b < FI:
        t = b - N0; k = int((t - 1) // DN); s = (t - 1) % DN; ma = NOTA[k][1] if 0 <= k < len(NOTA) else 9; im = fondo('#0b0720', '#6a45ff').copy(); q = 16 * max(0, 1 - s / .5) * (2.2 if ma > 10 else ma == 10) * (t > 1); rotulo(im, (('The verdict.', 150, 800),), NG_, t + .1, 285); tabla(im, b)
        if ma > 10 and k == 7: rotulo(im, (('Off the charts.', 58, 800),), '#e08a00', t - 15.5, 1380, x=500, hal=0)
        if q: im = cv2.warpAffine(im, np.float32([[1, 0, q * math.sin(s * 45)], [0, 1, q * math.cos(s * 37)]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
        tinte(im, '#ffffff', t, .4, .7)
    else:
        t = b - FI; im = fondo(*OS).copy(); v = 10 * sal(t / 1.2, 4) if t < 1.5 else 11; q = 18 * max(0, 1 - abs(t - 1.5) / .4); pega(im, capa('abre', 39), 1.0 + .012 * t + .1 * (1 - sal(t / .8)), W / 2 + q * math.sin(t * 50), 1090 + q * math.cos(t * 41)); velo(im, 620, .55); a = texto((('%.1f' % v if v < 9.95 else '%d' % round(v), 380 if v < 10.5 else 470, 800),), '#ffd21f'); pega(im, a, a.shape[1] / W * (1 + .07 * max(0, 1 - abs(t - 1.5) / .4)), W / 2 - 120, 380); a = texto((('/10', 130, 800),), NG_); pega(im, a, a.shape[1] / W, W / 2 + 330, 455); rotulo(im, (('Who’s giving it less?', 88, 800),), NG_, t - 2.6, 1455, hal=.9); tinte(im, '#8f6bff', t, .5, .85); tinte(im, '#ffd21f', t - 1.5, .5, .8)
    a = texto(AV, NG_ if osc else TI); osc and pega(im, halo(AV), (a.shape[1] + 120) / W, W / 2, 1605, 0, .8); pega(im, a, a.shape[1] / W, W / 2, 1605); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, TOT, 24)
