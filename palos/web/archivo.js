// Copia de PalOS en un archivo: para pasarla al ordenador antes de borrar el móvil y traerla luego. No lleva claves ni contraseñas: esas las guarda Android aparte
{
const FOTO = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
PalBase.archivo = K => {
  const { N, S, toast, lnk, esc, VER } = K; let espera = null;
  const hace = () => { const f = {}; S.worlds.forEach((w, i) => { const x = localStorage.getItem('palfoto' + i); if (x) f[i] = x; }); return JSON.stringify({ palos: 1, v: VER, d: Date.now(), s: JSON.parse(K.backup()), f }); };
  // lo que llega es un archivo cualquiera: o es una copia entera o no se toca nada
  const lee = t => { let o; try { o = JSON.parse(t); } catch (e) { return null; } if (!o || o.palos !== 1 || !o.s || !Array.isArray(o.s.worlds) || !o.s.worlds.length || !o.s.worlds.every(w => w && Array.isArray(w.pg) && Array.isArray(w.c))) return null;
    const f = {}; Object.keys(o.f || {}).forEach(i => { if (/^\d{1,2}$/.test(i) && typeof o.f[i] === 'string' && FOTO.test(o.f[i])) f[i] = o.f[i]; }); return { s: o.s, f, d: isFinite(o.d) ? +o.d : 0 }; };
  const fotos = f => { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (/^palfoto\d+$/.test(k)) localStorage.removeItem(k); } Object.keys(f).forEach(i => localStorage.setItem('palfoto' + i, f[i])); };
  const pon = c => { const antes = lee(hace()); const ya = x => { try { fotos(x.f); } catch (e) { toast('Las fotos de fondo no caben'); } K.mete(x.s); }; ya(c); return () => ya(antes); };
  const dia = d => d ? new Date(d).toLocaleDateString(PalBase.idioma.L, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const V = () => '<h2>Copia en un archivo</h2>' + (espera ? '<p>' + esc([dia(espera.d), K.cuantos(espera.s.worlds.length, 'mundo'), K.cuantos((espera.s.notes || []).length, 'nota')].filter(x => x).join(' · ')) + '</p><button class="big" data-s="ar:si">Cambiar lo de ahora por esto</button><button class="big alt" data-s="ar:no">Dejarlo como está</button>'
    : lnk('ar:guarda', 'Guardar una copia', 'Mundos, notas, alarmas, ajustes y fondos. Sin claves. Cualquiera que tenga el archivo puede leer tus notas', 'Guardar') + lnk('ar:trae', 'Traer una copia', 'De un archivo que guardaste antes', 'Elegir'));
  const click = o => {
    if (o === 'no') { espera = null; return K.pinta(); }
    if (o === 'si') { if (!espera) return; const c = espera; espera = null; const des = pon(c); K.pinta(); return toast('Copia recuperada', 'Deshacer', () => { des(); K.pinta(); toast('Como estaba'); }); }
    if (!N || !N.archivo) return toast('Esto solo va en el móvil');
    N.archivo(o, o === 'guarda' ? hace() : '');
  };
  const llega = (op, t) => { if (op === 'ok') return toast('Copia guardada'); if (op === 'mal') return toast('No se ha podido con ese archivo'); if (op !== 'lee') return; espera = lee(String(t)); if (!espera) return toast('Esa copia no vale'); K.pinta(true); };
  return { V, click, llega, hace, lee };
};
}
