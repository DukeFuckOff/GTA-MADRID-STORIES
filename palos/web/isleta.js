// La mini isla de Pal: mantienes el botón que elijas y sale abajo, encima de lo que estés usando.
// Pregunta y contesta ahí mismo. En el móvil también vive en la ventana del panel, así que sale sobre cualquier app
PalBase.isleta = K => {
  const { N, S, $, esc, ico, face, vib, quieto, PANEL } = K, B = PalBase.isleta.BOT;
  let on = false, est = '', txt = '', bot = [], tema = 0, cierraT = 0, voz = false, turno = 0, nivel = [];
  const caja = $('mini'), q = s => caja.querySelector(s);
  caja.innerHTML = '<div class="miv"></div><div class="mib" role="dialog" aria-label="Pregúntale a Pal"><div class="mih"><div class="mir" aria-live="polite"></div></div><div class="mie"><button class="mip" data-mi="pal" aria-label="Abrir la charla con Pal"></button><div class="mio"><i></i><i></i><i></i><i></i><i></i></div><input id="mq" type="text" autocomplete="off" spellcheck="false" enterkeyhint="send" maxlength="1500" aria-label="Pregúntale a Pal" placeholder="Pregúntame algo"><button class="mim" data-mi="mic" aria-label="Hablar">' + ico('mic') + '</button><button class="mis" data-mi="env" aria-label="Enviar">' + ico('env') + '</button></div></div>';
  const mq = $('mq');
  const cara = () => { const h = face(est === 'piensa' ? 'serio' : est === 'mal' ? 'triste' : est === 'oye' || est === 'listo' ? 'feliz' : 'bien', null, 'mi'); const e = q('.mip'); if (e._h !== h) { e._h = h; e.innerHTML = h; } };
  // la caja crece y encoge siguiendo a lo que lleva dentro
  function alto() { const h = q('.mih'), r = q('.mir'), a = Math.min(r.scrollHeight, h._m || 170); h.style.height = (r.innerHTML ? a : 0) + 'px'; r.style.maxHeight = (h._m || 170) + 'px'; }
  function pinta() {
    if (!on) return; const r = q('.mir'), t = est === 'piensa' ? '<div class="mid"><i></i><i></i><i></i></div>' : txt ? '<div class="mit' + (txt.length < 34 ? ' gr2' : '') + '">' + txt + '</div>' : '';
    r.innerHTML = t + (bot.length ? '<div class="mbs">' + bot.map((b, i) => '<button data-mb="' + i + '"' + (i ? '' : ' class="pri"') + '>' + (b[2] ? ico(b[2]) : '') + '<span>' + esc(b[0]) + '</span></button>').join('') + '</div>' : ''); r.scrollTop = 0;
    caja.className = 'fill e-' + (est || 'nada') + (mq.value.trim() ? ' con' : '') + (document.activeElement === mq ? ' e-tec' : ''); cara(); alto(); setTimeout(alto, 60);
  }
  const pon = (e, t, b) => { est = e; txt = t || ''; bot = b || []; pinta(); };
  const limpio = t => esc(String(t).replace(/\[\[[^\]]*\]\]/g, '').trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^[*-] /gm, '· ').replace(/\n+/g, '<br>');

  function abre(x, y, modo) {
    if (on) { if (modo !== 'escribe') habla(); return; } if (K.no()) return;
    on = true; clearTimeout(cierraT); turno++; mq.value = ''; caja.hidden = false; const b = q('.mib'), W = K.OW();
    b.style.setProperty('--ox', Math.round((x == null ? W / 2 : x) - W / 2) + 'px'); b.style.setProperty('--oy', Math.round(y == null ? 40 : Math.min(60, y - K.OH() + 90)) + 'px');
    b.classList.remove('nace'); b.offsetWidth; if (!quieto()) b.classList.add('nace'); vib(18); K.son('toque');
    q('.mih')._m = Math.max(90, Math.min(220, K.OH() - 170)); pon('', '', []); if (!S.isl.v) { S.isl.v = 1; K.save(true); }
    if (N) N.ia('state', ''); modo = modo || S.isl.m; if (modo === 'voz') habla(); else escribe();
  }
  function cierra(ya) {
    if (!on) return; on = false; turno++; clearTimeout(cierraT); K.calla(); mq.blur(); caja.classList.add('e-sale'); const f = () => { if (on) return; caja.hidden = true; caja.className = 'fill'; q('.mir').innerHTML = ''; if (PANEL && N) N.panelClosed(); };
    if (ya || quieto()) f(); else setTimeout(f, 190);
  }
  const escribe = () => { if (est === 'oye') K.calla(); pon('', '', K.suger().map(s => [s, () => pide(s)])); mq.focus(); pinta(); };
  function habla() { mq.blur(); const r = K.escucha(); if (r === 1) { nivel = []; pon('oye', 'Te escucho', []); } else if (r === -2) pon('mal', 'Para oírte me falta el micrófono.', [['Dar permiso', () => { cierra(1); K.fuera('micro'); }, 'mic'], ['Escribir', escribe]]); else if (r === 0) pon('', 'Cuando me des permiso te escucho.', []); else escribe(); }
  // lo que va oyendo, y lo alto que hablas
  function oye(t) { if (on) { txt = t ? esc(t) : 'Te escucho'; est = 'oye'; pinta(); } }
  function fuerza(n) { if (!on || est !== 'oye') return; nivel = nivel.concat(Math.max(0, Math.min(1, n))).slice(-5); [].forEach.call(q('.mio').children, (e, i) => { e.style.transform = 'scaleY(' + (.24 + (nivel[(i * 2) % 5] || 0) * .76 * [.6, .85, 1, .8, .55][i]).toFixed(2) + ')'; }); }
  function dicho(t) { if (!on) return; t = String(t).trim(); if (!t) return sordo('No te he pillado'); voz = true; pide(t); voz = false; }
  function sordo(t) { if (on) pon('mal', esc(t), [['Otra vez', habla, 'mic'], ['Escribir', escribe]]); }

  const hecho = (t, ms) => { pon('listo', limpio(t), []); K.dice(t, voz); const n = turno; clearTimeout(cierraT); cierraT = setTimeout(() => { if (on && n === turno && est === 'listo' && document.activeElement !== mq) cierra(); }, ms || 2600); };
  // hace lo que está claro, propone lo que molesta a alguien y lo demás lo contesta Pal
  function pide(t, ya) {
    t = String(t).trim().slice(0, 1500); if (!t || !on) return; const habl = voz, n = ++turno; clearTimeout(cierraT); mq.value = ''; mq.blur(); const en = PalBase.idioma.entra(t.replace(/[.!]+$/, ''));
    if (!ya && K.espera(en, () => { if (on && turno === n) { voz = habl; pide(t, 1); voz = false; } })) return pon('piensa');
    const R = K.pide(en), r = R[0], c = r && K.clara(r, en);
    if (r && r[6]) { hecho(r[6], 6000); if (r[3]) { bot = [['Abrir', () => { cierra(1); r[3](); }]]; pinta(); } return; }
    if (c) { const lejos = r[5] || r[0] === 'dos'; if (lejos) { cierra(1); return r[3](); } if (r[0] !== 'calc' && r[0] !== 'size' && r[3]) r[3](); return hecho(c === 'Hecho' ? r[1] : c, r[0] === 'calc' || r[0] === 'size' ? 6000 : 0); }
    const P = R.filter(x => x[3] && x[0] !== 'web' && x[0] !== 'ia').slice(0, 3);
    if (P.length) { pon('listo', P[0][0] === 'phone' || P[0][0] === 'msg' ? 'Toca tú y lo hago' : '¿Esto?', P.map(x => [x[1], () => { cierra(1); x[3](); }, PalBase.ico(x[0]).indexOf('undefined') < 0 ? x[0] : ''])); return K.dice('Toca tú y lo hago', voz); }
    pon('piensa'); K.preg(t, habl);
  }
  // Pal ha contestado (o no ha podido)
  function llega(m, ordenes) {
    if (!on || est !== 'piensa') return; const u = K.ultima();
    pon(m.mal ? 'mal' : 'listo', limpio(m.t), ordenes.map(o => [o[0], () => { cierra(1); o[1](); }]).concat(m.mal || m.corto ? [['Buscarlo', () => { cierra(1); K.web(u); }, 'web']] : [], [['Seguir la charla', () => { cierra(1); K.charla(); }]]));
  }

  caja.addEventListener('click', e => {
    if (e.target.closest('.miv')) return cierra(); const b = e.target.closest('button'); if (!b) return; vib(8); const D = b.dataset;
    if (D.mb) { const x = bot[+D.mb]; if (x) x[1](); } else if (D.mi === 'mic') habla(); else if (D.mi === 'env') pide(mq.value); else if (D.mi === 'pal') { cierra(1); K.charla(); }
  });
  mq.addEventListener('input', () => { clearTimeout(cierraT); caja.classList.toggle('con', !!mq.value.trim()); });
  mq.addEventListener('focus', () => { clearTimeout(cierraT); if (est === 'oye') { K.para(); est = ''; txt = ''; } if (on) pinta(); }); mq.addEventListener('blur', () => setTimeout(() => { if (on) pinta(); }, 80));
  mq.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); pide(mq.value); } else if (e.key === 'Escape') cierra(); });

  // ---- el botón: mantenerlo la abre. Soltar no la calla, como en los demás asistentes
  if (!PANEL) {
    const D = document; let t = 0, X = 0, Y = 0, fin = 0, man = false;
    const mio = e => { const s = B[S.isl.b]; return s && s[1] && e.target.closest(s[1]); };
    D.addEventListener('pointerdown', e => { clearTimeout(t); man = false; if (on || K.no() || !mio(e)) return; const p = K.loc(e); X = e.clientX; Y = e.clientY; t = setTimeout(() => { man = true; fin = Date.now(); abre(p.x, p.y); }, 420); }, true);
    D.addEventListener('pointermove', e => { if (Math.abs(e.clientX - X) + Math.abs(e.clientY - Y) > 12) clearTimeout(t); }, true);
    const f = () => { clearTimeout(t); if (man) { man = false; fin = Date.now(); } }; D.addEventListener('pointerup', f, true); D.addEventListener('pointercancel', f, true);
    D.addEventListener('click', e => { if (Date.now() - fin < 350 && !e.target.closest('#mini .mib')) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  return { abre, cierra, oye, fuerza, dicho, sordo, llega, on: () => on, pide, habla };
};
// los botones que se pueden elegir: nombre, dónde está dentro de PalOS e icono
PalBase.isleta.BOT = { home: ['Inicio', '[data-nb="home"]', 'home'], back: ['Atrás', '[data-nb="back"]', 'back'], rec: ['Recientes', '[data-nb="rec"]', 'rec'], lupa: ['Pídeme algo', '[data-l="cmd"]', 'lupa'], tab: ['Pestaña', '#grip', 'panel'], up: ['Volumen +', '', 'vol'], down: ['Volumen −', '', 'vol'], no: ['Ninguno', '', 'x'] };
