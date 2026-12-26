import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from './rules.js';
import { CAST } from './cast.js';

const ids = Object.keys(CAST), seeds = Array.from({ length: 1500 }, (_, i) => i * 7919 + 3);
const play = (seed, { gate, day = () => {} }) => {
  const g = R.newGame(seed, ids);
  for (let guard = 0; g.phase !== 'over'; guard++) {
    assert.ok(guard < 200, 'the game never ended');
    if (g.phase === 'night') {
      const id = R.visitor(g), f = R.openFloors(g).filter((x) => R.hasRoom(g, x)).sort((a, b) => R.housed(g, a).length - R.housed(g, b).length)[0];
      if (f && gate(g, id)) assert.ok(R.admit(g, id, f)); else assert.ok(R.refuse(g, id));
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
const saved = (g) => (g.over === 'seven' ? R.housed(g).filter((id) => !g.people[id].fake).length : 0);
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
  assert.deepEqual([...seen].sort(), ['alone', 'seven', 'taken']);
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
test('the post brings a letter for a guest, one for somebody else and one for the seventh floor', () => {
  for (const s of seeds.slice(0, 300)) { const g = firstDay(s); if (g.phase !== 'day') continue; const [a, b, c] = g.mail; assert.equal(g.people[a.to].status, 'in'); assert.notEqual(g.people[b.to].status, 'in'); assert.equal(c.to, 'seven'); R.startNight(g); while (g.phase === 'night') R.refuse(g, R.visitor(g)); if (g.phase === 'day') { const to = g.mail.filter((m) => m.to !== 'seven').map((m) => m.to); assert.equal(new Set(to).size, to.length); } }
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
    if (a.kills.length) { kept++; assert.equal(b.kills.length, a.kills.length - 1); assert.ok(b.report.some((r) => r.kind === 'kept')); } else assert.ok(!b.report.some((r) => r.kind === 'kept')); assert.equal(b.guard, false);
  }
  assert.ok(kept > 50);
});
