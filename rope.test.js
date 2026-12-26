import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './rope.js';
import { SOULS } from './rules.js';
import { rng } from './paint.js';

const DT = 1 / 30;
// Someone who needs seven seconds to know each voice, and lets go when the rope complains or a wave is here.
const careful = (s) => s.strain < 0.85 && !T.swell(s) && !(T.wary(s) && s.wave < 0.35);
const wind = (seed, with_, bot = careful, name = (s) => T.caller(s)) => {
  const s = T.newRope(rng(seed), { below: SOULS, hands: 4, drag: 0, ...with_ }); let wait = 0;
  for (let t = 0; !s.over; t += DT) { assert.ok(t < 900, 'it never ends'); if (s.mode === 'call' && (wait += DT) > 7) { wait = 0; T.call(s, name(s)); } T.step(s, DT, bot(s)); assert.ok(s.height >= 0 && s.strain >= 0 && s.strain <= 1); }
  return s;
};
const average = (with_, bot) => Array.from({ length: 30 }, (_, i) => wind(i + 1, with_, bot).up.length).reduce((a, b) => a + b) / 30;

test('it always ends, and nobody comes up twice', () => {
  for (let i = 1; i < 40; i++) { const s = wind(i, { hands: i % 9, drag: i % 3 }); assert.equal(new Set([...s.up, ...s.line]).size, 7); assert.equal(s.up.length + s.line.length, 7); assert.equal(s.over, s.line.length ? 'water' : 'all'); }
});
test('hands on the handle decide how many come up', () => {
  const by = [0, 1, 2, 4, 8].map((hands) => average({ hands })); console.log(`# men brought up with 0, 1, 2, 4 and 8 helpers: ${by.map((x) => x.toFixed(1)).join(', ')}`);
  for (let i = 1; i < by.length; i++) assert.ok(by[i] >= by[i - 1]); assert.ok(by[0] < 4); assert.ok(by[3] > 6.5); assert.ok(average({ hands: 2, drag: 2 }) < by[2]);
});
test('holding on through everything brings up nobody, and neither does doing nothing', () => { for (const bot of [() => true, () => false]) assert.equal(average({}, bot), 0); });
test('a wrong name costs water, and does not put him on the rope', () => {
  const s = T.newRope(rng(3), { below: SOULS, hands: 4, drag: 0 }), was = s.water, wrong = SOULS.find((x) => x !== T.caller(s)); assert.equal(T.call(s, wrong), 'wrong'); assert.ok(s.water > was); assert.equal(s.mode, 'call'); T.step(s, 1, true); assert.equal(s.height, 0);
  assert.equal(T.call(s, T.caller(s)), 'right'); assert.equal(s.mode, 'haul'); assert.equal(T.call(s, T.caller(s)), null); assert.equal(wind(2, {}, careful, (x) => SOULS.find((y) => y !== T.caller(x))).up.length, 0);
});
test('you know the voice of a man whose letter you sent up, and with nobody below there is nothing to do', () => {
  const s = T.newRope(rng(5), { below: SOULS, hands: 4, drag: 0, sure: SOULS }); assert.equal(s.mode, 'haul'); assert.equal(T.newRope(rng(5), { below: [], hands: 4, drag: 0 }).over, 'all');
});
