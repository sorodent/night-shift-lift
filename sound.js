// All sound but speech is made here, live. Speech is recorded, see voices.js.
import { key } from './voices.js';

export const volume = { voice: 0.9, sound: 0.7, music: 0.6 };
const GAIN = { voice: 1.4, sound: 1, music: 1 };
const noiseIn = (a, secs) => { const b = a.createBuffer(1, a.sampleRate * secs, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
const filter = (a, type, f, q = 0.7) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };

// How each place sounds: how loud the rain, sea, wind, drips, thunder and creaks are, and how often a string is plucked.
export const PLACES = {
  menu: { rain: 0.25, sea: 0.8, wind: 0.5, drip: 0, thunder: 0.8, creak: 0, birds: 0, music: 1 },
  lobby: { rain: 0.6, sea: 0.25, wind: 0.15, drip: 0.8, thunder: 0.5, creak: 0.5, birds: 0, music: 0.35 },
  house: { rain: 0.35, sea: 0.4, wind: 0.5, drip: 0.1, thunder: 0.15, creak: 0.2, birds: 0.8, music: 0.7 },
  floor: { rain: 0.18, sea: 0.05, wind: 0.2, drip: 0.6, thunder: 0.25, creak: 0.9, birds: 0, music: 0.2 },
  road: { rain: 0.85, sea: 0.9, wind: 0.6, drip: 0, thunder: 0.9, creak: 0.7, birds: 0, music: 0.22 },
  seven: { rain: 0, sea: 0.12, wind: 0.05, drip: 1, thunder: 0, creak: 0.35, birds: 0, music: 0.5 },
};
// Notes of Megh Malhar, the raga for the rains, in semitones above Sa.
const MEGH = [0, 2, 5, 7, 10, 12, 14, 17];

export const makeScape = (a, out, tunes) => {
  const beds = {}, seeds = noiseIn(a, 4);
  const bed = (name, chain, sway, depth) => {
    const s = a.createBufferSource(), g = a.createGain(), v = a.createGain(), lfo = a.createOscillator(), d = a.createGain(); s.buffer = seeds; s.loop = true; g.gain.value = 0;
    let n = s; for (const f of chain) { n.connect(f); n = f; } v.gain.value = 1 - depth; lfo.frequency.value = sway; d.gain.value = depth; lfo.connect(d).connect(v.gain); n.connect(v).connect(g).connect(out); s.start(0, Math.random() * 3); lfo.start(); beds[name] = g;
  };
  bed('rain', [filter(a, 'highpass', 1500), filter(a, 'lowpass', 8500)], 0.13, 0.2);
  bed('sea', [filter(a, 'bandpass', 420, 0.5)], 0.085, 0.45);
  bed('wind', [filter(a, 'bandpass', 760, 5)], 0.06, 0.48);
  // a small stone room for drips and strings to ring in
  const room = a.createConvolver(), tail = a.createBuffer(2, a.sampleRate * 2.4, a.sampleRate); for (const ch of [0, 1]) { const d = tail.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; } room.buffer = tail;
  const wet = a.createGain(), wetTune = a.createGain(); wet.gain.value = 0.35; room.connect(wet).connect(out);
  const roomTune = a.createConvolver(); roomTune.buffer = tail; wetTune.gain.value = 0.3; roomTune.connect(wetTune).connect(tunes);
  const strings = {}; // a plucked string, worked out once for each note
  const string = (f) => (strings[f] ??= (() => { const rate = a.sampleRate, n = Math.round(rate / f), b = a.createBuffer(1, rate * 3.2, rate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = i < n ? Math.random() * 2 - 1 : 0.4985 * (d[i - n] + d[i - n + 1 < i ? i - n + 1 : i - n]); return b; })());
  const pluck = (t, f, level) => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = string(f); g.gain.setValueAtTime(level, t); g.gain.linearRampToValueAtTime(0, t + 3.1); s.connect(g); g.connect(tunes); g.connect(roomTune); s.start(t); };
  const ping = (t, f, to, long, level, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + Math.min(0.02, long / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g); g.connect(out); g.connect(room); o.start(t); o.stop(t + long + 0.05); };
  const burst = (t, f, long, level) => { const s = a.createBufferSource(), g = a.createGain(), l = filter(a, 'lowpass', f); s.buffer = seeds; s.loop = true; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(90, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + long); s.connect(l).connect(g).connect(out); s.start(t); s.stop(t + long); };
  let p = PLACES.menu, note = 3, nextNote = 0;
  return {
    go: (name, soon = 1.2) => { p = PLACES[name]; const t = a.currentTime; beds.rain.gain.setTargetAtTime(p.rain * 0.075, t, soon); beds.sea.gain.setTargetAtTime(p.sea * 0.3, t, soon); beds.wind.gain.setTargetAtTime(p.wind * 0.16, t, soon); },
    // Called once a second: decides what happens in the second after `t`.
    second: (t) => {
      const chance = (x) => Math.random() < x, at = () => t + Math.random();
      if (chance(p.drip * 0.55)) { const f = 900 + Math.random() * 1300; ping(at(), f, f * 1.5, 0.09, 0.07); }
      if (chance(p.thunder * 0.045)) burst(at(), 900, 4.5, 0.5);
      if (chance(p.creak * 0.09)) { const f = 170 + Math.random() * 90; ping(at(), f, f * 1.28, 0.7, 0.03, 'sawtooth'); }
      if (chance(p.birds * 0.1)) { const x = at(); for (let i = 0; i < 2 + Math.random() * 2; i++) ping(x + i * 0.3, 1050, 760, 0.17, 0.018, 'sawtooth'); }
      if (p.music && t >= nextNote) { // short phrases that wander up and down the scale, then a rest
        const n = 2 + Math.floor(Math.random() * 4); let x = t + Math.random() * 0.4;
        for (let i = 0; i < n; i++) { note = Math.max(0, Math.min(MEGH.length - 1, note + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); pluck(x, 220 * 2 ** (MEGH[note] / 12), 0.24); x += [0.42, 0.42, 0.84, 1.26][Math.floor(Math.random() * 4)]; }
        if (chance(0.5)) pluck(t, 110, 0.14); nextNote = x + (1.4 + Math.random() * 3) / p.music;
      }
    },
  };
};

let a, out, talk, tunes, bed, hum, scape, index, clips, turn = 0, now = null, where = 'menu';
const start = () => {
  if (a) return;
  a = new AudioContext(); const channel = (k) => { const g = a.createGain(); g.gain.value = volume[k] * GAIN[k]; g.connect(a.destination); return g; };
  out = channel('sound'); talk = channel('voice'); tunes = channel('music'); bed = a.createGain(); bed.connect(out);
  hum = a.createGain(); hum.gain.value = 0; for (const f of [96, 193, 290]) { const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(hum); o.start(); } hum.connect(filter(a, 'lowpass', 700)).connect(out);
  scape = makeScape(a, bed, tunes); scape.go(where, 0.6); setInterval(() => { if (a.state === 'running' && !document.hidden) scape.second(a.currentTime + 0.1); }, 1000);
};
const tone = (f, { type = 'sine', at = 0, long = 0.5, level = 0.2, to = f, soft = 0.006 } = {}) => {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(out); o.start(t); o.stop(t + long + 0.05);
};
const SOUNDS = {
  knock: () => { for (const at of [0, 0.24, 0.62]) tone(190, { at, to: 85, long: 0.13, level: 0.55 }); },
  bell: () => { for (const [f, level] of [[1245, 0.16], [2510, 0.06], [3740, 0.03]]) tone(f, { long: 1.5, level }); },
  tick: () => tone(620, { type: 'triangle', long: 0.04, level: 0.08 }),
  paper: () => { for (const at of [0, 0.09, 0.2]) { const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + at; s.buffer = noiseIn(a, 0.12); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); s.connect(filter(a, 'highpass', 2600)).connect(g).connect(out); s.start(t); } },
  clack: () => { tone(980, { to: 420, long: 0.05, level: 0.16, type: 'triangle' }); tone(210, { to: 140, long: 0.05, level: 0.14 }); },
  thud: () => { tone(120, { to: 52, long: 0.28, level: 0.6 }); tone(330, { to: 130, long: 0.12, level: 0.16, type: 'triangle' }); },
  purr: () => tone(1320, { to: 1760, long: 0.16, level: 0.05 }),
  fine: () => tone(440, { long: 0.45, level: 0.09, type: 'triangle' }),
  wrong: () => { for (const [f, to] of [[311, 294], [330, 349], [466, 440]]) tone(f, { long: 2.2, level: 0.07, to, soft: 0.25, type: 'sawtooth' }); tone(1180, { long: 2, level: 0.04, to: 1105, soft: 0.5 }); },
  crack: () => { for (const [f, to, at] of [[1480, 700, 0], [1560, 520, 0.05], [2210, 1900, 0.02]]) tone(f, { at, long: 0.9, level: 0.07, to, type: 'sawtooth', soft: 0.02 }); tone(70, { long: 1.2, level: 0.5, to: 40 }); },
  splash: () => { for (const [at, f, level] of [[0, 1400, 0.2], [0.35, 800, 0.14], [0.8, 500, 0.1]]) { const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + at; s.buffer = noiseIn(a, 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55); s.connect(filter(a, 'bandpass', f, 0.8)).connect(g).connect(out); s.start(t); } },
  slam: () => { tone(95, { to: 38, long: 0.6, level: 0.9 }); tone(1900, { to: 900, long: 0.25, level: 0.12, type: 'square' }); tone(140, { at: 0.18, to: 60, long: 0.3, level: 0.4 }); },
  ride: () => { hum.gain.cancelScheduledValues(0); hum.gain.setTargetAtTime(0.16, a.currentTime, 0.12); hum.gain.setTargetAtTime(0, a.currentTime + 1.7, 0.2); tone(300, { at: 1.9, to: 120, long: 0.2, level: 0.25 }); },
};
const wake = () => { start(); if (a.state === 'suspended') a.resume(); };
export const play = (name) => { wake(); SOUNDS[name](); };
export const ambience = (name) => { if (name === where) return; where = name; scape?.go(name); };
export const setVolume = (k, v) => { volume[k] = v; if (a) ({ voice: talk, sound: out, music: tunes })[k].gain.setTargetAtTime(v * GAIN[k], a.currentTime, 0.05); };

// Radio static, from 0 (none) to 1.
let fuzz;
export const hiss = (level) => {
  if (!a) return; if (!fuzz) { if (!level) return; const s = a.createBufferSource(); fuzz = a.createGain(); fuzz.gain.value = 0; s.buffer = noiseIn(a, 3); s.loop = true; s.connect(filter(a, 'bandpass', 2300, 0.6)).connect(fuzz).connect(out); s.start(); }
  fuzz.gain.setTargetAtTime(level * 0.16, a.currentTime, 0.05);
};

// A heartbeat, from 0 (none) to 1 (fast and loud).
let beat = 0, beating = false;
const thump = () => { if (!beat || !a) { beating = false; return; } if (a.state === 'running') for (const [at, k] of [[0, 1], [0.2, 0.7]]) tone(62, { at, to: 40, long: 0.16, level: (0.12 + beat * 0.5) * k }); setTimeout(thump, 1150 - beat * 620); };
export const heartbeat = (level) => { beat = level; if (beat && !beating) { beating = true; thump(); } };

let coming;
export const loadVoices = () => (coming ??= Promise.all(['index.json', 'clips.bin'].map((f) => fetch(`voice/${f}`).then((r) => { if (!r.ok) throw Error(`voice/${f}: ${r.status}`); return f.endsWith('json') ? r.json() : r.arrayBuffer(); }))).then((x) => { [index, clips] = x; }).catch((e) => { console.warn('No voices, the game carries on with text.', e); }));
export const hush = () => { turn++; try { now?.stop(); } catch { /* already over */ } now = null; bed?.gain.setTargetAtTime(1, a.currentTime, 0.4); };
// Says lines one after another. Anything new cuts off whoever is talking.
export const speak = async (...lines) => {
  hush(); const mine = turn; if (!lines.length || !volume.voice) return;
  wake(); await loadVoices(); if (!index || mine !== turn) return;
  bed.gain.setTargetAtTime(0.45, a.currentTime, 0.2);
  for (const [who, line] of lines) {
    const at = index[key(who, line)]; if (!at) { console.error('No recording of', who, line); continue; }
    const buffer = await a.decodeAudioData(clips.slice(at[0], at[0] + at[1])); if (mine !== turn) return;
    await new Promise((done) => { now = a.createBufferSource(); now.buffer = buffer; now.connect(talk); now.onended = done; now.start(a.currentTime + 0.06); }); if (mine !== turn) return;
  }
  bed.gain.setTargetAtTime(1, a.currentTime, 0.5);
};
