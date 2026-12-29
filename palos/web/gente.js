// «Llama a mamá», «dile a Lucía que llego tarde». Entiende a quién y propone; llamar o mandar siempre lo confirma un dedo
{
const llano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ+]/g, '');
const CASA = { madre: 'mama', padre: 'papa', mama: 'madre', papa: 'padre', mami: 'mama', papi: 'papa', yaya: 'abuela', yayo: 'abuelo' };
const LLAMA = /^(llama|llamar|llamame|telefonea|marca|marcar)$/, ESCRIBE = /^(escribe|escribir|escribele|mensaje|sms|manda|mandale|envia|enviale|whatsapp|wasap|guasap|wasa|dile)$/, WA = /^(whatsapp|wasap|guasap|wasa)$/, RELLENO = /^(a|al|con|para|un|una|el|la|mi|mensaje|sms|whatsapp|wasap|guasap|wasa)$/;
// países donde el número de casa se pasa a internacional sin dudas: prefijo, cifras y si lleva un cero que se quita
const PAIS = { es: ['34', 9], pt: ['351', 9], fr: ['33', 10, 1], gb: ['44', 11, 1], us: ['1', 10], ca: ['1', 10], mx: ['52', 10] };
const fuera = (t, p) => { let d = t.replace(/[^\d+]/g, ''); if (d[0] === '+') return d.slice(1); if (d.slice(0, 2) === '00') return d.slice(2); const P = PAIS[p]; if (!P || d.length !== P[1] || P[2] && d[0] !== '0') return ''; return P[0] + (P[2] ? d.slice(1) : d); };
// cuánto se parece un contacto a lo dicho: 0 es él, 3 no es
function casa(P, n) {
  const N = n.split(/[\s.,\-_/()]+/).map(llano).filter(Boolean); if (!N.length) return 3; const pru = P => { if (P.join(' ') === N.join(' ')) return 0; const L = N.slice(); let v = 1; for (const p of P) { let i = L.indexOf(p); if (i < 0) { i = p.length > 2 ? L.findIndex(x => x.indexOf(p) === 0) : -1; v = 2; } if (i < 0) return 3; L.splice(i, 1); } return v; };
  return Math.min(pru(P), P.some(p => CASA[p]) ? pru(P.map(p => CASA[p] || p)) : 3);
}
function busca(P, L) { const R = L.map(c => [c, casa(P, c.n)]).filter(x => x[1] < 3), m = Math.min.apply(null, R.map(x => x[1])); return R.filter(x => x[1] === m).map(x => x[0]).slice(0, 4); }
// ¿es una orden de este tipo? Devuelve qué y las palabras que quedan, con las de verdad al lado para no perder mayúsculas ni tildes
function orden(t) {
  const W = t.trim().split(/\s+/), Z = W.map(llano); let i = 0, wa = false; if (!Z[0] || W.length < 2) return null; if (Z[0] === 'puedes') i++;
  const q = LLAMA.test(Z[i]) ? 'llama' : ESCRIBE.test(Z[i]) ? 'msg' : ''; if (!q) return null; if (WA.test(Z[i])) wa = true; i++; while (i < W.length && RELLENO.test(Z[i])) { if (WA.test(Z[i])) wa = true; i++; } return i < W.length && !/^\+?\d+$/.test(Z[i]) ? { q, wa, W: W.slice(i), Z: Z.slice(i) } : null;
}
function entiende(t, L) {
  const o = orden(t); if (!o || !L) return null;
  if (o.q === 'llama') { const c = busca(o.Z.filter(x => x), L); return c.length ? { q: 'llama', c, x: '' } : null; }
  for (let n = Math.min(4, o.Z.length); n > 0; n--) { const c = busca(o.Z.slice(0, n), L); if (!c.length) continue; let R = o.W.slice(n); if (R.length && /^(que|diciendo|that|saying|:)$/.test(o.Z[n] || ':')) R = R.slice(o.Z[n] === 'diciendo' && o.Z[n + 1] === 'que' ? 2 : 1); const x = R.join(' '); return { q: 'msg', wa: o.wa, c, x: x ? x[0].toUpperCase() + x.slice(1) : '' }; }
  return null;
}
PalBase.gente = { orden, entiende, fuera };
}
