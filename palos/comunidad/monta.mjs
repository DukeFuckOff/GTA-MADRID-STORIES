// Junta la web con el modelo 3D, las capturas de los temas y PalOS, que viven en las carpetas de al lado.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const D = 'dist', M = '../muestra/';
rmSync(D, { recursive: true, force: true }); mkdirSync(D + '/img', { recursive: true });
cpSync('web', D, { recursive: true });
for (const f of ['three.min.js', 'escena.js', 'modelo.json', 'gabarito.woff2']) cpSync(M + f, D + '/' + f);
for (const t of ['armpal', 'liquido', 'onix', 'orbita', 'neon', 'cristal', 'bunker', 'clasico', 'cosmos', 'abismo', 'alba', 'solar', 'aurora', 'nubes']) for (const p of ['inicio', 'apps', 'fuera']) for (const l of ['', 'en/']) cpSync(`${M}img/${l}${t}_${p}.webp`, `${D}/img/${l}${t}_${p}.webp`);
cpSync('../web', D + '/palos', { recursive: true });
