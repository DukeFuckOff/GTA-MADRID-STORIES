// Dibuja la animación de arranque. El Armpal va tumbado y Android la pinta de pie, así que sale girada 90°.
// Solo se guarda la franja con dibujo; el resto lo rellena Android con el color de fondo.
// Uso: node arranque.js carpeta_salida
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const FPS = 24, ENTRA = 48, BUCLE = 24, FONDO = '#C6E4EF', AN = 1280, AL = 400, out = path.resolve(process.argv[2] || 'build');
(async () => {
  const b = await chromium.launch();
  for (const [n, k] of [[720, 1], [1080, 1.5]]) {
    const p = await b.newPage({ viewport: { width: AL, height: AN }, deviceScaleFactor: k });
    await p.goto('file://' + path.resolve(__dirname, '../web/index.html')); await p.waitForTimeout(800);
    await p.evaluate(async ([AN, AL, F]) => {
      const K = PalBase.skin('auto', { t: 'armpal', c: [198, 78, 66] }), m = c => PalBase.muneco(c, 'armpal', K, { off: true });
      document.head.insertAdjacentHTML('beforeend', '<style>body *{animation:none!important;transition:none!important}</style>');
      document.body.className = ''; document.body.style.cssText = 'margin:0;overflow:hidden;background:' + F;
      document.body.innerHTML = '<div id="e" style="position:absolute;left:' + AL + 'px;top:0;width:' + AN + 'px;height:' + AL + 'px;transform-origin:0 0;transform:rotate(90deg);overflow:hidden;color:#0b0f12">' +
        '<div style="position:absolute;left:0;right:0;top:0;height:276px;overflow:hidden"><b id="n" style="position:absolute;left:0;top:96px;font:600 190px/1 Archivo;letter-spacing:-.055em;white-space:nowrap">PalOS</b></div>' +
        '<i id="l" style="position:absolute;left:0;top:276px;height:5px;background:#0b0f12"></i><i id="z" style="position:absolute;top:276px;height:5px;width:220px;background:linear-gradient(90deg,transparent,#2AA9DE,transparent)"></i>' +
        '<div id="s" style="position:absolute;width:160px;height:14px;border-radius:50%;background:#0b0f12"></div>' +
        ['feliz', 'bien', 'guiño'].map((c, i) => '<div class="p" id="p' + i + '" style="position:absolute;width:250px;height:200px;transform-origin:50% 92%">' + m(c) + '</div>').join('') + '</div>';
      document.querySelectorAll('.p svg').forEach(s => s.style.cssText += ';width:250px;height:200px;margin:0;display:block');
      await document.fonts.load('600 190px Archivo'); await document.fonts.ready;
      const n = document.getElementById('n'), g = i => document.getElementById(i), w = n.offsetWidth, X = (AN - w - 250 - 20) / 2, PX = X + w + 20, PY = 276 - 184;
      const c01 = t => Math.max(0, Math.min(1, t)), sale = t => 1 - Math.pow(1 - c01(t), 4);
      n.style.left = X + 'px';
      window.pinta = (i, ENTRA, BUCLE) => {
        const en = i < ENTRA, t = en ? i / 24 : 9, u = en ? 0 : (i - ENTRA) / BUCLE;
        g('l').style.width = AN * sale(t / .7) + 'px';                                   // la línea cruza
        n.style.transform = 'translateY(' + 200 * (1 - sale((t - .35) / .6)) + 'px)';    // el nombre sube de detrás
        const sal = c01((t - .85) / .3), r = (t - 1.15) / .4, h = r > 0 && r < 1 ? 46 * 4 * r * (1 - r) : 0; // Pal sale de detrás de la línea y da un salto
        const y = PY + 200 * (1 - sal) - h, q = r >= 1 ? Math.max(0, 1 - (r - 1) * 2.2) : 0;
        const resp = en ? 0 : Math.sin(u * 2 * Math.PI), sy = 1 - .13 * q + .018 * resp, sx = 1 + .1 * q - .012 * resp;
        const cara = en ? (t < 1.7 ? 0 : 1) : u > .42 && u < .6 ? 2 : 1;
        for (let j = 0; j < 3; j++) { const e = g('p' + j); e.style.visibility = j === cara ? '' : 'hidden'; e.style.left = PX + 'px'; e.style.top = y + 'px'; e.style.clipPath = sal < 1 ? 'inset(-40px -40px ' + (y + 200 - 276) + 'px)' : ''; e.style.transform = 'scale(' + sx + ',' + sy + ')'; }
        const s = g('s'); s.style.left = PX + 42 + 'px'; s.style.top = '286px'; s.style.opacity = .13 * sal * (1 - h / 80); s.style.transform = 'scaleX(' + (1 - h / 150) + ')';
        g('z').style.left = en ? '-300px' : -220 + (AN + 220) * u + 'px';                // el brillo recorre la línea: está cargando
      };
    }, [AN, AL, FONDO]);
    const d = path.join(out, 'arranque-' + n); fs.rmSync(d, { recursive: true, force: true });
    for (let i = 0; i < ENTRA + BUCLE; i++) {
      const c = path.join(d, i < ENTRA ? 'part0' : 'part1'); fs.mkdirSync(c, { recursive: true });
      await p.evaluate(a => pinta(...a), [i, ENTRA, BUCLE]);
      await p.screenshot({ path: path.join(c, String(i).padStart(4, '0') + '.png') });
    }
    fs.writeFileSync(path.join(d, 'desc.txt'), `${AL * k} ${AN * k} ${FPS}\np 1 0 part0 ${FONDO}\np 0 0 part1 ${FONDO}\n\n`);
    // Android exige el zip sin comprimir
    const z = path.join(out, 'arranque-' + n + '.zip'); fs.rmSync(z, { force: true });
    execFileSync('zip', ['-0qrX', z, 'desc.txt', 'part0', 'part1'], { cwd: d }); await p.close();
  }
  await b.close();
})();
