// The winch, as rules only. Seven men went into the pit. Those who were not named at the gate are still down there.
// One at a time they take the rope and call up. Say the right name and he holds on; then wind him up before the water comes.
export const TIME = 150, HOLD = 1, SWELL = 1.1, WARN = 0.9, HANDS = 10; // seconds until the water is at the winch, and how a wave goes
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// `hands` is everyone on the handle with you, `drag` is how many borrowed faces are still in the hotel, and `sure` are the
// men whose letters you sent up: you know their voices without being told.
export const newRope = (rnd, { below, hands, drag, sure = [] }) => {
  const line = [...below]; for (let i = line.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [line[i], line[j]] = [line[j], line[i]]; }
  const s = { rnd, line, sure, hands, drag, up: [], mode: 'call', height: 0, strain: 0, water: 0, slips: 0, misses: 0, stun: 0, wave: 5, t: 0, waves: 0, over: null };
  greet(s); return s;
};
const greet = (s) => { Object.assign(s, { mode: 'call', height: 0, strain: 0, stun: 0 }); if (!s.line.length) s.over = 'all'; else if (s.sure.includes(s.line[0])) s.mode = 'haul'; };
export const caller = (s) => s.line[0];
export const wary = (s) => s.wave < WARN && s.wave > 0, swell = (s) => s.wave <= 0; // a wave is coming, or is here

export const call = (s, id) => {
  if (s.over || s.mode !== 'call') return null;
  if (id === s.line[0]) { s.mode = 'haul'; return 'right'; }
  s.misses++; s.water += 0.05; if (s.water >= 1) s.over = 'water'; return 'wrong';
};

export const step = (s, dt, pull) => {
  if (s.over) return; s.t += dt; s.water += dt / TIME * (s.mode === 'call' ? 0.35 : 1); s.stun = Math.max(0, s.stun - dt);
  if (s.mode === 'haul') {
    s.wave -= dt; if (s.wave < -SWELL) { s.wave = 3.4 + s.rnd() * 3 - Math.min(1.6, s.drag * 0.5); s.waves++; }
    const hands = Math.min(HANDS, s.hands), on = pull && !s.stun;
    if (on) { s.height += dt * (0.03 + hands * 0.0095); s.strain += dt * (swell(s) ? 1.9 : 0.34 - hands * 0.008 + s.drag * 0.04); }
    else { s.height = Math.max(0, s.height - dt * 0.008); s.strain -= dt * 0.75; }
    s.strain = clamp(s.strain, 0, HOLD);
    if (s.strain >= HOLD) { s.height = Math.max(0, s.height - 0.3); s.strain = 0.35; s.stun = 1; s.slips++; }
    if (s.height >= 1) { s.up.push(s.line.shift()); s.hands++; greet(s); }
  }
  if (!s.over && s.water >= 1) s.over = 'water';
};
