// =====================================================================
//  shops.js — más comercio en las calles de Madrid:
//  · Tiendas de decoración (no se puede entrar): panaderías, estancos,
//    fruterías, ópticas, zapaterías, ferreterías, churrerías…
//  · Tiendas nuevas con mostrador: farmacia, comida rápida, lotería y
//    concesionario de coches
//  · Talleres mecánicos (reparar y tunear) repartidos por la ciudad
//  · Logros, reacciones de la gente y Lotería de Navidad
// =====================================================================
Object.assign(BRANDS, {
  mecanico: { t: 'TALLER MECÁNICO', bg: '#1a1a1a', fg: '#ffcc00', acc: '#ffcc00', glow: '#ffcc55' },
  farmacia: { t: 'FARMACIA', bg: '#0f7a3a', fg: '#ffffff', acc: '#3cff7a', glow: '#3cff7a' },
  concesionario: { t: 'CONCESIONARIO', bg: '#0b1d3a', fg: '#ffffff', acc: '#d4161c', glow: '#7ab0ff' },
  loteria: { t: 'LOTERÍA', bg: '#f6c400', fg: '#1a3a8a', acc: '#1a3a8a', glow: '#ffd23a' },
  comida: { t: 'BOCATAS EL CHULAPO', bg: '#c8102e', fg: '#ffe08a', acc: '#ffe08a', glow: '#ff7a3a' },
  kebab: { t: 'KEBAB LAVAPIÉS', bg: '#1a1a1a', fg: '#ff9a1a', acc: '#ff9a1a', glow: '#ff9a1a' },
  pizza: { t: 'PIZZERÍA MAMMA MADRID', bg: '#1f6a3a', fg: '#ffffff', acc: '#c8102e', glow: '#ffffff' },
  kiosco: { t: 'PRENSA · REVISTAS', bg: '#1a3a6a', fg: '#ffffff', acc: '#ffd400', glow: '#9fd0ff' },
  electronica: { t: 'MEGATECH', bg: '#101820', fg: '#00e0ff', acc: '#00e0ff', glow: '#00e0ff' },
  burger: { t: 'BURGER CASTIZO', bg: '#2a1a10', fg: '#ffb21a', acc: '#ffb21a', glow: '#ffb21a' },
});
const DECO_SHOPS = [
  ['PANADERÍA LA ESPIGA', '#f4e2b8', '#7a4a1a', '#ffcc88'], ['FRUTERÍA PEPI', '#2f8a3a', '#ffffff', '#9aff8a'], ['ESTANCO', '#7a1010', '#f2c200', '#ffcc55'], ['LIBRERÍA EL QUIJOTE', '#1a2a4a', '#f4efe4', '#9ab0ff'],
  ['ÓPTICA VISIÓN', '#ffffff', '#1a4aa0', '#7ab0ff'], ['ZAPATERÍA', '#3a2a1a', '#f4e2b8', '#ffcc88'], ['FERRETERÍA', '#d4161c', '#ffffff', '#ff6a5a'], ['CHURRERÍA', '#f2c200', '#7a2a10', '#ffd23a'],
  ['PASTELERÍA', '#f6d6e0', '#a01a4a', '#ff9ac0'], ['JOYERÍA ORO', '#111111', '#d8a93e', '#ffd36a'], ['JUGUETERÍA', '#1a4aa0', '#ffd400', '#7ab0ff'], ['MERCERÍA', '#f4efe4', '#5a2a6a', '#d8a0ff'],
  ['INMOBILIARIA', '#0c3d8c', '#ffffff', '#4d8dff'], ['LAVANDERÍA', '#e8f4fa', '#1a6aa0', '#9fd0ff'], ['MÓVILES Y REPARACIÓN', '#111111', '#3cff7a', '#3cff7a'], ['COPISTERÍA', '#ffffff', '#222222', '#dddddd'],
  ['HELADERÍA', '#ffe8f0', '#ff4a8a', '#ff9ac0'], ['CAFETERÍA', '#4a2a1a', '#f4e2b8', '#ffb87a'], ['ASADOR', '#2a1a10', '#ff9a1a', '#ff9a1a'], ['BAZAR TODO A 1 €', '#d4161c', '#ffd400', '#ffd400'],
  ['MULTIPRECIO', '#ffd400', '#d4161c', '#ffd400'], ['PELUQUERÍA CANINA', '#9ad0ff', '#1a2a4a', '#9ad0ff'], ['TIENDA DE VINOS', '#5a1020', '#f4e2b8', '#ff7a8a'], ['ULTRAMARINOS', '#e8e0c8', '#3a5a2a', '#e8e0c8'],
];
const COUNTER_SHOPS = [
  ['farmacia', 'Farmacia Gran Vía', 'farmacia', 40.4196, -3.7022, 9, 12, 6], ['farmacia', 'Farmacia de Lavapiés', 'farmacia', 40.4089, -3.7012, 9, 12, 5], ['farmacia', 'Farmacia Chamberí', 'farmacia', 40.4342, -3.7012, 9, 12, 6], ['farmacia', 'Farmacia Salamanca', 'farmacia', 40.4260, -3.6800, 9, 12, 6], ['farmacia', 'Farmacia de Atocha', 'farmacia', 40.4092, -3.6930, 9, 12, 5],
  ['comida', 'Bocatas El Chulapo', 'comida', 40.4157, -3.7066, 9, 12, 5], ['kebab', 'Kebab Lavapiés', 'comida', 40.4083, -3.7025, 8, 12, 5], ['pizza', 'Pizzería Mamma Madrid', 'comida', 40.4268, -3.7048, 10, 12, 6], ['burger', 'Burger Castizo', 'comida', 40.4232, -3.6990, 10, 12, 6], ['comida', 'Bocatas El Chulapo Moncloa', 'comida', 40.4345, -3.7180, 9, 12, 5],
  ['loteria', 'Lotería La Castiza', 'loteria', 40.4189, -3.7046, 8, 12, 6], ['loteria', 'Lotería El Gato Negro', 'loteria', 40.4255, -3.6925, 8, 12, 6], ['loteria', 'Lotería de Vallecas', 'loteria', 40.3955, -3.6640, 8, 12, 5],
  ['kiosco', 'Quiosco de Sol', 'kiosco', 40.4172, -3.7040, 6, 8, 4], ['kiosco', 'Quiosco de Argüelles', 'kiosco', 40.4300, -3.7150, 6, 8, 4], ['kiosco', 'Quiosco de Goya', 'kiosco', 40.4245, -3.6760, 6, 8, 4],
  ['electronica', 'MegaTech Preciados', 'electronica', 40.4185, -3.7060, 12, 14, 5], ['electronica', 'MegaTech Princesa', 'electronica', 40.4290, -3.7140, 12, 14, 5],
  ['concesionario', 'Concesionario Castellana', 'concesionario', 40.4485, -3.6912, 30, 18, 3], ['concesionario', 'Motor Madrid Sur', 'concesionario', 40.3905, -3.6955, 30, 18, 2],
];
const MECHANICS = [['Taller Mecánico Paco', 40.3962, -3.7092], ['Talleres El Castizo', 40.4572, -3.6992], ['Taller Rayo', 40.4385, -3.7052], ['Neumáticos Vallekas', 40.3932, -3.6652], ['Chapa y Pintura Carabanchel', 40.3905, -3.7240], ['Taller Ventas', 40.4300, -3.6650]];
const _bsp = buildShopsAndPlaces;
buildShopsAndPlaces = function () { _bsp(); try { buildMoreShops(); } catch (e) { console.warn('tiendas', e); } };
function placeTry(la, lo, w, d) { let p = placeAlongRoad(la, lo, w, d); for (let k = 1; !p && k < 14; k++) { const a = k * 2.4, r = .0006 * Math.ceil(k / 3); p = placeAlongRoad(la + Math.sin(a) * r, lo + Math.cos(a) * r * 1.3, w, d); } return p; }
function buildMoreShops() {
  // tiendas con mostrador
  for (const [brand, name, type, la, lo, w, d, fl] of COUNTER_SHOPS) { const p = placeTry(la, lo, w, d); if (!p) { console.warn('sin sitio', name); continue; } const id = SHOPS.length;
    addBuilding(p.x, p.z, p.w, p.d, p.rot, fl, { shop: 1, info: { shop: id } }); storefront(p, brand, p.w); placeSign(p, brand, Math.min(p.w * .85, 12), Math.min(p.w * .85, 12) / 4.2, 4.1);
    const s = { id, brand, name, type, x: p.door[0], z: p.door[1], p, robbedT: -1e9, hp: 0, counter: 1 }; SHOPS.push(s); DOORS.push({ kind: 'counter', shop: s, x: s.x, z: s.z });
    if (type === 'farmacia') { const [cx, cz] = frontPt(p, p.w / 2 - .6, .5), g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x0a3a1a, emissive: 0x3cff7a, emissiveIntensity: 1.6 }); for (const [a, b] of [[1, .32], [.32, 1]]) { const q = new THREE.Mesh(GEO.box, m); q.scale.set(a, b, .12); g.add(q); } g.position.set(cx, 4.6, cz); g.rotation.y = Math.atan2(p.fx, p.fz) + PI / 2; g.userData.abs = 1; scene.add(g); WFX.neons.push(m); SHOPX.cross.push(g); }
  }
  // talleres mecánicos: portón y foso; se entra con el coche cerca
  for (const [name, la, lo] of MECHANICS) { const p = placeTry(la, lo, 18, 16); if (!p) continue; const id = SHOPS.length;
    addBuilding(p.x, p.z, p.w, p.d, p.rot, 2, { shop: 1, col: 0xb8b2a6, info: { shop: id } }); placeSign(p, 'mecanico', 12, 2.2, 5.2);
    const f = FR(p.x, p.z, p.rot), sgn = p.side > 0 ? -1 : 1, fz = sgn * (p.d / 2 + .06);
    const door = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#6a6e74'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); }), roughness: .5, metalness: .6 }));
    const [dx, dz] = f.w(0, fz); door.position.set(dx, 1.4, dz); door.rotation.y = p.rot; door.scale.set(8, 1.6, .12); scene.add(door); // portón medio subido
    const dark = new THREE.Mesh(GEO.box, stdMat(0x0a0a0c, .9)); dark.position.set(dx, 2.6, dz - sgn * .02); dark.rotation.y = p.rot; dark.scale.set(8, .01, .05); scene.add(dark);
    fb(LMB, 'dark', f, 0, 1.0, fz - sgn * .02, 8, 2, .06); fb(LMB, 'concrete', f, 0, .03, fz + sgn * 4, 10, .06, 8);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.35, .14, 8, 16), stdMat(0x151515, .9)); const [tx, tz] = f.w(s * 6, fz + sgn * .6); t.position.set(tx, .35, tz); t.rotation.y = p.rot; scene.add(t); const t2 = t.clone(); t2.position.y = .62; scene.add(t2); }
    const s = { id, brand: 'mecanico', name, type: 'mecanico', x: p.door[0], z: p.door[1], p, robbedT: -1e9, hp: 0, counter: 1 }; SHOPS.push(s);
    const [rx, rz] = f.w(0, fz + sgn * 4); DOORS.push({ kind: 'repair', x: rx, z: rz, r: 9, label: '🔧 ' + name });
  }
  // tiendas de decoración en los bajos de las calles con nombre del centro
  const [sx, sz] = LL(40.4169, -3.7035); let n = 0; const used = [];
  const edges = RG.edges.filter(e => !e.dead && e.name && e.type !== 'hw' && e.type !== 'ring' && hyp(RG.nodes[e.a].x - sx, RG.nodes[e.a].z - sz) < 2800 && hyp(RG.nodes[e.b].x - RG.nodes[e.a].x, RG.nodes[e.b].z - RG.nodes[e.a].z) > 45);
  for (let i = 0; i < edges.length && n < 90; i++) { const e = edges[(i * 7919) % edges.length]; if (srnd(0, 1) > .55) continue; const A = RG.nodes[e.a], B = RG.nodes[e.b], x = (A.x + B.x) / 2, z = (A.z + B.z) / 2;
    if (used.some(u => hyp(u[0] - x, u[1] - z) < 60)) continue; const w = 8 + Math.floor(srnd(0, 4)), p = placeAlongRoad([x, z], null, w, 11); if (!p) continue; used.push([x, z]);
    const [t, bg, fg, glow] = DECO_SHOPS[n % DECO_SHOPS.length], key = 'deco' + n; BRANDS[key] = { t, bg, fg, acc: fg, glow };
    addBuilding(p.x, p.z, p.w, p.d, p.rot, 4 + Math.floor(srnd(0, 3)), { shop: 1 }); storefront(p, key, p.w); placeSign(p, key, Math.min(p.w * .85, 10), Math.min(p.w * .85, 10) / 4.6, 4); SHOPX.deco.push({ n: t, x: p.door[0], z: p.door[1] }); n++; }
}
const SHOPX = { cross: [], deco: [] };
Object.assign(BLIPS.shop, { mecanico: ['🔧', '#ffcc00'], farmacia: ['✚', '#3cff7a'], concesionario: ['🚗', '#7ab0ff'], kiosco: ['📰', '#9fd0ff'], electronica: ['📱', '#00e0ff'], loteria: ['🍀', '#f6c400'], comida: ['🍔', '#ff9a1a'] });
// ---------------- mostradores ----------------
function payAny(c) { if (player.cash >= c) { addMoney(-c); return true; } if (player.cash + player.bank >= c) { player.bank -= c - player.cash; addMoney(-player.cash); return true; } UI.toast('No tienes suficiente dinero'); return false; }
function counterMenu(s) {
  if (s.type !== 'comida' && (G.hour > 22.5 || G.hour < 8.5)) { notify('🔒 ' + s.name + ' está cerrado (abre de 9:00 a 22:30).'); return; }
  let items = [], title = s.name;
  if (s.type === 'farmacia') items = [['🩹 Tiritas y vendas', 8, () => { player.hp = Math.min(100, player.hp + 20); }, '+20 salud'], ['💊 Botiquín completo', 25, () => { player.hp = 100; }, 'Salud al máximo'], ['🥤 Bebida isotónica', 3, () => { player.stamina = 1; if (player.fatigue != null) player.fatigue = Math.max(0, player.fatigue - .35); }, 'Quita el cansancio'], ['🧴 Crema solar', 9, () => notify('🧴 Protegido del sol de Madrid. Muy útil en agosto.'), 'Por si acaso']];
  else if (s.type === 'comida') { const M = { comida: [['🥪 Bocata de calamares', 4.5, 35], ['🥓 Bocata de panceta', 4, 30], ['🍺 Caña', 2.5, 5]], kebab: [['🌯 Durum mixto', 6, 45], ['🍟 Patatas kebab', 4, 25], ['🥤 Refresco', 2, 5]], pizza: [['🍕 Porción margarita', 3.5, 25], ['🍕 Pizza familiar', 14, 80], ['🥤 Refresco', 2, 5]], burger: [['🍔 Burger castiza', 9, 55], ['🍔 Doble con bacon', 12, 70], ['🍟 Patatas', 3, 20]] }[s.brand] || [];
    items = M.map(([n, pr, hp]) => [n, pr, () => eat(n.slice(3), 0, hp, hp / 80), '+' + hp + ' salud']); }
  else if (s.type === 'loteria') items = [['🎟️ Rasca y gana', 2, () => scratch(), 'Premio al momento'], ['🎄 Décimo de Navidad', 20, () => buyDecimo(), 'El Gordo: 400.000 €'], ['🔍 Comprobar mis décimos', 0, () => checkDecimos(), (player.decimos || []).length + ' décimos']];
  else if (s.type === 'kiosco') items = [['📰 Periódico del día', 1.5, () => newspaper(), 'Qué se cuenta de ti en Madrid'], ['🎫 Cupón de la ONCE', 2, () => scratch(), 'Sorteo al momento'], ['🍬 Bolsa de chuches', 1, () => { player.hp = Math.min(100, player.hp + 5); }, '+5 salud'], ['🗺️ Plano de Madrid', 3, () => { UI.waypoint = null; notify('🗺️ Todas las tiendas ya salen en tu mapa (M).'); }, 'Para no perderte']];
  else if (s.type === 'electronica') items = [['📡 Detector de policía', 450, () => { player.radar = 1; notify('📡 Te avisaré cuando haya policía cerca.'); }, player.radar ? 'Ya lo tienes' : 'Avisa si hay patrullas cerca'], ['📱 Móvil nuevo', 699, () => { player.phoneSkin = ((player.phoneSkin || 0) + 1) % 4; phoneSkin(); notify('📱 Móvil nuevo. Ahora sí que eres alguien.'); }, 'Cambia el color de tu móvil'], ['🎧 Auriculares', 59, () => { player.buds = 1; notify('🎧 Ahora oyes la radio también andando: pulsa O para encenderla o cambiar de emisora.'); }, 'Radio también andando'], ['🔋 Batería externa', 25, () => notify('🔋 Cargada. No sirve de mucho, pero mola.'), 'Por si acaso']];
  else if (s.type === 'concesionario') items = CAR_SALE.map(([t, pr]) => [VDEF[t] ? VDEF[t].n : t, pr, () => buyCar(s, t), 'Nuevo, con matrícula']);
  const p = UI.openPanel('counter', `<header><h3>${title}</h3><span>${player.cash.toLocaleString('es-ES')} € · 🏦 ${player.bank.toLocaleString('es-ES')} €</span></header><div class="list">${items.map((it, i) => `<div class="row" data-i="${i}"><span class="nm">${it[0]}<small>${it[3] || ''}</small></span><span class="pr">${it[1] ? it[1].toLocaleString('es-ES', { minimumFractionDigits: it[1] % 1 ? 2 : 0 }) + ' €' : ''}</span></div>`).join('')}</div>`);
  p.querySelectorAll('[data-i]').forEach(r => r.onclick = () => { const it = items[+r.dataset.i]; if (it[1] && !payAny(it[1])) return; AU.cash && it[1] && AU.click(); it[2](); UI.close(); });
}
const CAR_SALE = [['scooter', 2500], ['bike', 450], ['moto', 9000], ['city', 11000], ['compact', 14000], ['hothatch', 24000], ['sedan', 21000], ['wagon', 23000], ['mpv', 26000], ['suv', 34000], ['pickup', 30000], ['cabrio', 62000], ['muscle', 58000], ['luxury', 95000], ['sport', 120000]];
function buyCar(s, t) { const r = roadPoint(s.x, s.z), v = spawnVehicle(t, r.x, r.z, r.h || 0, { parked: 1 }); v.keep = 1; v.owned = 1; player.lastVeh = v; UI.waypoint = { x: r.x, z: r.z }; notify(`🚗 ¡Enhorabuena! Tu ${VDEF[t].n} te espera en la puerta. Guárdalo en tu garaje para no perderlo.`); bump('cars'); }
function scratch() { const r = Math.random(); let w = 0; if (r < .005) w = 1000; else if (r < .03) w = 100; else if (r < .12) w = 10; else if (r < .3) w = 2; if (w) { addMoney(w); AU.cash(); notify('🎟️ ¡Premio! +' + w + ' €'); if (w >= 100) bump('lotto'); } else notify('🎟️ Nada… «sigue intentándolo».'); }
function buyDecimo() { player.decimos = player.decimos || []; const num = String(ri(100000)).padStart(5, '0'); player.decimos.push({ num, day: gameDay() }); notify(`🎄 Décimo nº <b>${num}</b>. El sorteo es al día siguiente (o el 22 de diciembre de verdad).`); }
function gameDay() { return Math.floor((G.playTime || 0) / (CFG.dayLen * 60)); }
function checkDecimos() { const L = player.decimos || []; if (!L.length) { notify('No tienes décimos.'); return; } const d = new Date(), real = d.getMonth() === 11 && d.getDate() >= 22; let won = 0, out = [], keep = [];
  for (const t of L) { if (!real && gameDay() <= t.day) { keep.push(t); continue; } const r = Math.random(); let w = 0, k = ''; if (r < .001) { w = 400000; k = '¡EL GORDO!'; } else if (r < .004) { w = 125000; k = 'Segundo premio'; } else if (r < .02) { w = 1000; k = 'Pedrea'; } else if (r < .12) { w = 20; k = 'Reintegro'; } won += w; out.push(`${t.num}: ${w ? k + ' · ' + w.toLocaleString('es-ES') + ' €' : 'nada'}`); }
  player.decimos = keep; if (!out.length) { notify('⏳ Tus décimos aún no han entrado en sorteo. Vuelve mañana.'); return; }
  if (won) { player.bank += won; AU.cash(); if (won >= 100000) { UI.banner('¡TE HA TOCADO!', won.toLocaleString('es-ES') + ' € en el banco', '#ffd23a', 5); xSay && xSay(won.toLocaleString('es-ES') + ' euros', 1.6, .9); bump('lotto'); chirp('¡Ha caído el Gordo en Madrid! 🎄💰', '@LoteriaNacional_fan'); } }
  notify('🎄 Resultados:<br>' + out.join('<br>') + (won ? `<br><b>Total: ${won.toLocaleString('es-ES')} € (al banco)</b>` : ''), 8); }
function newspaper() { const st = player.stats, h = [];
  h.push(st.robberies ? `«Ola de atracos en Madrid: ya van ${st.robberies}»` : '«Madrid, una ciudad tranquila… de momento»');
  if (st.kills) h.push(`«La policía busca al responsable de ${st.kills} muertes»`); if (Object.keys(player.turf || {}).length) h.push(`«Una nueva banda controla ${Object.keys(player.turf).length} barrios del sur»`);
  h.push(pick(['«Atasco histórico en la M-30»', '«El Real Madrid y el Atleti, empatados en el derbi»', '«Sube otra vez el precio del alquiler»', '«Récord de turistas en la Puerta del Sol»', '«Obras en la Castellana hasta 2030»']));
  if (cnt('lotto')) h.push('«Un vecino de Madrid gana un buen pellizco en la lotería»');
  UI.openPanel('news', `<header><h3>📰 EL DIARIO DE MADRID</h3><span>${new Date().toLocaleDateString('es-ES')}</span></header><div class="list">${h.map(t => `<div class="row"><span class="nm">${t}</span></div>`).join('')}</div><footer><span>Esc cerrar</span></footer>`); }
function phoneSkin() { const el = $('phone'); if (!el) return; el.style.filter = ['', 'hue-rotate(140deg)', 'hue-rotate(260deg) saturate(1.4)', 'grayscale(.8) brightness(1.2)'][player.phoneSkin || 0]; }
function radarUpdate() { if (!player.radar || G.wanted) return; let d = 1e9; for (const v of VEHS) if (v.police && !v.dead) d = Math.min(d, hyp(v.x - player.x, v.z - player.z)); for (const n of PEDS) if (n.role === 'cop' && !n.dead) d = Math.min(d, hyp(n.x - player.x, n.z - player.z)); if (d < 90 && G.T - (player.radarT || -99) > 20) { player.radarT = G.T; UI.toast('📡 Policía cerca (' + Math.round(d) + ' m)'); AU.tone(1200, .08, .05); AU.tone(1200, .08, .05, 'sine', .15); } }
const _ni2 = nearInteract;
nearInteract = function () { const r = _ni2(); if (r) return r; if (player.veh || G.inside) return null; let best = null, bd = 2.4; for (const d of DOORS) if (d.kind === 'counter') { const dd = hyp(d.x - player.x, d.z - player.z); if (dd < bd) { bd = dd; best = d; } } return best ? { label: { farmacia: '💊 ', comida: '🍔 ', loteria: '🍀 ', concesionario: '🚗 ', kiosco: '📰 ', electronica: '📱 ' }[best.shop.type] + best.shop.name, fn: () => counterMenu(best.shop) } : null; };
// =====================================================================
//  LOGROS
// =====================================================================
const ACH = [
  ['atraco', '💰', 'Primer palo', 'Atraca una tienda o un cajero', () => player.stats.robberies >= 1], ['rico', '💎', 'Millonario', 'Junta 1.000.000 € entre efectivo y banco', () => player.cash + player.bank >= 1e6],
  ['metro', '🚇', 'Usuario del Metro', 'Haz 5 viajes en Metro', () => cnt('metro') >= 5], ['rider', '🛵', 'Rider del mes', '10 servicios de reparto o taxi', () => cnt('jobs') >= 10],
  ['samur', '🚑', 'Ángel de la guarda', '5 pacientes llevados al hospital', () => cnt('samur') >= 5], ['fire', '🚒', 'Bombero torero', 'Apaga 5 incendios', () => cnt('fire') >= 5],
  ['vigil', '🚓', 'Justiciero', 'Detén a 5 sospechosos', () => cnt('vigil') >= 5], ['turf1', '⚔️', 'Rey del barrio', 'Conquista un territorio', () => Object.keys(player.turf || {}).length >= 1],
  ['turf4', '👑', 'Dueño de Madrid', 'Conquista los 4 territorios', () => Object.keys(player.turf || {}).length >= 4], ['prop', '🏠', 'Propietario', 'Compra una propiedad', () => Object.keys(player.props || {}).length >= 1],
  ['garage', '🅿️', 'Coleccionista', 'Llena tu garaje (4 coches)', () => (player.garage || []).length >= 4], ['six', '🪖', 'Enemigo público', 'Llega a 6 estrellas', () => G.wanted >= 6],
  ['fly', '✈️', 'Piloto', 'Pilotaje al 50 %', () => (player.skills || {}).fly >= 50], ['friend', '❤️', 'Buena gente', 'Llega a 50 de amistad con alguien', () => Object.values(player.friends || {}).some(f => f >= 50)],
  ['cars', '🚗', 'Coche nuevo', 'Compra un coche en un concesionario', () => cnt('cars') >= 1], ['lotto', '🍀', 'Con suerte', 'Gana 100 € o más en la lotería', () => cnt('lotto') >= 1],
  ['stocks', '📈', 'Inversor', 'Ten acciones en bolsa', () => Object.values(player.shares || {}).some(n => n > 0)], ['bells', '🍇', 'Campanadas', 'Tómate las uvas en Sol', () => FIESTA.bells],
  ['level10', '⭐', 'Veterano', 'Llega al nivel 10', () => player.level >= 10], ['km', '🛣️', 'Conductor incansable', 'Recorre 100 km', () => (player.stats.driven || 0) >= 100000],
];
function cnt(k) { return (player.cnt || {})[k] || 0; }
function bump(k, n = 1) { player.cnt = player.cnt || {}; player.cnt[k] = (player.cnt[k] || 0) + n; }
function achUpdate() { player.ach = player.ach || {}; for (const [id, ic, n, d, ok] of ACH) { if (player.ach[id]) continue; let r = false; try { r = ok(); } catch (e) { } if (r) { player.ach[id] = 1; UI.banner(ic + ' LOGRO', n, '#6fd35f', 3.2); AU.tone(880, .15, .06); AU.tone(1320, .25, .06, 'sine', .15); addExp(50); } } }
// contadores: se enganchan a lo que ya existe
const _jobPay = jobPay; jobPay = function (base, msg) { const k = LIFE.job && LIFE.job.kind; if (k) bump(k); return _jobPay(base, msg); };
const _metroRide = metroRide; metroRide = function (...a) { bump('metro'); return _metroRide(...a); };
const _travel = travel; travel = function (x, z, mins, label, after) { if (/Estación/.test(label || '')) bump('metro'); return _travel(x, z, mins, label, after); };
const _addMoneyJ = addMoney; addMoney = function (n) { if (n > 0 && LIFE.job && (LIFE.job.kind === 'rider' || LIFE.job.kind === 'taxi') && !addMoney._lock) bump('jobs'); return _addMoneyJ(n); };
PHONE_EXTRA.push(['logros', '🏆', 'Logros']);
PHONE_VIEWS.logros = () => { player.ach = player.ach || {}; const done = ACH.filter(a => player.ach[a[0]]).length; return `<h3>🏆 Logros · ${done}/${ACH.length}</h3>${ACH.map(([id, ic, n, d]) => `<p style="opacity:${player.ach[id] ? 1 : .45}">${ic} <b>${n}</b>${player.ach[id] ? ' ✅' : ''}<br><small>${d}</small></p>`).join('')}<p class="ph-dim">Atracos: ${player.stats.robberies} · Muertes causadas: ${player.stats.kills || 0} · Km: ${((player.stats.driven || 0) / 1000).toFixed(1)}</p>`; };
// =====================================================================
//  REACCIONES DE LA GENTE (armas a la vista y cómo vas vestido)
// =====================================================================
function reactUpdate() {
  if (player.veh || G.inside || player.dead) return; const w = WBYID[player.wid], armed = w && player.wid !== 'fists' && !w.melee;
  for (const n of PEDS) { if (n.dead || n.role !== 'civ' || n.story || n.reacted && G.T - n.reacted < 30) continue; const d = hyp(n.x - player.x, n.z - player.z); if (d > 7) continue;
    if (armed && (w.cls >= 2 || player.aiming)) { n.reacted = G.T; say3D(n, pick(['¡Ese tío lleva un arma!', '¡Cuidado, que va armado!', 'Madre mía, ¿eso es de verdad?'])); panicNPC(n, player.x, player.z); return; }
    if (Math.random() < .04) { n.reacted = G.T; const L = player.look || {}; say3D(n, pick(L.sex ? ['¡Qué guapa vas hoy!', 'Me encanta tu look.', 'Ese conjunto es de Serrano, fijo.'] : ['¡Vaya pintas, chaval!', 'Qué elegante, ni que fueras a una boda.', 'Ese chándal es de los 90, ¿no?', '¡Fiera, máquina, crack!'])); return; } }
}
// ---------------- bucle ----------------
const SHOPS_TICK = { t: 0 };
function shopsUpdate(dt) {
  for (const g of SHOPX.cross) g.rotation.y += dt * 1.2;
  if ((SHOPS_TICK.t -= dt) > 0 || G.state !== 'play') return; SHOPS_TICK.t = 1; achUpdate(); radarUpdate(); if (Math.random() < .3) reactUpdate();
}
// auriculares: radio también a pie (O enciende / cambia de emisora / apaga)
const _radioUpdS = radioUpdate;
radioUpdate = function (dt) { if (RADIO.foot && (player.veh || G.inside || !player.buds || G.state !== 'play')) { RADIO.foot = 0; if (!player.veh && RADIO.on) radioSet(false); }
  if (RADIO.foot) { if (!RADIO.on) radioSet(true, RADIO.st || 0); return; } _radioUpdS(dt); };
addEventListener('keydown', e => { if (e.code !== 'KeyO' || G.state !== 'play' || player.veh || UI.modal || !player.buds || G.inside) return;
  if (!RADIO.foot) { RADIO.foot = 1; radioSet(true, RADIO.lastSt != null ? RADIO.lastSt : 0); UI.toast('🎧 ' + RADIO_ST[RADIO.st].n); }
  else if (RADIO.st < RADIO_ST.length - 1) { radioSet(true, RADIO.st + 1); UI.toast('🎧 ' + RADIO_ST[RADIO.st].n); } else { RADIO.foot = 0; RADIO.lastSt = 0; radioSet(false); UI.toast('🎧 Radio apagada'); } });
