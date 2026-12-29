# Tráiler serio: python trailer.py <tomas del primer edit, h_gana, s_*, m_monta, giro_*> <salida> <musica.wav | golpes>. 100 BPM, 36 fotogramas por golpe.
from edit import *
CO = ['titanio', 'negro', 'rojo', 'azul', 'arena', 'claro']
def toma(im, n, v, z0=1., z1=1.05, x=0, y=0):  # v: 0-1 a lo largo del plano
    N = cuantos(n); i = v * (N - 1); pega(im, capa(n, int(i + .5)), z0 + (z1 - z0) * v, W / 2 + x, H / 2 + y)
NO, BL = ('#040408', '#1a1830'), ('#a3a8ba', '#f1f3f9')
P = [  # golpe, dura, fondo, dibujo(im, v, b), texto (golpe relativo, líneas, y), color
 (0, 5, NO, lambda im, v, b: pega(im, capa('s_calle', 0), 1.06 + .1 * v), [(.2, (('What if you never', 112, 700), ('had to hold it?', 112, 700)), 230)], NG_),
 (5, 5, NO, lambda im, v, b: toma(im, 'l_h_gana', min(1, v * 1.15), 1.22, 1.3), [(1.4, (('This is Armpal.', 134, 800),), 260)], NG_),
 (10, 4, BL, lambda im, v, b: toma(im, 'l_correa', v), [(.4, (('It straps to', 118, 700), ('your forearm.', 118, 700)), 1390)], TI),
 (14, 4, NO, lambda im, v, b: toma(im, 'l_bisagra', v), [(.4, (('It folds.', 134, 700),), 260)], NG_),
 (18, 3, NO, lambda im, v, b: toma(im, 'l_cams', v), [(.3, (('Three cameras.', 128, 700),), 1440)], NG_),
 (21, 3, NO, lambda im, v, b: toma(im, 'l_puertos', v), [(.3, (('Real ports.', 128, 700),), 1400)], NG_),
 (24, 4, ('#5d6b92', '#dbe4fb'), lambda im, v, b: toma(im, 'm_monta', .02 + .36 * v, 1, 1), [], NG_),
 (28, 6, None, None, [], NG_),
 (34, 6, None, None, [(.2, (('Morning to night.', 124, 700),), 250)], NG_),
 (40, 4, NO, None, [(.4, (('It doesn’t exist.', 124, 700),), 830), (1.9, (('Yet.', 230, 800),), 1040)], NG_),
 (44, 6, ('#05040d', '#3a2680'), lambda im, v, b: toma(im, 'l_h_gana', .55 + .45 * v, 1.2, 1.26, 0, 60), [(.3, (('Armpal', 220, 800),), 270), (1.6, (('Follow along.', 96, 700),), 1440)], NG_)]
SI = ['cocina', 'terraza', 'patio', 'bosque', 'gamer', 'noche']
def cuadro(f):
    b = f / 36; g, du, fo, fn, tx, co = [p for p in P if p[0] <= b][-1]; t = b - g; v = min(1, t / du)
    if g == 28: k = min(5, int(t)); q = CO[k]; im = fondo(*{'titanio': ('#9ea3b8', '#eef0f7'), 'negro': ('#0a0b10', '#4a4e60'), 'rojo': ('#8f2024', '#ff9d92'), 'azul': ('#174a9c', '#93c2ff'), 'arena': ('#a87a45', '#ffe6bf'), 'claro': ('#4b9c93', '#d6f7f0')}[q]).copy(); pega(im, capa('k_%s_a' % q, 0), 1.0 + .05 * (t % 1) + .02 * (1 - sal(t % 1 / .4)), W / 2, 980, 0, 1, .4); rotulo(im, (('Six colours.', 128, 700),), NG_, t + .3, 250, hal=.6)
    elif g == 34: k = min(5, int(t)); im = np.zeros((H, W, 3), np.float32); pega(im, capa('s_' + SI[k], 0), 1.06 + .06 * (t % 1)); im *= 1 - .45 * np.clip((560 - np.arange(H, dtype=np.float32)) / 560, 0, 1)[:, None, None]
    else: im = fondo(*fo).copy(); fn and fn(im, v, b)
    if g == 0: im *= 1 - .5 * np.clip((620 - np.arange(H, dtype=np.float32)) / 620, 0, 1)[:, None, None]; im *= sal((b + .5) / 1.2)
    if g == 40: im *= .25
    for t0, l, y in tx: rotulo(im, l, co, t - t0, y, du - t0 + .02 if g < 44 else 99, hal=.5 if co == NG_ else 0)
    a = du - t
    if g in (0, 5, 10, 14, 24, 40) and a < .22: im *= max(0, a / .22)  # fundido corto a negro entre planos lentos
    if g in (5, 10, 14, 18, 44) and t < .2: im *= t / .2
    rotulo(im, (('3D design. The foldable isn’t built yet.', 44, 700),), '#ffffff' if co == NG_ else '#3a3d4c', 9, 1595, hal=.7 if co == NG_ else 0); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 50, 36)
