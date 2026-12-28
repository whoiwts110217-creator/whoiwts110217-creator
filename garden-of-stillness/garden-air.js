// The garden's own sound: a little wind, birds by day, and water near the shore. Every sound is made in the
// browser (no recordings), plays only on this device, and has its own volume beside the church music's.
// Somebody who has chosen silence for the church music starts in silence here too.
const KEY = 'garden-air-volume', clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
// How much of each voice belongs to a place. Pure, so the mix can be checked without a loudspeaker.
export function airMix(p, { inside = false, hidden = false, quiet = false, silenceQuiet = false, shore = 85 } = {}) {
  if (hidden || !p || p.level === 'lower' || p.level === 'stairs' || (quiet && silenceQuiet)) return { wind: 0, birds: 0, water: 0 };
  const r = Math.hypot(p.x, p.z), near = clamp((r - (shore - 34)) / 34), hush = quiet ? .35 : 1;
  if (inside) return { wind: .05 * hush, birds: .08 * hush, water: 0 };
  if (p.level === 'flight') return { wind: .9 * hush, birds: .12 * hush, water: .35 * near * hush };
  return { wind: (.3 + .25 * near) * hush, birds: (1 - .7 * near) * hush, water: near * near * hush };
}
export function createGardenAir({ storage = null, musicWanted = true, audioContext = () => globalThis.AudioContext || globalThis.webkitAudioContext, random = Math.random } = {}) {
  let ac = null, out, wind, water, birds, timer = null, volume = musicWanted ? .3 : 0, mix = { wind: 0, birds: 0, water: 0 };
  try { const v = storage?.getItem(KEY); if (v !== null && v !== undefined && v !== '' && Number.isFinite(+v)) volume = clamp(+v); } catch { }
  const ease = (param, v, s = .9) => param.setTargetAtTime(v, ac.currentTime, s);
  function layer(type, freq, q, seconds) {
    // brown noise joined end to end, so the loop has no seam
    const n = Math.floor(ac.sampleRate * seconds), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = (last + .02 * (random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
    const seam = d[n - 1] - d[0]; for (let i = 0; i < n; i++) d[i] -= seam * i / n;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), slow = ac.createOscillator(), depth = ac.createGain(); s.buffer = b; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    slow.frequency.value = type === 'lowpass' ? .07 : .13; depth.gain.value = freq * .32; slow.connect(depth); depth.connect(f.frequency); slow.start(); s.connect(f); f.connect(g); g.connect(out); s.start(); return g;
  }
  function chirp() {
    if (!ac || ac.state !== 'running' || volume === 0 || mix.birds < .02) return;
    const calls = 2 + Math.floor(random() * 4), pitch = 2300 + random() * 1900, side = random() * 1.6 - .8, far = .35 + random() * .65; let t = ac.currentTime + .05;
    const pan = ac.createStereoPanner?.() || ac.createGain(); if (pan.pan) pan.pan.value = side; pan.connect(birds);
    for (let i = 0; i < calls; i++) {
      const o = ac.createOscillator(), g = ac.createGain(), len = .07 + random() * .11, up = random() < .6; o.type = 'sine'; o.frequency.setValueAtTime(pitch * (up ? .86 : 1.12), t); o.frequency.exponentialRampToValueAtTime(pitch * (up ? 1.16 : .84), t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05 * far, t + len * .3); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); g.connect(pan); o.start(t); o.stop(t + len + .02); if (i === calls - 1) o.onended = () => pan.disconnect(); t += len + .04 + random() * .12;
    }
  }
  const later = () => { timer = setTimeout(() => { chirp(); later(); }, 1800 + random() * 6200); };
  function start() {
    if (volume === 0) return false;
    if (!ac) {
      const C = audioContext(); if (!C) return false;
      try { ac = new C(); } catch { ac = null; return false; }
      out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); wind = layer('lowpass', 360, .4, 7); water = layer('bandpass', 760, .5, 5); birds = ac.createGain(); birds.gain.value = 0; birds.connect(out); later();
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
    ease(out.gain, volume, .7); place(mix); return true;
  }
  function place(next) { mix = next; if (!ac) return; ease(wind.gain, mix.wind * .4); ease(water.gain, mix.water * .45); ease(birds.gain, mix.birds); }
  return {
    start, place, get volume() { return volume; }, get mix() { return mix; }, get running() { return !!ac && ac.state === 'running' && volume > 0; }, get waiting() { return volume > 0 && (!ac || ac.state !== 'running'); },
    setVolume(v) { volume = clamp(Number(v) || 0); try { storage?.setItem(KEY, String(volume)); } catch { } if (ac) ease(out.gain, volume, .12); },
    dispose() { clearTimeout(timer); ac?.close(); ac = null; }
  };
}
