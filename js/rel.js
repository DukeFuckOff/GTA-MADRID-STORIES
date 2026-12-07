// =====================================================================
//  rel.js — relaciones con la gente de la calle (amistad, citas y pareja)
//  · E junto a un peatón: hablar. Charlar, piropo, chiste, invitar a un café, regalar flores…
//  · Con confianza te da su número → sale en el móvil (❤️ Gente) y podéis quedar
//  · Citas: quedáis en un bar o restaurante cercano; si vas, sube la relación
//  · Con buena relación y un par de citas: pedirle salir → pareja (novio/novia)
//  · La pareja te acompaña si se lo pides, te escribe y se enfada si la ignoras
// =====================================================================
const REL = { talk: null, date: null, comp: null, msgT: 60 };
const NAMES_F = ['Lucía', 'María', 'Paula', 'Carmen', 'Sara', 'Laura', 'Marta', 'Elena', 'Alba', 'Irene', 'Claudia', 'Andrea', 'Noelia', 'Cristina', 'Nerea', 'Rocío', 'Patricia', 'Inés', 'Julia', 'Sofía'];
const NAMES_M = ['Javier', 'Daniel', 'Pablo', 'Álvaro', 'Sergio', 'Adrián', 'Carlos', 'Diego', 'Raúl', 'Iván', 'Hugo', 'Mario', 'Alejandro', 'Rubén', 'Marcos', 'Jorge', 'Víctor', 'David', 'Óscar', 'Nacho'];
function relData() { return player.rel = player.rel || { people: {}, partner: null }; }
function relName(n) { if (!n.relName) n.relName = n.name || pick(n.H.look && n.H.look.sex ? NAMES_F : NAMES_M); return n.relName; }
function relKey(n) { if (!n.relId) n.relId = 'p' + Date.now().toString(36) + ri(1e6).toString(36); return n.relId; }
function relLvl(a) { return a >= 85 ? '❤️ Enamorad@' : a >= 60 ? '😊 Muy buena' : a >= 30 ? '🙂 Buena' : a >= 0 ? '😐 Normal' : '😠 Mala'; }
function relNearPed() {
  let best = null, bd = 2.1;
  for (const n of PEDS) { if (n.dead || n.role !== 'civ' || n.seated || n.inside || n.hostile || n.story || n.medic || n.st === 'flee' || n.st === 'cower') continue; const d = hyp(n.x - player.x, n.z - player.z); if (d < bd) { bd = d; best = n; } }
  return best;
}
// afinidad de un peatón (si es alguien conocido, la guardada)
function relAff(n) { const R = relData(); if (n.relId && R.people[n.relId]) return R.people[n.relId].aff; return n.aff || 0; }
function relAdd(n, d) { const R = relData(); if (n.relId && R.people[n.relId]) { const P = R.people[n.relId]; P.aff = cl(P.aff + d, -50, 100); n.aff = P.aff; } else n.aff = cl((n.aff || 0) + d, -50, 100); return relAff(n); }
function relSay(n, txt, mood) { if (typeof xSay === 'function') { try { xSay(txt, n.H.look && n.H.look.sex ? 1.3 : .85); } catch (e) { } } notify(`💬 <b>${relName(n)}</b>: «${txt}»` + (mood ? ' ' + mood : ''), 4.5); }
function relTalk(n) {
  REL.talk = n; n.st = 'idle'; n.stay = 1; n.t = 1e9; n.face = Math.atan2(player.x - n.x, player.z - n.z); n.keep = 1;
  const R = relData(), known = n.relId && R.people[n.relId], isP = R.partner && R.partner === n.relId, a = relAff(n), nm = relName(n), cha = (player.skills && player.skills.cha) || 0;
  const opts = [['chat', '👋', 'Charlar un rato'], ['joke', '😂', 'Contar un chiste'], ['comp', '😏', 'Echar un piropo'], ['coffee', '☕', 'Invitar a un café (3 €)']];
  if (known) opts.push(['flowers', '💐', 'Regalar flores (15 €)']);
  if (!known) opts.push(['num', '📱', 'Pedirle el número']);
  if (known && !isP) opts.push(['ask', '❤️', 'Pedirle salir (ser pareja)']);
  if (isP) opts.push(['kiss', '💋', 'Darle un beso'], ['follow', REL.comp === n ? '🏠' : '🚶', REL.comp === n ? 'Dile que se vaya a casa' : 'Que venga contigo']);
  opts.push(['bye', '👋', 'Despedirse']);
  const p = UI.openPanel('rel', `<header><h3>${n.H.look && n.H.look.sex ? '👩' : '👨'} ${nm}${isP ? ' · tu pareja' : known ? ' · conocid@' : ''}</h3><span>${relLvl(a)} (${Math.round(a)})</span></header><div class="list">${opts.map(o => `<div class="row" data-r="${o[0]}"><span class="ic">${o[1]}</span><span class="nm">${o[2]}</span></div>`).join('')}</div><footer><span>Esc cerrar</span></footer>`);
  p.querySelectorAll('[data-r]').forEach(r => r.onclick = () => { const k = r.dataset.r; UI.close(); G.state = 'play'; relDo(n, k, cha); });
}
function relDo(n, k, cha) {
  const R = relData(), a = relAff(n), luck = Math.random() + cha / 200;
  n.talked = (n.talked || 0) + 1; const bored = n.talked > 6 && !n.relId;
  if (k === 'bye') { relSay(n, pick(['¡Hasta luego!', 'Venga, nos vemos.', 'Chao, cuídate.'])); n.stay = 0; n.t = 1; return; }
  if (bored && k !== 'num') { relAdd(n, -3); relSay(n, pick(['Oye, que tengo prisa…', 'Bueno, me tengo que ir ya.', 'Ya, ya… luego hablamos.']), '😒'); n.stay = 0; n.t = .5; return; }
  if (k === 'chat') { const d = 3 + ri(5); relAdd(n, d); relSay(n, pick(['¿Has visto cómo está el tráfico hoy? Madrid es un caos.', 'Yo soy de aquí de toda la vida, del barrio.', 'Pues trabajo cerca, en una oficina de Castellana.', 'Este finde me voy a la sierra, a ver si desconecto.', '¿Tú también vienes mucho por aquí? Me suena tu cara.', 'Qué calor hace, ¿eh? Y luego dicen que es primavera.']), '🙂'); }
  if (k === 'joke') { if (luck > .45) { relAdd(n, 6); relSay(n, pick(['Jajaja, qué malo… pero me he reído.', '¡Jajaja! Vale, ese me lo apunto.', 'Jajajaja, eres un caso.']), '😂'); } else { relAdd(n, -2); relSay(n, pick(['…', 'Ehm. Vale.', 'No lo pillo.']), '😐'); } }
  if (k === 'comp') { if (a >= 15 && luck > .35 || luck > .85) { relAdd(n, 9); relSay(n, pick(['Ay, qué cosas dices… gracias.', 'Jo, me has sacado los colores.', 'Bueno, bueno… tú tampoco estás nada mal.']), '😊'); } else { relAdd(n, -8); relSay(n, pick(['¿Perdona? Ni me conoces.', 'Vale, qué incómodo…', 'Uf, no. Corre el aire.']), '😠'); } }
  if (k === 'coffee') { if (player.cash < 3) { notify('No llevas ni 3 € encima.'); return; } addMoney(-3); UI.fade(.6, () => { if (typeof passTime === 'function') passTime(.5); }); relAdd(n, 10); relSay(n, pick(['Gracias por el café, majo/a. Muy a gusto.', 'Qué bien, hacía falta un café.', 'El próximo lo pago yo, ¿eh?']), '☕'); }
  if (k === 'flowers') { if (player.cash < 15) { notify('No te llega para las flores.'); return; } addMoney(-15); relAdd(n, 15); relSay(n, '¡Qué bonitas! Nadie me regala flores…', '💐'); relHearts(n); }
  if (k === 'num') { if (a >= 30 || luck > .92) { const id = relKey(n); R.people[id] = { n: relName(n), look: Object.assign({}, n.H.look), aff: Math.max(a, 30), dates: 0, met: G.playTime }; n.aff = R.people[id].aff; relSay(n, pick(['Venga, apunta: seis, uno…', 'Toma, escríbeme cuando quieras.', 'Vale, pero llámame, ¿eh?']), '📱'); notify('📱 <b>' + relName(n) + '</b> está ahora en tu móvil (❤️ Gente). Llama para quedar.', 6); }
    else { relAdd(n, -4); relSay(n, pick(['Uy, no, que no te conozco de nada.', 'Mejor no… ya nos veremos por aquí.', 'Jaja, no tan rápido.']), '🙅'); } }
  if (k === 'ask') { const P = R.people[n.relId]; if (P.aff >= 75 && P.dates >= 2 && luck > .25) { R.partner = n.relId; P.aff = Math.min(100, P.aff + 10); relSay(n, '¡Sí! Llevaba tiempo esperando que me lo dijeras…', '❤️'); notify('❤️ <b>' + P.n + '</b> y tú ahora sois pareja.', 7); relHearts(n); AU.cash && AU.cash(); }
    else { relAdd(n, -6); relSay(n, P.dates < 2 ? 'Uf… vamos poco a poco, ¿vale? Primero quedemos alguna vez más.' : 'Te tengo cariño, pero no sé… dame tiempo.', '😕'); } }
  if (k === 'kiss') { relAdd(n, 2); relHearts(n); relSay(n, pick(['😘', 'Te quiero, tont@.', 'Mmm… ¿y eso?']), '💋'); }
  if (k === 'follow') { if (REL.comp === n) { REL.comp = null; n.stay = 0; n.t = 1; relSay(n, 'Vale, me voy a casa. Escríbeme luego.'); } else { REL.comp = n; n.keep = 1; relSay(n, '¡Vamos! ¿A dónde me llevas?'); } }
  if (k !== 'follow' || REL.comp !== n) setTimeout(() => { if (REL.comp !== n && !n.dead) { n.stay = 0; n.t = 2; } }, 2500);
}
function relHearts(n) { if (typeof PFX === 'undefined') return; for (let i = 0; i < 10; i++) PFX.emit(n.x, hAt(n.x, n.z) + 1.8, n.z, rnd(-.5, .5), rnd(.6, 1.4), rnd(-.5, .5), 1.2, .12, .2, 1, .25, .4, .9, -.3, 1); }
// ---------------- citas ----------------
function relDatePlace() {
  const c = SHOPS.filter(s => s.type === 'bar' || s.type === 'club').map(s => [hyp(s.x - player.x, s.z - player.z), s]).sort((a, b) => a[0] - b[0]);
  if (c.length) { const s = c[Math.min(c.length - 1, ri(3))][1]; return { x: s.x, z: s.z, n: s.name }; }
  const [x, z] = walkPoint(player.x + rnd(-200, 200), player.z + rnd(-200, 200)); return { x, z, n: zoneName(x, z) };
}
function relCall(id) {
  const R = relData(), P = R.people[id]; if (!P) return;
  if (REL.date) { notify('Ya tienes una cita pendiente.'); return; }
  const h = G.hour, p = R.partner === id;
  if (P.aff < 10 && Math.random() < .6) { notify(`📞 <b>${P.n}</b> no te coge el teléfono…`, 4); return; }
  if (h > 1.5 && h < 8) { notify(`📞 <b>${P.n}</b>: «¿Sabes qué hora es? Mañana hablamos.»`, 4); P.aff = Math.max(-50, P.aff - 3); return; }
  const pl = relDatePlace();
  REL.date = { id, x: pl.x, z: pl.z, t: 600, n: pl.n };
  UI.waypoint = { x: pl.x, z: pl.z };
  notify(`📞 <b>${P.n}</b>: «${p ? '¡Hola, amor! Vale, ' : '¡Venga! '}nos vemos en ${pl.n}. No tardes.»`, 6);
}
function relDateUpdate(dt) {
  const D = REL.date; if (!D) return; const R = relData(), P = R.people[D.id]; if (!P) { REL.date = null; return; }
  D.t -= dt;
  if (!D.n2 && hyp(player.x - D.x, player.z - D.z) < 60) { const [x, z] = walkPoint(D.x, D.z); D.npc = spawnNPC(P.look, x, z, 0, 'civ', { name: P.n }); D.npc.relId = D.id; D.npc.relName = P.n; D.npc.aff = P.aff; D.npc.keep = 1; D.npc.st = 'idle'; D.npc.stay = 1; D.npc.t = 1e9; D.npc.act = 'phone'; D.n2 = 1; }
  if (D.t <= 0) { P.aff = Math.max(-50, P.aff - 12); notify(`😒 <b>${P.n}</b>: «Me has dejado plantad@. Gracias, eh.» (-12)`, 6); relDateEnd(); return; }
  if (D.npc && !player.veh && hyp(player.x - D.npc.x, player.z - D.npc.z) < 3) {
    const cost = 25 + ri(40); UI.fade(1, () => { if (typeof passTime === 'function') passTime(2); else G.hour = (G.hour + 2) % 24; const c = Math.min(player.cash, cost); addMoney(-c); player.bank -= cost - c; P.dates = (P.dates || 0) + 1; P.aff = Math.min(100, P.aff + 12 + ri(6));
      notify(`🍷 Cita con <b>${P.n}</b> (${cost} € la cena). ${pick(['Os habéis reído muchísimo.', 'Habéis estado hablando hasta que os echaron del bar.', 'Ha ido genial: ha habido química.', 'Un poco incómoda al principio, pero al final bien.'])} Relación ${Math.round(P.aff)}/100`, 7);
      if (P.aff >= 75 && P.dates >= 2 && R.partner !== D.id) notify('💡 Igual es el momento de pedirle salir…', 5); relHearts(D.npc); }, 1.2);
    const n = D.npc; relDateEnd(true); setTimeout(() => { if (!n.dead && REL.comp !== n) { n.stay = 0; n.t = 2; n.keep = 0; } }, 6000);
  }
}
function relDateEnd(keepNpc) { const D = REL.date; if (!D) return; if (D.npc && !keepNpc && REL.comp !== D.npc) { D.npc.stay = 0; D.npc.keep = 0; D.npc.t = 1; } REL.date = null; UI.waypoint = null; }
// ---------------- pareja que te acompaña ----------------
function relCompUpdate(dt) {
  const n = REL.comp; if (!n) return;
  if (n.dead || PEDS.indexOf(n) < 0) { REL.comp = null; return; }
  if (player.veh) { if (!n._hidden) { n._hidden = 1; n.H.root.visible = false; } n.x = player.veh.x; n.z = player.veh.z; n.st = 'idle'; return; }
  if (n._hidden) { n._hidden = 0; n.H.root.visible = true; const f = fw(player.h); n.x = player.x - f[0] * 1.5 + f[1]; n.z = player.z - f[1] * 1.5 - f[0]; }
  if (G.inside !== (n.inside ? G.inside : null) && G.inside) return;
  const d = hyp(player.x - n.x, player.z - n.z);
  if (d > 40) { const f = fw(player.h); n.x = player.x - f[0] * 2; n.z = player.z - f[1] * 2; }
  if (d > 2.2) { const f = fw(player.h); n.st = 'cross'; n.tx = player.x - f[0] * 1.1 + f[1] * .9; n.tz = player.z - f[1] * 1.1 - f[0] * .9; n.walkSp = d > 6 ? 3.8 : 1.6; n.path = null; }
  else if (n.st === 'cross' || n.st === 'walk') { n.st = 'idle'; n.stay = 1; n.t = 1e9; }
  if (n.st === 'idle') n.face = Math.atan2(player.x - n.x, player.z - n.z);
}
function relDaily(dt) {
  const R = relData(); if (!R.partner) return; const P = R.people[R.partner]; if (!P) { R.partner = null; return; }
  REL.msgT -= dt; if (REL.msgT > 0) return; REL.msgT = 240 + rnd(0, 240);
  P.aff = Math.max(-50, P.aff - 1.5);
  if (P.aff < 35) { notify(`💔 <b>${P.n}</b>: «Siento que ya no te importo… Esto no funciona.» Lo habéis dejado.`, 8); R.partner = null; if (REL.comp && REL.comp.relId === P.id) REL.comp = null; return; }
  notify(`💌 <b>${P.n}</b>: «${pick(['¿Qué haces? Te echo de menos.', '¿Quedamos esta noche?', 'Acuérdate de comprar pan, jaja.', 'Me he acordado de ti 😊', '¿Has comido? Cuídate, eh.'])}»`, 5);
}
// ---------------- móvil ----------------
if (typeof PHONE_EXTRA !== 'undefined') {
  PHONE_EXTRA.push(['gente', '❤️', 'Gente']);
  PHONE_VIEWS.gente = () => { const R = relData(), ids = Object.keys(R.people); return `<h3>❤️ Gente</h3>${ids.length ? ids.map(id => { const P = R.people[id]; return `<p>${P.look && P.look.sex ? '👩' : '👨'} <b>${P.n}</b>${R.partner === id ? ' · ❤️ pareja' : ''}<br><small class="ph-dim">${relLvl(P.aff)} ${Math.round(P.aff)}/100 · ${P.dates || 0} citas</small><br><button class="btn pri" data-rq="${id}" style="width:100%">📞 Llamar y quedar</button></p>`; }).join('') : '<p class="ph-dim">Aún no tienes el número de nadie. Habla con la gente por la calle (E) y, cuando haya confianza, pídeles el número.</p>'}`; };
  PHONE_ACTIONS.push(el => { el.querySelectorAll('[data-rq]').forEach(b => b.onclick = () => relCall(b.dataset.rq)); });
}
// ---------------- enganches ----------------
{
  const _ni = nearInteract;
  nearInteract = function () {
    const it = _ni(); if (it && !/^Hablar con/.test(it.label)) return it;
    if (G.inside || player.veh || player.boat || player.dead || (player.aiming && player.wcls > 0 && player.wcls < 4)) return it;
    const n = relNearPed(); if (!n) return it;
    const R = relData(), isP = n.relId && R.partner === n.relId;
    return { label: (isP ? '❤️ Hablar con ' : n.relId && R.people[n.relId] ? '💬 Hablar con ' : '💬 Hablar con ') + (n.relId || n.relName ? relName(n) : (n.H.look && n.H.look.sex ? 'la chica' : 'el chico')), fn: () => { relName(n); relTalk(n); } };
  };
  const _up = updatePlayer; updatePlayer = function (dt) { _up(dt); if (G.state === 'play') { try { relDateUpdate(dt); relCompUpdate(dt); relDaily(dt); } catch (e) { console.warn('rel', e); } } };
  const _sl = snapshotLife; snapshotLife = function (d) { d = _sl(d); d.p.rel = JSON.parse(JSON.stringify(player.rel || { people: {}, partner: null })); return d; };
}
