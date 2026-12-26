import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from './rules.js';
import { TASKS } from './tasks.js';
import { CAST } from './cast.js';

const ids = Object.keys(CAST), seeds = Array.from({ length: 1500 }, (_, i) => i * 7919 + 3);
const play = (seed, { gate, day = () => {}, last = (g) => R.decide(g, [], R.ways(g, [])[0]) }) => {
  const g = R.newGame(seed, ids);
  for (let guard = 0; g.phase !== 'over'; guard++) {
    assert.ok(guard < 200, 'the game never ended');
    if (g.phase === 'last') assert.ok(last(g));
    else if (g.phase === 'night') {
      const id = R.visitor(g), f = R.openFloors(g).filter((x) => R.hasRoom(g, x)).sort((a, b) => R.housed(g, a).length - R.housed(g, b).length)[0];
      const yes = gate(g, id); if (g.people[id].status === 'freed') continue; if (f && yes) assert.ok(R.admit(g, id, f)); else assert.ok(R.refuse(g, id));
    } else {
      day(g);
      for (const id of R.wet(g)) { const f = R.openFloors(g).find((x) => R.hasRoom(g, x)); if (f) assert.ok(R.move(g, id, f)); else R.evict(g, id); }
      assert.ok(R.startNight(g));
    }
    for (const f of R.FLOORS) assert.ok(R.housed(g, f).length <= R.ROOMS);
    assert.deepEqual(JSON.parse(JSON.stringify(g)), g);
  }
  return g;
};
const bad = (g, id) => Object.values(g.people[id].seen).filter((v) => v === 'bad').length;
const careful = {
  gate: (g, id) => { const slip = R.ask(g, id, 'test') === 'slip'; for (const c of R.knownChecks(g)) R.check(g, id, c); return !slip && !g.people[id].signs.includes('drip') && !bad(g, id); },
  day: (g) => { R.work(g, g.night === 1 ? 'bags' : 'generator'); R.work(g, 'cook'); for (const id of R.housed(g)) for (const c of R.knownChecks(g)) R.check(g, id, c); for (const id of R.housed(g)) if (bad(g, id)) R.evict(g, id); },
};
const guess = () => { let n = 1; return { gate: () => (n = (n * 48271) % 2147483647) % 2 === 0 }; };
const saved = (g) => (R.ENDS.includes(g.over) ? R.housed(g).filter((id) => !g.people[id].fake).length : 0);
const average = (who) => seeds.reduce((n, s) => n + saved(play(s, who())), 0) / seeds.length;

test('every impostor can be caught on the night they arrive', () => {
  for (const s of seeds) { const g = R.newGame(s, ids); for (const p of Object.values(g.people)) { if (p.fake) assert.ok(p.signs.length > 1 && p.signs.some((x) => R.CHECKS.slice(0, 1 + p.night).includes(x))); else assert.ok(p.signs.length < 2); } assert.equal(Object.values(g.people).filter((p) => p.fake).length, 4); }
});
test('careful players save far more people than guessers or the kind-hearted', () => {
  const c = average(() => careful), r = average(guess), all = average(() => ({ gate: () => true }));
  console.log(`people saved: careful ${c.toFixed(2)}, guessing ${r.toFixed(2)}, letting everyone in ${all.toFixed(2)}`);
  assert.ok(c > r * 1.5 && c > all * 1.3);
});
test('turning everyone away loses on the second night', () => {
  const g = play(5, { gate: () => false }); assert.equal(g.over, 'alone'); assert.equal(g.night, 2);
});
test('every ending can happen', () => {
  const seen = new Set(seeds.map((s) => play(s, { gate: (g, id) => g.people[id].fake || s % 3 === 0 }).over)); seen.add(play(5, { gate: () => false }).over);
  for (const n of [0, 3, 4, 6, 7]) for (const how of R.ENDS) seen.add(play(7, { ...careful, last: (g) => { const up = R.winch(g).below.slice(0, n), can = R.ways(g, up); if (can.includes(how)) return R.decide(g, up, how); assert.equal(R.decide(g, up, how), false); return R.decide(g, up, can[0]); } }).over);
  assert.deepEqual([...seen].sort(), ['alone', 'taken', ...R.ENDS].sort());
});
test('patience runs out, and a day has only so many checks', () => {
  const g = R.newGame(9, ids), id = R.visitor(g);
  assert.ok(R.ask(g, id, 'why')); assert.equal(R.ask(g, id, 'why'), null); assert.ok(R.check(g, id, 'eyes')); assert.equal(R.check(g, id, 'hands'), null); assert.ok(R.check(g, id, 'teeth')); assert.equal(R.ask(g, id, 'test'), null);
});
test('the constable keeps his floor safe, and people tell the truth about what they heard', () => {
  let heard = 0;
  for (const s of seeds) play(s, { gate: () => true, day: (g) => {
    const c = g.people.constable; for (const k of g.kills) if (c.status === 'in' && !c.fake) assert.notEqual(k.floor, c.floor);
    for (const id of R.housed(g)) { const w = R.testimony(g, id); if (!w) continue; heard++; const k = g.kills.find((x) => x.victim === w.victim), truth = k.from > k.floor ? 'above' : k.from < k.floor ? 'below' : 'same'; assert.equal(w.heard === truth, !g.people[id].fake); }
  } });
  assert.ok(heard > 100);
});
test('nobody can be left on a drowned floor', () => {
  const g = R.newGame(4, ids); while (g.phase === 'night') R.admit(g, R.visitor(g), 1) || R.admit(g, R.visitor(g), 2) || R.refuse(g, R.visitor(g));
  if (g.phase === 'day') { Object.assign(g, { flood: 1 }); if (R.wet(g).length) assert.equal(R.startNight(g), false); assert.equal(R.hasRoom(g, 1), false); }
});
test('work takes hours, and a day is too short for everything', () => {
  const g = R.newGame(4, ids); while (g.phase === 'night') R.admit(g, R.visitor(g), 2) || R.admit(g, R.visitor(g), 3) || R.refuse(g, R.visitor(g));
  const had = g.hours, n = R.housed(g).length; assert.ok(R.work(g, 'bags')); assert.equal(R.work(g, 'bags'), false); assert.ok(R.work(g, 'cook')); assert.equal(g.hours, had - 3); assert.equal(g.food, R.FOOD - n);
  assert.ok(had < Object.values(R.JOBS).reduce((a, b) => a + b) + n * g.known);
});
test('being ready decides what the storm and the blackout cost', () => {
  for (const ready of [true, false]) {
    const g = R.newGame(4, ids); while (g.phase === 'night') R.admit(g, R.visitor(g), 2) || R.admit(g, R.visitor(g), 3) || R.refuse(g, R.visitor(g));
    if (ready) R.work(g, 'bags'); const food = g.food; R.startNight(g); assert.deepEqual(g.event, { kind: 'surge', held: ready }); assert.equal(g.food < food, !ready); assert.equal(g.people[R.visitor(g)].patience, R.PATIENCE);
    while (g.phase === 'night') R.refuse(g, R.visitor(g)); if (g.phase !== 'day') continue;
    if (ready) R.work(g, 'generator'); assert.ok(R.startNight(g)); assert.equal(g.event.kind, 'blackout'); assert.equal(g.people[R.visitor(g)].patience, ready ? R.PATIENCE : R.PATIENCE - 1);
  }
});
test('pressing only breaks an impostor you have already caught out', () => {
  const seen = { crack: 0, hurt: 0 };
  for (const s of seeds.slice(0, 300)) { const g = R.newGame(s, ids); while (g.phase === 'night') { const id = R.visitor(g), p = g.people[id]; assert.equal(R.press(g, id), null); const found = R.check(g, id, 'eyes'), got = R.press(g, id); seen[got]++; assert.equal(got === 'crack', p.fake && found === 'bad'); assert.equal(R.press(g, id), null); R.refuse(g, id); } }
  assert.ok(seen.crack > 20 && seen.hurt > 20);
  const g = play(7, { gate: (x, id) => { R.ask(x, id, 'why'); R.press(x, id); return true; }, day: (x) => { for (const id of R.housed(x)) if (x.people[id].pressed === 'hurt') assert.equal(R.testimony(x, id), null); } }); assert.ok(g.over);
});
test('a life ring saves a person, is wasted on an impostor, and runs out', () => {
  for (const s of seeds.slice(0, 200)) { const g = R.newGame(s, ids), [a, b, c] = g.queue; for (const id of [a, b]) { assert.ok(R.refuse(g, id, true)); assert.equal(g.people[id].status, g.people[id].fake ? 'refused' : 'safe'); } assert.equal(R.refuse(g, c, true), false); R.refuse(g, c);
    assert.equal(g.report.some((r) => r.kind === 'safe'), [a, b].some((i) => !g.people[i].fake)); assert.equal(g.report.some((r) => r.kind === 'ring'), [a, b].some((i) => g.people[i].fake)); assert.ok(!g.report.some((r) => r.kind === 'floats' && g.people[r.id].status === 'safe')); }
});
test('someone can be called back once, with no patience left', () => {
  const g = R.newGame(3, ids), id = R.visitor(g); assert.ok(R.recall(g, id)); assert.equal(R.recall(g, id), false); assert.equal(R.ask(g, id, 'why'), null); assert.ok(R.admit(g, id, 2));
});
const firstDay = (seed) => { const g = R.newGame(seed, ids); while (g.phase === 'night') R.admit(g, R.visitor(g), 2) || R.admit(g, R.visitor(g), 3) || R.refuse(g, R.visitor(g)); return g; };
test('the post brings a letter for a guest, one for somebody else and two for the seventh floor', () => {
  for (const s of seeds.slice(0, 300)) { const g = firstDay(s); if (g.phase !== 'day') continue; const [a, b, c, d] = g.mail; assert.equal(g.people[a.to].status, 'in'); assert.notEqual(g.people[b.to].status, 'in'); assert.deepEqual([c.to, d.to], ['seven', 'seven']); assert.notEqual(c.n, d.n); R.startNight(g); while (g.phase === 'night') R.refuse(g, R.visitor(g)); if (g.phase === 'day') { const to = g.mail.filter((m) => m.to !== 'seven').map((m) => m.to); assert.equal(new Set(to).size, to.length); } }
});
test('people want only their own letters, and impostors take anything', () => {
  const seen = {};
  for (const s of seeds.slice(0, 400)) for (const mine of [true, false]) for (const open of [true, false]) {
    const g = firstDay(s); if (g.phase !== 'day') continue; const i = mine ? 0 : 1, id = R.housed(g).find((x) => (x === g.mail[i].to) === mine); if (!id) continue;
    g.mail[i].opened = open; const p = g.people[id], had = [g.hours, g.mail.length, g.food + g.rings + g.hours], how = R.give(g, i, id); seen[how] = (seen[how] ?? 0) + 1;
    assert.equal(how, p.fake ? (mine ? 'wrong' : 'all') : !mine ? 'not' : open ? 'opened' : 'glad'); assert.equal(g.mail.length, had[1] - (how === 'not' ? 0 : 1)); assert.equal(g.food + g.rings + g.hours > had[2] - 1, how === 'glad'); assert.deepEqual(p.letters.map((l) => l.how), [how]);
  }
  assert.deepEqual(Object.keys(seen).sort(), ['all', 'glad', 'not', 'opened', 'wrong']); for (const id of ids) assert.ok(R.GIFTS[id], id);
  const g = firstDay(4); assert.equal(R.give(g, 2, R.housed(g)[0]), null); g.hours = 0; assert.equal(R.give(g, 0, R.housed(g)[0]), null);
});
test('a letter sent up to the seventh floor keeps one person safe that night', () => {
  let kept = 0;
  for (const s of seeds.slice(0, 400)) {
    const [a, b] = [false, true].map((send) => { const g = firstDay(s); if (g.phase !== 'day') return null; if (send) { assert.ok(R.sendUp(g, 2)); assert.equal(R.sendUp(g, 1), false); assert.equal(g.up.length, 1); } R.startNight(g); while (g.phase === 'night') R.refuse(g, R.visitor(g)); return g; }); if (!a) continue;
    if (a.kills.length) { kept++; assert.equal(b.kills.length, a.kills.length - 1); assert.ok(b.report.some((r) => r.kind === 'kept')); } else assert.ok(!b.report.some((r) => r.kind === 'kept')); assert.equal(b.guard, 0);
  }
  assert.ok(kept > 50);
});

test('three things to play each day, all six in two days, and each costs its hour once', () => {
  for (const s of seeds.slice(0, 200)) { const g = firstDay(s); assert.deepEqual([...g.plan[0], ...g.plan[1]].sort(), [...TASKS].sort()); if (g.phase !== 'day') continue; const [a] = R.today(g), had = g.hours; assert.ok(R.begin(g, a)); assert.equal(g.hours, had - 1); assert.equal(R.begin(g, a), false); assert.equal(R.begin(g, g.plan[1][0]), false); g.hours = 0; assert.ok(!R.today(g).some((id) => R.canPlay(g, id))); }
});
test('what you win is worth having, and losing gives nothing', () => {
  const won = { win: true, got: 3 }, lost = { win: false, got: 0 };
  for (const s of seeds.slice(0, 300)) {
    const g = firstDay(s); if (g.phase !== 'day') continue; const id = R.housed(g)[0], p = g.people[id], copy = () => structuredClone(g);
    let h = copy(); assert.equal(R.finish(h, 'carrom', won, id), 'hands'); assert.equal(h.people[id].seen.hands, p.signs.includes('hands') ? 'bad' : 'ok'); h = copy(); R.finish(h, 'carrom', lost, id); assert.deepEqual(h, g);
    h = copy(); assert.equal(R.finish(h, 'dish', won, id), p.fake ? 'flat' : 'joy'); assert.equal(R.finish(h, 'dish', lost, id), 'kind');
    h = copy(); const n = R.finish(h, 'dial', won); assert.equal(n, g.nights[1].filter((i) => g.people[i].fake).length); assert.ok(n === 1 || n === 2); h = copy(); assert.equal(R.finish(h, 'dial', lost), null); assert.equal(h.told, undefined);
    h = copy(); R.finish(h, 'cat', won); assert.equal(h.rings, g.rings + 1); h = copy(); R.finish(h, 'fish', won); assert.equal(h.food, g.food + 3); for (const x of ['cat', 'wires']) { h = copy(); assert.equal(R.finish(h, x, lost), null); assert.deepEqual(h, g); }
  }
});
test('a locked floor keeps out what comes from the others, for one night', () => {
  let saved = 0; const night = (g) => { R.startNight(g); while (g.phase === 'night') R.refuse(g, R.visitor(g)); return g; };
  for (const s of seeds.slice(0, 600)) { const g = firstDay(s); if (g.phase !== 'day') continue; for (const f of [2, 3, 4]) { const h = structuredClone(g); assert.ok(R.lock(h, f)); night(h); assert.ok(h.kills.every((k) => k.floor !== f || k.from === f)); assert.equal(h.locked, null); if (h.kills.length < night(structuredClone(g)).kills.length) saved++; } assert.equal(R.lock(structuredClone(g), 9), false); }
  assert.ok(saved > 20);
});
test('everything the boat can bring home does something', () => {
  const seen = new Set(), all = ['grocer', 'chemist', 'post', 'cinema', 'train'];
  for (const s of seeds.slice(0, 400)) {
    const g = s % 2 ? firstDay(s) : R.newGame(s, ids); while (g.phase === 'night') R.refuse(g, R.visitor(g)); if (g.phase !== 'day') continue; const was = structuredClone(g); assert.ok(R.row(g)); assert.equal(g.hours, was.hours - R.ROW); assert.equal(R.row(g), false); const found = R.land(g, 'home', all); assert.deepEqual(found.map((f) => f.at), all);
    assert.equal(g.food, was.food + 4); assert.equal(g.mail.length, was.mail.length + 1); assert.equal(g.mail.at(-1).to, 'seven'); const { id } = found[4]; assert.ok(g.nights[1].includes(id)); assert.equal(g.people[id].trace, g.people[id].fake ? 'fake' : 'real');
    const out = found[3].id; if (out) { assert.equal(was.people[out].status, 'refused'); assert.equal(g.people[out].fake, false); assert.equal(g.people[out].status, 'safe'); seen.add('saved'); } else { assert.equal(g.rings, was.rings + 1); seen.add('ring'); }
    R.startNight(g); assert.ok(g.queue.every((i) => g.people[i].patience === R.PATIENCE + 1)); assert.equal(g.extra, 1); while (g.phase === 'night') R.refuse(g, R.visitor(g)); assert.equal(g.extra, 0);
    const h = structuredClone(was); R.row(h); assert.deepEqual(R.land(h, 'sunk', all), []); assert.equal(h.food, was.food); assert.equal(h.hours, was.hours - R.ROW); R.land(h, 'tide', ['grocer']); assert.equal(h.hours, 0); assert.equal(h.food, was.food + 4);
  }
  assert.deepEqual([...seen].sort(), ['ring', 'saved']);
});

// ---------- naming ----------
const read = (g) => g.mail.filter((m) => m.to === 'seven').map((m) => g.old[m.n - 1]);
test('each impostor is one of the seven, and his letter arrives before he does', () => {
  for (const s of seeds.slice(0, 400)) {
    const g = R.newGame(s, ids), souls = Object.values(g.people).filter((p) => p.fake).map((p) => p.soul); assert.equal(new Set(souls).size, 4); assert.ok(Object.values(g.people).every((p) => p.fake === !!p.soul)); assert.deepEqual([...g.old].sort(), [...R.SOULS].sort());
    while (g.phase === 'night') R.refuse(g, R.visitor(g)); if (g.phase !== 'day') continue; assert.ok(g.nights[1].some((id) => read(g).includes(g.people[id].soul))); assert.ok(souls.every((x) => g.old.slice(0, 4).includes(x)));
    const two = structuredClone(g); Object.assign(two.people[ids.find((i) => !g.people[i].fake)], { status: 'in', floor: 4 }); assert.ok(R.startNight(two)); while (two.phase === 'night') R.refuse(two, R.visitor(two)); if (two.phase === 'day') for (const id of two.nights[2]) if (two.people[id].fake) assert.ok(read(two).includes(two.people[id].soul));
  }
});
test('the right name frees him, and a wrong one costs the conversation and tells you nothing', () => {
  for (const s of seeds.slice(0, 300)) {
    const g = R.newGame(s, ids), id = R.visitor(g), p = g.people[id], wrong = R.SOULS.find((x) => x !== p.soul), h = structuredClone(g);
    assert.equal(R.name(h, id, wrong), 'no'); assert.equal(h.people[id].patience, 0); assert.equal(R.name(h, id, p.soul), null); assert.equal(R.visitor(h), id); assert.deepEqual(h.freed, []);
    if (p.fake) { assert.equal(R.name(g, id, p.soul), 'yes'); assert.equal(p.status, 'freed'); assert.deepEqual(g.freed, [p.soul]); assert.notEqual(R.visitor(g), id); }
  }
});
test('by day a guest can be pressed and named in their room, for an hour each', () => {
  let freed = 0;
  for (const s of seeds.slice(0, 300)) {
    const g = firstDay(s); if (g.phase !== 'day') continue; const id = R.housed(g).find((x) => g.people[x].fake); if (!id) continue; const p = g.people[id], had = g.hours, sign = R.knownChecks(g).find((c) => p.signs.includes(c));
    assert.equal(R.press(g, id), null); if (sign) { R.check(g, id, sign); assert.equal(R.press(g, id), 'crack'); assert.equal(g.hours, had - 2); } const left = g.hours, wrong = R.SOULS.find((x) => x !== p.soul); if (s % 2) { assert.equal(R.name(g, id, wrong), 'no'); assert.equal(R.name(g, id, p.soul), null); assert.equal(p.status, 'in'); continue; }
    assert.equal(R.name(g, id, p.soul), 'yes'); freed++; assert.equal(g.hours, left - (p.soul === 'canton' ? 0 : 1)); assert.ok(!R.housed(g).includes(id));
  }
  assert.ok(freed > 30);
});
test('every freed man does his own job', () => {
  const night = (g) => { assert.ok(R.startNight(g)); return g; }, over = (g) => { while (g.phase === 'night') R.refuse(g, R.visitor(g)); return g; }; let kept = 0;
  for (const s of seeds.slice(0, 600)) {
    const g = firstDay(s); if (g.phase !== 'day') continue; const base = night(structuredClone(g)), by = Object.fromEntries(R.SOULS.map((x) => [x, night({ ...structuredClone(g), freed: [x] })]));
    assert.deepEqual(by.manila.told, { night: 2, n: g.nights[1].filter((i) => g.people[i].fake).length, by: 'manila' }); assert.equal(base.event.held, false); assert.equal(by.trieste.event.held, true); assert.equal(by.goa.people[g.nights[1][0]].patience, R.PATIENCE + 1); assert.equal(by.goa.extra, 1);
    const plain = over(base); over(by.smyrna); if (plain.kills.length) { kept++; assert.equal(by.smyrna.kills.length, plain.kills.length - 1); } if (plain.phase !== 'day') continue; for (const x of ['canton', 'cork']) over(by[x]); assert.equal(by.canton.hours, plain.hours + 1); assert.equal(by.cork.done.cook, true); assert.equal(plain.done.cook, undefined);
    plain.freed = ['cape']; const had = plain.hours; assert.ok(R.row(plain)); assert.equal(plain.hours, had - 1);
  }
  console.log(`# games where Yusuf saved somebody: ${kept}`); assert.ok(kept > 20);
});
test('nobody is alone with a freed man in the hotel', () => {
  for (const s of seeds.slice(0, 60)) { const g = R.newGame(s, ids); while (g.phase === 'night') { const id = R.visitor(g), p = g.people[id]; if (p.fake && !g.freed.length) R.name(g, id, p.soul); else R.refuse(g, id); } assert.equal(g.alone, 0); R.startNight(g); while (g.phase === 'night') R.refuse(g, R.visitor(g)); assert.equal(g.phase, 'day'); }
});
test('the last night counts who is on the handle, and what you can choose at the end of it', () => {
  for (const s of seeds.slice(0, 300)) play(s, { gate: (g, id) => { const p = g.people[id]; if (p.fake && s % 2) R.name(g, id, p.soul); return true; }, last: (g) => {
    const w = R.winch(g), people = R.housed(g).filter((i) => !g.people[i].fake).length; assert.equal(w.below.length + g.freed.length, 7); assert.equal(w.hands, people + g.freed.length); assert.equal(w.drag, R.housed(g).length - people);
    assert.deepEqual(R.ways(g, w.below), ['home', 'shift']); assert.deepEqual(R.ways({ freed: [] }, w.below.slice(0, 3)), ['again']); assert.deepEqual(R.ways({ freed: ['goa'] }, ['cork', 'cape', 'manila']), ['below', 'shift', 'street']);
    assert.ok(R.decide(g, w.below, 'home')); assert.equal(R.decide(g, w.below, 'home'), false); return true;
  } });
});
