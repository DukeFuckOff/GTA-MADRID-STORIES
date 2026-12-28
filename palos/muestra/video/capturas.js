// Pantallas para serie.html, sacadas de PalOS de verdad: con un servidor en palos/, node capturas.js dia | node capturas.js len 0 4 (parte 0 de 4)
const { chromium } = require('playwright'), [, , que, parte = 0, partes = 1] = process.argv, U = (process.env.PALOS || 'http://localhost:8123') + '/web/index.html';
// tres frases que PalOS 9.9 todavía deja en español cuando está en inglés
const SIN = [['Llevas ', 'Done: '], ['Nubes y claros', 'Partly cloudy']];
(async () => {
  const b = await chromium.launch(), abre = async (l, hora, dpr, hash, caja) => { const c = await b.newContext({ viewport: caja || { width: 842, height: 360 }, deviceScaleFactor: dpr, locale: l === 'es' ? 'es-ES' : 'en-US', reducedMotion: 'reduce' }); await c.addInitScript(l => { try { localStorage.palidi = l; } catch (e) {} }, l); const p = await c.newPage(); await p.clock.install({ time: new Date('2026-12-28T' + hora + ':00') }); await p.goto(U + (hash || '#ya')); await p.waitForTimeout(700); await p.clock.runFor(1500); await p.waitForTimeout(300); return p; };
  const foto = async (p, n) => { await p.waitForTimeout(150); if (que === 'dia') await p.evaluate(X => { const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) for (const [a, b] of X) if (w.currentNode.data.includes(a)) w.currentNode.data = w.currentNode.data.replace(a, b); document.querySelectorAll('textarea').forEach(e => { e.placeholder = 'Write here'; }); }, SIN); await p.screenshot({ path: __dirname + '/' + n + '.jpg', type: 'jpeg', quality: 92 }); }, ve = async (p, k) => { await p.evaluate(k => PalUI.abre(k), k); await p.clock.runFor(1200); await p.waitForTimeout(150); };
  if (que === 'len') {
    let p = await abre('en', '10:42', 1); const L = await p.evaluate(() => PalBase.idioma.TODAS.map(x => [x[0], x[1]])); if (+parte === 0) require('fs').writeFileSync(__dirname + '/len.json', JSON.stringify(L)); await p.context().close();
    for (let i = +parte; i < L.length; i += +partes) { p = await abre(L[i][0], '10:42', 1.5); await foto(p, 'len/' + L[i][0] + '_a'); await ve(p, 'apps'); await foto(p, 'len/' + L[i][0] + '_b'); await p.context().close(); }
  } else {
    for (const [h, n] of [['07:30', 'fuera1'], ['23:30', 'fuera2']]) { const q = await abre('en', h, 1.5, '#ya', { width: 1012, height: 370 }); await q.evaluate(() => PalUI.rest(true)); await q.clock.runFor(900); await foto(q, 'dia/' + n); await q.context().close(); }
    let p = await abre('en', '07:30', 2); await foto(p, 'dia/casa'); await p.evaluate(() => PalUI.despierta('Up you get')); await foto(p, 'dia/alarma'); await p.context().close();
    p = await abre('en', '08:10', 2); await ve(p, 'cielo'); await p.fill('#ciq', 'Madrid'); await p.click('[data-z="ci:busca"]'); await p.clock.runFor(300); await p.click('#cil button'); await p.clock.runFor(1500); await foto(p, 'dia/cielo'); await p.context().close();
    p = await abre('en', '13:05', 2); await ve(p, 'gym'); for (let i = 0; i < 4; i++) { await foto(p, 'dia/gym' + i); await p.click('.ser'); await p.clock.runFor(4000); } await p.context().close();
    p = await abre('en', '15:40', 2); await ve(p, 'calc'); const T = '86.40/3='; for (let i = 0; i < T.length; i++) { await foto(p, 'dia/calc' + i); await p.evaluate(c => [...document.querySelectorAll('#view button')].find(b => b.textContent.trim() === c).click(), { '.': ',', '/': '÷' }[T[i]] || T[i]); await p.clock.runFor(100); } await foto(p, 'dia/calc' + T.length); await p.context().close();
    p = await abre('en', '17:20', 2); await ve(p, 'note'); await p.click('text=New note'); await p.clock.runFor(500); const Q = 'Idea: a phone you never have to look for.'; for (let i = 0; i <= 14; i++) { await p.fill('#ta', Q.slice(0, Math.round(Q.length * i / 14))); await p.clock.runFor(50); await foto(p, 'dia/nota' + i); } await p.context().close();
    p = await abre('en', '19:15', 2); await ve(p, 'music'); await p.click('text=The tune, in Enamel'); await p.clock.runFor(900); await foto(p, 'dia/musica'); await ve(p, 'ia'); await foto(p, 'dia/pal'); await ve(p, 'apps'); await foto(p, 'dia/apps'); await p.context().close();
    p = await abre('en', '23:30', 2); await foto(p, 'dia/noche'); await p.evaluate(() => PalUI.rest(true)); await p.clock.runFor(900); await foto(p, 'dia/reposo'); await p.context().close();
  }
  await b.close();
})();
