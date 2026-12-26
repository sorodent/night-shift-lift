// Who sounds like what, and every line that has to be recorded. After changing a line, run tools/make-voices.mjs.
import { CAST, WHY, EXCUSE, HEARD, CAT, ABOUT } from './cast.js';
import * as S from './story.js';

// `mix` blends Kokoro voices. Pitch below 1 is a bigger, older throat. `accent` turns the vowels and consonants Indian.
export const VOICES = {
  liftman: { mix: { hm_psi: 1 }, speed: 0.98, pitch: 0.86, accent: true },
  boy: { mix: { hf_beta: 1 }, speed: 0.88, pitch: 1.27, accent: true },
  clerk: { mix: { hm_psi: 0.6, bm_fable: 0.4 }, speed: 0.92, pitch: 1.02, accent: true },
  fisher: { mix: { hf_alpha: 1 }, speed: 0.92, pitch: 0.88, accent: true },
  bride: { mix: { hf_beta: 0.8, af_nicole: 0.2 }, speed: 0.8, pitch: 1.02, accent: true },
  doctor: { mix: { bf_emma: 0.7, hf_alpha: 0.3 }, speed: 0.92, pitch: 0.9, accent: true },
  constable: { mix: { hm_omega: 1 }, speed: 0.95, pitch: 0.86, accent: true },
  ustad: { mix: { am_santa: 0.5, hm_omega: 0.5 }, speed: 0.8, pitch: 0.94, accent: true },
  rosy: { mix: { bf_lily: 0.8, af_nicole: 0.2 }, speed: 0.84, pitch: 0.93 },
  ganpat: { mix: { hm_omega: 0.7, am_puck: 0.3 }, speed: 0.98, pitch: 1.1, accent: true },
  aaji: { mix: { hf_alpha: 0.6, bf_lily: 0.4 }, speed: 0.76, pitch: 0.97, accent: true, old: true },
  radio: { mix: { bm_fable: 1 }, speed: 0.92, pitch: 0.98, radio: true },
  reader: { mix: { bm_fable: 0.6, am_santa: 0.4 }, speed: 0.88, pitch: 0.92 },
};

export const spoken = () => {
  const out = [], add = (who, ...lines) => { for (const l of lines.flat(9)) out.push([who, l]); };
  for (const [id, c] of Object.entries(CAST)) {
    add(id, c.hello, c.why, c.fine, c.slip, c.day, c.sent, Object.values(EXCUSE), Object.values(HEARD));
    if (!c.q.startsWith('(')) add('liftman', c.q);
    add('liftman', c.floats, Object.values(ABOUT[id]));
  }
  add('aaji', Object.values(CAT));
  add('liftman', WHY, S.INTRO, Object.values(S.NIGHT).map((n) => n[1]), S.RADIO.flat().map((r) => r.aside), S.SEVEN, S.LOST, S.LAST, S.BED, Object.values(S.NEWS), S.TAKEN, S.ALONE);
  add('radio', S.RADIO.flat().map((r) => r.say));
  for (const p of [...S.LOG, ...S.PAPERS]) add(p.by, p.text);
  return out;
};
export const key = (who, line) => `${who}/${line}`;
