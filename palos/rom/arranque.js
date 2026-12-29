// Dibuja la animación de arranque: negro, el logo de Armpal, «powered by PalOS» y «secured by Brazal», y los ojos vivos mientras carga.
// El logo va con el mismo tamaño y en el mismo sitio que en el encendido de PalOS (web/enciende.js), que sale justo después: así no salta.
// El Armpal va tumbado y Android la pinta de pie, así que sale girada 90°. Solo se guarda el trozo con dibujo: Android lo centra y rellena de negro.
// Uso: node arranque.js carpeta_salida
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const FPS = 20, ENTRA = 50, BUCLE = 60, out = path.resolve(process.argv[2] || 'build'), lee = f => fs.readFileSync(path.join(__dirname, '..', f));
// nombre, ancho del logo (el que sale en PalOS) y trozo de pantalla que se guarda. Android guarda en memoria el bucle entero: cuanto más pequeño, mejor
const TAMS = [[720, 486.4, 496, 520], [1080, 708.75, 720, 780]];
(async () => {
  const b = await chromium.launch(), letra = lee('web/gabarito.woff2').toString('base64'), webp = 'data:image/webp;base64,' + lee('web/logo.webp').toString('base64'), svg = lee('logo/armpal-celeste.svg').toString();
  for (const [n, L, W, H] of TAMS) {
    const p = await b.newPage({ viewport: { width: H, height: W } });
    await p.setContent('<style>@font-face{font-family:G;font-weight:400 900;src:url(data:font/woff2;base64,' + letra + ')}*{margin:0}body{background:#000;overflow:hidden}#e{position:absolute;left:' + H + 'px;top:0;width:' + W + 'px;height:' + H + 'px;transform-origin:0 0;transform:rotate(90deg)}' +
      '#l{position:absolute;left:' + (W - L) / 2 + 'px;top:' + (H - L * 232 / 726) / 2 + 'px;width:' + L + 'px;height:' + L * 232 / 726 + 'px}#l>*{position:absolute}#t{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;color:#fff;font-family:G;text-align:center;font-size:' + H / 780 * 27 + 'px;line-height:1.12}#t div{padding:0 1.9em}#t div+div{box-shadow:-1px 0 #ffffff38}#t i{display:block;font-style:normal;color:#8fa3af;letter-spacing:.02em}#t b{font-size:1.62em;font-weight:600;letter-spacing:-.01em}#i{left:0;top:0;width:100%;height:100%}' +
      '#l svg{left:' + 12 / 7.26 + '%;top:' + 12 / 2.32 + '%;width:' + 208 / 7.26 + '%;height:' + 208 / 2.32 + '%}</style><div id="e"><div id="l"><img id="i" src="' + webp + '">' + svg + '</div><div id="t"><div><i>powered by</i><b>PalOS</b></div><div><i>secured by</i><b>Brazal</b></div></div></div>');
    // del SVG solo se ve la pantallita con los ojos; lo demás es el logo tal cual
    await p.evaluate(async () => {
      await document.getElementById('i').decode(); await document.fonts.load('600 30px G'); await document.fonts.load('400 30px G'); const s = document.querySelector('#l svg'), g = s.querySelector('g[clip-path]'), c = g.parentNode;
      for (const x of [...s.children]) if (x !== c && x.tagName !== 'defs') x.remove(); for (const x of [...c.children]) if (x !== g) x.remove();
      const O = [...g.querySelectorAll('g')].map(o => [o, +o.getAttribute('transform').match(/-?\d+/)[0]]), sv = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      window.pinta = (i, E, B) => {
        const en = i < E, s = i / 20, t = en ? 0 : (i - E) / 20; // s, desde que se enciende; t, dentro del bucle, que dura 3
        document.getElementById('l').style.opacity = 1 - Math.pow(1 - Math.min(1, s / .7), 1.8);
        document.querySelectorAll('#t div').forEach((x, j) => { const k = sv((s - 1.05 - j * .5) / .5); x.style.opacity = k; x.style.transform = 'translateY(' + 10 * (1 - k) + 'px)'; }); // uno y luego el otro
        const cie = m => Math.max(0, 1 - Math.abs(t - m) / .13), ojo = 1 - .92 * sv(Math.max(cie(.55), cie(2.35), cie(2.62)));          // parpadea una vez, y luego dos seguidas
        const mx = 34 * (sv((t - 1) / .16) - sv((t - 1.45) / .2)) - 26 * (sv((t - 1.45) / .2) - sv((t - 1.95) / .18));                    // mira a un lado y al otro
        for (const [o, x] of O) o.setAttribute('transform', 'translate(' + (x + mx) + ' 0) scale(' + (1 + .1 * (1 - ojo)) + ' ' + ojo + ')');
      };
    });
    const d = path.join(out, 'arranque-' + n); fs.rmSync(d, { recursive: true, force: true });
    for (let i = 0; i < ENTRA + BUCLE; i++) {
      const c = path.join(d, i < ENTRA ? 'part0' : 'part1'); fs.mkdirSync(c, { recursive: true });
      await p.evaluate(a => pinta(...a), [i, ENTRA, BUCLE]); await p.screenshot({ path: path.join(c, String(i).padStart(4, '0') + '.png') });
    }
    fs.writeFileSync(path.join(d, 'desc.txt'), `${H} ${W} ${FPS}\np 1 0 part0 #000000\np 0 0 part1 #000000\n\n`);
    // Android exige el zip sin comprimir
    const z = path.join(out, 'arranque-' + n + '.zip'); fs.rmSync(z, { force: true });
    execFileSync('zip', ['-0qrX', z, 'desc.txt', 'part0', 'part1'], { cwd: d }); await p.close();
  }
  await b.close();
})();
