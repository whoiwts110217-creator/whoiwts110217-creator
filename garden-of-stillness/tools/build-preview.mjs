// Collects the garden into one folder that can be opened as a private preview page: no shared-world server, nothing else changed.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const SRC = new URL('..', import.meta.url).pathname, OUT = process.argv[2]; if (!OUT) throw Error('Say where to put the preview.');
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(SRC)) if (f !== 'tools') cpSync(join(SRC, f), join(OUT, f), { recursive: true });
const w = readFileSync(join(OUT, 'world.js'), 'utf8'); if (w.includes('THREE lap') || w.includes('window.__g')) throw Error('This is the testing build of world.js.');
const p = join(OUT, 'index.html'), swap = (t, a, b) => { if (t.split(a).length !== 2) throw Error('index.html has changed: ' + a); return t.replace(a, b); };
// a shared page keeps no home-screen setup of its own; Scripture stays in its folder
let page = readFileSync(p, 'utf8').replace(/<meta name="(apple-)?mobile-web-app[^>]*>|<link rel="(manifest|apple-touch-icon|icon)"[^>]*>/g, '').replace(/<meta name="description"[^>]*>/, () => `<meta name="claude:search" content="${readFileSync(join(SRC, 'tools/preview-search.txt'), 'utf8').trim()}">`);
page = swap(page, '<html lang="en"', '<html lang="en" data-preview data-scripture="scripture/kjv.json"');
// the same careful start as the live site: a plain message, Try again, and the Bible, if a file is lost on the way
page = swap(page, '<script type="module" src="world.js"></script>', '<script src="boot.js" data-entry="./world.js"></script>'); writeFileSync(p, page);
for (const f of ['manifest.webmanifest', 'garden-icon-180.png', 'garden-icon-192.png', 'garden-icon-512.png']) rmSync(join(OUT, f));
// the sculpted figures travel as text here, because a shared page only hands plain data files to every visitor
for (const n of ['people', 'crowd']) { const js = join(OUT, 'art', n + '.js'), t = readFileSync(js, 'utf8'), was = `fetch(new URL('./${n}.bin', import.meta.url))`, how = 'return r.arrayBuffer();'; if (t.split(was).length !== 2 || t.split(how).length !== 2) throw Error('The loader in ' + n + '.js has changed.');
  writeFileSync(js, t.replace(was, `fetch(new URL('./${n}.json', import.meta.url))`).replace(how, 'return r.json().then(a => { const s = atob(a[0]), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); return b.buffer; });')); writeFileSync(join(OUT, 'art', n + '.json'), JSON.stringify([readFileSync(join(OUT, 'art', n + '.bin')).toString('base64')])); rmSync(join(OUT, 'art', n + '.bin')); }
const all = []; const walk = d => { for (const f of readdirSync(d)) { const q = join(d, f); statSync(q).isDirectory() ? walk(q) : all.push(relative(OUT, q)); } }; walk(OUT);
console.log(JSON.stringify(all));
