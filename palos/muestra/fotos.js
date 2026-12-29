// Capturas de cada tema para la página 3D y la web: NODE_PATH=$(npm root -g) node fotos.js [temas] [solo]
// Hace falta un servidor en 127.0.0.1:8768 con la carpeta `web`.
const { chromium } = require('playwright'), { execFileSync: X } = require('child_process'), fs = require('fs'), os = require('os'), D = __dirname + '/img/', U = 'http://127.0.0.1:8768/', T = fs.mkdtempSync(os.tmpdir() + '/fotos-');
const TODOS = 'cosmos,abismo,alba,solar,aurora,nubes', L = (process.argv[2] || TODOS).split(','), SOLO = process.argv[3];
const HORA = () => { const R = Date, d = new R(2026, 11, 27, 10, 42, 20).getTime() - R.now(); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(R.now() + d); } static now() { return R.now() + d; } }; };
(async () => {
  const b = await chromium.launch(), uno = async (t, l) => {
    const c = await b.newContext({ viewport: { width: 845, height: 361 }, deviceScaleFactor: 1.694, locale: l === 'en' ? 'en-GB' : 'es-ES' }), p = await c.newPage(), en = l === 'en' ? 'en/' : '', guarda = async (n, w, h, dir, alfa) => { const f = T + '/' + l + t + n + '.png'; await p.screenshot({ path: f, omitBackground: !!alfa }); X('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-vf', 'scale=' + w + ':' + h, '-c:v', 'libwebp', '-quality', '84', D + (dir == null ? en : dir) + (n === 'm_' ? 'm_' + t : t + '_' + n) + '.webp']); };
    p.on('pageerror', e => console.log(t, l, e.message)); await p.addInitScript(HORA); await p.goto(U + 'index.html#ya'); await p.waitForTimeout(500);
    await p.evaluate(t => { const s = PalBase.read(), T = PalBase.TEMA[t]; s.w = 0; Object.assign(s.worlds[0], { t, n: T.n, c: Object.values(T.cols)[0].slice(), wall: T.wall, clock: T.clock, shape: T.shape }); localStorage.palos1 = JSON.stringify(s); }, t);
    await p.goto('about:blank'); await p.goto(U + 'index.html#ya'); await p.waitForTimeout(2600); await guarda('inicio', 1431, 612); if (SOLO) return c.close();
    for (const [n, a] of [['apps', 'apps'], ['musica', 'music'], ['pal', 'ia'], ['nota', 'note']]) {
      await p.evaluate(a => PalUI.abre(a), a); await p.waitForTimeout(800);
      if (n === 'nota') { await p.evaluate(() => [...document.querySelectorAll('#view .big')][0].click()); await p.waitForTimeout(500); await p.evaluate(x => { const e = document.querySelector('#view textarea'); e.value = x; }, l === 'en' ? 'Ideas for the foldable: what you look at on top, what you touch below. And the outside one for the time and alerts.' : 'Ideas para el plegable: arriba lo que miras, abajo lo que tocas. Y la de fuera, para la hora y los avisos.'); await p.waitForTimeout(200); }
      await guarda(n, 1431, 612);
    }
    await p.addInitScript(([t, c]) => { window.Tec = { datos: () => JSON.stringify({ t }), clips: () => '[]', lista() {}, son() {} }; }, [t]); await p.goto(U + 'teclado.html'); await p.waitForTimeout(700); await guarda('teclado', 1431, 612);
    await p.setViewportSize({ width: 983, height: 360 }); await p.goto('about:blank'); await p.goto(U + 'index.html#aod'); await p.waitForTimeout(1800); await guarda('fuera', 1486, 544);
    if (l === 'es') { await p.setViewportSize({ width: 354, height: 307 }); await p.goto(U + 'index.html#ya'); await p.waitForTimeout(900); await p.evaluate(t => { const c = Object.values(PalBase.TEMA[t].cols)[0]; document.documentElement.style.background = 'transparent'; document.body.className = ''; document.body.style.background = 'transparent'; document.body.innerHTML = '<style>.face{width:354px;height:307px;display:block}</style>' + PalBase.muneco('bien', t, PalBase.skin('auto', { t, c }), { auto: true }); }, t); await p.waitForTimeout(200); await guarda('m_', 600, 520, '', true); }
    await c.close();
  };
  const cola = []; for (const t of L) for (const l of ['es', 'en']) cola.push([t, l]); await Promise.all([0, 1, 2, 3].map(async () => { while (cola.length) await uno(...cola.shift()); })); await b.close(); fs.rmSync(T, { recursive: true });
})();
