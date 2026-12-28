import test from 'node:test'; import assert from 'node:assert/strict';
import { undoState } from '../web/seating-panel.js'; import { DEFAULT_CHAIRS, CHAIR_SLOTS, chairAt } from '../web/community-data.js';
test('a chair you moved can be put back once, only while nobody else has touched it and its old place is free', () => {
  const rows = DEFAULT_CHAIRS.map(c => ({ ...c })), row = rows[22], from = { slot: row.slot, orientation: row.orientation }, free = Array.from({ length: 90 }, (_, i) => i).find(i => !rows.some(r => r.slot === i));
  assert.deepEqual(undoState(null, rows, { x: 0, z: 0 }), { can: false, text: '' });
  row.slot = free; row.rev = 5; const last = { id: row.id, from, rev: 5 }, at = chairAt(row), by = { x: at.x + .8, z: at.z, level: 'upper', seated: false };
  assert.equal(undoState(last, rows, by).can, true); assert.equal(undoState(last, rows, { ...by, x: at.x + 9 }).can, false); assert.match(undoState(last, rows, { ...by, x: at.x + 9 }).text, /Walk to Chair 23/);
  assert.equal(undoState(last, rows, { ...by, seated: true }).can, false); assert.equal(undoState(last, rows, by, { occupied: () => true }).can, false); assert.equal(undoState(last, rows, by, { shared: false }).can, false);
  const home = CHAIR_SLOTS[from.slot]; assert.match(undoState(last, rows, { ...by, x: home.x + .2, z: home.z }).text, /Step back/); assert.match(undoState(last, rows, by, { blocked: () => true }).text, /Someone is standing/);
  const other = rows[3], was = other.slot; other.slot = from.slot; assert.equal(undoState(last, rows, by).can, false); other.slot = was;
  row.rev = 6; const u = undoState(last, rows, by); assert.equal(u.can, false); assert.equal(u.gone, true);
});
