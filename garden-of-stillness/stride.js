// How people walk: each step is measured by the ground really covered, so a planted foot stays where it was put.
// Slow steps roll from heel to toe; faster ones lengthen, lift and lean into a jog. Turning on the spot takes small steps.
const THIGH = .365, SHIN = .34, HIP = .805, ANKLE = .10, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// hip and knee for an ankle so far ahead and so far below the hip; knees only ever fold back
function reach(ahead, below) {
  const r = clamp(Math.hypot(ahead, below), .2, THIGH + SHIN - .003), knee = Math.acos(clamp((THIGH * THIGH + SHIN * SHIN - r * r) / (2 * THIGH * SHIN), -1, 1)) - Math.PI;
  return [Math.atan2(ahead, below) + Math.acos(clamp((THIGH * THIGH + r * r - SHIN * SHIN) / (2 * THIGH * r), -1, 1)), knee];
}
// Reads how far the figure has moved since it was last posed. Jumps from place to place are not steps.
export function measureSteps(actor, seconds, phase = 0) {
  const p = actor.group.position, yaw = actor.group.rotation.y, s = actor.steps ??= { x: p.x, z: p.z, yaw, v: 0, u: phase * .16, on: 0, turn: 0 }, dt = clamp(seconds, .001, .5);
  let dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), dy = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)); s.x = p.x; s.z = p.z; s.yaw = yaw;
  if (d > 9 * dt + .12) { d = 0; s.v = 0; dy = 0; }
  const back = d > 1e-5 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) < -.35 * d, k = 1 - Math.exp(-dt * 9); s.v += (d / dt - s.v) * k; s.turn += (Math.min(4, Math.abs(dy) / dt) - s.turn) * k;
  return { state: s, d, dt, back };
}
export function walk(actor, m, { moving, robe = false }) {
  const { state: s, d, dt, back } = m, going = moving && s.v > .10, turning = !going && s.turn > .7; s.on += ((going || turning ? 1 : 0) - s.on) * (1 - Math.exp(-dt * 11)); if (s.on < .004) { s.on = 0; return 0; }
  const v = Math.max(s.v, .2), run = robe ? 0 : ease(1.8, 3.3, v), small = turning ? .12 : clamp(v / 1.1, .35, 1), step = turning ? .26 : robe ? .62 : clamp(.36 + .25 * v, .34, 1.55);
  const F = (robe ? .15 : .25) * small, B = (robe ? .15 : mix(.29, .42, run)) * small, share = Math.min(.62, (F + B) / (2 * step)), heel = (robe ? .05 : mix(.07, .13, run)) * small, arc = turning ? .05 : (robe ? .06 : mix(.075, .25, run)) * Math.max(small, .5);
  s.u += (back ? -1 : 1) * (turning ? s.turn * dt * .16 : going ? d : 0) / (2 * step);
  const { pelvis, chest, arms, elbows, legs, knees, ankles } = actor, on = s.on, hip = HIP - mix(.022, .035, run) * small + (turning ? .02 : 0) + mix(.008, .045, run) * small * Math.cos(4 * Math.PI * (s.u - share / 2 - (run > .5 ? .25 : 0))); let right = 0; // over the standing foot at a walk, in the air at a run
  for (let i = 0; i < 2; i++) {
    const u = (((s.u + i * .5) % 1) + 1) % 1; let ahead, lift, toe;
    if (u < share) { const q = u / share, h = ease(.55, 1, q); ahead = F - (F + B) * q; lift = heel * h; toe = -h * mix(.5, .9, run) * small + (1 - ease(0, .18, q)) * .20 * (1 - run) * small; }
    else { const q = (u - share) / (1 - share), e = q * q * (3 - 2 * q); ahead = -B + (F + B) * e; lift = heel * (1 - q) * (1 - q) + arc * Math.sin(Math.PI * Math.pow(q, .85)); toe = mix(-mix(.5, .9, run) * small, .20 * (1 - run) * small, ease(0, .8, q)); }
    const [h, k] = reach(ahead, hip - ANKLE - lift), side = i ? 1 : -1, sway = clamp((ahead + (B - F) / 2) / ((F + B) / 2), -1, 1) * small; if (i) right = sway;
    legs[i].rotation.set(h * on, 0, 0); knees[i].rotation.set(k * on, 0, 0); ankles[i].rotation.set((toe - h - k) * on, 0, 0);
    // each arm swings against the leg on its own side, and folds as the pace grows
    arms[i].rotation.set(-sway * mix(.36, .60, run) * (robe ? .55 : 1) * on, 0, side * .07); elbows[i].rotation.set(mix(.12, mix(.20, 1.30, run) + Math.max(0, -sway) * .22, on), 0, 0);
  }
  pelvis.position.y = .84 + (hip - HIP) * on; chest.rotation.x -= mix(.015, .13, run) * on * (back ? -.4 : 1); chest.rotation.y = -right * mix(.05, .10, run) * on; return on;
}
