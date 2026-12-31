// Enlace: el Armpal conectado a otro aparato por Bluetooth. De momento hace de teclado; cada función nueva es una línea más en FUN.
// El ordenador recibe teclas, no letras: qué letra sale lo decide el idioma de SU teclado, por eso hay que saber cuál es (MAPA).
PalBase.enlace = K => {
const { N, S, esc, ico, toast, save, pane, draw, vib, z, mov } = K, t = s => PalBase.idioma.t(s);
let E = { st: 'busca' }, modo = '', tic = 0, F = null, KB = null, mods = 0, demo = '', nuevoT = 0, viene = '', pend = '', iba = false, desde = 0, hecho = '';

// ---------------------------------------------------------------- de letra a tecla: [mayús 2 o AltGr 40, código]. Con tres datos, antes va un acento suelto
const MAPA = (() => {
  const base = {}, H = n => ('0' + n.toString(16)).slice(-2); 'abcdefghijklmnopqrstuvwxyz'.split('').forEach((c, i) => { base[c] = [0, 4 + i]; base[c.toUpperCase()] = [2, 4 + i]; }); '1234567890'.split('').forEach((c, i) => { base[c] = [0, 0x1e + i]; }); base[' '] = [0, 0x2c]; base['\n'] = [0, 0x28]; base['\t'] = [0, 0x2b];
  const arma = (n, s, a) => { const o = Object.assign({}, base); [[n, 0], [s, 2], [a, 0x40]].forEach(p => Object.keys(p[0]).forEach(k => k.split('').forEach((c, i) => { o[c] = [p[1], p[0][k] + i]; }))); return o; };
  const es = arma({ "'": 0x2d, '¡': 0x2e, '+': 0x30, 'ç': 0x31, 'ñ': 0x33, 'º': 0x35, ',.-': 0x36, '<': 0x64 }, { '!"·$%&/()=': 0x1e, '?¿': 0x2d, '*': 0x30, 'Ç': 0x31, 'Ñ': 0x33, 'ª': 0x35, ';:_': 0x36, '>': 0x64 }, { '|@#': 0x1e, '€¬': 0x22, '[]}': 0x2f, '{': 0x34, '\\': 0x35 });
  // acentos: la tecla del acento y luego la letra, o espacio si va solo
  const AC = { '\u0301': [0, 0x34], '\u0308': [2, 0x34], '\u0300': [0, 0x2f], '\u0302': [2, 0x2f] }; 'aeiouAEIOU'.split('').forEach(c => Object.keys(AC).forEach(a => { const x = (c + a).normalize('NFC'); if (x.length === 1) es[x] = [AC[a], es[c]]; }));
  [['´', [0, 0x34]], ['¨', [2, 0x34]], ['`', [0, 0x2f]], ['^', [2, 0x2f]], ['~', [0x40, 0x21]]].forEach(x => { es[x[0]] = [x[1], [0, 0x2c]]; });
  const us = arma({ '-=[]\\': 0x2d, ";'`,./": 0x33 }, { '!@#$%^&*()': 0x1e, '_+{}|': 0x2d, ':"~<>?': 0x33 }, {});
  return { es, us, H };
})();
const IGUAL = { '…': '...', '“': '"', '”': '"', '„': '"', '«': '"', '»': '"', '‘': "'", '’': "'", '–': '-', '—': '-', '•': '-' }, MAC = { es: 'Español', us: 'Inglés (EE. UU.)' };
const dis = () => MAPA[S.enl] && S.enl !== 'H' ? S.enl : /^es/.test(PalBase.idioma.L) ? 'es' : 'us';
/** Texto → «mm-kk,mm-kk…». `m`: Ctrl, Alt… puestos. Devuelve también lo que ese teclado no tiene. */
function teclas(s, d, m) {
  const M = MAPA[d], R = [], no = [], H = MAPA.H, pon = k => R.push(H(k[0] | (m || 0)) + '-' + H(k[1]));
  Array.from(s).forEach(c => (IGUAL[c] && !M[c] ? IGUAL[c] : c).split(/(?:)/u).forEach(x => { let k = M[x]; if (!k) { const l = x.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (l !== x && M[l]) { k = M[l]; no.push(x); } else return void no.push(x); } if (Array.isArray(k[0])) k.forEach(pon); else pon(k); }));
  return { t: R.join(','), no };
}

// ---------------------------------------------------------------- el aparato
const orden = (op, a) => { if (!N) return simula(op, a); if (!N.enlace) return { st: 'no' }; try { return JSON.parse(N.enlace(op, a || '')); } catch (e) { return { st: 'no' }; } };
let dE = { st: 'listo', l: [{ n: 'Portátil de ejemplo', pc: true }, { n: 'Tele del salón' }] };
function simula(op, a) { if (op === 'prueba') { dE.p = 'va'; setTimeout(() => { dE.p = 'bien'; dE.ms = 38; }, 700); } if (op === 'con') { dE = Object.assign({}, dE, { st: 'espera' }); setTimeout(() => { if (dE.st === 'espera') dE = Object.assign({}, dE, { st: 'con', n: dE.l[+a].n }); }, 900); } if (op === 'suelta' || op === 'sal') dE = Object.assign({}, dE, { st: 'listo', n: '' }); return Object.assign({}, dE); }
const firma = e => JSON.stringify([e.st, e.n, e.l, e.p, e.ms, e.luz]);
function mira() {
  if (!pane('enl')) return sal(); const era = firma(E); E = orden('mira'); if (E.st === 'con') { nuevoT = 0; if (!desde) desde = Date.now(); if (pend) { modo = pend; pend = viene = ''; vib(20); return draw('enl'); } } else desde = 0;
  if (E.st === 'espera') iba = true; else if (iba) { iba = false; if (E.st === 'listo') { pend = viene = ''; toast('No se ha podido conectar'); } }
  if (E.st !== 'con' && modo) { modo = ''; KB = null; mods = 0; toast('Se ha desconectado'); }
  if (firma(E) !== era) { if (E.st === 'con' && JSON.parse(era)[0] !== 'con') vib(20); if (modo !== 'tec') draw('enl'); }
}
function entra() { modo = ''; pend = viene = hecho = ''; iba = false; desde = 0; mods = 0; demo = ''; nuevoT = 0; E = orden('entra'); clearInterval(tic); tic = setInterval(mira, 800); }
// al salir se corta: el ordenador no se queda enganchado a un teclado que nadie ve
function sal() { clearInterval(tic); tic = 0; if (KB || modo) { modo = ''; KB = null; } mods = 0; orden('sal'); E = { st: 'busca' }; }

const FUN = [['tec', 'tec', 'Teclado', 'Escribe en él desde el brazo'], ['lec', 'lect', 'Lector', 'Mira si funciona y manéjalo aunque no se vea nada'], ['nada', 'fwd', 'Seguir normal', 'Lo dejas conectado y ya está']];
const modos = n => '<div class="vv-enc"><i></i><div><small>Conectado a</small><strong>' + esc(n) + '</strong></div>' + (E.st === 'con' ? z('en:suelta', 'Desconectar', 'pil') : '') + '</div><div class="vv-enf" role="group" aria-label="Elegir modo">' + FUN.map(f => '<button data-z="en:' + f[0] + '"><i>' + ico(f[1]) + '</i><b>' + f[2] + '</b><small>' + f[3] + '</small></button>').join('') + '</div><h2>Al conectar</h2>' + '<button class="row' + (S.enq === false ? '' : ' on') + '" role="switch" aria-checked="' + (S.enq !== false) + '" data-z="en:pre"><span>Preguntar qué modo quieres<small>Sale solo cuando se conecta un ordenador o una tele</small></span><i class="sw"></i></button>';
const cara = (c, a, b, m) => '<div class="vv-enh">' + K.face(c, null, 'en') + '<div><strong>' + a + '</strong><p>' + b + '</p>' + (m || '') + '</div></div>';
function V() {
  if (modo === 'tec') return teclado(); if (modo === 'lec') return lector(); const st = E.st; if (viene && (st === 'busca' || st === 'listo')) return modos(viene);
  if (st === 'no') return cara('triste', 'Este móvil no puede', 'Le falta la parte de Bluetooth que hace de teclado. Hace falta Android 9 y que la marca la haya dejado puesta.');
  if (st === 'off') return cara('sueño', 'Bluetooth apagado', 'Enciéndelo para conectar el Armpal a tu ordenador.', '<button class="big" data-z="en:enciende">Encender Bluetooth</button>');
  if (st === 'con') return modos(E.n || '') + K.fila('en:dis', 'Idioma de su teclado', 'Si salen símbolos cambiados, prueba el otro', MAC[dis()]);
  if (st === 'espera') return cara('serio', 'Conectando…', 'Si el otro te pregunta, dile que sí.', '<button class="pil" data-z="en:suelta">Cancelar</button>');
  if (st === 'busca') return cara('bien', 'Preparando…', 'Un segundo.');
  const L = E.l || [];
  return cara(nuevoT ? 'feliz' : 'bien', nuevoT ? 'Búscame desde el otro' : 'Conecta el Armpal', nuevoT ? 'En el ordenador: Bluetooth, añadir dispositivo y elige «' + esc(E.yo || 'Armpal') + '».' : 'A un ordenador, una tele o una tablet. Aquí no se instala nada, ni allí tampoco.', '<button class="big" data-z="en:nuevo">' + (nuevoT ? 'Otra vez visible' : 'Aparato nuevo') + '</button>') +
    (L.length ? '<h2>Los que ya conoces</h2>' + L.map((x, i) => K.fila('en:con-' + i, esc(x.n), x.pc ? 'Ordenador' : 'Bluetooth', 'Conectar')).join('') + '<p><small>Si uno no conecta, quítalo del Bluetooth de los dos y vuelve a añadirlo con PalOS abierto aquí.</small></p>' : '');
}

// ---------------------------------------------------------------- el lector: qué se sabe del otro sin instalarle nada, y órdenes a ciegas
// La prueba de vida: se le da a Bloq Mayús y se espera a que él diga que la luz ha cambiado. Eso lo contesta el sistema, no la pantalla.
const CIEGO = [
  ['desp', 'Despertar', 'Por si solo está dormido', () => manda('02-00')],
  ['img', 'Reiniciar la imagen', 'Windows vuelve a arrancar la gráfica. Si pita, está vivo', () => manda('0b-05')],
  ['pant', 'Cambiar de pantalla', 'Windows: pasa a la siguiente opción de proyectar', () => { manda('08-13'); setTimeout(() => manda('00-51'), 700); setTimeout(() => manda('00-28'), 1100); }],
  ['voz', 'Que lea en voz alta', 'Enciende o apaga el Narrador de Windows: te dice lo que hay en pantalla', () => manda('09-28')],
  ['rein', 'Reiniciarlo', 'Windows, con la sesión abierta. Tarda 15 segundos', () => corre('shutdown /r /t 15'), 1],
  ['apag', 'Apagarlo', 'Windows, con la sesión abierta. Tarda 15 segundos', () => corre('shutdown /s /t 15'), 1]];
const corre = s => { const con = E.n; manda('08-15'); setTimeout(() => { if (E.st === 'con' && E.n === con && modo === 'lec') manda(teclas(s + '\n', dis(), 0).t); }, 900); };
const dato = (a, b, m) => '<div class="' + (m || '') + '"><small>' + a + '</small><b>' + b + '</b></div>';
function lector() {
  const p = E.p, l = E.luz, min = desde ? Math.floor((Date.now() - desde) / 60000) : 0;
  return '<div class="vv-enl"><div class="vv-end">' + dato('Conectado hace', min + ' min', 'bi') + dato('Sistema', p === 'va' ? 'Probando…' : p === 'bien' ? 'Responde' : p === 'mal' ? 'No contesta' : 'Sin probar', p === 'bien' ? 'bi' : p === 'mal' ? 'ma' : '') + dato('Tarda', p === 'bien' ? E.ms + ' ms' : '–') + dato('Bloq Mayús', l == null || l < 0 ? '–' : l & 2 ? 'Puesto' : 'Quitado') + '</div>' +
    '<p>' + (p === 'bien' ? 'Está encendido y su sistema funciona. Si no ves nada, mira la pantalla, el cable o la gráfica.' : p === 'mal' ? 'El Bluetooth va, pero el sistema no ha contestado. Puede estar colgado, o ser de los que no contestan a esto, como muchas teles.' : 'Prueba si responde. No hace falta que se vea nada en su pantalla.') + '</p>' + z('en:prueba', p === 'va' ? 'Probando…' : '¿Está vivo?', 'big') +
    '<h2>Manejarlo a ciegas</h2>' + CIEGO.map(c => K.fila('en:c-' + c[0], c[1], c[2], hecho === c[0] ? c[4] ? 'Toca otra vez' : 'Enviado' : '')).join('') + K.fila('en:tec', 'Escribir', 'Abre el teclado', '') + K.fila('en:dis', 'Idioma de su teclado', 'Si salen símbolos cambiados, prueba el otro', MAC[dis()]) + '</div>';
}

// ---------------------------------------------------------------- el teclado
const EXTRA = [['esc', 'Esc', 0x29], ['tab', 'Tab', 0x2b], ['ctrl', 'Ctrl', 0, 1], ['may', 'Mayús', 0, 2], ['alt', 'Alt', 0, 4], ['win', 'Win', 0, 8], ['supr', 'Supr', 0x4c], ['iz', '←', 0x50], ['ab', '↓', 0x51], ['ar', '↑', 0x52], ['de', '→', 0x4f]];
const extra = () => EXTRA.map(x => '<button data-z="en:x-' + x[0] + '"' + (x[3] ? ' aria-pressed="' + !!(mods & x[3]) + '"' : '') + '>' + x[1] + '</button>').join('');
const teclado = () => '<div class="vv-ent"><div class="vv-enx">' + extra() + '</div><div class="vv-enk"></div></div>';
const manda = s => { if (!s) return; if (!N) return; N.enlace('tec', s); };
const suelta = () => { if (!mods) return; mods = 0; const x = pane('enl') && pane('enl').querySelector('.vv-enx'); if (x) x.innerHTML = extra(); };
function codigo(k, n) { const H = MAPA.H, s = []; for (let i = 0; i < Math.min(n || 1, 60); i++) s.push(H(mods) + '-' + H(k)); manda(s.join(',')); suelta(); }
let avisado = 0;
function escribe(s) { const m = mods; /* con Ctrl puesto cuenta la tecla, no la mayúscula */ if (m) s = s.trim().toLowerCase() || s; const r = teclas(m && s.length > 1 ? s[0] : s, dis(), m); manda(r.t); suelta(); if (!N) pinta(demo = (demo + s).slice(-60)); if (r.no.length && Date.now() - avisado > 6000) { avisado = Date.now(); toast(/[a-zñ]/i.test(r.no.join('').normalize('NFD')) ? 'Ese teclado no tiene ñ ni tildes' : 'Eso no se puede escribir en un ordenador'); } }
const pinta = s => { const h = pane('enl') && pane('enl').parentNode.querySelector('h1'); if (h) h.textContent = s || t('Teclado'); };
function monta(v) { if (modo === 'lec') { const h = v.parentNode.querySelector('h1'); if (h) h.textContent = E.n || t('Lector'); }
  if (modo !== 'tec') { v.classList.remove('vv-entc'); return; } v.classList.add('vv-entc'); pinta(N ? E.n : demo); const e = v.querySelector('.vv-enk'); mods = 0;
  // el teclado mide en su sitio; el dedo, en la pantalla entera
  const loc = x => { let p = K.loc(x), X = 0, Y = 0, q = e.offsetParent; const os = document.getElementById('os'); while (q && q !== os) { X += q.offsetLeft - q.scrollLeft; Y += q.offsetTop - q.scrollTop; q = q.offsetParent; } return { x: p.x - X, y: p.y - Y }; };
  KB = PalBase.teclado(e, { txt: escribe, borra: n => { codigo(0x2a, n); if (!N) pinta(demo = demo.slice(0, Math.max(0, demo.length - n))); }, entra: () => { codigo(0x28); if (!N) pinta(demo = ''); }, mueve: d => codigo(d < 0 ? 0x50 : 0x4f, Math.abs(d)), clips: () => [], pega: () => '', son: k => K.suena(k, .8), vib, lado: () => S.ka, cambia: () => { S.ka = { A: 'R', R: 'L', L: 'A' }[S.ka] || 'A'; save(true); }, cierra: () => { modo = ''; KB = null; draw('enl'); }, loc });
  KB.abre({ nomay: true }, '');
}
function click(x) {
  const i = x.indexOf('-'), k = i < 0 ? x : x.slice(0, i), a = i < 0 ? '' : x.slice(i + 1); vib(8);
  if (k === 'x') { const e = EXTRA.filter(q => q[0] === a)[0]; if (!e) return; if (e[3]) { mods ^= e[3]; pane('enl').querySelector('.vv-enx').innerHTML = extra(); return; } K.suena('tecla', .8); return codigo(e[2]); }
  if (k === 'nada') return K.home(); if (k === 'pre') { S.enq = S.enq === false; save(true); return draw('enl'); }
  if (k === 'tec' || k === 'lec') { hecho = ''; if (E.st === 'con') { modo = k; return draw('enl'); } const i = (E.l || []).map(q => q.n).indexOf(viene); if (i < 0) return toast('Un segundo, que aún me estoy preparando'); pend = k; iba = true; E = orden('con', i); return draw('enl'); }
  if (k === 'c') { const c = CIEGO.filter(q => q[0] === a)[0]; if (!c || E.st !== 'con') return; if (c[4] && hecho !== a) { hecho = a; return draw('enl'); } hecho = c[4] ? '' : a; c[3](); if (c[4]) toast('Enviado'); return draw('enl'); } if (k === 'dis') { S.enl = dis() === 'es' ? 'us' : 'es'; save(true); return draw('enl'); }
  if (k === 'nuevo') { nuevoT = 1; if (!N) toast('En el móvil pide permiso para que lo encuentren'); orden('visible'); return draw('enl'); }
  E = orden(k, a); draw('enl');
}
// se ha conectado un ordenador o una tele: se pregunta, si no estás con otra cosa
const llega = n => { if (S.enq === false || pane('enl')) return; if (K.cur() || K.ocupa()) return toast('Conectado a ' + n); K.go('enl'); viene = String(n); draw('enl'); };
return { V, click, monta, entra, llega, atras: () => { if (modo && pane('enl')) { modo = ''; KB = null; draw('enl'); return true; } return false; }, teclas, vivo: () => E.st === 'con' ? E.n : '' };
};
