// Las cinco capturas de la galería de la página 3D: NODE_PATH=$(npm root -g) node galeria.js
// Hace falta un servidor en 127.0.0.1:8768 con la carpeta `web`.
const { chromium } = require('playwright'), { execFileSync: X } = require('child_process'), fs = require('fs'), os = require('os'), D = __dirname + '/img/', U = 'http://127.0.0.1:8768/index.html#ya', T = fs.mkdtempSync(os.tmpdir() + '/gal-');
const L = [['time', 'clasico'], ['brz', 'onix'], ['tonos', 'neon'], ['graba', 'cristal'], ['web', 'liquido']];
(async () => {
  const b = await chromium.launch();
  for (const l of ['es', 'en']) await Promise.all(L.map(async ([a, t]) => {
    const c = await b.newContext({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 2, locale: l === 'en' ? 'en-GB' : 'es-ES' }), p = await c.newPage(); p.on('pageerror', e => console.log(a, l, e.message));
    await p.goto(U); await p.waitForTimeout(500);
    await p.evaluate(t => { const s = PalBase.read(), T = PalBase.TEMA[t]; s.w = 0; Object.assign(s.worlds[0], { t, n: T.n, c: Object.values(T.cols)[0].slice(), wall: T.wall, clock: T.clock, shape: T.shape }); localStorage.palos1 = JSON.stringify(s); }, t);
    await p.goto('about:blank'); await p.goto(U); await p.waitForTimeout(2200); await p.evaluate(a => PalUI.abre(a), a); await p.waitForTimeout(1500);
    if (a === 'graba') { await p.evaluate(() => { const b = [...document.querySelectorAll('#view button')].filter(x => x.offsetWidth > 40 && x.offsetWidth < 90)[0]; b.click(); }); await p.waitForTimeout(4600); }
    const f = T + '/' + l + a + '.png'; await p.screenshot({ path: f }); X('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-c:v', 'libwebp', '-quality', '84', D + (l === 'en' ? 'en/' : '') + 'g_' + a + '.webp']); await c.close();
  }));
  await b.close(); fs.rmSync(T, { recursive: true });
})();
