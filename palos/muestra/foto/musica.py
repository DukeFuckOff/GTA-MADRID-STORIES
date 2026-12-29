# Música y efectos del edit, hechos desde cero: python musica.py salida.wav. 180 BPM: un golpe = 1/3 s. 8 golpes de intro, 32 de drop y 6 de cierre.
import numpy as np, sys, wave
SR = 48000; B = SR // 3; N = 46 * B + SR // 4; R = np.random.default_rng(7); mix = np.zeros((N, 2)); duck = np.ones(N)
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
sec = np.zeros((N, 2)); GR = [29, 29, 32, 27]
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
mix += sec * duck[:, None]; eco = np.zeros_like(mix); d = B * 3 // 4; eco[d:] = sec[:-d, ::-1] * .1; mix += eco * duck[:, None]
x = np.tanh(mix * .95); x = np.stack([filtro(x[:, c], 25, 15500) for c in (0, 1)], 1); n = int(.12 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]; x *= .8 / np.abs(x).max()
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); print(N / SR)
