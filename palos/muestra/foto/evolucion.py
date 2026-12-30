# De 1995 al Armpal: python evolucion.py <tomas e_* y h_gana> <salida> <musica.wav | golpes>. 150 BPM, 24 fotogramas por golpe, 3 golpes por móvil.
from edit import *
E_ = [('1995', 'The brick.', '#3b3323', '#d8c48f', .86), ('2000', 'Snake. That’s it.', '#12305e', '#8fc0f5', 1.08), ('2004', 'The flip.', '#5a1f57', '#f0a6dc', .80), ('2007', 'Thumb workout.', '#22262e', '#9aa6b8', 1.02), ('2012', 'Everything is an app.', '#0d5a5c', '#93ead9', .92), ('2020', 'The rectangle.', '#1c1f33', '#8b95c9', .80)]
def cuadro(f):
    b = f / 24
    if b < 18:
        k = int(b / 3); t = b - 3 * k; a, l, c0, c1, z = E_[k]; im = fondo(c0, c1).copy(); u = t / 3; n = 'e_' + a; pega(im, capa(n, int(round(u * 29))), z * (1.08 - .08 * sal(t / .8)), W / 2, 905, 0, 1, .45)
        if t < .18 or t > 2.84: im = cv2.blur(im, (90, 1))
        rotulo(im, ((a, 270, 800),), NG_, t + .12, 270, hal=.35); rotulo(im, ((l, 100, 700),), NG_, t - .35, 1462, hal=.5); tinte(im, c1, t, .3, .5)
    elif b < 24: t = b - 18; im = fondo('#05040d', '#4b2f9e').copy(); pega(im, capa('h_gana', int(min(39, t * 11))), 1.32 + .12 * (1 - sal(t)) + .006 * t, W / 2, 1010); rotulo(im, (('20??', 270, 800),), '#ffd21f', t, 270); rotulo(im, (('Your arm.', 120, 800),), NG_, t - 1.5, 1450, hal=.6); tinte(im, '#8b5cff', t, .5, .8)
    else:
        t = b - 24; im = fondo('#0b0a18', '#3a2f6e').copy()
        for k, (a, l, c0, c1, z) in enumerate(E_):
            s = t + .22 - .12 * k
            if s < 0: continue
            x, y = (200, 540, 880)[k % 3], (690, 1240)[k // 3]; e = rebote(s / .5); pega(im, capa('e_' + a, 14 + int(3 * math.sin(b * .8 + k))), (.46 if k else .42) * e * ((.92, 1.12, .92, 1.1, 1.02, .9)[k] / 1.05), x, y, 0, min(1, s / .15)); rotulo(im, ((a, 74, 800),), NG_, s - .1, y + 262, x=x, hal=.6)
        rotulo(im, (('Which one was', 124, 800), ('your first?', 124, 800)), NG_, t - .6, 270)
    rotulo(im, (('Made-up phones, 3D. The Armpal isn’t built yet.', 42, 700),), '#ffffff', 9, 1600, hal=.7); return (np.clip(im * VIN + grano(f), 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__': monta(cuadro, 31, 24)
