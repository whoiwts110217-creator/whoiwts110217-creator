// Where the garden grows. No beds and no borders: long uneven sweeps of planting, tall at the heart,
// low at the hem, thinning into the grass and always clear of paths, benches, doors and the guide's own walk.
// Everything is seeded on its own, so the woods, rocks and clouds stay exactly where they were.
import { NAV_NODES } from '../guide.js';
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const PINK = '#ff5c94', GOLD = '#ffcf3a', CREAM = '#fff4e2', VIOLET = '#8d62ff', CORAL = '#ff6a3a', BLUE = '#6fa8ff', ROSE = '#d8123a', LILAC = '#c79bff';
export const KINDS = ['daisy', 'tulip', 'rose', 'lily', 'lavender', 'poppy', 'foxglove', 'allium', 'plume', 'hosta', 'thyme'];
const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));
// centre lines [x, z, half-width], a mood, and what mostly grows there
export const DRIFTS = [
  { id: 'west-welcome', line: [[-3.6, 37, .8], [-5.0, 33.5, 1.5], [-6.0, 30, 2.3], [-8.2, 27.6, 1.6], [-10.6, 23.4, 1.9], [-12.9, 19.8, 1.9], [-14.4, 16.6, 2.4], [-13.1, 13.4, 1.6]], c: [PINK, CREAM, ROSE, LILAC], heart: ['foxglove', 'rose', 'lily'], mid: ['rose', 'lavender', 'daisy'], hem: ['daisy', 'thyme', 'hosta'], n: 330 },
  { id: 'east-welcome', line: [[4.3, 35.2, .9], [6.0, 31.4, 1.7], [8.7, 29.0, 1.3], [11.9, 25.3, 1.8], [14.9, 21.3, 2.7], [17.3, 17.2, 2.6], [17.6, 14.0, 1.4]], c: [GOLD, BLUE, CREAM, CORAL], heart: ['plume', 'lily', 'foxglove'], mid: ['poppy', 'daisy', 'lavender'], hem: ['daisy', 'thyme', 'hosta'], n: 330 },
  { id: 'western-church', line: [[-9.4, 13.6, 1.0], [-11.4, 11.6, 2.2], [-14.6, 8.2, 3.1], [-17.4, 5.0, 2.4], [-19.6, 2.9, 1.0]], c: [ROSE, PINK, VIOLET, CREAM], heart: ['rose', 'foxglove', 'allium'], mid: ['rose', 'lavender', 'tulip'], hem: ['thyme', 'daisy', 'hosta'], n: 260 },
  { id: 'eastern-church', line: [[20.6, 2.6, 1.0], [19.3, 6.6, 2.5], [16.0, 10.6, 2.3], [11.8, 10.4, 1.9], [9.6, 7.0, 1.2]], c: [GOLD, CREAM, CORAL, BLUE], heart: ['lily', 'plume', 'foxglove'], mid: ['daisy', 'poppy', 'tulip'], hem: ['daisy', 'thyme', 'hosta'], n: 230 },
  { id: 'west-wall', line: [[-9.0, 9.6, .75], [-9.1, 5.6, 1.0], [-9.7, 2.6, .8]], c: [CREAM, PINK, LILAC], heart: ['lily', 'foxglove'], mid: ['hosta', 'lavender'], hem: ['hosta', 'thyme'], n: 60 },
  { id: 'west-quiet', line: [[-20.8, -2.8, 1.2], [-19.9, -7.2, 2.5], [-16.0, -9.9, 2.5], [-11.8, -9.0, 1.7], [-10.6, -13.2, 1.8], [-11.6, -17.2, 1.7], [-14.2, -18.4, 1.2]], c: [VIOLET, BLUE, LILAC, CREAM], heart: ['foxglove', 'allium', 'lavender'], mid: ['lavender', 'allium', 'daisy'], hem: ['hosta', 'thyme', 'daisy'], n: 320 },
  { id: 'east-quiet', line: [[9.8, -4.2, 1.0], [11.2, -8.3, 2.0], [14.9, -7.2, 2.6], [19.8, -7.4, 2.1], [20.8, -11.6, 1.3]], c: [CORAL, GOLD, CREAM, VIOLET], heart: ['plume', 'foxglove', 'lily'], mid: ['poppy', 'tulip', 'allium'], hem: ['daisy', 'thyme', 'hosta'], n: 250 },
  { id: 'east-rear', line: [[6.4, -17.4, 1.2], [9.6, -19.4, 1.9], [13.2, -18.2, 1.5], [18.0, -16.6, 1.2]], c: [CREAM, PINK, LILAC], heart: ['lily', 'rose'], mid: ['daisy', 'rose'], hem: ['thyme', 'daisy'], n: 130 },
  { id: 'stage-frame', line: [[-9.3, -18.6, 1.2], [-11.6, -20.6, 1.5], [-8.9, -22.6, .7]], c: [GOLD, CORAL, CREAM], heart: ['plume', 'lily'], mid: ['poppy', 'daisy'], hem: ['daisy', 'thyme'], n: 80 },
  { id: 'west-meadow', line: [[-11.0, 41.4, 1.2], [-8.8, 36.4, 2.7], [-9.6, 31.8, 1.9], [-14.2, 29.8, 1.6], [-19.4, 27.6, 1.8], [-23.8, 21.8, 1.3]], c: [CREAM, PINK, VIOLET], heart: ['foxglove', 'daisy'], mid: ['daisy', 'poppy', 'lavender'], hem: ['daisy', 'thyme'], n: 210, loose: 1 },
  { id: 'east-meadow', line: [[5.0, 44.0, 1.0], [7.8, 38.0, 2.6], [11.4, 33.2, 2.1], [17.2, 28.8, 2.0], [23.0, 22.4, 1.5], [28.2, 15.4, 1.6]], c: [GOLD, CREAM, BLUE], heart: ['plume', 'daisy'], mid: ['daisy', 'poppy', 'lavender'], hem: ['daisy', 'thyme'], n: 220, loose: 1 },
  { id: 'north-wood', line: [[-20.6, -19.6, 1.7], [-14.0, -26.4, 2.1], [-6.6, -31.6, 1.8], [-3.9, -36.8, 1.0]], c: [LILAC, BLUE, CREAM], heart: ['foxglove', 'hosta'], mid: ['lavender', 'daisy'], hem: ['hosta', 'thyme'], n: 130, loose: 1 },
  { id: 'north-light', line: [[21.0, -19.0, 1.5], [15.4, -25.6, 2.0], [8.4, -30.6, 1.8], [4.2, -35.8, .9]], c: [PINK, GOLD, CREAM], heart: ['foxglove', 'plume'], mid: ['poppy', 'daisy'], hem: ['daisy', 'thyme'], n: 130, loose: 1 }
];
const wave = (x, z) => .13 * Math.sin(x * .81 + z * .49) + .10 * Math.sin(z * 1.37 - x * .62) + .06 * Math.sin(x * 2.3 + z * 1.9);
export function reach(d, x, z) {
  let best = 9; const L = d.line; for (let i = 1; i < L.length; i++) { const [ax, az, ar] = L[i - 1], [bx, bz, br] = L[i], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t) / (ar + (br - ar) * t)); }
  return best + wave(x, z);
}
export const box = d => d.line.reduce((b, [x, z, r]) => [Math.min(b[0], x - r * 1.5), Math.max(b[1], x + r * 1.5), Math.min(b[2], z - r * 1.5), Math.max(b[3], z + r * 1.5)], [99, -99, 99, -99]);
const seed = id => { let s = 2166136261; for (const c of id) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
// radius on the ground, spacing, size range
const FOOT = { daisy: [.24, .34], tulip: [.22, .34], rose: [.40, .62], lily: [.26, .42], lavender: [.34, .50], poppy: [.26, .40], foxglove: [.26, .46], allium: [.24, .42], plume: [.44, .80], hosta: [.36, .56], thyme: [.36, .46] };
const HUES = { tulip: null, lavender: [VIOLET, LILAC, VIOLET], allium: [LILAC, VIOLET], plume: [CREAM, '#ffd9a8'], hosta: [CREAM, LILAC], thyme: [LILAC, PINK, CREAM], foxglove: [PINK, LILAC, CREAM, ROSE] };
// the companion's shortcuts across the grass, kept open as trodden ways
const WAYS = [[8, 16, 0, 19], [-8, 16, 0, 19], [8, 16, 9.57, 23.1], [-8, 16, -9.57, 23.1], [18, -15.5, 17.68, -17.68], [-18, -15.5, -17.68, -17.68]];
const offWay = (x, z, r) => WAYS.every(([ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t) > r + .5; });
/** Is a plant of ground radius r clear of everything people use? */
export function clear(x, z, r, { pathClearance, keepouts, extra = 0 }) {
  if (pathClearance.intersects(x, z, r + .16, r + .16)) return false;
  const inner = Math.hypot(Math.max(0, Math.abs(x) - r), Math.max(0, Math.abs(z) - r)), outer = Math.hypot(Math.abs(x) + r, Math.abs(z) + r);
  if (!(outer < 23.1 || inner > 26.9)) return false;
  if (keepouts.some(q => x + r > q.x - q.rx && x - r < q.x + q.rx && z + r > q.z - q.rz && z - r < q.z + q.rz)) return false;
  if (!offWay(x, z, r + extra * .4)) return false;
  return !NAV_NODES.some(n => n.level === 'upper' && Math.hypot(x - n.x, z - n.z) < r + 1.1 + extra);
}
export function layPlanting({ pathClearance, bedKeepouts }) {
  const keepouts = [...bedKeepouts, { x: 8.5, z: 16.2, rx: 3.5, rz: 2.9 }, { x: -5.75, z: -18.6, rx: 3.2, rz: 1.5 }, { x: 0, z: 16, rx: 3.6, rz: 2.2 }], o = { pathClearance, keepouts };
  const plants = [], shrubs = [], ferns = [], stones = [], trees = [], cells = new Map(), key = (x, z) => Math.floor(x) + ',' + Math.floor(z);
  const near = (x, z, need) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of cells.get(Math.floor(x) + i + ',' + (Math.floor(z) + j)) || []) { if (Math.hypot(p.x - x, p.z - z) < (p.gap + need) / 2) return true; } return false; };
  const keep = p => { const k = key(p.x, p.z); (cells.get(k) || cells.set(k, []).get(k)).push(p); return p; };
  for (const d of DRIFTS) {
    const r = seed('garden-of-stillness:' + d.id), [x1, x2, z1, z2] = box(d), pick = a => a[r() * a.length | 0], spot = (lo, hi, rad) => { for (let i = 0; i < 90; i++) { const x = x1 + r() * (x2 - x1), z = z1 + r() * (z2 - z1), f = reach(d, x, z); if (f >= lo && f <= hi && clear(x, z, rad, o)) return { x, z, f }; } return null; };
    // bones first: a few shrubs along the heart, never evenly
    for (let i = 0, n = Math.round(d.n / (d.loose ? 48 : 34)); i < n; i++) { const s = .50 + r() * .52, p = spot(0, .62, s * .9); if (!p || near(p.x, p.z, s * 2)) continue; keep({ ...p, gap: s * 1.7 }); shrubs.push({ x: p.x, z: p.z, s, fl: r() < .5, trim: false, c: pick(d.c) }); }
    // then the flowers: colour runs in long bands, and each band prefers one plant
    let made = 0; for (let i = 0; i < d.n * 9 && made < d.n; i++) {
      const x = x1 + r() * (x2 - x1), z = z1 + r() * (z2 - z1), f = reach(d, x, z), edge = d.loose ? 1.25 : 1.12; if (f > edge) continue; if (r() > clamp(1.42 - f * (d.loose ? 1.02 : .95), .06, 1)) continue;
      const b1 = Math.sin(x * .39 + z * .27 + d.n) * .5 + .5, b2 = Math.sin(x * .31 - z * .47 + d.n * 2) * .5 + .5, set = f < .38 ? d.heart : f < .78 ? d.mid : d.hem, name = r() < .74 ? set[Math.min(set.length - 1, b2 * set.length | 0)] : pick(set), [rad, gap] = FOOT[name], s = .82 + r() * .42;
      if (!clear(x, z, rad * s, o) || near(x, z, gap * s * (d.loose ? 1.35 : 1))) continue;
      const own = HUES[name], c = own ? (r() < .7 ? own[b1 * own.length | 0] : pick(own)) : r() < .78 ? d.c[Math.min(d.c.length - 1, b1 * d.c.length | 0)] : pick(d.c); keep({ x, z, gap: gap * s }); plants.push({ id: d.id + ':' + made++, k: K[name], x, z, s: s * (f > .95 ? .82 : 1), c, ry: r() * TAU, f });
    }
    for (let i = 0; i < d.n / 7; i++) { const p = spot(.30, 1.16, .22); if (p) ferns.push({ x: p.x, z: p.z, sz: .15 + r() * .12, bed: 1 }); }
    // stones that look as if they were here first
    for (let i = 0; i < d.n / 60; i++) { const s = .16 + r() * .30, p = spot(.70, 1.10, s); if (p) stones.push({ x: p.x, z: p.z, sx: s * (1 + r() * .5), sy: s * (.55 + r() * .3), sz: s, yaw: r() * TAU }); }
  }
  // blossom trees to look through, small enough to leave the church the tallest thing in sight
  for (const [x, z, h, c] of [[-14.9, 17.6, 4.6, PINK], [18.0, 15.6, 4.2, CREAM], [-18.8, 6.2, 4.0, CREAM], [19.3, -8.8, 4.4, PINK], [-15.3, -10.4, 4.8, LILAC], [10.6, -20.4, 3.9, PINK]]) for (let i = 0; i < 24; i++) { const a = i * 2.4, q = i * .09, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (!clear(X, Z, .34, { ...o, extra: .7 })) continue; trees.push({ x: X, z: Z, h, type: 1, blossom: c }); break; }
  return { plants, shrubs, ferns, stones, trees };
}
