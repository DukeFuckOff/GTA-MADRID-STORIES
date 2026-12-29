# Qué Armpal se abre o se cierra, y cuándo: lo usan ola.py (imagen) y musica.py (cada chasquido es una nota). (golpe, cuál 0-5, abre)
EV = []
def _v(b, q, a): EV.append((b, q, a))
for i in range(6): _v(1 + i * .5, i, 1)
for i in range(6): _v(4 + i * .25, 5 - i, 0)
for c in range(2):  # por filas, y vuelta
    for r in range(3): [_v(6 + c * 2 + r * .25, 2 * r + k, 1 - c) for k in (0, 1)]
for j in range(4): [_v(10 + j, q, (q % 2 ^ (q // 2) % 2) ^ (j % 2)) for q in range(6)]  # ajedrez
for j, q in enumerate((0, 1, 3, 5, 4, 2) * 2): _v(14 + j * .25, q, 1); _v(14.5 + j * .25, q, 0)  # en círculo
for j in range(4): [_v(18 + j, q, 1 - j % 2) for q in range(6)]  # todos a la vez
SOLO = [(22 + j, j % 6) for j in range(6)]  # a pantalla completa: se abre y se cierra en cada golpe, y sale de otro color
FIN = 28
for q in range(6): _v(FIN + q * .125, q, 1)
def abre(q, b, dur=.36):  # 0 cerrado, 1 abierto
    v = 0.
    for g, k, a in sorted(EV):
        if k != q or b < g: continue
        u = min(1, (b - g) / dur); u = 1 - (1 - u) ** 3; v = v + (a - v) * u
    return v
