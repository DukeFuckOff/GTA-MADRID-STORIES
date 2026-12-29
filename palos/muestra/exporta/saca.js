// Saca el modelo de foto de la página 3D a piezas.json: node saca.js SALIDA [puerto que sirve palos/]
const { chromium } = require('playwright'), fs = require('fs'), O = process.argv[2], P0 = 'http://127.0.0.1:' + (process.argv[3] || 8769) + '/muestra/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); await p.goto(P0 + 'index.html', { waitUntil: 'commit' }); await p.setContent('<canvas id=c width=64 height=64></canvas>');
  for (const f of ['three.min.js', 'escena.js']) await p.addScriptTag({ url: P0 + f });
  const L = await p.evaluate(async r => {
    const A = await ArmpalEscena(document.getElementById('c'), { ruta: r, solo: 1 }), m = A.MO.foto, T = A.T, K = 97.5, G = {}; /* a milímetros */
    m.dobla(180, 0); m.abre(0); m.tapa.rotation.set(0, 0, 0); m.tapa.position.set(0, 0, 0); m.todo.position.set(0, 0, 0); m.todo.rotation.set(0, 0, 0); m.todo.updateMatrixWorld(true);
    const NM = {}; const nom = o => { if (o === m.ar) return 'Tapa_Pantalla_dentro'; if (o === m.ab) return 'Base_Pantalla'; if (o === m.fu) return 'Tapa_Pantalla_fuera'; if ((m.frT || []).includes(o)) return 'Tapa_Borde_pantalla'; if ((m.frB || []).includes(o)) return 'Base_Borde_pantalla'; let q = o, g = 'Base'; while (q) { if (q === m.tapa) g = 'Tapa'; if (q === m.abajo) g = 'Correa'; if (q.parent === m.todo && q.isGroup && q !== m.tapa && q !== m.abajo && q.children.some(c => c.isMesh)) g = q.children.length === 1 ? 'Bisagra' : 'SIM'; q = q.parent; } return g + '_' + (o.material._n || 'Pieza'); };
    const vis = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
    const NO = { Marco_metal: 'Aluminio', Metal_claro: 'Metal_pulido', Blanco: 'Soporte', Cuero_negro: 'Correa' }, otros = [];
    m.todo.traverse(o => { if (!o.isMesh || !vis(o) || o === m.ar.vidrio || o === m.ab.vidrio || o === m.fu.vidrio) return; const M = o.material, h = '#' + M.color.clone().convertLinearToSRGB().getHexString(); M._n = NO[M.name] || M.name || 'c' + h.slice(1);
      const k = nom(o), e = G[k] || (G[k] = { n: k, p: [], no: [], u: [], c: M.color.toArray(), r: M.roughness == null ? .35 : M.roughness, m: M.metalness || 0, o: M.transparent ? M.opacity : 1 }), g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = g.attributes, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(o.matrixWorld);
      for (let j = 0; j < a.position.count; j++) { v.fromBufferAttribute(a.position, j).applyMatrix4(o.matrixWorld); e.p.push(+(v.x * K).toFixed(4), +(v.y * K).toFixed(4), +(v.z * K).toFixed(4)); v.fromBufferAttribute(a.normal, j).applyMatrix3(nm).normalize(); e.no.push(+v.x.toFixed(4), +v.y.toFixed(4), +v.z.toFixed(4)); e.u.push(a.uv ? +a.uv.getX(j).toFixed(5) : 0, a.uv ? +(1 - a.uv.getY(j)).toFixed(5) : 0); } });
    return Object.values(G);
  }, P0);
  await b.close(); fs.mkdirSync(O, { recursive: true }); fs.writeFileSync(O + '/piezas.json', JSON.stringify(L)); console.log(L.map(e => e.n + ' ' + e.p.length / 9).join('\n'));
})();
