// Votos: una entrada vacía por persona y encuesta, "encuesta/opción/id". El id es un número al azar del navegador, sin datos personales.
import { getStore } from '@netlify/blobs';
import lista from '../../web/votaciones.json' with { type: 'json' };
const VOT = new Map(lista.map(v => [v.id, v.op.map(o => o[0])]));
const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });

export const responde = async (req, st) => {
  if (req.method === 'GET') {
    const r = {};
    await Promise.all([...VOT].map(async ([id, ops]) => {
      r[id] = Object.fromEntries(ops.map(o => [o, 0]));
      const { blobs } = await st.list({ prefix: id + '/' });
      for (const b of blobs) { const o = b.key.split('/')[1]; if (o in r[id]) r[id][o]++; }
    }));
    return json(r, 200, { 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, s-maxage=30, stale-while-revalidate=120' });
  }
  if (req.method !== 'POST') return json({ error: 'método' }, 405);
  let d; try { const t = await req.text(); if (t.length > 300) throw 0; d = JSON.parse(t); } catch { return json({ error: 'datos' }, 400); }
  const ops = d && typeof d.v === 'string' && VOT.get(d.v);
  if (!ops || !ops.includes(d.o) || typeof d.id !== 'string' || !/^[a-f0-9]{32}$/.test(d.id)) return json({ error: 'datos' }, 400);
  await Promise.all(ops.filter(o => o !== d.o).map(o => st.delete(`${d.v}/${o}/${d.id}`)));   // cambiar de opinión no suma dos veces
  await st.set(`${d.v}/${d.o}/${d.id}`, '1');
  return json({ ok: true });
};
export default req => responde(req, getStore('votos'));
export const config = { path: '/api/votos', rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
