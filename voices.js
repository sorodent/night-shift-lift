// Who sounds like what, and every line that has to be recorded. After changing a line, run tools/make-voices.mjs.
import { CAST, WHY, EXCUSE, HEARD, CAT, ABOUT, WATCHED, HUNGRY } from './cast.js';
import * as S from './story.js';

// `mix` blends Kokoro voices. The h* ones are Indian but muffled, so each is mixed with a clearer one, and
// `accent` turns the vowels and consonants Indian. Pitch above 1 is lighter and younger.
export const VOICES = {
  liftman: { mix: { bm_fable: 0.7, hm_psi: 0.3 }, speed: 0.92, pitch: 1.15, accent: true },
  boy: { mix: { bf_lily: 0.6, hf_beta: 0.4 }, speed: 0.9, pitch: 1.38, accent: true },
  clerk: { mix: { bm_fable: 0.45, hm_omega: 0.55 }, speed: 0.92, pitch: 1.26, accent: true },
  fisher: { mix: { hf_alpha: 0.5, bf_emma: 0.5 }, speed: 0.98, pitch: 1, accent: true },
  bride: { mix: { bf_lily: 0.5, hf_beta: 0.5 }, speed: 0.86, pitch: 1.1, accent: true },
  doctor: { mix: { bf_emma: 1 }, speed: 0.98, pitch: 0.98, accent: true },
  constable: { mix: { am_puck: 0.6, hm_omega: 0.4 }, speed: 0.98, pitch: 1.12, accent: true },
  ustad: { mix: { am_santa: 0.8, hm_omega: 0.2 }, speed: 0.92, pitch: 1, accent: true },
  rosy: { mix: { bf_lily: 0.7, af_nicole: 0.3 }, speed: 0.95, pitch: 1.05 },
  ganpat: { mix: { am_puck: 0.7, bm_fable: 0.3 }, speed: 0.95, pitch: 1.32, accent: true },
  aaji: { mix: { hf_alpha: 0.5, bf_emma: 0.5 }, speed: 0.82, pitch: 1.14, accent: true, old: true },
  radio: { mix: { bm_fable: 1 }, speed: 0.98, pitch: 1.2, radio: true },
  anchor: { mix: { bf_lily: 0.5, bf_emma: 0.5 }, speed: 0.93, pitch: 1.04, set: true },
  caller: { mix: { af_nicole: 0.6, bf_lily: 0.4 }, speed: 0.9, pitch: 1.12, radio: true },
  reader: { mix: { bm_fable: 0.6, am_santa: 0.4 }, speed: 0.96, pitch: 1.08 },
};

export const spoken = () => {
  const out = [], add = (who, ...lines) => { for (const l of lines.flat(9)) out.push([who, l]); };
  for (const [id, c] of Object.entries(CAST)) {
    add(id, c.hello, c.why, c.fine, c.slip, c.day, c.sent, Object.values(EXCUSE), Object.values(HEARD), WATCHED[id], HUNGRY);
    if (!c.q.startsWith('(')) add('liftman', c.q);
    add('liftman', c.floats, Object.values(ABOUT[id]));
  }
  add('aaji', Object.values(CAT));
  add('liftman', WHY, S.INTRO, Object.values(S.NIGHT).map((n) => n[1]), S.RADIO.flat().map((r) => r.aside), S.SEVEN, S.LOST, S.LAST, S.BED, Object.values(S.NEWS), S.TAKEN, S.ALONE);
  add('liftman', S.NOSTATION, S.VIEW.flat().map((v) => v.say), Object.values(S.DONE), Object.values(S.EVENT).map(([a, b]) => [a, b.held, b.lost]));
  add('caller', S.CALLS); add('anchor', S.TV);
  add('radio', S.RADIO.flat().map((r) => r.say));
  for (const p of [...S.LOG, ...S.PAPERS]) add(p.by, p.text);
  return out;
};
export const key = (who, line) => `${who}/${line}`;
