import test from 'node:test';
import assert from 'node:assert/strict';
import { VISITORS, drawVisitor, drawOperator } from './people.js';

const record = (draw) => {
  const log = [];
  draw(new Proxy({}, { get: (_, k) => (...a) => log.push(`${String(k)}(${a})`), set: (_, k, v) => log.push(`${String(k)}=${v}`) }));
  assert.ok(!log.some((l) => /NaN|undefined/.test(l)), 'drew with a broken number or colour');
  return log.join();
};

test('each visitor looks different as a human, as an impostor and in the water', () => {
  for (const v of VISITORS) {
    const looks = ['human', 'wrong', 'true'].map((form) => record((c) => drawVisitor(c, v, 1, form, 7)));
    assert.equal(new Set(looks).size, 3, v.id);
  }
});
test('the same seed draws the same picture', () => {
  for (const v of VISITORS) assert.equal(record((c) => drawVisitor(c, v, 1, 'human', 7)), record((c) => drawVisitor(c, v, 1, 'human', 7)));
  assert.equal(record((c) => drawOperator(c, 1, 7)), record((c) => drawOperator(c, 1, 7)));
});
