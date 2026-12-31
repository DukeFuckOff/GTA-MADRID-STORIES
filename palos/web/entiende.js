// Pasa lo que se dice como se habla a la forma corta que entiende «Pídeme algo»: «despiértame mañana a las ocho y media» → «alarma a las 8:30».
// Todo son cambios de texto dentro del móvil: ni se manda nada ni se ejecuta nada. Lo que no reconoce lo deja como estaba.
{
const N1 = { cero: 0, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 };
// números con letra a cifras: «doscientos treinta y cinco» → 235. En «ocho y veinte» la y no une: son hora y minutos
const cifras = z => {
  const P = z.replace(/\b(las?) una\b/g, '$1 1').replace(/\bveinti(?:un[oa]?)\b/g, '21').replace(/\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y un[oa]?\b/g, (_, d) => String(N1[d] + 1)).split(' '), o = []; let i = 0; const v = k => P[k] === 'ciento' && P[k - 1] === 'por' ? -1 : Object.prototype.hasOwnProperty.call(N1, P[k]) ? N1[P[k]] : -1;
  while (i < P.length) {
    if (v(i) < 0 && P[i] !== 'mil') { o.push(P[i++]); continue; }
    let tot = 0, n = 0, ult = 1000, algo = false;
    while (i < P.length) {
      const x = v(i); if (P[i] === 'mil' && !tot) { tot = (n || 1) * 1000; n = 0; ult = 1000; algo = true; i++; continue; }
      if (x >= 0 && (!algo || x > 0) && (ult === 1000 || ult >= 100 && x < 100)) { n += x; ult = x; algo = true; i++; if (x < 100 && !(x >= 30 && P[i] === 'y' && v(i + 1) > 0 && v(i + 1) < 10)) { if (P[i] !== 'mil') break; continue; } if (x < 100) { n += v(i + 1); i += 2; ult = 1; if (P[i] !== 'mil') break; } continue; }
      break;
    }
    o.push(String(tot + n));
  }
  return o.join(' ');
};
const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const DIAS = { lunes: 0, martes: 1, miercoles: 2, jueves: 3, viernes: 4, sabado: 5, sabados: 5, domingo: 6, domingos: 6 };
// «las 8 y media de la tarde» → { h: 20, m: 30 }
const hora = s => {
  const m = /^(?:a |para |sobre )?(?:las? )?([01]?\d|2[0-3])(?:[:.]([0-5]\d)| y (media|cuarto|[0-5]?\d)| menos (cuarto|[0-5]?\d)| en punto)?(?: ?h(?:oras)?)?(?: (?:de|por) la (manana|tarde|noche|madrugada)| ?([ap])\.? ?m\.?)?$/.exec(s); if (!m) return null;
  let h = +m[1], n = m[2] ? +m[2] : m[3] ? m[3] === 'media' ? 30 : m[3] === 'cuarto' ? 15 : +m[3] : m[4] ? -(m[4] === 'cuarto' ? 15 : +m[4]) : 0; if ((m[5] === 'tarde' || m[5] === 'noche' || m[6] === 'p') && h < 12) h += 12; if ((m[6] === 'a' || m[5] === 'madrugada') && h === 12 || m[5] === 'noche' && +m[1] === 12) h = 0; if (n < 0) { n += 60; h = (h + 23) % 24; } return { h, m: n };
};
const alarma = z => {
  let m = /^(?:(?:pon|ponme|crea|programa|quiero)(?: una| la| el)? (?:alarma|despertador)|alarma|despertador|despiertame|despierta|despiertes|levantame)\b ?(.*)$/.exec(z); if (!m) return null; let r = ' ' + m[1] + ' ', di = [], man = false;
  r = r.replace(/ (?:todos los dias|cada dia|a diario) /, () => { di = [0, 1, 2, 3, 4, 5, 6]; return ' '; }).replace(/ (?:entre semana|de lunes a viernes|los dias de (?:diario|clase)) /, () => { di = [0, 1, 2, 3, 4]; return ' '; }).replace(/ (?:el|los) (?:finde|fines? de semana|sabados? y (?:los )?domingos?) /, () => { di = [5, 6]; return ' '; });
  if (!di.length) { r = r.replace(/ (?:todos )?los ((?:lunes|martes|miercoles|jueves|viernes|sabados|domingos)(?:[ ,]+(?:y )?(?:los )?(?:lunes|martes|miercoles|jueves|viernes|sabados|domingos))*) /, (_, l) => { l.split(/[^a-z]+/).forEach(d => { if (DIAS[d] != null && !di.includes(DIAS[d])) di.push(DIAS[d]); }); di.sort(); return ' '; }); }
  r = r.replace(/ (?:para )?manana(?= )/, (x, i, s) => /(?:de|por) la$/.test(s.slice(0, i)) ? x : (man = true, '')).replace(/ hoy(?= )/, '').replace(/\s+/g, ' ').trim(); const h = hora(r.replace(/^por la (manana|tarde|noche) (.+)$/, '$2 de la $1')); return h ? { h: h.h, m: h.m, di, man } : null;
};
const num = '(\\d+(?:[.,]\\d+)?)';
const calculo = z => {
  let s = z.replace(/^(?:(?:cuanto|que|cuantos) (?:es|son|da|hace|suma|seria) |calcula(?:me)? |el resultado de )/, ''); const pre = s !== z;
  s = s.replace(new RegExp('^(?:el |la )?mitad de ' + num + '$'), '$1/2').replace(new RegExp('^(?:el )?doble de ' + num + '$'), '$1*2').replace(new RegExp('^(?:el )?triple de ' + num + '$'), '$1*3').replace(new RegExp('^(?:la )?raiz(?: cuadrada)? de ' + num + '$'), '($1)^0.5')
    .replace(new RegExp('^(?:el )?' + num + ' ?(?:%|por ciento) de ' + num + '(?= |$)'), '($1%*$2)').replace(/ (?:al cuadrado|a la 2)\b/g, '^2').replace(/ al cubo\b/g, '^3').replace(/ elevado a(?: la)? /g, '^').replace(/ (?:dividido (?:entre|por)|entre) /g, '/').replace(/ (?:multiplicado por|por) /g, '*').replace(/ mas /g, '+').replace(/ menos /g, '-').replace(/ ?por ciento\b/g, '%');
  return /^[\d.,+\-*x×÷\/()%^ ]+$/.test(s) && /\d/.test(s) && (pre || /[+\-*x×÷\/^%]/.test(s.slice(1))) ? s : null;
};
// los ajustes, por su nombre y por cómo los llama la gente (español y luego inglés): [título, palabras, pantalla, dónde está]
const AJ = [
  ['Idioma', 'idioma lengua ingles espanol traducir language english spanish', 'set', '[data-idi]'],
  ['Sonidos de PalOS', 'sonidos ruidos clic palos sounds', 'set', '[data-z="s:son"]'],
  ['Tonos y volumen', 'tono llamada melodia ringtone sonido silencio vibrar no molestar do not disturb mute avisos', 'tonos', ''],
  ['Sitio de las letras', 'teclado escribir letras zurdo mano ancho grande keyboard typing left handed wide', 'set', '[data-z="s:ka"]'],
  ['Pantalla de bloqueo de PalOS', 'bloqueo bloquear pantalla lock screen', 'set', '[data-z="s:bloq"]'],
  ['Girar dos veces rápido', 'gesto muneca girar wrist gesture twist', 'set', '[data-s=wrist]'],
  ['Levanta el brazo y míralo', 'modo brazo levantar andar arm mode raise', 'set', '[data-s=brazo]'],
  ['Contesta en voz alta', 'voz de pal hablar contestar voice speak talk', 'set', '[data-s=voz]'],
  ['Todo en horizontal', 'horizontal girar rotar pantalla rotate landscape', 'set', '[data-s=giro]'],
  ['Reposo siempre encendido', 'reposo siempre encendido always on display aod pantalla', 'set', '[data-s=aod]'],
  ['Apagar o reiniciar', 'apagar reiniciar menu boton encendido power off restart shut down', 'set', '[data-s=apaver]'],
  ['Se apaga sola', 'apagar pantalla tiempo segundos dormir timeout screen off sleep', 'set', '[data-z="tr:toff"]'],
  ['Luz cálida', 'luz calida azul noche nocturno vista night light blue warm', 'set', '[data-z="tr:cal"]'],
  ['Toques de vibración', 'vibracion vibrar tacto vibration haptics', 'set', '[data-s=vib]'],
  ['Tápalo para dormirlo', 'tapar dormir sensor palma cover palm', 'set', '[data-s=palma]'],
  ['Ahorro', 'ahorro bateria energia carga battery saver power', 'set', '[data-z="s:aho"]'],
  ['Guardar una copia', 'copia de seguridad guardar archivo exportar backup save export', 'set', '[data-s="ar:guarda"]'],
  ['Traer una copia', 'copia de seguridad recuperar restaurar importar backup restore import', 'set', '[data-s="ar:trae"]'],
  ['Ver la bienvenida', 'bienvenida tutorial empezar version actualizar welcome tour update about', 'set', '[data-z="s:hola"]'],
  ['Pantalla plegable', 'plegable doblar abrir pantalla fold foldable', 'set', '[data-s=dob]'],
  ['Usar las de PalOS', 'apps de palos android predeterminadas default apps', 'set', '[data-z="s:casa"]'],
  ['Tamaño de la letra', 'tamano letra grande enorme texto fuente font text size bigger', 'ui', '[data-z="s:letra"]'],
  ['Más contraste', 'contraste alto ver mejor high contrast', 'ui', '[data-z="s:contra"]'],
  ['Modo daltónico', 'modo daltonico daltonismo colores colour blind color blind', 'ui', '[data-z="s:dal"]'],
  ['Isla de Pal', 'isla de pal mantener boton island hold button', 'ui', '[data-s="ui:b:home"]'],
  ['Movimiento', 'movimiento animaciones velocidad rapido lento motion animations speed', 'ui', '[data-s="ui:v:normal"]'],
  ['Esquinas', 'esquinas redondas rectas aspecto tarjetas listas corners cards look', 'ui', '[data-s="ui:e:tema"]'],
  ['Efectos', 'efectos rendimiento va lento lag potencia effects performance slow', 'movil', ''],
  ['Botones de abajo', 'botones atras inicio abajo navegacion orden navigation buttons back', 'ui', '[data-s="ui:o:dcha"]'],
  ['Lado de la pestaña', 'pestana panel lateral lado side panel tab edge', 'ui', '[data-s=side]'],
  ['Añadir', 'anadir poner widget widgets app inicio add home', 'edit', 'add'],
  ['Tema', 'tema temas estilo theme themes style', 'edit', 'tema'],
  ['Color', 'color colores colour colours', 'edit', 'color'],
  ['Fondo', 'fondo de pantalla fondos foto wallpaper background', 'edit', 'wall'],
  ['Reloj', 'reloj del inicio esfera estilo clock face', 'edit', 'clock'],
  ['Iconos', 'iconos estilo de iconos icons icon pack', 'edit', 'apps'],
  ['Pal', 'pal ropa disfraz gorro material vestir outfit clothes', 'edit', 'pal'],
  ['Panel', 'panel botones del panel quick settings', 'edit', 'pan']
];
const VER = /^(?:(?:quiero|necesito|i want to|cambia(?:r|me)?|pon(?:er|me)?|quita(?:r|me)?|activa(?:r)?|desactiva(?:r)?|configura(?:r)?|ajusta(?:r)?|elegir|elige|abre|abrir|ve a|ajustes?(?: de)?|donde (?:esta|se cambia)|como (?:cambio|pongo|quito|activo)|change|set|turn (?:on|off)|open|where is|how do i change) )+(?:(?:el|la|los|las|un|una|otro|otra|mi|de|del|the|my) )*/;
const ajustes = zs => {
  const o = []; zs.forEach(z0 => { const z = z0.replace(/[¿?¡!.]/g, '').trim().replace(VER, ''), W = z.split(/\s+/).filter(w => !/^(?:de|del|la|el|los|las|en|mi|the|my|of|a)$/.test(w)); if (!W.some(w => w.length > 2)) return;
    AJ.forEach((a, i) => { const H = (llano(a[0]) + ' ' + a[1]).split(' '), k = W.every(w => H.some(h => h === w || w.length > 3 && h.indexOf(w) === 0)); if (!k) return; const n = (llano(a[0]) === z ? 0 : a[1].indexOf(z) === 0 ? 1 : (a[1].split(' ').indexOf(W[0]) + 1 || 8) + 1) + i / 100; const y = o.filter(x => x.a === a)[0]; if (y) y.n = Math.min(y.n, n); else o.push({ a, n }); }); });
  return o.sort((a, b) => a.n - b.n).slice(0, 3).map(x => x.a);
};
PalBase.entiende = {
  ajustes,
  cifras, hora, alarma: z => alarma(cifras(z)), calculo: z => calculo(cifras(z)),
  // quita el saludo y los «por favor», también en el texto tal cual, que es el que se apunta
  corta: t => { const s = String(t).trim().replace(/^[¿¡]+/, '').replace(/^(?:(?:oye|hey|eh|ok|vale)[, ]+)?(?:pal[, ]+)?(?=\S)/i, '').replace(/^(?:por favor|porfa(?:vor)?)[, ]+/i, '').replace(/^(?:(?:me )?(?:puedes|podr[ií]as)|quiero que(?: me)?) /i, '').replace(/(?:[, ]+(?:por favor|porfa(?:vor)?)|, *(?:gracias|anda|t[ií]o))[.!?]*$/i, '').trim(); return s || String(t).trim(); }
};
}
