// Collects the garden into one folder that can be opened as a private preview page: no shared-world server, nothing else changed.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const SRC = new URL('..', import.meta.url).pathname, OUT = process.argv[2]; if (!OUT) throw Error('Say where to put the preview.');
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(SRC)) if (f !== 'tools') cpSync(join(SRC, f), join(OUT, f), { recursive: true });
const w = readFileSync(join(OUT, 'world.js'), 'utf8'); if (w.includes('THREE lap') || w.includes('window.__g')) throw Error('This is the testing build of world.js.');
const p = join(OUT, 'index.html'); writeFileSync(p, readFileSync(p, 'utf8').replace('<html lang="en"', '<html lang="en" data-preview'));
const all = []; const walk = d => { for (const f of readdirSync(d)) { const q = join(d, f); statSync(q).isDirectory() ? walk(q) : all.push(relative(OUT, q)); } }; walk(OUT);
console.log(JSON.stringify(all));
