// Enlace: el Armpal conectado a otro aparato por Bluetooth. De momento hace de teclado; cada función nueva es una línea más en FUN.
// El ordenador recibe teclas, no letras: qué letra sale lo decide el idioma de SU teclado, por eso hay que saber cuál es (MAPA).
PalBase.enlace = K => {
const { N, S, esc, ico, toast, save, pane, draw, vib, z, mov } = K, t = s => PalBase.idioma.t(s);
let E = { st: 'busca' }, modo = '', tic = 0, F = null, KB = null, mods = 0, demo = '', nuevoT = 0, deMan = '', viene = '', pend = '', iba = false, desde = 0, hecho = '', PT = { st: 'busca' }, panOn = false, codV = '', dirV = '', masD = false, giro = 0, ojo = 0, via = '', paso = 0, der = false, clave = '';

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
let dE = { st: 'listo', l: [{ n: 'Portátil de ejemplo', pc: true }, { n: 'Tele del salón' }, { n: 'Móvil de ejemplo' }] };
function simula(op, a) { if (op === 'prueba') { dE.p = 'va'; setTimeout(() => { dE.p = 'bien'; dE.ms = 38; }, 700); } if (op === 'con') { dE = Object.assign({}, dE, { st: 'espera' }); setTimeout(() => { if (dE.st === 'espera') dE = Object.assign({}, dE, { st: 'con', n: dE.l[+a].n, pc: !!dE.l[+a].pc }); }, 900); } if (op === 'suelta' || op === 'sal') dE = Object.assign({}, dE, { st: 'listo', n: '' }); return Object.assign({}, dE); }
const firma = e => JSON.stringify([e.st, e.n, e.l, e.p, e.ms, e.luz]);
function mira() {
  if (!pane('enl')) return sal(); const era = firma(E); E = orden('mira'); if (E.st === 'con') { nuevoT = 0; if (!desde) desde = Date.now(); if (pend) { modo = pend; pend = viene = ''; vib(20); return draw('enl'); } } else desde = 0;
  if (E.st === 'espera') iba = true; else if (iba) { iba = false; if (E.st === 'listo') { pend = viene = ''; toast('No se ha podido conectar'); } }
  if (panOn) { const e = PT; PT = pan('mira'); const q = o => JSON.stringify([o.st, o.mal, o.par, o.con, o.viva, o.sab, o.cab, o.pc]); if (q(e) !== q(PT)) { if (PT.mal && PT.via) via = PT.via; if (e.st === 'con' && PT.st !== 'con' || e.cab !== PT.cab && via === 'cable') paso = 0; if (modo === 'tec' && PT.st !== 'con' && E.st !== 'con') { modo = 'pan'; deMan = ''; KB = null; mods = 0; } if (e.st !== PT.st && PT.st === 'con') vib(20); if (modo === 'pan') { const i = document.activeElement; if (e.st === PT.st && e.mal === PT.mal && i && i.closest && i.closest('.vv-ens')) puntos(); else draw('enl'); } } return; }
  if (E.st !== 'con' && modo) { modo = deMan = ''; KB = null; mods = 0; toast('Se ha desconectado'); }
  if (firma(E) !== era) { if (E.st === 'con' && JSON.parse(era)[0] !== 'con') vib(20); if (modo !== 'tec' && modo !== 'man') draw('enl'); }
}
function entra() { modo = ''; pend = viene = hecho = ''; iba = false; desde = 0; mods = 0; demo = ''; nuevoT = 0; E = orden('entra'); clearInterval(tic); tic = setInterval(mira, 800); }
// al salir se corta: el ordenador no se queda enganchado a un teclado que nadie ve
function sal() { clearInterval(tic); tic = 0; if (KB || modo) { modo = ''; KB = null; } deMan = ''; mods = 0; if (panOn) apagaPan(); orden('sal'); E = { st: 'busca' }; }

const FUNES = () => [E.pc ? ['man', 'raton', 'Control', 'Manéjalo entero con el dedo'] : ['pan', 'movil', 'Control', 'Mira su pantalla y tócala'], ['tec', 'tec', 'Teclado', 'Escribe en él desde el brazo'], ['lec', 'lect', 'Lector', 'Mira si funciona y manéjalo aunque no se vea nada'], ['nada', 'fwd', 'Seguir normal', 'Lo dejas conectado y ya está']];
const modos = n => '<div class="vv-enc"><i></i><div><small>Conectado a</small><strong>' + esc(n) + '</strong></div>' + (E.st === 'con' ? z('en:suelta', 'Desconectar', 'pil') : '') + '</div><div class="vv-enf" role="group" aria-label="Elegir modo">' + FUNES().map(f => '<button data-z="en:' + f[0] + '"><i>' + ico(f[1]) + '</i><b>' + f[2] + '</b><small>' + f[3] + '</small></button>').join('') + '</div><h2>Al conectar</h2>' + '<button class="row' + (S.enq === false ? '' : ' on') + '" role="switch" aria-checked="' + (S.enq !== false) + '" data-z="en:pre"><span>Preguntar qué modo quieres<small>Sale solo cuando se conecta un ordenador o una tele</small></span><i class="sw"></i></button>';
const cara = (c, a, b, m) => '<div class="vv-enh">' + K.face(c, null, 'en') + '<div><strong>' + a + '</strong><p>' + b + '</p>' + (m || '') + '</div></div>';
const VER = '<button class="pil" data-z="en:pan">Ver y tocar otro aparato</button>';
function V() {
  if (modo === 'tec') return teclado(); if (modo === 'man') return control(); if (modo === 'pan') return pantalla(); if (modo === 'lec') return lector(); const st = E.st; if (viene && (st === 'busca' || st === 'listo')) return modos(viene);
  if (st === 'no') return cara('triste', 'Este móvil no puede', 'Le falta la parte de Bluetooth que hace de teclado. Hace falta Android 9 y que la marca la haya dejado puesta.', VER);
  if (st === 'off') return cara('sueño', 'Bluetooth apagado', 'Enciéndelo para conectar el Armpal a tu ordenador.', '<button class="big" data-z="en:enciende">Encender Bluetooth</button>' + VER);
  if (st === 'con') return modos(E.n || '') + K.fila('en:dis', 'Idioma de su teclado', 'Si salen símbolos cambiados, prueba el otro', MAC[dis()]);
  if (st === 'espera') return cara('serio', 'Conectando…', 'Si el otro te pregunta, dile que sí.', '<button class="pil" data-z="en:suelta">Cancelar</button>');
  if (st === 'busca') return cara('bien', 'Preparando…', 'Un segundo.');
  const L = E.l || [];
  return cara(nuevoT ? 'feliz' : 'bien', nuevoT ? 'Búscame desde el otro' : 'Conecta el Armpal', nuevoT ? 'En el ordenador: Bluetooth, añadir dispositivo y elige «' + esc(E.yo || 'Armpal') + '».' : 'A un ordenador, una tele o una tablet. Aquí no se instala nada, ni allí tampoco.', '<button class="big" data-z="en:nuevo">' + (nuevoT ? 'Otra vez visible' : 'Aparato nuevo') + '</button>' + VER) +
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
// en un móvil no valen los atajos de Windows
const CIEGOM = [
  ['pow', 'Encender o apagar la pantalla', 'Como darle a su botón', () => boton('30')],
  ['ini', 'Ir al inicio', 'Sale de lo que haya abierto', () => boton('223')],
  ['sub', 'Subir el volumen', 'Si suena o vibra, está vivo', () => boton('e9')],
  ['mus', 'Poner o parar la música', 'Si suena, lo que falla es la pantalla', () => boton('cd')]];
const ciego = () => E.pc ? CIEGO : CIEGOM, boton = k => { if (N) N.enlace('boton', k); };
const corre = s => { const con = E.n; manda('08-15'); setTimeout(() => { if (E.st === 'con' && E.n === con && modo === 'lec') manda(teclas(s + '\n', dis(), 0).t); }, 900); };
const dato = (a, b, m) => '<div class="' + (m || '') + '"><small>' + a + '</small><b>' + b + '</b></div>';
function lector() {
  const p = E.p, l = E.luz, min = desde ? Math.floor((Date.now() - desde) / 60000) : 0;
  return '<div class="vv-enl"><div class="vv-end">' + dato('Conectado hace', min + ' min', 'bi') + dato('Sistema', p === 'va' ? 'Probando…' : p === 'bien' ? 'Responde' : p === 'mal' ? 'No contesta' : 'Sin probar', p === 'bien' ? 'bi' : p === 'mal' ? 'ma' : '') + dato('Tarda', p === 'bien' ? E.ms + ' ms' : '–') + dato('Bloq Mayús', l == null || l < 0 ? '–' : l & 2 ? 'Puesto' : 'Quitado') + '</div>' +
    '<p>' + (p === 'bien' ? 'Está encendido y su sistema funciona. Si no ves nada, mira la pantalla, el cable o la gráfica.' : p === 'mal' ? 'El Bluetooth va, pero el sistema no ha contestado. Puede estar colgado, o ser de los que no contestan a esto, como muchas teles.' : 'Prueba si responde. No hace falta que se vea nada en su pantalla.') + '</p>' + z('en:prueba', p === 'va' ? 'Probando…' : '¿Está vivo?', 'big') +
    '<h2>Manejarlo a ciegas</h2>' + ciego().map(c => K.fila('en:c-' + c[0], c[1], c[2], hecho === c[0] ? c[4] ? 'Toca otra vez' : 'Enviado' : '')).join('') + K.fila(E.pc ? 'en:man' : 'en:pan', 'Control', E.pc ? 'Panel táctil y botones' : 'Mira su pantalla y tócala', '') + K.fila('en:tec', 'Escribir', E.pc ? 'Abre el teclado' : 'Sirve para meter el PIN', '') + K.fila('en:dis', 'Idioma de su teclado', 'Si salen símbolos cambiados, prueba el otro', MAC[dis()]) + '</div>';
}

// ---------------------------------------------------------------- control: panel táctil a la izquierda, botones donde cae el pulgar
// Un dedo mueve, un toque pulsa, mantener agarra (para deslizar páginas o arrastrar), dos dedos bajan por la página
const BOTM = [['at', 'back', 'Atrás', () => boton('224')], ['in', 'home', 'Inicio', () => boton('223')], ['re', 'rec', 'Recientes', () => boton('1a2')], ['av', 'more', 'Avisos', () => manda('08-11')], ['vb', 'vol', 'Vol. −', () => boton('ea')], ['vs', 'vol', 'Vol. +', () => boton('e9')], ['pl', 'play', 'Música', () => boton('cd')], ['pa', 'apag', 'Pantalla', () => boton('30')]];
const BOTP = [['de', 'more', 'Clic dcho.', () => { raton('2,0,0,0'); raton('0,0,0,0'); }], ['es', 'home', 'Escritorio', () => manda('08-07')], ['ve', 'rec', 'Ventanas', () => manda('08-2b')], ['x', 'x', 'Esc', () => manda('00-29')], ['vb', 'vol', 'Vol. −', () => boton('ea')], ['vs', 'vol', 'Vol. +', () => boton('e9')], ['pl', 'play', 'Música', () => boton('cd')], ['in', 'ok', 'Intro', () => manda('00-28')]];
const botones = () => E.pc ? BOTP : BOTM, raton = s => { if (N) N.enlace('raton', s); };
const control = () => '<div class="vv-enm"><div class="vv-enp" aria-label="Panel táctil"><p>Un dedo mueve y un toque pulsa. Mantén para agarrar. Con dos dedos, bajas.</p><i></i><button data-z="en:tec" aria-label="Teclado">' + ico('tec') + '</button></div><div class="vv-enb">' + botones().map(b => '<button data-z="en:b-' + b[0] + '">' + ico(b[1]) + '<span>' + b[2] + '</span></button>').join('') + '</div></div>';
function panel(v) {
  const el = v.querySelector('.vv-enp'), cur = el.querySelector('i'), D = {}; let n = 0, max = 0, bt = 0, ax = 0, ay = 0, aw = 0, reloj = 0, larga = 0, t0 = 0, lejos = 0, cx = el.clientWidth / 2, cy = el.clientHeight * .74; if (!N) cur.style.display = 'block'; const pinto = () => { if (!N) cur.style.transform = 'translate(' + cx + 'px,' + cy + 'px)' + (bt ? ' scale(.7)' : ''); }; pinto();
  const va = () => { reloj = 0; const x = Math.trunc(ax), y = Math.trunc(ay), w = Math.trunc(aw); ax -= x; ay -= y; aw -= w; if (x || y || w) raton([bt, x, y, w].join()); cx = Math.max(0, Math.min(el.clientWidth - 18, cx + x / 2)); cy = Math.max(0, Math.min(el.clientHeight - 18, cy + y / 2)); pinto(); };
  const pulsa = b => { if (reloj) { clearTimeout(reloj); va(); } bt = b; raton(b + ',0,0,0'); el.classList.toggle('ag', !!b); pinto(); };
  el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.stopPropagation(); if (e.cancelable) e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} const p = K.loc(e); D[e.pointerId] = p; n++; if (n === 1) { max = 1; lejos = 0; t0 = Date.now(); el.classList.add('ya'); clearTimeout(larga); larga = setTimeout(() => { if (n === 1 && max === 1 && lejos < 8) { pulsa(1); vib(18); } }, 380); } else { max = Math.max(max, n); clearTimeout(larga); } });
  el.addEventListener('pointermove', e => { const a = D[e.pointerId]; if (!a) return; const p = K.loc(e), x = p.x - a.x, y = p.y - a.y; a.x = p.x; a.y = p.y; const d = Math.hypot(x, y); lejos += d; if (lejos < 4 && !bt) return; if (lejos >= 8) clearTimeout(larga); if (n > 1) aw += y / 18 / n; else if (max === 1) { /* despacio, fino; deprisa, cruza la pantalla */ const g = 1.3 + Math.min(2.6, d / 7); ax += x * g; ay += y * g; } if (!reloj) reloj = setTimeout(va, 12); });
  const fin = e => { if (!D[e.pointerId]) return; delete D[e.pointerId]; n--; if (n) return; clearTimeout(larga); if (reloj) { clearTimeout(reloj); va(); } if (bt) return pulsa(0); if (e.type === 'pointerup' && lejos < 10 && Date.now() - t0 < 380) { vib(8); if (max === 1) { pulsa(1); pulsa(0); } else if (E.pc) { pulsa(2); pulsa(0); } else boton('224'); } };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); el.addEventListener('lostpointercapture', fin);
}

// ---------------------------------------------------------------- ver y tocar otro móvil: la imagen la pinta Android encima del hueco, y los toques los recoge la página
const pan = (op, a) => { if (!N) return simulaP(op, a); if (!N.pantalla) return { st: 'no' }; try { return JSON.parse(N.pantalla(op, a || '')); } catch (e) { return { st: 'no' }; } };
let dP = { st: 'busca', mal: '', par: true, con: true, sab: false, w: 1080, h: 2340, cab: 'no', dir: '192.168.1.20:41233' };
function simulaP(op, a) {
  const va = (o, st) => { dP.st = st || 'une'; setTimeout(() => { if (dP.st !== 'busca') Object.assign(dP, { st: 'con', viva: true, pc: false }, o); }, 900); };
  if (op === 'cod' || op === 'codir') va({ n: 'SM-A366B', sab: true, via: 'wifi' }, 'empareja'); if (op === 'pc') va({ n: 'PC', pc: true, via: 'pc', pcs: a.split('\n')[0] }); if (op === 'dir' || op === 'entra' && dP.sab) va({ via: 'wifi' }); if (op === 'otra' && via === 'cable') va({ n: 'SM-A366B', via: 'cable' }, 'acepta');
  if (op === 'sal' || op === 'olvida') { dP.st = 'busca'; dP.viva = dP.pc = false; if (op === 'olvida') dP.sab = false; } return Object.assign({}, dP);
}
// qué ha pasado y qué se hace
const MAL = { codigo: ['Ese código no ha valido', 'Cambia cada vez que abres la ventana. Ciérrala, pide otro y mételo.'], nopar: ['No encuentro la ventana del código', 'En el otro móvil, toca Vincular dispositivo con código y déjala abierta. Si ya lo está, copia aquí la dirección que sale debajo.'], red: ['No llego hasta él', 'Mira que los dos estén en la misma WiFi. En las de colegios, hoteles o invitados no se dejan ver entre ellos: comparte internet desde el Armpal y conecta el otro ahí.'],
  nohay: ['No contesta', 'Mira que siga encendida su depuración inalámbrica. Se apaga sola al reiniciarlo o al cambiar de WiFi.'], llave: ['Ya no me reconoce', 'Hay que emparejarlos otra vez con un código nuevo.'], ido: ['Se ha cortado', 'El otro se ha ido, se ha apagado o se ha soltado.'], dir: ['Esa dirección no vale', 'Tiene que ser de tu red, así: 192.168.1.20:37123'], aqui: ['Algo ha fallado en el Armpal', 'Prueba otra vez. Si sigue igual, haz una foto a esta pantalla.'], inseguro: ['Ese móvil no va cifrado', 'Usa la depuración inalámbrica, no la antigua por red.'],
  cable: ['El cable no ha podido', 'Suéltalo y vuelve a ponerlo. Si el otro pregunta algo, toca Permitir.'], clave: ['Esa contraseña no es', 'Es la que pusiste en el programa de VNC, no la de entrar al ordenador.'], seguridad: ['Pide una contraseña de otro tipo', 'En el programa del ordenador elige contraseña VNC.'], novnc: ['Eso no es una pantalla compartida', 'Mira que la dirección sea la del programa de VNC. El puerto suele ser 5900.'], nopc: ['El ordenador no contesta', 'Mira que el programa de VNC esté abierto, que los dos estén en la misma red y que el cortafuegos lo deje pasar.'] };
const BOTW = [['4', 'back', 'Atrás'], ['3', 'home', 'Inicio'], ['187', 'rec', 'Recientes'], ['gi', 're', 'Girar'], ['25', 'vol', 'Vol. −'], ['24', 'vol', 'Vol. +'], ['tec', 'tec', 'Teclado'], ['26', 'apag', 'Pantalla']];
const BOTC = [['der', 'raton', 'Clic dcho'], ['lu', 'lupa', 'Zoom'], ['k-8-0', 'home', 'Inicio'], ['k-4-65289', 'rec', 'Ventanas'], ['k-0-65307', 'undo', 'Esc'], ['k-0-65293', 'ok', 'Intro'], ['k-1-99', 'copia', 'Copiar'], ['tec', 'tec', 'Teclado']];
const veo = () => '<p class="vv-env' + (PT.par ? ' si' : '') + '"><i></i>' + (PT.par ? 'Lo veo. Mete el código' : PT.con ? 'Lo veo, pero no tiene abierta la ventana del código' : 'Aún no lo veo en esta WiFi') + '</p>';
const puntos = () => { const p = pane('enl') && pane('enl').querySelector('.vv-env'); if (p) p.outerHTML = veo(); };
const big = (a, b) => '<button class="big" data-z="en:' + a + '">' + b + '</button>', pil = (a, b) => '<button class="pil" data-z="en:' + a + '">' + b + '</button>';
const paso1 = (n, de, a, b, sig) => '<div class="vv-gua"><div class="vv-gun" aria-label="' + n + '/' + de + '">' + Array.from({ length: de }, (x, i) => '<i class="' + (i < n ? 'si' : '') + '"></i>').join('') + '</div><h2>' + a + '</h2><p>' + b + '</p><div class="vv-gub">' + pil('s-' + (n - 1), 'Atrás') + big('s-' + (n + 1), sig || 'Ya está') + '</div></div>';
const OCULTAS = ['Abre las opciones ocultas', 'En el otro móvil: Ajustes, Acerca del teléfono, Información de software. Toca siete veces <b>Número de compilación</b>. Si ya lo hiciste, pasa al siguiente.'];
const GRIS = '<p><small>¿Sale en gris? En un Samsung, apaga antes el Bloqueador automático: Ajustes, Seguridad y privacidad. Enciéndelo al acabar.</small></p>';
const campo = (id, a, p, v, m) => '<label>' + a + '<input id="' + id + '" autocomplete="off" placeholder="' + p + '" value="' + esc(v) + '" ' + (m || '') + '></label>';
function porCable() {
  const c = PT.cab; if (c === 'nohost') return cara('triste', 'Este Armpal no puede mandar por cable', 'Le falta el USB OTG. Usa la WiFi, que hace lo mismo.', big('v-wifi', 'Por WiFi'));
  if (c === 'reves') return cara('serio', 'El cable está al revés', 'Ahora manda el otro lado. Pon un <b>adaptador OTG</b> micro-USB en el Armpal, y de ahí al otro móvil su cable USB normal. Un cable directo entre los dos no sirve: lo decide el enchufe.', big('v-wifi', 'Ahora mismo, por WiFi'));
  if (c === 'permiso') return cara('serio', 'Dale permiso en el Armpal', 'Lo veo conectado. Android te pregunta si dejas a PalOS usarlo: toca Aceptar.', big('p-otra', 'Volver a preguntar'));
  if (c === 'listo') return cara('serio', 'Conectando…', 'Mira el otro móvil: si pregunta algo, toca Permitir.');
  if (c === 'sindep' || paso) { const n = paso || 1; if (n === 1) return paso1(1, 2, OCULTAS[0], OCULTAS[1]); return paso1(2, 2, 'Enciende la Depuración USB', 'En Ajustes, Opciones de desarrollador, hacia la mitad. Con eso y el cable, sigue solo: cuando el otro pregunte, marca <b>Permitir siempre</b> y toca Permitir.', 'Probar') + GRIS; }
  return cara('bien', 'Enchufa el otro móvil', 'En el Armpal, un <b>adaptador OTG</b> micro-USB. De ahí al otro móvil, su cable USB normal. En cuanto lo vea, sigue solo.', big('s-1', 'Preparar el otro móvil'));
}
function porAire() {
  if (PT.sab && !paso) return cara('bien', 'Buscando tu otro móvil', 'Tiene que estar en la misma WiFi y con la depuración inalámbrica encendida.', big('p-otra', 'Probar otra vez')) + '<div class="vv-ens">' + campo('endir', 'O escribe su dirección y puerto', '192.168.1.20:37123', dirV, 'inputmode="text"') + pil('p-dir', 'Usar esta dirección') + '</div><p><small>Sale en el otro móvil, en Depuración inalámbrica, donde pone dirección IP y puerto.</small></p>' + K.fila('en:s-1', 'Emparejar otro móvil', 'O el mismo, si ya no te reconoce', '') + K.fila('en:p-olvida', 'Olvidar los emparejados', 'Bórralo también en el otro, en Dispositivos vinculados', hecho === 'olv' ? 'Toca otra vez' : '');
  if (paso < 2) return paso1(1, 3, OCULTAS[0], OCULTAS[1]);
  if (paso === 2) return paso1(2, 3, 'Enciende la Depuración inalámbrica', 'En Ajustes, Opciones de desarrollador. Ojo, que al lado está la Depuración USB y no es esa. Los dos móviles, en la misma WiFi.') + GRIS;
  const a = !PT.par || masD; return '<div class="vv-ens vv-gu3"><p>En el otro móvil, toca encima del nombre <b>Depuración inalámbrica</b> y luego <b>Vincular dispositivo con código</b>. Deja esa ventana abierta.</p>' + veo() + campo('encod', 'Código de seis cifras', '000000', codV, 'inputmode="numeric" maxlength="6"') + (a ? campo('endir', 'Dirección y puerto que salen debajo del código', '192.168.1.20:37123', dirV, 'inputmode="text"') : '') + '<div class="vv-gub">' + pil('s-2', 'Atrás') + big('p-cod', 'Emparejar') + '</div></div>';
}
function porPc() {
  if (paso < 2 && !PT.pcs) return '<ol class="vv-eno sin"><li><b>Windows</b>Instala TightVNC, que es gratis, y ponle una contraseña. Su dirección sale al dejar el ratón encima de su icono, abajo a la derecha.</li><li><b>Mac</b>Ajustes, General, Compartir, Compartir pantalla. En sus opciones, deja que los usuarios VNC entren con contraseña.</li><li><b>Linux y otros</b>Vale cualquier programa que comparta la pantalla por VNC con contraseña.</li></ol><div class="vv-gub">' + big('s-2', 'Ya lo tengo') + '</div><p><small>El ordenador y el Armpal, en la misma red.</small></p>';
  return '<div class="vv-ens vv-gu3">' + campo('endir', 'Dirección del ordenador', '192.168.1.30', dirV || PT.pcs || '', 'inputmode="text"') + campo('encla', 'Contraseña de VNC', PT.pcc ? 'La de la última vez' : '', '', 'type="password" maxlength="64"') + big('p-pc', 'Conectar') + '<p><small>VNC no cifra la imagen. Úsalo en la WiFi de casa, no en una pública.</small></p></div>' + (PT.pcs ? K.fila('en:p-nuevopc', 'Cómo se prepara el ordenador', 'Windows, Mac y Linux', '') + K.fila('en:p-olvida', 'Olvidar lo guardado', 'Ordenador y móviles emparejados', hecho === 'olv' ? 'Toca otra vez' : '') : '');
}
function pantalla() {
  const st = PT.st, m = MAL[PT.mal]; if (st === 'con') return '<div class="vv-enm vv-enw"><div class="vv-enq">' + (N ? '<p>' + (PT.viva ? '' : 'Esperando la imagen…') + '</p>' : '<div class="vv-enf0' + (PT.pc ? ' pc' : '') + '"><b>18:02</b><small>' + (PT.pc ? 'Aquí se ve tu ordenador' : 'Aquí se ve tu otro móvil') + '</small><i></i></div>') + '</div><div class="vv-enb">' + (PT.pc ? BOTC : BOTW).map(b => '<button data-z="en:w-' + b[0] + '"' + (b[0] === 'der' ? ' aria-pressed="' + der + '"' : '') + '>' + ico(b[1]) + '<span>' + b[2] + '</span></button>').join('') + '</div></div>';
  if (st === 'no') return cara('triste', 'Aquí no se puede', 'A este PalOS le falta la parte de ver otros aparatos.', E.st === 'con' ? pil('man', 'Solo panel táctil') : '');
  if (st === 'acepta') return cara('serio', 'Mira el otro móvil', 'Está preguntando si permites la depuración USB. Marca <b>Permitir siempre</b> y toca <b>Permitir</b>. Si está bloqueado, desbloquéalo.', big('p-otra', 'No me sale nada'));
  if (st === 'une' || st === 'empareja') return cara('serio', st === 'une' ? 'Conectando…' : 'Emparejando…', 'Puede tardar unos segundos.');
  if (m) return cara('triste', m[0], m[1], big('p-' + (PT.mal === 'codigo' || PT.mal === 'nopar' || PT.mal === 'llave' || PT.mal === 'red' || PT.mal === 'dir' && via === 'wifi' && paso === 3 ? 'code' : 'otra'), 'Probar otra vez') + pil('p-menu', 'Conectar de otra forma')) + (PT.det ? '<p class="vv-gud"><small>' + esc(PT.det) + '</small></p>' : '');
  if (!via && /^(permiso|sindep|listo)$/.test(PT.cab)) { via = 'cable'; paso = 0; }
  if (via === 'cable') return porCable(); if (via === 'wifi') return porAire(); if (via === 'pc') return porPc();
  return K.fila('en:v-cable', 'Un móvil, por cable', PT.cab === 'reves' ? 'Veo un cable, pero está al revés' : 'Lo más rápido. Con adaptador OTG', '') + K.fila('en:v-wifi', 'Un móvil, por WiFi', PT.sab ? 'Ya lo tienes emparejado' : 'Sin cables. Se empareja con un código', '') + K.fila('en:v-pc', 'Un ordenador', 'Windows, Mac o Linux, por la red', '') + K.fila('en:v-bt', 'Otra cosa', 'Tele, tablet o iPhone. Por Bluetooth, sin ver su pantalla', '') +
    '<p><small>Con esto se ve y se toca todo lo del otro. Hazlo solo con aparatos tuyos, y apaga la depuración cuando no la uses.</small></p>';
}
function apagaPan() { panOn = false; clearInterval(ojo); ojo = 0; pan('rect', ''); pan('sal'); PT = { st: 'busca' }; masD = der = false; codV = via = ''; paso = 0; }
function hueco() { const v = modo === 'pan' && pane('enl'), el = v && v.querySelector('.vv-enq'); let s = ''; if (el && !document.hidden) { const r = el.getBoundingClientRect(), q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), W = innerWidth, H = innerHeight; if (q && (q === el || el.contains(q))) s = [r.left / W, r.top / H, r.width / W, r.height / H].map(x => x.toFixed(4)).join() + ',' + giro; } if (s !== hueco.s) { hueco.s = s; pan('rect', s); } }
function mira2(v) {
  const el = v.querySelector('.vv-enq'); clearInterval(ojo); hueco.s = null; ojo = setInterval(hueco, 250); setTimeout(hueco, 60); if (!N) el.classList.toggle('gi', !!giro); if (PT.pc) return tocaPc(el); let id = null, t = 0;
  const f = e => { const r = el.getBoundingClientRect(); return ((e.clientX - r.left) / r.width).toFixed(4) + ',' + ((e.clientY - r.top) / r.height).toFixed(4); }, dem = e => { const p = el.querySelector('i'); if (!p) return; const r = p.parentNode.getBoundingClientRect(); p.style.opacity = 1; p.style.left = (e.clientX - r.left) / r.width * 100 + '%'; p.style.top = (e.clientY - r.top) / r.height * 100 + '%'; };
  el.addEventListener('pointerdown', e => { if (id !== null) return; e.stopPropagation(); if (e.cancelable) e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) {} pan('toca', 'd,' + f(e)); if (!N) dem(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId !== id || Date.now() - t < 16) return; t = Date.now(); pan('toca', 'm,' + f(e)); if (!N) dem(e); }); const fin = e => { if (e.pointerId !== id) return; id = null; pan('toca', 'u,' + f(e)); }; el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); el.addEventListener('lostpointercapture', fin);
}
// un ordenador: el dedo lleva la flecha a donde toca. Un toque pulsa, mantener agarra y con dos dedos se baja, o se mueve la vista si hay zoom
function tocaPc(el) {
  const D = {}; let coge = 0, lejos = 0, varios = false, reloj = 0, t = 0, ax = 0, ay = 0, ini = null; const f = e => { const r = el.getBoundingClientRect(); return ((e.clientX - r.left) / r.width).toFixed(4) + ',' + ((e.clientY - r.top) / r.height).toFixed(4); }, cuantos = () => Object.keys(D).length;
  el.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.cancelable) e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} D[e.pointerId] = { x: e.clientX, y: e.clientY }; clearTimeout(reloj); if (cuantos() > 1) { varios = true; ax = ay = 0; if (coge) { coge = 0; pan('toca', 'u,' + ini); } return; } varios = false; lejos = coge = 0; ini = f(e); reloj = setTimeout(() => { coge = 1; vib(20); pan('toca', 'd,' + ini); }, 380); });
  el.addEventListener('pointermove', e => { const a = D[e.pointerId]; if (!a) return; const x = e.clientX - a.x, y = e.clientY - a.y; a.x = e.clientX; a.y = e.clientY; lejos += Math.abs(x) + Math.abs(y); if (varios) { const r = el.getBoundingClientRect(); ax += x / 2 / r.width; ay += y / 2 / r.height; if (Date.now() - t > 24) { t = Date.now(); pan('dos', ax.toFixed(4) + ',' + ay.toFixed(4)); ax = ay = 0; } return; } ini = f(e); if (!coge && lejos < 8) return; clearTimeout(reloj); if (Date.now() - t < 16) return; t = Date.now(); pan('toca', (coge ? 'm,' : 'h,') + ini); });
  const fin = e => { if (!D[e.pointerId]) return; delete D[e.pointerId]; clearTimeout(reloj); if (varios) { if (!cuantos()) varios = false; return; } if (coge) { coge = 0; pan('toca', 'u,' + f(e)); } else if (e.type === 'pointerup' && lejos < 8) { pan('toca', (der ? 'r,' : 'b,') + ini); if (der) { der = false; const b = el.parentNode.querySelector('[aria-pressed]'); if (b) b.setAttribute('aria-pressed', 'false'); } } else pan('toca', 'h,' + f(e)); };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); el.addEventListener('lostpointercapture', fin);
}
// sin Bluetooth, el teclado escribe por la WiFi, que solo entiende letras sin tilde
const porWifi = () => panOn && PT.st === 'con' && (PT.pc || E.st !== 'con'), KS = { 0x2a: 0xff08, 0x28: 0xff0d, 0x29: 0xff1b, 0x2b: 0xff09, 0x4c: 0xffff, 0x4f: 0xff53, 0x50: 0xff51, 0x51: 0xff54, 0x52: 0xff52 }, WK = { 0x2a: 67, 0x28: 66, 0x29: 111, 0x2b: 61, 0x4c: 112, 0x4f: 22, 0x50: 21, 0x51: 20, 0x52: 19 };

// ---------------------------------------------------------------- el teclado
const EXTRA = [['esc', 'Esc', 0x29], ['tab', 'Tab', 0x2b], ['ctrl', 'Ctrl', 0, 1], ['may', 'Mayús', 0, 2], ['alt', 'Alt', 0, 4], ['win', 'Win', 0, 8], ['supr', 'Supr', 0x4c], ['iz', '←', 0x50], ['ab', '↓', 0x51], ['ar', '↑', 0x52], ['de', '→', 0x4f]];
const extra = () => EXTRA.map(x => '<button data-z="en:x-' + x[0] + '"' + (x[3] ? ' aria-pressed="' + !!(mods & x[3]) + '"' : '') + '>' + x[1] + '</button>').join('');
const teclado = () => '<div class="vv-ent"><div class="vv-enx">' + extra() + '</div><div class="vv-enk"></div></div>';
const manda = s => { if (!s) return; if (!N) return; N.enlace('tec', s); };
const suelta = () => { if (!mods) return; mods = 0; const x = pane('enl') && pane('enl').querySelector('.vv-enx'); if (x) x.innerHTML = extra(); };
function codigo(k, n) { if (porWifi() && PT.pc) { for (let i = 0; KS[k] && i < Math.min(n || 1, 60); i++) pan('combo', mods + ',' + KS[k]); return suelta(); } if (porWifi()) { for (let i = 0; WK[k] && i < Math.min(n || 1, 60); i++) pan('tecla', '' + WK[k]); return suelta(); } const H = MAPA.H, s = []; for (let i = 0; i < Math.min(n || 1, 60); i++) s.push(H(mods) + '-' + H(k)); manda(s.join(',')); suelta(); }
let avisado = 0;
function escribe(s) { if (porWifi() && PT.pc) { if (mods && s.length === 1) pan('combo', mods + ',' + s.toLowerCase().charCodeAt(0)); else pan('texto', s); suelta(); if (!N) pinta(demo = (demo + s).slice(-60)); return; } if (porWifi()) { suelta(); s = s.replace(/[…“”„«»‘’–—]/g, c => IGUAL[c]); if (/^[ -~]+$/.test(s)) pan('texto', s); else { const l = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^ -~]/g, ''); if (l) pan('texto', l); if (Date.now() - avisado > 6000) { avisado = Date.now(); toast('Por WiFi no van las tildes ni la ñ. Conéctalo también por Bluetooth'); } } if (!N) pinta(demo = (demo + s).slice(-60)); return; } const m = mods; /* con Ctrl puesto cuenta la tecla, no la mayúscula */ if (m) s = s.trim().toLowerCase() || s; const r = teclas(m && s.length > 1 ? s[0] : s, dis(), m); manda(r.t); suelta(); if (!N) pinta(demo = (demo + s).slice(-60)); if (r.no.length && Date.now() - avisado > 6000) { avisado = Date.now(); toast(/[a-zñ]/i.test(r.no.join('').normalize('NFD')) ? 'Ese teclado no tiene ñ ni tildes' : 'Eso no se puede escribir en un ordenador'); } }
const pinta = s => { const h = pane('enl') && pane('enl').parentNode.querySelector('h1'); if (h) h.textContent = s || t('Teclado'); };
function monta(v) {
  const pn = v.parentNode; pn.classList.toggle('vv-pan', modo === 'pan' && PT.st === 'con'); if (panOn && modo !== 'pan' && !(modo === 'tec' && deMan === 'pan')) apagaPan(); if (modo !== 'pan' && ojo) { clearInterval(ojo); ojo = 0; pan('rect', ''); }
  if (modo === 'pan') { const h = pn.querySelector('h1'); if (h) h.textContent = t(via || PT.st !== 'busca' || PT.mal ? 'Control' : '¿Qué quieres controlar?'); if (PT.st === 'con') { v.classList.add('vv-entc'); return mira2(v); } const a = v.querySelector('#encod'), b = v.querySelector('#endir'); if (a) a.addEventListener('input', () => { codV = a.value = a.value.replace(/\D/g, '').slice(0, 6); }); if (b) b.addEventListener('input', () => { dirV = b.value.trim(); }); const c = v.querySelector('#encla'); if (c) c.addEventListener('input', () => { clave = c.value; }); if (E.st !== 'con' || PT.st !== 'con') v.classList.remove('vv-entc'); }
  if (modo === 'lec') { const h = v.parentNode.querySelector('h1'); if (h) h.textContent = E.n || t('Lector'); }
  if (modo === 'man') { const h = v.parentNode.querySelector('h1'); if (h) h.textContent = E.n || t('Control'); v.classList.add('vv-entc'); return panel(v); }
  if (modo !== 'tec') { v.classList.remove('vv-entc'); return; } v.classList.add('vv-entc'); pinta(N ? E.n : demo); const e = v.querySelector('.vv-enk'); mods = 0;
  // el teclado mide en su sitio; el dedo, en la pantalla entera
  const loc = x => { let p = K.loc(x), X = 0, Y = 0, q = e.offsetParent; const os = document.getElementById('os'); while (q && q !== os) { X += q.offsetLeft - q.scrollLeft; Y += q.offsetTop - q.scrollTop; q = q.offsetParent; } return { x: p.x - X, y: p.y - Y }; };
  KB = PalBase.teclado(e, { txt: escribe, borra: n => { codigo(0x2a, n); if (!N) pinta(demo = demo.slice(0, Math.max(0, demo.length - n))); }, entra: () => { codigo(0x28); if (!N) pinta(demo = ''); }, mueve: d => codigo(d < 0 ? 0x50 : 0x4f, Math.abs(d)), clips: () => [], pega: () => '', son: k => K.suena(k, .8), vib, lado: () => S.ka, cambia: () => { S.ka = { A: 'R', R: 'L', L: 'A' }[S.ka] || 'A'; save(true); }, cierra: () => { modo = deMan || ''; deMan = ''; KB = null; draw('enl'); }, loc });
  KB.abre({ nomay: true }, '');
}
function click(x) {
  const i = x.indexOf('-'), k = i < 0 ? x : x.slice(0, i), a = i < 0 ? '' : x.slice(i + 1); vib(8);
  if (k === 'x') { const e = EXTRA.filter(q => q[0] === a)[0]; if (!e) return; if (e[3]) { mods ^= e[3]; pane('enl').querySelector('.vv-enx').innerHTML = extra(); return; } K.suena('tecla', .8); return codigo(e[2]); }
  if (k === 'nada') return K.home(); if (k === 'pre') { S.enq = S.enq === false; save(true); return draw('enl'); }
  if (k === 'b') { const b = botones().filter(q => q[0] === a)[0]; return b && E.st === 'con' ? b[3]() : 0; }
  if (k === 'pan') { modo = 'pan'; deMan = pend = ''; hecho = ''; if (!panOn) { panOn = true; PT = pan('entra'); } return draw('enl'); }
  if (k === 'v') { if (a === 'bt') { if (E.st === 'con') { modo = 'man'; return draw('enl'); } modo = ''; return draw('enl'); } via = a; paso = 0; hecho = ''; if (PT.mal) PT = pan('otra'); return draw('enl'); }
  if (k === 's') { paso = Math.max(0, +a || 0); if (via === 'cable' && paso > 2) { paso = 0; PT = pan('otra'); } else if (!paso && !(via === 'wifi' && PT.sab)) via = ''; return draw('enl'); }
  if (k === 'w') { if (a === 'der') { der = !der; pane('enl').querySelector('[data-z="en:w-der"]').setAttribute('aria-pressed', der); return; } if (a === 'lu') return void pan('zoom'); if (a.slice(0, 2) === 'k-') return void pan('combo', a.slice(2).replace('-', ',')); if (a === 'gi') { giro = giro ? 0 : 1; const e = pane('enl').querySelector('.vv-enq'); if (!N && e) e.classList.toggle('gi', !!giro); return hueco(); } if (a === 'tec') { deMan = 'pan'; modo = 'tec'; return draw('enl'); } return void pan('tecla', a); }
  if (k === 'p') {
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (a === 'menu') { via = ''; paso = 0; PT = pan('otra'); PT.cab = ''; return draw('enl'); } if (a === 'code') { via = 'wifi'; paso = 3; masD = PT.mal === 'nopar'; PT = pan('otra'); return draw('enl'); } if (a === 'nuevopc') { PT.pcs = ''; paso = 1; return draw('enl'); }
    if (a === 'pc') { const d = dirV || PT.pcs; if (!d) return toast('Escribe la dirección'); PT = pan('pc', d + '\n' + clave); clave = ''; return draw('enl'); }
    if (a === 'cod') { if (codV.length !== 6) return toast('Son seis cifras'); if (dirV && (masD || !PT.par)) PT = pan('codir', codV + ' ' + dirV); else PT = pan('cod', codV); codV = ''; masD = false; return draw('enl'); }
    if (a === 'dir') { if (!dirV) return toast('Escribe la dirección'); PT = pan('dir', dirV); return draw('enl'); } if (a === 'olvida') { if (hecho !== 'olv') { hecho = 'olv'; return draw('enl'); } hecho = ''; } PT = pan(a); return draw('enl');
  }
  if (k === 'tec' || k === 'lec' || k === 'man') { hecho = ''; deMan = k === 'tec' && modo; if (E.st === 'con') { modo = k; return draw('enl'); } const i = (E.l || []).map(q => q.n).indexOf(viene); if (i < 0) return toast('Un segundo, que aún me estoy preparando'); pend = k; iba = true; E = orden('con', i); return draw('enl'); }
  if (k === 'c') { const c = ciego().filter(q => q[0] === a)[0]; if (!c || E.st !== 'con') return; if (c[4] && hecho !== a) { hecho = a; return draw('enl'); } hecho = c[4] ? '' : a; c[3](); if (c[4]) toast('Enviado'); return draw('enl'); } if (k === 'dis') { S.enl = dis() === 'es' ? 'us' : 'es'; save(true); return draw('enl'); }
  if (k === 'nuevo') { nuevoT = 1; if (!N) toast('En el móvil pide permiso para que lo encuentren'); orden('visible'); return draw('enl'); }
  E = orden(k, a); draw('enl');
}
// se ha conectado un ordenador o una tele: se pregunta, si no estás con otra cosa
const llega = n => { if (S.enq === false || pane('enl')) return; if (K.cur() || K.ocupa()) return toast('Conectado a ' + n); K.go('enl'); viene = String(n); draw('enl'); };
return { V, click, monta, entra, llega, atras: () => { if (modo === 'pan' && PT.st !== 'con' && (via || PT.mal) && pane('enl')) { if (paso > 1) paso--; else { via = ''; paso = 0; } if (PT.mal) PT = pan('otra'); PT.cab = ''; draw('enl'); return true; } if (modo && pane('enl')) { modo = modo === 'tec' && deMan || ''; deMan = ''; KB = null; draw('enl'); return true; } return false; }, teclas, vivo: () => E.st === 'con' ? E.n : '' };
};
