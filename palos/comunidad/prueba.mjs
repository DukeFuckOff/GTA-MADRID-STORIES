// Prueba los votos con el servidor local de Netlify Blobs
import { BlobsServer } from '@netlify/blobs/server';
import { getStore } from '@netlify/blobs';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import assert from 'node:assert';
import { responde } from './netlify/functions/votos.mjs';
const s = new BlobsServer({ directory: mkdtempSync(tmpdir() + '/votos-'), token: 't' }), { port } = await s.start();
const st = getStore({ name: 'votos', edgeURL: `http://localhost:${port}`, token: 't', siteID: 'x' });
const G = async () => (await responde(new Request('http://x/api/votos'), st)).json(), P = async b => (await responde(new Request('http://x/api/votos', { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b) }), st)).status;
const a = 'a'.repeat(32), b = 'b'.repeat(32);
assert.equal((await G())['correa-1'].negra, 0);
assert.equal(await P({ v: 'correa-1', o: 'negra', id: a }), 200); await P({ v: 'correa-1', o: 'negra', id: a }); await P({ v: 'correa-1', o: 'negra', id: b });
assert.equal((await G())['correa-1'].negra, 2);
await P({ v: 'correa-1', o: 'celeste', id: a }); const g = (await G())['correa-1']; assert.deepEqual([g.negra, g.celeste], [1, 1]);
for (const m of ['no', 'null', '{}', { v: 'correa-1', o: 'x', id: a }, { v: '__proto__', o: 'x', id: a }, { v: 'correa-1', o: 'negra', id: '../x' }, 'x'.repeat(400)]) assert.equal(await P(m), 400);
await s.stop(); console.log('votos ok');
