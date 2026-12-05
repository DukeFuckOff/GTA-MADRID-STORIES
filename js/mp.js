// =====================================================================
//  mp.js — multijugador online (WebRTC con PeerJS, sin servidor propio)
//  · Uno crea la sala (código de 5 letras) y los demás se unen con el código
//  · Se ven los demás jugadores con su aspecto, nombre encima, animación,
//    arma, coche en el que van y sus disparos (fogonazo y sonido)
//  · Los tiros entre jugadores hacen daño de verdad
//  · Chat (tecla T), lista de jugadores, marcar en el GPS
//  · Llamadas de voz reales con el micrófono desde el móvil (app Teléfono)
//  El anfitrión hace de centro: recibe el estado de todos y lo reparte.
// =====================================================================
const MP = { on: false, host: false, peer: null, conns: new Map(), hostConn: null, code: '', name: '', id: '', others: new Map(), sendT: 0, lib: false, chatOpen: false, call: null };
const MP_PREFIX = 'gtams-madrid-';
function mpLoadLib() {
  return new Promise((res, rej) => {
    if (window.Peer) return res();
    const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
    s.onload = () => res(); s.onerror = () => rej(new Error('No se pudo cargar PeerJS (¿sin conexión?)')); document.head.appendChild(s);
  });
}
function mpCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
function mpSafeName(n) { return String(n || '').replace(/[<>&"']/g, '').slice(0, 16) || 'Madrileño'; }
async function mpHost(name) {
  try { await mpLoadLib(); } catch (e) { notify('⚠ ' + e.message); return; }
  mpLeave(true);
  MP.name = mpSafeName(name); MP.code = mpCode(); MP.host = true;
  const peer = new Peer(MP_PREFIX + MP.code); MP.peer = peer;
  peer.on('open', id => { MP.on = true; MP.id = id; notify(`🌐 Sala creada: <b>${MP.code}</b><br><small>Pásale el código a tus amigos</small>`, 10); phoneRender(); });
  peer.on('connection', c => mpAccept(c));
  peer.on('call', c => mpIncomingVoice(c));
  peer.on('error', e => { notify('⚠ Online: ' + (e.type === 'unavailable-id' ? 'ese código ya existe, prueba otra vez' : e.type || e.message)); if (!MP.on) mpLeave(true); });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) { } });
}
async function mpJoin(code, name) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 5) { UI.toast('El código tiene 5 letras'); return; }
  try { await mpLoadLib(); } catch (e) { notify('⚠ ' + e.message); return; }
  mpLeave(true);
  MP.name = mpSafeName(name); MP.code = code; MP.host = false;
  const peer = new Peer(); MP.peer = peer;
  peer.on('open', id => {
    MP.id = id; const c = peer.connect(MP_PREFIX + code, { reliable: true, metadata: { name: MP.name } }); MP.hostConn = c;
    c.on('open', () => { MP.on = true; c.send({ t: 'hello', name: MP.name, look: player.look || null }); notify(`🌐 Conectado a la sala <b>${code}</b>`); phoneRender(); });
    c.on('data', d => mpData(d, c));
    c.on('close', () => { notify('🌐 Te has desconectado de la sala'); mpLeave(true); });
    setTimeout(() => { if (!MP.on && MP.peer === peer) { notify('⚠ No se encuentra la sala ' + code); mpLeave(true); } }, 9000);
  });
  peer.on('call', c => mpIncomingVoice(c));
  peer.on('error', e => { notify('⚠ Online: ' + (e.type === 'peer-unavailable' ? 'no existe la sala ' + code : e.type || e.message)); if (!MP.on) mpLeave(true); });
}
function mpAccept(c) {
  if (MP.conns.size >= 11) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 500); }); return; }
  c.on('open', () => { MP.conns.set(c.peer, c); c.send({ t: 'world', hour: G.hour, wx: typeof WX !== 'undefined' ? WX.cur : null }); });
  c.on('data', d => mpData(d, c));
  c.on('close', () => { MP.conns.delete(c.peer); const o = MP.others.get(c.peer); if (o) { notify(`🌐 ${o.name} se ha ido`); mpRemoveOther(c.peer); } mpBroadcast({ t: 'left', id: c.peer }); });
}
function mpLeave(silent) {
  if (MP.call) mpHangVoice();
  for (const id of [...MP.others.keys()]) mpRemoveOther(id);
  try { MP.peer && MP.peer.destroy(); } catch (e) { }
  const was = MP.on; MP.on = false; MP.peer = null; MP.conns.clear(); MP.hostConn = null; MP.host = false;
  if (was && !silent) notify('🌐 Has salido del modo online');
  $('mpList') && ($('mpList').style.display = 'none');
}
function mpSend(d) { if (!MP.on) return; if (MP.host) mpBroadcast(d); else if (MP.hostConn && MP.hostConn.open) MP.hostConn.send(d); }
function mpBroadcast(d, except) { for (const [id, c] of MP.conns) if (id !== except && c.open) c.send(d); }
function mpTo(id, d) { if (MP.host) { const c = MP.conns.get(id); if (c && c.open) c.send(d); } else if (MP.hostConn && MP.hostConn.open) MP.hostConn.send(Object.assign({ to: id }, d)); }
// ---------------- mensajes ----------------
function mpData(d, c) {
  if (!d || typeof d !== 'object') return;
  // el anfitrión reenvía los mensajes con destinatario
  if (MP.host && d.to && d.to !== MP.id) { const tc = MP.conns.get(d.to); if (tc && tc.open) tc.send(Object.assign({}, d, { from: c.peer })); return; }
  const from = d.from || (c && c.peer);
  switch (d.t) {
    case 'hello': if (MP.host) { const o = mpOther(c.peer); o.name = mpSafeName(d.name); o.look = d.look; notify(`🌐 <b>${o.name}</b> se ha unido`); mpBroadcast({ t: 'chat', from: 'sala', name: '🌐', msg: o.name + ' se ha unido' }, c.peer); } break;
    case 'full': notify('⚠ La sala está llena (máx. 12)'); mpLeave(true); break;
    case 'world': if (d.hour != null) G.hour = d.hour; if (d.wx != null && typeof WX !== 'undefined' && WX_TYPES[d.wx]) WX.cur = d.wx; break;
    case 'st': if (MP.host) { const o = mpOther(c.peer); mpApplyState(o, d.s); } break;
    case 'all': for (const s of d.s) { if (s.id === MP.id) continue; const o = mpOther(s.id); if (s.name) o.name = s.name; if (s.look && !o.look) o.look = s.look; mpApplyState(o, s); } break;
    case 'left': mpRemoveOther(d.id); break;
    case 'chat': mpChatShow(d.name, d.msg); if (MP.host && c) mpBroadcast(d, c.peer); break;
    case 'shot': { const o = MP.others.get(d.id || from); if (o && o.H) { AU.shot('cop', d.o[0], d.o[2]); FX.flash(new THREE.Vector3(...d.o), false); } if (MP.host && c) mpBroadcast(d, c.peer); break; }
    case 'hit': if (!player.dead) { hurtPlayer(d.dmg || 10, null); const o = MP.others.get(from); if (player.hp <= 0 && o) { mpSend({ t: 'chat', name: '💀', msg: `${o.name} ha tumbado a ${MP.name}` }); mpChatShow('🎯', `${o.name} te ha tumbado`); } } break;
    case 'horn': { const o = MP.others.get(d.id || from); if (o) AU.tone(380, .4, .06, 'square', 0, 1); if (MP.host && c) mpBroadcast(d, c.peer); break; }
  }
}
// ---------------- otros jugadores ----------------
function mpOther(id) {
  let o = MP.others.get(id);
  if (!o) { o = { id, name: 'Jugador', look: null, H: null, tag: null, x: 0, y: 0, z: 0, h: 0, tx: 0, ty: 0, tz: 0, th: 0, spd: 0, ph: 0, veh: null, vt: null, dead: 0, seen: G.T, first: 1 }; MP.others.set(id, o); }
  return o;
}
function mpApplyState(o, s) {
  o.tx = s.x; o.ty = s.y; o.tz = s.z; o.th = s.h; o.spd = s.sp; o.mode = s.m; o.dead = s.d; o.vt = s.vt; o.vh = s.vh; o.vp = s.vp; o.vr = s.vr; o.wid = s.w; o.hp = s.hp; o.seen = G.T;
  if (s.name) o.name = mpSafeName(s.name);
  if (o.first) { o.x = s.x; o.y = s.y; o.z = s.z; o.h = s.h; o.first = 0; }
}
function mpTag(name) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.font = '700 30px Arial'; const w = Math.min(250, g.measureText(name).width + 28); g.fillStyle = 'rgba(10,14,22,.7)'; g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 8, w, 46, 14) : g.rect(128 - w / 2, 8, w, 46); g.fill();
  g.fillStyle = '#7fd4ff'; g.textAlign = 'center'; g.fillText(name, 128, 42);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(1.6, .4, 1); s.renderOrder = 999; return s;
}
function mpRemoveOther(id) {
  const o = MP.others.get(id); if (!o) return;
  if (o.H) scene.remove(o.H.root); if (o.tag) scene.remove(o.tag);
  if (o.veh) mpDropVeh(o);
  MP.others.delete(id);
}
function mpDropVeh(o) { const v = o.veh; o.veh = null; if (!v) return; const i = VEHS.indexOf(v); if (i >= 0 && typeof removeVehicle === 'function') removeVehicle(v); else if (v.g) { scene.remove(v.g); if (i >= 0) VEHS.splice(i, 1); } }
function mpMyState() {
  const v = player.veh;
  return { x: +(v ? v.x : player.x).toFixed(2), y: +(v ? v.y || 0 : player.y || 0).toFixed(2), z: +(v ? v.z : player.z).toFixed(2), h: +(v ? v.h : player.h).toFixed(3), sp: +(v ? Math.abs(v.spd || 0) : hyp(player.vx || 0, player.vz || 0)).toFixed(2),
    m: player.crouch ? 'c' : '', d: player.dead ? 1 : 0, vt: v ? v.type : null, vh: v ? +v.h.toFixed(3) : 0, vp: v ? +(v.pitch || 0).toFixed(3) : 0, vr: v ? +(v.roll || 0).toFixed(3) : 0, w: player.wid || null, hp: Math.round(player.hp), name: MP.name };
}
function mpUpdate(dt) {
  if (!MP.on) return;
  MP.sendT -= dt;
  if (MP.sendT <= 0) {
    MP.sendT = 1 / 12;
    const me = mpMyState();
    if (MP.host) { const all = [Object.assign({ id: MP.id, look: player.look || null }, me)]; for (const [id, o] of MP.others) all.push({ id, name: o.name, look: o.look, x: o.tx, y: o.ty, z: o.tz, h: o.th, sp: o.spd, m: o.mode, d: o.dead, vt: o.vt, vh: o.vh, vp: o.vp, vr: o.vr, w: o.wid, hp: o.hp }); mpBroadcast({ t: 'all', s: all }); }
    else if (MP.hostConn && MP.hostConn.open) MP.hostConn.send({ t: 'st', s: me });
  }
  const k = Math.min(1, dt * 10);
  for (const [id, o] of MP.others) {
    if (G.T - o.seen > 12) { mpRemoveOther(id); continue; }
    if (!o.H) { try { o.H = makeHuman(o.look || randomLook()); scene.add(o.H.root); o.H.root.traverse(m => { if (m.isMesh) m.castShadow = true; }); } catch (e) { continue; } o.tag = mpTag(o.name); scene.add(o.tag); }
    o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.z += (o.tz - o.z) * k; o.h += ad(o.h, o.th) * k;
    // coche del otro jugador
    if (o.vt && (!o.veh || o.veh.type !== o.vt)) { if (o.veh) mpDropVeh(o); try { const v = spawnVehicle(o.vt, o.x, o.z, o.vh || 0, { parked: 1 }); v.mp = o.id; v.locked = true; o.veh = v; } catch (e) { o.vt = null; } }
    if (!o.vt && o.veh) mpDropVeh(o);
    const gy = hAt(o.x, o.z);
    if (o.veh) { const v = o.veh; v.x = o.x; v.z = o.z; v.y = o.y; v.h = o.h; v.vx = v.vz = 0; v.spd = o.spd; v.pitch = o.vp || 0; v.roll = o.vr || 0; try { vehVisual(v, 0); } catch (e) { } o.H.root.visible = false; o.tag.position.set(o.x, gy + o.y + 2.6, o.z); }
    else {
      o.H.root.visible = true; o.H.root.position.set(o.x, gy + o.y, o.z); o.H.root.rotation.y = o.h; o.ph += dt * o.spd * 2.2;
      try { animHuman(o.H, o.dead ? { mode: 'dead', spd: 0 } : { mode: 'loco', spd: o.spd, ph: o.ph, crouch: o.mode === 'c' }, dt); } catch (e) { }
      o.tag.position.set(o.x, gy + o.y + 2.15, o.z);
    }
    o.tag.visible = hyp(o.x - player.x, o.z - player.z) < 250 && !G.inside;
  }
  mpListDraw();
}
// lista de jugadores arriba
function mpListDraw() {
  let el = $('mpList'); if (!el) { el = document.createElement('div'); el.id = 'mpList'; document.body.appendChild(el); }
  el.style.display = MP.on && G.state === 'play' ? 'block' : 'none';
  if ((G.T * 2 | 0) === MP._lt) return; MP._lt = G.T * 2 | 0;
  const rows = [`<b>🌐 ${MP.code}</b> · ${MP.others.size + 1} jug.`, `<span class="me">● ${MP.name}</span>`];
  for (const [, o] of MP.others) rows.push(`<span>● ${o.name} <small>${Math.round(hyp(o.x - player.x, o.z - player.z))} m</small></span>`);
  el.innerHTML = rows.join('<br>');
}
// ---------------- disparos y daño entre jugadores ----------------
{ const _fb = fireBullets; fireBullets = function (shooter, w, ox, oy, oz, dx, dy, dz, spread, muzzleW) {
  const r = _fb(shooter, w, ox, oy, oz, dx, dy, dz, spread, muzzleW);
  if (MP.on && shooter === player && w && !w.gl && !w.rocket) {
    mpSend({ t: 'shot', id: MP.id, o: [+ox.toFixed(2), +oy.toFixed(2), +oz.toFixed(2)] });
    const L = Math.hypot(dx, dy, dz) || 1; dx /= L; dy /= L; dz /= L;
    let best = null, bt = (w.range || 220);
    for (const [id, o] of MP.others) {
      if (o.dead || o.veh) continue; const gy = hAt(o.x, o.z) + o.y;
      for (const yy of [.5, 1, 1.5]) { const px = o.x - ox, py = gy + yy - oy, pz = o.z - oz, t = px * dx + py * dy + pz * dz; if (t < 0 || t > bt) continue; const qx = px - dx * t, qy = py - dy * t, qz = pz - dz * t; if (qx * qx + qy * qy + qz * qz < (yy > 1.4 ? .12 : .2)) { bt = t; best = { id, head: yy > 1.4 }; } }
    }
    if (best) { const dmg = Math.round((w.dmg || 15) * (best.head ? 2 : 1) * (w.pel > 1 ? Math.min(w.pel, 6) * .6 : 1)); mpTo(best.id, { t: 'hit', dmg }); if (typeof FX.blood === 'function') { const o = MP.others.get(best.id); FX.blood(o.x, hAt(o.x, o.z) + 1.2, o.z); } }
  }
  return r;
}; }
// no se puede robar el coche de otro jugador
if (typeof nearVehicle === 'function') { const _nv = nearVehicle; nearVehicle = function (...a) { const v = _nv(...a); return v && v.mp ? null : v; }; }
// ---------------- chat ----------------
function mpChatShow(name, msg) {
  let box = $('mpChat'); if (!box) { box = document.createElement('div'); box.id = 'mpChat'; document.body.appendChild(box); }
  const el = document.createElement('div'); el.innerHTML = `<b>${mpSafeName(name)}</b> ${String(msg).replace(/[<>&]/g, '').slice(0, 140)}`; box.appendChild(el);
  while (box.children.length > 7) box.firstChild.remove(); setTimeout(() => el.classList.add('old'), 12000); AU.tone(880, .06, .03, 'sine');
}
function mpChatOpen() {
  if (!MP.on || MP.chatOpen) return; MP.chatOpen = true; if (document.exitPointerLock) document.exitPointerLock();
  const inp = document.createElement('input'); inp.id = 'mpChatIn'; inp.maxLength = 140; inp.placeholder = 'Escribe y pulsa Enter…'; document.body.appendChild(inp); inp.focus(); UI.modal = 'chat';
  const close = () => { inp.remove(); MP.chatOpen = false; if (UI.modal === 'chat') UI.modal = null; lockPointer(); };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { const m = inp.value.trim(); if (m) { mpSend({ t: 'chat', name: MP.name, msg: m }); mpChatShow(MP.name, m); } close(); } if (e.key === 'Escape') close(); });
  inp.addEventListener('keyup', e => e.stopPropagation(), true);
}
addEventListener('keydown', e => { if (e.code === 'KeyT' && MP.on && G.state === 'play' && !UI.modal && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); mpChatOpen(); } }, true);
// ---------------- voz (llamadas reales con el micro) ----------------
async function mpVoiceCall(id) {
  const o = MP.others.get(id); if (!o || !MP.peer) return;
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { notify('⚠ No hay permiso de micrófono'); return; }
  const c = MP.peer.call(id, st, { metadata: { name: MP.name } }); MP.call = { c, st, name: o.name, t0: G.T, out: 1 };
  c.on('stream', rs => mpPlayVoice(rs)); c.on('close', () => mpHangVoice(true)); c.on('error', () => mpHangVoice(true));
  CALL_UI && CALL_UI.voice(o.name);
}
function mpIncomingVoice(c) {
  if (MP.call) { c.close(); return; }
  const nm = mpSafeName(c.metadata && c.metadata.name);
  MP.call = { c, name: nm, incoming: 1 };
  CALL_UI && CALL_UI.incoming({ n: nm, ic: '🌐', voice: 1 }, async ok => {
    if (!ok) { c.close(); MP.call = null; return; }
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { notify('⚠ No hay permiso de micrófono'); c.close(); MP.call = null; return; }
    MP.call.st = st; MP.call.t0 = G.T; c.answer(st); c.on('stream', rs => mpPlayVoice(rs)); c.on('close', () => mpHangVoice(true));
  });
}
function mpPlayVoice(rs) { let a = $('mpVoice'); if (!a) { a = document.createElement('audio'); a.id = 'mpVoice'; a.autoplay = true; document.body.appendChild(a); } a.srcObject = rs; a.play && a.play().catch(() => { }); }
function mpHangVoice(remote) {
  const C = MP.call; if (!C) return; MP.call = null;
  try { C.c && C.c.close(); } catch (e) { } if (C.st) C.st.getTracks().forEach(t => t.stop());
  const a = $('mpVoice'); if (a) a.srcObject = null;
  CALL_UI && CALL_UI.ended(remote ? 'Llamada finalizada' : null);
}
// ---------------- app del móvil ----------------
PHONE_EXTRA.unshift(['online', '🌐', 'Online']);
PHONE_VIEWS.online = () => {
  const nm = MP.name || (player.mpName || '');
  if (!MP.on) return `<h3>🌐 Multijugador</h3><p class="ph-dim">Juega con tus amigos en el mismo Madrid. Uno crea la sala y los demás entran con el código.</p>
    <label class="ph-lbl">Tu nombre</label><input id="mpName" class="ph-in" maxlength="16" value="${nm}" placeholder="Madrileño">
    <button class="btn pri" data-mp="host" style="width:100%">➕ Crear sala</button>
    <label class="ph-lbl">Código de la sala</label><input id="mpCode" class="ph-in" maxlength="5" placeholder="ABCDE" style="text-transform:uppercase;letter-spacing:4px">
    <button class="btn" data-mp="join" style="width:100%">🔗 Unirse</button>
    <p class="ph-dim"><small>T: chat · los tiros entre jugadores hacen daño · llamadas de voz desde Teléfono</small></p>`;
  return `<h3>🌐 Sala ${MP.code}</h3><p class="ph-big" style="letter-spacing:6px">${MP.code}</p><p class="ph-dim">${MP.host ? 'Eres el anfitrión. Pasa el código.' : 'Conectado.'} · T para chatear</p>
    ${[...MP.others.values()].map(o => `<p>● <b>${o.name}</b> <small class="ph-dim">${Math.round(hyp(o.x - player.x, o.z - player.z))} m · ${o.vt ? '🚗' : '🚶'}</small><br><button class="btn" data-mpc="${o.id}" style="width:48%">📞 Llamar</button> <button class="btn" data-mpg="${o.id}" style="width:48%">📍 GPS</button></p>`).join('') || '<p class="ph-dim">Esperando a que entre alguien…</p>'}
    <button class="btn dng" data-mp="leave" style="width:100%">🚪 Salir de la sala</button>`;
};
PHONE_ACTIONS.push(el => {
  el.querySelectorAll('input').forEach(i => { i.addEventListener('keydown', e => e.stopPropagation()); i.addEventListener('keyup', e => e.stopPropagation()); });
  el.querySelectorAll('[data-mp]').forEach(b => b.onclick = () => {
    const a = b.dataset.mp, nm = ($('mpName') || {}).value; if (nm != null) player.mpName = nm;
    if (a === 'host') mpHost(nm); if (a === 'join') mpJoin(($('mpCode') || {}).value, nm); if (a === 'leave') { mpLeave(); phoneRender(); }
  });
  el.querySelectorAll('[data-mpc]').forEach(b => b.onclick = () => mpVoiceCall(b.dataset.mpc));
  el.querySelectorAll('[data-mpg]').forEach(b => b.onclick = () => { const o = MP.others.get(b.dataset.mpg); if (o) { UI.waypoint = { x: o.x, z: o.z }; UI.gpsT = 0; UI.toast('📍 ' + o.name + ' marcado en el GPS'); } });
});
{ const _ru = realUpdate; realUpdate = function (dt) { _ru(dt); try { mpUpdate(dt); } catch (e) { if (!MP.err) { MP.err = 1; console.warn('online', e); } } }; }
addEventListener('beforeunload', () => { try { MP.peer && MP.peer.destroy(); } catch (e) { } });
