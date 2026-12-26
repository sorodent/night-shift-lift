import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './tasks.js';
import * as B from './boat.js';
import { DISHES } from './cast.js';
import { rng } from './paint.js';

const REST = { x: 0, y: 0, used: false, down: false, tap: false, up: false, dx: 0, dy: 0, slide: 0, push: null, act: false }, DT = 1 / 30;
const about = (id, n) => (id === 'dish' ? Object.values(DISHES)[n % 10] : id === 'cat' ? { flood: n % 2 } : undefined);
const play = (id, seed, bot) => { const rnd = rng(seed), g = T.GAMES[id], s = g.make(rnd, about(id, seed)); let t = 0; for (; !s.over && t < 400; t += DT) g.step(s, DT, { ...REST, ...bot(s, t) }); assert.ok(s.over, `${id} ${seed} never ends`); return s; };
const once = (() => { let last = -1; return (t, hand) => { if (t < last) last = -1; if (t - last < 0.2) return {}; last = t; return hand; }; });
// Someone who plays each one properly, using the pointer.
const BOTS = {
  carrom: () => (s) => { if (s.turn !== 'me' || s.mode !== 'aim') return {}; const [x, angle, power] = T.plan(s, 0.03); s.striker.x = x; s.angle = angle; s.power = power; return { act: true }; },
  fish: () => (s) => { if (s.load) return { used: true, x: s.hook.x, y: T.TOP }; const safe = s.things.filter((i) => i.kind !== 'boot' && i.y < 160).sort((a, b) => Math.hypot(a.x - s.hook.x, a.y - s.hook.y) - Math.hypot(b.x - s.hook.x, b.y - s.hook.y))[0]; return safe ? { used: true, x: safe.x + safe.v * 0.4, y: safe.y } : {}; },
  dial: () => { let way = 1; return (s) => { if (s.clear > 0.2 && s.near) { const at = s.near.at + Math.sin(s.t * 0.6 + s.near.at * 9) * (s.near.kind === 'count' ? 0.02 : 0.006); return { dx: Math.max(-1, Math.min(1, (at - s.f) * 40)) }; } if (s.f > 0.98) way = -1; if (s.f < 0.02) way = 1; return { dx: way }; }; },
  dish: () => { const slow = once(); return (s, t) => { if (s.mode === 'pick') { const i = s.shelf.findIndex((f) => s.needs.includes(f) && !s.pot.includes(f)); return slow(t, { tap: true, ...T.cell(i) }); } return Math.abs(T.swing(s) - s.zone) < 0.15 ? slow(t, { tap: true }) : {}; }; },
  wires: () => { const slow = once(); return (s, t) => { const i = s.tiles.findIndex((x) => x.right !== undefined && T.ends(x) !== T.ends({ ...x, turn: x.right })); return i < 0 ? {} : slow(t, { tap: true, ...T.spotAt(i) }); }; },
  cat: () => { const slow = once(); return (s, t) => (s.mode === 'follow' ? slow(t, { tap: true, ...T.roomAt(s.path[s.step]) }) : {}); },
};
// Carrom, cooking and the cat wait for you, so only the others are left alone here.
test('every task ends, can be won, and is not won by doing nothing', () => {
  for (const id of T.TASKS) {
    const n = 40, won = Array.from({ length: n }, (_, i) => play(id, i + 1, BOTS[id]())).filter((s) => s.win).length, idle = ['carrom', 'dish', 'cat'].includes(id) ? 0 : Array.from({ length: 12 }, (_, i) => play(id, i + 1, () => ({}))).filter((s) => s.win).length;
    console.log(`# ${id}: played well, won ${won} of ${n}; left alone, ${idle} of 12`); assert.ok(won / n > (id === 'carrom' ? 0.5 : 0.85), id); assert.equal(idle, 0, id);
  }
});
test('each one can be played with the keys alone', () => {
  const walk = (at, to, wide) => (at === to ? { act: true } : at % wide !== to % wide ? { push: [Math.sign(to % wide - at % wide), 0] } : { push: [0, Math.sign(to - at)] });
  const keys = {
    carrom: (s) => { if (s.turn !== 'me' || s.mode !== 'aim') return {}; const [x, angle] = (s.goal ??= T.plan(s, 0)); if (Math.abs(x - s.striker.x) > 8) return { slide: Math.sign(x - s.striker.x), dx: Math.sign(x - s.striker.x) }; if (Math.abs(angle - s.angle) > 0.04) return { dx: Math.sign(angle - s.angle) }; s.goal = null; return { act: true }; },
    dish: once2((s) => (s.mode === 'pick' ? walk(s.at, s.shelf.findIndex((f) => s.needs.includes(f) && !s.pot.includes(f)), 3) : Math.abs(T.swing(s) - s.zone) < 0.15 ? { act: true } : {})),
    wires: once2((s) => { const i = s.tiles.findIndex((x) => x.right !== undefined && T.ends(x) !== T.ends({ ...x, turn: x.right })); return i < 0 ? {} : walk(s.at, i, T.COLS); }),
    cat: once2((s) => (s.mode === 'follow' ? walk(s.at, s.path[s.step], 2) : {})),
    fish: (s) => { const k = s.hook, to = s.load ? { x: k.x, y: T.TOP - 9 } : s.things.filter((i) => i.kind !== 'boot' && i.y < 160).sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y))[0]; return to ? { dx: Math.abs(to.x - k.x) > 12 ? Math.sign(to.x - k.x) : 0, dy: Math.abs(to.y - k.y) > 12 ? Math.sign(to.y - k.y) : 0 } : {}; },
  };
  for (const [id, bot] of Object.entries(keys)) assert.ok([1, 2, 3, 4, 5, 6].some((n) => play(id, n, bot).win), id);
});
function once2(f) { let was = 9; return (s, t) => { if (t < was) was = -1; if (t - was < 0.12) return {}; was = t; return f(s, t); }; }
test('the wiring always has an answer, and never starts finished', () => {
  for (let n = 1; n < 400; n++) { const s = T.GAMES.wires.make(rng(n)); assert.ok(s.tiles.every((t) => t.turn >= 0 && t.turn < 4)); const last = s.to * T.COLS + T.COLS - 1, done = () => T.live(s).has(last) && T.ends(s.tiles[last]) & 2; assert.ok(!done(), `${n} is already joined`); for (const t of s.tiles) if (t.right !== undefined) t.turn = t.right; assert.ok(done(), `${n} cannot be joined`); }
});
test('every dish can be cooked from the shelf, and the shelf has nothing easily mistaken for it', () => {
  for (const [who, d] of Object.entries(DISHES)) { assert.equal(d.needs.length, 3, who); for (const f of [...d.needs, ...d.not]) assert.ok(T.FOODS.includes(f), f); for (let n = 1; n < 30; n++) { const s = T.GAMES.dish.make(rng(n), d); assert.equal(new Set(s.shelf).size, 9); assert.ok(d.needs.every((f) => s.shelf.includes(f))); assert.ok(!d.not.some((f) => s.shelf.includes(f))); } }
});

// ---------- the boat ----------
const sail = (seed, day, bot) => { const s = B.newTrip(rng(seed), day); let t = 0; for (; !s.over && t < 200; t += DT) { const b = bot(s); if (b.lamp !== undefined && b.lamp !== s.lamp) B.toggle(s); B.step(s, DT, { ...REST, ...b }); } assert.ok(s.over, 'the trip never ends'); return s; };
const row = (s, x, y) => { const w = s.lamp && s.wrecks.filter((k) => (k.x - s.x) * Math.sign(x - s.x) > -60 && Math.abs(k.x - s.x) < 300).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; if (w && Math.abs(w.y - s.y) < 0.24) y = w.y > 0.5 ? w.y - 0.3 : w.y + 0.3; return { dx: Math.abs(x - s.x) < 30 ? 0 : Math.max(-1, Math.min(1, (x - s.x) / 120)), dy: Math.abs(y - s.y) < 0.04 ? 0 : Math.sign(y - s.y) }; };
const next = (s, want) => (s.bag.length + s.lost.length >= want ? null : s.stops.find((p) => p.done < 1));
const greedy = (want) => (s) => { const p = next(s, want); return { ...(p ? row(s, p.x, Math.abs(p.x - s.x) < 200 ? 0.2 : 0.6) : row(s, 0, 0.6)), lamp: true }; };
const wary = (want) => (s) => { // puts the lamp out when something is close, and slips past it
  const p = next(s, s.time < s.x / 240 + 14 ? 0 : want), close = B.near(s), here = p && Math.abs(p.x - s.x) < 130, goal = p ? p.x : 0; s.hide = !s.thing.rest && close < (s.hide ? 620 : here ? 210 : 480);
  if (s.hide) return { dx: here ? Math.sign(s.x - s.thing.x) : Math.sign(goal - s.x), dy: s.thing.y > 0.5 ? -1 : 1, lamp: false };
  return { ...(p ? row(s, p.x, Math.abs(p.x - s.x) < 200 ? 0.2 : 0.6) : row(s, 0, 0.6)), lamp: true };
};
test('the boat comes home, and light has a price', () => {
  for (const day of [1, 2]) {
    const all = (bot) => { const list = Array.from({ length: 150 }, (_, i) => sail(i + 1, day, bot)), got = (s) => (s.over === 'sunk' ? 0 : s.bag.length); return { found: list.reduce((n, s) => n + got(s), 0) / list.length, bites: list.reduce((n, s) => n + s.bites, 0) / list.length, home: list.filter((s) => s.over === 'home').length / list.length, sunk: list.filter((s) => s.over === 'sunk').length / list.length }; };
    const show = (n, r) => console.log(`# day ${day}, ${n}: brings home ${r.found.toFixed(1)} of 5, bitten ${r.bites.toFixed(1)}, home ${Math.round(r.home * 100)}%, sunk ${Math.round(r.sunk * 100)}%`), bold = all(greedy(5)), short = all(greedy(2)), sly = all(wary(5)); show('lamp always lit', bold); show('two places and back', short); show('dark when it is close', sly);
    assert.ok(sly.found > bold.found, 'hiding does not pay'); assert.ok(sly.found > 1.5); assert.ok(bold.bites > 1, 'the light is safe'); assert.ok(short.home > 0.6, 'a short trip is too hard');
  }
});
test('nothing can be searched in the dark, and the lamp runs dry', () => {
  const dark = sail(3, 1, (s) => ({ ...row(s, s.stops[0].x, 0.2), lamp: false })); assert.equal(dark.bag.length, 0); assert.equal(dark.over, 'tide');
  const s = B.newTrip(rng(5)); s.thing.x = 6400; s.thing.rest = 999; for (let t = 0; t < B.OIL + 1; t += DT) B.step(s, DT, REST); assert.equal(s.lamp, false); assert.equal(B.toggle(s), false);
});
test('three bites sink the boat, and each takes the last thing you found', () => {
  const s = B.newTrip(rng(9)); s.bag = ['post', 'train']; for (let n = 1; n <= B.BITES; n++) { s.thing.rest = 0; s.thing.x = s.x; s.thing.y = s.y; B.step(s, DT, REST); assert.equal(s.bites, n); } assert.equal(s.over, 'sunk'); assert.deepEqual(s.lost, ['train', 'post']);
});
