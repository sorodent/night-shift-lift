import test from 'node:test';
import assert from 'node:assert/strict';
import { VISITORS, drawVisitor, drawOperator, drawFace, MOODS } from './people.js';
import { CAST } from './cast.js';
import { STAMPS, drawLetter } from './post.js';
import { SEVENTH } from './story.js';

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
test('every letter can be matched to its owner, and says what they say it says', () => {
  const plain = (x) => x.normalize('NFD').replace(/[^a-z ]/gi, '').toUpperCase(), all = Object.values(CAST);
  for (const c of all) {
    const l = c.letter, owners = all.filter((o) => plain(o.from).startsWith(plain(l.city))); assert.deepEqual(owners, [c], l.city);
    assert.ok(STAMPS[l.stamp], l.stamp); assert.ok(l.text.join(' ').includes(l.glimpse), l.glimpse); assert.notEqual(l.glad, l.wrong); assert.ok(l.back);
  }
  assert.equal(new Set(all.map((c) => c.letter.stamp)).size, all.length); assert.equal(new Set(SEVENTH.map((x) => x.name)).size, 7);
});
test('every letter is drawn, and an opened one looks opened', () => {
  const seen = new Set(); for (const l of [...Object.values(CAST).map((c) => c.letter), ...SEVENTH]) for (const [x, side] of [[l, 'front'], [l, 'back'], [{ ...l, opened: true }, 'back'], ...(l.glimpse ? [[l, 'inside']] : [])]) seen.add(record((c) => drawLetter(c, 7, x, side)));
  assert.equal(seen.size, 10 * 4 + 7 + 2);
});
