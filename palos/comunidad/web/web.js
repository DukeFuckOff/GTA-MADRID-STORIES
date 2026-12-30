{
const $ = i => document.getElementById(i), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lee = k => { try { return localStorage[k] || ''; } catch (e) { return ''; } }, guarda = (k, v) => { try { localStorage[k] = v; } catch (e) {} };

// ---- idioma: la página está en español y esto la cambia entera
const DIC = {}; `Diseña tu Armpal=Design your Armpal
Haz el Armpal con nosotros=Help us make the Armpal
Un móvil plegable para el antebrazo. Lo estamos haciendo con quien mira los vídeos: elige colores, vota y manda ideas.=A foldable phone for your forearm. We're making it with the people who watch the videos: pick colours, vote and send ideas.
Tu Armpal en 3D. Arrastra para girarlo y tócalo para abrirlo o cerrarlo=Your Armpal in 3D. Drag to spin it, tap to open or close it
Cargando el modelo=Loading the model
Este navegador no puede enseñar el modelo en 3D.=This browser can't show the 3D model.
Tu apodo, para la imagen=Your nickname, for the picture
Opcional=Optional
Hacer mi imagen=Make my picture
Al azar=Surprise me
Es un diseño 3D. El Armpal todavía no se fabrica ni se vende.=This is a 3D design. The Armpal isn't made or sold yet.
Carcasa=Case
Correa=Strap
Metal=Metal
Tema de PalOS=PalOS theme
Blanco=White
Celeste=Sky blue
Negro=Black
Rosa=Pink
Lila=Lilac
Naranja=Orange
Verde=Green
Marrón=Brown
Rojo=Red
Plata=Silver
Grafito=Graphite
Dorado=Gold
Líquido=Liquid
Ónix=Onyx
Porcelana=Porcelain
Cosmos=Cosmos
Abisal=Abyss
Alba=Dawn
Sistema solar=Solar system
Aurora=Aurora
Nubes=Clouds
Esmalte=Enamel
Búnker=Bunker
Clásico=Classic
Secciones=Sections
Vota=Vote
Manda tu idea=Send your idea
Usa PalOS=Use PalOS
Cómo va=Progress
Avisos=Updates
Decide lo siguiente=Decide what's next
Un voto por pregunta, y puedes cambiarlo. Lo que gane lo enseñamos en TikTok.=One vote per question, and you can change it. We show the winner on TikTok.
Vista previa: aquí los votos no se cuentan y los formularios no se envían. Funcionará en la web de verdad.=Preview: votes aren't counted and forms aren't sent here. They will be on the real site.
El resultado lo contamos en TikTok.=We share the results on TikTok.
Voto enviado. Gracias.=Vote sent. Thanks.
Ahora no se pueden cargar los votos. Prueba en un rato.=Votes can't load right now. Try again in a while.
Manda tu idea o echa una mano=Send an idea or lend a hand
Leemos todas. Las mejores pasan a votación y salen en un vídeo con tu apodo, si nos lo dejas.=We read them all. The best go to a vote and into a video with your nickname, if you leave one.
Qué traes=What you've got
Una idea=An idea
Un fallo de PalOS=A PalOS bug
Tengo impresora 3D=I have a 3D printer
Tengo un Fold y puedo medirlo=I have a Fold and can measure it
Sé de electrónica=I know electronics
Puedo traducir=I can translate
Cuéntalo=Tell us
Apodo (opcional)=Nickname (optional)
Mail, si quieres respuesta (opcional)=Email, if you want a reply (optional)
Tengo 14 años o más y acepto la=I'm 14 or older and accept the
Tengo 14 años o más, quiero recibir avances del Armpal y acepto la=I'm 14 or older, I want Armpal updates and I accept the
política de privacidad=privacy policy
Enviar=Send
Usa PalOS aquí mismo=Use PalOS right here
Es el sistema del Armpal, y funciona de verdad. Desbloquéalo, abre apps y cambia el tema.=It's the Armpal's system, and it really works. Unlock it, open apps and change the theme.
Encender PalOS=Turn on PalOS
Pantalla completa=Full screen
Salir de PalOS=Leave PalOS
Hecho. Probado en un Samsung J7 de 2017.=Done. Tested on a 2017 Samsung J7.
Carcasa para imprimir=Printable case
Diseñada. Falta imprimirla.=Designed. Not printed yet.
El primer Armpal en un brazo=The first Armpal on an arm
Lo siguiente, con un móvil normal.=Next up, with a regular phone.
El plegable=The foldable
De momento es un diseño 3D con la lista de componentes. Hacerlo cuesta mucho, así que va después.=For now it's a 3D design with a parts list. It costs a lot to build, so it comes later.
Entérate antes que nadie=Be the first to know
Un mail cuando haya algo que enseñar. Nada de publicidad de otros, y te borras cuando quieras.=An email when there's something to show. No third-party ads, and you can leave any time.
Tu mail=Your email
Avisadme=Keep me posted
Privacidad=Privacy
Tu Armpal=Your Armpal
Tu Armpal personalizado=Your custom Armpal
Mantén pulsada la imagen para guardarla.=Press and hold the picture to save it.
Compartir=Share
Copiar enlace=Copy link
Cerrar=Close
Enlace copiado.=Link copied.
Aquí no se puede compartir. Mantén pulsada la imagen.=Sharing isn't available here. Press and hold the picture.
Enviando…=Sending…
Recibido, gracias.=Got it, thanks.
No se ha podido enviar. Prueba otra vez.=It didn't send. Try again.
No se ha podido guardar tu voto. Prueba otra vez.=Your vote wasn't saved. Try again.
Esto es la vista previa: no se ha enviado nada.=This is the preview: nothing was sent.
Diseñado por=Designed by
voto=vote
votos=votes`.split('\n').forEach(l => { const i = l.indexOf('='); DIC[l.slice(0, i)] = l.slice(i + 1); });
let EN = lee('armidi') ? lee('armidi') === 'en' : !/^(es|ca|gl|eu)/i.test(navigator.language || 'es');
const tr = s => EN && DIC[s] || s;
const ATR = ['aria-label', 'alt', 'placeholder', 'title'];
const traduce = r => { const w = document.createTreeWalker(r, 5); let n = r; while (n) { if (n.nodeType === 3) { const v = n._es || n.nodeValue.trim(); if (DIC[v]) { const a = n._es ? n._b : n._b = n.nodeValue; n._es = v; n.nodeValue = a.replace(v, () => tr(v)); } } else for (const a of ATR) { const v = n._at && n._at[a] || n.getAttribute(a); if (v && DIC[v]) { (n._at = n._at || {})[a] = v; n.setAttribute(a, tr(v)); } } n = w.nextNode(); } };
const pon = (e, s) => { e.replaceChildren(s); traduce(e); };

// ---- personalizar
const OPC = [
  ['Carcasa', [['Blanco', '#e6edf2'], ['Celeste', '#62c9f6'], ['Negro', '#1a1e22'], ['Rosa', '#f3a3bf'], ['Lila', '#b5a4ea'], ['Naranja', '#fa7043'], ['Verde', '#2f7a57']]],
  ['Correa', [['Negro', '#191c1f'], ['Blanco', '#e9eef1'], ['Celeste', '#62c9f6'], ['Marrón', '#6f472e'], ['Rojo', '#b22c18'], ['Verde', '#46583a']]],
  ['Metal', [['Plata', '#dfe5ea'], ['Grafito', '#4b535a'], ['Dorado', '#e3c081'], ['Celeste', '#8fd3f5']]],
  ['Tema de PalOS', [['Armpal', '#62c9f6', 'armpal'], ['Líquido', '#dff2fd', 'liquido'], ['Ónix', '#12100e', 'onix'], ['Vector', '#fa7043', 'orbita'], ['Esmalte', '#103d2a', 'neon'], ['Porcelana', '#e4e5e7', 'cristal'], ['Búnker', '#88d68b', 'bunker'], ['Clásico', '#b22c18', 'clasico'], ['Cosmos', '#c78cf7', 'cosmos'], ['Abisal', '#5fe8dc', 'abismo'], ['Alba', '#75aefa', 'alba'], ['Sistema solar', '#fcb94a', 'solar'], ['Aurora', '#76e6ae', 'aurora'], ['Nubes', '#9cc8f5', 'nubes']]]
];
const NOM = [['Blanco', 'Blanco_mate'], ['Cuero_negro'], ['Marco_metal', 'Acero', 'Metal_claro']];
const M = OPC.map(() => 0);
const deHash = () => { const m = /^#a((?:-\d{1,2}){4})$/.exec(location.hash); if (!m) return false; m[1].slice(1).split('-').forEach((n, i) => { if (OPC[i][1][+n]) M[i] = +n; }); return true; };
deHash();
const botones = () => { $('ele').innerHTML = OPC.map(([n, L], i) => `<fieldset><legend>${tr(n)}: <span>${tr(L[M[i]][0])}</span></legend><div class="col">${L.map((c, k) => `<button type="button" data-g="${i}" data-k="${k}" aria-pressed="${k === M[i]}" aria-label="${tr(c[0])}"><i style="background:${c[1]}"></i></button>`).join('')}</div></fieldset>`).join(''); };
let A = null, pinta = () => {}, vez = 0;
const viste = async () => {
  if (!A) return; const mats = {}; A.MO.foto.todo.traverse(o => { if (o.material && o.material.name) (mats[o.material.name] = mats[o.material.name] || new Set()).add(o.material); });
  NOM.forEach((L, i) => L.forEach(n => (mats[n] || []).forEach(m => m.color.set(OPC[i][1][M[i]][1]).convertSRGBToLinear()))); pinta();
  const n = ++vez, t = OPC[3][1][M[3]][2], T = await Promise.all(['inicio', 'apps', 'fuera'].map(p => A.tex(`img/${EN ? 'en/' : ''}${t}_${p}.webp`))); if (n === vez) { A.viste(T); pinta(); }
};
const elige = (g, k) => { M[g] = k; botones(); viste(); };
$('ele').onclick = e => { const b = e.target.closest('button'); if (!b) return; elige(+b.dataset.g, +b.dataset.k); $('ele').querySelector(`[data-g="${b.dataset.g}"][data-k="${b.dataset.k}"]`).focus({ preventScroll: true }); };
$('azar').onclick = () => { OPC.forEach((o, i) => { let k; do k = Math.floor(Math.random() * o[1].length); while (k === M[i]); M[i] = k; }); botones(); viste(); };
const enlace = () => location.href.split('#')[0] + '#a-' + M.join('-');

async function monta() {
  const cv = $('c3'), S = await ArmpalEscena(cv, { solo: 1 }), V = S.V, D = { ab: 140, yaw: -.42, pit: .42 }; S.elige('foto'); S.brazo(true); A = S;
  let sucio = true, ve = true, antes = 0, dado = false; if (!quieto) { V.ab = 0; V.yaw = -.95; } pinta = () => { sucio = true; };
  const mide = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w && h) { S.mide(w, h, w); sucio = true; } }; const rt = new ResizeObserver(mide); rt.observe(cv); mide();
  const bucle = t => { requestAnimationFrame(bucle); const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t; for (const a in D) if (V[a] !== D[a]) { const k = quieto || dado && a !== 'ab' ? 1 : 1 - Math.exp(-dt * 5.5); V[a] = Math.abs(D[a] - V[a]) < .001 ? D[a] : V[a] + (D[a] - V[a]) * k; sucio = true; } if (sucio && ve) { sucio = false; S.pinta(); } };
  const io = new IntersectionObserver(e => { ve = e[0].isIntersecting; sucio = true; }); io.observe(cv);
  let p = null; const alza = v => Math.max(-.4, Math.min(1.4, v)), abre = () => { D.ab = D.ab < 20 ? 140 : D.ab < 170 ? 180 : 0; };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); p = { x: e.clientX, y: e.clientY, a: D.yaw, b: D.pit, m: 0 }; dado = true; };
  cv.onpointermove = e => { if (!p) return; const x = e.clientX - p.x, y = e.clientY - p.y; p.m = Math.max(p.m, Math.hypot(x, y)); if (p.m > 5) { D.yaw = p.a - x * .008; D.pit = alza(p.b + y * .006); } };
  cv.onpointerup = () => { if (p && p.m <= 5) abre(); p = null; dado = false; }; cv.onpointercancel = () => { p = null; dado = false; };
  cv.onkeydown = e => { const k = { ArrowLeft: [.2, 0], ArrowRight: [-.2, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (k) { D.yaw += k[0]; D.pit = alza(D.pit + k[1]); } else if (e.key === 'Enter' || e.key === ' ') abre(); else return; e.preventDefault(); };
  // la imagen: 1080 x 1920, para subirla tal cual
  $('foto').onclick = async () => {
    await viste(); const c = document.createElement('canvas'), x = c.getContext('2d'), v = { ...V }, r = S.R.getPixelRatio(); c.width = 1080; c.height = 1920;
    x.fillStyle = '#62c9f6'; x.fillRect(0, 0, 1080, 1920); Object.assign(V, { ab: 140, yaw: -.42, pit: .42 }); S.R.setPixelRatio(1); S.mide(1080, 1180, 1080); S.pinta(); x.drawImage(cv, 0, 350); S.R.setPixelRatio(r); Object.assign(V, v); mide(); S.pinta();
    await document.fonts.load('700 90px Gabarito'); const lo = document.querySelector('.top img'); x.fillStyle = '#0d1b26'; x.font = '800 120px Gabarito, sans-serif'; const an = x.measureText('Armpal').width, iz = 540 - (an + 174) / 2; x.drawImage(lo, iz, 190, 150, 150); x.fillText('Armpal', iz + 174, 306); x.textAlign = 'center'; const ap = $('apo').value.trim(); if (ap) { x.font = '500 48px Gabarito, sans-serif'; x.fillText(tr('Diseñado por'), 540, 1610); x.font = '700 92px Gabarito, sans-serif'; x.fillText(ap, 540, 1712, 960); }
    OPC.forEach((o, i) => { x.beginPath(); x.arc(540 + (i - 1.5) * 92, 1800, 32, 0, 7); x.fillStyle = o[1][M[i]][1]; x.fill(); x.lineWidth = 5; x.strokeStyle = '#0d1b26'; x.stroke(); });
    $('sal').src = c.toDataURL('image/jpeg', .92); pon($('ir'), ''); $('img').showModal();
    $('com').onclick = () => c.toBlob(async b => { const f = new File([b], 'mi-armpal.jpg', { type: 'image/jpeg' }); try { if (!navigator.canShare || !navigator.canShare({ files: [f] })) throw 0; await navigator.share({ files: [f] }); } catch (e) { if (!e || e.name !== 'AbortError') pon($('ir'), 'Aquí no se puede compartir. Mantén pulsada la imagen.'); } }, 'image/jpeg', .92);
  };
  await viste(); $('carga').hidden = true; requestAnimationFrame(bucle);
}
$('cer').onclick = () => $('img').close();
$('cop').onclick = async () => { try { await navigator.clipboard.writeText(enlace()); pon($('ir'), 'Enlace copiado.'); } catch (e) { $('ir').textContent = enlace(); } };
addEventListener('hashchange', () => { if (deHash()) { botones(); viste(); } });

// ---- votos. Sin servidor (vista previa) se ve igual, pero lo dice y no inventa números
let VOT = [], CU = null, previa = false, mano = false; const MIO = (() => { try { return JSON.parse(lee('armvotos') || '{}') || {}; } catch (e) { return {}; } })();
const yo = () => { let i = lee('armid'); if (!/^[a-f0-9]{32}$/.test(i)) { i = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); guarda('armid', i); } return i; };
const urna = () => { $('vot').innerHTML = VOT.map((v, i) => { const c = CU && CU[v.id], mi = MIO[v.id], n = c ? Object.values(c).reduce((a, b) => a + b, 0) : 0, se = mi && n; return `<div><h3>${EN ? v.en : v.es}</h3>` + v.op.map((o, k) => { const p = se ? Math.round(c[o[0]] / n * 100) : 0; return `<button class="op" data-v="${i}" data-o="${k}" aria-pressed="${mi === o[0]}">${se ? `<u style="width:${p}%"></u>` : ''}<span>${EN ? o[2] : o[1]}</span>${se ? `<b>${p} %</b>` : ''}</button>`; }).join('') + `<p class="vt" role="status">${se ? n + ' ' + tr(n === 1 ? 'voto' : 'votos') : ''}</p></div>`; }).join(''); };
$('vot').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; const v = VOT[b.dataset.v], o = v.op[b.dataset.o][0], an = MIO[v.id]; if (an === o) return;
  const cambia = (de, a) => { const c = CU && CU[v.id]; if (c) { if (de) c[de] = Math.max(0, c[de] - 1); if (a) c[a]++; } if (a) MIO[v.id] = a; else delete MIO[v.id]; urna(); };
  cambia(an, o); $('vot').querySelector(`[data-v="${b.dataset.v}"][data-o="${b.dataset.o}"]`).focus({ preventScroll: true }); if (previa) return;
  try { const r = await (mano ? manda({ 'form-name': 'votos', encuesta: v.id, opcion: o, id: yo() }) : fetch('/api/votos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ v: v.id, o, id: yo() }) })); if (!r.ok) throw 0; guarda('armvotos', JSON.stringify(MIO)); if (mano) pon($('vot').children[b.dataset.v].querySelector('.vt'), 'Voto enviado. Gracias.'); }
  catch (x) { cambia(o, an); pon($('vot').children[b.dataset.v].querySelector('.vt'), 'No se ha podido guardar tu voto. Prueba otra vez.'); }
};
const manda = d => fetch('/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d).toString() });
const cuenta = async () => {
  VOT = await (await fetch('votaciones.json')).json(); urna();
  try { const r = await fetch('/api/votos'); mano = r.status === 404 && /netlify\.app$/.test(location.hostname); /* subida a mano: no hay función, cada voto entra como formulario */ if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) throw 0; const d = await r.json(); if (!d || !d[VOT[0].id]) throw 0; CU = d; for (const v of VOT) { const c = CU[v.id], m = MIO[v.id]; if (c && m in c && !c[m]) c[m] = 1; } urna(); }
  catch (e) { previa = !/netlify\.app$/.test(location.hostname); $('avi').hidden = false; pon($('avi'), mano ? 'El resultado lo contamos en TikTok.' : previa ? 'Vista previa: aquí los votos no se cuentan y los formularios no se envían. Funcionará en la web de verdad.' : 'Ahora no se pueden cargar los votos. Prueba en un rato.'); }
};

// ---- formularios de Netlify
for (const f of document.querySelectorAll('main form')) f.onsubmit = async e => {
  e.preventDefault(); const r = f.querySelector('.res'), b = f.querySelector('button'); if (previa) return pon(r, 'Esto es la vista previa: no se ha enviado nada.');
  b.disabled = true; pon(r, 'Enviando…');
  try { const x = await manda(new FormData(f)); if (!x.ok) throw 0; f.reset(); pon(r, 'Recibido, gracias.'); }
  catch (x) { pon(r, 'No se ha podido enviar. Prueba otra vez.'); } b.disabled = false;
};

// ---- PalOS dentro de la página: se dibuja a su tamaño y se encoge entero
let fr = null; const pan = $('pan');
const encaja = () => { if (!fr) return; const w = pan.clientWidth, h = pan.clientHeight, k = document.body.classList.contains('todo') ? w > h ? Math.max(1, Math.min(w / 640, h / 360)) : 1 : w / 640; fr.style.width = w / k + 'px'; fr.style.height = h / k + 'px'; fr.style.transform = `scale(${k})`; };
const enciende = () => { fr = document.createElement('iframe'); fr.name = 'pal-' + (EN ? 'en' : 'es'); fr.src = 'palos/index.html'; fr.title = 'PalOS'; pan.replaceChildren(fr); $('gr').hidden = false; encaja(); fr.focus(); }; $('on').onclick = enciende;
const todo = v => { document.body.classList.toggle('todo', v); $('ce').hidden = !v; encaja(); (v ? $('ce') : $('gr')).focus(); }; $('gr').onclick = () => todo(true); $('ce').onclick = () => todo(false); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ce').hidden) todo(false); }); const rp = new ResizeObserver(encaja); rp.observe(pan);

const idioma = () => { document.documentElement.lang = EN ? 'en' : 'es'; document.title = tr('Haz el Armpal con nosotros'); $('len').textContent = EN ? 'Español' : 'English'; $('len').lang = EN ? 'es' : 'en'; traduce(document.body); const im = document.querySelector('#pan img'); if (im) im.src = 'img/' + (EN ? 'en/' : '') + 'armpal_inicio.webp'; botones(); urna(); };
$('len').onclick = () => { EN = !EN; guarda('armidi', EN ? 'en' : 'es'); idioma(); viste(); if (fr) enciende(); }; idioma();
// si el enlace trae a un apartado (/#ideas), se queda en él mientras los votos y la letra terminan de ocupar su sitio
let apfin = null; const apar = /^#(vota|ideas|palos|va|avisos)$/.exec(location.hash);
if (apar) {
  const R = document.documentElement, ve = () => $(apar[1]).scrollIntoView(), ob = new ResizeObserver(ve), fin = () => { ob.disconnect(); R.style.scrollBehavior = ''; };
  R.style.scrollBehavior = 'auto'; ob.observe(document.body); addEventListener('load', ve, { once: true }); apfin = () => { ve(); setTimeout(fin, 2500); }; for (const g of ['pointerdown', 'wheel', 'keydown', 'touchstart']) addEventListener(g, fin, { once: true, passive: true });
}
cuenta().catch(() => {}).then(() => apfin && apfin());
monta().catch(e => { console.error(e); $('carga').hidden = false; pon($('carga'), 'Este navegador no puede enseñar el modelo en 3D.'); $('foto').disabled = true; });
}
