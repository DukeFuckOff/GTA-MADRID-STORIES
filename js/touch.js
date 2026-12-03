// =====================================================================
//  Controles táctiles (móvil y tablet). Se activan en Ajustes → Controles
//  ("Automático" los enseña si la pantalla es táctil). Joystick a la
//  izquierda (empujarlo a tope = correr), arrastrar a la derecha = mirar,
//  y botones que cambian según vayas a pie, en coche, helicóptero o avión.
// =====================================================================
const TOUCH = { on: false, el: null, joy: null, look: null, ctx: '', held: {} };
function touchWanted() { if (CFG.touch === 2) return false; if (CFG.touch === 1) return true; return ('ontouchstart' in window) || (window.matchMedia && matchMedia('(pointer: coarse)').matches); }
function touchKey(code, down) { const ev = new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true }); window.dispatchEvent(ev); if (!down) keys[code] = false; }
function touchTap(code) { touchKey(code, true); setTimeout(() => touchKey(code, false), 60); }
function touchNextWeapon() { const own = WEAPONS.filter(w => player.owned[w.id]); if (!own.length) return; const i = own.findIndex(w => w.id === player.wid); selectWeapon(own[(i + 1) % own.length].id); AU.click(); }
const TOUCH_BTNS = {
  foot: [['🔫', 'Disparar', 'fire', 'big'], ['🎯', 'Apuntar', 'aim'], ['⤴', 'Saltar', 'k:Space'], ['🧎', 'Agachar', 't:KeyC'], ['🔄', 'Recargar', 't:KeyR'], ['🚗', 'Subir', 't:KeyF'], ['✋', 'Acción', 't:KeyE'], ['🔁', 'Arma', 'weap'], ['💣', 'Granada', 't:KeyG']],
  car: [['🛑', 'Freno mano', 'k:Space', 'big'], ['🔥', 'Nitro', 'k:KeyB'], ['📯', 'Claxon', 'k:KeyH'], ['🚪', 'Bajar', 't:KeyF'], ['🎥', 'Cámara', 't:KeyV'], ['📻', 'Radio', 't:KeyR'], ['💡', 'Luces', 't:KeyL'], ['🚨', 'Sirena', 't:KeyN']],
  heli: [['⬆', 'Subir', 'k:Space', 'big'], ['⬇', 'Bajar', 'k:ShiftLeft'], ['⬅', 'Lateral', 'k:KeyQ'], ['➡', 'Lateral', 'k:KeyE'], ['🚪', 'Bajar', 't:KeyF'], ['🎥', 'Cámara', 't:KeyV'], ['🔫', 'Disparar', 'fire']],
  plane: [['⬆', 'Morro arriba', 'k:Space', 'big'], ['⬇', 'Morro abajo', 'k:ShiftLeft'], ['↶', 'Timón', 'k:KeyQ'], ['↷', 'Timón', 'k:KeyE'], ['⚙', 'Tren', 't:KeyG'], ['🪶', 'Flaps', 't:KeyK'], ['🤖', 'Asistente', 't:KeyT'], ['🪂', 'Saltar', 't:KeyF'], ['🔫', 'Disparar', 'fire']],
  cut: [['⏭', 'Saltar', 't:Space', 'big']],
};
function touchBuild() {
  if (TOUCH.el) return;
  const st = document.createElement('style'); st.textContent = `
#touch{position:fixed;inset:0;z-index:40;pointer-events:none;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Rajdhani,Arial,sans-serif}
#touch.hidden{display:none}
#touch .tz{position:absolute;pointer-events:auto;touch-action:none}
#tLook{right:0;top:0;width:60%;height:100%}
#tJoyZ{left:0;bottom:0;width:40%;height:62%}
#tJoy{position:absolute;width:calc(140px*var(--ts));height:calc(140px*var(--ts));border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(0,0,0,.18);opacity:var(--ta);left:calc(40px*var(--ts));bottom:calc(40px*var(--ts));pointer-events:none}
#tJoy i{position:absolute;left:50%;top:50%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 2px 10px rgba(0,0,0,.4)}
#tBtns{position:absolute;right:calc(14px*var(--ts));bottom:calc(14px*var(--ts));display:grid;grid-template-columns:repeat(3,auto);gap:calc(9px*var(--ts));pointer-events:none;direction:rtl}
#tBtns b,#tTop b{pointer-events:auto;touch-action:none;direction:ltr;display:flex;flex-direction:column;align-items:center;justify-content:center;width:calc(64px*var(--ts));height:calc(64px*var(--ts));border-radius:50%;background:rgba(10,12,16,.45);border:2px solid rgba(255,255,255,.35);color:#fff;opacity:var(--ta);font-size:calc(22px*var(--ts));line-height:1;backdrop-filter:blur(2px)}
#tBtns b small,#tTop b small{font-size:calc(10px*var(--ts));font-weight:700;margin-top:2px;letter-spacing:.3px;text-transform:uppercase}
#tBtns b.big{width:calc(84px*var(--ts));height:calc(84px*var(--ts));border-color:rgba(255,210,58,.7)}
#tBtns b.on,#tTop b.on{background:rgba(255,210,58,.55);border-color:#ffd23a}
#tTop{position:absolute;top:calc(8px*var(--ts));left:50%;transform:translateX(-50%);display:flex;gap:calc(8px*var(--ts));pointer-events:none}
#tTop b{width:calc(48px*var(--ts));height:calc(48px*var(--ts));font-size:calc(18px*var(--ts))}
body.touchOn #topR{transform:scale(.72);transform-origin:top right}
body.touchOn #mmWrap{transform:scale(.6);transform-origin:bottom left}
body.touchOn #notif{max-width:min(300px,40vw);transform:scale(.85);transform-origin:top left}
body.touchOn #speedo{transform:scale(.55);transform-origin:top right;top:calc(150px*var(--ts));bottom:auto}
body.touchOn #objective{transform:scale(.85)}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'touch'; el.className = 'hidden';
  el.innerHTML = `<div class="tz" id="tLook"></div><div class="tz" id="tJoyZ"><div id="tJoy"><i></i></div></div><div id="tBtns"></div><div id="tTop"><b data-t="t:Escape">⏸<small>Pausa</small></b><b data-t="t:KeyM">🗺<small>Mapa</small></b><b data-t="t:KeyP">📱<small>Móvil</small></b><b data-t="t:KeyJ">📋<small>Info</small></b></div>`;
  document.body.appendChild(el); TOUCH.el = el;
  // joystick: aparece donde pones el dedo
  const jz = $('tJoyZ'), jo = $('tJoy'), knob = jo.firstChild;
  const joyMove = (t) => { const J = TOUCH.joy; let dx = t.clientX - J.x, dy = t.clientY - J.y; const R = jo.offsetWidth * .43, l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } knob.style.transform = `translate(${dx}px,${dy}px)`; J.dx = dx / R; J.dy = dy / R; };
  jz.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; if (TOUCH.joy) return; const r = jz.getBoundingClientRect(); TOUCH.joy = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 }; const s = jo.offsetWidth / 2; jo.style.left = (t.clientX - r.left - s) + 'px'; jo.style.bottom = (r.bottom - t.clientY - s) + 'px'; joyMove(t); AU.init(); }, { passive: false });
  jz.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (TOUCH.joy && t.identifier === TOUCH.joy.id) joyMove(t); }, { passive: false });
  const joyEnd = e => { for (const t of e.changedTouches) if (TOUCH.joy && t.identifier === TOUCH.joy.id) { TOUCH.joy = null; knob.style.transform = ''; const s = 40 * (CFG.touchSize || 1); jo.style.left = s + 'px'; jo.style.bottom = s + 'px'; } };
  jz.addEventListener('touchend', joyEnd); jz.addEventListener('touchcancel', joyEnd);
  // mirar arrastrando
  const lk = $('tLook');
  lk.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; if (!TOUCH.look) TOUCH.look = { id: t.identifier, x: t.clientX, y: t.clientY }; AU.init(); }, { passive: false });
  lk.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) touchLook(t); }, { passive: false });
  const lkEnd = e => { for (const t of e.changedTouches) if (TOUCH.look && t.identifier === TOUCH.look.id) TOUCH.look = null; };
  lk.addEventListener('touchend', lkEnd); lk.addEventListener('touchcancel', lkEnd);
  el.querySelectorAll('#tTop b').forEach(b => touchBind(b));
}
function touchLook(t) {
  const L = TOUCH.look; if (!L || t.identifier !== L.id || G.state !== 'play') return;
  const dx = t.clientX - L.x, dy = t.clientY - L.y; L.x = t.clientX; L.y = t.clientY;
  const s = .0055 * CFG.sens / (player.aiming ? (WBYID[player.wid].scope ? 5 * player.aimZoom : 1.6) : 1);
  player.yaw -= dx * s; player.pitch = cl(player.pitch - dy * s * (CFG.invY ? -1 : 1), -1.35, 1.3); player.lastMouse = G.T;
}
function touchBind(b) {
  const a = b.dataset.t;
  b.addEventListener('touchstart', e => {
    e.preventDefault(); AU.init(); b.classList.add('on'); const t = e.changedTouches[0];
    if (a === 'fire') { player.firing = true; TOUCH.look = TOUCH.look || { id: t.identifier, x: t.clientX, y: t.clientY }; }
    else if (a === 'aim') { player.aimHeld = !player.aimHeld; b.classList.toggle('on', player.aimHeld); return; }
    else if (a === 'weap') touchNextWeapon();
    else if (a.startsWith('k:')) { touchKey(a.slice(2), true); TOUCH.held[a] = 1; }
    else if (a.startsWith('t:')) touchTap(a.slice(2));
  }, { passive: false });
  b.addEventListener('touchmove', e => { e.preventDefault(); if (a === 'fire') for (const t of e.changedTouches) touchLook(t); }, { passive: false });
  const up = e => { if (a !== 'aim') b.classList.remove('on'); if (a === 'fire') { player.firing = false; for (const t of e.changedTouches) if (TOUCH.look && t.identifier === TOUCH.look.id) TOUCH.look = null; } if (a.startsWith('k:')) { touchKey(a.slice(2), false); delete TOUCH.held[a]; } };
  b.addEventListener('touchend', up); b.addEventListener('touchcancel', up);
}
function touchContext() { if (G.cut) return 'cut'; const v = player.veh; if (!v) return 'foot'; const c = v.d.cls; return c === 'heli' ? 'heli' : c === 'plane' ? 'plane' : 'car'; }
function touchUpdate() {
  const want = touchWanted() && G.state === 'play' && !UI.modal && !LIFE.photo && !player.dead;
  if (want) touchBuild();
  if (!TOUCH.el) return;
  TOUCH.el.style.setProperty('--ts', (CFG.touchSize || 1) * cl(Math.min(innerHeight, innerWidth) / 560, .62, 1.25)); TOUCH.el.style.setProperty('--ta', CFG.touchAlpha || .75);
  if (want !== TOUCH.on) { TOUCH.on = want; TOUCH.el.classList.toggle('hidden', !want); document.body.classList.toggle('touchOn', want); if (!want) touchRelease(); }
  if (!want) return;
  const ctx = touchContext();
  if (ctx !== TOUCH.ctx) { touchRelease(); TOUCH.ctx = ctx; const box = $('tBtns'); box.innerHTML = TOUCH_BTNS[ctx].map(([ic, n, a, cls]) => `<b data-t="${a}" class="${cls || ''}">${ic}<small>${n}</small></b>`).join(''); box.querySelectorAll('b').forEach(touchBind); $('tJoyZ').style.display = ctx === 'cut' ? 'none' : ''; $('tLook').style.display = ctx === 'cut' ? 'none' : ''; }
  // joystick → WASD (+ correr a tope)
  const J = TOUCH.joy, dz = .28;
  const set = (code, on) => { if (!!keys[code] !== on) { keys[code] = on; if (on) TOUCH.held['j:' + code] = 1; else delete TOUCH.held['j:' + code]; } };
  if (ctx !== 'cut') { set('KeyW', !!J && J.dy < -dz); set('KeyS', !!J && J.dy > dz); set('KeyA', !!J && J.dx < -dz); set('KeyD', !!J && J.dx > dz); if (ctx === 'foot') set('ShiftLeft', !!J && Math.hypot(J.dx, J.dy) > .94 && J.dy < 0); }
}
function touchRelease() { for (const k in TOUCH.held) { const code = k.slice(2); keys[code] = false; if (k.startsWith('k:')) touchKey(code, false); } TOUCH.held = {}; player.firing = false; TOUCH.joy = null; TOUCH.look = null; }
setInterval(() => { try { if (typeof G !== 'undefined' && typeof player !== 'undefined') touchUpdate(); } catch (e) { } }, 50);
