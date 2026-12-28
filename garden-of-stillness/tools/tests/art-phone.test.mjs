import test from 'node:test'; import assert from 'node:assert/strict';
import { deviceCare } from '../web/art/phone.js';
const shelf = (o = {}) => ({ getItem: k => o[k] ?? null, setItem(k, v) { o[k] = v; } });
test('a computer is never held back', () => { const store = shelf(); for (let i = 0; i < 3; i++) { const c = deviceCare({ store, coarse: false }); c.here(); assert.equal(c.level, 0); } });
test('a phone that closed the garden gets the lighter one, and keeps it', () => {
  const store = shelf(); let t = 1000; const open = o => deviceCare({ store, coarse: true, now: () => t, ...o }); const a = open(); assert.equal(a.level, 1); a.here(); t += 20000;
  const b = open(); assert.equal(b.level, 2); b.here(); b.gone(); assert.equal(open().level, 2, 'stays light for this version'); assert.equal(open({ build: 'next' }).level, 1, 'a new version starts afresh');
});
test('leaving, or an old note, is not a crash', () => { const store = shelf(); let t = 1000; const open = () => deviceCare({ store, coarse: true, now: () => t }); const a = open(); a.here(); a.gone(); assert.equal(open().level, 1); open().here(); t += 1e6; assert.equal(open().level, 1); });
test('with saving blocked, being opened again by the phone is the sign', () => { const store = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } }; assert.equal(deviceCare({ store, coarse: true }).level, 1); assert.equal(deviceCare({ store, coarse: true, reloaded: true }).level, 2); assert.equal(deviceCare({ store: shelf(), coarse: true, reloaded: true }).level, 1, 'a person pressing reload is not a crash'); });
