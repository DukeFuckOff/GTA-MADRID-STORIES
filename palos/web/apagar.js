// El menú del botón de encendido, con la cara de PalOS: actualizar, reiniciar y apagar. Sale solo al mantener el botón (Energia.java).
// Sin ser parte del sistema, Android no deja apagar a ninguna app: entonces el último toque se da en el menú de Android.
PalBase.apagar = K => {
const { N, S, $, esc, ico, face, vib, quieto, PANEL } = K, I = d => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
const OPS = [['nueva', 'Actualizar', ico('down')], ['reinicia', 'Reiniciar', I('<path d="M18.700 9.500A7 7 0 1 0 19 13.500M19.200 4.800v4.700h-4.700"/>')], ['apaga', 'Apagar', ico('apag')]];
let on = false, seg = '', T = 0; const c = $('apa');
const como = () => N ? N.energia ? N.energia('mira') : '' : 'demo';
function pinta(t, s, cara) {
  c.innerHTML = '<div class="apv"></div><div class="apc" role="dialog" aria-label="Apagar o reiniciar"><div class="apt">' + face(cara || 'bien', null, 'ap') + '<div><strong>' + t + '</strong>' + (s ? '<p>' + s + '</p>' : '') + '</div></div><div class="apb">' +
    OPS.map((o, i) => '<button data-ap="' + o[0] + '" class="ap-' + o[0] + (seg === o[0] ? ' seg' : '') + '" style="--i:' + i + '"><i>' + o[2] + '</i><span>' + (seg === o[0] ? 'Toca otra vez' : o[1]) + '</span></button>').join('') + '</div><div class="app">' + (N ? '<button data-ap="android">Menú de Android</button>' : '') + '<button data-ap="no">Cancelar</button></div></div>';
}
function abre() {
  if (on) return; on = true; seg = ''; clearTimeout(T); pinta(K.hora(), K.bat()); c.className = 'fill' + (quieto() ? '' : ' nace'); c.hidden = false; vib(20); K.son('toque');
}
function cierra(ya) {
  if (!on) return; on = false; clearTimeout(T); const f = () => { if (on) return; c.hidden = true; c.innerHTML = ''; if (PANEL && N) N.panelClosed(); };
  if (ya || quieto()) f(); else { c.classList.add('sale'); T = setTimeout(f, 200); }
}
// en la demo se apaga de mentira: negro, y a encender otra vez
function negro(reinicia) {
  c.className = 'fill fuera'; clearTimeout(T); const enc = () => { if (!on) return; on = false; K.home(); K.enciende(); setTimeout(() => { if (!on) { c.hidden = true; c.innerHTML = ''; } }, 120); };
  c.innerHTML = '<div class="apv"></div><button class="apn" data-ap="enc" aria-label="Encender">' + (reinicia ? '' : '<span>Toca para encender</span>') + '</button>'; T = reinicia ? setTimeout(enc, quieto() ? 300 : 1300) : 0; negro.enc = enc;
}
function haz(k) { if (!c.classList.contains('fuera')) c.className = 'fill';
  if (k === 'no') return cierra(); if (k === 'enc') return negro.enc(); if (k === 'nueva') { cierra(1); return K.nueva(); }
  const m = como(); if (k !== 'android' && (m === 'ya' || m === 'demo') && seg !== k) { seg = k; vib(12); return pinta(k === 'apaga' ? '¿Lo apago?' : '¿Lo reinicio?', 'Se cierra todo lo que tengas abierto', k === 'apaga' ? 'dormido' : 'serio'); } // un roce con la manga no apaga nada
  if (m === 'demo') return negro(k === 'reinicia'); if (m === 'mano') { N.energia(k); seg = ''; return aMano(); }
  N.energia(k); cierra(1);
}
// sin el permiso de los botones no se puede sacar el menú de Android desde aquí
function aMano() {
  pinta('Mantén otra vez el botón', 'Ahora sale el de Android y ahí lo eliges. Para que salga solo, enciende PalOS en Accesibilidad', 'guiño');
  c.querySelector('.app').innerHTML = '<button data-ap="acc">Accesibilidad</button><button data-ap="no">Cancelar</button>'; c.querySelector('.apb').innerHTML = '';
}
c.addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (!b) { if (e.target.classList.contains('apv') && !c.classList.contains('fuera')) cierra(); return; } if (b.dataset.ap === 'acc') { cierra(1); return N.settings('acces'); } haz(b.dataset.ap); });
return { abre, cierra, on: () => on,
  ajustes: () => '<h2>Botón de encendido</h2>' + K.row('apa', 'Menú de apagar de PalOS', N ? !mov().ene ? 'En este Android manda el suyo. Aquí lo abres tú' : 'Sale al mantener el botón de encendido' : 'En el móvil sale al mantener el botón de encendido', S.apa !== false) + K.lnk('apaver', 'Apagar o reiniciar', '', 'Abrir') };
function mov() { return K.mov; }
};
