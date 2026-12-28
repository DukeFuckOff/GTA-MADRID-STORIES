// El aparato: abre, cierra y coloca PalOS en la pantalla que toca. PalOS se entera solo por la forma de su ventana.
{
const $ = i => document.getElementById(i), EN = !/^(es|ca|gl|eu)/.test(navigator.language || 'es'), t = (a, b) => EN ? b : a, D = $('dev'), F = $('os'), lento = matchMedia('(prefers-reduced-motion: reduce)');
let ang = 0, abierto = false, ocupa = false, tocado = false, on = true;
document.documentElement.lang = EN ? 'en' : 'es'; if (EN) document.querySelector('h1').textContent = 'PalOS, foldable';
const PIE = [t('Cerrado se usa por la pantalla de fuera. Ábrelo y lo que estés haciendo pasa a las de dentro.', 'Closed, you use the outer screen. Open it and whatever you’re doing moves to the inner ones.'), t('A medio abrir es como un portátil: arriba se mira y abajo se toca. Abre una app y pulsa el ratón de la barra para mover la flecha desde abajo.', 'Half open it works like a laptop: look at the top, touch the bottom. Open an app and tap the mouse in the bar to move the pointer from below.'), t('Abierto del todo las dos mitades son una sola pantalla. En Ajustes, Pantalla plegable, puedes dejarla siempre junta o siempre separada.', 'Fully open, both halves become one big screen. In Settings, Folding screen, you can keep it always joined or always split.')];
const POS = [[0, t('Cerrado', 'Closed')], [110, t('Portátil', 'Laptop')], [180, t('Abierto', 'Open')]]; $('pos').innerHTML = POS.map(p => '<button data-a="' + p[0] + '">' + p[1] + '</button>').join('');
const B = [['calc', t('Calculadora', 'Calculator')], ['music', t('Música', 'Music')], ['cam', t('Cámara', 'Camera')], ['note', t('Notas', 'Notes')], ['dos', t('Dos apps a la vez', 'Two apps at once')], ['inicio', t('Inicio', 'Home')]];
const N = document.querySelector('nav'); N.setAttribute('aria-label', t('Prueba algo', 'Try something')); N.innerHTML = B.map(b => '<button data-k="' + b[0] + '">' + b[1] + '</button>').join('') + '<button data-m="reposo">' + t('Apagar pantalla', 'Screen off') + '</button><button data-m="arranca">' + t('Volver a encender', 'Restart') + '</button>';
$('nota').textContent = t('Es PalOS de verdad con datos de ejemplo. El plegable es un diseño 3D: todavía no está fabricado.', 'This is the real PalOS with sample data. The foldable is a 3D design and hasn’t been built yet.');
const dile = m => F.contentWindow.postMessage('palos:' + m, '*'), luego = (f, ms) => setTimeout(f, lento.matches ? 0 : ms);
// PalOS por dentro siempre mide lo mismo; aquí solo se escala
const pantalla = () => { F.width = abierto ? 856 : 1012; F.height = abierto ? 733 : 360; F.style.transform = abierto ? 'none' : 'scale(' + 847 / 1012 + ')'; };
function mide() { const k = Math.min((document.documentElement.clientWidth - 16) / 884, Math.max(420, innerHeight - 330) / 780, 1.25); $('es').style.height = Math.round(780 * k) + 'px'; D.style.transform = 'scale(' + k + ') translateY(' + (abierto ? 8 : -190) + 'px)'; }
function textos() { const n = !abierto ? 0 : ang < 165 ? 1 : 2; $('pie').textContent = PIE[n]; [...$('pos').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); document.querySelector('label').textContent = t('Bisagra: ', 'Hinge: ') + ang + '°'; $('an').value = ang; $('p1').style.transform = 'rotate(' + (ang - 90) + 'deg)'; D.classList.toggle('una', ang >= 165); $('luz').style.opacity = Math.max(0, Math.min(1, (165 - ang) / 90)); }
// la bisagra: por debajo de 60 grados se cierra; lo demás se lo cuenta a PalOS, que decide si junta o separa
function bisagra(a) { ang = a; dile('dobla:' + a); textos(); if (!ocupa) cambia(a >= 60); }
function cambia(v) {
  if (ocupa || v === abierto) return; ocupa = true; abierto = v; textos();
  const fin = () => { ocupa = false; if (ang >= 60 !== abierto) return cambia(ang >= 60); if (cola) { const c = cola; cola = null; dile(c); } };
  if (v) { // la de fuera se apaga, la tapa se levanta y dentro se enciende
    D.classList.add('osc'); luego(() => { pantalla(); $('neg').style.opacity = 1; D.classList.remove('ce'); D.classList.add('cie'); D.offsetWidth; luego(() => { D.classList.remove('osc'); D.classList.replace('cie', 'abr'); mide(); luego(() => { D.classList.replace('abr', 'ab'); $('neg').style.opacity = 0; fin(); }, 780); }, 120); }, 200);
  } else {
    $('neg').style.opacity = 1; luego(() => { D.classList.replace('ab', 'abr'); D.offsetWidth; D.classList.replace('abr', 'cie'); mide(); luego(() => { D.classList.add('osc'); D.classList.replace('cie', 'ce'); pantalla(); luego(() => { D.classList.remove('osc'); fin(); }, 160); }, 780); }, 260);
  }
}
let cola = null;
$('pos').onclick = e => { const b = e.target.closest('button'); if (b) { tocado = true; bisagra(+b.dataset.a); } }; $('an').oninput = e => { tocado = true; bisagra(+e.target.value); };
N.onclick = e => { const b = e.target.closest('button'); if (!b) return; tocado = true; if (b.dataset.m) return dile(b.dataset.m); const m = 'abre:' + b.dataset.k; if (abierto && !ocupa) dile(m); else { cola = m; if (!abierto && !ocupa) bisagra(180); } };
addEventListener('resize', () => { D.classList.add('quieto'); mide(); D.offsetWidth; D.classList.remove('quieto'); });
D.classList.add('quieto'); pantalla(); textos(); mide(); D.offsetWidth; D.classList.remove('quieto');
// arranca cerrado, sale el logo y se abre solo una vez
F.addEventListener('load', () => setTimeout(() => { if (!tocado) bisagra(180); }, 4600));
}
