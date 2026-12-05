// =====================================================================
//  cine.js — modo cinematográfico (para grabar tomas)
//  F4 o app 🎬 Cine del móvil
//  · Cámaras: libre (dron), seguimiento (fija respecto al coche/jugador),
//    órbita automática, travelling lateral y cámara al hombro
//  · Fotogramas clave (K) y reproducción de la toma por curva suave (Enter)
//  · Grabación de vídeo .webm (R) del lienzo del juego
//  · Cámara lenta 1×, ½×, ¼× y congelar (teclas 1-4), FOV con la rueda,
//    alabeo (Z/X), velocidad ([ ]), bandas de cine 2.39:1 (L),
//    cuadrícula de tercios (G), ocultar panel (H), profundidad de campo
// =====================================================================
const CNM = { on: false, mode: 0, keys: {}, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, fov: 50, spd: 12, ts: 1, kf: [], play: null, rec: null, bars: true, grid: false, panel: true, orbA: 0, off: null, shake: 0 };
const CNM_MODES = ['🚁 Libre (dron)', '🎯 Seguimiento', '🔄 Órbita', '↔️ Travelling', '🤳 Al hombro'];
function cineUI() {
  let el = $('cineUI');
  if (!el) { el = document.createElement('div'); el.id = 'cineUI'; el.innerHTML = '<div class="cb top"></div><div class="cb bot"></div><div class="cgrid"></div><div class="cpanel"></div><div class="crec">● REC <span></span></div>'; document.body.appendChild(el); }
  return el;
}
function cineDraw() {
  const el = cineUI(); el.style.display = CNM.on ? 'block' : 'none'; if (!CNM.on) return;
  el.classList.toggle('bars', CNM.bars); { const bh = CNM.bars ? Math.max(0, (innerHeight - innerWidth / 2.39) / 2) : 0; el.querySelectorAll('.cb').forEach(b => b.style.height = bh + 'px'); } el.classList.toggle('grid', CNM.grid); el.classList.toggle('nopanel', !CNM.panel);
  el.querySelector('.crec').style.display = CNM.rec ? 'block' : 'none';
  el.querySelector('.cpanel').innerHTML = `<b>🎬 MODO CINE</b><span class="cm">${CNM_MODES[CNM.mode]}</span>
    <div class="cst"><span>FOV ${CNM.fov | 0}°</span><span>⏱ ${CNM.ts === 0 ? 'pausa' : CNM.ts + '×'}</span><span>🎞 ${CNM.kf.length} claves</span><span>vel ${CNM.spd}</span></div>
    <div class="ckeys"><i>Tab</i> cámara <i>WASD</i>/<i>Q E</i> mover <i>ratón</i> mirar <i>rueda</i> zoom <i>Z X</i> alabeo <i>[ ]</i> velocidad
    <i>1-4</i> cámara lenta <i>K</i> clave <i>Enter</i> reproducir toma <i>Retroceso</i> borrar claves <i>R</i> grabar vídeo
    <i>L</i> bandas <i>G</i> tercios <i>H</i> panel <i>F4</i> salir</div>`;
}
function cineToggle(on) {
  if (on == null) on = !CNM.on;
  if (on && (G.state !== 'play' || G.inside)) { UI.toast('El modo cine se usa en la calle'); return; }
  CNM.on = on;
  $('hud') && $('hud').classList.toggle('hidden', on);
  if (on) {
    phoneToggle(false); CNM.pos.copy(cam.position); CNM.vel.set(0, 0, 0);
    const d = new THREE.Vector3(); cam.getWorldDirection(d); CNM.yaw = Math.atan2(d.x, d.z); CNM.pitch = Math.asin(cl(d.y, -1, 1)); CNM.roll = 0; CNM.fov = cam.fov;
    CNM.py = player.yaw; CNM.pp = player.pitch; lockPointer();
    notify('🎬 Modo cine: Tab cambia de cámara, K añade fotograma clave, Enter reproduce la toma, R graba vídeo. F4 para salir.', 7);
  } else { if (CNM.rec) cineRecord(); CNM.play = null; CNM.ts = 1; player.yaw = CNM.py != null ? CNM.py : player.yaw; player.pitch = CNM.pp || 0; cam.up.set(0, 1, 0); cam.fov = CFG.fov; cam.updateProjectionMatrix(); }
  cineDraw();
}
function cineTarget() { const v = player.veh; return v ? { x: v.x, y: (v.y || 0) + GY(v.x, v.z) + 1, z: v.z, h: v.h, sp: Math.abs(v.spd || 0) } : { x: player.x, y: player.y + hAt(player.x, player.z) + 1.2, z: player.z, h: player.h, sp: hyp(player.vx || 0, player.vz || 0) }; }
const _cq = new THREE.Quaternion(), _ce = new THREE.Euler(0, 0, 0, 'YXZ'), _cv = new THREE.Vector3();
function cineCam(dt) {
  const rdt = dt; // dt real (sin cámara lenta)
  if (CNM.play) { cinePlayStep(rdt); return; }
  const K = CNM.keys, T = cineTarget();
  // el ratón mueve player.yaw/pitch: lo usamos como mirada
  const dyaw = player.yaw - (CNM.lyaw != null ? CNM.lyaw : player.yaw), dp = player.pitch - (CNM.lp != null ? CNM.lp : player.pitch); CNM.lyaw = player.yaw; CNM.lp = player.pitch;
  if (CNM.mode === 0) {
    CNM.yaw += dyaw; CNM.pitch = cl(CNM.pitch + dp, -1.5, 1.5);
    const f = new THREE.Vector3(Math.sin(CNM.yaw) * Math.cos(CNM.pitch), Math.sin(CNM.pitch), Math.cos(CNM.yaw) * Math.cos(CNM.pitch)), r = new THREE.Vector3(-Math.cos(CNM.yaw), 0, Math.sin(CNM.yaw));
    const acc = new THREE.Vector3(), sp = CNM.spd * (K.ShiftLeft || K.ShiftRight ? 3 : 1) * (K.AltLeft ? .25 : 1);
    if (K.KeyW) acc.add(f); if (K.KeyS) acc.sub(f); if (K.KeyD) acc.add(r); if (K.KeyA) acc.sub(r); if (K.KeyE || K.Space) acc.y += 1; if (K.KeyQ || K.ControlLeft) acc.y -= 1;
    if (acc.lengthSq()) acc.normalize().multiplyScalar(sp);
    CNM.vel.lerp(acc, Math.min(1, rdt * 3)); CNM.pos.addScaledVector(CNM.vel, rdt);
    const gy = hAt(CNM.pos.x, CNM.pos.z) + .3; if (CNM.pos.y < gy) CNM.pos.y = gy;
    cam.position.copy(CNM.pos); _ce.set(CNM.pitch, CNM.yaw + PI, -CNM.roll); cam.quaternion.setFromEuler(_ce);
    // en modo libre el ratón no gira al jugador
  } else {
    if (!CNM.off) { CNM.off = { a: PI, d: 7, y: 2.2 }; }
    const O = CNM.off; O.a += dyaw * (CNM.mode === 1 ? 1 : 0); O.y = cl(O.y - dp * 6, -1, 25);
    if (CNM.mode === 1 && (K.KeyQ || K.KeyE)) O.d = cl(O.d + (K.KeyE ? 1 : -1) * rdt * 6, 2, 60);
    let px, py, pz;
    if (CNM.mode === 1) { const a = T.h + O.a; px = T.x + Math.sin(a) * O.d; pz = T.z + Math.cos(a) * O.d; py = T.y + O.y; }
    else if (CNM.mode === 2) { CNM.orbA += rdt * .25; const a = CNM.orbA; px = T.x + Math.sin(a) * O.d * 1.4; pz = T.z + Math.cos(a) * O.d * 1.4; py = T.y + O.y + 1; }
    else if (CNM.mode === 3) { const a = T.h + PI / 2; px = T.x + Math.sin(a) * O.d * 1.3; pz = T.z + Math.cos(a) * O.d * 1.3; py = T.y + .6; }
    else { const a = T.h + PI + .35; px = T.x + Math.sin(a) * 3.2; pz = T.z + Math.cos(a) * 3.2; py = T.y + .5; CNM.shake += rdt; }
    _cv.set(px, Math.max(py, hAt(px, pz) + .3), pz);
    CNM.pos.lerp(_cv, Math.min(1, rdt * (CNM.mode === 4 ? 6 : 3.5))); cam.position.copy(CNM.pos);
    if (CNM.mode === 4) cam.position.add(new THREE.Vector3(Math.sin(CNM.shake * 1.7) * .05, Math.sin(CNM.shake * 2.3) * .04, Math.cos(CNM.shake * 1.3) * .05));
    cam.up.set(Math.sin(CNM.roll) * 0, 1, 0); cam.lookAt(T.x, T.y + (CNM.mode === 4 ? .2 : 0), T.z); if (CNM.roll) cam.rotateZ(-CNM.roll);
  }
  if (K.KeyZ) CNM.roll += rdt * .5; if (K.KeyX) CNM.roll -= rdt * .5;
  cam.fov += (CNM.fov - cam.fov) * Math.min(1, rdt * 6); cam.updateProjectionMatrix();
}
// fotogramas clave y toma
function cineKey() { CNM.kf.push({ p: cam.position.clone(), q: cam.quaternion.clone(), fov: CNM.fov }); AU.tone(1200, .06, .05, 'sine'); UI.toast(`🎞 Fotograma clave ${CNM.kf.length}`); cineDraw(); }
function cinePlay() {
  if (CNM.kf.length < 2) { UI.toast('Añade al menos 2 fotogramas clave (K)'); return; }
  let L = 0; for (let i = 1; i < CNM.kf.length; i++) L += CNM.kf[i].p.distanceTo(CNM.kf[i - 1].p);
  CNM.play = { t: 0, dur: Math.max(3, Math.min(60, L / 6 + CNM.kf.length * .6)), curve: new THREE.CatmullRomCurve3(CNM.kf.map(k => k.p), false, 'centripetal') };
  if (!CNM.rec && CNM.autoRec) cineRecord();
  UI.toast(`▶ Toma de ${CNM.play.dur.toFixed(1)} s`);
}
function cinePlayStep(dt) {
  const P = CNM.play; P.t += dt; let u = Math.min(1, P.t / P.dur); u = u * u * (3 - 2 * u); // entrada y salida suaves
  cam.position.copy(P.curve.getPointAt(u));
  const n = CNM.kf.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k);
  cam.quaternion.copy(CNM.kf[i].q).slerp(CNM.kf[i + 1].q, s); cam.fov = lerp(CNM.kf[i].fov, CNM.kf[i + 1].fov, s); cam.updateProjectionMatrix();
  CNM.pos.copy(cam.position);
  if (P.t >= P.dur) { CNM.play = null; if (CNM.rec && CNM.autoRec) cineRecord(); UI.toast('■ Fin de la toma'); }
}
// grabación de vídeo
function cineRecord() {
  if (CNM.rec) { try { CNM.rec.r.stop(); } catch (e) { } return; }
  const cv = typeof CANVAS !== 'undefined' ? CANVAS : document.querySelector('canvas'); if (!cv || !cv.captureStream || typeof MediaRecorder === 'undefined') { UI.toast('Tu navegador no puede grabar vídeo'); return; }
  const st = cv.captureStream(60), mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m)) || '';
  try { if (AU.ctx && AU.master && AU.ctx.createMediaStreamDestination) { const d = AU.ctx.createMediaStreamDestination(); AU.master.connect(d); d.stream.getAudioTracks().forEach(t => st.addTrack(t)); CNM.aDest = d; } } catch (e) { }
  const r = new MediaRecorder(st, mime ? { mimeType: mime, videoBitsPerSecond: 12e6 } : undefined), ch = [];
  r.ondataavailable = e => e.data.size && ch.push(e.data);
  r.onstop = () => { const b = new Blob(ch, { type: mime || 'video/webm' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'madrid-stories-toma-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + (mime.includes('mp4') ? '.mp4' : '.webm'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); if (CNM.aDest) { try { AU.master.disconnect(CNM.aDest); } catch (e) { } CNM.aDest = null; } CNM.rec = null; cineDraw(); notify('🎬 Vídeo guardado en Descargas'); };
  r.start(250); CNM.rec = { r, t0: performance.now() }; cineDraw(); UI.toast('● Grabando… (R para parar)');
}
// ---------------- enganches ----------------
{ const _uc = updateCamera; updateCamera = function (dt) { if (CNM.on) { cineCam(CNM.rdt || dt); return; } return _uc(dt); }; }
{ const _up = updatePlayer; updatePlayer = function (dt) { if (CNM.on && (CNM.mode === 0 || CNM.play)) { player.vx = player.vz = 0; return; } return _up(dt); }; }
// cámara lenta: el mundo va más despacio pero la cámara se mueve a velocidad real
addEventListener('load', () => { const _u = update; update = function (dt) { CNM.rdt = dt; return _u(CNM.on ? dt * CNM.ts : dt); }; });
addEventListener('keydown', e => {
  if (e.code === 'F4') { e.preventDefault(); if (G.state === 'play' && !UI.modal) cineToggle(); return; }
  if (!CNM.on || UI.modal) return;
  CNM.keys[e.code] = true;
  const free = CNM.mode === 0 || CNM.play, c = e.code;
  const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.repeat) { if (free) handled(); return; }
  if (c === 'Tab') { CNM.mode = (CNM.mode + 1) % CNM_MODES.length; CNM.off = null; if (CNM.mode === 0) { const d = new THREE.Vector3(); cam.getWorldDirection(d); CNM.yaw = Math.atan2(d.x, d.z); CNM.pitch = Math.asin(cl(d.y, -1, 1)); CNM.pos.copy(cam.position); } UI.toast(CNM_MODES[CNM.mode]); cineDraw(); return handled(); }
  if (/^Digit[1-4]$/.test(c)) { CNM.ts = [1, .5, .25, 0][+c[5] - 1]; cineDraw(); return handled(); }
  if (c === 'KeyK') { cineKey(); return handled(); }
  if (c === 'Enter') { cinePlay(); return handled(); }
  if (c === 'Backspace') { CNM.kf = []; CNM.play = null; UI.toast('Claves borradas'); cineDraw(); return handled(); }
  if (c === 'KeyR') { cineRecord(); return handled(); }
  if (c === 'KeyL') { CNM.bars = !CNM.bars; cineDraw(); return handled(); }
  if (c === 'KeyG') { CNM.grid = !CNM.grid; cineDraw(); return handled(); }
  if (c === 'KeyH') { CNM.panel = !CNM.panel; cineDraw(); return handled(); }
  if (c === 'BracketRight') { CNM.spd = Math.min(120, Math.round(CNM.spd * 1.5)); cineDraw(); return handled(); }
  if (c === 'BracketLeft') { CNM.spd = Math.max(1, Math.round(CNM.spd / 1.5)); cineDraw(); return handled(); }
  if (c === 'KeyZ' || c === 'KeyX') return handled();
  if (c === 'Escape') { cineToggle(false); return handled(); }
  if (free) handled(); // en modo libre las teclas mueven la cámara, no al jugador
}, true);
addEventListener('keyup', e => { CNM.keys[e.code] = false; if (CNM.on && (CNM.mode === 0 || CNM.play)) e.stopImmediatePropagation(); }, true);
addEventListener('wheel', e => { if (!CNM.on) return; CNM.fov = cl(CNM.fov + Math.sign(e.deltaY) * 3, 8, 110); cineDraw(); e.stopImmediatePropagation(); }, { capture: true, passive: true });
setInterval(() => { if (CNM.rec) { const el = document.querySelector('#cineUI .crec span'); if (el) { const s = (performance.now() - CNM.rec.t0) / 1000 | 0; el.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); } } }, 500);
PHONE_EXTRA.unshift(['cine', '🎬', 'Cine']);
PHONE_OPEN.cine = () => { phoneToggle(false); cineToggle(true); };
