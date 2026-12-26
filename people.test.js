import test from 'node:test';
import assert from 'node:assert/strict';
import { VISITORS, drawVisitor, drawOperator, drawFace, MOODS } from './people.js';
import { CAST } from './cast.js';

const record = (draw) => {
  const log = [];
  draw(new Proxy({}, { get: (_, k) => (...a) => log.push(`${String(k)}(${a})`), set: (_, k, v) => log.push(`${String(k)}=${v}`) }));
  assert.ok(!log.some((l) => /NaN|undefined/.test(l)), 'drew with a broken number or colour');
  return log.join();
};
const looks = [{}, { truth: true }, { drip: true }, ...['eyes', 'teeth', 'hands', 'breath'].map((k) => ({ [k]: 'ok' })), ...['eyes', 'teeth', 'hands'].map((k) => ({ [k]: 'bad' }))];

test('every sign can be seen on every visitor', () => {
  for (const id of Object.keys(VISITORS)) assert.equal(new Set(looks.map((s) => record((c) => drawVisitor(c, id, 1, s, 7)))).size, looks.length, id);
});
test('the same seed draws the same picture', () => {
  for (const id of Object.keys(VISITORS)) assert.equal(record((c) => drawVisitor(c, id, 1, {}, 7)), record((c) => drawVisitor(c, id, 1, {}, 7)));
  assert.equal(record((c) => drawOperator(c, 1, 7)), record((c) => drawOperator(c, 1, 7)));
});
test('everyone who can be drawn has a full script', () => {
  assert.deepEqual(Object.keys(CAST).sort(), Object.keys(VISITORS).sort());
  for (const c of Object.values(CAST)) for (const k of ['name', 'short', 'book', 'hello', 'why', 'q', 'fine', 'slip', 'sent', 'floats']) assert.ok(c[k]?.length, `${c.name} ${k}`);
});
test('the liftman wears every feeling differently', () => {
  const faces = Object.keys(MOODS).map((m) => record((c) => drawFace(c, 1, m, 7))); assert.equal(new Set(faces).size, faces.length);
});
