import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP, LIFT } from './places.js';
import { JOBS, FLOORS } from './rules.js';
import { TASKS } from './tasks.js';
import { STOPS } from './boat.js';
import { TV, CALLS, VIEW, NEWSPAPER, DONE, EVENT, TASK, FOUND, COUNT, BOAT } from './story.js';
import { CAST, TRACE, RESCUE, DISHES } from './cast.js';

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
test('every task and the boat have one place, and words for whatever happens', () => {
  const spots = Object.values(MAP).flatMap((r) => Object.keys(r.spots)); for (const id of [...TASKS, 'boat']) assert.equal(spots.filter((x) => x === id).length, 1, id);
  for (const id of TASKS) { assert.ok(TASK[id].name && TASK[id].how, id); if (id === 'dish') for (const k of ['joy', 'flat', 'kind', 'burnt', 'stir']) assert.ok(TASK.dish[k], k); else assert.ok((id === 'dial' ? COUNT[1] && COUNT[2] : TASK[id].win) && TASK[id].lose, id); }
  for (const at of STOPS) if (at !== 'train') assert.ok(FOUND[at], at); for (const k of ['home', 'empty', 'tide', 'sunk']) assert.ok(BOAT[k], k); assert.ok(COUNT[1] && COUNT[2]); for (const id of Object.keys(CAST)) assert.ok(TRACE[id].fake && TRACE[id].real && RESCUE[id] && DISHES[id], id);
});
test('there is something new to find on both days, and each disaster is warned of', () => {
  for (const list of [TV, CALLS, VIEW, NEWSPAPER]) assert.equal(list.length, 2);
  const told = (d) => [JSON.stringify(NEWSPAPER[d]), TV[d].join(' '), VIEW[d].map((v) => v.say).join(' ')];
  for (const text of told(0)) assert.match(text, /door/i); for (const text of told(1)) assert.match(text, /generator|dark/i);
  assert.deepEqual(Object.keys(EVENT), ['surge', 'blackout']);
});
