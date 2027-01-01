// 9.25: las pantallas con volumen. Luz y sombra según el tema, y las apps que se quedaban sosas, hechas otra vez
{
const { ico, esc } = PalBase;
const TIPO = { img: ['gal', 330], vid: ['cam', 268], aud: ['music', 20], pdf: ['read', 4], zip: ['bin', 42], doc: ['note', 212], dir: ['arch', 200] }, tipo = n => { const x = (/\.([a-z0-9]+)$/i.exec(n) || [])[1]; return !x ? 'doc' : /^(jpe?g|png|webp|gif|heic|bmp)$/i.test(x) ? 'img' : /^(mp4|mkv|webm|mov|avi|3gp)$/i.test(x) ? 'vid' : /^(mp3|ogg|m4a|wav|flac|opus|aac)$/i.test(x) ? 'aud' : /^pdf$/i.test(x) ? 'pdf' : /^(zip|rar|7z|gz|apk)$/i.test(x) ? 'zip' : 'doc'; };
const ficha = t => { const x = TIPO[t] || TIPO.doc; return '<i class="vv-fi" style="--fh:' + x[1] + '">' + ico(x[0]) + '</i>'; };
// la cara de un contacto: su inicial en un color que sale del nombre
const tinta = n => { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const cara = n => { const c = (/[^\s\d+()]/.exec(n) || [])[0]; return '<i class="vv-fi vv-cr" style="--fh:' + tinta(n) + '">' + (c ? esc(c.toUpperCase()) : ico('phone')) + '</i>'; };
const cancion = n => '<i class="vv-fi vv-cn" style="--fh:' + tinta(n) + '">' + ico('music') + '</i>';
// qué es lo copiado y qué se puede hacer con ello
const copiado = t => { t = t.trim(); return /^https?:\/\/[^\s]+$/i.test(t) ? ['web', 'Abrir', 212] : /^[+]?[\d\s().-]{9,20}$/.test(t) && t.replace(/\D/g, '').length > 8 ? ['phone', 'Llamar', 140] : /^(calle|c\/|avenida|avda|av\.|plaza|pza|paseo|camino|carretera|ronda|glorieta|street|rue)\s/i.test(t) && /\d/.test(t) ? ['maps', 'Ver en el mapa', 24] : ['note', '', 265]; };
const pieza = x => '<i class="vv-fi" style="--fh:' + x[1] + '">' + ico(x[0]) + '</i>';
// ------------------------------------------------------------ luz y sombra
// P: los colores del tema en h, s, l. Cada familia tiene su manera de levantar las cosas: brillo, papel recortado o trazo de terminal
function luz(P, t, aho, plano, lento, negro) {
  const c = (k, a, dh, dl) => 'hsla(' + (k[0] + (dh || 0)).toFixed(0) + ',' + k[1].toFixed(0) + '%,' + Math.max(0, Math.min(100, k[2] + (dl || 0))).toFixed(0) + '%,' + a + ')', claro = !negro && P.ink[2] < 50, A = P.acc, no = { pcs: claro ? '88%' : '32%', pcl: claro ? '87%' : negro ? '15%' : '25%', fl: claro ? '38%' : '74%', g1: 'transparent', g2: 'transparent', rf: 'none', sb: 'none', sc: 'none', st: 'none', hu: 'none', re: 'transparent' };
  if (plano || aho || t === 'bunker') return Object.assign(no, t === 'bunker' && !plano && !aho ? { g1: c(A, .1), sb: 'inset 0 0 0 1px ' + c(A, .9), sc: 'inset 0 0 0 1px ' + c(A, .26), st: 'inset 0 0 0 1px ' + c(A, .26), hu: 'inset 0 0 0 1px ' + c(A, .4), re: c(A, .5) } : null);
  if (t === 'clasico') return Object.assign(no, { sb: '0 3px 0 rgba(0,0,0,.22)', sc: '0 3px 0 rgba(0,0,0,.13)', st: '0 2px 0 rgba(0,0,0,.14)', hu: 'inset 0 3px 0 rgba(0,0,0,.12)' });
  const o = claro ? { pcs: no.pcs, pcl: no.pcl, fl: no.fl, g1: c(A, t === 'cristal' ? .1 : .34, 0, 8), g2: c(A, t === 'cristal' ? .06 : .2, 34, 12), sc: 'inset 0 1px 0 #fff, 0 1px 2px ' + c(P.ink, .07) + ', 0 12px 22px -16px ' + c(A, .75, 6, -34), st: 'inset 0 1px 0 rgba(255,255,255,.85), 0 1px 2px ' + c(P.ink, .12) + ', 0 5px 9px -6px ' + c(A, .6, 6, -34), hu: 'inset 0 2px 5px ' + c(A, .28, 6, -36), re: c(A, .5) }
    : { pcs: no.pcs, pcl: no.pcl, fl: no.fl, g1: c(A, .26, 0, -6), g2: c(A, .17, 38, -10), sc: 'inset 0 1px 0 rgba(255,255,255,.1), 0 14px 26px -18px #000', st: 'inset 0 1px 0 rgba(255,255,255,.13), 0 5px 10px -6px rgba(0,0,0,.8)', hu: 'inset 0 2px 6px rgba(0,0,0,.45)', re: c(A, .55) };
  o.rf = A[2] < 34 ? 'linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,.03) 52%, rgba(0,0,0,.12))' : 'linear-gradient(180deg, rgba(255,255,255,.42), rgba(255,255,255,.06) 50%, ' + c(A, .34, 6, -26) + ')'; o.sb = 'inset 0 1px 0 rgba(255,255,255,' + (A[2] < 34 ? .28 : .6) + '), 0 9px 18px -10px ' + c(A, .95, 4, claro ? -22 : -16);
  if (lento) { o.sb = 'inset 0 1px 0 rgba(255,255,255,.4)'; o.sc = o.st = claro ? '0 1px 2px ' + c(P.ink, .1) : 'inset 0 1px 0 rgba(255,255,255,.1)'; }
  return o;
}
// hoja y tarjeta: siempre un paso de claridad entre las dos, en cualquier tema y color
function tonos(P, t, aho) { const h = c => 'hsl(' + c[0].toFixed(0) + ',' + Math.min(100, c[1]).toFixed(1) + '%,' + c[2].toFixed(1) + '%)', L = P.ink[2] < 50; return aho ? ['#000', '#141414'] : PalBase.fam(t) === 'armpal' ? [h([P.bg[0], 62, 95.5]), '#fff'] : t === 'clasico' ? [h(P.bg), h(P.hi)] : L ? [h(P.bg), h([P.hi[0], P.hi[1], Math.min(99, P.hi[2] + 1)])] : [h(P.bg), h([P.hi[0], P.hi[1], P.bg[2] + (P.hi[2] - P.bg[2]) * .55])]; }
Object.assign(PalBase, { luz, tonos });
PalBase.fichas = { tinta, ficha, tipo, cara, cancion, copiado, pieza };
}
PalBase.vivo = K => {
const { N, S, $, esc, ico, two, fmt, size, save, toast, vib, face, draw, pane } = K, z = K.z, L7 = 'palcin';
const TAU = Math.PI * 2, pct = x => Math.max(0, Math.min(1, x));

// ------------------------------------------------------------ piezas
const aro = (r, k, w, id) => '<circle class="vv-ca" r="' + r + '" style="stroke-width:' + w + '"/><circle class="vv-cb' + (id ? ' ' + id : '') + '" r="' + r + '" pathLength="100" stroke-dasharray="' + (pct(k) * 100).toFixed(2) + ' 200" transform="rotate(-90)" style="stroke-width:' + w + (k > 0 ? '' : ';opacity:0') + '"/>';
const rayas = (n, m, r, a, b) => { let s = '', g = ''; for (let i = 0; i < n; i++) { const t = i / n * TAU, x = Math.sin(t), y = -Math.cos(t), p = 'M' + (x * r).toFixed(1) + ' ' + (y * r).toFixed(1) + 'L' + (x * (i % m ? a : b)).toFixed(1) + ' ' + (y * (i % m ? a : b)).toFixed(1); if (i % m) s += p; else g += p; } return '<path class="vv-r1" d="' + s + '"/><path class="vv-r2" d="' + g + '"/>'; };
const pon = (e, k) => { if (!e) return; const s = (pct(k) * 100).toFixed(2) + ' 200'; if (e._k !== s) { e._k = s; e.setAttribute('stroke-dasharray', s); e.style.opacity = k > 0 ? 1 : 0; } };
const { ficha, tipo } = PalBase.fichas;

// ------------------------------------------------------------ Tiempo
let min = 5;
const V = {
  time: () => { const q = S.tmp, sw = K.swMs(), r = S.sw.run; if (!sw) S.lap = [];
    return '<div class="vv-par vv-tie"><div class="vv-caj"><h2>Temporizador</h2><div class="vv-fil"><div class="vv-reloj"><svg class="vv-aro" viewBox="-64 -64 128 128"' + (q ? '' : ' id="vvt" tabindex="0" role="slider" aria-label="Minutos" aria-valuemin="1" aria-valuemax="60" aria-valuenow="' + min + '"') + '>' + rayas(60, 5, 61, 58, 55.5) + aro(47, q ? K.tmMs() / Math.max(1, q.dur || 1) : min / 60, 9, 'vvk') + (q ? '' : '<g id="vvp" transform="rotate(' + min * 6 + ')"><circle class="vv-po" cy="-47" r="9"/></g>') + '</svg><div class="vv-cen">' + (q ? '<div id="tm">' + fmt(K.tmMs() + 999) + '</div>' : '<b id="vvm">' + min + '</b><small>min</small>') + '</div></div>' +
      '<div class="vv-bot">' + (q ? z('vi:mas', '+1 min', 'big') + '<button class="big alt" data-s="tm0">Quitar</button>' : z('vi:va', 'Empezar', 'big')) + '</div></div>' + (q ? '' : '<div class="vv-tms">' + [1, 3, 5, 10, 15, 30].map(n => '<button data-tm="' + n + '" aria-label="' + n + ' min">' + n + '</button>').join('') + '</div>') + '</div>' +
      '<div class="vv-caj"><h2>Cronómetro</h2><div class="vv-fil"><div class="vv-reloj"><svg class="vv-aro" viewBox="-64 -64 128 128">' + rayas(60, 5, 61, 58, 55.5) + aro(47, sw % 60000 / 60000, 9, 'vvs') + '<g id="vva" transform="rotate(' + (sw % 60000 * .006).toFixed(1) + ')"><path class="vv-ag" d="M0 -61V-36"/></g></svg><div class="vv-cen"><div id="sw">' + fmt(sw) + '</div><small id="vvd">' + dec(sw) + '</small></div></div>' +
      '<div class="vv-bot"><button class="big" data-s="swgo">' + (r ? 'Pausar' : sw ? 'Seguir' : 'Empezar') + '</button>' + (r ? z('vi:lap', 'Vuelta', 'big alt') : sw ? '<button class="big alt" data-s="sw0">Poner a cero</button>' : '') + '</div></div><div id="vvl">' + vueltas() + '</div></div></div>' + K.uvas() + K.mundo(); },

// ------------------------------------------------------------ Calculadora: la cinta se queda a la izquierda
  calc: () => '<div id="calc"><div id="cd"><div class="vv-cin" data-sc="1">' + cinta() + '</div><small></small><b></b></div><div id="ck">' + ['√', 'C', '⌫', '%', '÷', 'sin', '7', '8', '9', '×', 'cos', '4', '5', '6', '−', 'tan', '1', '2', '3', '+', 'π', '±', '0', ',', '='].map(k => '<button data-k="' + k + '"' + (k === '=' ? ' class="e"' : '÷×−+'.includes(k) ? ' class="o"' : /^(√|sin|cos|tan|π)$/.test(k) ? ' class="f"' : k === 'C' || k === '⌫' || k === '%' || k === '±' ? ' class="vv-s"' : '') + '>' + k + '</button>').join('') + '</div></div>',

// ------------------------------------------------------------ Notas: papeles con color, chincheta y listas que se tachan
  note: () => { const i = K.edita(), n = S.notes[i], an = K.ancha(); if (an && !n && S.notes.length) { K.edita(0); return V.note(); }
    const papel = (x, j) => '<button class="vv-pa' + (j === i ? ' sl' : '') + '" data-n="' + j + '" data-pc="' + (x.c || 0) + '">' + (x.p ? '<i class="vv-chi">' + ico('star') + '</i>' : '') + trozo(x.t) + (x.f ? '<em>' + hace(x.f) + '</em>' : '') + '</button>';
    const orden = S.notes.map((x, j) => [x, j]).sort((a, b) => (b[0].p ? 1 : 0) - (a[0].p ? 1 : 0)), rej = '<div class="vv-rej"><button class="vv-nue" data-s="nnew"><i>' + ico('plus') + '</i><b>Nueva nota</b></button>' + orden.map(x => papel(x[0], x[1])).join('') + '</div>';
    const hoja = n ? '<div class="vv-hoj" data-pc="' + (n.c || 0) + '"><div class="vv-ba"><span class="vv-cols" role="group" aria-label="Color">' + [0, 1, 2, 3, 4].map(c => '<button data-z="vi:pc:' + c + '" data-pc="' + c + '" aria-label="' + ['Papel', 'Amarillo', 'Verde', 'Rosa', 'Azul'][c] + '" aria-pressed="' + ((n.c || 0) === c) + '"></button>').join('') + '</span>' + z('vi:li', ico('lista'), 'rd', 'Lista para tachar') + z('vi:ch', ico('star'), 'rd' + (n.p ? ' g' : ''), n.p ? 'Quitar de arriba' : 'Dejar arriba') + '<button class="rd" data-s="ndel" aria-label="Borrar nota">' + ico('bin') + '</button>' + (an ? '' : '<button class="pil g" data-s="nok">Listo</button>') + '</div><textarea id="ta" aria-label="Nota" placeholder="Escribe aquí">' + esc(n.t) + '</textarea></div>' : '';
    const nada = '<div class="vv-nada">' + face('sueño', 'pro', 'va') + '<p>Lo que apuntes se queda aquí.</p></div>';
    return an ? '<div class="nts"><div class="nli" data-sc="1">' + rej + '</div><div class="nte">' + (hoja || nada) + '</div></div>' : n ? hoja : S.notes.length ? rej : '<div class="vv-ini">' + rej + nada + '</div>'; },

// ------------------------------------------------------------ Cuenta atrás
  dia: () => { const n = K.daysTo(), d = S.dia; return '<div class="vv-par vv-dia"><div class="vv-cel">' + K.escena() + (n == null ? '<div class="vv-ct">' + face('bien', 'pro', 'di') + '<span>Pon algo que te haga ilusión</span></div>' : '<div class="vv-ct"><b class="' + (n > 99 ? 'l' : '') + '">' + (n > 0 ? n : n ? 'Ya pasó' : 'Es hoy') + '</b><span>' + (n > 0 ? (n === 1 ? 'día' : 'días') : '') + '</span><strong>' + esc(d.n || '') + '</strong><small>' + new Date(d.d + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + '</small></div>') + '</div><div><div class="ej vv-ej">' + fechas().slice(0, 4).map((x, i) => z('vi:fe:' + i, esc(x[0]), 'pil')).join('') + '</div><input class="in" id="dn" maxlength="24" aria-label="Qué esperas" placeholder="Qué esperas" value="' + esc(d.n) + '"><div class="vv-fg"><input class="in" id="dd" type="date" aria-label="Fecha" value="' + esc(d.d) + '"><button class="big" data-s="dok">Guardar</button></div></div></div>'; },

// ------------------------------------------------------------ Series
  gym: () => { const G = S.gym, q = S.tmp; let p = ''; for (let i = 0; i < Math.max(4, Math.min(12, G.n)); i++) p += '<i' + (i < G.n ? ' class="on"' : '') + '></i>';
    return '<div class="gym"><button class="ser vv-ser" data-s="mser"><svg class="vv-aro" viewBox="-64 -64 128 128" aria-hidden="true">' + aro(56, q ? K.tmMs() / Math.max(1, q.dur || 1) : 0, 8, 'vvk') + '</svg><span class="vv-sn">' + (q ? '<small>Descansa</small><b id="tm">' + fmt(K.tmMs() + 999) + '</b><span>Llevas ' + G.n + '</span>' : '<small>' + (G.n ? 'Series hechas' : 'Toca al acabar cada serie') + '</small><b>' + G.n + '</b><span class="vv-pu">' + p + '</span>') + '</span></button><div><h2>Descanso</h2><div class="tms">' + [60, 90, 120].map(n => '<button data-gr="' + n + '" aria-pressed="' + (G.r === n) + '"><b>' + n + '</b> s</button>').join('') + '</div><button class="big alt" data-s="mmenos">Quitar una</button><button class="big alt" data-s="mcero">Empezar de cero</button></div></div>'; },

// ------------------------------------------------------------ Cartel
  cartel: () => '<div class="vv-par vv-car"><div><button class="vv-pla" data-s="mens" data-ct="' + S.car.c + '" aria-label="Enseñar"><span id="vvc">' + esc(txt || 'Un momento') + '</span></button><div class="vv-tin" role="group" aria-label="Color del cartel">' + [['tema', 'Del tema'], ['blanco', 'Blanco'], ['negro', 'Negro'], ['aviso', 'Amarillo']].map(x => '<button data-z="vi:ct:' + x[0] + '" data-ct="' + x[0] + '" aria-pressed="' + (S.car.c === x[0]) + '" aria-label="' + x[1] + '"><i>A</i></button>').join('') + '</div></div><div><p>Letras enormes giradas hacia quien tienes delante, para enseñar el brazo sin hablar.</p><input class="in" id="ctx" maxlength="80" aria-label="Qué pone" placeholder="Qué pone" value="' + esc(txt) + '"><button class="big" data-s="mens">Enseñar</button></div></div><div class="ej">' + ['Un momento', 'Gracias', '¿Me ayudas?', 'No te oigo', 'La cuenta, por favor'].map(x => '<button data-car="' + x + '">' + x + '</button>').join('') + '</div>',

// ------------------------------------------------------------ Nube
  cloud: () => { const cl = K.nube(), B = K.ocupada() ? '<p class="vv-ocu"><strong>' + esc(K.ocupada()) + '</strong></p>' : '';
    if (!cl.on) return '<div class="vv-par"><div class="vv-nub">' + nubeDib(0) + '</div><div><p>Tus archivos viven en tu nube y aquí solo se bajan cuando los abres. Vale cualquiera con WebDAV, como Koofr o Nextcloud.</p><input class="in" id="cu" type="url" aria-label="Dirección WebDAV" value="https://app.koofr.net/dav/Koofr"><input class="in" id="cn" type="email" autocomplete="off" aria-label="Usuario" placeholder="Usuario o correo"><input class="in" id="cp" type="password" autocomplete="off" aria-label="Contraseña de aplicación" placeholder="Contraseña de aplicación"><button class="big" data-s="cin">Conectar</button>' + B + '</div></div>';
    const tot = cl.free != null ? cl.used + cl.free : 0, u = tot ? cl.used / tot : 0, s = K.elegido();
    return '<div class="vv-nu"><div class="vv-nub">' + nubeDib(tot ? Math.max(.06, u) : .3) + (tot ? '<b>' + Math.round(u * 100) + ' %</b>' : '') + '</div><div class="vv-nd">' + (tot ? '<h2>' + size(cl.free) + ' libres</h2><p>' + size(cl.used) + ' de ' + size(tot) + '</p>' : '') + '<div class="two"><button class="big" data-s="cup">Subir</button><button class="big alt" data-s="cmv">Subir y liberar</button></div></div></div>' + B + '<p><small>«Subir y liberar» borra el archivo del móvil cuando ya está comprobado en la nube.</small></p>' +
      cl.files.map((f, i) => '<button class="row' + (s === i ? ' sl' : '') + '" data-f="' + i + '">' + ficha(tipo(f.n)) + '<span>' + esc(f.n) + '</span><em>' + size(f.s) + '</em></button>' + (s === i ? '<div class="two"><button class="big" data-s="cop">Abrir</button><button class="big alt" data-s="cdel">Borrar</button></div>' : '')).join('') + (cl.files.length ? '' : '<p>Todavía no has subido nada.</p>') +
      '<h2>Tu PalOS</h2>' + (cl.hold ? '<p><strong>En esta nube ya hay una copia de otro PalOS. Hasta que elijas no se toca.</strong></p><button class="big alt" data-s="cmi">Quedarme con lo de este móvil</button>' : '') + '<p>Mundos, notas y ajustes se copian solos a tu nube. Las fotos de fondo no.</p><button class="big alt" data-s="cre">Recuperar la copia</button>' + (N ? '<button class="big alt" data-s="cout">Desconectar</button>' : '<p><small>Demo: archivos de ejemplo. En el móvil conectas tu propia nube.</small></p>'); },

// ------------------------------------------------------------ Recientes: cada carta enseña cómo dejaste la app
  rec: () => S.rec.length ? '<div class="cartas vv-cts">' + S.rec.map(k => '<div class="carta vv-cta"><button data-go="' + esc(k) + '"><span class="vv-mi" data-mv="' + esc(k) + '"></span><span class="vv-pie"><span class="ap"><i data-ic="' + esc(k) + '">' + K.glyph(k) + '</i></span><span><b>' + esc(K.nom(k)) + '</b><small>' + esc(K.asoma(k)) + '</small></span></span></button><button class="cx" data-rx="' + esc(k) + '" aria-label="Quitar ' + esc(K.nom(k)) + '">' + ico('x') + '</button></div>').join('') + '</div>' : '<div class="vv-nada">' + face('sueño', 'pro', 'vr') + '<p>Aquí sale lo último que abras desde PalOS.</p></div>'
};
const dec = ms => ',' + two(ms % 1000 / 10 | 0);
const vueltas = () => { const L = S.lap || []; return L.length ? '<ol>' + L.map((t, i) => [t - (L[i - 1] || 0), t, i + 1]).reverse().map(x => '<li><span>' + x[2] + '</span><b>' + fmt(x[0]) + dec(x[0]) + '</b><em>' + fmt(x[1]) + '</em></li>').join('') + '</ol>' : ''; };
// notas
const hace = f => { const d = new Date(f), h = new Date(); return d.toDateString() === h.toDateString() ? two(d.getHours()) + ':' + two(d.getMinutes()) : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); };
const trozo = t => { const L = t.trim().split('\n').filter(x => x.trim()).slice(0, 7); if (!L.length) return '<b>Nota nueva</b>'; const f = x => /^[☐☑] ?/.test(x) ? '<span class="vv-ta' + (x[0] === '☑' ? ' ya' : '') + '">' + esc(x.slice(1).trim().slice(0, 60)) + '</span>' : '<span>' + esc(x.slice(0, 120)) + '</span>'; return (/^[☐☑]/.test(L[0]) ? f(L[0]) : '<b>' + esc(L[0].slice(0, 70)) + '</b>') + L.slice(1).map(f).join(''); };
// calculadora: la cinta vive en este móvil y no va a la nube
let CI = []; try { CI = (JSON.parse(localStorage.getItem(L7)) || []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string').slice(-20); } catch (e) { CI = []; }
const cinta = () => CI.length ? CI.map((x, i) => '<button data-z="vi:ci:' + i + '"><small>' + esc(x[0]) + '</small><span>' + esc(x[1]) + '</span></button>').join('') + z('vi:cx', 'Borrar la cinta', 'vv-cx') : '';
function cuenta(ex, r) { if (!ex || r === 'Error' || !/[÷×−+]|√|sin|cos|tan/.test(ex)) return; const u = CI[CI.length - 1]; if (u && u[0] === ex && u[1] === r) return; CI.push([ex, r]); CI = CI.slice(-20); guardaC(); }
const guardaC = () => { try { localStorage.setItem(L7, JSON.stringify(CI)); } catch (e) {} const v = pane('calc'), c = v && v.querySelector('.vv-cin'); if (c) { c.innerHTML = cinta(); c.scrollTop = 1e6; } };
// cuenta atrás: fechas que le suenan a cualquiera, siempre la próxima
function fechas() { const h = new Date(), y = h.getFullYear(), s = (m, d) => { let f = new Date(y, m - 1, d); if (f < new Date(y, h.getMonth(), h.getDate())) f = new Date(y + 1, m - 1, d); return f.getFullYear() + '-' + two(m) + '-' + two(d); }; return [['Nochevieja', s(12, 31)], ['Reyes', s(1, 6)], ['San Valentín', s(2, 14)], ['El verano', s(6, 21)], ['Halloween', s(10, 31)], ['Navidad', s(12, 25)]].sort((a, b) => a[1] < b[1] ? -1 : 1); }
// nube que se llena
const nubeDib = k => { const y = (74 - 58 * pct(k)).toFixed(1); return '<svg viewBox="0 0 120 84" aria-hidden="true"><defs><clipPath id="vvn"><path d="M31 76a22 22 0 0 1-3-43.800A30 30 0 0 1 85 27a25 25 0 0 1 5 49z"/></clipPath></defs><g clip-path="url(#vvn)"><path class="vv-n0" d="M0 0h120v84H0z"/><g class="vv-ola"><path class="vv-n1" d="M-40 ' + y + 'q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0V90H-40z"/></g><path class="vv-n2" d="M30 40a22 22 0 0 1 16-20" /></g><path class="vv-n3" d="M31 76a22 22 0 0 1-3-43.800A30 30 0 0 1 85 27a25 25 0 0 1 5 49z"/></svg>'; };
let txt = '';

// ------------------------------------------------------------ lo que pasa después de pintar
function tras(k, v) {
  if (k === 'time') { const e = v.querySelector('#vvt'); if (e) dial(e); }
  if (k === 'calc') { const c = v.querySelector('.vv-cin'); if (c) c.scrollTop = 1e6; }
  if (k === 'note') { const t = v.querySelector('#ta'); if (t) t.onclick = () => tacha(t); }
  if (k === 'cartel') { const i = v.querySelector('#ctx'); i.oninput = () => { txt = i.value; encaja(v); }; encaja(v); }
  [].forEach.call(v.querySelectorAll('input[type=range]'), e => e.style.setProperty('--v', (e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0))));
  if (k === 'rec') [].forEach.call(v.querySelectorAll('[data-mv]'), mini);
}
// recién abierta aún no tiene tamaño: se mide en cuanto lo tenga
const listo = (e, f, n) => { if (e.clientWidth) f(); else if ((n || 0) < 20) setTimeout(() => listo(e, f, (n || 0) + 1), 25); };
function encaja(v) { const s = v.querySelector('#vvc'), p = s && s.parentNode; if (!s) return; if (!p.clientWidth) return listo(p, () => encaja(v)); s.textContent = txt.trim() || 'Un momento'; let f = p.clientHeight > 200 ? 110 : 64; do { s.style.fontSize = f + 'px'; f -= 4; } while (f > 14 && (s.scrollWidth > p.clientWidth - 20 || s.offsetHeight > p.clientHeight - 14)); }
// tocar el cuadrito de una línea la tacha
function tacha(t) { const p = t.selectionStart; if (p !== t.selectionEnd) return; const a = t.value.lastIndexOf('\n', p - 1) + 1, c = t.value[a]; if ((c !== '☐' && c !== '☑') || p - a > 2) return; const s = t.scrollTop; t.value = t.value.slice(0, a) + (c === '☐' ? '☑' : '☐') + t.value.slice(a + 1); t.setSelectionRange(p, p); t.scrollTop = s; vib(12); t.dispatchEvent(new Event('input', { bubbles: true })); }
// el aro del temporizador se gira con el dedo
function dial(e) {
  const pinta = () => { $('vvm').textContent = min; pon(e.querySelector('.vvk'), min / 60); $('vvp').setAttribute('transform', 'rotate(' + min * 6 + ')'); e.setAttribute('aria-valuenow', min); }, cambia = n => { n = Math.max(1, Math.min(60, n)); if (n === min) return; min = n; vib(6); pinta(); };
  const da = q => { const l = K.loc(q), r = K.marco(e), a = Math.atan2(l.x - r.x - r.w / 2, -(l.y - r.y - r.h / 2)); let n = Math.round((a < 0 ? a + TAU : a) / TAU * 60); if (min > 50 && n < 10) n = 60; else if (min < 10 && n > 50) n = 1; cambia(n || (min > 30 ? 60 : 1)); };
  let on = false; e.onpointerdown = q => { on = true; e.setPointerCapture(q.pointerId); da(q); }; e.onpointermove = q => { if (on) da(q); }; e.onpointerup = e.onpointercancel = () => { on = false; }; e.onkeydown = q => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[q.key]; if (d) { q.preventDefault(); cambia(min + d); } else if (q.key === 'Enter') click('va'); };
}
// mientras corre algo: lo llama el reloj de Tiempo
function late() { const s = document.querySelector('#view .vvs'); if (S.tmp) [].forEach.call(document.querySelectorAll('#view .vvk'), m => pon(m, K.tmMs() / Math.max(1, S.tmp.dur || 1))); if (s) { const t = K.swMs(); pon(s, t % 60000 / 60000); $('vva').setAttribute('transform', 'rotate(' + (t % 60000 * .006).toFixed(1) + ')'); $('vvd').textContent = dec(t); } }

// ------------------------------------------------------------ miniaturas de Recientes. Solo en la memoria: al cerrar PalOS no queda nada
const MI = {};
function guarda(k) { // copia de lo que se ve, sin nada que se pueda tocar ni nombres repetidos
  if (!k || k === 'rec' || k === 'elige' || k === 'cam' || k === 'ia' || K.lento()) return; const p = $('p0'); if (!p || !p.clientWidth) return; const v = p.querySelector('.vb'), c = v && v.cloneNode(true); if (!c || c.querySelectorAll('*').length > 900) return; const T = [].map.call(v.querySelectorAll('textarea, input'), e => e.type === 'password' ? '' : e.value);
  [].forEach.call(c.querySelectorAll('textarea, input'), (e, i) => { if (e.type === 'range') return; const d = document.createElement('div'); d.className = (e.className || '') + ' vv-cam'; if (e.id) d.id = e.id; d.textContent = T[i] || e.placeholder || ''; e.parentNode.replaceChild(d, e); });
  [].forEach.call(c.querySelectorAll('*'), e => { [].slice.call(e.attributes).forEach(a => { if (/^(data-(?!pc|ct|ic)|role|tabindex|name)/.test(a.name)) e.removeAttribute(a.name); }); if (e.tagName === 'BUTTON') e.tabIndex = -1; });
  MI[k] = { h: p.querySelector('h1').textContent, c, y: v.scrollTop, w: p.clientWidth, a: p.clientHeight, m: !!p.closest('.mesa') };
}
function mini(e) {
  if (!e.clientWidth) return listo(e, () => mini(e));
  const k = e.dataset.mv, m = MI[k]; if (!m) { e.className += ' vv-sin'; e.innerHTML = '<span class="ap"><i>' + K.glyph(k) + '</i></span>'; return; } const w = e.clientWidth, s = w / m.w, d = document.createElement('span'); d.className = 'vv-cop pane' + (m.m ? ' mesa' : ''); d.setAttribute('aria-hidden', 'true'); d.style.width = m.w + 'px'; d.style.height = m.a + 'px'; d.style.transform = 'scale(' + s + ')';
  const h = document.createElement('span'); h.className = 'vv-h1'; h.textContent = m.h; d.appendChild(h); const c = m.c.cloneNode(true); d.appendChild(c); e.appendChild(d); c.scrollTop = m.y; [].forEach.call(c.querySelectorAll('.ixc'), x => { x.scrollTop = 0; });
}

// ------------------------------------------------------------ linterna de pantalla: arriba y abajo, cuánta; a los lados, de fría a cálida
let LA = { k: 1, t: .5, r: false };
function lampara() {
  const e = $('lamp'); if (!e._v) { e._v = 1; let g = null; e.innerHTML = '<div class="vv-foc"></div><p>Arrastra: arriba, más luz; a la derecha, más cálida</p><div class="vv-lam"><button data-la="r">Roja</button><button data-la="x">Apagar</button></div>';
    e.onpointerdown = q => { if (q.target.closest('[data-la]')) return; const l = K.loc(q); g = { x: l.x, y: l.y, k: LA.k, t: LA.t, m: 0 }; e.setPointerCapture(q.pointerId); }; e.onpointermove = q => { if (!g) return; const l = K.loc(q), dx = l.x - g.x, dy = l.y - g.y; g.m = Math.max(g.m, Math.hypot(dx, dy)); if (g.m < 8) return; LA.k = Math.max(.08, pct(g.k - dy / K.OH() * 1.3)); LA.t = pct(g.t + dx / K.OW() * 1.3); foco(); };
    e.onpointerup = e.onpointercancel = q => { const o = g; g = null; if (o && o.m < 8 && q.type === 'pointerup') K.torch(false); }; e.onclick = q => { const b = q.target.closest('[data-la]'); if (!b) return; q.stopPropagation(); if (b.dataset.la === 'x') return K.torch(false); LA.r = !LA.r; vib(8); foco(); }; }
  foco();
}
function foco() { const e = $('lamp'), k = LA.k, t = LA.t, C = LA.r ? [255, 26, 10] : t < .5 ? [214 + 82 * t, 232 + 46 * t, 255] : [255, 255 - 90 * (t - .5), 255 - 250 * (t - .5)], f = m => 'rgb(' + C.map(x => Math.round(Math.min(255, x) * m)).join(',') + ')'; e.style.background = f(k); e.style.color = k * (LA.r ? .35 : 1) > .5 ? '#222' : '#ddd'; e.firstChild.style.background = 'radial-gradient(circle, ' + f(Math.min(1, k * 1.25 + .05)) + ' 0, ' + f(k) + ' 70%)'; e.querySelector('[data-la=r]').setAttribute('aria-pressed', LA.r); }

// ------------------------------------------------------------ pulsaciones
function click(x, b) {
  const p = x.split(':'), k = p[0], a = p[1], n = S.notes[K.edita()]; vib(8);
  if (k === 'va') { K.ponT(min * 60000); return draw('time'); }
  if (k === 'mas') { if (!S.tmp) return; const r = K.tmMs() + 60000, d = (S.tmp.dur || 0) + 60000; K.ponT(r); S.tmp.dur = Math.max(d, r); save(true); return draw('time'); }
  if (k === 'lap') { S.lap = (S.lap || []).concat(K.swMs()).slice(-30); save(true); const e = $('vvl'); if (e) e.innerHTML = vueltas(); return; }
  if (k === 'ci') { const c = CI[+a]; return c && K.numero(c[1]); } if (k === 'cx') { CI = []; return guardaC(); }
  if (k === 'pc' && n) { n.c = +a; save(true); [].forEach.call(b.parentNode.children, e => e.setAttribute('aria-pressed', e === b)); b.closest('.vv-hoj').dataset.pc = a; const s = document.querySelector('.vv-pa.sl'); if (s) s.dataset.pc = a; return; }
  if (k === 'ch' && n) { n.p = !n.p; save(true); return draw('note'); }
  if (k === 'li' && n) { const t = $('ta'), v = t.value, q = t.selectionStart, i = v.lastIndexOf('\n', q - 1) + 1, ya = /^[☐☑] ?/.exec(v.slice(i)); t.value = v.slice(0, i) + (ya ? v.slice(i + ya[0].length) : '☐ ' + v.slice(i)); const o = Math.max(i, q + (ya ? -ya[0].length : 2)); t.focus(); t.setSelectionRange(o, o); t.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (k === 'fe') { const f = fechas()[+a]; $('dn').value = K.tr(f[0]); $('dd').value = f[1]; S.dia = { n: K.tr(f[0]), d: f[1] }; save(); K.build(); return draw('dia'); }
  if (k === 'ct') { S.car.c = a; save(true); const v = pane('cartel'); if (v) { v.querySelector('.vv-pla').dataset.ct = a; [].forEach.call(b.parentNode.children, e => e.setAttribute('aria-pressed', e === b)); } }
}
// una línea nueva dentro de una lista empieza con su cuadrito. Se mira el texto y no la tecla: muchos teclados de Android no la dicen
let lar = 0; document.addEventListener('focusin', e => { if (e.target.id === 'ta') lar = e.target.value.length; });
document.addEventListener('input', e => { if (e.target.id !== 'ta') return; const t = e.target, q = t.selectionStart, v = t.value, uno = v.length === lar + 1; lar = v.length; if (!uno || v[q - 1] !== '\n') return; const i = v.lastIndexOf('\n', q - 2) + 1, m = /^[☐☑] ?/.exec(v.slice(i, q - 1)); if (!m) return; const sola = !v.slice(i + m[0].length, q - 1).trim(), a = sola ? i : q; t.value = v.slice(0, a) + (sola ? '' : '☐ ') + v.slice(q); lar = t.value.length; t.setSelectionRange(sola ? a : a + 2, sola ? a : a + 2); }, true);
document.addEventListener('input', e => { if (e.target.type === 'range') e.target.style.setProperty('--v', (e.target.value - (e.target.min || 0)) / ((e.target.max || 100) - (e.target.min || 0))); });
function sana() { S.notes.forEach(n => { n.c = n.c > 0 && n.c < 5 ? n.c | 0 : 0; n.p = n.p === true; if (!isFinite(n.f)) n.f = 0; }); if (['tema', 'blanco', 'negro', 'aviso'].indexOf(S.car.c) < 0) S.car.c = 'tema'; S.lap = S.lap.filter(x => typeof x === 'number' && isFinite(x)); }
const papel = i => { const e = document.querySelector('.nli .vv-pa.sl'), x = S.notes[i]; if (e && x) e.innerHTML = (x.p ? '<i class="vv-chi">' + ico('star') + '</i>' : '') + trozo(x.t) + '<em>' + hace(x.f) + '</em>'; };
return { V, papel, luz: PalBase.luz, tras, click, late, cuenta, guarda, olvida: k => { if (k) delete MI[k]; else for (const x in MI) delete MI[x]; }, lampara, sana, trozo, ficha, tipo, cartel: () => S.car.c, texto: t => { txt = t; } };
};
