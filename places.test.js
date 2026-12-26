import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP, LIFT } from './places.js';
import { JOBS, FLOORS } from './rules.js';
import { TV, CALLS, VIEW, NEWSPAPER, DONE, EVENT } from './story.js';

test('every room can be walked to and back from', () => {
  for (const [name, room] of Object.entries(MAP)) {
    for (const [side, back] of [['left', 'right'], ['right', 'left']]) if (room[side]) { assert.equal(MAP[room[side]][back], name); assert.ok(room.spots[side]); }
    assert.ok(room.lift !== undefined || room.left || room.right, name); if (room.lift !== undefined) assert.equal(room.spots.lift[0], LIFT);
    for (const [x] of Object.values(room.spots)) assert.ok(x >= 50 && x <= 1550, `${name} ${x} is out of reach`);
  }
  assert.deepEqual(Object.values(MAP).map((r) => r.lift).filter((x) => x !== undefined).sort(), [0, ...FLOORS, 5]);
});
test('every job has a place to do it, and words for when it is done', () => {
  const spots = Object.values(MAP).flatMap((r) => Object.keys(r.spots)); for (const job of Object.keys(JOBS)) { assert.ok(spots.includes(job), job); assert.ok(DONE[job], job); }
});
test('there is something new to find on both days, and each disaster is warned of', () => {
  for (const list of [TV, CALLS, VIEW, NEWSPAPER]) assert.equal(list.length, 2);
  const told = (d) => [JSON.stringify(NEWSPAPER[d]), TV[d].join(' '), VIEW[d].map((v) => v.say).join(' ')];
  for (const text of told(0)) assert.match(text, /door/i); for (const text of told(1)) assert.match(text, /generator|dark/i);
  assert.deepEqual(Object.keys(EVENT), ['surge', 'blackout']);
});
