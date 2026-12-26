// Rowing out along the drowned road, as rules only. The road runs right from the hotel. `y` is 0 beside the houses and
// 1 at the near side. With the lamp lit you can see and search, and so can what lives under the road.
export const ROAD = 6500, HOME = 330, SPEED = 340, DEEP = 230, SEARCH = 2, OIL = 60, BITES = 3;
export const TIDE = [100, 88]; // seconds until the tide takes you, on each day
export const STOPS = ['grocer', 'chemist', 'post', 'cinema', 'train'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * DEEP);

export const newTrip = (rnd, day = 1) => {
  const order = [...STOPS]; for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const wrecks = Array.from({ length: 17 }, (_, i) => ({ x: 900 + i * 325 + rnd() * 150, y: 0.12 + rnd() * 0.88, kind: Math.floor(rnd() * 4) }));
  const stops = order.map((id, i) => ({ id, x: 1250 + i * 1130, done: 0 }));
  return { rnd, day, x: HOME + 90, y: 0.6, vx: 0, vy: 0, face: 1, lamp: true, oil: OIL, dead: 0, time: TIDE[day - 1], stops, wrecks: wrecks.filter((w) => w.y > 0.45 || stops.every((s) => Math.abs(s.x - w.x) > 190)), bag: [], lost: [], bites: 0, bump: 0, knocks: 0, out: false, thing: { x: 2300 + rnd() * 900, y: 0.7, to: null, rest: 6, sees: false }, over: null };
};
export const stopNear = (s) => s.stops.find((p) => p.done < 1 && Math.abs(p.x - s.x) < 130 && s.y < 0.5);
export const canLight = (s) => s.oil > 0 && !s.dead;
export const toggle = (s) => { if (s.lamp) s.lamp = false; else if (canLight(s)) s.lamp = true; return s.lamp; };
export const near = (s) => far(s, s.thing);

export const step = (s, dt, hand) => {
  if (s.over) return; s.time -= dt; s.bump = Math.max(0, s.bump - dt); s.dead = Math.max(0, s.dead - dt); const t = s.thing;
  if (s.lamp) { s.oil = Math.max(0, s.oil - dt); if (!s.oil) s.lamp = false; }
  // rowing: towards the held pointer, or by the arrows
  let dx = hand.dx, dy = hand.dy; if (!dx && !dy && hand.down) { dx = clamp((hand.x - s.x) / 130, -1, 1); dy = clamp((hand.y - s.y) / 0.2, -1, 1); }
  const pull = Math.min(1, dt * 3.2); s.vx += (dx * SPEED - s.vx) * pull; s.vy += (dy * 0.85 - s.vy) * pull; if (Math.abs(dx) > 0.2) s.face = Math.sign(dx);
  s.x = clamp(s.x + s.vx * dt, 120, ROAD); s.y = clamp(s.y + s.vy * dt, 0, 1);
  for (const w of s.wrecks) if (!s.bump && Math.abs(w.x - s.x) < 92 && Math.abs(w.y - s.y) < 0.15) { s.vx = Math.sign(s.x - w.x || 1) * 240; s.vy = Math.sign(s.y - w.y || 1) * 0.5; s.bump = 0.8; s.knocks++; t.to = { x: s.x, y: s.y }; t.rest = 0; s.oil = Math.max(0, s.oil - 3); }
  // searching needs light, and a boat that is nearly still
  const p = stopNear(s); if (p && s.lamp && Math.abs(s.vx) < 110) { p.done = Math.min(1, p.done + dt / SEARCH); if (p.done === 1) s.bag.push(p.id); }
  // what is under the road goes to light, and to noise. In the dark it only goes to where the light was.
  t.sees = s.lamp && !t.rest && far(s, t) < 1100; if (t.sees) t.to = { x: s.x, y: s.y };
  if (t.rest) t.rest = Math.max(0, t.rest - dt);
  if (!t.to || (!t.sees && far(t, t.to) < 30)) t.to = { x: clamp(t.x + (s.rnd() - 0.5) * 1100, 900, ROAD), y: s.rnd() };
  const late = 1 - s.time / TIDE[s.day - 1], fast = t.sees ? 120 + s.day * 25 + s.bag.length * 12 + late * 60 : 120, l = far(t, t.to); if (l > 1) { const k = Math.min(1, fast * dt / l); t.x += (t.to.x - t.x) * k; t.y += (t.to.y - t.y) * k; }
  if (!t.rest && far(s, t) < 74) {
    s.bites++; s.bump = 1.2; s.lamp = false; s.dead = 1.5; if (s.bag.length) s.lost.push(s.bag.pop()); s.vx = (s.x < t.x ? -1 : 1) * 380; t.to = { x: clamp(t.x + (s.x < t.x ? 900 : -900), 700, ROAD), y: s.rnd() }; t.rest = 9;
    if (s.bites === BITES) { s.over = 'sunk'; return; }
  }
  if (s.x > HOME + 400) s.out = true;
  if (s.out && s.x < HOME) s.over = 'home'; else if (s.time <= 0) s.over = 'tide';
};
