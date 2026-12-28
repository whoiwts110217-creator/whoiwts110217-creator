// Small kindnesses found missing by the audit: the violet smoke, a calm setting, a wall that is a wall, and a garden that comes back.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as T from '../web/vendor/three.module.min.js';
import { wispSpots, buildWisps, setCalm, isCalm, WISP_CALM } from '../web/art/wisps.js';
import { SH } from '../web/art/engine.js';
import { buildLibrary } from '../web/library.js';
import { own } from '../web/art/church.js';
import { carePicture } from '../web/picture-care.js';
const read = f => fs.readFileSync(new URL('../web/' + f, import.meta.url), 'utf8');
const stones = Array.from({ length: 8 }, (_, i) => ({ x: Math.cos(i) * 30, z: Math.sin(i) * 30, yaw: i }));
test('violet smoke stays beside the discovery stones, small and local', () => {
  const spots = wispSpots(stones, () => 1); assert.equal(spots.length, 24);
  for (const s of spots) assert.ok(s[4] <= 1.2 && s[3] <= 2.6 && stones.some(q => Math.hypot(q.x - s[0], q.z - s[2]) < 2), 'a wisp has wandered off');
  const lore = new T.Group(), scene = new T.Scene(); lore.visible = false; buildWisps({ scene, lore, stones, ground: () => 1 }); let n = 0; scene.traverse(o => { if (o.isMesh) n++; }); assert.ok(n <= 2); assert.ok(lore.children.length >= 1 && !lore.visible);
  assert.doesNotMatch(read('art/wisps.js'), /backdrop-filter|blur\(|EffectComposer/);
});
test('calm effects still the breeze and the smoke, and can be undone', () => {
  setCalm(true); assert.ok(isCalm()); assert.equal(SH.uWind.value, 0); setCalm(false); assert.ok(!isCalm()); assert.equal(SH.uWind.value, 1);
  assert.match(read('settings-panel.js'), /id="calmEffects"/); assert.match(read('world.js'), /prefers-reduced-motion/); assert.equal(WISP_CALM, 'garden-calm-effects');
});
test('nobody walks into the end wall of the reading hall', () => { for (const k of ['floorWith', 'carpetWide', 'glass']) own[k] ||= () => new T.MeshStandardMaterial(); own.vault ||= new T.MeshStandardMaterial(); own.carpet ||= new T.MeshStandardMaterial(); const l = buildLibrary({ scene: new T.Scene() }); assert.ok(l.collisions.some(b => b.x1 <= -16 && b.x2 >= 16 && b.z1 > -43 && b.z2 < -41 && b.z2 > -41.6)); });
const stand = () => { const on = {}, kids = []; return { on, kids, canvas: { addEventListener: (n, f) => { on[n] = f; } }, load: { hidden: true, append: b => kids.push(b) }, text: { textContent: '' }, doc: { hidden: false, addEventListener: (n, f) => { on[n] = f; }, createElement: () => ({}) } }; };
test('a lost picture keeps your place, says so, and never loops', async () => {
  const kept = new Map(), store = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }; let reloads = 0, saves = 0, plain = 0;
  for (let i = 0; i < 3; i++) { const s = stand(); carePicture(s.canvas, { save: () => saves++, load: s.load, text: s.text, doc: s.doc, store, reload: () => reloads++, plain: () => plain++ }); s.on.webglcontextlost({ preventDefault() { } }); assert.equal(s.load.hidden, false); assert.match(s.text.textContent, /place is kept/); assert.equal(s.kids.length, 1); await new Promise(r => setTimeout(r, 950)); }
  assert.equal(saves, 3); assert.equal(reloads, 2); assert.equal(plain, 1);
});
test('the garden still opens where saved data is refused, and the Bible where the island cannot', () => {
  const s = stand(); assert.doesNotThrow(() => carePicture(s.canvas, { load: s.load, text: s.text, doc: s.doc }));
  assert.match(read('art/crowd.js'), /catch\(\(\) => null\)/); assert.match(read('boot.js'), /openPlainReader/); assert.match(read('plain-reader.js'), /bible\.length !== 66/); assert.doesNotMatch(read('plain-reader.js'), /innerHTML/);
});
