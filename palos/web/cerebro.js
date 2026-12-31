// Qué IA piensa por Pal. La lista de aquí es la misma que la de Ia.java: allí están las direcciones, aquí lo que se cuenta de cada una.
{
const CASAS = [
  ['google', 'Gemini', 'Google', 1, 'https://aistudio.google.com/apikey', 'Google AI Studio', 'En el plan gratis hay un tope de preguntas al día.', 'En el plan gratis Google puede leer y usar lo que mandes para mejorar sus productos. Pide ser mayor de edad, y en Europa no deja repartir a otra gente una app con el plan gratis: es para ti.'],
  ['groq', 'Groq', 'Modelos abiertos, muy rápido', 1, 'https://console.groq.com/keys', 'Groq', 'En el plan gratis hay un tope de preguntas al día.', ''],
  ['router', 'OpenRouter', 'Muchas IAs con una sola clave', 1, 'https://openrouter.ai/settings/keys', 'OpenRouter', 'En automático solo usa modelos gratis, con un tope al día. Los demás se pagan.', 'Con los modelos gratis, cada pregunta puede ir a una empresa distinta, y algunas la usan para entrenar.'],
  ['mistral', 'Mistral', 'La europea', 1, 'https://console.mistral.ai/api-keys', 'Mistral', 'Tiene un plan gratis para probar.', 'En el plan gratis Mistral puede usar lo que mandes para entrenar.'],
  ['openai', 'ChatGPT', 'OpenAI', 0, 'https://platform.openai.com/api-keys', 'OpenAI', 'Se paga por uso, aparte de ChatGPT Plus: tener Plus no sirve aquí.', ''],
  ['claude', 'Claude', 'Anthropic', 0, 'https://platform.claude.com/settings/keys', 'Anthropic', 'Se paga por uso, aparte de Claude Pro: tener Pro no sirve aquí.', ''],
  ['deep', 'DeepSeek', 'DeepSeek', 0, 'https://platform.deepseek.com/api_keys', 'DeepSeek', 'Se paga por uso.', 'Es una empresa china: lo que mandes va a sus servidores.'],
  ['otra', 'Otra', 'Con su dirección, si habla como OpenAI', 0, '', '', 'Vale cualquier servicio, o un servidor tuyo, que hable el formato de OpenAI. Solo por https.', '']
];
const de = q => CASAS.filter(c => c[0] === q)[0] || CASAS[0];
const corto = m => m.replace(/^models\//, '');
/* st: lo que cuenta Ia.java · v: qué se está mirando · ab: lista de modelos abierta · f: filtro */
function vista(K) {
  const { N, esc, st, v, ab, f, prueba } = K, c = de(v), puesta = !!st.on && st.q === v, clave = (st.c || []).indexOf(v) >= 0, L = st.l || [];
  const fila = x => { const on = (st.c || []).indexOf(x[0]) >= 0, usa = st.on && st.q === x[0]; return '<button class="row ceb' + (x[0] === v ? ' sl' : '') + '" data-ia="ve:' + x[0] + '" aria-pressed="' + (x[0] === v) + '"><span>' + x[1] + '<small>' + x[2] + '</small></span><em>' + (usa ? 'En uso' : on ? 'Con clave' : x[0] === 'otra' ? '' : x[3] ? 'Plan gratis' : 'De pago') + '</em></button>'; };
  const mod = () => { const q = f.toLowerCase(), M = L.filter(m => m.toLowerCase().indexOf(q) >= 0), it = (m, t, d) => '<button class="row" data-ia="mod:' + esc(m) + '" aria-pressed="' + ((st.e || '') === m) + '"><span' + (m ? ' translate="no"' : '') + '>' + t + (d ? '<small>' + d + '</small>' : '') + '</span><em>' + ((st.e || '') === m ? 'Puesto' : '') + '</em></button>';
    return (L.length > 12 ? '<input class="in" id="if" autocomplete="off" aria-label="Buscar un modelo" placeholder="Buscar un modelo" value="' + esc(f) + '">' : '') + '<div class="cebm tarj">' + (q ? '' : it('', 'Automático', 'Coge el principal, y si está ocupado, el siguiente')) + M.slice(0, 40).map(m => it(m, esc(corto(m)))).join('') + '</div>' + (M.length > 40 ? '<p>Hay más. Escribe para buscar.</p>' : !M.length && q ? '<p>No hay ninguno así.</p>' : ''); };
  const usando = '<button class="row" data-ia="mods" aria-expanded="' + !!ab + '"><span>Modelo<small>Automático va bien. Los grandes de pago gastan más</small></span><em' + (st.e ? ' translate="no"' : '') + '>' + (st.e ? esc(corto(st.e)) : 'Automático') + '</em></button>' + (ab ? mod() : '') + '<button class="big alt" data-ia="off">Quitar la clave</button>';
  const pon = (v === 'otra' ? '<input class="in" id="iu" type="url" autocomplete="off" aria-label="Dirección" placeholder="https://…/v1">' : '<ol class="pas"><li>' + (v === 'google' ? 'Abre Google AI Studio y entra con tu cuenta.' : 'Abre la página de claves y entra con tu cuenta.') + '</li><li>Crea una clave y cópiala.</li><li>Pégala aquí.</li></ol><button class="big alt" data-ia="studio">Abrir ' + c[5] + '</button>') +
    '<input class="in" id="ik" type="password" autocomplete="off" aria-label="Clave" placeholder="' + (v === 'otra' ? 'Clave, si pide una' : 'Clave') + '"><button class="big" data-ia="key"' + (prueba ? ' disabled' : '') + '>' + (prueba ? 'Probándola…' : 'Probar y guardar') + '</button>';
  return '<h2>Qué IA le pone el cerebro</h2>' + CASAS.map(fila).join('') + '<h2 id="ceb">' + c[1] + '</h2><p>' + c[6] + '</p>' + (puesta ? usando : clave ? '<button class="big" data-ia="usa">Usar esta</button>' : pon) +
    '<h2>Qué sale del móvil</h2><p>Lo que escribes aquí, los apuntes de abajo y la hora. Tus notas, avisos y archivos no. Va solo a la IA que tengas en uso, y al cambiar de IA la nueva no ve lo hablado con la anterior.</p>' + (c[7] ? '<p>' + c[7] + '</p>' : '') + '<p>No le cuentes nada privado. ' + (N ? 'La clave se guarda cifrada en este móvil y no va en la copia de la nube.' : 'La clave se guarda cifrada en el móvil y no va en la copia de la nube.') + '</p>';
}
PalBase.cerebro = { CASAS, de, vista, nombre: q => de(q)[1] };
}
