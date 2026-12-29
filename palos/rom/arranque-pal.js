// Arranque de repuesto: PalOS y Pal que salta. El que va en la ROM es arranque.js. Para poner este: ARRANQUE=pal ./build.sh
// Solo se guarda la franja con dibujo; el resto lo rellena Android con el color de fondo.
// Uso: node arranque.js carpeta_salida
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const FPS = 24, ENTRA = 49, BUCLE = 24, FONDO = '#C6E4EF', AN = 1280, AL = 400, out = path.resolve(process.argv[2] || 'build');
(async () => {
  const b = await chromium.launch();
  for (const [n, k] of [[720, 1], [1080, 1.5]]) {
    const p = await b.newPage({ viewport: { width: AL, height: AN }, deviceScaleFactor: k });
    await p.goto('file://' + path.resolve(__dirname, '../web/index.html') + '#ya'); await p.waitForTimeout(800);
    await p.evaluate(async ([AN, AL, F]) => {
      const K = PalBase.skin('auto', { t: 'armpal', c: [198, 78, 66] });
      document.head.insertAdjacentHTML('beforeend', '<style>body *{animation:none!important;transition:none!important}#p .so{display:none}</style>');
      document.body.className = ''; document.body.style.cssText = 'margin:0;overflow:hidden;background:' + F;
      document.body.innerHTML = '<div id="e" style="position:absolute;left:' + AL + 'px;top:0;width:' + AN + 'px;height:' + AL + 'px;transform-origin:0 0;transform:rotate(90deg);overflow:hidden;color:#0b0f12">' +
        '<div style="position:absolute;left:0;right:0;top:0;height:276px;overflow:hidden"><b id="n" style="position:absolute;left:0;top:96px;font:600 190px/1 Archivo;letter-spacing:-.055em;white-space:nowrap">PalOS</b></div>' +
        '<i id="l" style="position:absolute;left:0;top:276px;height:5px;background:#0b0f12"></i><i id="z" style="position:absolute;top:276px;height:5px;width:220px;background:linear-gradient(90deg,transparent,#2AA9DE,transparent)"></i>' +
        '<div id="s" style="position:absolute;width:160px;height:14px;border-radius:50%;background:#0b0f12"></div>' +
        '<div id="p" style="position:absolute;width:250px;height:200px;transform-origin:50% 90.6%">' + PalBase.muneco('bien', 'armpal', K, { auto: true }) + '</div></div>';
      document.querySelector('#p svg').style.cssText += ';width:250px;height:200px;margin:0;display:block;overflow:visible';
      await document.fonts.load('600 190px Archivo'); await document.fonts.ready;
      const n = document.getElementById('n'), g = i => document.getElementById(i), w = n.offsetWidth, X = (AN - w - 250 - 20) / 2, PX = X + w + 20, PY = 276 - 184;
      const c01 = t => Math.max(0, Math.min(1, t)), sale = t => 1 - Math.pow(1 - c01(t), 4);
      n.style.left = X + 'px';
      window.pinta = (i, ENTRA, BUCLE) => {
        const en = i < ENTRA, t = en ? i / 24 : 9, u = en ? 0 : (i - ENTRA) / BUCLE;
        g('l').style.width = AN * sale(t / .7) + 'px';                                   // la línea cruza
        n.style.transform = 'translateY(' + 200 * (1 - sale((t - .35) / .6)) + 'px)';    // el nombre sube de detrás
        // Pal asoma los ojos por detrás de la línea, mira el nombre, y sale de un salto
        const asoma = 1 - Math.pow(1 - c01((t - .7) / .25), 3), sal = c01((t - 1.25) / .13), r = (t - 1.38) / .42, h = r > 0 && r < 1 ? 60 * 4 * r * (1 - r) : 0;
        const y = PY + 210 - 142 * asoma - 68 * sal - h, agacha = t > 1.1 && t < 1.25 ? Math.sin((t - 1.1) / .15 * Math.PI) : 0, cae = r >= 1 ? Math.cos((r - 1) * 7) * Math.exp(-(r - 1) * 4.5) : 0;
        const est = r > 0 && r < 1 ? .1 * Math.abs(1 - 2 * r) : sal > 0 && sal < 1 ? .1 : 0, resp = en ? 0 : Math.sin(u * 2 * Math.PI);
        const sy = 1 - .16 * cae + est + .014 * resp, sx = 1 + .12 * cae - est * .7 - .01 * resp;
        // mirada: el nombre, arriba al saltar, y luego sigue el brillo de la línea. Al volver a empezar parpadea y así no se nota el salto
        const suave = x => x * x * (3 - 2 * x), Z = -220 + (AN + 220) * u;
        const mx = en ? (t < 1.1 ? -11 * suave(c01((t - .85) / .12)) : t < 1.8 ? -11 * (1 - suave(c01((t - 1.1) / .15))) : -11 * suave(c01((t - 1.84) / .14))) : Math.max(-11, Math.min(11, (Z + 110 - PX - 125) / 26));
        const my = en ? (r > 0 && r < 1 ? -5 : t > 1.84 ? 5 * suave(c01((t - 1.84) / .14)) : 0) : 5, guino = en ? (t > 1.02 && t < 1.1 ? 1 : 0) : u < .05 ? 1 - u / .05 : u > .9 ? (u - .9) / .1 : 0;
        const e = g('p'); e.style.left = PX + 'px'; e.style.top = y + agacha * 26 + 'px'; e.style.clipPath = sal < 1 ? 'inset(-60px -60px ' + (y + agacha * 26 + 200 - 276) + 'px)' : ''; e.style.transform = 'scale(' + sx + ',' + sy + ')';
        e.querySelector('.look').setAttribute('transform', 'translate(' + mx + ',' + my + ')'); e.querySelector('.eyes').style.transform = 'scaleY(' + Math.max(.09, 1 - guino) + ')';
        const s = g('s'); s.style.left = PX + 42 + 'px'; s.style.top = '286px'; s.style.opacity = .13 * sal * (1 - h / 90); s.style.transform = 'scaleX(' + (1 - h / 150) + ')';
        g('z').style.left = en ? '-300px' : Z + 'px';                // el brillo recorre la línea: está cargando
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
