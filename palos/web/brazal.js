// Brazal, la seguridad de PalOS: seis piezas que protegen el móvil, como las de la armadura que cubre el brazo.
// Repasa ajustes y permisos; no es un antivirus. Lo que ve se queda aquí: ni nube, ni copia, ni Pal.
PalBase.brazal = K => {
const { N, S, ico, esc, toast, pane, draw, vib, face, z } = K;
let D = null, abierta = -1, mirando = false;
const FIO = () => { try { return JSON.parse(localStorage.getItem('palbrz')) || {}; } catch (e) { return {}; } };
const fio = a => !!a.s && FIO()[a.p] === a.s; // si la app cambia de firma, se vuelve a mirar
const POR = { fuera: 'no viene de una tienda', acc: 'puede leer y tocar tu pantalla', adm: 'puede administrar el móvil', av: 'lee tus notificaciones', tec: 'es tu teclado, así que ve lo que escribes', oculta: 'no enseña ningún icono' };
const VE = { mic: 'micrófono', cam: 'cámara', sitio: 'ubicación', sms: 'mensajes', llam: 'llamadas', cont: 'contactos' };
const une = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' y ' + L[L.length - 1], alta = s => s[0].toUpperCase() + s.slice(1);
const hace = p => { const m = /^(\d{4})-(\d\d)/.exec(p || ''); if (!m) return null; const d = new Date(); return Math.max(0, (d.getFullYear() - m[1]) * 12 + d.getMonth() + 1 - m[2]); };
const pide = () => { mirando = true; if (N) { if (N.brazal) N.brazal('repasa', ''); } else setTimeout(() => llega(EJEMPLO()), 450); };
const EJEMPLO = () => { const d = new Date(Date.now() - 95 * 864e5); return { ej: 1, sdk: 30, ver: '11', clave: true, parche: d.toISOString().slice(0, 7) + '-01', cifra: 5, usb: false, guardia: !S.brzNo, viva: true, n: 23, l: [{ p: 'com.ejemplo.linterna', n: 'Linterna Pro', r: ['fuera', 'acc'], v: ['mic', 'cont'], e: 'mal', s: 'ejemplo' }, { p: 'com.ejemplo.reloj', n: 'Mi reloj', r: ['av'], v: [], e: 'ojo', s: 'ejemplo' }] }; };
function llega(d) { mirando = false; D = d; if (pane('brz')) draw('brz'); }

// cada pieza: [nombre, estado, qué pasa, dónde se arregla]
function piezas(d) {
  const m = hace(d.parche), L = d.l.filter(a => !fio(a)), F = L.filter(a => a.r.includes('fuera') || a.r.includes('oculta')), H = L.filter(a => ['acc', 'adm', 'av', 'tec'].some(k => a.r.includes(k))), peor = l => l.some(a => a.e === 'mal') ? 'mal' : l.length ? 'ojo' : 'ok', nn = (l, u, v) => l.length === 1 ? l[0].n + ' ' + u : l.length + ' apps ' + v;
  return [
    ['Cerradura', d.clave ? 'ok' : 'mal', d.clave ? 'Tienes PIN, patrón o huella' : 'No hay PIN ni patrón: quien coja el móvil, entra', 'clave'],
    ['Parches', m == null ? 'mal' : m <= 6 ? 'ok' : m <= 24 ? 'ojo' : 'mal', m == null ? 'Android ' + d.ver + ' ya no dice cuáles lleva' : 'Los últimos son de hace ' + (m < 1 ? 'menos de un mes' : m === 1 ? 'un mes' : m < 24 ? m + ' meses' : (m / 12 | 0) + ' años') + (m > 24 ? '. Si no salen más para este modelo, no instales nada de fuera' : ''), 'parche'],
    ['Cifrado', d.cifra === 3 || d.cifra === 5 ? 'ok' : d.cifra === 1 ? 'mal' : 'ojo', d.cifra === 3 || d.cifra === 5 ? 'Sin tu clave, lo de dentro no se lee' : d.cifra === 4 ? 'Está cifrado, pero sin tu clave. Se arregla pidiendo el PIN al arrancar' : d.cifra === 2 ? 'Se está cifrando' : d.cifra === 1 ? 'Lo de dentro se puede leer sacando la memoria' : 'Este móvil no sabe cifrar', 'clave'],
    ['Puertas', d.usb || d.raras ? 'ojo' : 'ok', d.usb && d.raras ? 'La depuración USB y los orígenes desconocidos están abiertos' : d.usb ? 'La depuración USB está puesta. Quítala si no la usas' : d.raras ? 'Cualquiera puede instalar desde fuera de la tienda' : 'Nada abierto por USB', d.usb ? 'puertas' : 'clave'],
    ['Apps', peor(F), F.length ? nn(F, F[0].r.includes('fuera') ? 'no viene de una tienda' : 'no enseña icono', 'para mirar') : 'Las ' + d.n + ' que has instalado son de tienda o de fiar', ''],
    ['Llaves', peor(H), H.length ? nn(H, 'tiene acceso especial', 'con acceso especial') : 'Ninguna app tiene accesos que no deba', '']
  ];
}
// la pieza dibujada: se estrecha del codo a la muñeca y encaja con la siguiente
const placa = (i, e) => { const a = 6 + i * 2.6, b = 6 + (i + 1) * 2.6, h = 84; return '<svg viewBox="0 0 100 84" preserveAspectRatio="none" aria-hidden="true"><path class="pz ' + e + '" d="M' + (i ? 3 : 10) + ' ' + a + 'L89 ' + b + 'Q98 42 89 ' + (h - b) + 'L' + (i ? 3 : 10) + ' ' + (h - a) + 'Q' + (i ? 12 : 1) + ' 42 ' + (i ? 3 : 10) + ' ' + a + 'z"/></svg>'; };
const SEL = { ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', mal: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>', ojo: '<path d="M12 5.500v8M12 18v.500"/>' }, sello = e => '<i class="pse ' + e + '" role="img" aria-label="' + { ok: 'Bien', ojo: 'Para mirar', mal: 'Mal' }[e] + '"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + SEL[e] + '</svg></i>';
const ficha = a => { const f = fio(a); return '<div class="brf"><div class="row sl">' + sello(f ? 'ok' : a.e) + '<span>' + esc(a.n) + '<small>' + (f ? 'Dijiste que te fías de ella' : alta(une(a.r.map(k => POR[k]).filter(Boolean))) + (a.v.length ? '. Tiene permiso para ' + une(a.v.map(k => VE[k])) : '')) + '</small></span></div><div class="acc">' + (f ? '' : z('br:ver-' + a.p, 'Revisar o quitar', 'pil g')) + (a.s ? z('br:fio-' + a.p, f ? 'Ya no me fío' : 'Me fío', 'pil') : '') + '</div></div>'; };
function V() {
  if (N && !N.brazal) return '<p>Esta versión de la app no trae Brazal.</p>'; if (!D) return '<div class="vacio"><p>Repasando el móvil…</p></div>'; if (D.err) return '<div class="vacio"><p>No he podido repasarlo.</p>' + z('br:repasa', 'Probar otra vez') + '</div>';
  const P = piezas(D), mal = P.filter(p => p[1] === 'mal').length, ojo = P.filter(p => p[1] === 'ojo').length, A = D.l.filter(a => !fio(a)), F = D.l.filter(fio);
  return '<div class="brc">' + face(mal ? 'susto' : ojo ? 'serio' : 'feliz', null, 'brp') + '<p><strong>' + (mal ? mal === 1 ? 'Hay una pieza suelta' : 'Hay ' + mal + ' piezas sueltas' : ojo ? ojo === 1 ? 'Una pieza para ajustar' : ojo + ' piezas para ajustar' : 'Bien atado') + '</strong><br>' + (mal || ojo ? 'Toca una y te digo qué le pasa' : 'Las seis piezas están en su sitio') + '</p>' + z('br:repasa', mirando ? 'Mirando…' : 'Repasar', 'pil') + '</div>' +
    '<div class="bpz">' + P.map((p, i) => '<button data-z="br:pz-' + i + '" aria-expanded="' + (abierta === i) + '" aria-label="' + p[0] + ': ' + { ok: 'bien', ojo: 'para mirar', mal: 'mal' }[p[1]] + '">' + placa(i, p[1]) + sello(p[1]) + '<span>' + p[0] + '</span></button>').join('') + '</div>' +
    (abierta >= 0 ? '<div class="row brd"><span><strong>' + P[abierta][0] + '</strong><small>' + esc(P[abierta][2]) + '</small></span>' + (P[abierta][1] !== 'ok' && P[abierta][3] ? z('br:ir-' + P[abierta][3], 'Arreglar', 'pil g') : P[abierta][1] !== 'ok' ? '<em>Aquí abajo</em>' : '') + '</div>' : '') +
    (A.length ? '<h2>Apps para mirar</h2>' + A.map(ficha).join('') : '') + (F.length ? '<h2>De las que te fías</h2>' + F.map(ficha).join('') : '') +
    '<h2>De guardia</h2><button class="row' + (D.guardia ? ' on' : '') + '" role="switch" aria-checked="' + !!D.guardia + '" data-z="br:guardia"><span>Mirar cada app nueva<small>' + (D.guardia && !D.viva ? 'Necesita el permiso «Panel encima de otras apps»' : 'Te avisa si instalas una que huele raro') + '</small></span><i class="sw"></i></button>' +
    '<div class="row sl"><span>Enlaces trampa en Rumbo<small>Antes de entrar mira la dirección: letras cambiadas, arrobas que esconden otra web o marcas que no son</small></span><em>Siempre</em></div>' +
    '<p><small>Brazal repasa ajustes y permisos. No es un antivirus: no abre los archivos ni busca virus dentro. Lo que ve no sale del móvil.' + (D.ej ? ' Demo: las apps son de ejemplo.' : '') + '</small></p>';
}
function click(x, b) {
  const i = x.indexOf('-'), k = i < 0 ? x : x.slice(0, i), v = i < 0 ? '' : x.slice(i + 1); vib(8);
  if (k === 'pz') { abierta = abierta === +v ? -1 : +v; return draw('brz'); } if (k === 'repasa') { pide(); return draw('brz'); }
  if (k === 'ir') return N ? N.brazal('abre', v) : toast('En el Armpal abre ese ajuste de Android'); if (k === 'ver') return N ? N.brazal('abre', 'p:' + v) : toast('En el Armpal abre su ficha, y ahí se quita');
  if (k === 'guardia') { D.guardia = !D.guardia; if (N) N.brazal('guardia', D.guardia ? '1' : '0'); else S.brzNo = !D.guardia; return draw('brz'); }
  if (k === 'fio') { const a = D.l.filter(y => y.p === v)[0], o = FIO(); if (!a) return; if (o[v]) delete o[v]; else { if (a.e === 'mal' && !b._ok) { b._ok = 1; b.textContent = '¿Seguro? Toca otra vez'; return; } o[v] = a.s; } try { localStorage.setItem('palbrz', JSON.stringify(o)); } catch (e) {} return draw('brz'); }
}
return { V, click, llega, pide, piezas, vuelve: () => { if (pane('brz') && D) pide(); }, asoma: () => { if (!D || D.err) return 'Repasa tu seguridad'; const n = piezas(D).filter(p => p[1] !== 'ok').length; return n ? n === 1 ? 'Una pieza para mirar' : n + ' piezas para mirar' : 'Bien atado'; } };
};

// ---- encender el Armpal. Una vez por arranque: la correa se tiende, Pal asoma, salta, y la correa se abre
PalBase.enciende = K => {
const { N, $, son, quieto, fin } = K; let T = [], e = null;
const cara = m => PalBase.muneco(m, 'armpal', PalBase.skin('auto', { t: 'armpal', c: PalBase.TEMA.armpal.cols[Object.keys(PalBase.TEMA.armpal.cols)[0]] }), { auto: true }), luego = (f, ms) => T.push(setTimeout(f, ms));
function acaba(ya) {
  if (!e || e._f) return; e._f = 1; T.forEach(clearTimeout); T = []; e.classList.add('abre'); fin(); setTimeout(() => { if (e) e.parentNode.removeChild(e); e = null; }, ya || quieto() ? 420 : 720);
}
function corre() {
  if (!e || e._c) return; e._c = 1; const q = quieto(); e.classList.add(q ? 'fija' : 'va'); son();
  const P = e.querySelector('.epa'), pon = m => { P.innerHTML = cara(m); }; if (q) return luego(() => acaba(), 1300);
  luego(() => pon('susto'), 1250); luego(() => pon('feliz'), 1750); luego(() => pon('bien'), 2500); luego(() => pon('guiño'), 2900); luego(() => pon('feliz'), 3150); luego(() => acaba(), 3450);
}
return () => {
  if (e) return; e = document.createElement('section'); e.id = 'enc'; e.className = 'fill'; e.setAttribute('role', 'img'); e.setAttribute('aria-label', 'PalOS se enciende');
  e.innerHTML = '<div class="eha"><div class="eve"><div class="epa">' + cara('bien') + '</div><div class="eno">' + 'PalOS'.split('').map((l, i) => '<b style="animation-delay:' + (1.85 + i * .07) + 's">' + l + '</b>').join('') + '</div></div></div><div class="ehb"></div><div class="eli"><i></i></div>';
  $('os').appendChild(e); e.onclick = () => acaba(true);
  if (!document.hidden) return corre(); const v = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', v); corre(); }; document.addEventListener('visibilitychange', v); // detrás del bloqueo, espera a que lo quites
};
};
