// The sculpted people, measured on their real shapes. Each test here stands in for one that measured the first garden's block figures.
import test from 'node:test'; import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.min.js';
import { createCharacter, poseCharacter } from '../web/characters.js';
import { visitorPhase } from '../web/presence.js';
import { EMOTES } from '../web/community-data.js';
import { cloakReach } from '../web/cloak.js';
import { buildStage } from '../web/stage.js';
import { buildPieChef, CHEF_POSITION } from '../web/pie-chef.js';
import { buildOwnerWings } from '../web/owner-flight.js';
import { createRescueAngel, sampleRescue } from '../web/shore-rescue.js';
import { poseRescuedVisitor } from '../web/rescue-visitor.js';
const near = (a, b, d = .012) => assert.ok(Math.abs(a - b) < d, `${a} is not within ${d} of ${b}`), V = (...a) => new T.Vector3(...a);
const skin = a => a.group.getObjectByName('Whole figure');
// every vertex of a figure where it really is, in the space given (the figure's own by default), with its kind of surface
function points(actor, into = actor.group, each) { const m = skin(actor), p = m.geometry.attributes.position, ex = m.geometry.attributes.ex, v = V(), inv = into.matrixWorld.clone().invert(); actor.group.updateMatrixWorld(true); m.skeleton.update(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); each(v, Math.round(ex.getX(i)), i); } }
const box = actor => { const b = new T.Box3(); points(actor, new T.Object3D(), v => b.expandByPoint(v)); return b; };

test('one whole, opaque figure for all twelve visitors, the guide, the chef and the angel, 1.6 to 2.2 metres tall and without a hole at the crown or back of the head', () => {
  for (const [guide, v, o] of [...Array.from({ length: 12 }, (_, i) => [false, i, {}]), [true, 0, {}], [false, 0, { outfit: 'chef' }], [false, 1, { outfit: 'angel' }]]) {
    const a = createCharacter(0x789582, guide, v, o); a.group.updateMatrixWorld(true); const m = skin(a); assert.equal(m.material.transparent, false); assert.equal(m.material.depthWrite, true); assert.equal(m.material.opacity, 1); const b = box(a); near(b.min.y, 0, .03); assert.ok(b.max.y > 1.6 && b.max.y < 2.2, 'height ' + b.max.y);
    const ray = new T.Raycaster(); let bare = 0, tries = 0; for (let up = .15; up <= 1.5; up += .27) for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2, back = Math.cos(t); if (up < .7 && back < .2) continue; const d = V(Math.sin(t) * Math.cos(up), Math.sin(up), Math.cos(t) * Math.cos(up)), c = V(0, 1.62, 0); ray.set(c.clone().addScaledVector(d, 1.2), d.clone().negate()); tries++; const h = ray.intersectObject(m, false)[0]; if (!h || h.distance > 1.195) bare++; }
    assert.ok(tries > 40); assert.equal(bare, 0, `figure ${v}${guide ? ' guide' : ''}${o.outfit || ''} has ${bare} openings of ${tries}`);
  }
});
test('every emote keeps every joint finite, knees bend only backward, elbows never fold the wrong way', () => {
  for (const guide of [false, true]) for (const e of ['', ...EMOTES.map(q => q.id), 'playkeys', 'playdrums', 'flight', 'rest']) for (const seated of [false, true]) { const a = createCharacter(0x708751, guide); for (let t = 0; t < 3; t += .1) { poseCharacter(a, { time: t, emote: e, seated }); a.group.updateMatrixWorld(true); for (const j of a.joints) assert.ok(j.matrixWorld.elements.every(Number.isFinite)); for (const k of a.knees) assert.ok(k.rotation.x <= .02 && k.rotation.x > -2.6, e + ' knee ' + k.rotation.x); for (const q of a.elbows) assert.ok(q.rotation.x >= -.02 && q.rotation.x < 2.6, e + ' elbow ' + q.rotation.x); } }
});
test('hands meet in prayer, and are lifted above the head when raised', () => {
  for (const [e, f] of [['pray', a => a.wrists.map(w => w.getWorldPosition(V()))], ['hands', a => a.wrists.map(w => w.getWorldPosition(V()))]]) { const a = createCharacter(0x708751); poseCharacter(a, { time: 1, emote: e }); a.group.updateMatrixWorld(true); const [l, r] = f(a); if (e === 'pray') { assert.ok(l.distanceTo(r) < .09, 'wrists ' + l.distanceTo(r)); assert.ok(l.z < -.2); } else assert.ok(l.y > 1.68 && r.y > 1.68, 'raised to ' + l.y); }
});
test('a hand over the heart rests on the chest, a listening hand is at the ear, an open greeting shows both palms, and no two gestures are the same', () => {
  const posed = e => { const a = createCharacter(0x708751); for (let k = 0; k < 40; k++) poseCharacter(a, { time: k / 20, emote: e }); a.group.updateMatrixWorld(true); return a; }, palm = (a, i) => a.wrists[i].localToWorld(V(0, -.09, 0));
  const h = palm(posed('heart'), 1); assert.ok(h.distanceTo(V(-.06, 1.28, -.16)) < .06, 'heart ' + h.toArray()); assert.ok(palm(posed('listen'), 1).distanceTo(V(.17, 1.56, -.05)) < .09);
  const g = posed('greeting'); for (const i of [0, 1]) { const p = palm(g, i); assert.ok(Math.abs(p.x) > .38 && p.z < -.25 && p.y > 1 && p.y < 1.25, 'open ' + p.toArray()); }
  const all = EMOTES.filter(e => !['thank', 'kneel'].includes(e.id)).map(e => { const a = posed(e.id); return [e.id, a.joints.flatMap(j => [j.rotation.x, j.rotation.y, j.rotation.z])]; }); for (const [n, p] of all) for (const [m, q] of all) if (n < m) assert.ok(p.reduce((s, v, i) => s + Math.abs(v - q[i]), 0) > .06, n + ' looks like ' + m);
});
test('no emote sinks a hand, knee or hem more than three centimetres into the ground', () => {
  for (const e of EMOTES.map(q => q.id)) { const a = createCharacter(0x708751); for (let t = 0; t < 2; t += .1) poseCharacter(a, { time: t, emote: e }); const b = box(a); assert.ok(b.min.y > -.03, e + ' reaches ' + b.min.y.toFixed(3)); }
});
test('visitors blink and move out of step with one another, the same way on every screen; the guide blinks too', () => {
  const pa = visitorPhase('10000000'.repeat(4)), pb = visitorPhase('a0000000'.repeat(4)); assert.notEqual(pa, pb); assert.equal(pa, visitorPhase('10000000'.repeat(4)));
  const a = createCharacter(), b = createCharacter(); for (const [q, ph] of [[a, pa], [b, pb]]) for (let k = 0; k < 12; k++) { q.group.position.z = -k * .05; poseCharacter(q, { time: 1 + k / 30, moving: true, phase: ph }); } assert.notEqual(a.arms[0].rotation.x, b.arms[0].rotation.x);
  for (const q of [createCharacter(), createCharacter(0, true)]) { const U = skin(q).material.userData.u.uBlink; let shut = 0, open = 0; for (let t = 0; t < 12; t += .03) { poseCharacter(q, { time: t }); if (U.value > .5) shut++; if (U.value === 0) open++; } assert.ok(shut >= 3 && shut < 60 && open > 200, `${shut} shut, ${open} open`); }
});
test('only the guide has a cloak to touch, and a touch finds it from the front, back and both sides, never from a step away', () => {
  const guide = createCharacter(0, true), guest = createCharacter(); assert.ok(guide.cloak); assert.equal(guest.cloak, null); poseCharacter(guide, { time: 0 }); guide.group.updateMatrixWorld(true);
  for (const [x, z] of [[0, 2], [0, -2], [2, 0], [-2, 0]]) assert.ok(new T.Raycaster(V(x, .95, z), V(-x, 0, -z).normalize()).intersectObject(guide.cloak, false).length, 'from ' + [x, z]); assert.equal(new T.Raycaster(V(1, .95, 2), V(0, 0, -1)).intersectObject(guide.cloak, false).length, 0);
  // the unseen shape follows the robe that is seen, within a hand's breadth
  let wide = 0; points(guide, guide.group, (v, k) => { if (v.y > .3 && v.y < .8 && k !== 0) wide = Math.max(wide, Math.hypot(v.x, v.z)); }); assert.ok(wide > .2 && wide < .5, 'robe ' + wide); assert.equal(cloakReach({ x: 0, z: 2, level: 'upper' }, { x: 0, z: 0, level: 'upper' }), true);
});
test('the guide walks without his shins or knees coming through the robe', () => {
  const a = createCharacter(0, true), m = skin(a), ex = m.geometry.attributes.ex; const leg = []; for (let i = 0; i < ex.count; i++) if (Math.round(ex.getX(i)) === 0) leg.push(i); let stride = 0, bad = 0, seen = 0;
  for (let k = 0; k < 90; k++) { a.group.position.z = -k * .033 * 1.7; poseCharacter(a, { moving: true, time: k * .033, drapedGuide: true }); if (k < 12) continue;  stride = Math.max(stride, Math.abs(a.legs[0].rotation.x)); a.group.updateMatrixWorld(true); m.skeleton.update(); if (k % 6) continue; const v = V(); for (const i of leg) { v.fromBufferAttribute(m.geometry.attributes.position, i); m.applyBoneTransform(i, v); if (v.y > .30 && v.y < .70 && Math.abs(v.x) < .2) { seen++; if (Math.hypot(v.x, v.z) > .33) bad++; } } }
  assert.ok(stride > .16 && stride < .75); assert.equal(bad, 0, `${bad} of ${seen} skin points outside the robe`);
});
test('a planted foot stays where it was put, at a stroll, a walk and a jog; nobody skates, sinks or glides', () => {
  for (const [v, slip, guide] of [[.6, .06], [1.4, .06], [2.5, .08], [3.6, .10], [5.5, .14], [1.7, .06, true]]) {
    const a = createCharacter(0x708751, !!guide), hist = [[], []]; let low = 9, bend = 0;
    for (let k = 0; k < 240; k++) { const t = k / 60; a.group.position.z = -v * t; poseCharacter(a, { time: t, moving: true, drapedGuide: !!guide }); a.group.updateMatrixWorld(true); if (k < 60) continue; for (let i = 0; i < 2; i++) { const sole = a.ankles[i].localToWorld(V(0, -.086, 0)), toe = a.ankles[i].localToWorld(V(0, -.086, -.13)); hist[i].push([toe.z, Math.min(sole.y, toe.y)]); low = Math.min(low, sole.y, toe.y); bend = Math.max(bend, a.knees[i].rotation.x); } }
    // the lowest part of each contact is the foot bearing weight: it may not travel
    for (const h of hist) { let run = [], worst = 0, stood = 0; const flush = () => { if (run.length > 4) { const z = run.slice(1, -1); worst = Math.max(worst, Math.max(...z) - Math.min(...z)); stood++; } run = []; }; for (const [z, y] of h) { if (y < .018) run.push(z); else flush(); } assert.ok(stood >= 2, `${v} m/s: ${stood} footfalls`); assert.ok(worst < slip, `${v} m/s: a standing foot slid ${worst.toFixed(3)} m`); }
    assert.ok(low > -.03, `${v} m/s: sole ${low.toFixed(3)} m below the ground`); assert.ok(bend <= .001);
  }
  // standing still is still; a jump from place to place is not a stride; turning on the spot takes small steps
  const a = createCharacter(); poseCharacter(a, { time: 0 }); a.group.position.set(40, 0, 40); poseCharacter(a, { time: .03, moving: true }); assert.ok(Math.abs(a.legs[0].rotation.x) < .05);
  let step = 0; for (let k = 1; k < 90; k++) { a.group.rotation.y = k * .05; poseCharacter(a, { time: .03 + k / 60 }); step = Math.max(step, Math.abs(a.knees[0].rotation.x)); } assert.ok(step > .15 && step < 1.2, 'turning ' + step); for (let k = 0; k < 90; k++) poseCharacter(a, { time: 2 + k / 60 }); assert.ok(Math.abs(a.legs[0].rotation.x) < .01);
});
test('the band sits on its benches with feet on the floor, and moves', () => {
  const s = buildStage({ scene: new T.Scene(), ground: () => 1 }); s.update(0, true); for (const { actor, instrument, pose } of s.musicians) { const hip = instrument.worldToLocal(actor.pelvis.localToWorld(V(0, -.105, 0))); near(hip.y, .37); near(hip.z, -.51); for (const q of actor.ankles) near(instrument.worldToLocal(q.localToWorld(V(0, -.086, 0))).y, 0); assert.equal(actor.group.matrixAutoUpdate, true, pose); }
  const q = s.musicians[1].actor.wrists[0], was = q.getWorldPosition(V()); s.update(.4, true, { accompaniment: { note: 67, index: 0, pulse: 1 }, melody: { note: 71, index: 0, pulse: 1 }, beat: 0 }); assert.ok(q.getWorldPosition(V()).distanceTo(was) > .02); s.update(1, false); assert.equal(s.band.visible, false);
  let meshes = 0, frozen = 0; s.root.traverse(o => { if (o.isMesh && !s.band.getObjectById(o.id)) { meshes++; if (!o.matrixAutoUpdate) frozen++; } }); assert.ok(meshes < 90, meshes + ' pieces'); assert.ok(frozen > 5); assert.equal(s.collisionRects.length, 5);
});
test('the chef stands at the table in a tall hat, never walks off, looks about, and hands over exactly one slice each time', () => {
  const c = buildPieChef({ ground: () => 1 }); assert.equal(c.root.position.x, CHEF_POSITION.x); assert.equal(c.root.position.z, CHEF_POSITION.z); c.root.updateMatrixWorld(true); const b = box(c.actor); assert.ok(b.max.y - b.min.y > 1.87 && b.max.y - b.min.y < 2.3, 'with hat ' + (b.max.y - b.min.y)); near(b.min.y, 1, .03); c.update(3); assert.ok(Math.abs(c.head.rotation.y) > .01);
  for (let k = 0; k < 3; k++) { let given = 0, shown = 0; c.update(10 + k * 9); assert.equal(c.serve({ x: 7.2, z: 16.4 }, () => given++), true); assert.equal(c.serve({ x: 7.2, z: 16.4 }, () => given++), false, 'one at a time'); for (let t = 0; t < 5; t += .05) { c.update(10 + k * 9 + t); if (c.actor.pie.visible) shown++; } assert.equal(given, 1); assert.ok(shown > 10); assert.equal(c.actor.pie.visible, false); assert.equal(c.serving, false); }
});
test('the owner’s wings are a matching pair, tied to the figure, unseen until flight, one draw a side', () => {
  const a = createCharacter(), w = buildOwnerWings(T, a.group); assert.equal(w.root.visible, false); assert.equal(w.root.parent, a.group); assert.equal(w.root.children.length, 2); const n = w.root.children.map(p => p.children[0].count); assert.equal(n[0], n[1]); assert.ok(n[0] >= 33); w.frame(1, true); assert.equal(w.root.visible, true); const z = w.root.children[0].rotation.z; near(z, -w.root.children[1].rotation.z, 1e-9); w.frame(2, true); assert.notEqual(w.root.children[0].rotation.z, z); w.frame(3, false); assert.equal(w.root.visible, false);
});
test('the angel sits on the stool, holds the rod in the palm, and the line runs from the rod tip to the visitor’s own hands through the whole rescue', () => {
  const g = createRescueAngel(T, new T.Scene(), createCharacter), who = createCharacter(); let grip = 0, tipOff = 0, hip = 0, hands = 0, frames = 0; const start = { x: 40, z: 90, y: -1.25 }, landing = { x: 0, z: 40, y: 1 };
  for (let t = 0; t < 40; t += .1) { const f = sampleRescue(start, landing, t, 8, true); if (!f || f.done) break; g.frame(f, t); g.group.parent.updateMatrixWorld(true); if (!g.group.visible) continue; frames++;
    const palm = g.actor.wrists[1].localToWorld(V(0, -.036, -.008)), a = g.rod.localToWorld(V(0, -1.16, 0)), b = g.rod.localToWorld(V(0, 1.16, 0)), ax = b.clone().sub(a), u = palm.clone().sub(a).dot(ax) / ax.lengthSq(); grip = Math.max(grip, palm.distanceTo(a.clone().addScaledVector(ax, u))); hip = Math.max(hip, Math.abs(g.actor.pelvis.localToWorld(V(0, -.11, 0)).y - g.seat.localToWorld(V(0, .034, 0)).y));
    if (g.line.visible) { const p = g.line.geometry.attributes.position; tipOff = Math.max(tipOff, b.distanceTo(V(p.getX(0), p.getY(0), p.getZ(0)))); if (g.handle.visible) { who.group.position.set(f.player.x, f.player.y, f.player.z); who.group.rotation.y = f.yaw; poseCharacter(who, { time: t }); poseRescuedVisitor(who, f); const end = V(p.getX(2), p.getY(2), p.getZ(2)); for (const w of who.wrists) hands = Math.max(hands, w.localToWorld(V(0, -.036, -.008)).distanceTo(end)); } } }
  assert.ok(frames > 60, frames + ' frames'); assert.ok(grip < 1e-4 && tipOff < 1e-4 && hip < .02, [grip, tipOff, hip].join(' ')); assert.ok(hands < .13, 'hands ' + hands); assert.equal(g.wings.length, 2);
});
