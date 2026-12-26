import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { VOICES, spoken, key } from './voices.js';
import { LOG, PAPERS, RADIO, NIGHT } from './story.js';
import { NIGHTS } from './rules.js';

test('every spoken line is recorded, and nothing else is', () => {
  const index = JSON.parse(readFileSync(new URL('voice/index.json', import.meta.url))), want = new Set(spoken().map((x) => key(...x)));
  assert.deepEqual(Object.keys(index).filter((k) => !want.has(k)), []); assert.deepEqual([...want].filter((k) => !index[k]), []);
  const size = statSync(new URL('voice/clips.bin', import.meta.url)).size; for (const [k, [at, long]] of Object.entries(index)) assert.ok(long > 1500 && at + long <= size, k);
});
test('everybody has a voice of their own', () => {
  for (const [who, line] of spoken()) { assert.ok(VOICES[who], who); assert.ok(line?.trim(), who); }
  assert.equal(new Set(Object.values(VOICES).map((v) => JSON.stringify([v.mix, v.pitch]))).size, Object.keys(VOICES).length);
});
test('every night and morning has its story', () => {
  assert.equal(LOG.length, NIGHTS); assert.equal(RADIO.length, NIGHTS - 1); for (let n = 2; n <= NIGHTS; n++) assert.ok(NIGHT[n]);
  assert.ok(PAPERS.length >= 2 * (NIGHTS - 1)); assert.equal(new Set([...LOG, ...PAPERS].map((p) => p.id)).size, LOG.length + PAPERS.length);
});
