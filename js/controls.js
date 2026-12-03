// =====================================================================
//  controls.js — controles de PC más cómodos
//  · Flechas = WASD (andar, conducir y volar con las flechas)
//  · El móvil ya NO se abre con la flecha arriba (solo con P o la tecla que elijas)
//  · E sirve para todo: si no hay nada con lo que interactuar, te subes al coche
//  · Intro también entra/sale del vehículo
//  · Q cambia rápido al arma anterior
//  · H muestra/oculta la chuleta de controles en pantalla
//  · Teclas configurables (Ajustes → Controles → Cambiar teclas)
// =====================================================================
const KEY_ACTIONS = [
  ['KeyW', 'Avanzar / acelerar'], ['KeyS', 'Retroceder / frenar'], ['KeyA', 'Izquierda'], ['KeyD', 'Derecha'],
  ['ShiftLeft', 'Correr / nitro'], ['Space', 'Saltar / freno de mano'], ['KeyF', 'Subir / bajar del vehículo'], ['KeyE', 'Interactuar'],
  ['KeyR', 'Recargar'], ['KeyC', 'Agacharse / intermitente dcho.'], ['Tab', 'Rueda de armas'], ['KeyG', 'Granada / tren de aterrizaje'],
  ['KeyP', 'Móvil'], ['KeyM', 'Mapa'], ['KeyI', 'Motor'], ['KeyL', 'Luces'], ['KeyN', 'Sirena'], ['KeyV', 'Cámara del vehículo'], ['KeyQ', 'Arma anterior'], ['KeyH', 'Ayuda (a pie) / claxon'],
];
const KEYNAME = c => ({ Space: 'Espacio', ShiftLeft: 'Shift', ShiftRight: 'Shift dcho.', ControlLeft: 'Ctrl', AltLeft: 'Alt', Tab: 'Tab', Enter: 'Intro', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Backquote: 'º', Minus: "'", Equal: '¡' }[c] || c.replace(/^Key|^Digit|^Numpad/, ''));
const ARROWS = { ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' };
function keyMap() { return CFG.keymap || {}; } // { físico: canónico }
function physFor(canon) { const m = keyMap(); for (const p in m) if (m[p] === canon) return p; return canon; }
let _ctlFwd = false;
function ctlForward(type, code, src) { _ctlFwd = true; try { const e = new KeyboardEvent(type, { code, key: src.key, bubbles: true, cancelable: true, repeat: src.repeat }); (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body).dispatchEvent(e); } finally { _ctlFwd = false; } }
function ctlTranslate(e) {
  const c = e.code, m = keyMap(), typing = /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
  if (typing || CTL.binding) return null;
  if (m[c]) return m[c];
  if (Object.values(m).includes(c)) return 'Unidentified'; // la tecla original quedó reasignada a otra acción
  if (ARROWS[c] && G.state === 'play' && !UI.modal && !(typeof PHONE !== 'undefined' && PHONE.open)) return ARROWS[c];
  if (c === 'Enter' && G.state === 'play' && !G.cut && !(typeof DLG !== 'undefined' && DLG.cur) && !UI.modal && !(typeof PHONE !== 'undefined' && PHONE.open)) return 'KeyF';
  if (c === 'KeyE' && e.type === 'keydown' && G.state === 'play' && !player.veh && !G.inside && !UI.modal && !player.dead && typeof nearInteract === 'function' && !nearInteract() && typeof nearVehicle === 'function' && nearVehicle()) return 'KeyF';
  return null;
}
const CTL = { binding: null, help: false, lastW: null, curW: null };
for (const type of ['keydown', 'keyup']) addEventListener(type, e => {
  if (_ctlFwd) return; const t = ctlTranslate(e); if (!t || t === e.code) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (t !== 'Unidentified') ctlForward(type, t, e);
}, true);
// al soltar una flecha soltamos también su tecla equivalente (evita que el coche se quede acelerando)
addEventListener('keyup', e => { if (!_ctlFwd && ARROWS[e.code] && typeof keys !== 'undefined') keys[ARROWS[e.code]] = false; }, true);
// Q: arma anterior · H: ayuda en pantalla
addEventListener('keydown', e => { if (G.state !== 'play' || UI.modal || e.repeat) return;
  if (e.code === 'KeyQ' && !player.veh && CTL.lastW && player.owned[CTL.lastW] && CTL.lastW !== player.wid) selectWeapon(CTL.lastW);
  if (e.code === 'KeyH' && !player.veh) ctlHelp(!CTL.help); });
function ctlTrackWeapon() { if (player.wid !== CTL.curW) { CTL.lastW = CTL.curW; CTL.curW = player.wid; } }
function ctlHelp(on) { CTL.help = on; let el = document.getElementById('ctlHelp'); if (!el) { el = document.createElement('div'); el.id = 'ctlHelp'; document.body.appendChild(el); } el.style.display = on ? 'block' : 'none'; if (on) ctlHelpRender(); }
function ctlHelpRender() { const el = document.getElementById('ctlHelp'); if (!el || !CTL.help) return; const v = player.veh, k = c => `<kbd>${KEYNAME(physFor(c))}</kbd>`;
  const rows = !v ? [[k('KeyW') + k('KeyA') + k('KeyS') + k('KeyD') + ' / flechas', 'Moverse'], [k('ShiftLeft'), 'Correr'], [k('Space'), 'Saltar'], ['Clic dcho. + izq.', 'Apuntar y disparar'], [k('KeyE'), 'Interactuar / subir al coche'], [k('KeyF') + ' / Intro', 'Subir al vehículo'], [k('KeyR'), 'Recargar'], [k('KeyQ'), 'Arma anterior'], [k('Tab'), 'Rueda de armas'], [k('KeyP'), 'Móvil'], [k('KeyM'), 'Mapa']]
    : v.d.cls === 'plane' ? [[k('KeyW') + k('KeyS'), 'Potencia'], ['Ratón / ' + k('KeyA') + k('KeyD'), 'Alabear y cabeceo'], [k('KeyG'), 'Tren'], ['K', 'Flaps'], ['T', 'Asistente'], [k('KeyF'), 'Salir']]
    : v.d.cls === 'heli' ? [[k('Space') + ' / ' + k('ShiftLeft'), 'Subir / bajar'], [k('KeyW') + k('KeyS'), 'Avanzar'], [k('KeyA') + k('KeyD'), 'Girar'], [k('KeyF'), 'Salir']]
    : [[k('KeyW') + ' / ↑', 'Acelerar'], [k('KeyS') + ' / ↓', 'Frenar / marcha atrás'], [k('KeyA') + k('KeyD') + ' / ←→', 'Girar'], [k('Space'), 'Freno de mano'], [k('ShiftLeft'), 'Nitro'], [k('KeyL'), 'Luces'], ['Z / C', 'Intermitentes'], [k('KeyN'), 'Sirena'], [k('KeyV'), 'Cámara'], [k('KeyF') + ' / Intro', 'Bajar']];
  el.innerHTML = `<b>CONTROLES</b> <small>(H para ocultar)</small>` + rows.map(r => `<div><span>${r[0]}</span>${r[1]}</div>`).join(''); }
// ---------------- pantalla de reasignar teclas ----------------
function keysView() {
  const m = keyMap(), render = () => { const c = card(`<h2>CAMBIAR TECLAS</h2><p class="lbl">Pulsa una acción y luego la tecla nueva. Las flechas siempre sirven para moverte y conducir.</p><div class="keysEd">${KEY_ACTIONS.map(([canon, n]) => `<div class="set" data-c="${canon}"><span>${n}</span><button class="btn ${CTL.binding === canon ? 'sel' : ''}">${CTL.binding === canon ? 'Pulsa una tecla…' : KEYNAME(physFor(canon))}</button></div>`).join('')}</div><div class="tabs"><button class="btn" id="kReset">Restablecer</button><button class="btn pri" id="kBack">Volver</button></div>`);
    c.querySelectorAll('[data-c]').forEach(r => r.querySelector('button').onclick = () => { CTL.binding = r.dataset.c; render(); });
    $('kReset').onclick = () => { CFG.keymap = {}; saveCfg(); render(); }; $('kBack').onclick = () => { CTL.binding = null; settingsView(); }; };
  render();
  const onK = e => { if (!CTL.binding) return; if (!document.querySelector('.keysEd')) { CTL.binding = null; removeEventListener('keydown', onK, true); return; } e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape') { CTL.binding = null; render(); return; }
    const canon = CTL.binding, nm = Object.assign({}, keyMap()); for (const p in nm) if (nm[p] === canon || p === e.code) delete nm[p]; if (e.code !== canon) nm[e.code] = canon; CFG.keymap = nm; saveCfg(); CTL.binding = null; render(); };
  addEventListener('keydown', onK, true);
}
// botón en Ajustes → Controles
const _settingsViewC = settingsView;
settingsView = function () { _settingsViewC(); const c = $('mRight'); if (!c) return; const tabs = c.querySelectorAll('[data-t]');
  const add = () => { const sel = c.querySelector('[data-t].sel'); if (!sel || sel.textContent !== 'Controles' || c.querySelector('#kEdit')) return; const b = document.createElement('div'); b.className = 'set'; b.innerHTML = '<span>Teclas del teclado</span><button class="btn pri" id="kEdit">Cambiar teclas</button>'; const last = c.querySelectorAll('.set'); (last[last.length - 1] || c).after(b); $('kEdit').onclick = keysView; };
  add(); if (!CTL.obs) { CTL.obs = new MutationObserver(add); CTL.obs.observe(c, { childList: true, subtree: true }); } };
(function () { const st = document.createElement('style'); st.textContent = '#ctlHelp{display:none;position:fixed;left:14px;top:50%;transform:translateY(-50%);z-index:30;background:rgba(10,12,16,.72);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:10px 14px;font:600 14px Rajdhani,sans-serif;color:#eee;pointer-events:none;min-width:230px}#ctlHelp div{display:flex;justify-content:space-between;gap:14px;margin-top:4px}#ctlHelp kbd{background:#222;border:1px solid #555;border-radius:4px;padding:0 5px;margin-right:2px;font:700 12px monospace}.keysEd{max-height:52vh;overflow:auto}'; document.head.appendChild(st); })();
function controlsUpdate() { ctlTrackWeapon(); if (CTL.help) { CTL.hT = (CTL.hT || 0) + 1; if (CTL.hT % 30 === 0) ctlHelpRender(); } }
const _controlsViewC = controlsView;
controlsView = function () { _controlsViewC(); const k = document.querySelector('#mRight .keys'); if (k) k.insertAdjacentHTML('afterbegin', '<h4>Atajos nuevos</h4><kbd>Flechas</kbd>Moverse, conducir y volar (igual que WASD)<br><kbd>E</kbd>Interactuar… o subirte al coche si no hay nada más cerca<br><kbd>Intro</kbd>Subir / bajar del vehículo<br><kbd>Q</kbd>Arma anterior<br><kbd>H</kbd>Chuleta de controles en pantalla<br><kbd>P</kbd>Móvil (ya no se abre con la flecha ↑)<br>Puedes cambiar cualquier tecla en <b>Ajustes → Controles → Cambiar teclas</b><br>'); };
