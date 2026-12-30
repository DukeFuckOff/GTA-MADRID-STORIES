// Las uvas: las doce campanadas de Nochevieja con Pal. Salen en Tiempo del 20 de diciembre al 1 de enero.
// Van con la hora del móvil: cuatro cuartos y después doce campanadas, una cada tres segundos, desde las 00:00:00.
PalBase.uvas = K => {
const { N, S, st, two, vib, face, quieto, suena, OS } = K, CADA = 3000, CUA = [-12000, -9000, -6000, -3000], FIN = 12 * CADA, $ = i => document.getElementById(i);
let T0 = 0, ens = false, tim = 0, paso = '', comi = 0, dada = 0, G = null, raf = 0;
const epoca = d => { d = d || new Date(); return d.getMonth() === 11 && d.getDate() >= 20 || d.getMonth() === 0 && d.getDate() === 1; };
const uva = (c, n) => '<svg class="uv ' + (c || '') + '"' + (n == null ? '' : ' data-u="' + n + '"') + ' viewBox="0 0 36 44" aria-hidden="true"><ellipse cx="18" cy="22" rx="14.500" ry="20" fill="#b9d25a"/><path d="M4 26c1 10 6 16 14 16s13-6 14-16c-3 7-8 10-14 10S7 33 4 26z" fill="#8aa832"/><path d="M27 9c3 5 3.500 11 2 16" fill="none" stroke="#e9f3b8" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="11.500" cy="14" rx="3.500" ry="6.500" transform="rotate(20 11.500 14)" fill="#fbffe6"/><circle cx="18" cy="3.200" r="1.700" fill="#6d7f2a"/></svg>';
const carta = () => epoca() ? '<button class="uvc" data-z="uv:abre">' + uva() + '<span>Las uvas<small>Las doce campanadas, con Pal</small></span></button>' : '';
const van = () => Math.max(0, Math.min(12, Math.floor((Date.now() - T0) / CADA) + 1)); // campanadas que ya han sonado
// la noche de detrás: estrellas, dos filas de tejados y una torre con su reloj a las doce. Todo dibujo, y sale siempre igual
const noche = () => {
  let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, R = (x, y, w, h, c) => '<path fill="' + c + '" d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z"/>'; let e = '', a = '', b = '', v = '';
  for (let i = 0; i < 46; i++) e += '<circle cx="' + (r() * 1000 | 0) + '" cy="' + (r() * 300 | 0) + '" r="' + (.6 + r() * 1.3).toFixed(1) + '" fill="#fff" opacity="' + (.25 + r() * .6).toFixed(2) + '"/>';
  for (let x = -10; x < 1000;) { const w = 44 + r() * 60 | 0, h = 70 + r() * 90 | 0; a += R(x, 400 - h, w + 1, h, 'url(#uva1)'); if (r() > .6) a += R(x + (w / 2 | 0), 386 - h, 3, 14, '#1d4a7d'); x += w; }
  for (let x = -20; x < 1000;) { const w = 58 + r() * 70 | 0, h = 34 + r() * 62 | 0; b += R(x, 400 - h, w + 1, h, 'url(#uva2)'); for (let i = x + 9; i < x + w - 10; i += 15) for (let j = 410 - h; j < 388; j += 17) if (r() > .62) v += R(i, j, 6, 8, r() > .3 ? '#ffd98a' : '#9fdcff'); x += w; }
  const t = '<g transform="translate(704 -72)"><path fill="url(#uva1)" d="M-34 480V206h68v274zM-40 206h80l-10-14h-60zM-26 192v-30h52v30zM-30 162h60L0 118z"/><path stroke="#1d4a7d" stroke-width="3" d="M0 120V98"/><circle cy="238" r="46" fill="url(#uva3)"/><circle cy="238" r="23" fill="#fff3cf" stroke="#c99a3a" stroke-width="3"/><path d="M0 238v-16M0 238v-11" stroke="#16304f" stroke-width="3" stroke-linecap="round"/></g>';
  return '<svg class="vv-noc" aria-hidden="true" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="uva1" x2="0" y2="1"><stop stop-color="#1f4f86"/><stop offset="1" stop-color="#2f76b3"/></linearGradient><linearGradient id="uva2" x2="0" y2="1"><stop stop-color="#0c213c"/><stop offset="1" stop-color="#12345c"/></linearGradient><radialGradient id="uva3"><stop stop-color="#ffdf94" stop-opacity=".75"/><stop offset="1" stop-color="#ffdf94" stop-opacity="0"/></radialGradient></defs>' + e + a + t + b + '<g opacity=".8">' + v + '</g></svg>';
};
const on = () => !!$('uvas') && !$('uvas').hidden;
function abre(e) {
  let u = $('uvas'); if (!u) { u = document.createElement('div'); u.id = 'uvas'; u.className = 'fill'; OS.insertBefore(u, $('toast')); u.addEventListener('click', toca); }
  const d = new Date(); ens = !!e; T0 = ens ? Date.now() + 13500 : (x => Date.now() - x < FIN ? x : new Date(d.getFullYear() + 1, 0, 1).getTime())(new Date(d.getFullYear(), 0, 1).getTime()); comi = 0; dada = 0; paso = ''; para();
  u.innerHTML = noche() + '<canvas id="uvf" aria-hidden="true"></canvas><button class="uvx" data-u="x" aria-label="Cerrar">' + K.ico('x') + '</button><div class="uva"><div id="uvp"></div></div><div class="uvb"><div class="uvt" aria-live="polite"><small id="uv1"></small><b id="uv2"></b><p id="uv3"></p></div><div class="uvs" id="uv4"></div><div class="uvz" id="uv5"></div></div>';
  u.hidden = false; if (N && N.dim) N.dim(false, true); clearInterval(tim); tim = setInterval(late, 100); late();
}
function cierra() { clearInterval(tim); para(); const u = $('uvas'); if (u) { u.hidden = true; u.innerHTML = ''; } if (N && N.dim) N.dim(false, S.aod); K.tick(); }
const pon = (i, t) => { const e = $(i); if (e && e.textContent !== t) e.textContent = t; }, cara = (m, g) => { const p = $('uvp'); p.innerHTML = face(m, 'pro', 'uv'); p.style.transform = 'scale(' + (1 + g * .028) + ',' + (1 + g * .008) + ')'; };
const bota = c => { const p = $('uvp'); p.classList.remove(c); p.offsetWidth; p.classList.add(c); };
function late() {
  if (!on()) return; const d = Date.now() - T0, k = d < CUA[0] ? 'espera' : d < 0 ? 'c' + CUA.filter(x => d >= x).length : d < FIN ? 'u' + van() : 'fin', nueva = k !== paso, antes = paso; paso = k;
  if (k === 'espera') { const s = Math.ceil((CUA[0] - d + 12000) / 1000), h = s / 3600 | 0, D = h / 24 | 0; pon('uv2', D ? D + (D === 1 ? ' día' : ' días') : h ? h + ':' + two((s / 60 | 0) % 60) + ':' + two(s % 60) : (s / 60 | 0) + ':' + two(s % 60)); }
  if (!nueva) return; const u = $('uvas'); u.className = 'fill uv-' + (k === 'espera' || k === 'fin' ? k : k[0]);
  if (k === 'espera') { cara('bien', 0); pon('uv1', ens ? 'Un ensayo' : 'Faltan'); pon('uv3', ens ? 'Prepara doce uvas' : 'Deja esto abierto y Pal da las campanadas solo'); $('uv4').innerHTML = Array.apply(null, Array(12)).map((_, i) => uva('', i)).join(''); $('uv5').innerHTML = ens ? '' : '<button class="big" data-u="ens">Ensayar</button>'; return; }
  if (!$('uv4').firstChild) $('uv4').innerHTML = Array.apply(null, Array(12)).map((_, i) => uva('', i)).join('');
  $('uv5').innerHTML = '';
  if (k[0] === 'c') { if (antes[0] !== 'c') cara('serio', 0); pon('uv1', 'Los cuartos'); pon('uv2', k[1]); pon('uv3', 'Todavía no comas'); suena('cuarto', 1.5); vib(20); bota('uvm'); return; }
  if (k[0] === 'u') {
    const n = +k.slice(1); pon('uv1', 'Campanada'); pon('uv2', '' + n); pon('uv3', comi ? 'Llevas ' + comi : 'Toca la pantalla por cada uva que te comas'); bota('uvm'); suena('campana', 2); vib(70);
    for (let i = 0; i < n; i++) { const e = u.querySelector('[data-u="' + (11 - i) + '"]'); if (e) e.setAttribute('class', 'uv ' + (i === n - 1 && n === dada + 1 ? 'vuela' : 'no')); }
    if (n === dada + 1) { const e = u.querySelector('[data-u="' + (12 - n) + '"]'), a = e.getBoundingClientRect(), p = $('uvp').getBoundingClientRect(), z = K.EZ() || 1; e.style.transform = 'translate(' + (p.left + p.width / 2 - a.left - a.width / 2) / z + 'px,' + (p.top + p.height * .62 - a.top - a.height / 2) / z + 'px) scale(.5)'; }
    dada = n; setTimeout(() => { if (on() && paso === k) { cara('comer', n); bota('uvn'); } }, 420); setTimeout(() => { if (on() && paso === k) cara(n < 5 ? 'feliz' : n < 9 ? 'susto' : 'mareo', n); }, 1250); return;
  }
  cara('feliz', 12); $('uv4').innerHTML = ''; pon('uv1', ens ? 'Ensayo terminado' : 'Feliz año'); pon('uv2', ens ? '12' : '' + new Date(T0 + 864e5).getFullYear());
  pon('uv3', comi >= 12 ? 'Las doce. Pal no se lo cree' : comi ? 'Te has comido ' + comi + ' y Pal doce' : 'Pal se ha comido las doce'); $('uv5').innerHTML = '<button class="big" data-u="' + (ens ? 'ens' : 'x') + '">' + (ens ? 'Otra vez' : 'A por el año') + '</button>'; suena('hola', 1.6); vib(200); fiesta();
}
function toca(e) {
  const b = e.target.closest('[data-u]'), k = b && b.tagName === 'BUTTON' && b.dataset.u; if (k === 'x') return cierra(); if (k === 'ens') return abre(true);
  if (paso[0] === 'u' && comi < van()) { comi++; vib(12); pon('uv3', 'Llevas ' + comi); } else if (paso[0] === 'c') pon('uv3', 'Que no, que son los cuartos');
}
// fuegos artificiales, pocos y sin librerías; con «reducir movimiento» no salen
function para() { cancelAnimationFrame(raf); G = null; }
function fiesta() {
  const c = $('uvf'); if (!c || quieto() || S.niv === 0) return; const u = $('uvas'), W = c.width = u.offsetWidth, H = c.height = u.offsetHeight, x = c.getContext('2d'), col = ['#62c9f6', '#ffffff', '#ffd35a', '#ff7d6b', '#a5d64c']; let n = 0, prox = 0; G = [];
  const pum = () => { const X = W * (.12 + .76 * Math.random()), Y = H * (.12 + .4 * Math.random()), C = col[n++ % 5]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, v = 1.6 + Math.random() * 2.4; G.push([X, Y, Math.cos(a) * v, Math.sin(a) * v, 1, C]); } };
  const t0 = performance.now(); let an = t0; const paso = t => { if (!G || !on()) return; const k = Math.min(3, (t - an) / 16.7); an = t; if (t - t0 < 14000 && t > prox) { pum(); prox = t + 520; } x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.lineWidth = 3; G = G.filter(p => (p[4] -= .013 * k) > 0); G.forEach(p => { p[0] += p[2] * k; p[1] += p[3] * k; p[3] += .035 * k; p[2] *= .985; x.globalAlpha = p[4]; x.strokeStyle = p[5]; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] - p[2] * 4, p[1] - p[3] * 4); x.stroke(); }); x.globalAlpha = 1; if (G.length || t - t0 < 14000) raf = requestAnimationFrame(paso); }; raf = requestAnimationFrame(paso);
}
return { abre, cierra, on, carta, epoca, click: k => k === 'abre' && abre(false), hoy: () => { const d = new Date(); return d.getMonth() === 11 && d.getDate() === 31; } };
};
