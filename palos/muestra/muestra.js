{
let fr = null; const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
// id, nombre, material de Pal, fondo, acento
const TEMA = [['armpal', 'Armpal', 'Goma', '#ffffff', '#62c9f6'], ['liquido', 'Líquido', 'Cristal', '#dff2fd', '#0b6ba3'], ['onix', 'Ónix', 'Piedra', '#12100e', '#c6b08a'], ['orbita', 'Vector', 'Vinilo', '#101010', '#fa7043'], ['neon', 'Esmalte', 'Esmalte', '#103d2a', '#d9e4de'], ['cristal', 'Porcelana', 'Porcelana', '#e4e5e7', '#b02d10'], ['bunker', 'Búnker', 'Píxel', '#0a0f0b', '#88d68b'], ['clasico', 'Clásico', 'Papel', '#b22c18', '#fbd0b4'], ['cosmos', 'Cosmos', 'Polvo de estrellas', '#12081f', '#c78cf7'], ['abismo', 'Abisal', 'Agua', '#052a30', '#5fe8dc'], ['alba', 'Alba', 'Luna', '#070b14', '#75aefa'], ['solar', 'Sistema solar', 'Sol', '#0c0e1d', '#fcb94a'], ['aurora', 'Aurora', 'Hielo', '#0b161e', '#76e6ae'], ['nubes', 'Nubes', 'Nube', '#e4effb', '#0f64c4']];
const ESCENA = [['Inicio', 'inicio', 'apps'], ['Escribir', 'nota', 'teclado'], ['Dos apps', 'musica', 'pal']];
// ---- idioma: la página está en español y esto la cambia entera
const DIC = {}; `Un móvil plegable que se lleva en el antebrazo. Gíralo con el dedo y tócalo para abrirlo o cerrarlo.=A foldable phone you wear on your forearm. Drag to spin it, tap to open or close it.
Apertura=Opening
Cargando el modelo=Loading the model
Modelo original=Original model
Versión anuncio=Ad version
Último diseño=Latest design
Correa=Strap
USB=USB
USB-C=USB-C
Inicio=Home
Escribir=Write
Dos apps=Two apps
Brazo=Arm
Soltar la correa=Undo the strap
Ver las piezas=Show the parts
Ver por detrás=See the back
Qué se ve en las pantallas=What the screens show
Tema de PalOS=PalOS theme
Vista=View
Modelo=Model
Modelo 3D del Armpal. Arrastra para girarlo, tócalo para abrirlo o cerrarlo. Con el teclado: flechas e Intro=3D model of the Armpal. Drag to spin it, tap to open or close it. With a keyboard: arrows and Enter
Líquido=Liquid
Ónix=Onyx
Esmalte=Enamel
Porcelana=Porcelain
Cosmos=Cosmos
Abisal=Abyss
Alba=Dawn
Sistema solar=Solar system
Aurora=Aurora
Nubes=Clouds
Polvo de estrellas=Stardust
Agua=Water
Luna=Moon
Sol=Sun
Hielo=Ice
Nube=Cloud
Búnker=Bunker
Clásico=Classic
Goma=Rubber
Cristal=Glass
Piedra=Stone
Vinilo=Vinyl
Píxel=Pixel
Papel=Paper
El Armpal en un minuto y pico=The Armpal in just over a minute
Vídeo en inglés, con subtítulos. La voz es de una IA y el plegable es un diseño 3D: todavía no está fabricado.=The voice is AI-generated and the foldable is a 3D design: it hasn't been built yet.
Vídeo que explica el Armpal=Video explaining the Armpal
Tres pantallas, cada una para lo suyo=Three screens, each with its own job
Arriba, lo que miras=On top, what you look at
Se levanta como un portátil o se abre del todo, a 180°, y las dos pantallas se hacen una. La cámara frontal va en su marco, a la altura de la cara.=It lifts like a laptop or opens all the way to 180°, and both screens become one. The front camera sits in its frame, at face height.
Abajo, lo que tocas=Below, what you touch
Se queda fija al brazo: el teclado, los mandos o una segunda app. Las dos juntas son casi un cuadrado.=It stays fixed to your arm: keyboard, controls or a second app. Together they make almost a square.
Fuera, lo justo=Outside, just enough
Cerrado enseña la hora y quién avisa. Al abrirlo se apaga y, abierto del todo, se gira para quien tengas delante.=Closed, it shows the time and who's calling you. It turns off as you open it and, fully open, flips for the person in front of you.
PalOS ya funciona. Enciéndelo=PalOS already works. Turn it on
Es el sistema de verdad, no un vídeo: abre apps, cambia de tema, mueve los iconos o pregúntale algo a Pal. Lo que en el móvil usa Android (llamadas, cámara, archivos) aquí sale con datos de ejemplo.=This is the real system, not a video: open apps, switch themes, move icons or ask Pal something. Whatever uses Android on the phone (calls, camera, files) shows sample data here.
Encender PalOS=Turn on PalOS
A pantalla completa=Full screen
Cerrar=Close
Inicio de PalOS con el tema Armpal=PalOS home with the Armpal theme
Pal vive dentro y cambia de material con cada tema=Pal lives inside and changes material with every theme
Lo que trae puesto=What comes built in
Apps de PalOS=PalOS apps
Anterior=Previous
Siguiente=Next
La seguridad. Repasa cerradura, parches, permisos y apps raras, y avisa de enlaces trampa.=Security. It checks your lock, patches, permissions and odd apps, and warns you about trap links.
El navegador propio, con su buscador, Brújula.=Our own browser, with its own search engine, Brújula.
Grabadora=Recorder
Un botón, tu voz y ya. Se queda en tu móvil.=One button and your voice. It stays on your phone.
Tonos=Tones
Veintiocho sonidos propios, hechos con el material de cada tema.=Twenty-eight sounds of our own, made with each theme's material.
Tiempo=Clock
Temporizador, cronómetro y la hora en otras ciudades.=Timer, stopwatch and the time in other cities.
Por dónde vamos=Where we are
PalOS 9.32, hecho=PalOS 9.32, done
Catorce temas, navegador, buscador, teclado, bloqueo, seguridad y apps propias. En español y en inglés.=Fourteen themes, browser, search, keyboard, lock screen, security and our own apps. In Spanish and English.
En un móvil de verdad, probado=On a real phone, tested
La 9.2.2 va en un Samsung Galaxy J7 de 2017 a 59 imágenes por segundo.=Version 9.2.2 runs on a 2017 Samsung Galaxy J7 at 59 frames per second.
El no plegable, ahora=The non-foldable, now
El J7 con su propia ROM, montado en la correa.=The J7 with its own ROM, mounted on the strap.
El plegable, después=The foldable, next
Es el modelo de arriba: un diseño 3D, todavía sin fabricar. Su PalOS ya funciona y se puede probar; las pantallas de aquí son capturas suyas.=It's the model above: a 3D design, not built yet. Its PalOS already works and can be tried; the screens here are captures of it.
Cámara frontal=Front camera
Tres cámaras=Three cameras
Pantalla de fuera=Outer screen
Bisagra=Hinge
Lo de dentro es una propuesta: todavía no hay una placa hecha.=The inside is a proposal: no board has been built yet.
Pantalla de arriba=Top screen
Pantalla de abajo=Bottom screen
Procesador=Processor
Memoria=Memory
Cámara de vapor=Vapour chamber
Ventiladores=Fans
Baterías=Batteries
Altavoces=Speakers
Vibración=Vibration motor
Botones=Buttons
USB y carga=USB and charging
Cuero sintético=Synthetic leather
Metal=Metal
Este navegador no puede enseñar el modelo en 3D.=This browser can't show the 3D model.`.split('\n').forEach(l => { const i = l.indexOf('='); DIC[l.slice(0, i)] = l.slice(i + 1); });
let EN = (() => { let g = ''; try { g = localStorage.armidi || ''; } catch (e) {} return g ? g === 'en' : !/^(es|ca|gl|eu)/i.test(navigator.language || 'es'); })();
const tr = s => EN && DIC[s] || s;
const traduce = r => { const w = document.createTreeWalker(r, 5); let n = r; while (n) { if (n.nodeType === 3) { const v = n._es || n.nodeValue.trim(); if (DIC[v]) { n._es = v; n.nodeValue = tr(v); } } else for (const a of ['aria-label', 'alt', 'title']) { const v = n._at && n._at[a] || n.getAttribute(a); if (v && DIC[v]) { (n._at = n._at || {})[a] = v; n.setAttribute(a, tr(v)); } } n = w.nextNode(); } };
const foto = n => 'img/' + (EN && !/^m_/.test(n) ? 'en/' : '') + n + '.webp', fotos = () => document.querySelectorAll('img[data-f]').forEach(i => { i.src = foto(i.dataset.f); });
const APPS = [['brz', 'Brazal', 'La seguridad. Repasa cerradura, parches, permisos y apps raras, y avisa de enlaces trampa.'], ['web', 'Rumbo', 'El navegador propio, con su buscador, Brújula.'], ['graba', 'Grabadora', 'Un botón, tu voz y ya. Se queda en tu móvil.'], ['tonos', 'Tonos', 'Veintiocho sonidos propios, hechos con el material de cada tema.'], ['time', 'Tiempo', 'Temporizador, cronómetro y la hora en otras ciudades.']];
$('es').innerHTML = ESCENA.map((e, i) => `<button data-e="${i}" aria-pressed="${!i}">${e[0]}</button>`).join('');
$('te').innerHTML = TEMA.map((t, i) => `<button data-t="${i}" aria-pressed="${!i}"><i style="background:${t[4]};border-color:${t[3]}"></i>${t[1]}</button>`).join('');
$('pl').innerHTML = TEMA.map(t => `<figure><img data-f="m_${t[0]}" alt="" width="600" height="520" loading="lazy"><b>${t[2]}</b><span>${t[1]}</span></figure>`).join('');
$('car').innerHTML = APPS.map(a => `<figure><img data-f="g_${a[0]}" alt="${a[1]}" width="1280" height="720" loading="lazy"><b>${a[1]}</b><p>${a[2]}</p></figure>`).join('');
const pasa = n => $('car').scrollBy({ left: n * ($('car').firstChild.offsetWidth + 20), behavior: quieto ? 'auto' : 'smooth' });
$('an').onclick = () => pasa(-1); $('si').onclick = () => pasa(1); $('car').onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); pasa(e.key === 'ArrowLeft' ? -1 : 1); } };
const idioma = v => { EN = v; document.documentElement.lang = v ? 'en' : 'es'; $('len').textContent = v ? 'Español' : 'English'; $('len').lang = v ? 'es' : 'en'; traduce(document.body); fotos(); if (idioma.va) idioma.va(); };
$('len').onclick = () => { try { localStorage.armidi = EN ? 'es' : 'en'; } catch (e) {} idioma(!EN); if (fr) enciende(); }; idioma(EN);
const marca = (cont, b) => [...cont.children].forEach(x => x.setAttribute('aria-pressed', x === b));

// ---- PalOS dentro de la página: se dibuja a su tamaño y se encoge entero
const encaja = () => { if (!fr) return; const w = $('pan').clientWidth, h = $('pan').clientHeight, k = document.body.classList.contains('todo') ? w > h ? Math.max(1, Math.min(w / 640, h / 360)) : 1 : w / 640; fr.style.width = w / k + 'px'; fr.style.height = h / k + 'px'; fr.style.transform = `scale(${k})`; };
const enciende = () => { fr = document.createElement('iframe'); fr.name = 'pal-' + (EN ? 'en' : 'es'); fr.src = 'palos/index.html'; fr.title = 'PalOS'; $('pan').replaceChildren(fr); $('gr').hidden = false; encaja(); fr.focus(); }; $('on').onclick = enciende;
const todo = v => { document.body.classList.toggle('todo', v); $('ce').hidden = !v; encaja(); (v ? $('ce') : $('gr')).focus(); };
$('gr').onclick = () => todo(true); $('ce').onclick = () => todo(false); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ce').hidden) todo(false); }); const rp = new ResizeObserver(encaja); rp.observe($('pan'));

// ---- el modelo
async function monta() {
  const cv = $('c3'), A = await ArmpalEscena(cv, { foto3: 1 }), T = A.T, V = A.V, cam = A.cam, D = { ab: 140, yaw: -.42, pit: .42, co: 0, pz: 0 };
  if (!quieto) { V.ab = 0; V.yaw = -.95; } let te = 0, es = 0, sucio = true, piezas = false, dado = false, ve = true, vez = 0;
  const viste = async () => { const n = ++vez, t = TEMA[te][0], L = await Promise.all([ESCENA[es][1], ESCENA[es][2], 'fuera'].map(k => A.tex(foto(t + '_' + k)))); if (n === vez) { A.viste(L); sucio = true; } };
  let PZ, li, pu, et; const rotula = () => { PZ = piezas ? A.modelo().pd : A.modelo().pz; $('pz').innerHTML = '<svg>' + PZ.map(() => '<line/>').join('') + '</svg>' + PZ.map(p => '<i></i><span>' + tr(p[0]) + '</span>').join(''); li = $('pz').querySelectorAll('line'); pu = $('pz').querySelectorAll('i'); et = $('pz').querySelectorAll('span'); sucio = true; };
  let W = 1, H = 1, ancho = 1; const v3 = new T.Vector3(), n3 = new T.Vector3(), o3 = new T.Vector3();
  const etiquetas = () => { $('pz').style.display = piezas ? '' : 'none'; if (!piezas) return; const q = []; PZ.forEach((p, i) => {
    const g = A.modelo()[p[1]]; v3.set(...p[2]); g.localToWorld(v3); const dir = p[4] || p[3]; let se = V.pz > .75 && (ancho > 520 || !p[5]); if (p[4]) { n3.set(...p[3]).transformDirection(g.matrixWorld); o3.copy(cam.position).sub(v3).normalize(); se = n3.dot(o3) > .12; } [li[i], pu[i], et[i]].forEach(e => { e.style.display = se ? '' : 'none'; }); if (!se) return;
    v3.project(cam); const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H, w = et[i].offsetWidth, d = Math.min(74, ancho * .12), l = Math.hypot(dir[0], dir[1]); let ex = Math.max(8, Math.min(ancho - w - (ancho < W ? 44 : 8), x + dir[0] / l * d - w / 2)), ey = Math.max(8, Math.min(H - 40, y + dir[1] / l * d - 15));
    let sg = 0; for (let k = 0; k < 9; k++) { const c = q.find(b => ex < b[0] + b[2] + 6 && ex + w + 6 > b[0] && Math.abs(ey - b[1]) < 36); if (!c) break; sg = sg || (ey >= c[1] ? 37 : -37); ey = c[1] + sg; } q.push([ex, ey, w]);
    et[i].style.transform = `translate(${ex}px,${ey}px)`; pu[i].style.transform = `translate(${x}px,${y}px)`; li[i].setAttribute('x1', x); li[i].setAttribute('y1', y); li[i].setAttribute('x2', ex + w / 2); li[i].setAttribute('y2', ey + 15); }); };
  const mide = () => { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; ancho = innerWidth > 860 ? W * .64 : W; A.mide(W, H, ancho); sucio = true; }; const rt = new ResizeObserver(mide); rt.observe(cv); mide();
  let antes = 0; const suave = (a, b, k) => Math.abs(b - a) < .0008 ? b : a + (b - a) * k;
  function pinta(t) {
    requestAnimationFrame(pinta); const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; const k = quieto ? 1 : 1 - Math.exp(-dt * 5.5), g = quieto || dado ? 1 : 1 - Math.exp(-dt * 6);
    for (const [a, q] of [['ab', k], ['co', k], ['pz', k], ['yaw', g], ['pit', g]]) if (V[a] !== D[a]) { V[a] = suave(V[a], D[a], q); sucio = true; }
    if (V.pz > .02 && ve && !quieto) { A.modelo().gira(dt * 9); sucio = true; }
    if (sucio && ve) { sucio = false; A.pinta(); etiquetas(); }
  }
  const io = new IntersectionObserver(e => { ve = e[0].isIntersecting; sucio = true; }); io.observe(cv);
  // ---- mandos
  const abre = g => { if (piezas) separa(false); D.ab = g; $('ab').value = g; $('abo').textContent = g + '°'; }, conm = () => abre(D.ab < 20 ? 140 : D.ab < 170 ? 180 : 0);
  $('ab').oninput = e => { abre(+e.target.value); V.ab = D.ab; sucio = true; };
  let p0 = null; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); dado = true; p0 = { x: e.clientX, y: e.clientY, a: D.yaw, b: D.pit, m: 0 }; };
  cv.onpointermove = e => { if (!p0) return; const x = e.clientX - p0.x, y = e.clientY - p0.y; p0.m = Math.max(p0.m, Math.hypot(x, y)); if (p0.m < 5) return; D.yaw = p0.a - x * .008; D.pit = Math.max(-.55, Math.min(1.45, p0.b + y * .006)); fuera(); };
  cv.onpointerup = e => { const c = p0; p0 = null; dado = false; if (!c || c.m >= 5) return; const b = cv.getBoundingClientRect(); if (A.dado((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2)) conm(); }; cv.onpointercancel = () => { p0 = null; dado = false; };
  cv.onkeydown = e => { const k = { ArrowLeft: [.2, 0], ArrowRight: [-.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) { D.yaw += k[0]; D.pit = Math.max(-.55, Math.min(1.45, D.pit + k[1])); } else if (e.key === 'Enter' || e.key === ' ') conm(); else return; e.preventDefault(); fuera(); };
  const fuera = () => $('bfu').setAttribute('aria-pressed', Math.cos(D.yaw) < 0);
  $('es').onclick = e => { const b = e.target.closest('button'); if (!b) return; es = +b.dataset.e; marca($('es'), b); if (D.ab < 60) abre(140); viste(); }; $('te').onclick = e => { const b = e.target.closest('button'); if (!b) return; te = +b.dataset.t; marca($('te'), b); viste(); };
  $('mo').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.elige(b.dataset.m); marca($('mo'), b); rotula(); };
  const alt = (b, f) => { b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); f(v); sucio = true; }; };
  alt($('bbr'), v => { arm = v; if (piezas) separa(false); A.brazo(v); }); alt($('bco'), v => { D.co = +v; }); // separa el móvil en capas: tumbado del todo, para que las dos mitades no se tapen
  let arm = true; const separa = v => { if (piezas === v) return; piezas = v; $('bpz').setAttribute('aria-pressed', v); $('nop').hidden = !v; D.pz = +v; D.ab = v ? 180 : 140; $('ab').value = 140; $('abo').textContent = '140°'; if (v) { arm = $('bbr').getAttribute('aria-pressed') === 'true'; D.yaw = -.3; D.pit = .98; fuera(); } else { D.yaw = -.42; D.pit = .42; } A.brazo(!v && arm); A.sombra(!v); rotula(); }; $('bpz').onclick = () => separa(!piezas); alt($('bfu'), v => { D.yaw = v ? Math.PI + .42 : -.42; D.pit = v ? .3 : .42; });
  A.elige('foto'); rotula(); idioma.va = () => { rotula(); viste(); }; await viste(); $('carga').hidden = true; requestAnimationFrame(pinta);
}
const falla = e => { console.error(e); $('carga').hidden = false; $('carga').textContent = tr('Este navegador no puede enseñar el modelo en 3D.'); };
try { monta().catch(falla); } catch (e) { falla(e); }
}
