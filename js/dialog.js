// =====================================================================
//  dialog.js — diálogos de ambiente: conversaciones entre peatones en la
//  calle (castizo y de barrio), charlar con cualquiera con E (respuesta
//  según tu pinta: arma, policía, de noche…) y comentarios espontáneos
// =====================================================================
const CONVOS_BANK = [
  [['¿Has visto el precio del alquiler en Lavapiés?', 'Ni me hables, 1.400 por un zulo sin ventanas.', 'Me voy a ir a vivir a Móstoles, te lo juro.']],
  [['¿Una caña en La Latina luego?', 'Venga, pero en la de siempre, que ponen buenas bravas.', 'Hecho. A las ocho en la Cava Baja.']],
  [['Tío, el Metro de Sol a reventar otra vez.', 'Normal, con tanto guiri.', 'Pues mañana cojo la bici, paso.']],
  [['¿Vas al Bernabéu el domingo?', 'Si me toca la entrada de mi cuñado, sí.', 'Pues guárdame un sitio, que yo llevo los bocatas.']],
  [['Mi abuela dice que antes esto eran todo descampados.', 'Y ahora mira, torres por todas partes.', 'Madrid no para, chaval.']],
  [['¿Te has enterado del atraco en la Gran Vía?', 'Sí, dicen que fue un chaval de Plaza de España.', 'Madre mía, cómo está el barrio.']],
  [['Vaya calor que hace, ¿eh?', 'Esto es Madrid, nueve meses de invierno y tres de infierno.', 'Ya ves, me voy al Retiro a la sombra.']],
  [['¿Qué tal el curro?', 'Fatal, mi jefe es un pesado.', 'Como todos, hombre, como todos.']],
  [['Oye, ¿tú sabes dónde está la parada del 27?', 'Ahí en la Castellana, al lado del quiosco.', '¡Gracias, guapa!']],
  [['He visto un tanque por la A-2, te lo juro.', 'Eso será de la base aérea, flipado.', 'Que sí, que iba a toda leche.']],
  [['¿Has probado el bocata de calamares de la Plaza Mayor?', 'Mejor el de la calle Botoneras.', 'Pues invitas tú, listo.']],
  [['Mira ese coche, va a doscientos por Recoletos.', 'Seguro que es una carrera ilegal otra vez.', 'Algún día se matan, ya verás.']],
];
const TALK_BANK = {
  hi: [['¡Ey! ¿Qué tal?', ['Aquí, tirando. ¿Y tú?', 'Bien, bien. Con prisa, perdona.', 'Pues mira, sobreviviendo a Madrid.', '¿Nos conocemos?']],
    ['Perdona, ¿hay algún bar por aquí?', ['Al final de la calle, el de los jamones colgados.', 'Ni idea, no soy de aquí.', 'Cualquiera, esto es Madrid, hay un bar por cada vecino.']],
    ['Bonito día, ¿eh?', ['Si no fuera por la contaminación...', 'Para ir al Retiro, sí señor.', 'Hasta que se nuble, ya verás.']],
    ['¿Sabes qué hora es?', ['Hora de tomar algo, ¿no?', 'Ni idea, se me ha muerto el móvil.', 'Ni que fuera yo un reloj.']]],
  gun: ['¡Eh, eh! ¡Baja eso, por favor!', '¡No me hagas nada, tengo hijos!', '¡Toma, toma la cartera!', '¡Policía! ¡Socorro!'],
  cop: ['Circule, caballero.', 'Ojito, que le tengo fichado.', 'Documentación, por favor... Bah, siga.', 'No quiero problemas hoy, ¿eh?'],
  night: ['¿A estas horas por aquí? Vete a casa, chaval.', 'Uy, qué susto me has dado.', 'Voy al Club Neón, ¿te vienes?'],
};
const CONVOS = [];
let convoT = 4;
function dialogUpdate(dt) {
  // avanzar conversaciones activas
  for (let i = CONVOS.length - 1; i >= 0; i--) { const C = CONVOS[i]; C.t -= dt;
    if (C.a.dead || C.b.dead || C.a.st === 'flee' || C.b.st === 'flee' || hyp(C.a.x - player.x, C.a.z - player.z) > 60) { release(C); CONVOS.splice(i, 1); continue; }
    for (const [p, q] of [[C.a, C.b], [C.b, C.a]]) { p.h += ad(p.h, Math.atan2(q.x - p.x, q.z - p.z)) * Math.min(1, dt * 4); p.act = 'talk'; }
    if (C.t <= 0) { if (C.i >= C.lines.length) { release(C); CONVOS.splice(i, 1); continue; } const sp = C.i % 2 ? C.b : C.a; say3D(sp, C.lines[C.i]); C.i++; C.t = 2.6 + C.lines[C.i - 1].length * .03; } }
  // iniciar nuevas
  convoT -= dt; if (convoT > 0 || G.inside || CONVOS.length >= 2) return; convoT = rnd(6, 12);
  const near = PEDS.filter(n => n.role === 'civ' && !n.dead && !n.seated && !n.convo && !n.story && n.st !== 'flee' && hyp(n.x - player.x, n.z - player.z) < 28);
  for (const a of near) { const b = near.find(o => o !== a && hyp(o.x - a.x, o.z - a.z) < 7); if (!b) continue;
    const lines = pick(CONVOS_BANK)[0]; const C = { a, b, lines, i: 0, t: .5 };
    for (const n of [a, b]) { n.convo = C; n.st = 'idle'; n.t = 999; n.stay = 1; n.vx = n.vz = 0; }
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, ang = Math.atan2(b.x - a.x, b.z - a.z); a.x = mx - Math.sin(ang) * .65; a.z = mz - Math.cos(ang) * .65; b.x = mx + Math.sin(ang) * .65; b.z = mz + Math.cos(ang) * .65;
    CONVOS.push(C); break; }
}
function release(C) { for (const n of [C.a, C.b]) { n.convo = null; n.stay = 0; n.act = null; if (!n.dead && n.st === 'idle') { n.st = 'walk'; n.t = 0; } } }
// hablar con un peatón (tecla E)
function nearTalk() {
  if (G.inside || player.veh) return null; let best = null, bd = 2.6;
  for (const n of PEDS) { if (n.dead || n.seated || n.story || n.role === 'clerk' || n.hostile || n.convo) continue; const d = hyp(n.x - player.x, n.z - player.z); if (d < bd) { bd = d; best = n; } }
  return best;
}
function talkTo(n) {
  if (n.talkCd > G.T) return; n.talkCd = G.T + 6;
  n.h = Math.atan2(player.x - n.x, player.z - n.z);
  const armed = player.wcls > 0 && player.wcls < 4 && (player.aiming || player.wid !== 'fists');
  if (armed && n.role === 'civ') { say3D(n, pick(TALK_BANK.gun)); panicNPC(n, player.x, player.z); return; }
  if (n.role === 'cop') { UI.subtitle('Francisco', pick(['Buenas, agente.', '¿Todo bien por aquí?', 'Yo no he hecho nada, ¿eh?'])); setTimeout(() => { say3D(n, pick(TALK_BANK.cop)); UI.subtitle(null); }, 1800); return; }
  const night = SKY.night > .5 && Math.random() < .5, q = pick(TALK_BANK.hi);
  UI.subtitle('Francisco', night ? 'Buenas noches.' : q[0]);
  n.st = 'idle'; n.t = 4; n.vx = n.vz = 0; n.act = 'talk';
  setTimeout(() => { if (!n.dead) say3D(n, night ? pick(TALK_BANK.night) : pick(q[1])); UI.subtitle(null); }, 1700);
}
// gancho en las interacciones del jugador
const _nearInteractBase = nearInteract;
nearInteract = function () { const it = _nearInteractBase(); if (it) return it; const n = nearTalk(); return n ? { label: 'Hablar con ' + (n.name || (n.H && n.H.look.sex ? 'la vecina' : 'el vecino')), fn: () => talkTo(n) } : null; };
// paraguas cuando llueve (realismo de calle)
const UMB = { geo: null, mats: null };
function umbrellaMesh() {
  if (!UMB.geo) { const b = new GB(); b.add(new THREE.ConeGeometry(.62, .28, 10, 1, true), null, 0, 2.05, .12); UMB.canopy = b.build(); const h = new GB(); h.add(GEO.cylL, null, 0, 1.55, .12, 0, 0, 0, .012, 1.0, .012); h.add(GEO.torus, null, 0, 1.06, .16, PI / 2, 0, 0, .05, .05, .05); UMB.geo = h.build();
    UMB.mats = [0x111111, 0x1a2a6a, 0x8a1a1a, 0x2a5a2a, 0xe8d8a0].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .5, side: THREE.DoubleSide })); UMB.hm = stdMat(0x333333, .4, .6); }
  const g = new THREE.Group(), c = new THREE.Mesh(UMB.canopy, pick(UMB.mats)); c.castShadow = true; g.add(c, new THREE.Mesh(UMB.geo, UMB.hm)); g.position.x = .14; return g;
}
let umbT = 0;
function umbrellaUpdate(dt) {
  umbT -= dt; if (umbT > 0) return; umbT = .7;
  const rain = typeof WX !== 'undefined' && WX.rain > .3 && !G.inside;
  for (const n of PEDS) { if (!n.H || n.role !== 'civ') continue; if (n.umbOk == null) n.umbOk = Math.random() < .7; const want = rain && !n.dead && !n.seated && n.umbOk;
    if (want && !n.umb) { n.umb = umbrellaMesh(); n.H.root.add(n.umb); } else if (!want && n.umb) { n.H.root.remove(n.umb); n.umb = null; } }
}
const _dialogUpdateBase = dialogUpdate;
dialogUpdate = function (dt) { _dialogUpdateBase(dt); umbrellaUpdate(dt); };
