// =====================================================================
//  pisos.js — pisos en venta y alquiler por los barrios de Madrid + amueblarlos
//  · Cartel 🏠 en el portal: E para ver el piso, comprarlo o alquilarlo
//  · Alquiler: se cobra cada 7 días de juego (si no pagas, desahucio)
//  · Dentro: 📦 Amueblar (catálogo de muebles con precio) y los muebles sirven:
//    cama → dormir y guardar · cocina → cocinar (quita hambre) · sofá + tele → descansar
//    consola → jugar · escritorio con PC → teletrabajar (+dinero) · ducha → asearse
// =====================================================================
const PISOS = [
  { id: 'lav', n: 'Estudio en Lavapiés', ll: [40.4085, -3.7012], buy: 165000, rent: 850 },
  { id: 'usera', n: 'Piso en Usera', ll: [40.3890, -3.7080], buy: 145000, rent: 780 },
  { id: 'tet', n: 'Piso en Tetuán', ll: [40.4600, -3.6990], buy: 210000, rent: 950 },
  { id: 'mal', n: 'Piso en Malasaña', ll: [40.4255, -3.7045], buy: 320000, rent: 1350 },
  { id: 'lat', n: 'Piso en La Latina', ll: [40.4105, -3.7110], buy: 390000, rent: 1500 },
  { id: 'cham', n: 'Piso en Chamberí', ll: [40.4345, -3.7005], buy: 450000, rent: 1650 },
  { id: 'ret', n: 'Piso con vistas al Retiro', ll: [40.4130, -3.6760], buy: 580000, rent: 2000 },
  { id: 'sal', n: 'Piso en el Barrio de Salamanca', ll: [40.4290, -3.6800], buy: 690000, rent: 2300 },
];
// muebles: posición local en el salón (13 x 10 m, puerta en +z)
const FURN = [
  { id: 'cama', n: 'Cama de matrimonio', ic: '🛏️', p: 450, perk: 'Dormir y guardar partida' },
  { id: 'sofa', n: 'Sofá de 3 plazas', ic: '🛋️', p: 380 },
  { id: 'tele', n: 'Tele de 55" con mueble', ic: '📺', p: 520, perk: 'Con el sofá: descansar viendo la tele' },
  { id: 'cocina', n: 'Cocina equipada y nevera', ic: '🍳', p: 1900, perk: 'Cocinar: quita el hambre' },
  { id: 'mesa', n: 'Mesa de comedor y 4 sillas', ic: '🍽️', p: 290 },
  { id: 'consola', n: 'Consola de videojuegos', ic: '🎮', p: 499, perk: 'Echar una partida' },
  { id: 'pc', n: 'Escritorio con ordenador', ic: '💻', p: 1100, perk: 'Teletrabajar: +dinero' },
  { id: 'ducha', n: 'Baño reformado con ducha', ic: '🚿', p: 1400, perk: 'Ducharse: quita el cansancio' },
  { id: 'estante', n: 'Estantería con libros', ic: '📚', p: 160 },
  { id: 'alfombra', n: 'Alfombra', ic: '🟫', p: 90 },
  { id: 'plantas', n: 'Plantas', ic: '🪴', p: 60 },
  { id: 'cuadros', n: 'Cuadros y lámpara de pie', ic: '🖼️', p: 140 },
];
const PISO = { cur: null, furnG: null, mats: null };

function pisoState(id) { player.pisos = player.pisos || {}; return player.pisos[id]; }
function pisosBuild() {
  for (const P of PISOS) { const [x, z] = LL(...P.ll), [wx, wz] = walkPoint(x, z); P.x = wx; P.z = wz;
    // cartel de «SE VENDE / SE ALQUILA» en el portal
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
    g.fillStyle = '#f2c200'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#111'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.fillText('SE VENDE', 128, 46); g.font = 'bold 22px Arial'; g.fillText('o se alquila', 128, 78); g.font = '18px Arial'; g.fillText('🏠 ' + P.n.slice(0, 22), 128, 110);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, .45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide }));
    m.position.set(wx, hAt(wx, wz) + 2.2, wz); m.rotation.y = hash2(wx, wz) * TAU; scene.add(m); P.sign = m;
    const pole = new THREE.Mesh(GEO.cyl, stdMat(0x333333, .5, .5)); pole.scale.set(.04, 2, .04); pole.position.set(wx, hAt(wx, wz) + 1, wz); scene.add(pole);
  }
}
function pisoDaily() {
  if (!player.pisos) return;
  const day = Math.floor(G.playTime / (CFG.dayLen * 60)); if (PISO.day == null) { PISO.day = day; return; } if (day === PISO.day) return; PISO.day = day;
  for (const P of PISOS) { const s = player.pisos[P.id]; if (!s || s.own !== 'rent') continue; s.days = (s.days || 0) + 1; if (s.days < 7) continue; s.days = 0;
    if (player.cash + player.bank < P.rent) { s.own = null; notify('🏠 No has pagado el alquiler de <b>' + P.n + '</b>: te han desahuciado.', 7); continue; }
    const c = Math.min(player.cash, P.rent); addMoney(-c); player.bank -= P.rent - c; notify('🏠 Alquiler de ' + P.n + ': -' + P.rent.toLocaleString('es-ES') + ' €', 5); }
}
function pisoMenu(P) {
  const s = pisoState(P.id), own = s && s.own;
  const p = UI.openPanel('piso', `<header><h3>🏠 ${P.n}</h3><span>${own === 'buy' ? 'TUYO' : own === 'rent' ? 'ALQUILADO' : 'Disponible'}</span></header><div class="list">
    <div class="row dis"><span class="ic">📐</span><span class="nm">Salón-cocina amplio, dormitorio y baño · ${P.buy.toLocaleString('es-ES')} € o ${P.rent.toLocaleString('es-ES')} €/mes<small>El alquiler se cobra cada 7 días de juego</small></span></div>
    ${own ? '<div class="row" data-a="in"><span class="ic">🚪</span><span class="nm">Entrar en casa</span></div>' : '<div class="row" data-a="in"><span class="ic">👀</span><span class="nm">Visitar el piso</span></div><div class="row" data-a="rent"><span class="ic">🔑</span><span class="nm">Alquilar (fianza + 1er mes: ' + (P.rent * 2).toLocaleString('es-ES') + ' €)</span></div><div class="row" data-a="buy"><span class="ic">💶</span><span class="nm">Comprar (' + P.buy.toLocaleString('es-ES') + ' €)</span></div>'}
    ${own === 'rent' ? '<div class="row" data-a="leave"><span class="ic">📦</span><span class="nm">Dejar el alquiler</span></div>' : ''}
  </div><footer><span>Esc cerrar</span></footer>`);
  p.querySelectorAll('[data-a]').forEach(r => r.onclick = () => { const a = r.dataset.a;
    const pay = n => { if (player.cash + player.bank < n) { UI.toast('No te llega el dinero'); return false; } const c = Math.min(player.cash, n); addMoney(-c); player.bank -= n - c; AU.cash(); return true; };
    if (a === 'buy') { if (!pay(P.buy)) return; player.pisos[P.id] = Object.assign(player.pisos[P.id] || { furn: {} }, { own: 'buy' }); UI.close(); G.state = 'play'; notify('🏠 ¡Enhorabuena! <b>' + P.n + '</b> es tuyo. Entra y amuéblalo.'); }
    if (a === 'rent') { if (!pay(P.rent * 2)) return; player.pisos[P.id] = Object.assign(player.pisos[P.id] || { furn: {} }, { own: 'rent', days: 0 }); UI.close(); G.state = 'play'; notify('🔑 Has alquilado <b>' + P.n + '</b>. Entra y amuéblalo.'); }
    if (a === 'leave') { player.pisos[P.id].own = null; UI.close(); G.state = 'play'; notify('Has dejado el piso. Los muebles se quedan guardados por si vuelves.'); }
    if (a === 'in') { UI.close(); G.state = 'play'; pisoEnter(P); }
  });
}
function pisoEnter(P) {
  PISO.cur = P; player.pisos = player.pisos || {};
  enterInterior({ type: 'piso', name: P.n, x: P.x, z: P.z, forceOpen: 1, piso: P, p: { x: P.x, z: P.z } });
  pisoFurnish();
}
// ---------- muebles en 3D ----------
function pisoFurnish() {
  const I = INTERIORS.piso; if (!I) return;
  if (PISO.furnG) { I.grp.remove(PISO.furnG); PISO.furnG.traverse(o => { if (o.geometry && o.geometry !== GEO.box && o.geometry !== GEO.cyl) o.geometry.dispose(); }); }
  const g = new THREE.Group(); PISO.furnG = g; I.grp.add(g); I.bed = null; I.pts = {};
  const s = PISO.cur && player.pisos[PISO.cur.id], F = s ? s.furn || {} : {}, W = I.W, D = I.D;
  const M = PISO.mats || (PISO.mats = { fab: stdMat(0x6a7a8a, .95), fab2: stdMat(0xb8a890, .95), wood: stdMat(0x8a6240, .7), dark: stdMat(0x1c1d20, .4, .3), white: stdMat(0xf4f2ee, .6), steel: stdMat(0xc8ccd0, .3, .8), green: stdMat(0x3c7a3a, .9), rug: stdMat(0x8a3a32, 1), screen: new THREE.MeshStandardMaterial({ color: 0x111418, emissive: 0x2a4a7a, emissiveIntensity: .6, roughness: .2 }), tile: stdMat(0xdde4e8, .4), glass: new THREE.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: .35, roughness: .05 }) });
  const B = (m, x, y, z, w, h, d, ry = 0, geo = GEO.box) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(w, h, d); o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const col = (x, z, w, d) => I.boxes.push({ x: I.ox + x, z: I.oz + z, hw: w / 2, hd: d / 2, y0: 0, y1: 1, furn: 1 });
  I.boxes = I.boxes.filter(b => !b.furn);
  // tabique del dormitorio y del baño (siempre)
  B(M.white, -W / 2 + 3.2, 1.65, -D / 2 + 1.3, .12, 3.3, 2.6); col(-W / 2 + 3.2, -D / 2 + 1.3, .12, 2.6);
  if (F.cama) { B(M.wood, -W / 2 + 1.5, .22, -D / 2 + 1.2, 1.7, .44, 2.1); B(M.white, -W / 2 + 1.5, .52, -D / 2 + 1.25, 1.6, .18, 2); B(M.fab, -W / 2 + 1.5, .63, -D / 2 + 1.75, 1.62, .06, 1.1); B(M.white, -W / 2 + 1.1, .66, -D / 2 + .35, .55, .14, .35); B(M.white, -W / 2 + 1.9, .66, -D / 2 + .35, .55, .14, .35); B(M.wood, -W / 2 + 1.5, .7, -D / 2 + .1, 1.75, 1.1, .08);
    col(-W / 2 + 1.5, -D / 2 + 1.2, 1.7, 2.1); I.bed = { x: I.ox - W / 2 + 1.5, z: I.oz - D / 2 + 1.2, y: .7 }; }
  if (F.sofa) { B(M.fab2, 1.5, .25, 1.2, 2.4, .5, .95); B(M.fab2, 1.5, .65, 1.6, 2.4, .6, .2); B(M.fab2, .38, .4, 1.2, .2, .4, .95); B(M.fab2, 2.62, .4, 1.2, .2, .4, .95); col(1.5, 1.2, 2.4, 1); I.pts.sofa = [1.5, 1.2]; }
  if (F.tele) { B(M.wood, 1.5, .25, -D / 2 + .35, 2, .5, .5); B(M.dark, 1.5, 1.25, -D / 2 + .3, 1.25, .72, .05); const sc = B(M.screen, 1.5, 1.25, -D / 2 + .33, 1.18, .66, .01); col(1.5, -D / 2 + .35, 2, .5); I.pts.tele = [1.5, -D / 2 + .9]; }
  if (F.consola) { B(M.dark, 2.1, .55, -D / 2 + .35, .35, .08, .3); B(M.white, 1.0, .53, -D / 2 + .4, .12, .03, .08); I.pts.consola = [2.1, -D / 2 + 1.1]; }
  if (F.alfombra) { const r = B(M.rug, 1.5, .012, -.5, 3, .02, 2.2); r.castShadow = false; }
  if (F.cocina) { B(M.white, W / 2 - .35, .45, -1, .65, .9, 4); B(M.dark, W / 2 - .35, .92, -1, .67, .04, 4.02); B(M.steel, W / 2 - .35, .95, -2.2, .5, .02, .5); B(M.white, W / 2 - .2, 1.9, -1.5, .4, .7, 3); B(M.steel, W / 2 - .4, 1, 1.5, .75, 2, .7); col(W / 2 - .35, -.5, .7, 5); I.pts.cocina = [W / 2 - 1.1, -1.4]; }
  if (F.mesa) { B(M.wood, -2, .74, 2, 1.6, .05, .9); for (const [a, b] of [[-.7, -.35], [.7, -.35], [-.7, .35], [.7, .35]]) B(M.wood, -2 + a, .37, 2 + b, .05, .72, .05);
    for (const [a, b, r] of [[-.45, -.75, 0], [.45, -.75, 0], [-.45, .75, PI], [.45, .75, PI]]) { B(M.wood, -2 + a, .45, 2 + b, .42, .04, .42); B(M.wood, -2 + a, .7, 2 + b + (r ? .19 : -.19), .42, .5, .04); } col(-2, 2, 1.6, .9); }
  if (F.pc) { B(M.white, W / 2 - .45, .73, -D / 2 + 1.2, .7, .04, 1.4); B(M.white, W / 2 - .45, .36, -D / 2 + .55, .6, .72, .04); B(M.white, W / 2 - .45, .36, -D / 2 + 1.85, .6, .72, .04); B(M.dark, W / 2 - .2, 1.05, -D / 2 + 1.2, .04, .38, .62); B(M.screen, W / 2 - .225, 1.05, -D / 2 + 1.2, .01, .34, .58); B(M.dark, W / 2 - 1, .45, -D / 2 + 1.2, .45, .08, .45); col(W / 2 - .45, -D / 2 + 1.2, .7, 1.4); I.pts.pc = [W / 2 - 1.1, -D / 2 + 1.2]; }
  if (F.ducha) { B(M.tile, -W / 2 + 4.4, .03, -D / 2 + .8, 1.2, .06, 1.2); B(M.glass, -W / 2 + 3.8, 1.05, -D / 2 + .8, .02, 2, 1.2); B(M.steel, -W / 2 + 4.4, 2.05, -D / 2 + .25, .25, .03, .25); B(M.white, -W / 2 + 5.6, .4, -D / 2 + .3, .5, .8, .45); B(M.white, -W / 2 + 5.6, .85, -D / 2 + .3, .55, .1, .5); I.pts.ducha = [-W / 2 + 4.4, -D / 2 + 1.6]; }
  if (F.estante) { B(M.wood, -W / 2 + .2, 1, 1.5, .35, 2, 1.6); const bc = [0x8a2a2a, 0x2a4a8a, 0xd8c070, 0x2a6a3a, 0x5a3a6a]; for (let lv = 0; lv < 4; lv++) for (let k = 0; k < 7; k++) B(stdMat(bc[(lv * 3 + k) % 5], .8), -W / 2 + .3, .35 + lv * .45, .9 + k * .19, .2, .3, .1); col(-W / 2 + .2, 1.5, .4, 1.6); }
  if (F.plantas) for (const [x, z] of [[W / 2 - .5, D / 2 - .6], [-W / 2 + .5, D / 2 - .6], [3.4, 1.6]]) { B(M.white, x, .2, z, .22, .4, .22, 0, GEO.cyl); B(M.green, x, .75, z, .36, .45, .36, 0, GEO.sph); }
  if (F.cuadros) { for (const [x, c] of [[-1.8, 0x3a6a9a], [1.5, 0xc8823a]]) { B(M.wood, x, 1.9, -D / 2 + .04, 1.1, .75, .03); B(stdMat(c, .8), x, 1.9, -D / 2 + .06, .95, .6, .01); } B(M.dark, 3.2, .8, 1.7, .025, 1.6, .025, 0, GEO.cyl); B(new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffd9a0, emissiveIntensity: .8 }), 3.2, 1.7, 1.7, .2, .3, .2, 0, GEO.cyl); }
  // punto para amueblar junto a la puerta
  I.pts.furnish = [-2.5, D / 2 - 1.2];
}
function pisoFurnMenu() {
  const P = PISO.cur, s = P && player.pisos[P.id]; if (!s || !s.own) { UI.toast('Primero tienes que comprar o alquilar el piso'); return; }
  s.furn = s.furn || {};
  const p = UI.openPanel('furn', `<header><h3>📦 Amueblar · ${P.n}</h3><span>${player.cash.toLocaleString('es-ES')} €</span></header><div class="list">${FURN.map(f => `<div class="row ${s.furn[f.id] ? 'dis' : ''}" data-f="${f.id}"><span class="ic">${f.ic}</span><span class="nm">${f.n}<small>${f.perk || ''}</small></span><span class="pr">${s.furn[f.id] ? '✔' : f.p.toLocaleString('es-ES') + ' €'}</span></div>`).join('')}</div><footer><span>Esc cerrar</span></footer>`);
  p.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { const f = FURN.find(q => q.id === r.dataset.f); if (s.furn[f.id]) return;
    if (player.cash + player.bank < f.p) { UI.toast('No te llega el dinero'); return; } const c = Math.min(player.cash, f.p); addMoney(-c); player.bank -= f.p - c; AU.cash();
    s.furn[f.id] = 1; pisoFurnish(); UI.toast(f.ic + ' ' + f.n + ' colocado'); pisoFurnMenu(); });
}
function pisoAct(kind) {
  const hrs = h => { G.hour = (G.hour + h) % 24; if (typeof passTime === 'function') { G.hour = (G.hour - h + 24) % 24; passTime(h); } };
  if (kind === 'cocina') UI.fade(.6, () => { hrs(1); if (player.hunger != null) player.hunger = Math.max(0, player.hunger - .7); player.hp = Math.min(100, player.hp + 15); addMoney(-6); notify('🍳 Te has hecho una tortilla de patatas. Hambre saciada (-6 € de compra).'); });
  if (kind === 'tele') UI.fade(.6, () => { hrs(2); if (player.fatigue != null) player.fatigue = Math.max(0, player.fatigue - .25); player.stamina = 1; notify('📺 Has visto un par de capítulos tirado en el sofá. Descansado.'); });
  if (kind === 'consola') UI.fade(.6, () => { hrs(1); notify(pick(['🎮 Has ganado 3 partidas seguidas. GG.', '🎮 Te han reventado online. Mejor mañana.', '🎮 Una horita de vicio. Ni tan mal.'])); });
  if (kind === 'pc') UI.fade(.6, () => { hrs(4); if (player.fatigue != null) player.fatigue = Math.min(1, player.fatigue + .15); const pay = 60 + ri(90); addMoney(pay); notify('💻 Has teletrabajado 4 horas: +' + pay + ' €'); });
  if (kind === 'ducha') UI.fade(.6, () => { if (player.fatigue != null) player.fatigue = Math.max(0, player.fatigue - .3); player.stamina = 1; notify('🚿 Una ducha y como nuevo.'); });
}
// ---------- enganches ----------
{
  const _ni = nearInteract;
  nearInteract = function () {
    if (G.inside && G.inside.kind === 'piso' && INTERIORS.piso) { const I = INTERIORS.piso, px = player.x - I.ox, pz = player.z - I.oz, P = I.pts || {}, d = k => P[k] && hyp(P[k][0] - px, P[k][1] - pz) < 1.6;
      if (d('furnish')) return { label: '📦 Amueblar el piso', fn: pisoFurnMenu };
      if (d('cocina')) return { label: '🍳 Cocinar', fn: () => pisoAct('cocina') };
      if (d('tele') && P.sofa) return { label: '📺 Ver la tele en el sofá', fn: () => pisoAct('tele') };
      if (d('sofa') && P.tele) return { label: '📺 Ver la tele en el sofá', fn: () => pisoAct('tele') };
      if (d('consola')) return { label: '🎮 Jugar a la consola', fn: () => pisoAct('consola') };
      if (d('pc')) return { label: '💻 Teletrabajar (4 h)', fn: () => pisoAct('pc') };
      if (d('ducha')) return { label: '🚿 Ducharse', fn: () => pisoAct('ducha') };
    }
    if (!G.inside && !player.veh) for (const P of PISOS) if (P.x != null && hyp(P.x - player.x, P.z - player.z) < 2.4) { const s = pisoState(P.id); return { label: '🏠 ' + P.n + (s && s.own ? (s.own === 'buy' ? ' (tuyo)' : ' (alquilado)') : ' · Se vende / alquila'), fn: () => pisoMenu(P) }; }
    return _ni();
  };
  const _sl = snapshotLife; snapshotLife = function (d) { d = _sl(d); d.p.pisos = JSON.parse(JSON.stringify(player.pisos || {})); return d; };
  const _pb = propsBuild; propsBuild = function () { _pb(); try { pisosBuild(); } catch (e) { console.warn('pisos', e); } };
  const _pd = propsDaily; propsDaily = function () { _pd(); pisoDaily(); };
}
