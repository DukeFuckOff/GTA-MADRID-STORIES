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
const CINE = { on: false, mode: 0, keys: {}, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, fov: 50, spd: 12, ts: 1, kf: [], play: null, rec: null, bars: true, grid: false, panel: true, orbA: 0, off: null, shake: 0 };
const CINE_MODES = ['🚁 Libre (dron)', '🎯 Seguimiento', '🔄 Órbita', '↔️ Travelling', '🤳 Al hombro'];
function cineUI() {
  let el = $('cineUI');
  if (!el) { el = document.createElement('div'); el.id = 'cineUI'; el.innerHTML = '<div class="cb top"></div><div class="cb bot"></div><div class="cgrid"></div><div class="cpanel"></div><div class="crec">● REC <span></span></div>'; document.body.appendChild(el); }
  return el;
}
function cineDraw() {
  const el = cineUI(); el.style.display = CINE.on ? 'block' : 'none'; if (!CINE.on) return;
  el.classList.toggle('bars', CINE.bars); el.classList.toggle('grid', CINE.grid); el.classList.toggle('nopanel', !CINE.panel);
  el.querySelector('.crec').style.display = CINE.rec ? 'block' : 'none';
  el.querySelector('.cpanel').innerHTML = `<b>🎬 MODO CINE</b><span class="cm">${CINE_MODES[CINE.mode]}</span>
    <div class="cst"><span>FOV ${CINE.fov | 0}°</span><span>⏱ ${CINE.ts === 0 ? 'pausa' : CINE.ts + '×'}</span><span>🎞 ${CINE.kf.length} claves</span><span>vel ${CINE.spd}</span></div>
    <div class="ckeys"><i>Tab</i> cámara <i>WASD</i>/<i>Q E</i> mover <i>ratón</i> mirar <i>rueda</i> zoom <i>Z X</i> alabeo <i>[ ]</i> velocidad
    <i>1-4</i> cámara lenta <i>K</i> clave <i>Enter</i> reproducir toma <i>Retroceso</i> borrar claves <i>R</i> grabar vídeo
    <i>L</i> bandas <i>G</i> tercios <i>H</i> panel <i>F4</i> salir</div>`;
}
function cineToggle(on) {
  if (on == null) on = !CINE.on;
  if (on && (G.state !== 'play' || G.inside)) { UI.toast('El modo cine se usa en la calle'); return; }
  CINE.on = on;
  $('hud') && $('hud').classList.toggle('hidden', on);
  if (on) {
    phoneToggle(false); CINE.pos.copy(cam.position); CINE.vel.set(0, 0, 0);
    const d = new THREE.Vector3(); cam.getWorldDirection(d); CINE.yaw = Math.atan2(d.x, d.z); CINE.pitch = Math.asin(cl(d.y, -1, 1)); CINE.roll = 0; CINE.fov = cam.fov;
    CINE.py = player.yaw; CINE.pp = player.pitch; lockPointer();
    notify('🎬 Modo cine: Tab cambia de cámara, K añade fotograma clave, Enter reproduce la toma, R graba vídeo. F4 para salir.', 7);
  } else { if (CINE.rec) cineRecord(); CINE.play = null; CINE.ts = 1; player.yaw = CINE.py != null ? CINE.py : player.yaw; player.pitch = CINE.pp || 0; cam.up.set(0, 1, 0); cam.fov = CFG.fov; cam.updateProjectionMatrix(); }
  cineDraw();
}
function cineTarget() { const v = player.veh; return v ? { x: v.x, y: (v.y || 0) + GY(v.x, v.z) + 1, z: v.z, h: v.h, sp: Math.abs(v.spd || 0) } : { x: player.x, y: player.y + hAt(player.x, player.z) + 1.2, z: player.z, h: player.h, sp: hyp(player.vx || 0, player.vz || 0) }; }
const _cq = new THREE.Quaternion(), _ce = new THREE.Euler(0, 0, 0, 'YXZ'), _cv = new THREE.Vector3();
function cineCam(dt) {
  const rdt = dt; // dt real (sin cámara lenta)
  if (CINE.play) { cinePlayStep(rdt); return; }
  const K = CINE.keys, T = cineTarget();
  // el ratón mueve player.yaw/pitch: lo usamos como mirada
  const dyaw = player.yaw - (CINE.lyaw != null ? CINE.lyaw : player.yaw), dp = player.pitch - (CINE.lp != null ? CINE.lp : player.pitch); CINE.lyaw = player.yaw; CINE.lp = player.pitch;
  if (CINE.mode === 0) {
    CINE.yaw += dyaw; CINE.pitch = cl(CINE.pitch + dp, -1.5, 1.5);
    const f = new THREE.Vector3(Math.sin(CINE.yaw) * Math.cos(CINE.pitch), Math.sin(CINE.pitch), Math.cos(CINE.yaw) * Math.cos(CINE.pitch)), r = new THREE.Vector3(-Math.cos(CINE.yaw), 0, Math.sin(CINE.yaw));
    const acc = new THREE.Vector3(), sp = CINE.spd * (K.ShiftLeft || K.ShiftRight ? 3 : 1) * (K.AltLeft ? .25 : 1);
    if (K.KeyW) acc.add(f); if (K.KeyS) acc.sub(f); if (K.KeyD) acc.add(r); if (K.KeyA) acc.sub(r); if (K.KeyE || K.Space) acc.y += 1; if (K.KeyQ || K.ControlLeft) acc.y -= 1;
    if (acc.lengthSq()) acc.normalize().multiplyScalar(sp);
    CINE.vel.lerp(acc, Math.min(1, rdt * 3)); CINE.pos.addScaledVector(CINE.vel, rdt);
    const gy = hAt(CINE.pos.x, CINE.pos.z) + .3; if (CINE.pos.y < gy) CINE.pos.y = gy;
    cam.position.copy(CINE.pos); _ce.set(CINE.pitch, CINE.yaw + PI, -CINE.roll); cam.quaternion.setFromEuler(_ce);
    // en modo libre el ratón no gira al jugador
  } else {
    if (!CINE.off) { CINE.off = { a: PI, d: 7, y: 2.2 }; }
    const O = CINE.off; O.a += dyaw * (CINE.mode === 1 ? 1 : 0); O.y = cl(O.y - dp * 6, -1, 25);
    if (CINE.mode === 1 && (K.KeyQ || K.KeyE)) O.d = cl(O.d + (K.KeyE ? 1 : -1) * rdt * 6, 2, 60);
    let px, py, pz;
    if (CINE.mode === 1) { const a = T.h + O.a; px = T.x + Math.sin(a) * O.d; pz = T.z + Math.cos(a) * O.d; py = T.y + O.y; }
    else if (CINE.mode === 2) { CINE.orbA += rdt * .25; const a = CINE.orbA; px = T.x + Math.sin(a) * O.d * 1.4; pz = T.z + Math.cos(a) * O.d * 1.4; py = T.y + O.y + 1; }
    else if (CINE.mode === 3) { const a = T.h + PI / 2; px = T.x + Math.sin(a) * O.d * 1.3; pz = T.z + Math.cos(a) * O.d * 1.3; py = T.y + .6; }
    else { const a = T.h + PI + .35; px = T.x + Math.sin(a) * 3.2; pz = T.z + Math.cos(a) * 3.2; py = T.y + .5; CINE.shake += rdt; }
    _cv.set(px, Math.max(py, hAt(px, pz) + .3), pz);
    CINE.pos.lerp(_cv, Math.min(1, rdt * (CINE.mode === 4 ? 6 : 3.5))); cam.position.copy(CINE.pos);
    if (CINE.mode === 4) cam.position.add(new THREE.Vector3(Math.sin(CINE.shake * 1.7) * .05, Math.sin(CINE.shake * 2.3) * .04, Math.cos(CINE.shake * 1.3) * .05));
    cam.up.set(Math.sin(CINE.roll) * 0, 1, 0); cam.lookAt(T.x, T.y + (CINE.mode === 4 ? .2 : 0), T.z); if (CINE.roll) cam.rotateZ(-CINE.roll);
  }
  if (K.KeyZ) CINE.roll += rdt * .5; if (K.KeyX) CINE.roll -= rdt * .5;
  cam.fov += (CINE.fov - cam.fov) * Math.min(1, rdt * 6); cam.updateProjectionMatrix();
}
// fotogramas clave y toma
function cineKey() { CINE.kf.push({ p: cam.position.clone(), q: cam.quaternion.clone(), fov: CINE.fov }); AU.tone(1200, .06, .05, 'sine'); UI.toast(`🎞 Fotograma clave ${CINE.kf.length}`); cineDraw(); }
function cinePlay() {
  if (CINE.kf.length < 2) { UI.toast('Añade al menos 2 fotogramas clave (K)'); return; }
  let L = 0; for (let i = 1; i < CINE.kf.length; i++) L += CINE.kf[i].p.distanceTo(CINE.kf[i - 1].p);
  CINE.play = { t: 0, dur: Math.max(3, Math.min(60, L / 6 + CINE.kf.length * .6)), curve: new THREE.CatmullRomCurve3(CINE.kf.map(k => k.p), false, 'centripetal') };
  if (!CINE.rec && CINE.autoRec) cineRecord();
  UI.toast(`▶ Toma de ${CINE.play.dur.toFixed(1)} s`);
}
function cinePlayStep(dt) {
  const P = CINE.play; P.t += dt; let u = Math.min(1, P.t / P.dur); u = u * u * (3 - 2 * u); // entrada y salida suaves
  cam.position.copy(P.curve.getPointAt(u));
  const n = CINE.kf.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, s = k * k * (3 - 2 * k);
  cam.quaternion.copy(CINE.kf[i].q).slerp(CINE.kf[i + 1].q, s); cam.fov = lerp(CINE.kf[i].fov, CINE.kf[i + 1].fov, s); cam.updateProjectionMatrix();
  CINE.pos.copy(cam.position);
  if (P.t >= P.dur) { CINE.play = null; if (CINE.rec && CINE.autoRec) cineRecord(); UI.toast('■ Fin de la toma'); }
}
// grabación de vídeo
function cineRecord() {
  if (CINE.rec) { try { CINE.rec.r.stop(); } catch (e) { } return; }
  const cv = typeof CANVAS !== 'undefined' ? CANVAS : document.querySelector('canvas'); if (!cv || !cv.captureStream || typeof MediaRecorder === 'undefined') { UI.toast('Tu navegador no puede grabar vídeo'); return; }
  const st = cv.captureStream(60), mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m)) || '';
  try { if (AU.ctx && AU.master && AU.ctx.createMediaStreamDestination) { const d = AU.ctx.createMediaStreamDestination(); AU.master.connect(d); d.stream.getAudioTracks().forEach(t => st.addTrack(t)); CINE.aDest = d; } } catch (e) { }
  const r = new MediaRecorder(st, mime ? { mimeType: mime, videoBitsPerSecond: 12e6 } : undefined), ch = [];
  r.ondataavailable = e => e.data.size && ch.push(e.data);
  r.onstop = () => { const b = new Blob(ch, { type: mime || 'video/webm' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'madrid-stories-toma-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + (mime.includes('mp4') ? '.mp4' : '.webm'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); if (CINE.aDest) { try { AU.master.disconnect(CINE.aDest); } catch (e) { } CINE.aDest = null; } CINE.rec = null; cineDraw(); notify('🎬 Vídeo guardado en Descargas'); };
  r.start(250); CINE.rec = { r, t0: performance.now() }; cineDraw(); UI.toast('● Grabando… (R para parar)');
}
// ---------------- enganches ----------------
{ const _uc = updateCamera; updateCamera = function (dt) { if (CINE.on) { cineCam(CINE.rdt || dt); return; } return _uc(dt); }; }
{ const _up = updatePlayer; updatePlayer = function (dt) { if (CINE.on && (CINE.mode === 0 || CINE.play)) { player.vx = player.vz = 0; return; } return _up(dt); }; }
// cámara lenta: el mundo va más despacio pero la cámara se mueve a velocidad real
addEventListener('load', () => { const _u = update; update = function (dt) { CINE.rdt = dt; return _u(CINE.on ? dt * CINE.ts : dt); }; });
addEventListener('keydown', e => {
  if (e.code === 'F4') { e.preventDefault(); if (G.state === 'play' && !UI.modal) cineToggle(); return; }
  if (!CINE.on || UI.modal) return;
  CINE.keys[e.code] = true;
  const free = CINE.mode === 0 || CINE.play, c = e.code;
  const handled = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (e.repeat) { if (free) handled(); return; }
  if (c === 'Tab') { CINE.mode = (CINE.mode + 1) % CINE_MODES.length; CINE.off = null; if (CINE.mode === 0) { const d = new THREE.Vector3(); cam.getWorldDirection(d); CINE.yaw = Math.atan2(d.x, d.z); CINE.pitch = Math.asin(cl(d.y, -1, 1)); CINE.pos.copy(cam.position); } UI.toast(CINE_MODES[CINE.mode]); cineDraw(); return handled(); }
  if (/^Digit[1-4]$/.test(c)) { CINE.ts = [1, .5, .25, 0][+c[5] - 1]; cineDraw(); return handled(); }
  if (c === 'KeyK') { cineKey(); return handled(); }
  if (c === 'Enter') { cinePlay(); return handled(); }
  if (c === 'Backspace') { CINE.kf = []; CINE.play = null; UI.toast('Claves borradas'); cineDraw(); return handled(); }
  if (c === 'KeyR') { cineRecord(); return handled(); }
  if (c === 'KeyL') { CINE.bars = !CINE.bars; cineDraw(); return handled(); }
  if (c === 'KeyG') { CINE.grid = !CINE.grid; cineDraw(); return handled(); }
  if (c === 'KeyH') { CINE.panel = !CINE.panel; cineDraw(); return handled(); }
  if (c === 'BracketRight') { CINE.spd = Math.min(120, Math.round(CINE.spd * 1.5)); cineDraw(); return handled(); }
  if (c === 'BracketLeft') { CINE.spd = Math.max(1, Math.round(CINE.spd / 1.5)); cineDraw(); return handled(); }
  if (c === 'KeyZ' || c === 'KeyX') return handled();
  if (c === 'Escape') { cineToggle(false); return handled(); }
  if (free) handled(); // en modo libre las teclas mueven la cámara, no al jugador
}, true);
addEventListener('keyup', e => { CINE.keys[e.code] = false; if (CINE.on && (CINE.mode === 0 || CINE.play)) e.stopImmediatePropagation(); }, true);
addEventListener('wheel', e => { if (!CINE.on) return; CINE.fov = cl(CINE.fov + Math.sign(e.deltaY) * 3, 8, 110); cineDraw(); e.stopImmediatePropagation(); }, { capture: true, passive: true });
setInterval(() => { if (CINE.rec) { const el = document.querySelector('#cineUI .crec span'); if (el) { const s = (performance.now() - CINE.rec.t0) / 1000 | 0; el.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); } } }, 500);
PHONE_EXTRA.unshift(['cine', '🎬', 'Cine']);
PHONE_OPEN.cine = () => { phoneToggle(false); cineToggle(true); };
