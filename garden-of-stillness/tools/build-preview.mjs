// Collects the garden into one folder that can be opened as a private preview page: no shared-world server, nothing else changed.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const SRC = new URL('..', import.meta.url).pathname, OUT = process.argv[2]; if (!OUT) throw Error('Say where to put the preview.');
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(SRC)) if (f !== 'tools') cpSync(join(SRC, f), join(OUT, f), { recursive: true });
const w = readFileSync(join(OUT, 'world.js'), 'utf8'); if (w.includes('THREE lap') || w.includes('window.__g')) throw Error('This is the testing build of world.js.');
const p = join(OUT, 'index.html'); writeFileSync(p, readFileSync(p, 'utf8').replace('<html lang="en"', '<html lang="en" data-preview'));
// the sculpted figures travel as text here, because a shared page only hands plain data files to every visitor
for (const n of ['people', 'crowd']) { const js = join(OUT, 'art', n + '.js'), t = readFileSync(js, 'utf8'), was = `fetch(new URL('./${n}.bin', import.meta.url))`, how = 'return r.arrayBuffer();'; if (t.split(was).length !== 2 || t.split(how).length !== 2) throw Error('The loader in ' + n + '.js has changed.');
  writeFileSync(js, t.replace(was, `fetch(new URL('./${n}.json', import.meta.url))`).replace(how, 'return r.json().then(a => { const s = atob(a[0]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return b.buffer; });')); writeFileSync(join(OUT, 'art', n + '.json'), JSON.stringify([readFileSync(join(OUT, 'art', n + '.bin')).toString('base64')])); rmSync(join(OUT, 'art', n + '.bin')); }
const all = []; const walk = d => { for (const f of readdirSync(d)) { const q = join(d, f); statSync(q).isDirectory() ? walk(q) : all.push(relative(OUT, q)); } }; walk(OUT);
console.log(JSON.stringify(all));
