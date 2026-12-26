// Six things to play by day, as rules only. Each has make(rnd, about) and step(s, seconds, hand), and is finished once
// `s.over` is set. The board is 760 by 640 around 0,0. `hand` is the pointer and the keys: x and y, down, tap and up for
// this step only, dx and dy for keys being held, slide for A and D, push for an arrow just pressed, act for space.
export const TASKS = ['carrom', 'fish', 'dial', 'dish', 'wires', 'cat'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mix = (rnd, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const toward = (p, x, y, far) => { const l = Math.hypot(x - p.x, y - p.y); if (l <= far) { p.x = x; p.y = y; } else { p.x += (x - p.x) / l * far; p.y += (y - p.y) / l * far; } };

// ---------- carrom: first to four of the seven coins ----------
export const HALF = 290, COIN = 19, STRIKER = 25, BASE = 205, POCKET = 38, FIRST = 4;
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ x: x * (HALF - 14), y: y * (HALF - 14) }));
const carrom = {
  make: (rnd) => { const turn = rnd() * 6; return { rnd, coins: Array.from({ length: 7 }, (_, i) => ({ x: i ? Math.cos(turn + i * Math.PI / 3) * 46 : 0, y: i ? Math.sin(turn + i * Math.PI / 3) * 46 : 0, vx: 0, vy: 0, r: COIN })), striker: { x: 0, y: BASE, vx: 0, vy: 0, r: STRIKER }, turn: 'me', mode: 'aim', angle: -Math.PI / 2, power: 0.6, drag: null, me: 0, them: 0, shots: 0, think: 0, hits: 0, over: false, win: false }; },
  step: (s, dt, hand) => {
    if (s.mode === 'roll') { for (let left = dt; left > 0; left -= 1 / 240) roll(s, Math.min(left, 1 / 240)); if (still(s)) settle(s); return; }
    if (s.turn === 'them') { s.think += dt; if (s.think > 1) { const [x, angle, power] = plan(s); s.striker.x = x; flick(s, angle, power); } return; }
    const k = s.striker, arrows = hand.dx - hand.slide;
    if (hand.slide) k.x = clamp(k.x + hand.slide * 190 * dt, -170, 170);
    if (arrows) s.angle += arrows * dt * 1.1; if (hand.dy) s.power = clamp(s.power - hand.dy * dt * 0.8, 0.15, 1);
    if (hand.tap) { if (Math.abs(hand.y - BASE) < 34 && Math.abs(hand.x) < 200 && Math.abs(hand.x - k.x) > 34) k.x = clamp(hand.x, -170, 170); else s.drag = { x: hand.x, y: hand.y }; }
    if (s.drag) { const x = s.drag.x - hand.x, y = s.drag.y - hand.y, l = Math.hypot(x, y); s.pull = l > 24; if (s.pull) { s.angle = Math.atan2(y, x); s.power = clamp(l / 230, 0.15, 1); } if (!hand.down) { s.drag = null; if (s.pull) flick(s, s.angle, s.power); s.pull = false; } } else if (hand.act) flick(s, s.angle, s.power);
  },
};
const flick = (s, angle, power) => { Object.assign(s.striker, { vx: Math.cos(angle) * power * 1500, vy: Math.sin(angle) * power * 1500 }); Object.assign(s, { mode: 'roll', got: 0, foul: false, think: 0, shots: s.shots + 1 }); };
const still = (s) => [...s.coins, s.striker].every((d) => !d.vx && !d.vy);
const roll = (s, h) => {
  const all = s.foul ? s.coins : [...s.coins, s.striker];
  for (const d of all) {
    const v = Math.hypot(d.vx, d.vy), slow = Math.max(0, v - 560 * h); if (v) { d.vx *= slow / v; d.vy *= slow / v; } d.x += d.vx * h; d.y += d.vy * h;
    const edge = HALF - d.r; for (const [p, q] of [['x', 'vx'], ['y', 'vy']]) if (Math.abs(d[p]) > edge) { d[p] = Math.sign(d[p]) * edge; d[q] *= -0.78; s.hits++; }
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j], l = dist(a, b), lap = a.r + b.r - l; if (lap <= 0 || !l) continue;
    const nx = (b.x - a.x) / l, ny = (b.y - a.y) / l, ma = a.r ** 2, mb = b.r ** 2, hit = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny); a.x -= nx * lap / 2; a.y -= ny * lap / 2; b.x += nx * lap / 2; b.y += ny * lap / 2;
    if (hit > 0) { const k = hit * 1.92 / (ma + mb); a.vx -= k * mb * nx; a.vy -= k * mb * ny; b.vx += k * ma * nx; b.vy += k * ma * ny; s.hits++; }
  }
  for (const c of CORNERS) {
    const n = s.coins.length; s.coins = s.coins.filter((d) => dist(d, c) > POCKET); s.got += n - s.coins.length; s[s.turn] += n - s.coins.length;
    if (!s.foul && dist(s.striker, c) < POCKET) { s.foul = true; s.striker.vx = s.striker.vy = 0; }
  }
};
const settle = (s) => {
  if (s.me >= FIRST || s.them >= FIRST || !s.coins.length || s.shots > 30) { s.over = true; s.win = s.me > s.them; s.got = s.me; return; }
  if (!s.got || s.foul) s.turn = s.turn === 'me' ? 'them' : 'me';
  s.mode = 'aim'; s.angle = -Math.PI / 2; s.power = 0.6; Object.assign(s.striker, { x: 0, y: s.turn === 'me' ? BASE : -BASE, vx: 0, vy: 0 });
  const at = [0, 60, -60, 120, -120].find((x) => s.coins.every((c) => dist(c, { x, y: s.striker.y }) > COIN + STRIKER)); s.striker.x = at ?? 0;
};
// The straightest shot from either side. The other player is good, but not steady.
export const plan = (s, shake = 0.13) => {
  let best = [0, s.turn === 'me' ? -Math.PI / 2 : Math.PI / 2, 0.8], most = 0; const y = s.striker.y;
  for (let x = -160; x <= 160; x += 40) for (const c of s.coins) for (const p of CORNERS) {
    const out = dist(c, p), ux = (p.x - c.x) / out, uy = (p.y - c.y) / out, gx = c.x - ux * (COIN + STRIKER), gy = c.y - uy * (COIN + STRIKER), run = Math.hypot(gx - x, gy - y), vx = (gx - x) / run, vy = (gy - y) / run, cut = vx * ux + vy * uy;
    if (cut < 0.3 || s.coins.some((d) => d !== c && ((k) => k > 0 && k < run && Math.abs((d.x - x) * vy - (d.y - y) * vx) < COIN + STRIKER)((d.x - x) * vx + (d.y - y) * vy))) continue;
    const good = cut ** 2 / (300 + run + out); if (good > most) { most = good; best = [x, Math.atan2(vy, vx), clamp(Math.sqrt(1120 * (run + out * 2.2 / cut)) / 1500 + 0.12, 0.3, 1)]; }
  }
  return [best[0], best[1] + (s.rnd() + s.rnd() - 1) * shake, best[2]];
};

// ---------- fishing down the stairwell ----------
export const TOP = -250, LONG = 45, WORTH = { fish: 1, tin: 2, boot: 0 };
const swim = (s, anywhere) => { const side = s.rnd() < 0.5 ? -1 : 1, k = s.rnd(); return { kind: k < 0.55 ? 'fish' : k < 0.75 ? 'tin' : 'boot', x: anywhere ? (s.rnd() - 0.5) * 700 : side * 420, y: -120 + s.rnd() * 390, v: -side * (45 + s.rnd() * 85) }; };
const fish = {
  make: (rnd) => { const s = { rnd, time: LONG, hook: { x: 0, y: TOP }, load: null, things: [], hands: [{ x: -240, y: 330 }, { x: 240, y: 360 }], stun: 0, got: 0, boots: 0, landed: [], over: false, win: false }; for (let i = 0; i < 8; i++) s.things.push(swim(s, true)); return s; },
  step: (s, dt, hand) => {
    s.time -= dt; s.stun = Math.max(0, s.stun - dt); const k = s.hook, speed = (s.load ? 210 : 320) * dt;
    if (!s.stun) { if (hand.dx || hand.dy) toward(k, k.x + hand.dx * 99, k.y + hand.dy * 99, speed); else if (hand.used) toward(k, hand.x, hand.y, speed); } else toward(k, k.x, TOP, speed);
    k.x = clamp(k.x, -350, 350); k.y = clamp(k.y, TOP, 300);
    for (const t of s.things) { t.x += t.v * dt; t.y += Math.sin(s.time * 2 + t.v) * 14 * dt; } s.things = s.things.filter((t) => Math.abs(t.x) < 440); while (s.things.length < 8) s.things.push(swim(s));
    if (!s.load && !s.stun) { const i = s.things.findIndex((t) => dist(t, k) < 34); if (i >= 0) s.load = s.things.splice(i, 1)[0].kind; }
    for (const h of s.hands) { const near = dist(h, k) < 330 && k.y > -170 && !s.stun; if (near) toward(h, k.x, Math.max(-150, k.y), (70 + (LONG - s.time) * 1.3) * dt); else toward(h, h.x + Math.sin(s.time + h.x) * 9, 330, 80 * dt); if (near && dist(h, k) < 36) { s.load = null; s.stun = 1.4; s.grabs = (s.grabs ?? 0) + 1; } }
    if (s.load && k.y <= TOP + 6) { s.got = Math.min(8, s.got + WORTH[s.load]); if (s.load === 'boot') s.boots++; s.landed.push(s.load); s.load = null; }
    if (s.time <= 0) { s.over = true; s.win = s.got >= 3; }
  },
};

// ---------- the short-wave set ----------
export const BATTERY = 40, HOLD = 1.2;
const dial = {
  make: (rnd) => { const at = mix(rnd, [0.14, 0.38, 0.62, 0.86]).slice(0, 3); return { time: BATTERY, f: 0.5, t: rnd() * 9, stations: ['weather', 'band', 'count'].map((kind, i) => ({ kind, at: at[i] + (rnd() - 0.5) * 0.1, wide: kind === 'count' ? 0.018 : 0.03, heard: false })), hold: 0, clear: 0, near: null, heard: [], over: false, win: false }; },
  step: (s, dt, hand) => {
    s.time -= dt; s.t += dt; const was = s.near;
    if (hand.dx) s.f += hand.dx * dt * 0.17; else if (hand.down) s.f += clamp((hand.x + 300) / 600 - s.f, -0.5 * dt, 0.5 * dt); s.f = clamp(s.f, 0, 1);
    const where = (x) => x.at + Math.sin(s.t * 0.6 + x.at * 9) * (x.kind === 'count' ? 0.02 : 0.006), left = s.stations.filter((x) => !x.heard).sort((a, b) => Math.abs(where(a) - s.f) - Math.abs(where(b) - s.f))[0], far = Math.abs(where(left) - s.f);
    s.near = left; s.clear = clamp(1.25 - far / (left.wide * 4), 0, 1); s.hold = far < left.wide && was === left ? s.hold + dt : Math.max(0, s.hold - dt * 2);
    if (s.hold >= HOLD) { left.heard = true; s.heard.push(left.kind); s.hold = 0; s.near = null; }
    if (s.heard.length === 3 || s.time <= 0) { s.over = true; s.win = s.heard.includes('count'); s.got = s.heard.length; }
  },
};

// ---------- somebody's favourite dish ----------
export const FOODS = ['pumpkin', 'potato', 'corn', 'rice', 'tea', 'plum', 'peanuts', 'tomato', 'fish', 'flour', 'lentils', 'sugar', 'onion', 'leaves', 'beef', 'coconut', 'cheese', 'okra', 'prawns', 'lime', 'chilli', 'cabbage', 'butter'];
export const STIRS = 3, cell = (i) => ({ x: -290 + (i % 3) * 118, y: -110 + Math.floor(i / 3) * 128 }), WARM = 0.34, swing = (s) => Math.sin(s.t * (1.7 + s.stirs.length * 0.45));
const dish = {
  make: (rnd, { needs, not }) => ({ rnd, needs, shelf: mix(rnd, [...needs, ...mix(rnd, FOODS.filter((f) => !needs.includes(f) && !not.includes(f))).slice(0, 6)]), pot: [], at: 0, mode: 'pick', t: 0, zone: (rnd() - 0.5) * 1.2, stirs: [], over: false, win: false }),
  step: (s, dt, hand) => {
    s.t += dt;
    if (s.mode === 'pick') {
      if (hand.push) s.at = clamp(s.at % 3 + hand.push[0], 0, 2) + 3 * clamp(Math.floor(s.at / 3) + hand.push[1], 0, 2);
      const i = hand.tap ? s.shelf.findIndex((_, n) => Math.abs(cell(n).x - hand.x) < 58 && Math.abs(cell(n).y - hand.y) < 62) : hand.act ? s.at : -1; if (i < 0) return;
      s.at = i; const f = s.shelf[i]; if (s.pot.includes(f)) s.pot = s.pot.filter((x) => x !== f); else if (s.pot.length < 3) s.pot.push(f); if (s.pot.length === 3) { s.mode = 'stir'; s.t = 0; } return;
    }
    if ((hand.tap || hand.act) && s.t > 0.35) { s.stirs.push(Math.abs(swing(s) - s.zone) < WARM); s.zone = (s.rnd() - 0.5) * 1.2; }
    if (s.stirs.length === STIRS) { s.over = true; s.got = s.pot.filter((f) => s.needs.includes(f)).length; s.win = s.got === 3 && s.stirs.filter(Boolean).length > 1; }
  },
};

// ---------- the lift's wiring ----------
export const COLS = 5, LINES = 4, SIDE = 112, FUSE = 75;
const KINDS = { I: 5, L: 3, T: 7 }, WAYS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // step, this side, the side it meets
const turned = (bits, n) => { for (let i = 0; i < n; i++) bits = ((bits << 1) | (bits >> 3)) & 15; return bits; };
export const ends = (tile) => turned(KINDS[tile.kind], tile.turn), spotAt = (i) => ({ x: (i % COLS - (COLS - 1) / 2) * SIDE, y: (Math.floor(i / COLS) - (LINES - 1) / 2) * SIDE - 10 });
export const live = (s) => { // every tile the current reaches
  const on = new Set(); if (!(ends(s.tiles[s.from * COLS]) & 8)) return on; const todo = [s.from * COLS]; on.add(todo[0]);
  while (todo.length) { const i = todo.pop(), x = i % COLS, y = Math.floor(i / COLS); for (const [dx, dy, a, b] of WAYS) { const u = x + dx, v = y + dy, j = v * COLS + u; if (u < 0 || v < 0 || u >= COLS || v >= LINES || on.has(j) || !(ends(s.tiles[i]) & a) || !(ends(s.tiles[j]) & b)) continue; on.add(j); todo.push(j); } }
  return on;
};
const joined = (s) => { const last = s.to * COLS + COLS - 1; return live(s).has(last) && !!(ends(s.tiles[last]) & 2); };
const wires = {
  make: (rnd) => {
    const from = Math.floor(rnd() * LINES), to = Math.floor(rnd() * LINES), s = { from, to, at: from * COLS, time: FUSE, turns: 0, over: false, win: false }; let y = from; const need = {}, add = (x, v, bits) => { need[v * COLS + x] = (need[v * COLS + x] ?? 0) | bits; };
    add(0, y, 8); for (let x = 0; x < COLS; x++) { const goal = x === COLS - 1 ? to : Math.floor(rnd() * LINES); while (y !== goal) { const d = Math.sign(goal - y); add(x, y, d > 0 ? 4 : 1); y += d; add(x, y, d > 0 ? 1 : 4); } add(x, y, 2); if (x < COLS - 1) add(x + 1, y, 8); }
    s.tiles = Array.from({ length: COLS * LINES }, (_, i) => { if (!need[i]) return { kind: 'ILT'[Math.floor(rnd() * 3)], turn: Math.floor(rnd() * 4) }; const [kind, turn] = Object.keys(KINDS).flatMap((k) => [0, 1, 2, 3].map((n) => [k, n])).find(([k, n]) => turned(KINDS[k], n) === need[i]); return { kind, turn, right: turn }; });
    const path = mix(rnd, Object.keys(need)); path.slice(0, 2).forEach((i) => { s.tiles[i].stuck = true; }); for (const i of path.slice(2)) s.tiles[i].turn = (s.tiles[i].turn + 1 + Math.floor(rnd() * (s.tiles[i].kind === 'I' ? 1 : 3))) % 4;
    return s;
  },
  step: (s, dt, hand) => {
    s.time -= dt; if (hand.push) s.at = clamp(s.at % COLS + hand.push[0], 0, COLS - 1) + COLS * clamp(Math.floor(s.at / COLS) + hand.push[1], 0, LINES - 1);
    const i = hand.tap ? s.tiles.findIndex((_, n) => Math.abs(spotAt(n).x - hand.x) < SIDE / 2 && Math.abs(spotAt(n).y - hand.y) < SIDE / 2) : hand.act ? s.at : -1;
    if (i >= 0) { s.at = i; if (!s.tiles[i].stuck) { s.tiles[i].turn = (s.tiles[i].turn + 1) % 4; s.turns++; } }
    if (joined(s)) s.over = s.win = true; else if (s.time <= 0) s.over = true;
  },
};

// ---------- following the cat ----------
export const TRAILS = [4, 5, 6], PACE = 0.62, roomAt = (i) => ({ x: i % 2 ? 175 : -175, y: -225 + Math.floor(i / 2) * 150 });
const trail = (s) => { const list = []; while (list.length < TRAILS[s.got]) { const i = Math.floor(s.rnd() * s.rooms); if (i !== list.at(-1)) list.push(i); } Object.assign(s, { path: list, mode: 'show', t: -0.7, step: 0, last: null }); };
const cat = {
  make: (rnd, { flood = 0 } = {}) => { const s = { rnd, rooms: 8 - flood * 2, got: 0, at: 0, over: false, win: false }; trail(s); return s; }, // rooms count down from the fourth floor
  step: (s, dt, hand) => {
    s.t += dt; if (s.mode === 'show') { s.seen = s.t < 0 || s.t % PACE > PACE * 0.8 ? null : s.path[Math.floor(s.t / PACE)]; if (s.t > s.path.length * PACE) { s.mode = 'follow'; s.seen = null; } return; }
    if (s.mode === 'pause') { if (s.t > 0.9) trail(s); return; }
    if (hand.push) s.at = clamp(s.at % 2 + hand.push[0], 0, 1) + 2 * clamp(Math.floor(s.at / 2) + hand.push[1], 0, s.rooms / 2 - 1);
    const i = hand.tap ? Array.from({ length: s.rooms }, (_, n) => n).findIndex((n) => Math.abs(roomAt(n).x - hand.x) < 165 && Math.abs(roomAt(n).y - hand.y) < 70) : hand.act ? s.at : -1; if (i < 0) return;
    s.at = i; s.last = { i, ok: i === s.path[s.step] }; if (!s.last.ok) { s.over = true; s.win = s.got > 1; return; }
    if (++s.step === s.path.length) { s.got++; if (s.got === TRAILS.length) s.over = s.win = true; else { s.mode = 'pause'; s.t = 0; } }
  },
};
export const GAMES = { carrom, fish, dial, dish, wires, cat };
