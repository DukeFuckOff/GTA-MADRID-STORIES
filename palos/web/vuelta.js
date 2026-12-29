// Volver a Android. Solo sale si PalOS ve que está en el móvil de pruebas (Galaxy J7 2017): lo decide Vuelta.java
{
const KN = { 0: ['Entero', 'No ha saltado nunca (0x0). Carpeta Segura y Samsung Pay no están bloqueados'], 1: ['Saltó', 'Ha saltado (0x1). Es un fusible: no vuelve ni reinstalando el Android de Samsung'], '': ['No se sabe', 'Este Android no lo cuenta. En el modo descarga sale como «Warranty void»'] };
// «J730FXXU8CUE8»: la quinta por el final es el binary. Samsung no deja poner uno más bajo
const binary = b => { const m = /([0-9A-Z])[A-Z]{3}[0-9A-Z]$/.exec(b || ''); return m && b.length >= 10 ? m[1] : ''; };
PalBase.vuelta = K => {
  const { N, S, esc, face, toast, save, lnk } = K;
  // con otra ROM puesta el fusible ya ha saltado, diga lo que diga Android: ahí la propiedad puede marcar 0
  const lee = () => { try { const v = JSON.parse(N && N.vuelta && N.vuelta('mira') || '{}'); if (v.test && !v.serie) v.knox = '1'; return v; } catch (e) { return {}; } };
  const fila = (t, d, v) => '<div class="row"><span>' + t + '<small>' + d + '</small></span>' + (v ? '<em>' + v + '</em>' : '') + '</div>', paso = (n, t, d) => fila(n + '. ' + t, d);
  const bot = (id, t, alt) => '<button class="big' + (alt ? ' alt' : '') + '" data-s="vu:' + id + '">' + t + '</button>';
  const nota = v => 'Mi J7: firmware ' + v.bl + (binary(v.bl) ? ', binary ' + binary(v.bl) : '') + (v.csc ? ', región ' + v.csc : '');
  const V = () => {
    const v = lee(), k = KN[v.knox] || KN[''], rom = !v.serie;
    if (!v.test) return '<p>Esto solo sale en el móvil de pruebas.</p>';
    const firm = v.bl ? '<h2>Apunta esto</h2>' + fila('Tu firmware', 'El de Samsung que bajes tiene que ser de este modelo y con binary ' + (binary(v.bl) || 'igual') + ' o más', esc(v.bl)) + (v.csc ? fila('Tu región', 'El CSC, para bajar el tuyo', esc(v.csc)) : '') + bot('nota', 'Guardarlo en Notas', 1) : '';
    return '<div class="mvc">' + face(v.knox === '1' ? 'triste' : 'bien', null, 'mv') + '<div><strong>' + (rom ? 'Estás en la ROM de PalOS' : 'Debajo sigue tu Samsung') + '</strong><p>' + (rom ? 'El Android de Samsung ya no está en el móvil. Se puede volver, con un ordenador.' : 'PalOS va encima. Si se aparta, tienes tu Android de siempre.') + '</p></div></div>' +
      (rom ? (v.ini ? bot('va', 'Usar el inicio de Android') : '') + (K.mov.cambio ? '<button class="big alt" data-s="os:cambio">Volver al Android de Samsung</button>' : '')
        : (v.ini ? bot('va', 'Volver a Android') + '<p>' + (v.def ? 'Android te pregunta qué inicio quieres: elige «' + esc(v.ini) + '». ' : '') + 'PalOS quita su pestaña, el giro y el reposo. Las alarmas siguen sonando. Para volver, abre PalOS.</p>' : '')) +
      '<h2>Knox</h2>' + fila('Cómo está', k[1], k[0]) + (v.seg && v.knox !== '1' ? bot('segura', 'Abrir Carpeta Segura', 1) : '') +
      (rom ? '' : '<p>' + (v.knox === '1' ? 'PalOS no lo ha tocado: es una app, y las apps no pueden hacerlo saltar.' : 'Instalar o quitar PalOS no lo toca. Lo que lo hace saltar, y para siempre, es meter la ROM: su recovery no es de Samsung.') + '</p>') +
      (K.st().perm && K.st().perm.tecl ? '<h2>Teclado</h2>' + lnk('vu:tecl', 'Vuelve al de Samsung', 'Ahora usas el de PalOS en todas las apps', 'Elegir') : '') + firm +
      '<h2>' + (rom ? 'Volver del todo, con un ordenador' : 'Si algún día metes la ROM, así se vuelve') + '</h2>' + paso(1, 'Copia tus fotos y quita tus cuentas', 'Volver borra el móvil entero') + lnk('ar:guarda', 'Guardar una copia de PalOS', 'En un archivo. Pásalo al ordenador', 'Guardar') + paso(2, 'Baja el firmware oficial antes de nada', 'El del SM-J730F, de tu región. Sin él en el ordenador, no empieces') + paso(3, 'Entra en modo descarga', 'Volumen abajo, Inicio y Encendido a la vez') + paso(4, 'Ponlo con Odin', 'BL, AP, CP y CSC. Con la ROM se cambió el reparto: hace falta también el archivo .pit de ese firmware') +
      '<p>Así vuelve el Android de Samsung entero. Knox no: una vez salta, se queda así.</p>' + '<h2>Quitar PalOS</h2>' + lnk('salir', 'Cambiar de OS', 'Desinstalarlo o dejar el móvil de fábrica', 'Abrir');
  };
  const click = o => {
    if (o === 'tecl') return N && N.settings('tecl');
    if (o === 'nota') { const t = nota(lee()); if (!S.notes.some(n => n.t === t)) S.notes.unshift({ t }); save(); return toast('Apuntado en Notas'); }
    if (!N || !N.vuelta) return toast('Esto solo va en el móvil');
    if (!N.vuelta(o)) toast('Android no me deja abrirlo');
  };
  const ajustes = () => { const v = lee(); return v.test ? '<h2>Móvil de pruebas</h2>' + lnk('vuelta', 'Volver a Android', 'El Android de Samsung y cómo está Knox', 'Knox: ' + (KN[v.knox] || KN[''])[0].toLowerCase()) : ''; };
  // al volver a abrir PalOS
  const vuelve = c => toast({ vuelve: 'PalOS otra vez al mando', sigue: 'Sigues en PalOS: no elegiste otro inicio', no: 'Este Android no tiene otro inicio' }[c] || '');
  return { V, click, ajustes, vuelve, test: () => !!lee().test };
};
PalBase.vuelta.binary = binary;
}
