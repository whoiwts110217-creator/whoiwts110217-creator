// Joins this garden to the shared-world server, as a separate candidate folder. Nothing is deployed.
//   node tools/join-server.mjs <folder with the V91 source> <new folder> [folder with private server additions]
// The server source is not kept in this repository. Its code is copied unchanged, apart from the two places marked below that only
// let it carry pictures, letters and sculpted figures, which V91 did not have.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
const SRC = new URL('..', import.meta.url).pathname, [V91, OUT, MORE] = process.argv.slice(2); if (!V91 || !OUT) throw Error('Say where the V91 source is, and where to put the candidate.');
if (existsSync(OUT) && !existsSync(join(OUT, 'CANDIDATE.txt'))) throw Error(OUT + ' already holds something else.');
const world = readFileSync(join(SRC, 'world.js'), 'utf8'); if (world.includes('THREE lap') || world.includes('window.__g')) throw Error('This is the testing build of world.js.');
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(V91)) if (!['web', 'dist', 'node_modules', '.git'].includes(f)) cpSync(join(V91, f), join(OUT, f), { recursive: true });
for (const f of readdirSync(SRC)) if (f !== 'tools') cpSync(join(SRC, f), join(OUT, 'web', f), { recursive: true });
renameSync(join(OUT, 'web/scripture/kjv.json'), join(OUT, 'web/scripture.json')); rmSync(join(OUT, 'web/scripture'), { recursive: true });
const edit = (f, pairs) => { const p = join(OUT, f); let t = readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (t.split(a).length !== 2) throw Error(f + ' is not the V91 this was written for: ' + a.slice(0, 60)); t = t.replace(a, () => b); } writeFileSync(p, t); };
// 1. the builder: carry the new kinds of file, and give the second style sheet and the icon a versioned address too
edit('scripts/build.mjs', [[`'.png':'image/png'};`, `'.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.bin':'application/octet-stream'};const BYTES=['.png','.webp','.woff2','.bin'];`],
  [`type==='image/png'?'base64':'utf8'`, `BYTES.includes(path.extname(full))?'base64':'utf8'`],
  [`.replace('href="style.css"','href="'+prefix+'/style.css"')`, `.replace('href="style.css"','href="'+prefix+'/style.css"').replace('href="ui.css"','href="'+prefix+'/ui.css"')`]]);
// 2. the server: hand those files out as bytes, decoding each one only once
edit('worker/index.js', [[`item[0]==='image/png'?Uint8Array.from(atob(item[1]),c=>c.charCodeAt(0)):item[1]`, `/^(image\\/(png|webp)|font\\/|application\\/octet)/.test(item[0])?assetBytes(item):item[1]`],
  [`export default {async fetch(request,env){`, `const decoded=new WeakMap();\nfunction assetBytes(item){let b=decoded.get(item);if(!b){const s=atob(item[1]);b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);decoded.set(item,b);}return b;}\nexport default {async fetch(request,env){`]]);
cpSync(join(SRC, 'tools/page-stand-in.mjs'), join(OUT, 'tests/page-stand-in.mjs'));
edit('package.json', [['node --test tests/*.test.mjs', 'node --import ./tests/page-stand-in.mjs --test tests/*.test.mjs']]);
// 3. the tests: V91's own run unchanged, except those listed in tools/tests/replaced.json, which measured the first garden's block models. Those stay in place, marked as skipped with the name of
//    the test that now checks the same thing on the new shapes. Nothing that checks the server, safety, Scripture, movement or menus is skipped.
for (const f of readdirSync(join(SRC, 'tools/tests'))) cpSync(join(SRC, 'tools/tests', f), join(OUT, 'tests', f));
for (const [f, name, now] of JSON.parse(readFileSync(join(SRC, 'tools/tests/replaced.json'), 'utf8'))) edit('tests/' + f, [["test('" + name + "',", "test('" + name + "',{skip:'measured the old artwork; now " + now + "'},"]]);
// Three more keep running with one detail brought up to date: the board is now built with the garden, the trail's answers show arrows, and the
// planting is laid by one routine (its own test looks at every plant).
edit('tests/bulletin.test.mjs', [['assert.equal(b.root.position.x,BULLETIN_POINT.x);assert.ok(b.root.children.length>=15);', '']]);
edit('tests/hud-writes.test.mjs', [["'Left: '+trail.state.question[1]", "'← '+trail.state.question[1]"]]);
edit('tests/garden-clearance.test.mjs', [["const {reservePlant,pathClearance}=actualScene();let seed", "const {reservePlant,pathClearance}=actualScene(),plan={flowers:[],bushes:[],beds:[]},bedKeepouts=[],bedPlots=[],layPlanting=()=>({});let seed"]]);
// 4. private additions to the server, if a folder with them was given; they are not kept in this repository either
if (MORE) (await import(new URL('apply.mjs', 'file://' + (MORE.endsWith('/') ? MORE : MORE + '/')).href)).default(OUT, edit);
writeFileSync(join(OUT, 'CANDIDATE.txt'), 'Garden of Stillness: new art joined to the V91 server. A private candidate, not deployed.\nnpm run build, then npm test, then npm run dev.\n');
console.log('Candidate ready in ' + OUT);
