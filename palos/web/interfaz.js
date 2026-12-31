// Interfaz: el apartado con todo lo que se ve y se toca. A la izquierda, cómo queda, en directo
PalBase.interfaz = K => {
  const { N, S, esc, ico, save, lnk, row, toast } = K, B = PalBase.isleta.BOT;
  const OP = { f: [['tarjetas', 'Tarjetas'], ['lineas', 'Líneas']], e: [['tema', 'Del tema'], ['rectas', 'Rectas'], ['suaves', 'Suaves'], ['redondas', 'Redondas']], d: [['comoda', 'Con aire'], ['junta', 'Apretada']], v: [['lenta', 'Tranquilo'], ['normal', 'Normal'], ['rapida', 'Rápido'], ['sin', 'Quieto']], r: [[true, 'Con volumen'], [false, 'Plano']], o: [['dcha', 'A la derecha'], ['izda', 'A la izquierda']] }, IM = [['voz', 'Escucha'], ['escribe', 'Escribo']];
  const vale = (l, v, d) => l.some(x => x[0] === v) ? v : d;
  function sana() { const D = { f: 'tarjetas', e: 'tema', d: 'comoda', v: 'normal', o: 'dcha' }; for (const k in D) S.ui[k] = vale(OP[k], S.ui[k], D[k]); if (!B[S.isl.b]) S.isl.b = 'home'; S.isl.m = vale(IM, S.isl.m, 'voz'); S.isl.v = S.isl.v ? 1 : 0; S.ui.g = S.ui.g === true; S.ui.x = S.ui.x !== false; S.ui.r = S.ui.r !== false; }
  const seg = (id, l, v, n) => '<div class="seg" role="group" aria-label="' + n + '">' + l.map(x => '<button data-s="ui:' + id + ':' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
  const caja = (t, d, h) => '<div class="tarj"><div class="gt">' + t + (d ? '<small>' + d + '</small>' : '') + '</div>' + h + '</div>';
  const nav = () => '<span class="uin">' + ['rec', 'home', 'back'].map(k => '<i class="u-' + k + (S.isl.b === k ? ' es' : '') + '">' + ({ rec: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', home: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>', back: '<svg class="i" viewBox="0 0 24 24"><path d="M18 5L6 12l12 7"/></svg>' })[k] + '</i>').join('') + '</span>';
  const muestra = () => '<div class="uim" aria-hidden="true">' + K.fondo() + '<div class="tarj"><div class="row on"><span>Aa</span><i class="sw"></i></div><div class="row"><span>Aa</span><em>12</em></div></div><b class="uip">' + K.face('feliz', null, 'ui') + '<u></u></b>' + nav() + '</div><button class="big" data-s="pers">Temas y fondos</button>';
  function V() {
    const st = K.st(), b = S.isl.b, vol = b === 'up' || b === 'down', fuera = !N ? 'En el móvil sale también encima de las demás apps.' : b === 'tab' ? st.overOk ? 'Manteniendo la pestaña sale encima de cualquier app.' : 'Para que salga encima de otras apps, da el permiso «Panel encima de otras apps».' : 'En las demás apps ese botón es de Android. Elige abajo cómo llamarla desde allí.';
    return '<div class="uix"><div class="uil">' + muestra() + '</div><div class="uir">' +
      '<h2>Isla de Pal</h2>' + caja('Mantén pulsado', fuera, '<div class="bts">' + Object.keys(B).map(k => '<button data-s="ui:b:' + k + '" aria-pressed="' + (b === k) + '">' + ico(B[k][2]) + '<span>' + B[k][0] + '</span></button>').join('') + '</div>') +
      (b === 'no' ? '' : caja('Al salir', 'Escuchar abre el micrófono solo cuando la llamas tú', seg('m', IM, S.isl.m, 'Al salir'))) +
      (N && b !== 'no' ? '<div class="tarj">' + lnk('ui:asis', 'Botón Inicio del móvil', 'En cualquier app: pon PalOS como asistente de Android', st.asis ? 'Puesto' : 'Poner') + (vol ? lnk('ui:acces', 'Volumen en cualquier app', 'Android lo llama accesibilidad. Solo mira las teclas de volumen, nunca la pantalla', st.acces ? 'Puesto' : 'Activar') : '') + '</div>' : '') +
      '<button class="big alt" data-s="ui:prueba">Probar la isla</button>' +
      '<h2>Aspecto</h2>' + caja('Listas', '', seg('f', OP.f, S.ui.f, 'Listas')) + caja('Esquinas', '', seg('e', OP.e, S.ui.e, 'Esquinas')) + caja('Relieve', 'Luces y sombras en botones y tarjetas', seg('r', OP.r, S.ui.r, 'Relieve')) + caja('Separación', '', seg('d', OP.d, S.ui.d, 'Separación')) +
      '<h2>Movimiento</h2>' + caja('Animaciones', '', seg('v', OP.v, S.ui.v, 'Animaciones')) + '<div class="tarj">' + row('brillo', 'Reflejo en movimiento', 'El fondo y el cristal se mueven al inclinar el móvil. Quítalo si va lento', S.brillo) + row('fv', 'Fondo vivo', 'Los planetas giran, las nubes pasan. Se para solo al abrir una app y con poca batería', S.fv !== false) + lnk('movil', 'Efectos', 'Cuántos lleva este móvil', K.efectos()) + '</div>' +
      '<h2>Botones de abajo</h2>' + caja('Botón Atrás', '', seg('o', OP.o, S.ui.o, 'Botón Atrás')) + '<div class="tarj">' + row('ui:g', 'Botones grandes', 'Más fáciles de acertar sin mirar', S.ui.g) + row('ui:x', 'También en las demás apps', 'Se encogen en una raya abajo. Tócala y vuelven', S.ui.x) + (N && S.ui.x ? (st.overOk ? '' : lnk('ui:over', 'Permiso para salir encima', 'Sin él no se pueden ver en otras apps', 'Dar')) + lnk('ui:acces', 'Que Atrás funcione fuera', 'Android lo llama accesibilidad. Solo mira las teclas de volumen, nunca la pantalla', st.acces ? 'Puesto' : 'Activar') : '') + '</div>' +
      '<h2>Panel lateral</h2><div class="tarj">' + lnk('side', 'Lado de la pestaña', 'A la izquierda si eres zurdo', S.left ? 'Izquierda' : 'Derecha') + lnk('y', 'Altura de la pestaña', 'Toca para cambiarla', S.y < 15 ? 'Arriba' : S.y < 40 ? 'Centro' : 'Abajo') + '</div>' + K.acc() + '</div></div>';
  }
  function click(x) {
    const p = x.split(':'), k = p[0], v = p[1];
    if (k === 'prueba') return K.prueba(); if (k === 'asis' || k === 'acces') return N ? N.settings(k) : 0;
    if (k === 'over') return N ? N.settings(k) : 0; if (k === 'g') S.ui.g = !S.ui.g; else if (k === 'x') S.ui.x = !S.ui.x; else if (k === 'b') { S.isl.b = v; sana(); if (!N && (v === 'up' || v === 'down')) toast('Las teclas de volumen, en el móvil de verdad'); } else if (k === 'm') S.isl.m = v; else if (k === 'r') S.ui.r = v === 'true'; else if (OP[k]) S.ui[k] = v; sana(); save(); K.pinta();
  }
  // lo que se pone en el cuerpo de la página
  const clases = () => ' ui-' + S.ui.f + ' es-' + S.ui.e + (S.ui.d === 'junta' ? ' apr' : '') + (S.ui.o === 'izda' ? ' nvi' : '') + (S.ui.g ? ' nvg' : '') + (S.ui.v === 'sin' ? ' sinm' : '');
  const tonos = PalBase.tonos;
  const VEL = { lenta: .62, normal: 1, rapida: 1.6, sin: 1 };
  return { V, click, sana, clases, tonos, vel: () => VEL[S.ui.v] || 1 };
};
