import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// Near and far visitors are painted by the same lines. Every value those lines read from the body must be handed over in both.
test('visitors further away are given every value the shared face and cloth painting reads', () => {
  const people = readFileSync(new URL('../web/art/people.js', import.meta.url), 'utf8'), crowd = readFileSync(new URL('../web/art/crowd.js', import.meta.url), 'utf8');
  const start = people.indexOf('PAINT = `'), paint = people.slice(start, people.indexOf('`', start + 9)); assert.ok(start > 0 && paint.length > 500);
  const names = new Set([...paint.matchAll(/\bv(?:M|GP|Nw|Ex|Tone|Cloth|Hair)\b/g)].map(m => m[0])); assert.ok(names.has('vM') && names.has('vEx'));
  const head = crowd.slice(crowd.indexOf("head: 'uniform vec3 pal[10]")).split("' })")[0], body = crowd.slice(crowd.indexOf('m.onBeforeCompile = s =>'));
  for (const n of names) { assert.match(head, new RegExp('varying[^;]*\\b' + n + '\\b'), n + ' is announced to the painting'); assert.match(body, new RegExp('\\b' + n + '=')); }
});
