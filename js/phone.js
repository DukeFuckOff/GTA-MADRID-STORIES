// =====================================================================
//  phone.js — EL MÓVIL (tecla P) y el TRANSPORTE:
//  · Metro: en cualquier boca de Metro (E) eliges estación → 1,50 €
//  · Autobús EMT: en una marquesina (E) eliges otra parada en el mapa → 1,50 €
//  · Taxi y Uber (desde el móvil): eliges destino en el mapa, el coche viene
//    a recogerte, te subes (F) y pagas según la distancia (más caro, pero
//    te deja donde quieras). Uber llega antes y cobra algo más.
//  · El móvil enseña hora, tiempo, misión actual, dinero y atajos.
// =====================================================================
const PHONE = { open: false, app: 'home', ride: null };
const FARE = { metro: 1.5, bus: 1.5 };
const PHONE_EXTRA = [], PHONE_VIEWS = {}, PHONE_ACTIONS = [], PHONE_OPEN = {}; // apps añadidas desde otros archivos
function phoneEl() {
  let el = $('phone'); if (el) return el;
  el = document.createElement('div'); el.id = 'phone'; el.className = 'hidden'; document.body.appendChild(el);
  return el;
}
function phoneToggle(on) {
  if (on == null) on = !PHONE.open;
  if (on && (G.state !== 'play' || G.cut || player.dead)) return;
  PHONE.open = on; PHONE.app = 'home'; const el = phoneEl();
  el.classList.toggle('hidden', !on);
  if (on) { UI.modal = 'phone'; if (document.exitPointerLock) document.exitPointerLock(); AU.tone(1500, .05, .04, 'sine'); phoneRender(); }
  else { if (UI.modal === 'phone') UI.modal = null; lockPointer(); }
}
function phoneRender() {
  const el = phoneEl(); if (!PHONE.open) return;
  const hh = String(G.hour | 0).padStart(2, '0') + ':' + String((G.hour % 1) * 60 | 0).padStart(2, '0'), W = WX_TYPES[WX.cur] || { ic: '☀️', n: '' };
  const M = MISSION.active, obj = $('objective').textContent || '—';
  const bar = `<div class="ph-bar"><span>${hh}</span><span>📶 5G · 🔋 ${78 + ((G.T / 60) | 0) % 20}%</span></div>`;
  let body = '';
  if (PHONE.app === 'home') {
    const apps = [['mision', '📋', 'Misión'], ['taxi', '🚕', 'Taxi'], ['uber', '🚘', 'Uber'], ['trabajos', '💼', 'Trabajos'], ['chirp', '🐦', 'Chirp'], ['bolsa', '📈', 'Bolsa'], ['props', '🏠', 'Propiedades'], ['skills', '💪', 'Habilidades'], ['abogado', '⚖️', 'Abogado'], ['foto', '📷', 'Cámara'], ['tiempo', W.ic, 'Tiempo'], ['banco', '🏦', 'Banco'], ['metro', '🚇', 'Metro'], ['mapa', '🗺️', 'Mapa'], ['carreras', '🏁', 'Carreras'], ...PHONE_EXTRA, ['ajustes', '⚙️', 'Ajustes']];
    { const i = apps.findIndex(a => a[0] === 'online'); if (i > 0) apps.unshift(...apps.splice(i, 1)); } // el online, lo primero
    body = `<div class="ph-clock">${hh}</div><div class="ph-date">${W.ic} ${W.n} · Madrid</div><div class="ph-grid">${apps.map(([k, ic, n]) => `<div class="ph-app" data-a="${k}"><i>${ic}</i><span>${n}</span></div>`).join('')}</div>
      <div class="ph-note">${M ? '📋 ' + M.title : G.mode === 'story' ? '📋 Sin misión activa' : '🎮 Modo libre'}</div>`;
  } else if (PHONE.app === 'mision') {
    body = `<h3>📋 Misión</h3>${M ? `<p class="ph-big">${M.title}</p><p>${obj}</p>` : `<p>No tienes ninguna misión activa.</p>${G.mode === 'story' ? '<p>Busca el icono amarillo en el mapa para la siguiente.</p>' : ''}`}<p class="ph-dim">Completadas: ${STORY.done.length}/${MISSIONS.length}</p>`;
  } else if (PHONE.app === 'tiempo') {
    const order = Object.keys(WX_TYPES); body = `<h3>${W.ic} El tiempo</h3><p class="ph-big">${W.n}</p><p>${Math.round(14 + SKY.day * 12 - WX.rain * 6)} °C · Humedad ${Math.round(35 + WX.rain * 55)}%</p><p class="ph-dim">Próximas horas:</p>${[1, 2, 3].map(k => { const t = WX_TYPES[order[(order.indexOf(WX.cur) + k) % order.length]]; return `<p>${String((G.hour + k * 2) % 24 | 0).padStart(2, '0')}:00 · ${t.ic} ${t.n}</p>`; }).join('')}`;
  } else if (PHONE.app === 'banco') {
    body = `<h3>🏦 Banco Castizo</h3><p>Efectivo: <b>${player.cash.toLocaleString('es-ES')} €</b></p><p>Cuenta: <b>${player.bank.toLocaleString('es-ES')} €</b></p><p class="ph-dim">Ingresa o saca dinero en cualquier cajero (€ en el mapa).</p>`;
  } else if (PHONE.app === 'metro') {
    body = `<h3>🚇 Metro de Madrid</h3><p>Billete sencillo: <b>${FARE.metro.toFixed(2)} €</b></p><p class="ph-dim">Entra en cualquier boca de Metro (rombo rojo, «M» en el mapa) con E y elige la estación.</p><p>${METRO_EXITS.length} estaciones disponibles</p>`;
  } else if (PHONE_VIEWS[PHONE.app]) { body = PHONE_VIEWS[PHONE.app]();
  } else if (PHONE.app === 'trabajos') {
    const J = LIFE.job, JN = { rider: '🛵 Rider', taxi: '🚕 Taxista', samur: '🚑 SAMUR', fire: '🚒 Bombero', vigil: '🚓 Vigilante' }; body = `<h3>💼 Trabajos</h3>${J ? `<p class="ph-big">${JN[J.kind]}${J.lvl ? ' · nivel ' + J.lvl : ''}</p><p>${$('objective').textContent}</p><p>Servicios: ${J.n} · Ganado: <b>${J.earned.toFixed(2)} €</b></p><button class="btn dng" data-x="jobend">Terminar turno</button>` : `<p>Gana dinero honrado (más o menos).</p><button class="btn pri" data-x="rider">🛵 Rider · «Comida Ya»</button><button class="btn pri" data-x="taxi">🚕 Taxista (necesitas un taxi)</button><button class="btn pri" data-x="samur">🚑 SAMUR (necesitas una ambulancia)</button><button class="btn pri" data-x="fire">🚒 Bombero (camión de bomberos)</button><button class="btn pri" data-x="vigil">🚓 Vigilante (coche de policía)</button>`}`;
  } else if (PHONE.app === 'chirp') {
    body = `<h3>🐦 Chirp</h3>${LIFE.feed.slice(0, 12).map(f => `<p style="border-bottom:1px solid rgba(255,255,255,.08);padding-bottom:6px"><b style="color:#7cc8ff">${f.who}</b><br>${f.txt}</p>`).join('') || '<p class="ph-dim">Nada nuevo… todavía.</p>'}`;
  } else if (PHONE.app === 'bolsa') {
    body = `<h3>📈 Bolsa de Madrid</h3>${LIFE.stocks.map((s, i) => { const ch = s.h.length > 1 ? (s.p / s.h[Math.max(0, s.h.length - 6)] - 1) * 100 : 0, own = player.shares[s.s] || 0; return `<p><b>${s.s}</b> ${s.n}<br><span style="color:${ch >= 0 ? '#6fd35f' : '#ff6060'}">${s.p.toFixed(2)} € ${ch >= 0 ? '▲' : '▼'} ${ch.toFixed(1)}%</span> · tienes ${own}<br><button class="btn" data-b="${i}" style="width:48%">Comprar 10</button> <button class="btn" data-s="${i}" style="width:48%">Vender 10</button></p>`; }).join('')}<p class="ph-dim">Lo que haces en la calle mueve el mercado…</p>`;
  } else if (PHONE.app === 'props') {
    body = `<h3>🏠 Propiedades</h3>${PROPS.map(P => `<p>${P.ic} <b>${P.n}</b><br>${player.props[P.id] ? '<span style="color:#6fd35f">TUYA</span>' : P.price.toLocaleString('es-ES') + ' €'} · ${P.inc ? P.inc + ' €/día' : P.perk}</p>`).join('')}<p class="ph-dim">Ve a su icono en el mapa y pulsa E para comprar.</p>`;
  } else if (PHONE.app === 'skills') {
    const S = player.skills || {}, bar = (n, k) => `<p>${n}<br><span style="display:block;height:8px;border-radius:4px;background:rgba(255,255,255,.12)"><i style="display:block;height:100%;width:${Math.round(S[k] || 0)}%;border-radius:4px;background:linear-gradient(90deg,#ffd23a,#6fd35f)"></i></span></p>`;
    body = `<h3>💪 Habilidades</h3>${bar('🚗 Conducción', 'drive')}${bar('🎯 Puntería', 'shoot')}${bar('🏃 Aguante', 'stamina')}${bar('✈️ Pilotaje', 'fly')}<p class="ph-dim">Suben con el uso: más agarre, menos dispersión, más resistencia.</p>`;
  } else if (PHONE.app === 'abogado') {
    body = `<h3>⚖️ Abogado</h3><p>«Yo te quito una estrella, pero cobro por adelantado.»</p><p>Precio: <b>${(1500 * Math.max(1, G.wanted)).toLocaleString('es-ES')} €</b> por estrella (máx. 4★)</p><button class="btn pri" data-x="law">Llamar al abogado</button>`;
  } else if (PHONE.app === 'taxi' || PHONE.app === 'uber') {
    const u = PHONE.app === 'uber';
    body = PHONE.ride ? `<h3>${u ? '🚘 Uber' : '🚕 Taxi'}</h3><p>${PHONE.ride.st === 'coming' ? 'Tu coche está en camino…' : PHONE.ride.st === 'here' ? '¡Tu coche ha llegado! Súbete con F.' : 'En trayecto'}</p><p>Destino: <b>${PHONE.ride.name}</b></p><p>Precio: <b>${PHONE.ride.fare.toFixed(2)} €</b></p><button class="btn dng" data-x="cancel">Cancelar</button>`
      : `<h3>${u ? '🚘 Uber' : '🚕 Taxi'}</h3><p>${u ? 'Coche negro, llega en 1 min. Tarifa: 3 € + 1,60 €/km.' : 'Taxi de Madrid. Llega en 2 min. Tarifa: 2,50 € + 1,25 €/km.'}</p><p class="ph-dim">Elige el destino en el mapa.</p><button class="btn pri" data-x="pick">Elegir destino</button>`;
  }
  el.innerHTML = `<div class="ph-frame"><div class="ph-notch"></div>${bar}<div class="ph-body">${body}</div><div class="ph-home" data-x="home"></div></div>`;
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => phoneApp(b.dataset.a));
  el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const x = b.dataset.x; if (x === 'home') { if (PHONE.app === 'home') phoneToggle(false); else { PHONE.app = 'home'; phoneRender(); } } if (x === 'pick') pickRide(PHONE.app); if (x === 'cancel') { cancelRide(); phoneRender(); } if (x === 'rider' || x === 'taxi') { phoneToggle(false); startJob(x); } if (x === 'jobend') { endJob(); phoneRender(); } if (x === 'law') { lawyer(); phoneRender(); } });
  for (const f of PHONE_ACTIONS) f(el);
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const s = LIFE.stocks[+b.dataset.b], c = s.p * 10; if (player.cash < c) { UI.toast('No tienes efectivo'); return; } addMoney(-c); player.shares[s.s] = (player.shares[s.s] || 0) + 10; phoneRender(); });
  el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const s = LIFE.stocks[+b.dataset.s]; if ((player.shares[s.s] || 0) < 10) return; player.shares[s.s] -= 10; addMoney(s.p * 10); AU.cash(); phoneRender(); });
}
function phoneApp(a) {
  AU.click();
  if (a === 'mapa') { phoneToggle(false); UI.map(true); return; }
  if (a === 'carreras') { phoneToggle(false); UI.pause(true); racesView(); return; }
  if (a === 'ajustes') { phoneToggle(false); UI.pause(true); return; }
  if (a === 'foto') { photoMode(true); return; }
  if (PHONE_OPEN[a]) { PHONE_OPEN[a](); return; }
  PHONE.app = a; phoneRender();
}
// ---------------------------------------------------------------------
//  elegir destino en el mapa
// ---------------------------------------------------------------------
function mapPick(mode, hint, cb) {
  UI.map(true); bigMap.pick = { mode, cb: (x, z) => { UI.map(false); G.state = 'play'; cb(x, z); } };
  document.querySelector('#bigmap .hint').textContent = hint; bigMap.draw();
}
function placeName(x, z) { const ne = nearestEdge(x, z); return (ne && ne.d < 60 && ne.e.name) || zoneName(x, z) || 'Madrid'; }
function roadPoint(x, z) { const ne = nearestEdge(x, z, e => e.type !== 'ring' && e.type !== 'hw'); if (!ne) return { x, z, h: 0 }; const o = ne.e.w / 2 - 1.6, rx = -ne.e.uz, rz = ne.e.ux; return { x: ne.x + rx * o, z: ne.z + rz * o, h: Math.atan2(ne.e.ux, ne.e.uz), e: ne.e }; }
function walkPoint(x, z) { for (let r = 0; r < 40; r += 1.5) for (let a = 0; a < TAU; a += .6) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, m = mGet(px, pz); if ((m === M_WALK || m === M_PLAZA || m === M_PARK || m === M_PATH) && bAt(px, pz, .5) < 0) return [px, pz]; } return [x, z]; }
// ---------------------------------------------------------------------
//  viajes (fundido + paso del tiempo + cobro)
// ---------------------------------------------------------------------
function travel(x, z, mins, label, after) { UI.fade(.5, () => travelNow(x, z, mins, label, after)); }
function travelNow(x, z, mins, label, after) {
  {
    if (player.veh) exitVehicle(true);
    player.x = x; player.z = z; player.y = 0; player.vx = player.vz = 0;
    G.hour = (G.hour + mins / 60) % 24;
    popT = 0; for (let i = PEDS.length - 1; i >= 0; i--) { const n = PEDS[i]; if (!n.keep && !n.story && hyp(n.x - x, n.z - z) > 300) removeNPC(n); }
    UI.toast(label); after && after(); chunkT = 0;
  }
}
function canTravel() { if (G.wanted) { notify('¡No puedes viajar con la policía detrás!'); return false; } if (MISSION.active && MISSION.active.noTravel) { notify('Ahora no puedes.'); return false; } return true; }
function transitMenu(kind, door) {
  if (!canTravel()) return;
  if (kind === 'metro') {
    const list = METRO_EXITS.filter(m => m.n !== door.st).sort((a, b) => a.n.localeCompare(b.n, 'es'));
    const p = UI.openPanel('metro', `<header><h3>🚇 METRO · ${door.st}</h3><span>${FARE.metro.toFixed(2)} €</span></header><div class="list">${list.map((m, i) => { const km = hyp(m.x - door.x, m.z - door.z) / 1000; return `<div class="row" data-i="${i}"><span class="ic">🚇</span><span class="nm">${m.n}<small>${km.toFixed(1)} km · ~${Math.round(3 + km * 2.2)} min</small></span><span class="pr">${FARE.metro.toFixed(2)} €</span></div>`; }).join('')}</div><footer><span>Clic en la estación · Esc cerrar</span></footer>`);
    p.querySelectorAll('[data-i]').forEach(r => r.onclick = () => { const m = list[+r.dataset.i]; if (player.cash < FARE.metro) { UI.toast('No tienes dinero para el billete'); return; } addMoney(-FARE.metro); UI.close(); G.state = 'play'; AU.tone(660, .2, .06, 'sine'); AU.tone(880, .3, .06, 'sine', .25);
      const km = hyp(m.x - door.x, m.z - door.z) / 1000, arrive = () => { player.h = player.yaw = m.rot + PI; UI.zone(m.n); };
      if (CFG.metroRide === 0) travel(m.x, m.z, 3 + km * 2.2, '🚇 Estación de ' + m.n, arrive);
      else metroRide(door.st, m, km, () => travelNow(m.x, m.z, 3 + km * 2.2, '🚇 Estación de ' + m.n, arrive)); });
  } else {
    mapPick('bus', '🚌 Haz clic en la parada de autobús (B roja) a la que quieres ir · ' + FARE.bus.toFixed(2) + ' € · Esc cancelar', (x, z) => {
      let best = null, bd = 400; for (const s of BUS_STOPS) { const d = hyp(s.x - x, s.z - z); if (d < bd && s !== door.stop) { bd = d; best = s; } }
      if (!best) { UI.toast('No hay ninguna parada ahí. Elige una B roja.'); return; }
      if (player.cash < FARE.bus) { UI.toast('No tienes dinero para el billete'); return; } addMoney(-FARE.bus);
      const km = hyp(best.x - door.x, best.z - door.z) * 1.3 / 1000; travel(best.x, best.z, 4 + km * 3.5, '🚌 Parada ' + best.n, () => { player.h = player.yaw = best.rot; });
    });
  }
}
// ---------------------------------------------------------------------
//  taxi / Uber: viene a buscarte y te lleva
// ---------------------------------------------------------------------
function pickRide(kind) {
  if (!canTravel()) return; if (G.inside) { notify('Sal a la calle para pedir un coche.'); return; }
  phoneToggle(false);
  mapPick(kind, (kind === 'uber' ? '🚘 Uber' : '🚕 Taxi') + ': haz clic en tu destino · Esc cancelar', (x, z) => {
    const km = hyp(x - player.x, z - player.z) * 1.35 / 1000, fare = kind === 'uber' ? 3 + km * 1.6 : 2.5 + km * 1.25;
    if (player.cash < fare) { notify('No tienes dinero suficiente (' + fare.toFixed(2) + ' €).'); return; }
    const sp = roadPoint(player.x, player.z), back = fw(sp.h);
    const v = spawnVehicle(kind === 'uber' ? 'luxury' : 'taxi', sp.x - back[0] * 60, sp.z - back[1] * 60, sp.h, { eng: 1, col: kind === 'uber' ? 0x111111 : undefined });
    v.keep = 1; v.raceAI = 1; const dr = spawnNPC(randomLook(ri(2)), v.x, v.z, v.h, 'civ', { name: kind === 'uber' ? 'Conductor de Uber' : 'Taxista' }); seatNPC(dr, v); dr.keep = 1;
    PHONE.ride = { kind, v, dr, x, z, fare, km, name: placeName(x, z), st: 'coming', stop: sp, t: 0, from: [v.x, v.z] };
    notify((kind === 'uber' ? '🚘 Uber' : '🚕 Taxi') + ' en camino a ' + placeName(player.x, player.z) + ' · ' + fare.toFixed(2) + ' €');
    UI.waypoint = null;
  });
}
function cancelRide() { const R = PHONE.ride; if (!R) return; PHONE.ride = null; if (R.v && !R.v.dead) { R.v.raceAI = 0; R.v.keep = 0; R.v.parked = true; } if (R.dr) R.dr.keep = 0; notify('Viaje cancelado.'); }
function rideUpdate(dt) {
  const R = PHONE.ride; if (!R) return;
  if (R.v.dead || G.wanted >= 2) { cancelRide(); return; }
  if (R.st === 'coming') {
    R.t += dt; const L = hyp(R.stop.x - R.from[0], R.stop.z - R.from[1]), k = Math.min(1, R.t * (R.kind === 'uber' ? 12 : 9) / L), e = 1 - (1 - k) * (1 - k);
    R.v.x = lerp(R.from[0], R.stop.x, e); R.v.z = lerp(R.from[1], R.stop.z, e); R.v.spd = (1 - k) * 12; R.v.vx = R.v.vz = 0; R.v.h = R.stop.h; R.v.lights = SKY.night > .4 ? 1 : 0;
    if (k >= 1) { R.st = 'here'; R.v.spd = 0; R.v.hazard = 1;
      if (AU.ctx && AU.horn) { AU.horn.gain.setTargetAtTime(.07, AU.ctx.currentTime, .02); setTimeout(() => AU.horn.gain.setTargetAtTime(0, AU.ctx.currentTime, .02), 350); }
      say3D(R.dr, R.kind === 'uber' ? '¿Francisco? Súbase, por favor.' : '¡Taxi! ¿Adónde vamos, jefe?'); notify('Tu ' + (R.kind === 'uber' ? 'Uber' : 'taxi') + ' ha llegado. Acércate y pulsa F.'); UI.waypoint = { x: R.v.x, z: R.v.z }; }
  } else if (R.st === 'here') { R.v.vx = R.v.vz = 0; }
}
function boardRide() {
  const R = PHONE.ride; if (!R || R.st !== 'here') return; R.st = 'ride';
  const T = roadPoint(R.x, R.z), mins = 3 + R.km * 2.4;
  UI.fade(.6, () => {
    addMoney(-R.fare); G.hour = (G.hour + mins / 60) % 24; R.v.x = T.x; R.v.z = T.z; R.v.h = T.h; R.v.hazard = 1;
    const [wx, wz] = walkPoint(T.x - Math.cos(T.h) * 2.5, T.z + Math.sin(T.h) * 2.5); player.x = wx; player.z = wz; player.y = 0; player.vx = player.vz = 0;
    UI.waypoint = null; UI.toast((R.kind === 'uber' ? '🚘 ' : '🚕 ') + R.name + ' · ' + R.fare.toFixed(2) + ' €'); say3D(R.dr, pick(['Que tenga buen día.', 'Aquí le dejo, jefe.', '¡Cinco estrellas, eh!', 'Cuidado al bajar.'])); popT = 0;
    setTimeout(() => { if (PHONE.ride === R) PHONE.ride = null; R.v.raceAI = 0; R.v.keep = 0; R.dr.keep = 0; R.v.parked = true; }, 4000);
  });
}
// tecla P abre el móvil
addEventListener('keydown', e => { if (G.state !== 'play' && !PHONE.open) return; if (e.code === 'KeyP') { if (UI.modal && UI.modal !== 'phone') return; e.preventDefault(); phoneToggle(); } else if (e.code === 'Escape' && PHONE.open) { phoneToggle(false); e.stopImmediatePropagation(); } }, true);
setInterval(() => { if (PHONE.open) phoneRender(); }, 2000);

// subirse como pasajero en vez de robar el coche
const _tryEnterBase = tryEnterVehicle;
tryEnterVehicle = function () { const R = PHONE.ride; if (R && R.st === 'here' && !player.veh && hyp(player.x - R.v.x, player.z - R.v.z) < 5) { boardRide(); return; } return _tryEnterBase.apply(this, arguments); };
