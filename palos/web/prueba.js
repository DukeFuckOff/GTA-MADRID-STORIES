// Modo TEST: se abre en la calculadora con ×5727 cos. Comprueba PalOS pieza a pieza y saca un informe.
// Nada sale del móvil: el informe solo se copia si lo pides, y no lleva avisos, nombres, notas ni lista de apps.
{
const LEE = () => { try { const o = JSON.parse(localStorage.getItem('paltest')); if (o && o.r && o.e) return o; } catch (e) {} return { r: {}, e: [] }; };
const G = LEE(), guarda = () => { try { localStorage.setItem('paltest', JSON.stringify(G)); } catch (e) {} };
// los fallos de la interfaz se apuntan siempre, esté o no abierto el modo TEST. Lo que va entre comillas puede ser tuyo: fuera
const apunta = (m, f, l) => { m = String(m || 'Error').replace(/(["'`«]).*?["'`»]/g, '$1…$1').slice(0, 140) + (f ? ' · ' + String(f).split('/').pop().split('?')[0] + ':' + (l || 0) : ''); const x = G.e.filter(e => e.m === m)[0]; if (x) { x.n++; x.t = Date.now(); } else G.e = [{ m, n: 1, t: Date.now() }].concat(G.e).slice(0, 20); clearTimeout(apunta.t); apunta.t = setTimeout(guarda, 500); };
window.addEventListener('error', e => { if (e.message && !/ResizeObserver/.test(e.message)) apunta(e.message, e.filename, e.lineno); });
window.addEventListener('unhandledrejection', e => apunta(e.reason && e.reason.message || 'Promesa rota'));

PalBase.prueba = K => {
const { N, S, $, esc, ico, toast, mov } = K, son = PalBase.son, TEMAS = Object.keys(PalBase.TEMA), CARAS = ['bien', 'feliz', 'triste', 'sueño', 'susto', 'serio', 'calor', 'mareo', 'comer', 'guiño'];
let tab = 'auto', R = null, corre = 0, foto = null, sens = {}, sensT = 0, sonT = 0;
const info = () => { if (!N || !N.prueba) return {}; try { return JSON.parse(N.prueba('info')) || {}; } catch (e) { return {}; } };
const bien = t => ({ e: 'ok', t }), ojo = t => ({ e: 'ojo', t }), mal = t => ({ e: 'mal', t }), sano = s => typeof s === 'string' && s.length > 20 && !/NaN|undefined|\[object/.test(s);
const motor = () => +(/Chrome\/(\d+)/.exec(navigator.userAgent) || [0, 0])[1];

// ------------------------------------------------------------ lo que se comprueba solo: [qué, función(fin)]. Lo que devuelva o pase a `fin` es el resultado
const AUTO = [
  ['Guardar cosas', () => { localStorage.setItem('palprueba', 'x5727'); const v = localStorage.getItem('palprueba'); localStorage.removeItem('palprueba'); return v === 'x5727' ? bien('Tus ajustes ocupan ' + Math.ceil(JSON.stringify(S).length / 1024) + ' KB') : mal('Lo guardado no vuelve igual'); }],
  ['Motor web', () => { const v = motor(); return !v ? ojo('No dice qué versión es') : v < 60 ? mal('Versión ' + v + ', muy viejo') : v < 80 ? ojo('Versión ' + v + '. Sin cristal que dobla') : bien('Versión ' + v); }],
  ['Pantalla', () => bien(K.OW() + ' × ' + K.OH() + ', escala ' + K.EZ() + ', ' + (window.devicePixelRatio || 1).toFixed(2) + ' píxeles por punto')],
  ['Fluidez', f => { let n = 0, a = 0; const L = [], g = t => { if (a) L.push(t - a); a = t; if (++n < 45) return requestAnimationFrame(g); L.sort((x, y) => x - y); const m = L[L.length >> 1], p = L[L.length * .95 | 0], fps = Math.round(1000 / m); f((fps >= 50 ? bien : fps >= 28 ? ojo : mal)(fps + ' imágenes por segundo, el peor tirón ' + Math.round(p) + ' ms')); }; requestAnimationFrame(g); }],
  ['Hablar con Android', () => { if (!N) return ojo('Solo en el móvil'); const t = performance.now(); for (let i = 0; i < 8; i++) N.status(); const m = (performance.now() - t) / 8; return (m > 60 ? ojo : bien)('Contesta en ' + m.toFixed(1).replace('.', ',') + ' ms'); }],
  ['Versión', () => { if (!N) return ojo('Demo ' + K.VER); foto = info(); return !foto.v ? mal('Android no dice la versión') : foto.v === K.VER ? bien(foto.v + ' (' + foto.code + ')') : mal('La app es ' + foto.v + ' y la interfaz ' + K.VER); }],
  ['Batería', () => { const s = K.real(); return !(s.bat >= 0 && s.bat <= 100) ? mal('Lectura rara: ' + s.bat) : (s.temp >= 43 ? ojo : bien)(s.bat + ' %, ' + s.temp + ' °C' + (foto && foto.volt ? ', ' + foto.volt + ' mV' : '') + (s.chg ? ', cargando' : '')); }],
  ['Memoria y sitio', () => { const s = K.real(); return s.ram && s.disk ? bien(s.ram + ' de memoria, ' + s.disk + ' de sitio') : mal('Android no lo dice'); }],
  ['Red', () => { const s = K.real(); return s.net === 'Sin red' ? ojo('Sin red ahora mismo') : bien(s.net); }],
  ['Permisos', () => { if (!N) return ojo('Solo en el móvil'); const s = K.real(), p = s.perm || {}, F = []; if (!s.overOk) F.push('panel encima'); if (!s.notOk) F.push('notificaciones'); [['home', 'launcher por defecto'], ['fich', 'archivos'], ['cont', 'contactos'], ['cal', 'calendario'], ['tecl', 'teclado']].forEach(x => { if (!p[x[0]]) F.push(x[1]); }); return F.length ? ojo('Sin dar: ' + F.join(', ')) : bien('Todos dados'); }],
  ['Acelerómetro', f => { if (!N) return f(ojo('Solo en el móvil')); if (!mov.acc) return f(ojo('No tiene')); espera('acc', v => { const g = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); f(g > 7 && g < 13 ? bien('Mide ' + g.toFixed(1).replace('.', ',') + ' m/s² (lo normal es 9,8)') : ojo('Mide ' + g.toFixed(1) + ' m/s². ¿Se movía?')); }, () => f(mal('Está, pero no contesta'))); }],
  ['Proximidad', f => { if (!N) return f(ojo('Solo en el móvil')); if (!mov.prox) return f(ojo('No tiene: se duerme con dos toques')); espera('prox', v => f(bien('Contesta: ' + v[0] + ' cm')), () => f(mal('Está, pero no contesta'))); }],
  ['Pal', () => { let n = 0; const F = []; TEMAS.forEach(t => CARAS.forEach(c => { if (sano(PalBase.muneco(c, t, PalBase.skin('auto', { t, c: Object.values(PalBase.TEMA[t].cols)[0] }), { auto: true })) && sano(PalBase.carita(c, t))) n++; else F.push(t + ' ' + c); })); return F.length ? mal('Fallan ' + F.slice(0, 4).join(', ')) : bien(n + ' caras en ' + TEMAS.length + ' temas'); }],
  ['Iconos', () => { let n = 0; const F = []; TEMAS.forEach(t => K.apps().filter(k => k !== 'ia').forEach(k => { if (sano(PalBase.icono(k, t))) n++; else F.push(t + ' ' + k); })); return F.length ? mal('Fallan ' + F.slice(0, 4).join(', ')) : bien(n + ' dibujos'); }],
  ['Fondos y colores', () => { let n = 0; const F = []; Object.keys(PalBase.WALL).forEach(w => { if (w === 'liso' || sano(PalBase.WALL[w]('t'))) n++; else F.push(w); }); TEMAS.forEach(t => Object.keys(PalBase.TEMA[t].cols).forEach(c => { if (/NaN|undefined/.test(JSON.stringify(PalBase.pal(PalBase.TEMA[t].cols[c], t)))) F.push(t + ' ' + c); })); return F.length ? mal('Fallan ' + F.slice(0, 4).join(', ')) : bien(n + ' fondos'); }],
  ['Sonidos', () => { const F = TEMAS.filter(t => { const b = son.hace(PalBase.tema(t), 'aviso'); let m = 0; for (let i = 0; i < b.length; i += 7) m = Math.max(m, Math.abs(b[i])); return !(m > .2 && m <= 1); }); return F.length ? mal('Mudos: ' + F.join(', ')) : bien('Un aviso para cada tema'); }],
  ['Pantallas de dentro', () => { const F = K.vistas(); return F.f.length ? mal('Fallan ' + F.f.slice(0, 3).join(', ')) : bien(F.n + ' se dibujan bien'); }],
  ['Inicio ordenado', () => { let n = 0; const F = []; S.worlds.forEach((w, i) => w.pg.forEach((L, j) => { const o = {}; L.forEach(t => { n++; for (let x = t.x; x < t.x + t.w; x++) for (let y = t.y; y < t.y + t.h; y++) { if (x < 0 || x > 17 || y < 0 || y > 3 || o[x + '.' + y]) return F.push('mundo ' + (i + 1) + ', página ' + (j + 1)); o[x + '.' + y] = 1; } }); })); return F.length ? mal('Algo montado en el ' + F[0]) : bien(n + ' piezas en su sitio'); }],
  ['Brazal', f => { if (N && !N.brazal) return f(mal('La app no lo trae')); const B = K.brazal(); f(B.piezas({ clave: false, parche: '2015-01-01', cifra: 1, usb: true, l: [{ n: 'x', p: 'x', r: ['fuera', 'acc'], v: [], e: 'mal' }], n: 1 }).filter(p => p[1] === 'ok').length ? mal('No ve un móvil inseguro') : bien('Seis piezas vigilando')); }],
  ['Tonos', () => { let n = 0; const F = []; for (const d in son.CAJON) for (const k in son.CAJON[d]) { n++; const x = son.CAJON[d][k]; if (!(x[2] > 0) || x[3].some(q => !(q[0] >= 0 && q[2] > 0))) F.push(x[0]); } return F.length ? mal('Rotos: ' + F.join(', ')) : bien(n + ' para elegir'); }],
  ['Grabadora y volúmenes', () => { if (!N) return bien('En el móvil se prueba de verdad'); if (!N.graba || !N.volumenes) return mal('La app no los trae'); const v = JSON.parse(N.volumenes()); return v.tono >= 0 && v.alarma >= 0 ? bien('Llamada al ' + v.tono + ' %, alarma al ' + v.alarma + ' %') : mal('Android no dice el volumen'); }],
  ['Cielo', () => { if (N && !N.cielo) return mal('La app no lo trae'); const C = K.cielo(), v = C.mira(); if (C.limpia({ hourly: 1 }) || C.dibujo(95).indexOf('Tormenta') < 0) return mal('No entiende lo que le llega'); return bien(v ? 'Sabe el tiempo de las próximas ' + v.h.length + ' horas' : 'Va. Aún no has elegido sitio'); }],
  ['Calculadora', () => { const F = K.cuentas(); return F.length ? mal('Falla ' + F.join(', ')) : bien('Le salen las cuentas'); }],
  ['Fallos apuntados', () => G.e.length ? ojo(G.e.length + ', están en el informe') : bien('Ninguno')]
];
// el móvil manda lo que miden los sensores mientras alguien lo pida
let cola = [];
function oye(on) { if (N && N.prueba) N.prueba(on ? 'on' : 'off'); }
function espera(k, si, no) { const c = { k, si }; cola.push(c); oye(true); setTimeout(() => { const i = cola.indexOf(c); if (i < 0) return; cola.splice(i, 1); if (!viendo) oye(false); no(); }, 2500); }
function llega(d) { sens[d.k] = d.v; cola.filter(c => c.k === d.k).forEach(c => { cola.splice(cola.indexOf(c), 1); if (!cola.length && !viendo) oye(false); c.si(d.v); }); if (viendo) pintaSens(); }
function todo() {
  const yo = ++corre; R = []; let i = 0; pinta(); const sigue = () => {
    if (yo !== corre) return; if (i >= AUTO.length) { corre++; R.fin = 1; const m = R.filter(x => x.e === 'mal').length; K.vib(m ? 200 : 40); return pinta(); }
    let ya = false; const p = i++, fin = r => { if (ya || yo !== corre) return; ya = true; R[p] = r; pinta(); setTimeout(sigue, 30); }; setTimeout(() => fin(mal('No ha contestado')), 6000); try { const r = AUTO[p][1](fin); if (r) fin(r); } catch (e) { fin(mal(String(e.message).slice(0, 90))); }
  }; setTimeout(sigue, 60);
}

// ------------------------------------------------------------ lo que hay que mirar con los ojos: [clave, nombre, qué tiene que pasar, función]
const capa = (c, l) => { quita(); const e = document.createElement('div'); e.id = 'prb'; e.className = 'fill ' + c; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', l); $('os').appendChild(e); return e; };
let viendo = false; function quita() { const e = $('prb'); if (viendo) { viendo = false; oye(false); } if (!e) return false; $('os').removeChild(e); return true; }
function colores() { const L = ['#f00', '#0f0', '#00f', '#fff', '#000', '#808080', 'linear-gradient(90deg,#000,#fff)'], e = capa('pcol', 'Colores'); let i = 0; const p = () => { e.style.background = L[i]; }; e.onclick = () => { if (++i >= L.length) quita(); else p(); }; p(); }
function tactil() {
  const e = capa('ptac', 'Táctil'), X = 16, Y = 9; let n = 0, max = 0; const D = {}; e.innerHTML = '<div>' + '<i></i>'.repeat(X * Y) + '</div><b></b>'; const C = e.firstChild.children, t = e.lastChild, di = () => { t.textContent = n + ' de ' + X * Y + (max > 1 ? ' · ' + max + ' dedos a la vez' : ''); }; di();
  const m = v => { v.preventDefault(); if (v.type === 'pointerdown') { D[v.pointerId] = 1; max = Math.max(max, Object.keys(D).length); di(); } if (!D[v.pointerId]) return; const p = K.loc(v), c = C[Math.min(Y - 1, Math.max(0, p.y / K.OH() * Y | 0)) * X + Math.min(X - 1, Math.max(0, p.x / K.OW() * X | 0))]; if (c && !c.className) { c.className = 'on'; n++; di(); if (n === X * Y) { K.vib(60); G.r.tac = 'si'; G.dedos = max; guarda(); quita(); pinta(); toast('Táctil entero, bien'); } } };
  e.addEventListener('pointerdown', m); e.addEventListener('pointermove', m); ['pointerup', 'pointercancel'].forEach(k => e.addEventListener(k, v => { delete D[v.pointerId]; }));
}
const NOMS = { acc: ['Acelerómetro', 'm/s²'], giro: ['Giroscopio', 'rad/s'], prox: ['Proximidad', 'cm'], luz: ['Luz', 'lux'], iman: ['Brújula', 'µT'] };
function sensores() { sens = {}; const e = capa('psen', 'Sensores'); e.innerHTML = '<div class="psb"><i></i></div><dl></dl><button class="big">Listo</button>'; e.lastChild.onclick = () => { quita(); }; viendo = true; if (N) oye(true); else { let t = 0; const f = () => { if (!viendo) return; t += .12; llega({ k: 'acc', v: [Math.sin(t) * 4, Math.cos(t * .7) * 3, 8.7] }); llega({ k: 'prox', v: [t % 6 > 4 ? 0 : 5] }); llega({ k: 'luz', v: [Math.round(180 + Math.sin(t) * 60)] }); setTimeout(f, 120); }; f(); } pintaSens(); }
function pintaSens() {
  const e = $('prb'); if (!e || !viendo) return; const a = sens.acc; if (a) { const b = e.querySelector('.psb i'), l = x => Math.max(-1, Math.min(1, x / 9.8)) * 50; b.style.transform = 'translate(' + l(-a[0]) + 'px,' + l(a[1]) + 'px)'; }
  e.querySelector('dl').innerHTML = Object.keys(NOMS).map(k => '<div><dt>' + NOMS[k][0] + '</dt><dd>' + (sens[k] ? sens[k].map(x => (+x).toFixed(1).replace('.', ',')).join('  ') + ' ' + NOMS[k][1] : k === 'acc' && !mov.acc || k === 'prox' && !mov.prox ? 'No tiene' : 'Sin señal') + '</dd></div>').join('');
}
function caras() { let i = Math.max(0, TEMAS.indexOf(K.M().t)); const e = capa('pcar', 'Pal en cada tema'), p = () => { const t = TEMAS[i], T = PalBase.TEMA[t], c = Object.values(T.cols)[0], P = PalBase.pal(c, t); for (const k in P) e.style.setProperty('--' + k, P[k]); e.innerHTML = '<b>' + T.n + '</b><div>' + CARAS.map(m => '<span>' + PalBase.muneco(m, PalBase.tema(t), PalBase.skin('auto', { t, c }), { auto: true }) + '</span>').join('') + '</div>'; }; let n = 0; e.onclick = () => { if (++n >= TEMAS.length) return quita(); i = (i + 1) % TEMAS.length; p(); }; p(); }
function melodias() { clearTimeout(sonT); let i = 0; const L = Object.keys(son.NS), t = PalBase.tema(K.M().t), f = () => { if (i >= L.length) return; toast(son.NS[L[i]]); sonT = setTimeout(f, Math.min(4200, son.toca(t, L[i++], .6, true) || 1500) + 250); }; f(); }
const MANO = [
  ['Pantalla y tacto'],
  ['col', 'Colores', 'Siete pantallas lisas. Busca puntos o manchas, y toca para pasar', colores], ['tac', 'Táctil', 'Pinta toda la pantalla con el dedo. Prueba con varios a la vez', tactil],
  ['vib', 'Vibración', 'Tres toques: corto, medio y largo', () => { K.vib(15); setTimeout(() => K.vib(60), 400); setTimeout(() => K.vib(220), 850); }, () => mov.vib],
  ['Sonido y voz'],
  ['son', 'Los seis sonidos', 'Suenan seguidos con el tema que llevas', melodias], ['mat', 'El aviso en cada tema', 'Ocho materiales distintos', () => { clearTimeout(sonT); let i = 0; const f = () => { if (i >= TEMAS.length) return; const t = TEMAS[i++]; toast(PalBase.TEMA[t].n); son.toca(PalBase.tema(t), 'aviso', .6, true); sonT = setTimeout(f, 1500); }; f(); }],
  ['voz', 'La voz de Pal', 'Dice una frase en alto', () => K.di('Hola, soy Pal, y esto es una prueba.')], ['mic', 'Micrófono', 'Di algo y tiene que escribirlo bien', () => K.escucha('prueba'), () => mov.oido],
  ['ala', 'Alarma', 'Suena dentro de cinco segundos', () => { if (S.tmp) return toast('Quita antes el temporizador que tienes puesto'); K.ponT(5000); toast('Suena en 5 segundos'); }],
  ['Piezas del móvil'],
  ['lin', 'Linterna', 'Se enciende. Toca otra vez para apagarla', () => K.torch(!K.st().torch)], ['sen', 'Sensores en directo', 'Mueve el móvil y tapa la parte de arriba', sensores], ['cam', 'Cámara', 'Haz una foto y mira que se guarde', () => K.go('cam'), () => mov.cam], ['cap', 'Captura', 'Hace una y abre el editor', () => K.go('cap')],
  ['Movimiento'],
  ['enc', 'Encendido', 'Pantalla negra con el logo y, al estar todo listo, el inicio', () => { K.home(); setTimeout(K.enciende, 450); }], ['bri', 'Brillo', 'En el panel, bajo el volumen. Muévelo: tiene que cambiar la pantalla', () => K.panel()], ['vol', 'Barra de volumen', 'Baja y sube sola. En el móvil, dale también a los botones', () => { [60, 45, 30, 45, 60].forEach((p, i) => setTimeout(() => K.vol(p), i * 260)); }],
  ['luz', 'Luz de aviso', 'Una luz recorre el borde', K.luz], ['car', 'Enchufarlo', 'La energía sube y Pal come', K.carga], ['ent', 'Iconos que llegan', 'Al volver al inicio caen en su sitio', () => { K.home(); setTimeout(K.entra, 500); }], ['tem', 'Paseo por los temas', 'Pasa por los demás en el inicio y vuelve al tuyo. Toca para parar', pasea],
  ['Pal'], ['pal', 'Las diez caras', 'Toca para cambiar de tema', caras],
  ['Pantallas'],
  ['rep', 'Reposo', 'Hora sobre negro. Toca para volver', () => { K.home(); setTimeout(() => K.rest(true), 500); }], ['blo', 'Bloqueo', 'Se quita deslizando', () => K.casa().bloquea()], ['mar', 'Modo marcha', 'Hora y botones enormes', () => { K.home(); setTimeout(() => K.brazo('marcha'), 500); }], ['ctl', 'Cartel', 'Letras enormes giradas', () => K.ensena('Probando, probando')], ['pan', 'Panel lateral', 'Entra por el borde', () => K.panel(true)], ['bus', 'La línea', 'Sube el buscador', () => K.cmd(true)], ['hol', 'Bienvenida', 'Los pasos del primer día', () => { K.home(); K.casa().hola(); }]
];
const vale = x => x.length > 1 && (!x[4] || x[4]());
let pas = 0; function para() { if (!pas) return false; clearTimeout(pas); pas = 0; K.ponte(null); document.removeEventListener('pointerdown', para, true); return true; }
function pasea() { para(); K.home(); const d = document.body.className, L = TEMAS.filter(t => d.split(' ').indexOf('t-' + t) < 0); let i = 0; const f = () => { if (i >= L.length) { para(); return toast('Y este es el tuyo'); } const t = L[i++]; K.ponte(t); toast(PalBase.TEMA[t].n); pas = setTimeout(f, 1700); }; pas = setTimeout(() => { document.addEventListener('pointerdown', para, true); f(); }, 700); }

// ------------------------------------------------------------ simular: datos de mentira un minuto, para ver cómo reacciona. No se guardan
const SIM = { bat: ['Queda un 8 %', 'Se pone en ahorro y Pal se preocupa', s => { s.bat = 8; s.chg = false; }], calor: ['Está a 46 °C', 'Baja un punto los efectos', s => { s.temp = 46; }], chg: ['Enchufado', 'Animación de carga', s => { s.chg = true; }], red: ['Sin red', 'Lo dicen la línea y Pal', s => { s.net = 'Sin red'; s.sig = null; }], av: ['Llega un aviso', 'Luz, sonido y píldora en la línea', s => { s.nots = [{ a: 'Prueba', t: 'Modo TEST', x: 'Este aviso es de mentira' }].concat(s.nots || []); }] };
const on = {}; function finge(s) { const h = Date.now(); for (const k in on) if (on[k] > h) SIM[k][2](s); else delete on[k]; return s; }

// ------------------------------------------------------------ informe
function informe() {
  const s = K.real(), i = N ? info() : {}, L = ['PalOS ' + K.VER + (N ? '' : ' (demo)') + ' · ' + new Date().toLocaleString('es-ES')], m = k => ({ ok: 'BIEN', ojo: 'OJO ', mal: 'MAL ' }[k]);
  if (N) L.push((i.marca ? i.marca + ' ' : '') + s.model + ' · Android ' + mov.ver + ' (API ' + mov.sdk + ')' + (i.parche ? ' · parche ' + i.parche : ''), 'Memoria ' + mov.ram + ' MB · ' + mov.nuc + ' núcleos · ' + mov.sims + ' SIM' + (mov.sis ? ' · app del sistema' : ''), 'Tiene: ' + ['acc', 'prox', 'flash', 'vib', 'cam', 'tel', 'bt', 'oido'].map(k => k + (mov[k] ? ' sí' : ' NO')).join(', '));
  if (i.px) L.push('Pantalla ' + i.px + ', ' + i.dpi + ' ppp'); L.push('Motor web ' + (i.visor || motor()), 'Tema ' + K.M().t + ' · efectos ' + PalBase.movil.NIVEL[K.nivel()] + ' · cristal que dobla ' + (mov.lente ? 'sí' : 'no'));
  L.push('', 'AUTOMÁTICO'); if (R) AUTO.forEach((x, k) => { if (R[k]) L.push(m(R[k].e) + ' ' + x[0] + ': ' + R[k].t); }); else L.push('Sin pasar');
  L.push('', 'A MANO'); const H = MANO.filter(x => vale(x) && G.r[x[0]]); H.forEach(x => L.push((G.r[x[0]] === 'si' ? 'BIEN ' : 'MAL  ') + x[1] + (x[0] === 'tac' && G.dedos ? ': ' + G.dedos + ' dedos' : ''))); const q = MANO.filter(x => vale(x) && !G.r[x[0]]); if (q.length) L.push('Sin probar: ' + q.map(x => x[1]).join(', '));
  L.push('', 'FALLOS APUNTADOS'); if (G.e.length) G.e.forEach(e => L.push(e.n + ' × ' + e.m)); else L.push('Ninguno'); return L.join('\n');
}

// ------------------------------------------------------------ pintar
const z = (a, t, c, x) => '<button data-pt="' + a + '" class="' + (c || 'big') + '"' + (x || '') + '>' + t + '</button>', SEL = { ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', mal: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', ojo: '<path d="M12 5.500v8M12 18v.500"/>' }, sello = (e, l) => '<i class="pse ' + e + '"' + (l ? ' role="img" aria-label="' + l + '"' : '') + '><svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (SEL[e] || '') + '</svg></i>';
const cuenta = () => { const c = { ok: 0, ojo: 0, mal: 0 }; (R || []).forEach(x => { if (x) c[x.e]++; }); return c; };
/* la rueda: cada tramo es un resultado, y Pal pone la cara que toca */
const rueda = c => { const n = AUTO.length, q = 2 * Math.PI * 27; let a = 0; const l = R && !R.fin; return '<div class="vv-ru' + (l ? ' va' : '') + '"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/>' + ['ok', 'ojo', 'mal'].map(k => { const s = c[k] / n * q, h = s ? '<circle class="r-' + k + '" cx="32" cy="32" r="27" stroke-dasharray="' + s.toFixed(2) + ' ' + q.toFixed(2) + '" stroke-dashoffset="' + (-a).toFixed(2) + '"/>' : ''; a += s; return h; }).join('') + '</svg>' + K.face(!R || l ? 'bien' : c.mal ? 'triste' : 'feliz', null, 'ru') + '</div>'; };
const T = {
  auto: () => { const c = cuenta(), l = R && !R.fin; return '<div class="pcab">' + rueda(c) + '<p><strong>' + (!R ? 'Dale y lo repaso todo solo' : l ? 'Mirando ' + AUTO[Math.min(AUTO.length - 1, R.length)][0].toLowerCase() : c.mal ? c.mal === 1 ? 'Hay una cosa mal' : 'Hay ' + c.mal + ' cosas mal' : 'Nada roto') + '</strong><br>' + (R ? c.ok + ' bien, ' + c.ojo + ' para echar un ojo, ' + c.mal + ' mal' : AUTO.length + ' comprobaciones, unos segundos') + '</p>' + z('todo', l ? 'Mirando…' : R ? 'Otra vez' : 'Probar todo', 'big', l ? ' disabled' : '') + '</div><div class="pli">' + AUTO.map((x, i) => { const r = R && R[i]; return '<div class="row' + (r ? '' : ' ptd') + '">' + sello(r ? r.e : '', r ? { ok: 'Bien', ojo: 'Ojo', mal: 'Mal' }[r.e] : '') + '<span>' + x[0] + (r ? '<small>' + esc(r.t) + '</small>' : '') + '</span></div>'; }).join('') + '</div>'; },
  mano: () => '<p>Toca una para probarla y marca si ha ido bien.</p>' + MANO.map(x => x.length === 1 ? '<h2>' + x[0] + '</h2>' : vale(x) ? '<div class="row pma"><button data-pt="m:' + x[0] + '"><span>' + x[1] + '<small>' + x[2] + '</small></span></button>' + ['si', 'no'].map(v => z(v + ':' + x[0], sello(v === 'si' ? 'ok' : 'mal'), 'pvo', ' aria-pressed="' + (G.r[x[0]] === v) + '" aria-label="' + x[1] + ': ' + (v === 'si' ? 'bien' : 'mal') + '"')).join('') + '</div>' : '').join(''),
  sim: () => '<p>Datos de mentira durante un minuto, para ver cómo reacciona PalOS. No tocan nada de verdad.</p>' + Object.keys(SIM).map(k => '<button class="row' + (on[k] > Date.now() ? ' on' : '') + '" role="switch" aria-checked="' + (on[k] > Date.now()) + '" data-pt="s:' + k + '"><span>' + SIM[k][0] + '<small>' + SIM[k][1] + '</small></span><i class="sw"></i></button>').join('') + z('movil', 'Cambiar los efectos', 'big alt') + z('falla', 'Provocar un fallo', 'big alt'),
  inf: () => '<div class="two">' + z('copia', 'Copiar informe') + z('borra', 'Borrar resultados', 'big alt') + '</div><pre class="pin" tabindex="0">' + esc(informe()) + '</pre><p><small>No lleva avisos, contactos, notas ni qué apps tienes. Solo sale de aquí si lo pegas tú en algún sitio.</small></p>'
};
const V = () => '<div class="ptb" role="tablist">' + [['auto', 'Solo'], ['mano', 'A mano'], ['sim', 'Simular'], ['inf', 'Informe']].map(t => z('t:' + t[0], t[1], 'pt1', ' role="tab" aria-selected="' + (tab === t[0]) + '"')).join('') + '</div>' + T[tab]();
function pinta() { const p = K.pane('test'); if (!p) return; const v = p.querySelector('.vb'), y = v.scrollTop; K.draw('test'); v.scrollTop = y; }
function click(a, b) {
  const i = a.indexOf(':'), o = i < 0 ? a : a.slice(0, i), x = a.slice(i + 1);
  if (o === 't') { tab = x; K.draw('test'); const p = K.pane('test'); if (p) p.querySelector('.vb').scrollTop = 0; } else if (o === 'todo') todo();
  else if (o === 'm') { const m = MANO.filter(y => y[0] === x && y.length > 1)[0]; if (m) try { m[3](); } catch (e) { apunta(e.message, 'prueba ' + x); toast('Ha fallado, está en el informe'); } }
  else if (o === 'si' || o === 'no') { if (G.r[x] === o) delete G.r[x]; else G.r[x] = o; guarda(); pinta(); }
  else if (o === 's') { if (on[x]) delete on[x]; else on[x] = Date.now() + 60000; K.tick(); pinta(); setTimeout(() => { if (K.pane('test')) pinta(); }, 60500); }
  else if (o === 'movil') K.go('movil'); else if (o === 'falla') { setTimeout(() => { throw new Error('Fallo de prueba'); }, 0); toast('Hecho. Míralo en el informe'); }
  else if (o === 'copia') { const t = informe(); K.casa().pide('cpon', t); if (!N && navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {}); toast('Informe copiado'); }
  else if (o === 'borra') { if (!b._ok) { b._ok = 1; b.textContent = 'Toca otra vez'; return; } G.r = {}; G.e = []; delete G.dedos; R = null; corre++; guarda(); pinta(); }
}
return { V, click, llega, finge, informe, oido: t => { toast('He oído: ' + t); }, atras: () => para() || quita(), fuera: () => { clearTimeout(sonT); quita(); }, ocupa: () => !!$('prb') || !!pas };
};
}
