// =====================================================================
//  calls.js — app Teléfono: llamar de verdad desde el móvil
//  · Teclado para marcar cualquier número y agenda (servicios, contactos,
//    jugadores online con voz real)
//  · Tarjeta de llamada en pantalla mientras sigues jugando: tono de
//    llamada español, cronómetro, subtítulos y voz, opciones con 1-4,
//    colgar con N
//  · 112 (policía, SAMUR, bomberos), Telepizza (te traen la pizza en moto),
//    Radio Taxi, grúa del RACE (te arreglan el coche), mamá, Línea Madrid…
//  · Llamadas entrantes: amigos, mamá y el comercial de turno (Y / N)
// =====================================================================
const CALLS = { cur: null, inc: null, recent: [], inT: 300 + Math.random() * 300, dial: '', ringT: 0, pending: [] };
function callSay(t, p) { if (typeof xSay === 'function' && CFG.voices) try { xSay(t, p || 1); } catch (e) { } }
function callNear(r = 60) { const p = roadPoint(player.x + rnd(-r, r), player.z + rnd(-r, r)); return p; }
function callLater(sec, fn) { CALLS.pending.push({ t: sec, fn }); }
function callSpawn(type, near = 25) { try { const p = roadPoint(player.x + rnd(-near, near), player.z + rnd(-near, near)); const v = spawnVehicle(type, p.x, p.z, p.h || 0, { parked: 1 }); v.sirenOn = true; return v; } catch (e) { return null; } }
const SERVICES = [
  { num: '112', n: 'Emergencias 112', ic: '🚨', p: 1, run: C => ({ lines: ['112, emergencias. ¿Cuál es su emergencia?'], ch: [
    ['🚓 Policía', () => { if (G.wanted) { C.say('Le tenemos localizado. No se mueva de donde está.'); setWanted(Math.min(5, G.wanted + 1)); } else { C.say('Enviamos una patrulla a su ubicación.'); callLater(18, () => { callSpawn('police', 30); notify('🚓 Ha llegado la patrulla. «Todo en orden por aquí.»'); }); } C.end(4); }],
    ['🚑 Ambulancia', () => { C.say('El SAMUR va de camino. Mantenga la calma.'); callLater(22, () => { callSpawn('ambulance', 20); player.hp = Math.max(player.hp, 100); notify('🚑 El SAMUR te ha atendido. Vida al máximo.'); }); C.end(4); }],
    ['🚒 Bomberos', () => { C.say('Mandamos una dotación de bomberos.'); callLater(25, () => { callSpawn(VDEF.firetruck ? 'firetruck' : 'ambulance', 25); for (const v of VEHS) if (v.fire > 0 && hyp(v.x - player.x, v.z - player.z) < 80) v.fire = 0; notify('🚒 Los bomberos han apagado el fuego.'); }); C.end(4); }],
    ['🤡 Era broma', () => { C.say('Las llamadas falsas al 112 son delito. Hemos registrado su número.'); if (!G.wanted) setWanted(1); C.end(4); }]] }) },
  { num: '091', n: 'Policía Nacional', ic: '🚓', run: C => ({ lines: [G.wanted ? 'Policía Nacional. Sabemos quién es usted. Entréguese.' : 'Policía Nacional, dígame.'], ch: [['Denunciar un robo', () => { C.say('Pásese por comisaría con el DNI. Buenas tardes.'); C.end(3); }], ['Nada, perdone', () => C.end(1)]] }) },
  { num: '061', n: 'SAMUR', ic: '🚑', run: C => SERVICES[0].run(C) },
  { num: '080', n: 'Bomberos', ic: '🚒', run: C => SERVICES[0].run(C) },
  { num: '912345678', n: 'Telepizza', ic: '🍕', p: 1, run: C => ({ lines: ['Telepizza, buenas. ¿Qué le pongo?'], ch: [
    ['Barbacoa (12 €)', () => C.pizza('barbacoa', 12)], ['Cuatro quesos (11 €)', () => C.pizza('cuatro quesos', 11)], ['Hawaiana (10 €)', () => { C.say('¿Hawaiana? Vale, vale, no juzgo.'); C.pizza('hawaiana', 10, 1); }], ['Nada', () => { C.say('Vale, hasta luego.'); C.end(2); }]] }) },
  { num: '915478200', n: 'Radio Taxi', ic: '🚕', p: 1, run: C => ({ lines: ['Radio Taxi Madrid, ¿dónde le recogemos?'], ch: [['Aquí mismo', () => { C.say('Le mandamos un taxi ahora mismo.'); C.end(3, () => { if (typeof pickRide === 'function') { PHONE.app = 'taxi'; pickRide('taxi'); } }); }], ['Nada', () => C.end(1)]] }) },
  { num: '900112222', n: 'Grúa RACE', ic: '🔧', p: 1, run: C => { const v = player.veh || (typeof nearVehicle === 'function' && nearVehicle()); return { lines: [v ? 'RACE asistencia. ¿Qué le pasa al coche?' : 'RACE asistencia. ¿Dónde está su vehículo? Necesitamos que esté junto a él.'], ch: v ? [
    ['Arreglarlo (80 €)', () => { if (player.cash < 80) { C.say('Sin pagar no podemos, caballero.'); C.end(3); return; } C.say('Mandamos un mecánico. Unos minutos.'); callLater(15, () => { addMoney(-80); v.hp = v.maxHp; v.fire = 0; v.dead = false; v.dents && v.dents.fill && v.dents.fill(0); typeof vehRepairVisual === 'function' && vehRepairVisual(v); AU.tone(300, .3, .05, 'square'); notify('🔧 El mecánico del RACE te ha dejado el coche como nuevo (-80 €).'); }); C.end(4); }],
    ['Nada', () => C.end(1)]] : [['Vale', () => C.end(1)]] }; } },
  { num: '666123456', n: 'Mamá', ic: '👩', p: 1, run: C => ({ lines: [pick(['¡Hijo! ¿Has comido? Que te veo muy delgado.', '¿Por qué no me llamas nunca? Tu prima llama a su madre todos los días.', 'Me han dicho en el mercado que te han visto con la policía. Dime que no es verdad.', 'El domingo cocido en casa, que vienen tus tíos. No me falles.'])], ch: [
    ['❤️ Te quiero, mamá', () => { C.say('Y yo a ti, cariño. Abrígate, que refresca.'); player.hp = Math.min(100, player.hp + 15); C.end(4); }],
    ['💶 Mándame dinero', () => { if (Math.random() < .45) { const m = pick([50, 100, 150]); C.say(`Toma ${m} euros, pero no te lo gastes en tonterías.`); addMoney(m); } else C.say('¿Otra vez? ¡Busca trabajo, que ya tienes edad!'); C.end(4); }],
    ['Te tengo que dejar', () => { C.say('Siempre con prisas… Un beso.'); C.end(3); }]] }) },
  { num: '010', n: 'Línea Madrid', ic: '🏛️', run: C => ({ lines: ['Línea Madrid, buenas. Para cita en el padrón, el próximo hueco es dentro de cuatro meses.'], ch: [['Pues vaya', () => { C.say('Ya, es lo que hay. Que tenga buen día.'); C.end(3); }]] }) },
];
// números de los contactos (fijos)
function callContacts() {
  const out = SERVICES.map(s => Object.assign({ kind: 's' }, s));
  if (typeof CONTACTS !== 'undefined') CONTACTS.forEach((C, i) => out.push({ kind: 'c', C, n: C.n, ic: C.ic, num: '6' + String(10000000 + ((C.id.length * 7919 + i * 104729) % 89999999)), run: K => { player.friends = player.friends || {}; const f = player.friends[C.id] || 0;
    return { lines: [pick(C.lines)], ch: [['📅 Quedar', () => { K.end(1); contactMeet(C); }], ['👋 Solo saludar', () => { player.friends[C.id] = Math.min(100, f + 2); K.say(pick(['Venga, hablamos.', 'Cuídate, ¿eh?', 'Un abrazo, tío.'])); K.end(3); }]] }; } }));
  return out;
}
function callFind(num) { const n = String(num).replace(/\D/g, ''); return callContacts().find(e => e.num.replace(/\D/g, '') === n); }
// ---------------- tarjeta de llamada ----------------
function callCard() { let el = $('callCard'); if (!el) { el = document.createElement('div'); el.id = 'callCard'; document.body.appendChild(el); } return el; }
function callDraw() {
  const el = callCard(), C = CALLS.cur, I = CALLS.inc;
  if (!C && !I) { el.className = 'hidden'; return; }
  el.className = '';
  if (I && !C) { el.innerHTML = `<div class="cc-av ring">${I.ic || '📞'}</div><div class="cc-n">${I.n}</div><div class="cc-st">Llamada entrante…</div><div class="cc-btns"><span class="cc-ok">Y · Contestar</span><span class="cc-no">N · Colgar</span></div>`; return; }
  const sec = C.st === 'talk' ? Math.floor(G.T - C.t0) : 0, tm = String(sec / 60 | 0).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  el.innerHTML = `<div class="cc-av ${C.st === 'ring' ? 'ring' : ''}">${C.e.ic || '📞'}</div><div class="cc-n">${C.e.n}</div><div class="cc-st">${C.st === 'ring' ? 'Llamando…' : C.st === 'end' ? (C.msg || 'Llamada finalizada') : C.voice ? '🎙️ Voz · ' + tm : tm}</div>`
    + `<div class="cc-sub">${C.log.slice(-3).map(l => `<p class="${l[0] ? 'me' : ''}">${l[1]}</p>`).join('')}</div>`
    + (C.st === 'talk' && C.ch && C.ch.length ? `<div class="cc-ch">${C.ch.map((c, i) => `<button data-cc="${i}"><b>${i + 1}</b> ${c[0]}</button>`).join('')}</div>` : '')
    + (C.st !== 'end' ? `<div class="cc-btns"><span class="cc-no" data-cch="1">N · Colgar</span></div>` : '');
  el.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => callChoose(+b.dataset.cc));
  el.querySelectorAll('[data-cch]').forEach(b => b.onclick = () => callHang());
}
function callStart(e) {
  if (CALLS.cur) { UI.toast('Ya estás en una llamada'); return; }
  phoneToggle(false);
  const C = { e, st: 'ring', t: 0, ans: e.unknown ? rnd(2, 4) : rnd(1.6, 4.2), log: [], ch: null, t0: 0 };
  C.say = (t) => { C.log.push([0, t]); callSay(t, e.pitch); callDraw(); };
  C.end = (s, after) => { C.ch = null; C.endT = s; C.after = after; callDraw(); };
  C.pizza = (nm, price, keep) => { if (player.cash < price) { C.say('Con la tarjeta denegada no hay pizza, lo siento.'); C.end(3); return; } if (!keep) C.say(`Una ${nm}. En nada la tiene ahí.`); C.end(3); addMoney(-price); callLater(35, () => { callSpawn(VDEF.scooter ? 'scooter' : 'moto', 10); if (player.hunger != null) player.hunger = 0; player.hp = Math.min(100, player.hp + 25); AU.cash(); notify(`🛵🍕 ¡Ha llegado tu pizza ${nm}! Hambre saciada.`); }); };
  CALLS.cur = C; CALLS.recent.unshift({ n: e.n, ic: e.ic, num: e.num, out: 1 }); CALLS.recent.length = Math.min(CALLS.recent.length, 8);
  callDraw();
}
function callAnswered(C) {
  C.st = 'talk'; C.t0 = G.T;
  if (C.e.unknown) { if (C.e.dead) { C.st = 'end'; C.msg = 'El número marcado no existe'; [950, 1400, 1800].forEach((f, i) => AU.tone(f, .3, .04, 'sine', i * .33)); C.endT = 3; callDraw(); return; }
    C.say(pick(['¿Diga?', '¿Sí? ¿Quién es?', 'Dígame.'])); C.ch = [['Perdone, me he equivocado', () => { C.say(pick(['Nada, hombre.', 'Pues mire mejor, que estoy comiendo.', 'Vale, adiós.'])); C.end(2.5); }]]; callDraw(); return; }
  const r = C.e.run ? C.e.run(C) : { lines: ['¿Sí?'] };
  for (const l of r.lines || []) C.say(l);
  C.ch = r.ch || null; if (!C.ch) C.end(4);
  callDraw();
}
function callChoose(i) { const C = CALLS.cur; if (!C || C.st !== 'talk' || !C.ch || !C.ch[i]) return; const ch = C.ch[i]; C.log.push([1, ch[0]]); C.ch = null; AU.click && AU.click(); ch[1](); callDraw(); }
function callHang() {
  const C = CALLS.cur; if (!C) { if (CALLS.inc) callIncomingAnswer(false); return; }
  if (C.voice && typeof mpHangVoice === 'function') { mpHangVoice(); return; }
  C.st = 'end'; C.endT = 1.2; C.ch = null; C.msg = 'Has colgado'; AU.tone(425, .15, .04, 'sine'); AU.tone(425, .15, .04, 'sine', .25); callDraw();
}
// llamadas entrantes
function callIncoming(e, cb) { if (CALLS.cur || CALLS.inc) { cb && cb(false); return; } CALLS.inc = Object.assign({}, e, { cb, t: 0 }); callDraw(); }
function callIncomingAnswer(ok) {
  const I = CALLS.inc; if (!I) return; CALLS.inc = null;
  if (I.cb) { I.cb(ok); if (!ok) callDraw(); return; }
  if (!ok) { callDraw(); return; }
  const C = { e: I, st: 'ring', t: 0, ans: 0, log: [], ch: null };
  CALLS.cur = null; callStart(I); if (CALLS.cur) { CALLS.cur.ans = 0; }
}
const SPAM = [
  { n: '+34 900 87…', ic: '📞', run: C => ({ lines: ['Buenas tardes, le llamo de su compañía de luz. ¿Es usted el titular de la línea?'], ch: [['Sí', () => { C.say('Pues tenemos una oferta increíble: si se cambia hoy le regalamos un mes de fibra…'); C.end(4); }], ['No me interesa', () => { C.say('Pero si no le he dicho nada todavía… Buenas tardes.'); C.end(3); }], ['¿Cómo has conseguido mi número?', () => { C.say('Eh… se corta… no le oigo… piiiii.'); C.end(2); }]] }) },
  { n: 'Número oculto', ic: '🕵️', run: C => ({ lines: ['Tengo un trabajito para ti. Coche negro en la gasolinera de la M-30. Sin preguntas.'], ch: [['Vale, ¿cuánto?', () => { C.say('Te llamo cuando sea el momento. Ni una palabra.'); C.end(3); }], ['Paso', () => { C.say('Tú te lo pierdes.'); C.end(2); }]] }) },
];
function callRandomIncoming() {
  const r = Math.random(), list = callContacts().filter(e => e.kind === 'c');
  let e = r < .35 ? pick(SPAM) : r < .55 ? SERVICES.find(s => s.n === 'Mamá') : list.length ? pick(list) : SERVICES.find(s => s.n === 'Mamá');
  callIncoming(e);
}
// sonidos y lógica por frame
function callsUpdate(dt) {
  for (let i = CALLS.pending.length - 1; i >= 0; i--) { const p = CALLS.pending[i]; p.t -= dt; if (p.t <= 0) { CALLS.pending.splice(i, 1); try { p.fn(); } catch (e) { console.warn(e); } } }
  const C = CALLS.cur, I = CALLS.inc;
  if (I) { I.t += dt; CALLS.ringT -= dt; if (CALLS.ringT <= 0) { CALLS.ringT = 2.6; [1319, 1568, 1760, 1568, 1319, 1175].forEach((f, k) => AU.tone(f, .14, .045, 'triangle', k * .15)); } if (I.t > 18) { CALLS.inc = null; notify(`📵 Llamada perdida de ${I.n}`); callDraw(); } }
  if (C) {
    if (C.st === 'ring') { C.t += dt; CALLS.ringT -= dt; if (CALLS.ringT <= 0) { CALLS.ringT = 3; AU.tone(425, 1.5, .035, 'sine'); } if (C.t >= C.ans) callAnswered(C); }
    else if (C.endT != null) { C.endT -= dt; if (C.endT <= 0) { if (C.st !== 'end') { C.st = 'end'; C.endT = 1.4; C.msg = 'Llamada finalizada'; AU.tone(425, .2, .035, 'sine'); AU.tone(425, .2, .035, 'sine', .3); AU.tone(425, .2, .035, 'sine', .6); callDraw(); } else { CALLS.cur = null; const a = C.after; callDraw(); a && a(); } } }
    if (C.st === 'talk' && ((G.T * 2) | 0) !== C._d) { C._d = (G.T * 2) | 0; callDraw(); }
  }
  // llamadas entrantes al azar (no durante misiones ni persecuciones)
  if (!C && !I && !G.wanted && !(typeof MISSION !== 'undefined' && MISSION.active)) { CALLS.inT -= dt; if (CALLS.inT <= 0) { CALLS.inT = 360 + Math.random() * 420; callRandomIncoming(); } }
}
// API para las llamadas de voz online (mp.js)
const CALL_UI = {
  voice(name) { phoneToggle(false); const C = { e: { n: name, ic: '🌐' }, st: 'talk', t0: G.T, log: [], ch: null, voice: 1 }; C.say = () => { }; C.end = () => { }; CALLS.cur = C; callDraw(); },
  incoming(e, cb) { callIncoming(e, ok => { if (ok) { const C = { e, st: 'talk', t0: G.T, log: [], ch: null, voice: 1 }; C.say = () => { }; C.end = () => { }; CALLS.cur = C; callDraw(); } cb(ok); }); },
  ended(msg) { const C = CALLS.cur; if (!C) return; C.voice = 0; C.st = 'end'; C.msg = msg || 'Llamada finalizada'; C.endT = 1.5; callDraw(); },
};
// teclas: 1-4 opciones, Y contestar, N colgar
addEventListener('keydown', e => {
  if (G.state !== 'play' || e.repeat || (UI.modal && UI.modal !== 'phone')) return;
  const C = CALLS.cur, I = CALLS.inc; if (!C && !I) return;
  if (I && !C && e.code === 'KeyY') { e.stopImmediatePropagation(); callIncomingAnswer(true); return; }
  if (e.code === 'KeyN') { e.stopImmediatePropagation(); callHang(); return; }
  if (C && C.st === 'talk' && C.ch && /^Digit[1-4]$/.test(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); callChoose(+e.code[5] - 1); }
}, true);
// ---------------- app Teléfono ----------------
PHONE_EXTRA.unshift(['telefono', '📞', 'Teléfono']);
PHONE_VIEWS.telefono = () => {
  const tab = CALLS.tab || 'agenda', all = callContacts();
  const tabs = `<div class="ph-tabs">${[['agenda', 'Agenda'], ['teclado', 'Teclado'], ['recientes', 'Recientes']].map(([k, n]) => `<span class="${tab === k ? 'on' : ''}" data-ctab="${k}">${n}</span>`).join('')}</div>`;
  let body = '';
  if (tab === 'teclado') body = `<div class="ph-dial">${CALLS.dial || '<span class="ph-dim">Marca un número</span>'}</div><div class="ph-keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(k => `<span data-ck="${k}">${k}</span>`).join('')}</div><div class="ph-keys2"><span data-ck="del">⌫</span><span class="go" data-ck="call">📞</span></div>`;
  else if (tab === 'recientes') body = CALLS.recent.length ? CALLS.recent.map((r, i) => `<div class="ph-row" data-crec="${i}"><i>${r.ic || '📞'}</i><span><b>${r.n}</b><small>${r.out ? '↗ Saliente' : '↙ Entrante'}</small></span><em>📞</em></div>`).join('') : '<p class="ph-dim">No hay llamadas recientes.</p>';
  else {
    const mp = typeof MP !== 'undefined' && MP.on ? [...MP.others.values()] : [];
    body = (mp.length ? `<p class="ph-sec">🌐 Online (voz real)</p>` + mp.map(o => `<div class="ph-row" data-cmp="${o.id}"><i>🎙️</i><span><b>${o.name}</b><small>Jugador conectado</small></span><em>📞</em></div>`).join('') : '')
      + `<p class="ph-sec">Favoritos</p>` + all.filter(e => e.p).map(e => `<div class="ph-row" data-cnum="${e.num}"><i>${e.ic}</i><span><b>${e.n}</b><small>${e.num.replace(/(\d{3})(?=\d)/g, '$1 ')}</small></span><em>📞</em></div>`).join('')
      + `<p class="ph-sec">Contactos</p>` + all.filter(e => !e.p).map(e => `<div class="ph-row" data-cnum="${e.num}"><i>${e.ic}</i><span><b>${e.n}</b><small>${e.num.replace(/(\d{3})(?=\d)/g, '$1 ')}</small></span><em>📞</em></div>`).join('');
  }
  return `<h3>📞 Teléfono</h3>${tabs}${body}`;
};
function callDialNumber(num) {
  const n = String(num).replace(/\D/g, ''); if (!n) return;
  const e = callFind(n) || { n: n.replace(/(\d{3})(?=\d)/g, '$1 '), ic: '👤', num: n, unknown: 1, dead: n.length < 9 || Math.random() < .35 };
  callStart(e);
}
PHONE_ACTIONS.push(el => {
  el.querySelectorAll('[data-ctab]').forEach(b => b.onclick = () => { CALLS.tab = b.dataset.ctab; phoneRender(); });
  el.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { const k = b.dataset.ck; if (k === 'del') CALLS.dial = CALLS.dial.slice(0, -1); else if (k === 'call') { const d = CALLS.dial; CALLS.dial = ''; callDialNumber(d); return; } else if (CALLS.dial.length < 15) { CALLS.dial += k; AU.tone(697 + '123456789*0#'.indexOf(k) * 40, .08, .03, 'sine'); } phoneRender(); });
  el.querySelectorAll('[data-cnum]').forEach(b => b.onclick = () => { const e = callFind(b.dataset.cnum); if (e) callStart(e); });
  el.querySelectorAll('[data-crec]').forEach(b => b.onclick = () => { const r = CALLS.recent[+b.dataset.crec]; if (r) callDialNumber(r.num); });
  el.querySelectorAll('[data-cmp]').forEach(b => b.onclick = () => typeof mpVoiceCall === 'function' && mpVoiceCall(b.dataset.cmp));
});
// el teclado físico también marca cuando la app está abierta
addEventListener('keydown', e => { if (!PHONE.open || PHONE.app !== 'telefono' || (CALLS.tab || 'agenda') !== 'teclado' || document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (/^(Digit|Numpad)[0-9]$/.test(e.code)) { CALLS.dial += e.code.slice(-1); e.stopImmediatePropagation(); phoneRender(); } else if (e.code === 'Backspace') { CALLS.dial = CALLS.dial.slice(0, -1); e.stopImmediatePropagation(); phoneRender(); } else if (e.code === 'Enter') { const d = CALLS.dial; CALLS.dial = ''; e.stopImmediatePropagation(); callDialNumber(d); } }, true);
// los contactos antiguos ahora llaman de verdad
if (typeof contactCall === 'function') { contactCall = function (C) { const e = callContacts().find(x => x.C === C); if (e) callStart(e); }; }
{ const _ru = realUpdate; realUpdate = function (dt) { _ru(dt); try { callsUpdate(dt); } catch (e) { if (!CALLS.err) { CALLS.err = 1; console.warn('llamadas', e); } } }; }
