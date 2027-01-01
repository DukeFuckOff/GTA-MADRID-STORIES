# Música y efectos de los edits, hechos desde cero: python musica.py salida.wav [edit|oscuro|colores]
import numpy as np, os, sys, wave
SR = 48000; R = np.random.default_rng(7)
def pista(bpm, golpes):  # prepara las variables de una canción nueva
    global B, N, mix, sec, duck; B = SR * 60 // bpm; N = golpes * B + SR // 4; mix = np.zeros((N, 2)); sec = np.zeros((N, 2)); duck = np.ones(N)
def pon(t, x, v=1, pan=0, bus=None):
    i = int(t * B); b = mix if bus is None else bus; x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * v * min(1, 1 - pan); b[i:i + len(x), 1] += x * v * min(1, 1 + pan)
T = lambda s: np.arange(int(s * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filtro(x, a, b): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.clip((f - a * .8) / (a * .2 + 1), 0, 1) * np.clip((b * 1.2 - f) / (b * .2), 0, 1), len(x))
def bombo(): t = T(.32); f = 48 + 170 * np.exp(-t * 38); return np.tanh(3.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)) + filtro(R.normal(size=len(t)), 2500, 9000) * np.exp(-t * 260) * .5
def bajo(m, s, a=None):  # 808 saturado, con deslizamiento
    t = T(s); f = hz(m) * np.ones(len(t)) if a is None else hz(m + (a - m) * np.clip((t / s - .45) * 4, 0, 1)); w = np.sin(2 * np.pi * np.cumsum(f) / SR); x = np.tanh(5 * w * np.exp(-t * 2.2)); return x * np.minimum(1, t * 400) * np.minimum(1, (s - t) * 80)
def cencerro(m, s=.3): t = T(s); x = sum(np.sign(np.sin(2 * np.pi * hz(m) * k * t)) for k in (1, 1.504)) * .5; return filtro(x, 500, 7000) * (np.exp(-t * 11) * .8 + np.exp(-t * 60) * .6)
def palma(): t = T(.24); e = np.exp(-t * 22) + sum(np.exp(-np.abs(t - d) * 700) * .7 for d in (.0, .011, .023)); return filtro(R.normal(size=len(t)), 900, 8500) * e * .9
def plato(s=.05, g=80): t = T(s); return filtro(R.normal(size=len(t)), 7500, 14500) * np.exp(-t * g)
def aire(s, sube=True): t = T(s); u = t / s; x = R.normal(size=len(t)); lo, hi = filtro(x, 250, 1200), filtro(x, 2000, 9000); e = u ** 2.2 if sube else (1 - u) ** 2; return (lo * (1 - e) + hi * e) * e * np.minimum(1, (s - t) * 200)
def golpe(): t = T(1.4); return np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 7)) / SR)) * np.exp(-t * 2.8) + filtro(R.normal(size=len(t)), 300, 6000) * np.exp(-t * 5) * .55
def clic(f=2600, g=300): t = T(.05); return (np.sin(2 * np.pi * f * t) * .5 + filtro(R.normal(size=len(t)), 1500, 9000)) * np.exp(-t * g)
def obturador(): x = np.zeros(int(.16 * SR)); a = clic(1900, 220); x[:len(a)] += a; i = int(.07 * SR); x[i:i + len(a)] += a * .8; return x
def stab(ns, s): t = T(s); x = sum(((hz(n) * d * t + p) % 1 * 2 - 1) for n in ns for d, p in ((1, 0), (1.006, .3), (.994, .7))) / len(ns) / 3; return filtro(x, 200, 5200) * np.exp(-t * 5)
def agacha(b, hondo=.25, largo=.42):  # el bombo aparta lo demás
    i = int(b * B); m = B // 2; e = np.clip(np.arange(m) / (B * largo), 0, 1) ** .7; duck[i:i + m] = np.minimum(duck[i:i + m], (hondo + (1 - hondo) * e)[:max(0, N - i)])
def capa_(ns, s, corte=900, v=.3, sube=.3):  # colchón de sierras desafinadas
    t = T(s); x = sum(((hz(n) * d * t + p) % 1 * 2 - 1) for n in ns for d, p in ((1, 0), (1.004, .3), (.997, .7), (2.003, .1))) / len(ns) / 4; return filtro(x, 60, corte) * np.minimum(1, t / (s * sube)) * np.minimum(1, (s - t) / .4) * v
def piano(m, s=2.5): t = T(s); return sum(np.sin(2 * np.pi * hz(m) * k * t * (1 + .0004 * k * k)) * np.exp(-t * (1.6 + k * .9)) / k ** 1.4 for k in range(1, 9)) * np.minimum(1, t * 300)
def lata(m, s=.18): t = T(s); return np.sin(2 * np.pi * hz(m) * t + 2.2 * np.sin(2 * np.pi * hz(m) * 2 * t) * np.exp(-t * 25)) * np.exp(-t * 16)
def cierra(sal, eco=.1):
    global mix; mix += sec * duck[:, None]; e = np.zeros_like(mix); d = B * 3 // 4; e[d:] = sec[:-d, ::-1] * eco; e[2 * d:] += sec[:-2 * d] * eco * .5; mix += e * duck[:, None]
    x = np.tanh(mix * .95); x = np.stack([filtro(x[:, c], 25, 15500) for c in (0, 1)], 1); n = int(.12 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; x *= .8 / np.abs(x).max()
    w = wave.open(sal, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); print(N / SR)
def edit():
    pista(180, 46)
    GR = [29, 29, 32, 27]
    # intro: marcador que sube, y la carta
    for k in range(5):
        pon(k, bombo(), .35); pon(k, stab([53, 56, 60], .3), .28); [pon(k + j / 3, clic(900 + 130 * (k * 3 + j), 160), .22, pan=(-1) ** j * .4) for j in range(3)]
    pon(4.4, aire(.2), .3); pon(5, golpe(), .75); pon(5, clic(500, 60), .7); [pon(5 + i * .25, cencerro(72 + (0, 3, 7, 12)[i % 4] + 12 * (i // 4), .2), .3) for i in range(8)]
    pon(5.2, aire(.93), .75); [pon(7 + i / 6, palma(), .15 + i * .07) for i in range(5)]
    # drop
    D = 8
    for c in range(8):
        b = D + c * 4; g = GR[c // 2 % 4]; brk = c == 6
        for q in ([0, 1.5, 2, 3.5] if c % 2 == 0 else [0, .75, 2, 2.75, 3.5]) if not brk else [0, 2]: pon(b + q, bombo(), .95); i = int((b + q) * B); e = np.clip(np.arange(B // 2) / (B * .42), 0, 1) ** .7; duck[i:i + B // 2] = np.minimum(duck[i:i + B // 2], .25 + .75 * e[:N - i])
        pon(b, bajo(g, 1.5 * B / SR), .62, bus=sec); pon(b + 1.5, bajo(g, .5 * B / SR), .55, bus=sec); pon(b + 2, bajo(g, 2 * B / SR, g + (12 if c % 2 else 3)), .6, bus=sec)
        for q in (1, 3): pon(b + q, palma(), .55)
        for q in range(8): pon(b + q / 2, plato(), .2 + .08 * (q % 2), pan=.25 * (-1) ** q)
        if c % 2: [pon(b + 3 + j / 6, plato(.03, 140), .2) for j in range(6)]
        M = [(0, 65), (.75, 65), (1.5, 68), (2, 65), (2.75, 63), (3.25, 60)] if c % 2 == 0 else [(0, 65), (.75, 72), (1.5, 70), (2, 68), (2.5, 65), (3, 63), (3.5, 60)]
        for q, m in M: pon(b + q, cencerro(m + (12 if c >= 4 and q in (.75, 2) else 0)), .34, pan=.15, bus=sec); pon(b + q, cencerro(m, .22), .1, pan=-.6, bus=sec)
        pon(b, stab([g + 24, g + 31, g + 36], .6), .22, bus=sec)
    for b in (8, 24): pon(b, golpe(), .7); pon(b, plato(1.2, 3.5), .28)
    # cada corte: un soplo que llega justo al golpe; y los sonidos del aparato
    for b in (12, 14, 16, 18, 20, 24, 28, 30, 32, 36, 40): pon(b - .75, aire(.25), .34, pan=(-1) ** (b // 2) * .3)
    for b, f in ((13, obturador), (13.5, obturador)): pon(b, f(), .6)
    pon(16.15, clic(1500, 90), .6); [pon(18 + q, clic(1100, 170), .65) for q in (.3, .8, 1.3)]; pon(20.9, clic(420, 60), .7); pon(23, clic(700, 90), .5); [pon(24 + i / 2, obturador(), .32) for i in range(8)]; [pon(32 + i * .18, clic(700 + 160 * i, 140), .4) for i in range(7)]
    # cierre
    pon(40, golpe(), .95); pon(40, stab([53, 56, 60, 65], 1.8), .5); pon(40, bajo(29, 1.6), .5); [pon(40 + q, cencerro(m, .5), .3) for q, m in ((0, 77), (1, 72), (2, 68), (3, 65))]; pon(43.6, aire(.8), .3)
    cierra(sys.argv[1])

def oscuro():  # 90 BPM: 11 golpes a oscuras, uno de silencio y 10 abierto
    pista(90, 22); acc = [(0, (41, 53, 60, 63)), (4, (37, 49, 56, 65)), (8, (39, 51, 58, 62))]
    for b, c in acc: pon(b, capa_(c, min(4, 11 - b) * B / SR + .3, 700 + 60 * b, .75, .35), .55); pon(b, capa_([c[0] - 12], min(4, 11 - b) * B / SR + .3, 200, 1, .1), .7)
    for b, m in ((0, 72), (1.5, 68), (2.5, 67), (4, 77), (5.5, 72), (6.5, 68), (8, 79), (9, 77), (9.5, 75), (10, 74)): pon(b, piano(m), .5, pan=.2, bus=sec); pon(b, piano(m - 12), .22, pan=-.2, bus=sec)
    for b in range(0, 11): pon(b, bombo(), .22 + .03 * b); pon(b + .28, bombo(), .12 + .02 * b)
    for b in (0, 2.75, 5.5, 8.25): pon(b, golpe(), .42); pon(max(0, b - .5), aire(.35), .3 if b else 0)
    pon(8, aire(3 * B / SR), .8); [pon(9 + i / 4, plato(.04, 120), .1 + .03 * i) for i in range(8)]; pon(10.1, clic(900, 80), .5)
    b = 12; pon(b, golpe(), 1); pon(b, golpe(), .6, pan=.3); pon(b, plato(2.2, 1.8), .35); pon(b, stab([41, 53, 60, 65, 68], 2.4), .8)
    for c, (g, ac) in enumerate(((29, (53, 60, 65, 68)), (25, (49, 56, 65, 68)), (27, (51, 58, 63, 67)))):
        b = 12 + 4 * c; du = min(4, 22 - b); pon(b, capa_(ac, du * B / SR, 3200, 1, .02), .62, bus=sec); pon(b, bajo(g, 1.7 * B / SR), .55, bus=sec)
        for q in range(du):
            if q % 2 == 0: pon(b + q, bombo(), .95); agacha(b + q)
            else: pon(b + q, palma(), .6)
            if q % 4 == 2: pon(b + q + .5, bombo(), .8); agacha(b + q + .5); pon(b + q, bajo(g, 1.2 * B / SR, g + 3), .5, bus=sec)
            [pon(b + q + k / 4, plato(), .16 + .1 * (k == 2), pan=.3 * (-1) ** k) for k in range(4)]
        for q, m in ((0, 77), (.75, 80), (1.5, 84), (2, 82), (3, 80), (3.5, 79)):
            if q < du: pon(b + q, piano(m, 1.4), .42, pan=.25, bus=sec); pon(b + q, lata(m, .3), .18, pan=-.3, bus=sec)
    cierra(sys.argv[1], .22)
def colores():  # 150 BPM, alegre y saltarín: 32 golpes y 2 de cola
    pista(150, 34); GR = [33, 29, 36, 31]; AC = [(57, 60, 64, 67), (53, 57, 60, 64), (60, 64, 67, 71), (55, 59, 62, 67)]
    for c in range(8):
        b = 4 * c; g, ac = GR[c % 4], AC[c % 4]; corta = c == 5
        for q in (0, 1, 2, 2.67, 3.33) if not corta else (0, 2): pon(b + q, bombo(), .85); agacha(b + q, .3, .35)
        for q in (1, 3): pon(b + q, palma(), .5)
        for q in range(8): pon(b + q / 2, plato(), .14 + .16 * (q % 2), pan=.2)
        for q, du in ((0, .5), (.67, .4), (1.5, .4), (2.33, .5), (3.33, .4)): pon(b + q, stab([n + 12 for n in ac], .35), .42, bus=sec); pon(b + q, bajo(g, du * B / SR), .5, bus=sec)
        for q, m in ((0, 0), (.5, 2), (1, 3), (1.67, 2), (2, 1), (2.67, 3), (3, 2), (3.5, 0)): pon(b + q, lata(ac[m] + 24), .3, pan=.35 * (-1) ** int(q * 2), bus=sec)
        if c: pon(b - .5, aire(.2), .28)
    for b in (0, 12, 24): pon(b, golpe(), .55); pon(b, plato(1, 4), .22)
    [pon(q, clic(700 + 90 * q, 110), .3) for q in range(12)]; [pon(12 + q, obturador(), .35) for q in range(12)]
    pon(32, golpe(), .9); pon(32, bombo(), .9); pon(32, stab([57, 64, 69, 72, 76], 1), .7); pon(32, bajo(33, .7), .5); cierra(sys.argv[1], .14)
def encaje(tam=1.):  # una pieza que entra en su sitio: chasquido, cuerpo y un poco de metal
    t = T(.3); return clic(1500 / tam, 120 / tam)[:0].sum() + filtro(R.normal(size=len(t)), 1200, 9000) * np.exp(-t * 170) * .9 + np.sin(2 * np.pi * (150 / tam) * t) * np.exp(-t * 26 / tam) * .9 + sum(np.sin(2 * np.pi * f / tam * t) for f in (2310, 3740, 5210)) / 3 * np.exp(-t * 34) * .28
def monta():  # 120 BPM: cada encaje es una nota del ritmo; a los 16 golpes se enciende
    pista(120, 22); gr = [33, 33, 29, 31]; G1 = [(1, 1.3), (2, 1.6), (3, .8), (3.5, .7), (4, .8), (4.5, .6), (5, .5), (5.5, 1.2), (6, 1), (6.25, .5), (6.5, .5), (6.75, .45), (7, .45), (7.25, .4), (7.5, .4), (7.75, .5), (8, 1.3), (9, 1.7), (10, .6), (10.5, .7), (11, .4), (11.25, .4), (11.5, .4), (11.75, .3), (12, 1.7), (13, 1.3), (14, 1.1), (14.5, 1.1)]
    for b, k in G1: pon(b - .02, encaje(k), .5 + .25 * min(1, k), pan=.25 * math_s(b)); pon(b - .22, aire(.1), .2)
    pon(0, capa_((57, 60, 64, 69), 8 * B / SR, 900, 1, .05), .4, bus=sec); pon(8, capa_((53, 57, 60, 65), 4 * B / SR, 1200, 1, .1), .42, bus=sec); pon(12, capa_((55, 59, 62, 67), 4 * B / SR, 2200, 1, .3), .5, bus=sec)
    for b in range(16):
        if b >= 1: pon(b, bombo(), .3 + .03 * b); agacha(b, .5)
        [pon(b + k / 4, plato(.03, 150), .06 + .006 * b, pan=.3 * (-1) ** k) for k in range(4)]
        if b >= 6 and b % 2: pon(b, palma(), .3)
        pon(b + .5, lata((69, 72, 76, 72, 69, 72, 77, 76)[b % 8], .2), .2, pan=.3, bus=sec); b >= 4 and pon(b + .75, lata((76, 79, 81, 79)[b % 4], .2), .15, pan=-.3, bus=sec); pon(b, bajo(gr[b // 4], .8 * B / SR), .28 if b > 1 else 0, bus=sec)
    pon(14.6, aire(1.35 * B / SR), .8); [pon(15 + i / 6, palma(), .1 + .05 * i) for i in range(5)]
    pon(16, golpe(), 1); pon(16, plato(2, 2), .3)
    for c, (g, ac) in enumerate(((33, (57, 60, 64, 69, 76)), (29, (53, 57, 60, 69, 77)))):
        b = 16 + 4 * c
        for q in range(4 if c == 0 else 2):
            pon(b + q, bombo(), .95); agacha(b + q); pon(b + q + .5, plato(.09, 35), .3); q % 2 and pon(b + q, palma(), .55); pon(b + q, bajo(g, .45 * B / SR), .5, bus=sec); pon(b + q + .5, bajo(g + 12, .4 * B / SR), .4, bus=sec)
            for k in (0, .75, 1.5) if q % 2 == 0 else (.25,): pon(b + q + k, stab([n + 12 for n in ac], .4), .5, bus=sec)
            pon(b + q + .5, lata(ac[(q * 2 + 1) % 5] + 24, .25), .28, pan=.3, bus=sec)
    cierra(sys.argv[1], .18)
import math; math_s = lambda b: math.sin(b * 2.3)
def chip(m, s=.12, w=.25): t = T(s); return ((hz(m) * t % 1 < w) * 2. - 1) * np.exp(-t * 14) * .5
def puno(): t = T(.28); return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(70 + 240 * np.exp(-t * 45)) / SR) * np.exp(-t * 15)) + filtro(R.normal(size=len(t)), 700, 7000) * np.exp(-t * 45) * .9
def pelea():  # 150 BPM, de máquina recreativa
    pista(150, 31); gr = [28, 28, 31, 26]; esc = (0, 3, 5, 6, 7, 10)
    for c in range(7):
        b = 4 * c; g = gr[c % 4]
        for q in range(4):
            if 21 <= b + q < 22: continue
            pon(b + q, bombo(), .8); agacha(b + q, .4); q % 2 and pon(b + q, palma(), .5)
            for k in range(4): pon(b + q + k / 4, bajo(g + (12 if k == 3 else 0), .22 * B / SR), .42, bus=sec); pon(b + q + k / 4, plato(.04, 110), .12 + .1 * (k == 2), pan=.25)
            for k in range(4): pon(b + q + k / 4, chip(g + 36 + esc[(q * 3 + k * 2 + c) % 6] + (12 if (q + k) % 3 == 0 else 0)), .2, pan=.4 * (-1) ** k, bus=sec)
        pon(b, stab([g + 24, g + 31, g + 36], .4), .35, bus=sec)
    pon(0, golpe(), .8); pon(0, puno(), .8); [pon(1.4 + k * .12, chip(64 + 5 * k, .2, .5), .4) for k in range(3)]
    for r, w in ((3, 1), (6, 1), (9, 1), (12, 1), (15, 0), (18, 0)):
        pon(r, golpe(), .3); pon(r - .25, aire(.1), .3); pon(r + 1.5, puno(), 1); pon(r + 1.5, clic(2100, 60), .3); [pon(r + 1.65 + k * .1, chip((76, 83, 88)[k] if w else (60, 56, 49)[k], .16, .5), .4) for k in range(3)]
    pon(21, aire(B / SR * .98), .9); pon(22, golpe(), 1); pon(22, puno(), 1); pon(22, puno(), .6, pan=.5); [pon(22.6 + k * .2, chip(60 - 4 * k, .3, .5), .3) for k in range(5)]
    for k, m in enumerate((64, 64, 64, 67, 71, 76)): pon(24 + k * .33, chip(m, .4, .5), .45); pon(24 + k * .33, stab([m, m + 4, m + 7], .4), .4)
    pon(24, golpe(), .8); pon(28, golpe(), .7); pon(28, stab([52, 59, 64, 68, 71], 1.2), .7); pon(28, bajo(28, 1), .5); cierra(sys.argv[1], .1)
def pov():  # 120 BPM, sintetizadores cálidos
    pista(120, 27); AC = [(57, 60, 64, 67, 71), (53, 57, 60, 64, 67), (48, 55, 60, 64, 71), (55, 59, 62, 66, 69)]; gr = [33, 29, 36, 31]
    for c in range(7):
        b = 4 * c; ac, g = AC[c % 4], gr[c % 4]; du = min(4, 27 - b)
        if du <= 0: break
        pon(b, capa_(ac, du * B / SR + .2, 1500 + 250 * c, 1, .06), .5, bus=sec)
        for q in range(du):
            if b + q >= 26: break
            pon(b + q, bombo(), .6 if c else .45); agacha(b + q, .35); q % 2 and pon(b + q, palma(), .36); [pon(b + q + k / 4, plato(.035, 120), .07 + .1 * (k == 2), pan=.3) for k in range(4)]
            for k in (0, .5, .75): pon(b + q + k, bajo(g + (12 if k == .75 else 0), .3 * B / SR), .34, bus=sec)
            for k in range(4): pon(b + q + k / 4, lata(ac[(q + k * 2) % 5] + 12, .2), .17, pan=.45 * (-1) ** k, bus=sec)
        if c >= 1:
            for q, m in ((0, 4), (1.5, 3), (2.5, 2), (3, 3)):
                if q < du: pon(b + q, piano(ac[m] + 12, 1.6), .42, pan=-.15, bus=sec)
    for k in range(1, 8): pon(2 * k - .3, aire(.17), .42, pan=.3 * (-1) ** k); pon(2 * k, obturador(), .3)
    [pon(16 + k / 2, obturador(), .42) for k in range(8)]; pon(18, aire(B / SR * 2), .6); pon(0, golpe(), .4); pon(20, golpe(), .95); pon(20, plato(2, 2), .28); pon(23, golpe(), .5); cierra(sys.argv[1], .2)
def bucle():  # 100 BPM: la canción da la vuelta sin costura, con un tono que siempre sube (Shepard)
    global mix, sec, duck
    NB = 24; pista(100, NB * 2); GR = [33, 33, 36, 31, 33, 38]; AC = [(57, 60, 64, 71), (57, 62, 64, 69), (55, 60, 64, 67), (55, 59, 62, 69), (57, 60, 65, 69), (57, 62, 66, 69)]
    for v in range(2):
        for c in range(6):
            b = v * NB + 4 * c; pon(b, capa_(AC[c], 4 * B / SR + .15, 1700, 1, .05), .42, bus=sec)
            for q in range(4):
                pon(b + q, bombo(), .7); agacha(b + q, .3); q % 2 and pon(b + q, palma(), .42)
                for k in (0, .5, .75): pon(b + q + k, bajo(GR[c] + (12 if k == .5 else 0), .34 * B / SR), .36, bus=sec)
                for k in range(4): pon(b + q + k / 4, plato(.04, 110), .1 + .1 * (k == 2), pan=.3); pon(b + q + k / 4, lata(AC[c][(q + k) % 4] + 12 * ((q + k) % 3), .2), .16, pan=.45 * (-1) ** k, bus=sec)
            pon(b + 3, aire(B / SR), .3); pon(b, golpe(), .35)
    n = NB * B; t = np.arange(2 * n) / n; oc = 8; sh = np.zeros(2 * n)
    for o in range(oc): p = (o + 2 * t) % oc; sh += np.sin(2 * np.pi * np.cumsum(27.5 * 2 ** p) / SR) * np.exp(-((p - 3.6) / 1.35) ** 2)  # dos octavas por vuelta
    mix[:2 * n] += (sh * .16)[:, None]
    mix += sec * duck[:, None]; x = np.tanh(mix * .95); x = np.stack([filtro(x[:, c], 25, 15500) for c in (0, 1)], 1); x = x[n:2 * n]; m = int(.004 * SR); x *= .8 / np.abs(x).max()
    w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); print(len(x) / SR)
def ola():  # 120 BPM: cada pliegue suena
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from olas import EV, SOLO, FIN
    pista(120, 32); N_ = (60, 63, 65, 67, 70, 72)
    for g, q, a in EV: p = (-.35, .35)[q % 2]; pon(g, encaje(.6), .34, pan=p); pon(g, lata(N_[q] + (12 if a else 0), .3), .42, pan=p, bus=sec); a and pon(g, piano(N_[q], 1.2), .22, pan=p, bus=sec)
    for b in range(6, 28):
        if b < 22: pon(b, bombo(), .7 if b >= 10 else .5); agacha(b, .4)
        b % 2 and b >= 10 and b < 22 and pon(b, palma(), .4); [pon(b + k / 4, plato(.035, 120), .1 + .08 * (k == 2), pan=.2) for k in range(4) if b >= 10]
        g = (36, 36, 39, 34)[b // 4 % 4]; [pon(b + k, bajo(g + (12 if k == .75 else 0), .3 * B / SR), .4, bus=sec) for k in (0, .75)]
    for j, (g, q) in enumerate(SOLO): pon(g, encaje(1.), .8); pon(g, bombo(), .9); agacha(g, .35); pon(g, stab([N_[q] - 12, N_[q], N_[(q + 2) % 6] + 12], .5), .6, bus=sec); pon(g, lata(N_[q] + 12, .4), .5, bus=sec); pon(g + .55, encaje(.7), .6); pon(g + .55, lata(N_[(q + 3) % 6], .3), .35, bus=sec); pon(g + .55, palma(), .35)
    pon(21.5, aire(B / SR * .5), .5); pon(FIN - 1, aire(B / SR), .5); pon(FIN, golpe(), .9); pon(FIN + .75, stab([48, 55, 60, 63, 67, 70], 1.6), .7); pon(FIN + .75, bajo(36, 1.2), .5); cierra(sys.argv[1], .22)
def que():  # 120 BPM: intriga con reloj, y respuesta; el primer golpe se quita, como en la imagen
    global mix, sec, duck
    pista(120, 23); gr = [33, 33, 29, 32]
    for b in range(13):
        pon(b, clic(2400, 120), .5, pan=-.2); pon(b + .5, clic(1700, 140), .4, pan=.2); b >= 2 and pon(b, bajo(gr[b // 4 % 4], .7 * B / SR), .4 + .02 * b, bus=sec); b >= 6 and (pon(b, bombo(), .5 + .03 * b), agacha(b, .4))
        for k in range(4 if b >= 8 else 2): pon(b + k / (4 if b >= 8 else 2), lata((69, 72, 76, 75)[(b + k) % 4] + (12 if b >= 10 else 0), .2), .14 + .01 * b, pan=.4 * (-1) ** k, bus=sec)
        not b % 2 and pon(b, piano((57, 60, 64, 63, 57, 60, 68)[b // 2], 1.8), .4, bus=sec)
    pon(10.4, aire(3 * B / SR), .8); pon(13.4, golpe(), 1.); pon(13.4, plato(1.6, 3), .3); AC = [(57, 60, 64, 69), (53, 57, 60, 67), (48, 55, 64, 67)]
    for c in range(3):
        b = 14 + 3 * c; pon(b, stab([n for n in AC[c]] + [AC[c][0] - 12], 1.4), .7, bus=sec); pon(b, capa_(AC[c], 3 * B / SR, 2200, 1, .05), .5, bus=sec)
        for q in range(3): pon(b + q, bombo(), .8); agacha(b + q, .3); pon(b + q + .5, palma(), .36); [pon(b + q + k, bajo((33, 29, 36)[c], .3 * B / SR), .42, bus=sec) for k in (0, .5)]; [pon(b + q + k / 4, lata(AC[c][(q + k) % 4] + 12, .2), .22, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]
    mix, sec, duck = mix[B:], sec[B:], duck[B:]; cierra(sys.argv[1], .2)
def platano():  # 120 BPM: xilófono tonto, y un golpe por cada cosa que cae
    pista(120, 19); me_ = (72, 76, 79, 76, 77, 74, 71, 74); g = (48, 48, 43, 43)
    for b in range(19):
        if b in (11,): continue
        pon(b, bajo(g[b // 2 % 4] - 12, .35 * B / SR), .4, bus=sec); pon(b + .5, stab([60, 64, 67], .2), .3, bus=sec); [pon(b + k / 2, lata(me_[(2 * b + k) % 8], .25), .4, pan=.2 * (-1) ** k, bus=sec) for k in (0, 1)]; b % 2 and pon(b, palma(), .3); pon(b + .5, plato(.05, 90), .2)
    for k, (h, m) in enumerate(((3, 1.3), (6, .9), (7, .6), (8, .5), (9, .6), (10, .8))): t = T(.42); x = np.sin(2 * np.pi * np.cumsum(1500 - 900 * t / .42) / SR) * .22 * np.minimum(1, t * 30); pon(h - .84, x, .5, pan=.2); pon(h, bombo(), min(1, m)); pon(h, encaje(m), .7); pon(h + .75, encaje(.4), .3)
    pon(10, golpe(), .7); pon(10, cencerro(60, .5), .4); pon(12, golpe(), .5); pon(18, stab([48, 60, 64, 67, 72], .8), .8); cierra(sys.argv[1], .12)
def trailer():  # 100 BPM: piano, colchón y un crescendo; silencio en «no existe» y vuelta
    pista(100, 50); AC = [(57, 60, 64, 71), (53, 57, 60, 67), (48, 55, 64, 67), (55, 59, 62, 69)]; gr = (33, 29, 36, 31); f = lambda b: min(1, .3 + b / 34)
    for c in range(12):
        b = 4 * c; ac = AC[c % 4]
        if b >= 40 and b < 44: continue
        pon(b, capa_(ac, 4 * B / SR + .4, 700 + 1500 * f(b) * (b >= 5), 1, .15), .35 + .3 * f(b), bus=sec); pon(b, bajo(gr[c % 4], 3.6 * B / SR), .28 + .16 * f(b), bus=sec)
        for k, q in enumerate((0, 1.5, 2.5, 3)): pon(b + q, piano(ac[(k * 3 + c) % 4] + 12, 2.4), .5, pan=.25 * (-1) ** k, bus=sec)
        if b >= 16:
            for q in range(4): pon(b + q, bombo(), .35 + .4 * f(b - 8)); agacha(b + q, .55); b >= 28 and q % 2 and pon(b + q, palma(), .35); [pon(b + q + k / 4, lata(ac[(q + k) % 4] + 12, .22), .1 + .1 * f(b - 10), pan=.4 * (-1) ** k, bus=sec) for k in range(4)]; b >= 24 and [pon(b + q + k / 4, plato(.04, 110), .1, pan=.3) for k in range(4)]
    for b in (5, 10, 14, 18, 21, 24, 28, 34): pon(b, golpe(), .3 + .3 * f(b)); pon(b - .6, aire(.6 * B / SR), .3)
    [pon(28 + k, encaje(.7), .35) for k in range(6)]; [pon(34 + k, obturador(), .4) for k in range(6)]
    pon(38, aire(2 * B / SR), .7); pon(40, golpe(), .8); pon(40.4, piano(57, 3), .6); pon(41.9, piano(64, 3), .7); pon(41.9, piano(69, 3), .5); pon(43, aire(B / SR), .8); pon(44, golpe(), 1); pon(44, plato(2.4, 1.6), .3); pon(48, stab([45, 57, 60, 64, 71], 1.4), .5); pon(48, piano(69, 1.4), .6); cierra(sys.argv[1], .3)
def boing(m, s=.3, k=9): t = T(s); return np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + .5 * t / s + .06 * np.sin(2 * np.pi * k * t))) / SR) * np.exp(-t * 7) * np.minimum(1, t * 200)
def voz(L, s=.11):  # Pal habla: silabeo sintético
    x = []
    for m in L: t = T(s); f = hz(m) * (1 + .08 * np.sin(np.pi * t / s)); p = 2 * np.pi * np.cumsum(f) / SR; x.append((np.sin(p) + .45 * np.sin(2 * p) + .2 * np.sin(3 * p)) * np.sin(np.pi * t / s) ** .6)
    return np.concatenate(x)
def pal():  # 120 BPM, travieso: pizzicato y pasos
    pista(120, 20); me_ = (60, 0, 63, 0, 67, 66, 63, 0); g = (36, 36, 41, 43)
    for b in range(20):
        if 9.4 < b < 12.6 or b == 15: continue
        for k in range(2):
            m = me_[(2 * b + k) % 8]
            if m: pon(b + k / 2, lata(m + 12, .2), .42, pan=.2, bus=sec); pon(b + k / 2, lata(m, .2), .25, pan=-.2, bus=sec)
        pon(b, bajo(g[b // 4 % 4], .3 * B / SR), .34, bus=sec); pon(b + .5, clic(1800, 130), .25); b % 2 and pon(b, clic(900, 60), .35)
    pon(1, boing(72), .8); pon(.95, chip(84, .1), .2)
    for h, m in ((1.9, 60), (4.2, 64), (5.2, 65), (13.5, 60)): pon(h, bombo(), .55); pon(h, boing(m, .2, 14), .35)
    for h in (3.6, 4.6, 8.6, 12.6, 14.2): pon(h - .05, boing(67 + h % 3, .28), .5)
    pon(2.4, voz([72, 76]), .3); pon(2.95, voz([74, 71]), .3); pon(5.9, voz([67, 65, 62], .14), .4); pon(8.7, aire(.4), .5); pon(9.45, golpe(), .7); pon(9.45, clic(500, 40), .5); pon(10.1, voz([79, 84], .16), .7); pon(11.3, voz([76, 79, 77]), .35)
    pon(14.95, golpe(), .5); pon(14.95, boing(55, .5, 6), .6); [pon(15.4 + k * .12, chip(72 + 4 * k, .14, .5), .25) for k in range(4)]; pon(19, stab([48, 60, 63, 67], .6), .6, bus=sec); cierra(sys.argv[1], .14)
def ciudad():  # 120 BPM: grave, de película, con golpe al verse entero
    pista(120, 19); AC = [(57, 60, 64, 69), (53, 57, 60, 65), (50, 57, 62, 65), (52, 56, 59, 64)]; gr = (33, 29, 26, 28)
    for c in range(5):
        b = 4 * c; ac = AC[c % 4]; f = min(1, .35 + b / 14); du = min(4, 19 - b); pon(b, capa_(ac, du * B / SR + .3, 600 + 1800 * f, 1, .2), .35 + .3 * f, bus=sec)
        for q in range(du):
            pon(b + q, bajo(gr[c % 4], .8 * B / SR), .3 + .2 * f, bus=sec)
            if b + q >= 4: pon(b + q, bombo(), .4 + .4 * f); agacha(b + q, .5)
            if b + q >= 8: q % 2 and pon(b + q, palma(), .42)
            for k in range(4): pon(b + q + k / 4, lata(ac[(q + k) % 4] + (12 if k % 2 else 0), .2), .10 + .14 * f, pan=.4 * (-1) ** k, bus=sec)
    pon(3.4, aire(3.4 * B / SR), .6); pon(4.4, stab([33, 40, 45], 1.6), .5); pon(6.8, golpe(), .8); pon(7.4, aire(2 * B / SR), .7); pon(9.4, golpe(), 1); pon(9.4, stab([33, 45, 52, 57, 60, 64], 1.8), .9); pon(9.4, plato(2, 2), .3); pon(13, golpe(), .5); [pon(13 + 1.5 * k, piano((76, 72, 69, 64)[k], 2), .5, bus=sec) for k in range(4)]; cierra(sys.argv[1], .25)
def evolucion():  # 150 BPM: cada época con su sonido
    pista(150, 31); g = (31, 31, 34, 29); ME = (67, 70, 74, 72)
    for e in range(6):
        b = 3 * e; pon(b, golpe(), .4); b and pon(b - .35, aire(.14), .5)
        for q in range(3):
            pon(b + q, bombo(), .7); agacha(b + q, .4); pon(b + q + .5, plato(.05, 90), .25)
            for k in range(2 if e < 2 else 4):
                v = ME[(q + k + e) % 4]; h = b + q + k / (2 if e < 2 else 4)
                pon(h, chip(v + 12, .1, .5) * .9 if e < 2 else lata(v + 12, .16) if e < 4 else stab([v, v + 3], .16), .32 if e < 4 else .4, pan=.3 * (-1) ** k, bus=sec)
            e >= 1 and pon(b + q, bajo(g[e % 4], .4 * B / SR), .4, bus=sec)
        e >= 2 and pon(b + 1.5, palma(), .45)
    [pon(.3 + .14 * k, chip((76, 74, 67, 69)[k], .12, .5), .25) for k in range(4)]; pon(17, aire(B / SR), .8); pon(18, golpe(), 1); pon(18, plato(2, 2), .3)
    for b in range(18, 31):
        if b < 30: pon(b, bombo(), .8); agacha(b, .3); b % 2 and pon(b, palma(), .5); [pon(b + k, bajo((31, 34, 27, 29)[(b - 18) // 4 % 4], .3 * B / SR), .45, bus=sec) for k in (0, .5, .75)]; [pon(b + k / 4, lata(ME[(b + k) % 4] + 12, .2), .3, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]; not b % 2 and pon(b, stab([55, 58, 62, 67], .5), .5, bus=sec)
    [pon(24 + .12 * k, encaje(.5), .4) for k in range(6)]; pon(30, stab([43, 55, 58, 62, 67], .9), .9); cierra(sys.argv[1], .15)
def domino():  # 120 BPM: cada ficha suena, cada vez más agudo; silencio y golpe en la última
    pista(120, 18); D0, DT = 14, 4.6; h = lambda f: f / 15; es = (0, 3, 5, 7, 10); pon(0, capa_((45, 52, 57), 7.6 * B / SR, 700, 1, .3), .45)
    for k in range(22): m = 57 + es[k % 5] + 12 * (k // 5) - (12 if k > 14 else 0); b = h(D0 + DT * (k + .92)); pon(b, encaje(.5 + .02 * k), .55, pan=-.5 + k / 24); pon(b, lata(m, .35), .35 + .01 * k, pan=-.4 + k / 28)
    ch = h(D0 + DT * 21.98); pon(ch - 3, aire(3 * B / SR), .5); pon(ch, golpe(), 1); pon(ch, puno(), .9); pon(ch + 1.2, clic(1500, 40), .4); pon(ch + 1.25, aire(.35), .4); AC = [(57, 60, 64, 69), (53, 57, 60, 65), (48, 55, 64, 67)]
    for q in range(9):
        b = 9 + q; c = q // 3; ac = AC[c]; pon(b, bombo(), .8); agacha(b, .3); pon(b + .5, palma(), .4); [pon(b + k, bajo((33, 29, 36)[c], .3 * B / SR), .42, bus=sec) for k in (0, .5)]; [pon(b + k / 4, lata(ac[(q + k) % 4] + 12, .2), .26, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]; not q % 3 and pon(b, stab(ac, .9), .6, bus=sec)
    pon(9, plato(1.8, 2.5), .3); cierra(sys.argv[1], .2)
def rasga(s=.12): t = T(s); return filtro(R.normal(size=len(t)), 2500, 7000) * np.sin(np.pi * t / s) ** .7 * (.6 + .4 * np.sin(2 * np.pi * 37 * t))
def boceto():  # 120 BPM: lápiz, luego se va llenando
    pista(120, 15); AC = [(57, 64, 69), (53, 60, 69), (48, 55, 64), (55, 62, 67)]
    for k in range(13): pon(k * .25 + .03 * (k % 3), rasga(.09 + .03 * (k % 3)), .3, pan=.3 * (-1) ** k)
    for b in range(15):
        ac = AC[b // 4 % 4]; not b % 1 and pon(b, piano(ac[b % 3] + 12, 1.8), .45, pan=.1, bus=sec); pon(b + .5, piano(ac[(b + 1) % 3], 1.4), .28, bus=sec)
        if b >= 3: pon(b, bajo((33, 29, 36, 31)[b // 4 % 4], .8 * B / SR), .4, bus=sec); pon(b, bombo(), .55 if b < 7 else .8); agacha(b, .4)
        if b >= 5: [pon(b + k / 4, plato(.04, 110), .12 + .1 * (k == 2), pan=.2) for k in range(4)]; b % 2 and pon(b, palma(), .42)
        if b >= 7 and b < 14: [pon(b + k / 4, lata(ac[(b + k) % 3] + 24, .2), .24, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]
    for h in (3.2, 5.5): pon(h - .1, aire(.42), .7); pon(h + .05, golpe(), .4)
    pon(5.9, encaje(1.), .6); pon(6.2, aire(1.2 * B / SR), .7); pon(7.4, golpe(), 1); pon(7.4, stab([45, 57, 60, 64, 69], 1.6), .9); pon(7.4, plato(2, 2), .3); pon(14, stab([45, 57, 64, 69], .8), .7); cierra(sys.argv[1], .22)
def temas():  # 150 BPM, disco: un acorde nuevo por tema
    pista(150, 29); FI = 21; RA = (57, 60, 62, 55, 57, 53, 55, 60, 60, 62, 64, 57, 65, 67)
    for b in range(29):
        if b == 28: break
        pon(b, bombo(), .8); agacha(b, .3); pon(b + .5, plato(.07, 60), .35); b % 2 and pon(b, palma(), .45); r = RA[min(13, int(b / 1.5))] - 24 if b < FI else (33, 33, 36, 31)[(b - FI) // 2 % 4]; [pon(b + k / 4, bajo(r + (12 if k % 2 else 0), .2 * B / SR), .34, bus=sec) for k in range(4)]
    for k, r in enumerate(RA): pon(1.5 * k, stab([r, r + (3 if k < 8 else 4), r + 7, r + 12], .5), .75, bus=sec); pon(1.5 * k, lata(r + 24, .3), .35, bus=sec); pon(1.5 * k + .75, stab([r, r + 7, r + 12], .2), .4, bus=sec); k and pon(1.5 * k - .2, aire(.08), .35); pon(1.5 * k, encaje(.6), .35)
    pon(FI - 1, aire(B / SR), .6); pon(FI, golpe(), .9); [pon(FI + .07 * k, clic(1500 + 120 * k, 120), .35) for k in range(14)]; [pon(FI + 1 + k * .5, lata((69, 72, 76, 79)[k % 4], .25), .35, pan=.3 * (-1) ** k, bus=sec) for k in range(12)]; pon(28, stab([45, 57, 60, 64, 69], .8), .9); cierra(sys.argv[1], .15)
def tapa():  # 120 BPM: Pal contento, sospecha, silencio y el estallido
    pista(120, 18); me_ = (60, 64, 67, 72, 69, 67, 64, 62)
    for b in range(3): [pon(b + k / 2, lata(me_[(2 * b + k) % 8] + 12, .2), .42, pan=.2 * (-1) ** k, bus=sec) for k in (0, 1)]; pon(b, bajo((36, 41, 43)[b], .3 * B / SR), .34, bus=sec); pon(b + .02, boing(67 + 2 * b, .28), .4); pon(b + .6, bombo(), .4)
    pon(3.2, voz([71, 69], .13), .4); pon(4.4, voz([69, 72, 74], .1), .45)
    for h in (3.75, 4.75): pon(h, rasga(.3) * .6, .4); pon(h, chip(48, .3, .4), .12)
    for k in range(5): pon(3.6 + k * .5, clic(700, 60), .3)
    pon(5.45, aire(.42), .8); pon(6.3, golpe(), 1); pon(6.3, puno(), .7); pon(6.32, boing(43, .5, 5), .6); pon(6.6, clic(500, 40), .4)
    pon(7.6, clic(2200, 200), .3); pon(8.1, clic(2200, 200), .3); pon(8.6, rasga(.45) * .5, .4); pon(9.6, clic(900, 60), .4)
    pon(10.15, chip(84, .08, .5), .25); pon(10.45, chip(84, .08, .5), .25); pon(10.8, voz([60, 58], .18), .4)
    pon(11.5, boing(72, .6, 6), 1); pon(11.5, golpe(), .7); pon(12.7, bombo(), .6)
    for b in range(12, 18):
        if b < 17: pon(b, bombo(), .65); b % 2 and pon(b, palma(), .4); [pon(b + k / 2, lata(me_[(2 * b + k) % 8] + 12, .2), .42, pan=.2 * (-1) ** k, bus=sec) for k in (0, 1)]; pon(b, bajo((36, 41, 43, 36, 43)[b - 12], .3 * B / SR), .4, bus=sec)
    pon(12.9, voz([76, 79, 84], .1), .5); pon(17, stab([48, 60, 64, 67, 72], .7), .8); cierra(sys.argv[1], .14)
def bolas():  # 120 BPM: gotas al azar en la misma escala, subida y golpe en 8,4
    pista(120, 18); es = (0, 2, 4, 7, 9); AC = [(60, 64, 67, 71), (57, 60, 64, 67), (53, 57, 60, 64), (55, 59, 62, 67)]
    for c in range(5): b = 4 * c; du = min(4, 18 - b); pon(b, capa_(AC[c % 4], du * B / SR + .3, 700 + 250 * c, 1, .2), .32, bus=sec)
    b = 0.
    while b < 8.1: pon(b, lata(72 + es[R.integers(5)] + 12 * R.integers(2), .3), .16 + .025 * b, pan=R.uniform(-.7, .7), bus=sec); pon(b, clic(1400 + 900 * R.random(), 160), .22, pan=R.uniform(-.7, .7)); b += .34 - .028 * b + .06 * R.random()
    for q in range(2, 8): pon(q, bombo(), .4 + .05 * q); pon(q, bajo((36, 33, 29, 31)[q // 4], .6 * B / SR), .4, bus=sec); agacha(q, .4)
    pon(6.4, aire(2 * B / SR), .7); [pon(7.4 + k / 8, palma(), .16 + .04 * k) for k in range(8)]; pon(8.4, golpe(), 1); pon(8.4, puno(), .7); pon(8.4, plato(2, 2), .3); pon(8.4, stab([36, 48, 60, 64, 67, 71], 1.4), .8)
    for q in range(9, 18):
        if q == 17: break
        ac = AC[(q // 4) % 4]; pon(q, bombo(), .8); agacha(q, .3); q % 2 and pon(q, palma(), .45); [pon(q + k, bajo(ac[0] - 24, .25 * B / SR), .42, bus=sec) for k in (0, .5, .75)]; [pon(q + k / 4, lata(ac[(q + k) % 4] + 12, .22), .28, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]; pon(q + .5, plato(.06, 70), .3)
    pon(17, stab([48, 60, 64, 67, 72], .7), .8); cierra(sys.argv[1], .22)
def materiales():  # 120 BPM: golpe cada dos tiempos con un sonido por material
    pista(120, 20); RA = (57, 53, 60, 55, 57, 62, 60)
    for b in range(19):
        r = (RA[b // 2] if b < 14 else (57, 53, 60)[(b - 14) // 2]) - 24; pon(b, bombo(), .8); agacha(b, .3); pon(b + .5, plato(.06, 70), .3); b % 2 and pon(b, palma(), .5); [pon(b + k, bajo(r, .22 * B / SR), .42, bus=sec) for k in (0, .5, .75)]; [pon(b + k / 4, lata(r + 36 + (0, 7, 12, 3)[k], .2), .2, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]
    for k, r in enumerate(RA): b = 2 * k; pon(b, stab([r - 12, r, r + 3 + (k in (1, 2, 3, 6)), r + 7, r + 12], .6), .65, bus=sec); k and pon(b - .3, aire(.15), .45)
    pon(.05, lata(93, .8), .4); pon(2.05, clic(420, 40), .7); pon(2.3, clic(520, 40), .5); pon(4.05, clic(2600, 30), .5); pon(6., golpe(), .6); pon(6.05, rasga(.6) * .6, .4); [pon(8 + .12 * j, chip((84, 88, 91, 96)[j], .1, .5), .2) for j in range(4)]; pon(10.05, piano(88, 2), .5); pon(12.05, encaje(1.), .8)
    pon(14, golpe(), .9); pon(14, plato(2, 2), .3); [pon(14 + .12 * k, clic(1300 + 160 * k, 100), .4) for k in range(7)]; pon(19, stab([45, 57, 60, 64, 69], .7), .8); cierra(sys.argv[1], .16)
def nochevieja():  # 120 BPM: tensión, cinco campanadas y fiesta
    pista(120, 21); r = np.random.default_rng(27)
    def campana(s=2.6): t = T(s); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in ((220, .5, 1.2), (440, 1, 1.6), (523, .5, 2), (660, .45, 2.4), (882, .35, 3), (1320, .2, 4.5)))
    pon(0, capa_((45, 52, 57, 60), 5 * B / SR, 500, 1, .4), .4); pon(5, capa_((45, 52, 57, 64), 5 * B / SR, 900, 1, .4), .5)
    for b in range(5): pon(b, clic(1500, 60), .35); pon(b + .5, clic(1100, 60), .22); pon(b, bombo(), .3)
    for k in range(5): pon(5 + k, campana(), .42); pon(5 + k, bombo(), .5)
    [pon(8 + j / 4, palma(), .10 + .05 * j) for j in range(8)]; pon(7.5, aire(2.5 * B / SR), .8)
    tt = [10 + (k * .16 if k < 6 else .96 + (k - 6) * .27) for k in range(42)]
    for h in tt:
        if h < 20.4: x = filtro(r.normal(size=int(SR * .9)), 50, 900 + 500 * r.random()) * np.exp(-np.arange(int(SR * .9)) / SR * 6); pon(h, x, .55 * r.uniform(.4, 1), pan=r.uniform(-.7, .7)); n = int(SR * .5); y = filtro(r.normal(size=n) * (r.random(n) < .012) * 6, 2500, 9000) * np.exp(-np.arange(n) / SR * 4); pon(h + .4, y, .22, pan=r.uniform(-.7, .7))
    pon(10, golpe(), 1); pon(10, plato(2.4, 1.6), .35); AC = [(57, 60, 64, 69), (53, 57, 60, 65), (48, 55, 60, 64), (55, 59, 62, 67)]
    for b in range(10, 20):
        ac = AC[(b - 10) // 2 % 4]; pon(b, bombo(), .85); agacha(b, .3); b % 2 and pon(b, palma(), .5); [pon(b + k, bajo(ac[0] - 24, .25 * B / SR), .42, bus=sec) for k in (0, .5, .75)]; [pon(b + k / 4, lata(ac[(b + k) % 4] + 12, .22), .28, pan=.4 * (-1) ** k, bus=sec) for k in range(4)]; not b % 2 and pon(b, stab(ac, .9), .6, bus=sec)
    pon(20, stab([45, 57, 60, 64, 69], .9), .9); cierra(sys.argv[1], .25)
def pales():  # 120 BPM: cada golpe el doble de ruido; luego silencio y todos te miran
    pista(120, 20); r = np.random.default_rng(3); es = (60, 63, 65, 67, 70, 72, 75, 77)
    pon(1, boing(72), .8)
    for t in range(1, 9):
        b = t + 1; n = 2 ** (t - 1); pon(b, bombo(), .4 + .05 * t); pon(b, bajo(36 + (t % 4 == 3) * 5 - (t % 4 == 2) * 4, .4 * B / SR), .4, bus=sec)
        for j in range(min(n, 26)): h = b + (j / min(n, 26) * .9 if t > 3 else .25 * (j % 3)); pon(h, boing(es[r.integers(8)] + 12 * r.integers(2), .16, 14), .5 / (1 + .10 * min(n, 26)), pan=r.uniform(-.7, .7)); t > 3 and j % 3 == 0 and pon(h, voz([72 + r.integers(14)], .08), .12, pan=r.uniform(-.7, .7))
        if t > 3: [pon(b + k / 4, plato(.05, 90), .12 + .03 * t) for k in range(4)]; pon(b + .5, palma(), .3 + .03 * t)
    pon(8, aire(1.5 * B / SR), .5); pon(10, golpe(), .7); [pon(10.4 + .13 * k * (1 + .05 * k), boing(55 - k % 5, .12, 10), .30 - .012 * k, pan=r.uniform(-.7, .7)) for k in range(18)]
    pon(13.05, rasga(.35), .4); pon(13.1, capa_((36, 43, 47, 54), 3.2 * B / SR, 700, 1, .05), .55); pon(13.1, golpe(), .8); pon(14.6, voz([79, 84], .16), .7); [pon(14.63 + .02 * k, voz([72 + 3 * k, 77 + 3 * k], .16), .16, pan=-.8 + .4 * k) for k in range(5)]
    for b in range(16, 19): pon(b, bombo(), .7); pon(b + .5, palma(), .4); [pon(b + k / 2, lata(es[(2 * b + k) % 8] + 12, .2), .4, bus=sec) for k in (0, 1)]; pon(b, bajo(36, .3 * B / SR), .4, bus=sec)
    pon(19, stab([48, 60, 63, 67, 72], .7), .8); cierra(sys.argv[1], .16)
def marte():  # 90 BPM: viento, señal lejana y acorde grande al abrirse
    pista(90, 13); n = B * 13; v = filtro(R.normal(size=n), 120, 700) * (.55 + .3 * np.sin(np.arange(n) / SR * .9) + .15 * np.sin(np.arange(n) / SR * 2.3)); pon(0, v * np.minimum(1, np.arange(n) / SR * 5), .20); pon(0, capa_((33, 40, 45), 6 * B / SR, 400, 1, .5), .5)
    for b in range(6): b % 2 == 0 and pon(b + .5, chip(88, .07, .5), .10 + .02 * b, pan=.4); pon(b, bombo(), .22 + .05 * b); pon(b, bajo(21 + 12, .8 * B / SR), .25)
    pon(3.6, aire(1.6 * B / SR), .5); pon(4.4, rasga(.5) * .5, .3); h = 112 / 30 * 90 / 60; pon(h, golpe(), 1); pon(h, plato(2.6, 1.4), .3)
    for k, ac in enumerate(((45, 52, 57, 61, 64), (42, 49, 57, 61, 66), (38, 50, 57, 62, 66), (40, 52, 56, 59, 64))):
        b = h + 2 * k; b < 12.5 and pon(b, capa_(ac, min(2.4, 13 - b) * B / SR, 1500, 1, .12), .55, bus=sec); [b + j / 2 < 12.4 and pon(b + j / 2, piano(ac[(j * 2) % 5] + 12, 2.2), .34, pan=.3 * (-1) ** j, bus=sec) for j in range(4)]; [b + j < 12.4 and (pon(b + j, bombo(), .6), pon(b + j, bajo(ac[0] - 12, .8 * B / SR), .4, bus=sec)) for j in (0, 1)]; b + 1 < 12.4 and pon(b + 1, palma(), .25)
    cierra(sys.argv[1], .4)
def infinito():  # 120 BPM, 24 golpes y vuelta a empezar: escala que sube sin acabar nunca (tonos de Shepard)
    pista(120, 24); n = int(24 * B); t = np.arange(n) / SR; pos = np.arange(n) / n
    for o in range(7): h = (o + pos * 2) % 7 if False else o + pos; f = 41.2 * 2 ** h; v = np.exp(-((h - 3.2) / 1.25) ** 2); pon(0, np.sin(2 * np.pi * np.cumsum(f) / SR + o) * v, .20, pan=.5 * (-1) ** o, bus=sec)
    AC = [(57, 60, 64, 69), (53, 57, 60, 65), (55, 59, 62, 67), (52, 55, 59, 64)]
    for b in range(24):
        ac = AC[b // 3 % 4]; pon(b, bombo(), .75); agacha(b, .3); b % 3 == 1 and pon(b + .5, palma(), .4); pon(b + .5, plato(.05, 80), .28); [pon(b + k, bajo(ac[0] - 24, .25 * B / SR), .4, bus=sec) for k in (0, .5, .75)]; [pon(b + k / 4, lata(ac[(b + k) % 4] + 12, .18), .26, pan=.5 * (-1) ** k, bus=sec) for k in range(4)]
        if b % 3 == 0: pon(b, stab(ac, .8), .6, bus=sec); b and pon(b - .5, aire(.25), .35)
    cierra(sys.argv[1], .0)
def marte2():  # 120 BPM: vals raro de theremín, silencio mientras no vuelve, y golpe
    pista(120, 18); n = B * 18; v = filtro(R.normal(size=n), 120, 700) * (.6 + .4 * np.sin(np.arange(n) / SR * 1.1)); pon(0, v, .13); me_ = (64, 67, 71, 74, 72, 71, 67, 66)
    def silba(a, b, s): t = T(s); f = hz(a) * (hz(b) / hz(a)) ** (t / s); return np.sin(2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 6 * t))) / SR) * np.minimum(1, t * 30) * np.minimum(1, (s - t) * 12)
    for b in (*range(4), *range(11, 17)): pon(b, bajo((28, 35, 31, 35)[b % 4], .3 * B / SR), .4, bus=sec); pon(b, bombo(), .45 if b < 5 else .6); [pon(b + k / 2, lata(me_[(2 * b + k) % 8] + 12, .2), .4, pan=.2 * (-1) ** k, bus=sec) for k in (0, 1)]; pon(b + .5, clic(1700, 120), .25); b > 10 and b % 2 and pon(b, palma(), .4)
    for h, m in ((1, 64), (2.4, 67)): pon(h, boing(m, .5, 5), .5); pon(h + 1.1, bombo(), .4)
    pon(3.7, rasga(.35) * .6, .4); pon(3.8, silba(52, 57, .4), .15); pon(4.6, boing(55, .7, 5), .9); pon(4.6, silba(60, 96, 1.1), .30); pon(4.6, golpe(), .5)
    pon(6.4, silba(91, 93, 1.6), .06, pan=-.5); [pon(6.4 + k, clic(1900, 200), .18) for k in range(4)]; pon(7.9, voz([88, 91], .1), .10, pan=.4)
    pon(9.6, silba(98, 50, .57), .35); pon(10.75, golpe(), 1); pon(10.75, puno(), .8); pon(10.78, boing(45, .6, 5), .6); pon(11.5, voz([69, 72, 76], .1), .5)
    pon(12.6, boing(62, 1., 4), .6); pon(14.4, bombo(), .6); pon(14.5, voz([76, 81], .13), .5); pon(17, stab([40, 52, 59, 64, 67], .8), .8); cierra(sys.argv[1], .25)
def dia():  # 120 BPM, 19 golpes: tictac, acordes que se abren hasta mediodía y se cierran de noche
    pista(120, 19); AC = [(57, 64, 69, 72), (53, 60, 65, 69), (48, 55, 64, 67), (55, 62, 67, 71)]
    for b in range(16):
        ac = AC[b // 2 % 4]; u = math.sin(math.pi * min(1, b / 14)); [pon(b + k / 4, clic(2300 if k % 2 else 1700, 220), .20) for k in range(4)]
        [pon(b + k / 4, lata(ac[(2 * b + k) % 4] + 12, .3), .16 + .20 * u, pan=.5 * (-1) ** k, bus=sec) for k in range(4)]; pon(b, bajo(ac[0] - 24, .8 * B / SR), .42, bus=sec)
        if 2 <= b < 13: pon(b, bombo(), .7); agacha(b, .3); b % 2 and pon(b, palma(), .42); pon(b + .5, plato(.05, 80), .26)
        if b % 2 == 0: pon(b, stab(ac, .9), .35 + .25 * u, bus=sec)
    pon(11.1, aire(.4), .3); pon(12.45, clic(900, 90), .6); pon(16, stab([45, 57, 64, 69, 72], 1.4), .85); pon(16, bombo(), .7); cierra(sys.argv[1], .3)
def busca():  # 120 BPM, 20 golpes: tictac cada vez más tenso, pillado, y despierta
    pista(120, 20)
    for b in range(12):
        u = b / 12; pon(b, clic(1500, 160), .5); pon(b + .5, clic(1100, 160), .35); b > 7 and [pon(b + k, clic(1900, 220), .25) for k in (.25, .75)]; pon(b, bajo((33, 33, 36, 35)[b // 3], .45 * B / SR), .45, bus=sec); b % 2 == 0 and pon(b, bombo(), .5); [pon(b + k / 2, lata((69, 72, 76, 75)[(b + k) % 4] + (b > 7) * 12, .15), .22 + .16 * u, pan=.4 * (-1) ** k, bus=sec) for k in (0, 1)]
        b >= 2 and b % 2 == 0 and pon(b, lata(81 + b // 2, .4), .5)
    pon(11.2, aire(.4), .4); pon(12, golpe(), .9); pon(12, stab([45, 57, 60, 64], .5), .7); pon(12.3, rasga(.3) * .6, .35); pon(14.6, voz([72, 79, 84], .09), .6); pon(14.6, boing(66, .6, 5), .7); pon(15.6, bombo(), .5)
    for b in range(16, 20): pon(b, bombo(), .7); pon(b + .5, palma(), .4); pon(b, stab([[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [57, 60, 64, 69]][b - 16], .5), .55, bus=sec)
    cierra(sys.argv[1], .2)
def ficha():  # 150 BPM: entrada 5, specs 8x3, usos 6x2, notas 1+8x2+1 y final 9 (mismos golpes que ficha.py)
    U0, N0, FI = 29, 41, 59; pista(150, FI + 9); GR = [33, 29, 36, 31]; AC = [(57, 60, 64, 67), (53, 57, 60, 64), (60, 64, 67, 71), (55, 59, 62, 67)]
    for b in range(FI + 8):
        g, ac = GR[b // 4 % 4], AC[b // 4 % 4]; no = b >= N0 and b < FI; pre = b < 5 or b >= FI + 2 and b < FI + 3
        if b in (FI - 1, FI): continue
        [pon(b + k / 2, plato(), .14 + .16 * k, pan=.2) for k in (0, 1)]; pon(b, bajo(g, .45 * B / SR), .5, bus=sec); pon(b + .5, bajo(g, .3 * B / SR), .35, bus=sec)
        if not pre: pon(b, bombo(), .8); agacha(b, .3, .35); b % 2 and pon(b, palma(), .48)
        [pon(b + k / 2, lata(ac[(b * 3 + k * 2) % 4] + 24, .16), .26, pan=.35 * (-1) ** (b + k), bus=sec) for k in (0, 1)]
        if not no: [pon(b + q, stab([n + 12 for n in ac], .3), .36, bus=sec) for q in ((0, .67) if b % 2 == 0 else (.33,))]
    [pon(k / 4, clic(1500 + 60 * k, 200), .22) for k in range(16)]; pon(4, aire(.4), .45); pon(5, golpe(), .7)
    for k in range(8): b = 5 + 3 * k; pon(b, puno(), .45); k and pon(b - .5, aire(.2), .28)
    pon(11, obturador(), .8); pon(11.5, obturador(), .7); pon(17, encaje(), .6); pon(17.7, encaje(.8), .6); pon(20.4, encaje(1.2), .7); pon(21, clic(900, 90), .6); [pon(23.4 + .33 * k, chip(72 + 4 * k, .14), .3) for k in range(4)]; [pon(26 + k / 4, chip((72, 76, 79, 84)[k % 4], .1), .22) for k in range(12)]; pon(27.6, voz([76, 81], .1), .4)
    [pon(U0 + 2 * k, obturador(), .5) for k in range(6)]; pon(N0 - .5, aire(.3), .4); pon(N0, golpe(), .7)
    for k, n in enumerate((10, 9.5, 9.7, 9, 10, 9.8, 10, 99)):
        b = N0 + 1 + 2 * k
        if n == 99: [pon(b + j * .06, chip(64 + j, .07), .22) for j in range(24)]; pon(b + .6, golpe(), .9); pon(b + .6, puno(), .7)
        else: [pon(b + j * .12, chip(64 + 2 * j, .08), .20) for j in range(int(n))]; pon(b + 1, stab([60 + int(n), 64 + int(n), 67 + int(n)], .25), .4)
    pon(FI - 1, aire(.75), .5); [pon(FI + j * .07, chip(60 + j, .07), .2) for j in range(20)]; pon(FI + 1.5, golpe(), 1); pon(FI + 1.5, palma(), .6); pon(FI + 1.5, stab([57, 64, 69, 72, 76], 1.1), .8); pon(FI + 2.6, voz([72, 76, 79, 84], .09), .45); pon(FI + 8, stab([57, 64, 69, 72, 76], .4), .7); pon(FI + 8, bombo(), .8); cierra(sys.argv[1], .12)
def palos10():  # 150 BPM, mismos golpes que palos10.py: cuenta atrás 3, año nuevo 3, el diez 4, Pal 14, iconos 6, fondos 8, apps 9, temas 7 y final 8
    H0, PA, IC, VI, FE, TE, FI = 6, 10, 24, 30, 38, 47, 54; pista(150, FI + 8); GR = [33, 29, 36, 31]; AC = [(57, 60, 64, 67), (53, 57, 60, 64), (60, 64, 67, 71), (55, 59, 62, 67)]
    for k in range(6): pon(k / 2, clic(1700 if k % 2 == 0 else 1250, 130), .55 + .05 * k); k % 2 == 0 and pon(k / 2, bombo(), .5)
    pon(0, capa_((45, 52, 57), 3 * B / SR, 900, 1, .1), .5); pon(1.2, aire(1.8 * B / SR), .6); pon(3, golpe(), 1); pon(3, stab([57, 64, 69, 72, 76], 1.3), .8); pon(3, plato(1.4, 3), .35)
    for b0, p in ((3, -.5), (3.35, .5), (3.9, 0), (4.5, -.6), (4.9, .6)): pon(b0, golpe(), .28, pan=p); [pon(b0 + .25 + j * .09, clic(2400 + 300 * (j * 7 % 5), 240), .17, pan=p) for j in range(9)]
    [pon(5 + k / 6, palma(), .15 + .07 * k) for k in range(6)]; pon(5, aire(B / SR), .5)
    for b in range(H0, FI + 7):
        g, ac = GR[(b - H0) // 4 % 4], AC[(b - H0) // 4 % 4]; vivo = VI <= b < FE; cae = b in (IC - 1, FI - 1)
        if cae: continue
        pon(b, bajo(g, .45 * B / SR), .5, bus=sec); vivo or pon(b + .5, bajo(g, .3 * B / SR), .36, bus=sec)
        if not vivo or b % 2 == 0: pon(b, bombo(), .85); agacha(b, .3, .35)
        if b % 2 and not vivo: pon(b, palma(), .5)
        [pon(b + k / 2, plato(), .13 + .17 * k, pan=.2) for k in (0, 1)]; vivo or pon(b + .75, plato(.03, 130), .14, pan=-.3)
        if vivo: b % 2 == 0 and pon(b, capa_(ac, 2 * B / SR, 2600, 1, .1), .6, bus=sec); [pon(b + k / 4, lata(ac[(b + k) % 4] + 12 * (1 + (k > 1)), .2), .24, pan=.5 * (-1) ** k, bus=sec) for k in range(4)]
        else: [pon(b + q, stab([n + 12 for n in ac], .3), .36, bus=sec) for q in ((0, .67) if b % 2 == 0 else (.33,))]; [pon(b + k / 2, lata(ac[(b * 3 + k * 2) % 4] + 24, .16), .24, pan=.35 * (-1) ** (b + k), bus=sec) for k in (0, 1)]
    pon(H0, golpe(), .8); [pon(H0 + k / 2, chip(60 + 2 * k, .1), .22) for k in range(8)]; pon(PA - .5, aire(.2), .35); pon(PA, boing(57), .5)
    [pon(PA + 2 + k, boing(57 + k), .30) for k in range(12)]; [pon(PA + 2 + k, lata((69, 72, 74, 76, 79, 81, 79, 76, 74, 76, 79, 84)[k], .2), .3) for k in range(12)]; pon(IC - 1, aire(B / SR), .55); pon(IC - 1, golpe(), .55)
    pon(IC, golpe(), .7); pon(IC + 3, golpe(), .5); [pon(IC + k / 4, clic(900 + 90 * (k % 5), 200), .2, pan=.5 * (-1) ** k) for k in range(12)]; [pon(IC + 3 + .2 * k, lata(76 + (0, 3, 7, 5)[k % 4], .1), .2, pan=.5 * (-1) ** k) for k in range(14)]
    [(pon(VI + 2 * k - .4, aire(.16), .3), pon(VI + 2 * k, golpe(), .4)) for k in range(4)]; pon(FE - 1, aire(B / SR), .5); pon(FE, golpe(), .6); pon(FE + .05, voz([76, 81], .1), .4)
    [pon(FE + q, boing(62), .4) for q in (.1, 1.1, 2.1)]; [pon(FE + q, aire(.14), .3) for q in (2.6, 4.6, 6.6)]; pon(FE + 3.3, puno(), .5); [pon(FE + 5.4 + .25 * k, clic(1500, 190), .45) for k in range(5)]; pon(FE + 7.3, voz([72, 76, 79], .1), .42)
    pon(TE, golpe(), .7); [pon(TE + k / 2, obturador(), .4) for k in range(14)]; [pon(TE + k / 2, chip(60 + k, .09), .2) for k in range(14)]; pon(FI - 1, aire(B / SR), .55)
    pon(FI, golpe(), 1); pon(FI, stab([57, 64, 69, 72, 76], 1.2), .7); pon(FI + 2.6, voz([72, 76, 79, 84], .09), .45); pon(FI + 7, stab([57, 64, 69, 72, 76], .7), .8); pon(FI + 7, golpe(), .8); cierra(sys.argv[1], .12)
if __name__ == '__main__': globals()[sys.argv[2] if len(sys.argv) > 2 else 'edit']()
