// Every sound is made here: rain, the motor, the bell and the things that knock.
let a, out, muted = false, hum;
const noise = (secs) => { const b = a.createBuffer(1, a.sampleRate * secs, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
const through = (type, f, q = 0.7) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
const hiss = (type, f, level, q) => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = noise(3); s.loop = true; g.gain.value = level; s.connect(through(type, f, q)).connect(g).connect(out); s.start(); return g; };
const tone = (f, { type = 'sine', at = 0, long = 0.5, level = 0.2, to = f, soft = 0.006 } = {}) => {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(out); o.start(t); o.stop(t + long + 0.05);
};
const start = () => {
  if (a) return;
  a = new AudioContext(); out = a.createGain(); out.gain.value = muted ? 0 : 0.8; out.connect(a.destination);
  hiss('lowpass', 900, 0.05); hiss('bandpass', 3800, 0.018, 0.6);
  hum = a.createGain(); hum.gain.value = 0; for (const f of [48, 96.6, 145]) { const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(hum); o.start(); } hum.connect(through('lowpass', 260)).connect(out);
  const low = a.createGain(); low.gain.value = 0.035; for (const f of [55, 58.4]) { const o = a.createOscillator(); o.frequency.value = f; o.connect(low); o.start(); } low.connect(out);
};
const SOUNDS = {
  knock: () => { for (const at of [0, 0.24, 0.62]) tone(130, { at, to: 58, long: 0.16, level: 0.6 }); },
  bell: () => { for (const [f, level] of [[1245, 0.16], [2510, 0.06], [3740, 0.03]]) tone(f, { long: 1.5, level }); },
  tick: () => tone(420, { type: 'triangle', long: 0.05, level: 0.09 }),
  fine: () => tone(294, { long: 0.5, level: 0.1, type: 'triangle' }),
  wrong: () => { tone(92, { long: 2.4, level: 0.3, to: 87, soft: 0.3, type: 'sawtooth' }); tone(98, { long: 2.4, level: 0.2, to: 104, soft: 0.3, type: 'sawtooth' }); tone(1180, { long: 2, level: 0.035, to: 1105, soft: 0.5 }); },
  ride: () => { hum.gain.cancelScheduledValues(0); hum.gain.setTargetAtTime(0.34, a.currentTime, 0.12); hum.gain.setTargetAtTime(0, a.currentTime + 1.7, 0.2); tone(210, { at: 1.9, to: 70, long: 0.25, level: 0.3 }); },
};
export const play = (name) => { start(); if (a.state === 'suspended') a.resume(); SOUNDS[name](); };
export const mute = (on) => { muted = on; if (out) out.gain.setTargetAtTime(on ? 0 : 0.8, a.currentTime, 0.05); };
