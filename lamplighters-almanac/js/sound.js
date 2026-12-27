// Every sound is made in the browser: no recordings.
let ac, out, wet, pad = null, on = true;
export const sound = {
  get on() { return on; },
  set(v) { on = v; if (out) out.gain.linearRampToValueAtTime(v ? .8 : 0, ac.currentTime + .15); },
  wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = on ? .8 : 0;
    const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination);
    const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    wet = ac.createConvolver(); wet.buffer = ir; const g = ac.createGain(); g.gain.value = .5; wet.connect(g); g.connect(out);
  },
  noise(dur, f0, f1, vol, q = .8, type = 'bandpass') {
    if (!ac) return; const t = ac.currentTime, n = Math.ceil(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start();
  },
  page() { this.noise(.42, 900, 4200, .16, .6); setTimeout(() => this.noise(.16, 2400, 700, .12, .9), 380); },
  thud() { this.tone(62, .5, .5, 'sine', 0); this.noise(.18, 300, 90, .5, .5, 'lowpass'); },
  click() { this.noise(.05, 3200, 1800, .3, 2); this.tone(1900, .12, .05); },
  scratch() { this.noise(.05 + Math.random() * .05, 3000 + Math.random() * 2500, 2200, .035, 1.4); },
  tone(f, dur = 1.4, vol = .16, type = 'sine', send = .6, delay = 0) {
    if (!ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(out); if (send) { const s = ac.createGain(); s.gain.value = send; g.connect(s); s.connect(wet); } o.start(t); o.stop(t + dur + .05);
  },
  bell(f, vol = .14, delay = 0) { this.tone(f, 2.4, vol, 'sine', .8, delay); this.tone(f * 2.76, 1.1, vol * .35, 'sine', .8, delay); this.tone(f * 5.4, .5, vol * .16, 'sine', .8, delay); },
  sing(f, vol = .12, dur = 2.2) {
    if (!ac) return; const t = ac.currentTime, g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5.2; vg.gain.value = f * .008; v.connect(vg); v.start(t); v.stop(t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .18); g.gain.linearRampToValueAtTime(vol * .7, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur);
    [[700, 1], [1150, .5], [2600, .16]].forEach(([ff, a]) => { const b = ac.createBiquadFilter(), k = ac.createGain(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = 6; k.gain.value = a * 3; [0, 3].forEach(d => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d * 3 - 4; vg.connect(o.frequency); o.connect(b); o.start(t); o.stop(t + dur); }); b.connect(k); k.connect(g); });
    g.connect(out); g.connect(wet);
  },
  rise(root = 392) { [1, 1.25, 1.5, 2, 2.5, 3].forEach((m, i) => this.bell(root * m, .09, i * .085)); },
  pad(chord) {
    if (!ac) return; const t = ac.currentTime; if (pad) { const p = pad; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.linearRampToValueAtTime(0, t + 1.6); p.o.forEach(o => o.stop(t + 1.7)); pad = null; }
    if (!chord) return; const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + 3); f.connect(g); g.connect(out); g.connect(wet);
    const o = chord.flatMap(n => [-5, 5].map(d => { const x = ac.createOscillator(); x.type = 'triangle'; x.frequency.value = n; x.detune.value = d; x.connect(f); x.start(t); return x; })); pad = { g, o };
  }
};
