// The rules, with no drawing and no words. A game is plain data, so it can be saved as it is.
import { TASKS } from './tasks.js';

export const FLOORS = [1, 2, 3, 4], ROOMS = 2, NIGHTS = 3, PATIENCE = 3, HOURS = 6, FOOD = 8, RINGS = 2, UP = 2, ROW = 2;
// Work you can do by day: the hours it takes. A check on a guest takes one hour.
export const JOBS = { bags: 2, generator: 2, cook: 1 };
export const CHECKS = ['eyes', 'teeth', 'hands', 'breath']; // learned in this order
const VISITS = [3, 4, 3];
// How each person thanks you for a letter that arrives unopened.
export const GIFTS = { boy: 'hours', clerk: 'hours', doctor: 'hours', fisher: 'food', bride: 'food', porter: 'food', granny: 'food', constable: 'rings', musician: 'rings', actress: 'rings' };
const WORTH = { hours: 2, food: 3, rings: 1 };

const roll = (g) => { g.seed = (g.seed * 48271) % 2147483647; return g.seed / 2147483647; };
const pick = (g, list) => list[Math.floor(roll(g) * list.length)];
const shuffle = (g, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(roll(g) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const newGame = (seed, ids) => {
  const g = { seed: (Math.abs(Math.floor(seed)) % 2147483646) + 1, night: 1, phase: 'night', known: 2, flood: 0, hours: 0, food: FOOD, rings: RINGS, mail: [], up: [], guard: 0, done: {}, event: null, wrong: 0, alone: 0, over: null, report: [], kills: [], cat: null, people: {}, nights: [], queue: [] };
  roll(g);
  const order = shuffle(g, ids); let from = 0;
  const extra = pick(g, [1, 2]);
  VISITS.forEach((n, i) => {
    const here = order.slice(from, from += n), fakes = shuffle(g, here).slice(0, [1, 1, 1][i] + (i === extra ? 1 : 0)), still = pick(g, here);
    g.nights.push(here);
    for (const id of here) {
      const fake = fakes.includes(id), signs = [];
      if (fake) { // always one sign that can be found on the night they arrive
        signs.push(pick(g, CHECKS.slice(0, 2 + i)));
        signs.push(...shuffle(g, [...CHECKS, 'drip', 'story'].filter((s) => s !== signs[0])).slice(0, roll(g) < 0.5 ? 1 : 2));
      } else if (roll(g) < 0.35) signs.push(pick(g, CHECKS));
      g.people[id] = { fake, signs, still: id === still, status: 'coming', floor: 0, night: i + 1, patience: PATIENCE, asked: [], seen: {} };
    }
  });
  g.queue = [...g.nights[0]]; const all = shuffle(g, TASKS); g.plan = [all.slice(0, 3), all.slice(3)];
  return g;
};

export const visitor = (g) => (g.phase === 'night' ? g.queue[0] : undefined);
export const housed = (g, floor) => Object.keys(g.people).filter((id) => g.people[id].status === 'in' && (floor === undefined || g.people[id].floor === floor));
export const openFloors = (g) => FLOORS.filter((f) => f > g.flood);
export const hasRoom = (g, floor) => openFloors(g).includes(floor) && housed(g, floor).length < ROOMS;
export const knownChecks = (g) => CHECKS.slice(0, g.known);
export const wet = (g) => housed(g).filter((id) => g.people[id].floor <= g.flood);
const humans = (g) => housed(g).filter((id) => !g.people[id].fake);

export const ask = (g, id, what) => {
  const p = g.people[id];
  if (visitor(g) !== id || p.patience < 1 || p.asked.includes(what)) return null;
  p.patience--; p.asked.push(what);
  if (what !== 'test' || !p.signs.includes('story')) return 'fine';
  p.slipped = true; return 'slip';
};
// Accusing them. An impostor only cracks if you have already caught something wrong. Anyone else is hurt by it, and an
// impostor you have nothing on will act just as hurt.
export const canPress = (g, id) => { const p = g.people[id]; return visitor(g) === id && p.patience > 0 && !p.pressed && p.asked.length + Object.keys(p.seen).length > 0; };
export const press = (g, id) => {
  if (!canPress(g, id)) return null; const p = g.people[id]; p.patience--;
  return (p.pressed = p.fake && (p.slipped || Object.values(p.seen).includes('bad')) ? 'crack' : 'hurt');
};

export const check = (g, id, sign) => {
  const p = g.people[id];
  if (sign in p.seen || !knownChecks(g).includes(sign)) return null;
  if (visitor(g) === id) { if (p.patience < 1) return null; p.patience--; }
  else if (g.phase === 'day' && p.status === 'in') { if (g.hours < 1) return null; g.hours--; }
  else return null;
  return (p.seen[sign] = p.signs.includes(sign) ? 'bad' : 'ok');
};

const next = (g) => { g.queue.shift(); if (!g.queue.length) endNight(g); };
export const admit = (g, id, floor) => {
  if (visitor(g) !== id || !hasRoom(g, floor)) return false;
  Object.assign(g.people[id], { status: 'in', floor }); next(g); return true;
};
// A life ring saves a real person who is turned away. There are only a few, and an impostor will take one too.
export const refuse = (g, id, ring = false) => {
  if (visitor(g) !== id || (ring && g.rings < 1)) return false;
  const p = g.people[id]; if (ring) { g.rings--; p.ring = true; } p.status = ring && !p.fake ? 'safe' : 'refused'; next(g); return true;
};
// Calling someone back as they leave. It works once, and they will answer nothing more.
export const recall = (g, id) => { const p = g.people[id]; if (visitor(g) !== id || p.called) return false; p.called = true; p.patience = 0; return true; };

const endNight = (g) => {
  g.report = []; g.kills = [];
  const company = humans(g).length;
  for (const id of shuffle(g, housed(g).filter((i) => g.people[i].fake))) {
    const at = g.people[id].floor, guarded = (f) => (g.locked === f && at !== f) || housed(g, f).some((i) => i === 'constable' && !g.people[i].fake);
    const prey = humans(g).filter((i) => !guarded(g.people[i].floor)), far = (i) => Math.abs(g.people[i].floor - at);
    if (!prey.length) continue;
    const reach = Math.max(1, Math.min(...prey.map(far))), victim = pick(g, prey.filter((i) => far(i) <= reach)), p = g.people[victim];
    if (g.guard) { g.guard--; if (!g.report.some((r) => r.kind === 'kept')) g.report.push({ kind: 'kept' }); continue; }
    p.status = 'killed'; g.kills.push({ victim, floor: p.floor, from: at }); g.report.push({ kind: 'killed', id: victim, floor: p.floor });
  }
  g.guard = 0; g.locked = null; g.extra = 0;
  if (g.nights[g.night - 1].some((id) => g.people[id].status === 'safe')) g.report.push({ kind: 'safe' });
  if (g.nights[g.night - 1].some((id) => g.people[id].ring && g.people[id].fake)) g.report.push({ kind: 'ring' });
  for (const id of g.nights[g.night - 1]) if (g.people[id].status === 'refused') {
    if (!g.people[id].fake) g.report.push({ kind: 'floats', id }); else if (!g.report.some((r) => r.kind === 'prints')) g.report.push({ kind: 'prints' });
  }
  if (!g.kills.length) g.report.unshift({ kind: 'quiet' });
  const fakes = housed(g).filter((i) => g.people[i].fake);
  if (!humans(g).length && fakes.length) { g.over = 'taken'; g.phase = 'over'; return; }
  if (!company) { g.alone++; if (g.alone > 1) { g.over = 'alone'; g.phase = 'over'; return; } g.report.push({ kind: 'alone' }); }
  // The cat knows. If she is not who she says, neither is the cat.
  const bad = [...new Set(fakes.map((i) => g.people[i].floor))], good = [...new Set(humans(g).map((i) => g.people[i].floor))].filter((f) => !bad.includes(f)), granny = g.people.granny;
  const avoids = granny?.fake ? good : bad;
  g.cat = avoids.length ? pick(g, avoids) : null;
  if (g.night === NIGHTS) { g.over = 'seven'; g.phase = 'over'; return; }
  g.phase = 'day'; g.known = Math.min(CHECKS.length, g.known + 1);
  if (g.night === 2) g.flood = 1;
  g.hours = Math.max(3, HOURS - g.wrong + (g.people.doctor?.status === 'in' ? 1 : 0)); g.done = {}; sortPost(g);
};

// The morning's post: one letter for somebody inside, one for somebody who is not, and one for the seventh floor.
const sortPost = (g) => {
  const waiting = (list) => list.filter((id) => !g.people[id].mail && g.people[id].night <= g.night + 1), add = (list) => { if (!list.length) return; const to = pick(g, list); g.people[to].mail = true; g.mail.push({ to, opened: false }); };
  add(waiting(housed(g))); add(waiting(Object.keys(g.people).filter((id) => g.people[id].status !== 'in'))); g.mail.push({ to: 'seven', n: g.night, opened: true });
};
// Handing somebody a letter. Someone real wants only their own, and notices if it has been opened. An impostor takes
// anything, and cannot say what is in it.
export const canGive = (g, i) => g.phase === 'day' && g.hours > 0 && !!g.mail[i] && g.mail[i].to !== 'seven';
export const give = (g, i, id) => {
  const p = g.people[id]; if (!canGive(g, i) || p.status !== 'in') return null;
  const { to, opened } = g.mail[i], how = p.fake ? (to === id ? 'wrong' : 'all') : to !== id ? 'not' : opened ? 'opened' : 'glad';
  g.hours--; if (how !== 'not') g.mail.splice(i, 1); if (how === 'glad') g[GIFTS[id]] += WORTH[GIFTS[id]];
  (p.letters ??= []).push({ to, how }); return how;
};
// Sending a letter up to the seventh floor. For each one, whoever is up there will keep one person safe that night.
export const canSendUp = (g, i) => g.phase === 'day' && g.hours >= UP && g.mail[i]?.to === 'seven';
export const sendUp = (g, i) => { if (!canSendUp(g, i)) return false; g.hours -= UP; g.guard++; g.up.push(g.mail.splice(i, 1)[0].n); return true; };

const direction = (k) => (k.from > k.floor ? 'above' : k.from < k.floor ? 'below' : 'same');
// What someone says they heard last night. People tell the truth if they were near enough; the others do not.
export const testimony = (g, id) => {
  const p = g.people[id], near = g.kills.filter((k) => id === 'musician' || Math.abs(k.floor - p.floor) <= 1);
  if (p.night > g.night || !near.length || p.pressed === 'hurt') return null;
  const k = near[0], truth = direction(k);
  if (!p.fake) return { victim: k.victim, heard: truth };
  const lies = ['same', 'above', 'below'].filter((d) => d !== truth && !(d === 'above' && k.floor === 4) && !(d === 'below' && k.floor === 1));
  return { victim: k.victim, heard: lies[(id.length + g.night) % lies.length] };
};

export const move = (g, id, floor) => {
  if (g.phase !== 'day' || g.people[id].status !== 'in' || g.people[id].floor === floor || !hasRoom(g, floor)) return false;
  g.people[id].floor = floor; return true;
};
export const evict = (g, id) => {
  if (g.phase !== 'day' || g.people[id].status !== 'in') return false;
  g.people[id].status = 'sent'; if (!g.people[id].fake) g.wrong++; return true;
};
export const canDo = (g, job) => g.phase === 'day' && !g.done[job] && g.hours >= JOBS[job] && (job !== 'cook' || (housed(g).length > 0 && g.food >= housed(g).length));
export const work = (g, job) => {
  if (!canDo(g, job)) return false;
  g.hours -= JOBS[job]; g.done[job] = true; if (job === 'cook') g.food -= housed(g).length; return true;
};
// Each night something hits the hotel. The paper, the television and the terrace all warn of it the day before.
const EVENTS = { 2: ['surge', 'bags'], 3: ['blackout', 'generator'] };
export const startNight = (g) => {
  if (g.phase !== 'day' || wet(g).length) return false;
  g.night++; g.phase = 'night'; g.queue = [...g.nights[g.night - 1]];
  const [kind, job] = EVENTS[g.night]; g.event = { kind, held: !!g.done[job] };
  if (!g.event.held && kind === 'surge') g.food = Math.max(0, g.food - 6);
  if (!g.event.held && kind === 'blackout') for (const id of g.queue) g.people[id].patience = PATIENCE - 1;
  if (g.matches) { g.matches = false; g.extra = 1; for (const id of g.queue) g.people[id].patience++; }
  return true;
};

// ---------- playing by day ----------
// Three of the six are on offer each day, and each takes an hour, won or lost. Two of them need company.
export const today = (g) => (g.phase === 'day' ? g.plan[g.night - 1] : []);
export const canPlay = (g, id) => today(g).includes(id) && !g.done[id] && g.hours > 0 && (!['carrom', 'dish'].includes(id) || housed(g).length > 0);
export const begin = (g, id) => { if (!canPlay(g, id)) return false; g.hours--; g.done[id] = true; return true; };
// What came of it. Playing carrom shows you their hands. A favourite dish is something no impostor can recognise.
export const finish = (g, id, { win, got = 0 }, who) => {
  const p = g.people[who];
  if (id === 'fish') { g.food += got; return got; }
  if (id === 'dish') return (p.dish = !win ? 'kind' : p.fake ? 'flat' : 'joy');
  if (!win) return null;
  if (id === 'carrom') { const sign = ['hands', ...CHECKS].find((c) => !(c in p.seen)); if (!sign) return null; p.seen[sign] = p.signs.includes(sign) ? 'bad' : 'ok'; return sign; }
  if (id === 'dial') return (g.told = { night: g.night + 1, n: g.nights[g.night].filter((i) => g.people[i].fake).length }).n;
  if (id === 'cat') { g.rings++; return 'ring'; }
  return 'wires';
};
// With the lift mended you can lock one floor for the night. Nothing gets in from another floor.
export const lock = (g, floor) => { if (g.phase !== 'day' || !openFloors(g).includes(floor)) return false; g.locked = floor; return true; };

// Taking the boat out. If it goes over you lose what you found. If the tide brings you in, you lose the rest of the day.
export const canRow = (g) => g.phase === 'day' && !g.done.boat && g.hours >= ROW;
export const row = (g) => { if (!canRow(g)) return false; g.hours -= ROW; g.done.boat = true; return true; };
export const land = (g, how, bag) => {
  if (how === 'tide') g.hours = 0;
  return (how === 'sunk' ? [] : bag).map((at) => {
    if (at === 'grocer') { g.food += 4; return { at }; }
    if (at === 'chemist') { g.matches = true; return { at }; }
    if (at === 'post') { g.mail.push({ to: 'seven', n: g.night + 2, opened: true }); return { at }; }
    if (at === 'cinema') { const out = Object.keys(g.people).filter((id) => g.people[id].status === 'refused' && !g.people[id].fake); if (!out.length) { g.rings++; return { at }; } const id = pick(g, out); Object.assign(g.people[id], { status: 'safe', found: true }); return { at, id }; }
    const id = pick(g, g.nights[g.night]); g.people[id].trace = g.people[id].fake ? 'fake' : 'real'; return { at, id };
  });
};
