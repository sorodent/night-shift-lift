// Who sounds like what, and every line that has to be recorded. After changing a line, run tools/make-voices.mjs.
import { CAST, WHY, EXCUSE, HEARD, CAT, ABOUT, WATCHED, HUNGRY, PRESS, PRESSED, SULK, NOT_MINE, ALL_MINE, OPENED, DISHES, FLAT, KIND, TRACE, RESCUE } from './cast.js';
import * as S from './story.js';

// `mix` blends Kokoro voices. Pitch above 1 is lighter and younger.
export const VOICES = {
  liftman: { mix: { bm_fable: 0.7, am_santa: 0.3 }, speed: 0.93, pitch: 1.1 },
  boy: { mix: { bf_lily: 1 }, speed: 0.92, pitch: 1.36 },
  clerk: { mix: { bm_fable: 1 }, speed: 0.9, pitch: 1.24 },
  fisher: { mix: { bf_emma: 0.7, bf_lily: 0.3 }, speed: 1, pitch: 1.08 },
  bride: { mix: { bf_lily: 0.6, af_nicole: 0.4 }, speed: 0.9, pitch: 1.14 },
  doctor: { mix: { bf_emma: 1 }, speed: 0.98, pitch: 0.97 },
  constable: { mix: { am_puck: 1 }, speed: 0.98, pitch: 1.12 },
  musician: { mix: { am_santa: 1 }, speed: 0.9, pitch: 0.96 },
  actress: { mix: { bf_lily: 0.7, af_nicole: 0.3 }, speed: 0.95, pitch: 1 },
  porter: { mix: { am_puck: 0.6, bm_fable: 0.4 }, speed: 0.98, pitch: 1.3 },
  granny: { mix: { bf_emma: 0.6, bf_lily: 0.4 }, speed: 0.82, pitch: 1.16, old: true },
  radio: { mix: { bm_fable: 1 }, speed: 0.98, pitch: 1.16, radio: true },
  anchor: { mix: { bf_lily: 0.5, bf_emma: 0.5 }, speed: 0.93, pitch: 1.04, set: true },
  caller: { mix: { af_nicole: 0.6, bf_lily: 0.4 }, speed: 0.9, pitch: 1.12, radio: true },
  reader: { mix: { bm_fable: 0.6, am_santa: 0.4 }, speed: 0.96, pitch: 1.04 },
};

export const spoken = () => {
  const out = [], add = (who, ...lines) => { for (const l of lines.flat(9)) out.push([who, l]); };
  for (const [id, c] of Object.entries(CAST)) {
    add(id, c.hello, c.why, c.fine, c.slip, c.day, c.sent, Object.values(EXCUSE), Object.values(HEARD), WATCHED[id], HUNGRY, SULK, Object.values(PRESSED[id]), NOT_MINE, ALL_MINE, OPENED, c.letter.glad, c.letter.wrong, DISHES[id].joy, FLAT, KIND);
    add('reader', c.letter.text);
    if (!c.q.startsWith('(')) add('liftman', c.q);
    add('liftman', c.floats, Object.values(ABOUT[id]), Object.values(TRACE[id]), RESCUE[id]);
  }
  add('granny', Object.values(CAT));
  add('liftman', WHY, PRESS, S.INTRO, Object.values(S.NIGHT).map((n) => n[1]), S.RADIO.flat().map((r) => r.aside), S.SEVEN, S.LOST, S.LAST, S.BED, Object.values(S.NEWS), S.TAKEN, S.ALONE, S.SACK, S.UP, Object.values(S.HOOK));
  add('liftman', S.NOSTATION, S.VIEW.flat().map((v) => v.say), Object.values(S.DONE), Object.values(S.EVENT).map(([a, b]) => [a, b.held, b.lost]));
  add('liftman', Object.values(S.TASK).map((x) => [x.win ?? [], x.lose ?? [], x.locked ?? []]), S.BOAT.home, S.BOAT.empty, S.BOAT.tide, S.BOAT.sunk, Object.values(S.FOUND));
  add('caller', S.CALLS, Object.values(S.COUNT)); add('anchor', S.TV);
  add('radio', S.RADIO.flat().map((r) => r.say));
  for (const p of [...S.LOG, ...S.PAPERS, ...S.SEVENTH]) add(p.by, p.text);
  return out;
};
export const key = (who, line) => `${who}/${line}`;
