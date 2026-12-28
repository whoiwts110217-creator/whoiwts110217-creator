import test from 'node:test'; import assert from 'node:assert/strict';
import { T, G, Kit, at, extr, arch, join, settle, mergeGeometries } from '../web/art/engine.js';
test('sharing alike corners changes nothing in the picture', () => {
  const k = new Kit(4); k.add('stone', G.cyl(1, .6, 24), '#c0a080', at(1, 2, 3, .3, .2, .1, .5)); k.add('stone', G.rbox(1, .4, .7, .02), '#8090c0', at(-3, 0, 1)); k.add('stone', G.ball(16), (x, y, z, c) => c.setRGB(.5 + x * .1, .4, .3 + z * .1), at(0, 4, 0, 0, 0, 0, -1, 1, 1)); k.add('stone', extr(arch(1, 2), .2, .02), '#fff');
  const list = k.b.stone, was = mergeGeometries(list), g = join(list); assert.equal(g.index.count, was.attributes.position.count);
  for (const n of ['position', 'normal', 'color', 'gp']) { const a = g.attributes[n].array, b = was.attributes[n].array; for (let i = 0; i < g.index.count; i++) for (let q = 0; q < 3; q++) assert.equal(a[g.index.array[i] * 3 + q], b[i * 3 + q]); }
  assert.ok(g.attributes.position.count < was.attributes.position.count * .5, g.attributes.position.count + ' of ' + was.attributes.position.count);
});
test('settled scenery lets go of its copy after upload and still knows its size', () => { const k = new Kit(4); k.add('stone', G.ball(12), '#fff'); const m = new T.Mesh(join(k.b.stone)), r = new T.Group(); r.add(m); settle(r); const p = m.geometry.attributes.position, n = p.count; p.onUploadCallback(); assert.equal(p.array, null); assert.equal(p.count, n); assert.ok(m.geometry.boundingSphere.radius > .9); });
