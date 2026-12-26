import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { VOICES, spoken, key } from './voices.js';
import { LOG, PAPERS, RADIO, NIGHT, SEVENTH, MEN, WAY, ENDING, called, manOf } from './story.js';
import { CAST, EPILOGUE } from './cast.js';
import { NIGHTS, SOULS, ENDS } from './rules.js';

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
test('the seven men are the ones in the letters, each with everything he needs to be found and named', () => {
  assert.deepEqual(SEVENTH.map((x) => x.id).sort(), [...SOULS].sort()); assert.deepEqual(Object.keys(MEN).sort(), [...SOULS].sort());
  for (const id of SOULS) { for (const k of ['thing', 'under', 'below', 'freed', 'job']) assert.ok(MEN[id][k]?.trim(), `${id} ${k}`); assert.equal(called(id), `${manOf(id).name}.`); }
  for (const id of SOULS) for (const k of ['under', 'below']) assert.ok(!manOf(id).name.split(' ').some((part) => new RegExp(`\\b${part}\\b`).test(MEN[id][k])), `${id} gives his own name away`);
});
test('every ending is written, and says what became of everybody', () => {
  assert.deepEqual(Object.keys(ENDING).sort(), [...ENDS].sort()); for (const how of ENDS) { assert.ok(ENDING[how].title); assert.equal(ENDING[how].text.length, 3); if (how !== 'again') assert.ok(WAY[how], how); }
  assert.deepEqual(Object.keys(EPILOGUE).sort(), Object.keys(CAST).sort()); for (const [id, all] of Object.entries(EPILOGUE)) for (const how of ['alive', 'lost', 'real']) assert.ok(all[how]?.trim(), `${id} ${how}`);
});
