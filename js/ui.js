// =====================================================================
//  ui.js — HUD (minimapa giratorio con GPS, dinero, estrellas, armas,
//  velocímetro), notificaciones, subtítulos, rueda de armas, tiendas,
//  peluquería/ropa, cajeros, menú principal, pausa, ajustes, mapa
// =====================================================================
const UI = {
  modal: null, wheelOn: false, wheelSel: -1, wsum: [0, 0], lastZone: '', zoneT: 0, notes: [], bubbles: [], waypoint: null, gps: null, gpsT: 0, fpsA: 0, fpsN: 0, fpsT: 0,
  capture(e) {
    if (this.modal) { if (e.code === 'Escape' || (e.code === 'KeyE' && this.modal !== 'pause' && this.modal !== 'map' && G.state === 'play') || (e.code === 'KeyM' && this.modal === 'map')) { e.preventDefault(); this.close(); } else if (this.modalKey) this.modalKey(e); return true; }
    if (G.state === 'pause' && e.code === 'Escape') { this.pause(false); return true; }
    return false;
  },
  blocking() { return !!this.modal || this.wheelOn; },
  close() {
    const m = this.modal; this.modal = null; this.modalKey = null;
    $('panel').classList.add('hidden'); $('bigmap').style.display = 'none';
    if (m === 'style' && player.stylePrev) { player.look = player.stylePrev; player.stylePrev = null; rebuildPlayerLook(); }
    if (m === 'pause' || m === 'map') { G.state = 'play'; $('menu').classList.add('hidden'); }
    lockPointer();
  },
  openPanel(kind, html) { this.modal = kind; const p = $('panel'); p.innerHTML = html; p.classList.remove('hidden'); if (document.exitPointerLock) document.exitPointerLock(); return p; },
  // ---------------- HUD básico ----------------
  money(n) { const el = $('moneyDelta'); if (!n) return; el.textContent = (n > 0 ? '+' : '−') + Math.abs(Math.round(n)).toLocaleString('es-ES') + ' €'; el.style.color = n > 0 ? '#6fd35f' : '#e3233a'; el.style.opacity = 1; clearTimeout(this._md); this._md = setTimeout(() => el.style.opacity = 0, 2200); },
  exp(n) { this.toast('+' + n + ' EXP'); },
  weapon() { const w = WBYID[player.wid]; $('wIcon').innerHTML = wIconHTML(w.id, 40); $('wName').textContent = w.n; },
  zone(n) { this.lastZone = n; $('zone').textContent = n; this.zoneT = 5; },
  banner(t, s = '', c = '#ffd23a', dur = 3) { const b = $('banner'); b.querySelector('h1').textContent = t; b.querySelector('h1').style.color = c; b.querySelector('h2').textContent = s; b.style.opacity = 1; clearTimeout(this._bn); this._bn = setTimeout(() => b.style.opacity = 0, dur * 1000); },
  toast(t) { const e = $('toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(this._ts); this._ts = setTimeout(() => e.style.opacity = 0, 2500); },
  hurt() { const v = $('vign'); v.style.opacity = .9; clearTimeout(this._hv); this._hv = setTimeout(() => v.style.opacity = player.hp < 25 ? .5 : 0, 220); },
  hit() { const h = $('hitm'); h.style.opacity = 1; clearTimeout(this._hm); this._hm = setTimeout(() => h.style.opacity = 0, 120); },
  objective(t) { $('objective').innerHTML = t ? t.replace(/(Joaquín el Vándalo|Jeff el Americano|Guillermo Suárez|Paco|Primark|Castellana|Mercadona|Gran Vía|Plaza de España|Lavapiés|Malasaña|Torre Picasso|Barajas|garaje|camión|bicicleta|comprador)/g, '<b>$1</b>') : ''; },
  subtitle(name, txt, col) { const s = $('subs'); if (!name || !CFG.subs) { s.style.display = 'none'; return; } s.style.display = 'block'; s.querySelector('b').textContent = name + ':'; s.querySelector('b').style.color = col || '#fff'; s.querySelector('span').textContent = txt; },
  letterbox(on) { $('lb').classList.toggle('on', on); $('hud').style.opacity = on ? .0 : 1; },
  fade(dur, cb, hold = 0) { const f = $('fade'); f.style.transition = 'opacity ' + dur + 's'; f.style.opacity = 1; setTimeout(() => { try { cb && cb(); } catch (e) { console.error(e); } setTimeout(() => { f.style.opacity = 0; }, hold * 1000 + 50); }, dur * 1000); },
  vehicleName(v) { $('speedo').classList.toggle('hidden', !v); if (v) { $('vName').textContent = v.d.n.toUpperCase(); } },
  toggleLog() { const t = MISSION.objective || (currentGiver() ? 'Siguiente misión: ' + currentGiver().title + ' (marcador amarillo en el mapa)' : 'Juego libre'); notify('📋 ' + t + '<br><small>Dinero: ' + player.cash + ' € · Banco: ' + player.bank + ' € · Nivel ' + player.level + ' · Muertes: ' + player.stats.kills + ' · Atracos: ' + player.stats.robberies + '</small>'); },
  // ---------------- rueda de armas ----------------
  wheel(on) {
    if (on === this.wheelOn) return; this.wheelOn = on; const W = $('wheel');
    if (on) {
      const slots = [1, 2, 3, 4, 5, 8, 9], names = { 1: 'Cuerpo a cuerpo', 2: 'Pistolas', 3: 'Escopetas', 4: 'Subfusiles', 5: 'Fusiles', 8: 'Francotirador', 9: 'Lanzables' };
      W.innerHTML = slots.map((s, i) => { const a = i / slots.length * TAU - PI / 2, ws = WEAPONS.filter(w => w.slot === s && player.owned[w.id]), cur = ws.find(w => w.id === player.wid) || ws[0]; return `<div class="seg ${ws.length ? '' : 'off'}" data-s="${s}" style="left:${220 + Math.cos(a) * 160}px;top:${220 + Math.sin(a) * 160}px"><big>${cur ? wIconHTML(cur.id, 30) : '·'}</big>${cur ? cur.n : names[s]}${cur && cur.mag ? '<br>' + ((player.mag[cur.id] || 0) + (player.ammo[cur.id] || 0)) : ''}</div>`; }).join('') + '<div class="mid">ARMAS</div>';
      W.style.display = 'block'; this.wsum = [0, 0]; this.wheelSel = -1;
    } else {
      W.style.display = 'none';
      if (this.wheelSel >= 0) { const s = [1, 2, 3, 4, 5, 8, 9][this.wheelSel]; const ws = WEAPONS.filter(w => w.slot === s && player.owned[w.id]); if (ws.length && !ws.find(w => w.id === player.wid)) selectWeapon(ws[0].id); else if (ws.length) cycleSlot(s); }
    }
  },
  wheelMove(dx, dy) { this.wsum[0] += dx; this.wsum[1] += dy; const L = hyp(...this.wsum); if (L > 300) { this.wsum[0] *= 300 / L; this.wsum[1] *= 300 / L; } if (L < 40) return; let a = Math.atan2(this.wsum[1], this.wsum[0]) + PI / 2; if (a < 0) a += TAU; const i = Math.round(a / TAU * 7) % 7; this.wheelSel = i; document.querySelectorAll('#wheel .seg').forEach((e, k) => e.classList.toggle('sel', k === i)); },
  // ---------------- tiendas ----------------
  shop(shop) {
    const T = shop.type;
    let items = [];
    const P = (n, ic, desc, price, fn) => items.push({ n, ic, desc, price, fn });
    if (T === 'armeria') {
      for (const w of WEAPONS) if (w.price) { const own = player.owned[w.id]; P(w.n + (own ? ' ✔' : ''), wIconHTML(w.id, 22), own ? 'Ya la tienes' : (w.melee ? 'Cuerpo a cuerpo · Daño ' + w.dmg : 'Daño ' + w.dmg + (w.auto ? ' · Automática' : '') + (w.mag ? ' · Cargador ' + w.mag : '')), own ? 0 : w.price, own ? null : () => { giveWeapon(w.id, w.ammoN || 0); }); }
      for (const w of WEAPONS) if (w.mag && player.owned[w.id]) P('Munición ' + w.n, '🧰', '+' + (w.thr ? 3 : w.rocket ? 2 : w.mag * 2) + ' ' + (w.thr ? 'unidades' : w.rocket ? 'cohetes' : 'balas'), w.ammoP, () => { player.ammo[w.id] = (player.ammo[w.id] || 0) + (w.thr ? 3 : w.rocket ? 2 : w.mag * 2); });
      P('Chaleco antibalas', '🦺', 'Blindaje al 100%', 250, () => player.armor = 100);
    } else if (T === 'super' || T === 'gas') {
      P('Agua mineral', '💧', '+10 salud', 1, () => player.hp = Math.min(100, player.hp + 10)); P('Bocadillo de jamón', '🥖', '+25 salud', 4, () => player.hp = Math.min(100, player.hp + 25)); P('Comida preparada', '🍱', '+50 salud', 8, () => player.hp = Math.min(100, player.hp + 50)); P('Bebida energética', '🥫', 'Resistencia al máximo', 2, () => player.stamina = 1); P('Botiquín', '🩹', 'Salud al 100%', 30, () => player.hp = 100);
      if (T === 'gas') P('Lata de gasolina', '⛽', 'Para el coche… o para otras cosas', 12, () => notify('La guardas en la mochila.'));
    } else if (T === 'bar') {
      P('Caña', '🍺', '+5 salud', 2, () => player.hp = Math.min(100, player.hp + 5)); P('Bocadillo de calamares', '🦑', '+30 salud', 5, () => player.hp = Math.min(100, player.hp + 30)); P('Café con leche', '☕', 'Resistencia al máximo', 1.5, () => player.stamina = 1); P('Ración de jamón', '🍖', '+45 salud', 12, () => player.hp = Math.min(100, player.hp + 45)); P('Churros con chocolate', '🍫', '+35 salud', 4, () => player.hp = Math.min(100, player.hp + 35));
    } else if (T === 'club') {
      P('Cubata', '🍹', '+10 salud · ambiente', 9, () => { player.hp = Math.min(100, player.hp + 10); player.drunk = Math.min(1, (player.drunk || 0) + .3); }); P('Chupito de orujo', '🥃', 'Quema por dentro', 4, () => { player.drunk = Math.min(1, (player.drunk || 0) + .25); }); P('Refresco', '🥤', 'Resistencia al máximo', 3, () => player.stamina = 1);
      P('Reservado VIP', '🍾', '+100 salud y chaleco', 150, () => { player.hp = 100; player.armor = Math.max(player.armor, 50); }); P('Salir a bailar', '🕺', 'Lo das todo en la pista', 0, () => { this.close(); player.danceT = 10; notify('🕺 ¡A bailar! (muévete para parar)'); });
    } else if (T === 'casino') { this.casino(shop); return; }
    else if (T === 'flor') {
      P('Ramo de rosas', '🌹', 'Para mamá', 25, () => notify('Un ramo de rosas para mamá 🌹')); P('Claveles', '💐', 'Muy castizo, para el ojal', 8, () => notify('Te pones un clavel en el ojal.')); P('Girasoles', '🌻', 'Alegran cualquier piso', 15, () => notify('Girasoles comprados.')); P('Orquídea', '🪴', 'Elegante', 32, () => notify('Una orquídea preciosa.'));
    } else if (T === 'regalos') {
      P('Abanico', '🪭', 'Para el calor de agosto', 6, () => notify('Abanico comprado.')); P('Toro de Osborne', '🐂', 'Figura de recuerdo', 12, () => notify('Un torito para la estantería.')); P('Imán del Oso y el Madroño', '🧲', 'Para la nevera', 3, () => notify('Imán comprado.'));
      P('Camiseta "I ♥ Madrid"', '👕', 'Te la pones al momento', 15, () => { Object.assign(player.look, { top: 'tee', topC: 0xf2f2f2 }); rebuildPlayerLook(); }); P('Gorra de Madrid', '🧢', 'Te la pones al momento', 10, () => { Object.assign(player.look, { hat: 'cap', top2: 0xc81e2e }); rebuildPlayerLook(); });
    } else if (T === 'ropa' || T === 'pelu') { this.style(T); return; }
    let sel = 0;
    const render = () => {
      const p = this.openPanel('shop', `<header><h3>${shop.name}</h3><span>${player.cash.toLocaleString('es-ES')} €</span></header><div class="list">${items.map((it, i) => `<div class="row ${i === sel ? 'sel' : ''} ${!it.fn ? 'dis' : ''}" data-i="${i}"><span class="ic">${it.ic}</span><span class="nm">${it.n}<small>${it.desc}</small></span><span class="pr">${it.fn ? it.price + ' €' : ''}</span></div>`).join('')}</div><footer><span>↑↓ elegir · Enter / clic comprar · Esc salir</span><button class="btn" id="pClose">Salir</button></footer>`);
      p.querySelectorAll('.row').forEach(r => r.onclick = () => { sel = +r.dataset.i; buy(); });
      $('pClose').onclick = () => this.close();
    };
    const buy = () => { const it = items[sel]; if (!it || !it.fn) return; if (player.cash < it.price) { AU.fail(); this.toast('No tienes suficiente dinero'); return; } addMoney(-it.price); it.fn(); AU.cash(); this.weapon(); if (T === 'armeria') { this.close(); this.shop(shop); return; } render(); };
    render();
    this.modalKey = e => { if (e.code === 'ArrowDown' || e.code === 'KeyS') { sel = (sel + 1) % items.length; render(); } if (e.code === 'ArrowUp' || e.code === 'KeyW') { sel = (sel + items.length - 1) % items.length; render(); } if (e.code === 'Enter' || e.code === 'Space') buy(); };
  },
  // ---------------- ropa / peluquería (cambiar personaje) ----------------
  style(type) {
    player.stylePrev = Object.assign({}, player.look);
    const L = player.look, C = (a) => a.map(c => '#' + new THREE.Color(c).getHexString());
    const OPTS = type === 'pelu' ? [
      ['Peinado', 'hair', ['short', 'buzz', 'side', 'long', 'bob', 'pony', 'bun', 'curly', 'mohawk', 'afro', 'bald'], ['Corto', 'Rapado', 'Raya al lado', 'Largo', 'Media melena', 'Coleta', 'Moño', 'Rizado', 'Cresta', 'Afro', 'Calvo'], 15],
      ['Color de pelo', 'hairC', HAIRC.concat([0xd8b0ff, 0x30a0ff, 0xff4040]), null, 20],
      ['Barba', 'beard', ['none', 'stubble', 'goatee', 'stache', 'full'], ['Afeitado', 'Barba de 3 días', 'Perilla', 'Bigote', 'Barba completa'], 10],
      ['Gafas', 'glasses', [0, 1], ['Sin gafas', 'Con gafas'], 25],
    ] : [
      ['Parte de arriba', 'top', ['tee', 'polo', 'shirt', 'hoodie', 'jacket', 'tank', 'suit', 'coat'], ['Camiseta', 'Polo', 'Camisa', 'Sudadera', 'Chaqueta', 'Tirantes', 'Traje', 'Abrigo'], 30],
      ['Color', 'topC', TOPC, null, 15], ['Color secundario', 'top2', TOPC, null, 10],
      ['Parte de abajo', 'legs', ['jeans', 'trousers', 'tracksuit', 'shorts'], ['Vaqueros', 'Pantalón de vestir', 'Chándal', 'Bermudas'], 25], ['Color', 'legC', LEGC, null, 10],
      ['Calzado', 'shoe', ['sneaker', 'boot', 'formal'], ['Zapatillas', 'Botas', 'Zapatos'], 35], ['Color calzado', 'shoeC', [0x222222, 0xf2f2f2, 0x5a3a1c, 0x1a2a4a, 0x8a1a1a, 0xf1c40f], null, 5],
      ['Gorra / gorro', 'hat', [null, 'cap', 'beanie'], ['Nada', 'Gorra', 'Gorro'], 12],
    ];
    let sel = 0, cost = 0;
    const calc = () => { cost = 0; for (const o of OPTS) if (player.look[o[1]] !== player.stylePrev[o[1]]) cost += o[4]; };
    const render = () => {
      calc();
      const p = this.openPanel('style', `<header><h3>${type === 'pelu' ? 'PELUQUERÍA' : 'TIENDA DE ROPA'}</h3><span>${player.cash} €</span></header><div class="list">${OPTS.map((o, i) => {
        const vals = o[2], cur = vals.indexOf(L[o[1]]), lab = o[3] ? o[3][Math.max(0, cur)] : '';
        const ctl = o[3] ? `<button class="btn" data-a="${i}" data-d="-1">◀</button><span class="val">${lab}</span><button class="btn" data-a="${i}" data-d="1">▶</button>` : C(vals).map((c, k) => `<span class="sw ${k === cur ? 'sel' : ''}" style="background:${c}" data-a="${i}" data-k="${k}"></span>`).join('');
        return `<div class="opt ${i === sel ? 'row sel' : ''}"><span>${o[0]} <small style="color:#888">${o[4]} €</small></span><span class="ctl" style="flex-wrap:wrap;justify-content:flex-end;max-width:300px">${ctl}</span></div>`; }).join('')}</div>
        <footer><span>Total: <b style="color:#6fd35f">${cost} €</b></span><span><button class="btn" id="sCancel">Cancelar</button> <button class="btn pri" id="sOk">Pagar y salir</button></span></footer>`);
      p.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const o = OPTS[+b.dataset.a], v = o[2]; const i = (Math.max(0, v.indexOf(L[o[1]])) + +b.dataset.d + v.length) % v.length; L[o[1]] = v[i]; if (o[1] === 'hat' && L.hat === 'police') L.hat = null; rebuildPlayerLook(); render(); });
      p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const o = OPTS[+b.dataset.a]; L[o[1]] = o[2][+b.dataset.k]; rebuildPlayerLook(); render(); });
      $('sCancel').onclick = () => this.close();
      $('sOk').onclick = () => { if (player.cash < cost) { this.toast('No tienes suficiente dinero'); return; } addMoney(-cost); player.stylePrev = null; AU.cash(); this.close(); notify(type === 'pelu' ? '¡Nuevo look! Estás hecho un pincel.' : '¡Ropa nueva! Vas hecho un figurín.'); };
    };
    render();
    // cámara frontal mientras se elige
    player.camMode = 3; player.yaw = player.h + PI; player.pitch = -.05; player.zoom = .7;
  },
  // ---------------- casino: ruleta y tragaperras ----------------
  casino(shop) {
    let msg = '¡Hagan juego, señores!', bet = 20;
    const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
    const play = (kind, pick) => {
      if (player.cash < bet) { this.toast('No tienes suficiente dinero'); return; }
      addMoney(-bet); AU.click();
      if (kind === 'slot') { const S = ['🍒', '🍋', '🔔', '⭐', '7️⃣', '🐻']; const r = [pick = S[ri(6)], S[ri(6)], S[ri(6)]]; if (Math.random() < .08) r[1] = r[2] = r[0]; const win = r[0] === r[1] && r[1] === r[2] ? (r[0] === '7️⃣' ? 30 : r[0] === '🐻' ? 15 : 8) : (r[0] === r[1] || r[1] === r[2]) ? 1.5 : 0; msg = r.join(' ') + (win ? '  ·  ¡Ganas ' + Math.round(bet * win) + ' €!' : '  ·  Nada…'); if (win) { addMoney(Math.round(bet * win)); AU.cash(); } }
      else { const n = ri(37), col = n === 0 ? 'verde' : RED.includes(n) ? 'rojo' : 'negro'; let win = 0; if (pick === 'rojo' || pick === 'negro') win = pick === col ? 2 : 0; else if (pick === 'par') win = n && n % 2 === 0 ? 2 : 0; else if (pick === 'num') win = n === 7 ? 36 : 0; msg = 'Sale el ' + n + ' ' + col + (win ? '  ·  ¡Ganas ' + bet * win + ' €!' : '  ·  La banca gana'); if (win) { addMoney(bet * win); AU.cash(); } }
      render();
    };
    const render = () => {
      const p = this.openPanel('casino', `<header><h3>🎰 ${shop.name}</h3><span>${player.cash.toLocaleString('es-ES')} €</span></header><div class="list">
        <div class="opt"><span>Apuesta</span><span class="ctl">${[5, 20, 50, 100, 500].map(v => `<button class="btn ${v === bet ? 'pri' : ''}" data-b="${v}">${v} €</button>`).join('')}</span></div>
        <div class="opt"><span>🎡 Ruleta</span><span class="ctl"><button class="btn" data-r="rojo" style="color:#ff6a6a">Rojo ×2</button><button class="btn" data-r="negro">Negro ×2</button><button class="btn" data-r="par">Par ×2</button><button class="btn" data-r="num">Al 7 ×36</button></span></div>
        <div class="opt"><span>🍒 Tragaperras</span><span class="ctl"><button class="btn" data-s="1">Tirar de la palanca</button></span></div>
        <div class="opt" style="justify-content:center"><b style="font-size:22px;color:#ffd23a">${msg}</b></div></div>
        <footer><span>Juega con cabeza 😉 · ¿O prefieres reventar la caja del fondo?</span><button class="btn" id="pClose">Salir</button></footer>`);
      p.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { bet = +b.dataset.b; render(); });
      p.querySelectorAll('[data-r]').forEach(b => b.onclick = () => play('roulette', b.dataset.r));
      p.querySelectorAll('[data-s]').forEach(b => b.onclick = () => play('slot'));
      $('pClose').onclick = () => this.close();
    };
    render();
  },
  // ---------------- cajero ----------------
  atm(a) {
    const render = () => {
      const p = this.openPanel('atm', `<header><h3>🏧 BANCO CASTIZO</h3><span>Efectivo: ${player.cash} €</span></header>
      <div class="list"><div class="opt"><span>Saldo en cuenta</span><b style="color:#9fd8ff;font-size:24px">${player.bank.toLocaleString('es-ES')} €</b></div>
      <div class="opt"><span>Sacar dinero</span><span class="ctl">${[20, 50, 100, 500].map(v => `<button class="btn" data-w="${v}">${v}</button>`).join('')}<button class="btn" data-w="all">Todo</button></span></div>
      <div class="opt"><span>Ingresar dinero</span><span class="ctl">${[20, 50, 100, 500].map(v => `<button class="btn" data-d="${v}">${v}</button>`).join('')}<button class="btn" data-d="all">Todo</button></span></div></div>
      <footer><span>El dinero del banco no se pierde si mueres o te detienen.<br>💡 ¿Sin tarjeta? Dispara o golpea el cajero para reventarlo…</span><button class="btn" id="pClose">Salir</button></footer>`);
      p.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const v = b.dataset.w === 'all' ? player.bank : Math.min(+b.dataset.w, player.bank); if (v <= 0) return; player.bank -= v; addMoney(v); AU.cash(); render(); });
      p.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const v = b.dataset.d === 'all' ? player.cash : Math.min(+b.dataset.d, player.cash); if (v <= 0) return; player.bank += v; addMoney(-v); AU.beep(); render(); });
      $('pClose').onclick = () => this.close();
    };
    render();
  },
  // ---------------- generar vehículo (sandbox) ----------------
  spawner() {
    const list = ['city', 'compact', 'hothatch', 'sedan', 'wagon', 'mpv', 'smallvan', 'luxury', 'cabrio', 'pickup', 'taxi', 'suv', 'sport', 'muscle', 'van', 'truck', 'bus', 'scooter', 'moto', 'bike', 'police', 'ambulance', 'firetruck', 'jeep', 'armytruck', 'apc', 'tank'];
    const p = this.openPanel('spawn', `<header><h3>GENERAR VEHÍCULO</h3><span>Sandbox</span></header><div class="list">${list.map(t => `<div class="row" data-t="${t}"><span class="ic">${VDEF[t].cls === 'moto' ? '🏍️' : VDEF[t].cls === 'bike' ? '🚲' : t === 'bus' ? '🚌' : t === 'truck' ? '🚚' : t === 'police' ? '🚓' : '🚗'}</span><span class="nm">${VDEF[t].n}</span></div>`).join('')}<div class="row dis"><span class="ic">✈️</span><span class="nm">Helicópteros y aviones<small>Solo en el aeropuerto Adolfo Suárez Madrid-Barajas</small></span></div><div class="row dis"><span class="ic">🌦️</span><span class="nm">Tiempo atmosférico</span></div>${Object.keys(WX_TYPES).map(k => `<div class="row" data-w="${k}"><span class="ic">${WX_TYPES[k].ic}</span><span class="nm">${WX_TYPES[k].n}${WX.cur === k ? ' ✔' : ''}</span></div>`).join('')}</div><footer><span>Esc cerrar</span></footer>`);
    p.querySelectorAll('[data-w]').forEach(r => r.onclick = () => { setWeather(r.dataset.w); this.close(); G.state = 'play'; $('menu').classList.add('hidden'); });
    p.querySelectorAll('[data-t]').forEach(r => r.onclick = () => { const f = fw(player.h); const v = spawnVehicle(r.dataset.t, player.x + f[0] * 5, player.z + f[1] * 5, player.h + PI / 2, { parked: 1 }); v.keep = 1; this.close(); G.state = 'play'; $('menu').classList.add('hidden'); });
  },
  // ---------------- pausa y menú ----------------
  pause(on) {
    if (on) { if (G.state !== 'play') return; G.state = 'pause'; this.modal = 'pause'; if (document.exitPointerLock) document.exitPointerLock(); showMenu(true); }
    else { this.modal = null; G.state = 'play'; $('menu').classList.add('hidden'); lockPointer(); }
  },
  map(on) {
    if (!on) { bigMap.pick = null; this.close(); return; }
    this.modal = 'map'; G.state = 'pause'; if (document.exitPointerLock) document.exitPointerLock();
    const bm = $('bigmap'); bm.style.display = 'block'; bigMap.open(); bm.querySelector('.hint').textContent = G.mode === 'sandbox' ? 'SANDBOX: clic en un icono o punto para TELETRANSPORTARTE · Arrastra para mover · Rueda zoom · M / Esc cerrar' : 'Arrastra para mover · Rueda para zoom · Clic para marcar destino (GPS) · Clic derecho borra · M / Esc cerrar';
  },
  // ---------------- actualización por fotograma ----------------
  update(dt) {
    const p = player;
    $('clock').textContent = (WX_TYPES[WX.cur] ? WX_TYPES[WX.cur].ic + ' ' : '') + String(G.hour | 0).padStart(2, '0') + ':' + String((G.hour % 1) * 60 | 0).padStart(2, '0');
    $('cash').innerHTML = p.cash.toLocaleString('es-ES') + ' <small>€</small>';
    $('bank').textContent = p.bank ? '🏦 ' + p.bank.toLocaleString('es-ES') + ' €' : '';
    const st = $('stars'); st.innerHTML = G.wanted ? (player.stats.robberies >= 5 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]).map(i => `<span class="${i < G.wanted ? 'on' : ''}${i === 5 ? ' army' : ''}">★</span>`).join('') : ''; st.classList.toggle('flash', G.wanted > 0 && (POL.flash > 0 || G.T - G.lastSeen > 6));
    const w = WBYID[p.wid];
    $('wAmmo').innerHTML = w.mag ? (w.thr ? (p.ammo[w.id] || 0) : `${p.mag[w.id] || 0}<em> / ${p.ammo[w.id] || 0}</em>`) + (p.reloadT > 0 ? ' ⟳' : '') : '';
    $('wpn').style.opacity = p.veh ? .4 : 1;
    $('hpB').style.width = cl(p.hp, 0, 100) + '%'; $('hpN').textContent = Math.max(0, Math.ceil(p.hp)); $('arN').textContent = Math.ceil(p.armor || 0); $('hpB').parentNode.classList.toggle('low', p.hp < 30); $('arB').style.width = cl(p.armor, 0, 100) + '%'; $('stB').style.width = p.stamina * 100 + '%';
    const lv = p.level, a0 = 120 * (lv - 1) ** 2, a1 = 120 * lv ** 2; $('expB').style.width = cl((p.exp - a0) / (a1 - a0) * 100, 0, 100) + '%'; $('lvl').textContent = 'NV ' + lv + ' · ' + p.exp + ' EXP';
    // zona
    this.zoneTick = (this.zoneTick || 0) - dt;
    if (this.zoneTick <= 0 && !G.inside) { this.zoneTick = 1; const z = zoneName(p.x, p.z); if (z !== this.lastZone) this.zone(z); const ne = nearestEdge(p.x, p.z); $('street').textContent = ne && ne.d < 25 ? ne.e.name : ''; }
    this.stTick = (this.stTick || 0) - dt;
    if (this.stTick <= 0) { this.stTick = .5; stTagUpd(p); }
    if (STREET.tick && !G.inside) try { STREET.tick(); } catch (e) { console.error("P: plaq " + e.stack); STREET.tick = null; }
    this.zoneT -= dt; $('zoneBox').style.opacity = (this.zoneT > 0 || p.veh) && !p.veh ? 1 : p.veh ? .0 : 0;
    // aviso de interacción
    let pr = '';
    if (!p.veh && !p.dead && !G.cut && !this.modal) { const it = nearInteract(); if (it) pr = '<kbd>E</kbd>' + it.label; else { const v = nearVehicle(); if (v && PHONE.ride && PHONE.ride.v === v && PHONE.ride.st === 'here') pr = '<kbd>F</kbd>Subir (' + PHONE.ride.fare.toFixed(2) + ' €)'; else if (v) pr = '<kbd>F</kbd>' + (v.npcDriver ? 'Robar ' : 'Subir a ') + v.d.n.toLowerCase(); } }
    else if (p.veh && !this.modal) { if (p.veh.d.air && p.veh.y > 2.5) pr = ''; }
    const pe = $('prompt'); pe.innerHTML = pr; pe.style.display = pr ? 'block' : 'none';
    // mira
    const aimC = !p.veh && !p.dead && p.wcls > 0 && p.wcls < 4 && (p.aiming || p.camMode === 1) && !G.cut;
    const scope = aimC && w.scope && p.aiming;
    $('scope').style.display = scope ? 'block' : 'none';
    const cr = $('cross'); cr.style.display = aimC && !scope ? 'block' : (!p.veh && !p.dead && p.camMode === 1 && !G.cut ? 'block' : 'none');
    const spread = 4 + (w.spr || 0) * 300 * (p.aiming ? 1 : 2) + p.recoil * 8 + hyp(p.vx, p.vz) * 1.2, is = cr.children;
    is[0].style.top = (-spread - 8) + 'px'; is[1].style.top = spread + 'px'; is[2].style.left = (-spread - 8) + 'px'; is[3].style.left = spread + 'px';
    const dot = p.wcls === 0 || p.wcls === 3 || !aimC; for (const i of is) i.classList.toggle('dot', dot); if (dot) for (const i of is) { i.style.top = i.style.left = ''; }
    // velocímetro
    if (p.veh) drawSpeedo(p.veh);
    // notificaciones
    this.notes = this.notes.filter(n => { n.t -= dt; if (n.t <= 0) { n.el.remove(); return false; } return true; });
    // burbujas
    for (let i = this.bubbles.length - 1; i >= 0; i--) { const b = this.bubbles[i]; b.t -= dt; const n = b.n; _iv[7].set(n.x, (n.y || 0) + 2.05 + (n.inside ? 0 : GY(n.x, n.z)), n.z).project(cam); if (b.t <= 0 || _iv[7].z > 1 || n.dead) { b.el.remove(); this.bubbles.splice(i, 1); continue; } b.el.style.left = (_iv[7].x * .5 + .5) * innerWidth + 'px'; b.el.style.top = (-_iv[7].y * .5 + .5) * innerHeight + 'px'; }
    // fps
    this.fpsT += dt; this.fpsN++; if (this.fpsT > .5) { $('fps').textContent = CFG.fps ? Math.round(this.fpsN / this.fpsT) + ' FPS' : ''; this.fpsT = 0; this.fpsN = 0; }
    drawMinimap(dt);
  },
};
function notify(html, t = 4.5) { const el = document.createElement('div'); el.innerHTML = html; $('notif').appendChild(el); UI.notes.push({ el, t }); if (UI.notes.length > 4) { const o = UI.notes.shift(); o.el.remove(); } AU.beep(); }
function bubble(n, txt) { if (UI.bubbles.length > 5) return; const el = document.createElement('div'); el.className = 'bubble'; el.textContent = txt; document.body.appendChild(el); UI.bubbles.push({ el, n, t: 2.6 }); }
addEventListener('mousemove', e => { if (UI.wheelOn) UI.wheelMove(e.movementX, e.movementY); });
function zoneName(x, z) {
  if (x > MIL.x0 && x < MIL.x1 && z > MIL.z0 && z < MIL.z1) return 'Base Aérea Militar';
  if (x > AIRPORT.x0 - 200 && z < AIRPORT.z1 + 200) return 'Aeropuerto de Barajas';
  let best = null, bd = 1e9; for (const [n, la, lo, r] of ZONES) { const [zx, zz] = LL(la, lo), d = hyp(zx - x, zz - z) / r; if (d < 1 && d < bd) { bd = d; best = n; } }
  if (best) return best;
  if (mGet(x, z) === M_FIELD) return x > 3000 ? 'Autovía A-2' : 'Afueras de Madrid';
  return 'Madrid';
}
// ---------------------------------------------------------------------
//  minimapa
// ---------------------------------------------------------------------
const MMC = $('mm'), MMX = MMC.getContext('2d');
const BLIPS = { shop: { super: ['🛒', '#3ad16a'], armeria: ['🔫', '#e3b74a'], ropa: ['👕', '#ff6ad5'], pelu: ['✂️', '#ff9ad5'], gas: ['⛽', '#ff5a2a'], bar: ['🍺', '#f6d27a'], club: ['🪩', '#ff3df0'], casino: ['🎰', '#f2c94c'], flor: ['💐', '#7fe08a'], regalos: ['🎁', '#ff6a5a'] } };
function gpsTarget() { if (MISSION.target) return MISSION.target; if (currentGiver()) { const p = currentGiver().giver(); return p ? { x: p.x, z: p.z } : null; } return UI.waypoint; }
function updateGPS(dt) {
  UI.gpsT -= dt; if (UI.gpsT > 0) return; UI.gpsT = 1.5;
  const t = gpsTarget(); if (!t || G.inside || !player.veh || player.veh.d.air) { UI.gps = null; return; }
  if (hyp(t.x - player.x, t.z - player.z) < 60) { UI.gps = null; return; }
  const a = nearestNode(player.x, player.z), b = nearestNode(t.x, t.z), path = findPath(a, b, 9000);
  UI.gps = path ? path.map(i => [RG.nodes[i].x, RG.nodes[i].z]).concat([[t.x, t.z]]) : null;
}
function drawMinimap(dt) {
  updateGPS(dt);
  const W = MMC.width, Hh = MMC.height, c = MMX, p = player.veh || player;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#3d3f45'; c.fillRect(0, 0, W, Hh);
  if (G.inside) { c.fillStyle = '#222'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#ffd23a'; c.font = '700 34px Rajdhani, sans-serif'; c.textAlign = 'center'; c.fillText(G.inside.shop.name.toUpperCase(), W / 2, Hh / 2 + 10); return; }
  const spd = player.veh ? Math.abs(player.veh.spd || 0) : 0, air = player.veh && player.veh.d.air ? Math.min(3, 1 + player.veh.y / 80) : 1;
  const mpp = (.55 + Math.min(.9, spd / 45)) * air * (W / 584) ** -1 * .9; // metros por píxel
  const yaw = player.camMode === 1 && player.veh ? player.veh.h : player.yaw, th = yaw - PI, cs = Math.cos(th), sn = Math.sin(th), cx = W / 2, cy = Hh * .62;
  const S = MMAP.S, k = S / mpp;
  c.save(); c.translate(cx, cy); c.rotate(th); c.scale(k, k);
  c.drawImage(MMAP.canvas, -(p.x - MAP.x0) / S, -(p.z - MAP.z0) / S);
  c.restore();
  const toS = (x, z) => { const dx = (x - p.x) / mpp, dz = (z - p.z) / mpp; return [cx + dx * cs - dz * sn, cy + dx * sn + dz * cs]; };
  // ruta GPS
  if (UI.gps) { c.strokeStyle = MISSION.target ? '#ffd23a' : '#c86aff'; c.lineWidth = 7; c.lineJoin = c.lineCap = 'round'; c.globalAlpha = .9; c.beginPath(); UI.gps.forEach((q, i) => { const s = toS(q[0], q[1]); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); }); c.stroke(); c.globalAlpha = 1; }
  const inB = s => s[0] > 6 && s[0] < W - 6 && s[1] > 6 && s[1] < Hh - 6;
  const blip = (x, z, col, r = 7, edge = false, txt) => { let s = toS(x, z); if (!inB(s)) { if (!edge) return; const dx = s[0] - cx, dy = s[1] - cy, f = Math.min((W / 2 - 12) / Math.abs(dx || 1), (Hh * .5 - 12) / Math.abs(dy || 1)); s = [cx + dx * Math.min(1, f), cy + dy * Math.min(1, f)]; s[1] = cl(s[1], 12, Hh - 12); } c.fillStyle = col; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.arc(s[0], s[1], r, 0, TAU); c.fill(); c.stroke(); if (txt) { c.fillStyle = '#000'; c.font = `800 ${r * 1.5}px Rajdhani, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, s[0], s[1] + 1); } };
  const range = mpp * W * .7;
  for (const s of SHOPS) if (Math.abs(s.x - p.x) < range && Math.abs(s.z - p.z) < range) { const b = BLIPS.shop[s.type]; if (!b) continue; const q = toS(s.x, s.z); if (!inB(q)) continue; c.font = '22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = b[1]; c.beginPath(); c.arc(q[0], q[1], 12, 0, TAU); c.fill(); c.fillText(b[0], q[0], q[1] + 1); }
  for (const a of ATMS) if (Math.abs(a.x - p.x) < range * .5 && Math.abs(a.z - p.z) < range * .5) blip(a.x, a.z, '#3d8bff', 6, false, '€');
  for (const v of VEHS) if (v.police && !v.dead && Math.abs(v.x - p.x) < range) blip(v.x, v.z, Math.floor(G.T * 6) % 2 ? '#e3233a' : '#3d8bff', 7);
  for (const n of PEDS) if (!n.dead && (n.role === 'cop' && G.wanted || (n.role === 'gang' && n.hostile)) && !n.seated && Math.abs(n.x - p.x) < range) blip(n.x, n.z, n.role === 'cop' ? '#3d8bff' : '#e3233a', 5);
  if (MISSION.active && MISSION.ents) for (const n of MISSION.ents) if (n.role === 'story' && !n.dead && !n.hidden && n !== (MISSION.arrowEnt)) blip(n.x, n.z, '#4dc3ff', 6);
  const giver = currentGiver(); if (giver) { const g = giver.giver(); if (g) blip(g.x, g.z, '#ffd23a', 10, true, giver.giverKey ? giver.giverKey[0].toUpperCase() : '★'); }
  const t = MISSION.target; if (t) blip(t.x, t.z, '#ffd23a', 9, true);
  if (UI.waypoint) blip(UI.waypoint.x, UI.waypoint.z, '#c86aff', 8, true, '✕');
  blip(PLACES.airport.x, PLACES.airport.z, '#ffffff', 9, true, '✈');
  if (PLACES.house) blip(PLACES.house.x, PLACES.house.z, '#6fd35f', 8, false, '⌂');
  // jugador
  const ph = player.veh ? player.veh.h : player.h, a = th + (ph - 0) * -1 + 0;
  c.save(); c.translate(cx, cy); c.rotate(-(ph - yaw) + PI * 0); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -12); c.lineTo(8, 9); c.lineTo(0, 5); c.lineTo(-8, 9); c.closePath(); c.fill(); c.stroke(); c.restore();
  // norte
  const nS = [cx + (0) * cs - (-1) * sn * 0, 0]; const nd = toS(p.x, p.z - 1e5); const dx = nd[0] - cx, dy = nd[1] - cy, L = hyp(dx, dy) || 1, nx = cx + dx / L * (Math.min(W, Hh) * .46), ny = cy + dy / L * (Math.min(W, Hh) * .46);
  c.fillStyle = '#111'; c.beginPath(); c.arc(cl(nx, 14, W - 14), cl(ny, 14, Hh - 14), 12, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '800 16px Rajdhani'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', cl(nx, 14, W - 14), cl(ny, 14, Hh - 14) + 1);
  if (G.wanted) { c.strokeStyle = Math.floor(G.T * 4) % 2 ? '#e3233a' : '#3d8bff'; c.lineWidth = 8; c.strokeRect(0, 0, W, Hh); }
}
// ---------------------------------------------------------------------
//  velocímetro
// ---------------------------------------------------------------------
const SPC = $('spd'), SPX = SPC.getContext('2d');
function drawSpeedo(v) {
  const c = SPX, W = SPC.width, cx = W / 2, cy = W / 2, R = W * .42, air = v.d.air;
  c.clearRect(0, 0, W, W);
  const kmh = Math.abs(v.spd || 0) * 3.6 * (CFG.mph ? .621 : 1), max = air ? (v.d.cls === 'heli' ? 250 : 600) : Math.ceil(v.d.vmax * 3.6 / 40) * 40 + 20;
  const a0 = PI * .75, a1 = PI * 2.25;
  c.fillStyle = 'rgba(8,10,16,.7)'; c.beginPath(); c.arc(cx, cy, R + 18, 0, TAU); c.fill();
  c.lineWidth = 12; c.strokeStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
  const f = cl(kmh / max, 0, 1); const gr = c.createLinearGradient(0, W, W, 0); gr.addColorStop(0, '#ffd23a'); gr.addColorStop(1, '#e3233a');
  c.strokeStyle = gr; c.beginPath(); c.arc(cx, cy, R, a0, a0 + (a1 - a0) * f); c.stroke();
  c.fillStyle = '#ddd'; c.font = '600 20px Rajdhani'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let s = 0; s <= max; s += max > 300 ? 100 : 40) { const a = a0 + (a1 - a0) * s / max; c.fillText(s, cx + Math.cos(a) * (R - 32), cy + Math.sin(a) * (R - 32)); }
  // rpm
  if (!air) { const rf = cl(v.rpm / 7000, 0, 1); c.lineWidth = 6; c.strokeStyle = rf > .85 ? '#e3233a' : '#7fd3ff'; c.beginPath(); c.arc(cx, cy, R - 56, a0, a0 + (a1 - a0) * rf); c.stroke(); }
  c.fillStyle = '#fff'; c.font = '400 76px "Bebas Neue", Impact'; c.fillText(Math.round(kmh), cx, cy + 6);
  c.font = '700 20px Rajdhani'; c.fillStyle = '#aaa'; c.fillText(CFG.mph ? 'mph' : 'km/h', cx, cy + 48);
  c.font = '400 40px "Bebas Neue", Impact'; c.fillStyle = '#ffd23a';
  if (air) { c.fillText('ALT ' + Math.round(v.y) + ' m', cx, cy + 96); if (v.d.cls === 'plane') { c.font = '700 18px Rajdhani'; c.fillText('GAS ' + Math.round(v.th * 100) + '%', cx, cy - 48); c.fillText('V/S ' + (v.vy >= 0 ? '+' : '') + (v.vy || 0).toFixed(1) + ' m/s', cx, cy - 70); } }
  else c.fillText(v.rev ? 'R' : Math.abs(v.spd || 0) < .3 ? 'N' : v.gear, cx, cy + 96);
  const blink = Math.floor(G.T * 2.6) % 2 === 0;
  if (v.d.cls === 'plane') { const st = (v.spdA || 0) < v.d.vtake * (v.flaps ? .8 : 1) && v.y > .6; $('vIcons').innerHTML = `<span class="${v.eng ? 'on' : ''}">MOTOR</span><span class="${v.ldg ? 'on' : ''}">TREN (G)</span><span class="${v.flaps ? 'on' : ''}">FLAPS (K)</span><span class="${v.assist ? 'on' : ''}">ASIST (T)</span>` + (st && blink ? '<span class="blink">⚠ PÉRDIDA</span>' : '') + (v.hp < v.maxHp * .35 ? '<span class="blink">⚠ DAÑOS</span>' : ''); return; }
  $('vIcons').innerHTML = `<span class="${v.eng ? 'on' : ''}">MOTOR</span><span class="${v.lights ? 'on' : ''}">LUCES</span><span class="${(v.ind === 1 || v.hazard) && blink ? 'blink' : ''}">◀</span><span class="${(v.ind === 2 || v.hazard) && blink ? 'blink' : ''}">▶</span><span class="${v.winT ? 'on' : ''}">VENT</span>` + (v.hp < v.maxHp * .35 ? '<span class="blink">⚠ DAÑOS</span>' : '') + (v.flat ? '<span class="blink">PINCHAZO</span>' : '') + (v.boosts != null ? `<span class="${v.boostT > 0 ? 'blink' : 'on'}">🔥 TURBO ×${v.boosts} (Shift)</span>` : '');
}
// ---------------------------------------------------------------------
//  mapa grande
// ---------------------------------------------------------------------
const bigMap = {
  c: $('bmc'), x: 0, z: 0, s: 1.2, drag: null,
  open() { const c = this.c; c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; this.x = player.x; this.z = player.z; this.s = 1.4; this.draw();
    document.querySelector('#bigmap .leg').innerHTML = '🛒 Supermercados<br>🔫 Armerías<br>👕 Ropa · ✂️ Peluquerías<br>⛽ Gasolineras · 🍺 Bares<br><span style="color:#3d8bff">●</span> Cajeros<br><span style="color:#ffd23a">●</span> Misión<br><span style="color:#c86aff">✕</span> Destino marcado' + (G.mode === 'story' && !G.unlocked ? '<br><span style="color:#e3233a">▢</span> Zona desbloqueada' : ''); },
  w2s(x, z) { const c = this.c; return [c.width / 2 + (x - this.x) / this.s * devicePixelRatio, c.height / 2 + (z - this.z) / this.s * devicePixelRatio]; },
  s2w(sx, sy) { const c = this.c; return [this.x + (sx * devicePixelRatio - c.width / 2) * this.s / devicePixelRatio, this.z + (sy * devicePixelRatio - c.height / 2) * this.s / devicePixelRatio]; },
  draw() {
    const c = this.c, g = c.getContext('2d'), d = devicePixelRatio; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#5c5640'; g.fillRect(0, 0, c.width, c.height);
    const S = MMAP.S, [ox, oy] = this.w2s(MAP.x0, MAP.z0); g.imageSmoothingEnabled = this.s > 1; g.drawImage(MMAP.canvas, ox, oy, MMAP.canvas.width * S / this.s * d, MMAP.canvas.height * S / this.s * d);
    if (G.mode === 'story' && !G.unlocked) { const Z = CENTER_ZONE, [a, b] = this.w2s(Z.x0, Z.z0), [e, f] = this.w2s(Z.x1, Z.z1); g.strokeStyle = '#e3233a'; g.lineWidth = 3 * d; g.setLineDash([12 * d, 8 * d]); g.strokeRect(a, b, e - a, f - b); g.setLineDash([]); }
    if (UI.gps) { g.strokeStyle = '#ffd23a'; g.lineWidth = 4 * d; g.beginPath(); UI.gps.forEach((q, i) => { const s = this.w2s(q[0], q[1]); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const ic = (x, z, t, col, r = 11) => { const [sx, sy] = this.w2s(x, z); g.fillStyle = col; g.beginPath(); g.arc(sx, sy, r * d, 0, TAU); g.fill(); g.font = `${r * 1.3 * d}px sans-serif`; g.fillStyle = '#000'; g.fillText(t, sx, sy + d); };
    if (this.s < 3) { g.font = `700 ${13 * d}px Rajdhani`; g.fillStyle = 'rgba(255,255,255,.75)'; for (const [n, la, lo, r] of ZONES) { if (r > 700 && this.s < 1.2) continue; const [x, z] = LL(la, lo), [sx, sy] = this.w2s(x, z); g.fillText(n.toUpperCase(), sx, sy); } }
    for (const s of SHOPS) { const b = BLIPS.shop[s.type]; if (b) ic(s.x, s.z, b[0], b[1], 10); }
    if (this.s < 2.5) for (const a of ATMS) ic(a.x, a.z, '€', '#3d8bff', 7);
    if (typeof PISOS !== 'undefined') for (const P of PISOS) if (P.x != null) { const st = player.pisos && player.pisos[P.id]; ic(P.x, P.z, '🏠', st && st.own ? '#6fd35f' : '#f2c200', 9); }
    if (typeof PROPS !== 'undefined') { for (const P of PROPS) if (P.x != null) ic(P.x, P.z, P.ic, player.props && player.props[P.id] ? '#6fd35f' : '#ddd', 10); const gp = garagePoint(); if (gp) ic(gp.x, gp.z, 'P', '#6fd35f', 9); }
    if (typeof METRO_EXITS !== 'undefined') { for (const m of METRO_EXITS) ic(m.x, m.z, 'M', '#e1251b', 9); if (this.s < 1.6 || (this.pick && this.pick.mode === 'bus')) for (const b of BUS_STOPS) ic(b.x, b.z, 'B', '#ff4040', this.pick ? 9 : 6); }
    ic(PLACES.airport.x, PLACES.airport.z, '✈', '#fff', 14); if (PLACES.house) ic(PLACES.house.x, PLACES.house.z, '⌂', '#6fd35f', 12);
    if (PLACES.hospital) ic(PLACES.hospital.x, PLACES.hospital.z, '✚', '#ff5050', 10); if (PLACES.comisaria) ic(PLACES.comisaria.x, PLACES.comisaria.z, '★', '#3d8bff', 10);
    const gv = currentGiver(); if (gv) { const p = gv.giver(); if (p) ic(p.x, p.z, gv.giverKey ? gv.giverKey[0].toUpperCase() : '★', '#ffd23a', 14); }
    if (MISSION.target) ic(MISSION.target.x, MISSION.target.z, '●', '#ffd23a', 12);
    if (UI.waypoint) ic(UI.waypoint.x, UI.waypoint.z, '✕', '#c86aff', 12);
    const [px, py] = this.w2s(player.x, player.z); g.save(); g.translate(px, py); g.rotate(-(player.veh ? player.veh.h : player.h) + PI); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 2 * d; g.beginPath(); g.moveTo(0, -14 * d); g.lineTo(9 * d, 10 * d); g.lineTo(0, 5 * d); g.lineTo(-9 * d, 10 * d); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
};
{ const c = bigMap.c;
  c.addEventListener('mousedown', e => { bigMap.drag = [e.clientX, e.clientY, bigMap.x, bigMap.z, false]; });
  addEventListener('mousemove', e => { const d = bigMap.drag; if (!d) return; const dx = e.clientX - d[0], dy = e.clientY - d[1]; if (Math.abs(dx) + Math.abs(dy) > 4) d[4] = true; bigMap.x = d[2] - dx * bigMap.s; bigMap.z = d[3] - dy * bigMap.s; bigMap.draw(); });
  addEventListener('mouseup', e => { const d = bigMap.drag; bigMap.drag = null; if (!d || d[4] || UI.modal !== 'map') return; if (e.button === 2) { UI.waypoint = null; } else { const [x, z] = bigMap.s2w(e.clientX, e.clientY); if (bigMap.pick) { const pk = bigMap.pick; bigMap.pick = null; pk.cb(x, z); return; } if (G.mode === 'sandbox') { teleportTo(x, z); return; } UI.waypoint = { x, z }; } UI.gpsT = 0; bigMap.draw(); });
  c.addEventListener('wheel', e => { const [wx, wz] = bigMap.s2w(e.clientX, e.clientY); bigMap.s = cl(bigMap.s * (e.deltaY > 0 ? 1.15 : .87), .25, 12); const [nx, nz] = bigMap.s2w(e.clientX, e.clientY); bigMap.x += wx - nx; bigMap.z += wz - nz; bigMap.draw(); }, { passive: true });
  c.addEventListener('contextmenu', e => e.preventDefault()); }

// ---------------------------------------------------------------------
//  MENÚ PRINCIPAL / PAUSA
// ---------------------------------------------------------------------
const TIPS = ['Pulsa 6 para primera persona y 7 para tercera persona.', 'Dispara a la caja registradora de una tienda para atracarla.', 'Los helicópteros y aviones están en el aeropuerto Adolfo Suárez Madrid-Barajas: sigue la A-2.', 'Con 4 estrellas la policía corta las calles con vallas y pinchos. Con 5, sale el helicóptero.', 'Si te alejas de los agentes, volverán a sus coches para perseguirte.', 'En las peluquerías y tiendas de ropa puedes cambiar el aspecto de Francisco.', 'Ingresa el dinero en el cajero: lo que está en el banco no se pierde al morir.', 'El mapa está a escala real: de Sol a Plaza de España hay más de un kilómetro.', 'Pulsa M para abrir el mapa y marcar un destino con GPS.', 'Pulsa Tab para la rueda de armas.'];
let menuItem = 0;
function showMenu(pause) {
  const m = $('menu'); m.classList.remove('hidden'); m.classList.toggle('pause', !!pause);
  const items = pause
    ? [['REANUDAR', () => UI.pause(false)], ['MAPA', () => { $('menu').classList.add('hidden'); UI.modal = null; UI.map(true); }], ['MISIONES', () => missionsView(true)], ['CARRERAS', () => racesView()], ['GUARDAR PARTIDA', () => slotsView(true)], ['CARGAR PARTIDA', () => slotsView(false)], ['AJUSTES', settingsView], ['CONTROLES', controlsView]].concat(G.mode === 'sandbox' ? [['GENERAR VEHÍCULO', () => { UI.spawner(); }]] : []).concat([['MENÚ PRINCIPAL', () => confirmView('¿Volver al menú principal? Se perderá el progreso no guardado.', () => location.reload())]])
    : [['CONTINUAR', () => { const n = store.get('ms_last', 0), d = n && readSlot(n); if (d) startGame(d, n); }, !(store.get('ms_last', 0) && readSlot(store.get('ms_last', 0)))], ['NUEVA PARTIDA', newGameView], ['CARGAR PARTIDA', () => slotsView(false)], ['MISIONES', () => missionsView(false)], ['AJUSTES', settingsView], ['CONTROLES', controlsView], ['CRÉDITOS', creditsView]];
  $('mItems').innerHTML = items.map((it, i) => `<button data-i="${i}" ${it[2] ? 'disabled' : ''}><span class="num">${String(i + 1).padStart(2, '0')}</span>${it[0]}</button>`).join('');
  $('mItems').querySelectorAll('button').forEach(b => { b.onclick = () => { AU.init(); AU.click(); card.user = 1; items[+b.dataset.i][1](); card.user = 0; }; b.onmouseenter = () => AU.hover(); });
  $('mRight').innerHTML = pause ? pauseInfo() : `<div class="card hero"><div class="tag">TEMPORADA 2026 · 10 MISIONES</div><h2>MADRID, 2026</h2><p>Francisco González es un chaval de Plaza de España sin un duro. Un paquete para Joaquín el Vándalo lo cambia todo… Gran Vía, la Castellana, el Retiro, el Bernabéu, la cárcel de Carabanchel y Barajas te esperan.</p>
    <div class="feat"><span>🗺️ Madrid a escala real con relieve</span><span>🚔 Policía de 1 a 5 ★</span><span>🎰 Casinos y discotecas</span><span>✈️ Aviones en Barajas</span></div></div>`;
  if (pause) { const rb = $('mRight').querySelector('[data-res]'); rb && (rb.onclick = () => UI.pause(false)); }
}
function pauseInfo() { const M = MISSION.active; return `<div class="card" style="max-width:480px"><h2>PAUSA</h2><div style="font:600 17px Rajdhani;line-height:1.8;color:#ccc">Modo: <b>${G.mode === 'story' ? 'Historia' : 'Sandbox'}</b><br>${M ? 'Misión: <b>' + M.title + '</b><br>Objetivo: ' + MISSION.objective : (currentGiver() ? 'Siguiente misión: <b>' + currentGiver().title + '</b>' : 'Juego libre')}<br>Dinero: <b style="color:#6fd35f">${player.cash} €</b> · Banco: <b style="color:#9fd8ff">${player.bank} €</b><br>Nivel ${player.level} · ${player.exp} EXP<br>Muertes: ${player.stats.kills} · Atracos: ${player.stats.robberies} · Km recorridos: ${(player.stats.driven / 1000).toFixed(1)}</div></div>`; }
function card(html) { $('mRight').innerHTML = `<div class="card">${html}</div>`; const c = $('mRight').firstChild; if (innerWidth <= 900 && innerHeight > innerWidth && card.user) setTimeout(() => c.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); return c; }
function newGameView() {
  const c = card(`<h2>NUEVA PARTIDA</h2><p class="lbl">Dificultad</p><div class="diffSel">${['FÁCIL', 'NORMAL', 'DIFÍCIL'].map((t, i) => `<div data-d="${i}" class="${i === 1 ? 'sel' : ''}"><b>${t}</b><small>${['Te hacen la mitad de daño · la poli falla más · 80% recompensa', 'La experiencia de Madrid Stories', 'Más daño, más policía y más puntería · 140% recompensa'][i]}</small></div>`).join('')}</div><p class="lbl">Modo</p><div class="modeSel"><div data-m="story"><h3>MODO HISTORIA</h3><p>Eres Francisco González, un ciudadano cualquiera de familia pobre. Mafias, atracos y dinero fácil. Empiezas en tu casa de Plaza de España.</p></div><div data-m="sandbox"><h3>SANDBOX</h3><p>Madrid entero desbloqueado desde el principio: 10.000 €, armas, todas las tiendas abiertas y generador de vehículos. Apareces en Plaza de España.</p></div></div><p style="font:600 14px Rajdhani;color:#888;margin:14px 0 6px">Se guardará en la ranura:</p><div class="tabs">${[1, 2, 3, 4].map(n => `<button class="btn ${n === 1 ? 'sel' : ''}" data-s="${n}">Ranura ${n}${readSlot(n) ? ' (ocupada)' : ''}</button>`).join('')}</div>`);
  let slot = 1, diff = 1; c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { slot = +b.dataset.s; c.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('sel', x === b)); });
  c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { diff = +b.dataset.d; AU.click(); c.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('sel', x === b)); });
  c.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { AU.click(); G.diff = diff; startGame(null, slot, b.dataset.m); });
}
function slotsView(saving) {
  const render = () => {
    const c = card(`<h2>${saving ? 'GUARDAR PARTIDA' : 'CARGAR PARTIDA'}</h2><div class="slots">${[1, 2, 3, 4].map(n => { const d = readSlot(n), I = slotInfo(d); return `<div class="slot ${d ? '' : 'empty'}"><h4>RANURA ${n}</h4><div class="inf">${I ? `<b>${I.mode}</b>${I.pct != null ? ' · ' + I.pct + '%' : ''}<br>${I.mission}<br>💶 ${I.cash} € · Nivel ${I.level}<br>⏱ ${I.time}<br><small>${I.date}</small>` : 'Vacía'}</div><div class="acts">${saving ? `<button class="btn pri" data-a="save" data-n="${n}">Guardar aquí</button>` : (d ? `<button class="btn pri" data-a="load" data-n="${n}">Cargar</button>` : '')}${d ? `<button class="btn" data-a="exp" data-n="${n}">Exportar</button>` : ''}<button class="btn" data-a="imp" data-n="${n}">Importar</button>${d ? `<button class="btn dng" data-a="del" data-n="${n}">Borrar</button>` : ''}</div></div>`; }).join('')}</div><p style="font:600 14px Rajdhani;color:#888">Exportar descarga un archivo .json con tu partida. Importar carga un archivo .json en la ranura elegida.</p>`);
    c.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const n = +b.dataset.n, a = b.dataset.a; AU.click();
      if (a === 'save') { if (saveSlot(n)) render(); }
      if (a === 'load') { const d = readSlot(n); if (d) { if (G.state === 'pause') confirmView('¿Cargar la ranura ' + n + '? Perderás el progreso no guardado.', () => { store.set('ms_boot', n); location.reload(); }); else startGame(d, n); } }
      if (a === 'exp') exportSlot(n);
      if (a === 'imp') importSlot(n, render);
      if (a === 'del') confirmView('¿Borrar la ranura ' + n + '?', () => { deleteSlot(n); render(); }, render); });
  };
  render();
}
function missionsView(inGame) {
  const D = ['', 'FÁCIL', 'MEDIA', 'DIFÍCIL'], DC = ['', '#6fd35f', '#ffd23a', '#e3233a'];
  const done = inGame ? STORY.done : [], next = inGame ? STORY.next : 1;
  const c = card(`<h2>MISIONES</h2><p class="lbl">Dificultad de la partida: <b>${['Fácil', 'Normal', 'Difícil'][G.diff == null ? 1 : G.diff]}</b>${inGame && G.mode === 'story' ? ' · completadas ' + done.length + '/' + MISSIONS.length : ''}</p><div class="mlist">${MISSIONS.map(M => { const st = done.includes(M.id) ? 'done' : M.id === next ? 'next' : M.id < next ? 'done' : 'lock';
    return `<div class="mrow ${st}"><span class="mn">${String(M.id).padStart(2, '0')}</span><span class="mt">${M.title}<small>${st === 'done' ? '✔ Completada' : st === 'next' ? '▶ Disponible — busca el marcador amarillo' : '🔒 Bloqueada'}</small></span><span class="md" style="color:${DC[M.diff]}">${'★'.repeat(M.diff)}${'☆'.repeat(3 - M.diff)}<small>${D[M.diff]}</small></span>${inGame && st === 'done' && !MISSION.active && G.mode === 'story' && !M.auto ? `<button class="btn" data-r="${M.id}">Rejugar</button>` : ''}</div>`; }).join('')}</div><p class="lbl">Rejugar una misión da el 25% de la recompensa.</p>`);
  c.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { UI.pause(false); startMission(+b.dataset.r); });
}
function confirmView(msg, yes, no) { const c = card(`<h2>¿SEGURO?</h2><p style="font:600 18px Rajdhani">${msg}</p><div class="tabs"><button class="btn pri" id="cy">Sí</button><button class="btn" id="cn">No</button></div>`); $('cy').onclick = yes; $('cn').onclick = no || (() => { $('mRight').innerHTML = G.state === 'pause' ? pauseInfo() : ''; }); }
function settingsView() {
  const S = [
    ['Gráficos', [['Oclusión ambiental (sombras de contacto)', 'ssao', 'sel', [[1, 'Sí'], [0, 'No']]], ['Modo Chromebook (ligero, ~40 fps)', 'cb', 'sel', [[0, 'No'], [1, 'Sí']]], ['Calidad', 'quality', 'sel', QUAL.map((q, i) => [i, q.name])], ['Sombras', 'shadows', 'sel', [[0, 'No'], [1, 'Sí']]], ['Postprocesado (bloom, color)', 'post', 'sel', [[0, 'No'], [1, 'Sí']]], ['Resolución dinámica (más fps, menos nitidez)', 'dynres', 'sel', [[0, 'No'], [1, 'Sí']]], ['Distancia de dibujado', 'draw', 'range', 700, 3000, 100], ['Campo de visión (FOV)', 'fov', 'range', 55, 100, 1], ['Mostrar FPS', 'fps', 'sel', [[0, 'No'], [1, 'Sí']]]]],
    ['Juego', [['Densidad de peatones', 'peds', 'range', .2, 1.6, .1], ['Densidad de tráfico', 'traffic', 'range', .2, 1.6, .1], ['Duración del día (min reales)', 'dayLen', 'range', 6, 96, 2], ['Subtítulos', 'subs', 'sel', [[1, 'Sí'], [0, 'No']]], ['Velocímetro', 'mph', 'sel', [[0, 'km/h'], [1, 'mph']]], ['Modo realista (hambre y cansancio)', 'real', 'sel', [[0, 'No'], [1, 'Sí']]], ['Voces de la gente y la policía', 'voices', 'sel', [[1, 'Sí'], [0, 'No']]], ['Fiestas de Madrid', 'fiesta', 'sel', [[0, 'Según la fecha real'], [1, 'Navidad'], [2, 'Nochevieja'], [3, 'San Isidro'], [4, 'Orgullo'], [5, 'Ninguna']]], ['Viaje en Metro', 'metroRide', 'sel', [[1, 'Dentro del vagón'], [0, 'Directo']]], ['Cinemáticas (barrios, compras…)', 'cine', 'sel', [[1, 'Sí'], [0, 'No']]]]],
    ['Controles', [['Sensibilidad del ratón', 'sens', 'range', .2, 3, .05], ['Invertir eje Y', 'invY', 'sel', [[0, 'No'], [1, 'Sí']]], ['Balanceo de cámara', 'bob', 'sel', [[1, 'Sí'], [0, 'No']]], ['Controles táctiles (móvil/tablet)', 'touch', 'sel', [[0, 'Automático'], [1, 'Sí'], [2, 'No']]], ['Tamaño de los botones táctiles', 'touchSize', 'range', .6, 1.6, .05], ['Opacidad de los botones táctiles', 'touchAlpha', 'range', .2, 1, .05]]],
    ['Audio', [['Volumen general', 'vol', 'range', 0, 1, .05], ['Efectos', 'sfx', 'range', 0, 1, .05], ['Música', 'music', 'range', 0, 1, .05]]],
  ];
  let tab = 0;
  const render = () => {
    const c = card(`<h2>AJUSTES</h2><div class="tabs">${S.map((s, i) => `<button class="btn ${i === tab ? 'sel' : ''}" data-t="${i}">${s[0]}</button>`).join('')}</div>${S[tab][1].map(o => `<div class="set"><span>${o[0]}</span>${o[2] === 'sel' ? `<select data-k="${o[1]}">${o[3].map(v => `<option value="${v[0]}" ${CFG[o[1]] == v[0] ? 'selected' : ''}>${v[1]}</option>`).join('')}</select>` : `<span><input type="range" data-k="${o[1]}" min="${o[3]}" max="${o[4]}" step="${o[5]}" value="${CFG[o[1]]}"> <b style="display:inline-block;width:52px;text-align:right">${CFG[o[1]]}</b></span>`}</div>`).join('')}<div class="tabs" style="margin-top:14px"><button class="btn" id="sReset">Restablecer</button></div>`);
    c.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = +b.dataset.t; render(); });
    c.querySelectorAll('[data-k]').forEach(el => el.oninput = el.onchange = () => { const k = el.dataset.k; CFG[k] = +el.value; if (el.type === 'range') el.nextElementSibling.textContent = CFG[k]; saveCfg(); applyQuality(); AU.setVol(); });
    $('sReset').onclick = () => { Object.assign(CFG, CFG_DEF); saveCfg(); applyQuality(); AU.setVol(); render(); };
  };
  render();
}
function controlsView() {
  card(`<h2>CONTROLES</h2><div class="keys">
  <h4>A pie</h4><kbd>W A S D</kbd>Moverse<br><kbd>Shift</kbd>Correr · <kbd>Alt</kbd>Andar<br><kbd>Espacio</kbd>Saltar<br><kbd>C</kbd>Agacharse<br><kbd>Ratón</kbd>Mirar<br><kbd>Clic izq.</kbd>Disparar / golpear<br><kbd>Clic dcho.</kbd>Apuntar<br><kbd>Rueda</kbd>Zoom (y aumento de la mira)<br><kbd>R</kbd>Recargar<br><kbd>1-5 8 9</kbd>Armas · <kbd>0</kbd>Puños<br><kbd>Tab</kbd>Rueda de armas · <kbd>G</kbd>Granada<br><kbd>E</kbd>Interactuar · <kbd>F</kbd>Subir/bajar del vehículo<br><kbd>6</kbd>Primera persona · <kbd>7</kbd>Tercera persona
  <h4>Vehículos</h4><kbd>W / S</kbd>Acelerar / frenar y marcha atrás<br><kbd>A / D</kbd>Girar<br><kbd>Espacio</kbd>Freno de mano<br><kbd>I</kbd>Encender/apagar motor<br><kbd>L</kbd>Luces<br><kbd>Z / C</kbd>Intermitente izq. / dcho.<br><kbd>X</kbd>Luces de emergencia<br><kbd>U</kbd>Bajar/subir ventanillas<br><kbd>H</kbd>Claxon · <kbd>N</kbd>Sirena (policía)<br><kbd>V</kbd>Cambiar cámara
  <h4>Helicóptero</h4><kbd>Espacio</kbd>Subir · <kbd>Shift</kbd>Bajar<br><kbd>W / S</kbd>Avanzar / retroceder<br><kbd>A / D</kbd>Girar · <kbd>Q / E</kbd>Lateral
  <h4>Avión</h4><kbd>W / S</kbd>Más / menos gas (S en tierra: frenos)<br><kbd>Espacio / Shift</kbd>Morro arriba / abajo<br><kbd>A / D</kbd>Alabear (girar)<br><kbd>Q / E</kbd>Timón<br><kbd>G</kbd>Tren de aterrizaje<br><kbd>K</kbd>Flaps<br><kbd>T</kbd>Asistente de vuelo<br><kbd>F</kbd>Saltar en paracaídas (en vuelo) · <kbd>Espacio</kbd> abrirlo
  <h4>General</h4><kbd>M</kbd>Mapa / GPS · <kbd>J</kbd>Objetivo y estadísticas<br><kbd>Esc</kbd>Pausa · <kbd>Enter</kbd>Pasar diálogo · <kbd>Espacio</kbd>Saltar cinemática</div>`);
}
function creditsView() { card(`<img class="logoImg small" src="${LOGO_SMALL}" alt="GTA Madrid Stories" style="margin-bottom:10px"><h2>CRÉDITOS</h2><p style="font:600 17px Rajdhani;line-height:1.6;color:#ccc">Grand Theft Auto: Madrid Stories — un juego de fans hecho con three.js.<br>Madrid reconstruido con coordenadas reales (WGS84 → metros, origen en el Km 0 de la Puerta del Sol): Gran Vía, Castellana, Paseo del Prado, Retiro, Palacio Real, Plaza Mayor, Bernabéu, Cuatro Torres, Las Ventas, Barajas…<br>Calles y cauce del Manzanares: © colaboradores de OpenStreetMap (openstreetmap.org/copyright), licencia ODbL.<br>Personajes, vehículos, sonido y música 100% procedurales.<br><br>Todo parecido con personas reales es pura coincidencia. No robes cajeros en la vida real 🙏</p>`); }

// calle en la que estás (esquina, encima del minimapa)
function stTagUpd(p) {
  const el = $('stTag'); if (!el) return;
  let st = '', zn = '';
  if (!G.inside && !G.cut) {
    const x = p.veh ? p.veh.x : p.x, z = p.veh ? p.veh.z : p.z;
    try { const ne = nearestEdge(x, z); if (ne && ne.d < (p.veh ? 30 : 38) && ne.e.name) st = ne.e.name; } catch (e) {}
    try { zn = zoneName(x, z) || ''; } catch (e) {}
    if (!st) { st = zn; zn = ''; }
  }
  const k = st + '|' + zn;
  if (k === el.dataset.k) return;
  el.dataset.k = k; el.classList.toggle('off', !st);
  el.firstChild.textContent = st; el.lastChild.textContent = zn && zn !== st ? zn : '';
  el.classList.remove('chg'); void el.offsetWidth; if (st) el.classList.add('chg');
}

// en móvil vertical durante la partida: aviso de girar el móvil (los controles táctiles van en horizontal)
setInterval(() => { try { document.body.classList.toggle('playing', G.state === 'play' && !UI.modal); } catch (e) {} }, 400);
