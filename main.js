import { VISITORS, drawVisitor, drawOperator, drawWalker, drawAnchor, drawFace } from './people.js';
import { W, H, WATER, SPOTS, DETAIL, base, canvas, street, lobby, cage, foreground, paper, glow, house, corridor, outside, flotsam, islands, ROWS } from './lobby.js';
import { rng } from './paint.js';
import { MAP, LIFT, FEET as FLOOR, SCREEN, picture, photograph, sandbags, prints } from './places.js';
import { LETTER, drawLetter } from './post.js';
import * as R from './rules.js';
import { TASKS, GAMES, PACE } from './tasks.js';
import { drawTask } from './board.js';
import * as B from './boat.js';
import { drawTrip, drawChart, rowOf } from './road.js';
import * as T from './rope.js';
import { drawPit } from './pit.js';
import { drawMan, drawThing, putMan } from './men.js';
import { drawEnding, drawPhotos, homeward, double } from './ends.js';
import { CAST, WHY, CHECK_TEXT, EXCUSE, HEARD, CAT, ABOUT, WATCHED, HUNGRY, PRESS, PRESSED, SULK, NOT_MINE, ALL_MINE, OPENED, DISHES, FLAT, KIND, TRACE, RESCUE, NOT_ME, EPILOGUE } from './cast.js';
import { INTRO, NIGHT, RADIO, LOG, PAPERS, SEVEN, LOST, LAST, BED, NEWS, TAKEN, ALONE, HOW, CALLS, NOSTATION, TV, VIEW, DONE, EVENT, NEWSPAPER, LEFT, SACK, GIFT, UP, SEVENTH, MEN, NAMING, DRY, PIT, ROPE, ASK, WAY as LASTLY, ENDING, called, manOf, TASK, COUNT, BOAT, FOUND as FINDS } from './story.js';
import { play, speak, hush, setVolume, volume, loadVoices, ambience, heartbeat, hiss } from './sound.js';

const $ = (id) => document.getElementById(id), view = $('view'), ctx = view.getContext('2d'), SAVE = 'lift-save-6', FOUND = 'lift-found', SET = 'lift-settings', ME = 'liftman';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
await document.fonts.load('20px Almendra');

// ---------- pictures ----------
const far = street(), wall = lobby(), [cageBack, cageFront] = cage(), near = foreground(), grain = paper(), rooms = house(), landing = corridor(false), seventh = corridor(true), storm = outside(), adrift = flotsam(), map = islands(), pile = sandbags(), palms = prints();
const PW = 440, PH = 560, SHARP = 2.6, FEET = 500;
const [person, pc] = canvas(PW, PH, SHARP), [truth, tc] = canvas(PW, PH, 1.4), [man, mc] = canvas(260, 440, SHARP), [scene, sc] = canvas(W, H, 0.6), [body, bc] = canvas(360, 470, 2.2), fc = $('face').getContext('2d'); $('face').width = $('face').height = 300; fc.scale(2, 2);
const small = Object.fromEntries(Object.keys(CAST).map((id) => [id, canvas(PW, PH, 0.8)]));
const r = rng(77);
const rain = Array.from({ length: 150 }, () => ({ x: 400 + r() * 640, y: r() * 760, v: 900 + r() * 700, l: 16 + r() * 34 }));
const motes = Array.from({ length: 34 }, () => ({ x: 460 + r() * 980, y: 160 + r() * 560, p: r() * 7, s: 1 + r() * 2.6 }));

let g = null, mouse = [0, 0], cam = [0, 0], zoom = 0, before = 0, lastBoil = -1, clear = 0, level = 0, carX = base(1);
// What is on the stage. `going` moves the visitor: 'in' from the street, 'lift' into the cage, 'down' into the water, the rest away from the gate.
const stage = { place: 'lobby', who: null, zoom: 0, exam: null, going: 'in', since: 0, still: false, ghosts: [], car: 1, shot: null, room: null, tv: 0, storm: 0, heat: 0, crack: -9, man: null, end: null, photo: null };
let heat = 0;
// The liftman's face: a passing feeling, and otherwise whatever suits the moment.
const mind = { mood: 'calm', until: 0 };
const feel = (mood, secs = 5) => { mind.mood = mood; mind.until = before + secs; };
const mood = () => (stage.place === 'trip' && !game.s.thing.rest && B.near(game.s) < 700 ? (B.near(game.s) < 360 ? 'afraid' : 'uneasy') : before < mind.until ? mind.mood : g?.phase === 'night' && g.event?.kind === 'blackout' && !g.event.held ? 'uneasy' : stage.heat > 0.7 ? 'afraid' : stage.heat > 0.3 ? 'uneasy' : stage.place === 'scope' || stage.place === 'post' ? 'curious' : 'calm');
// The liftman on foot. He goes `to` a place, then does `then`. `key` is the arrow being held, `on` is whether he may move.
const me = { x: LIFT, to: null, then: null, key: 0, face: 1, step: null, busy: false, on: false, view: 800 };
const scope = { at: [800, 450], to: [800, 450], seen: [], hold: 0, aim: -1 };
// The letter on the desk. `turn` goes from 0 (front) to 1 (back), `lamp` is on while you hold the letter over it.
const post = { i: 0, back: false, turn: 0, slide: 0, lamp: false, at: [0, 0], to: [0, 0], hold: 0, sides: new Map() };
// Whatever is being played by hand: a task on its board, or the boat on the road. `touch` is the pointer and the keys.
const game = { id: null, who: null, s: null, on: false, view: 0, noise: {}, done: null };
const touch = { x: 0, y: 0, used: false, down: false, tap: false, act: false, push: null, keys: new Set() };
// Slow camera moves for the menu and the opening: what is shown, where the camera goes from and to (x, y, zoom), and for how long.
const shot = (img, from, to = from, secs = 1) => ({ place: 'shot', who: null, zoom: 0, still: false, shot: { img, from, to, secs, since: before } });
const HOME = shot('outside', [800, 450, 1.03]).shot;
const set = (o) => { if (o.place) ambience(o.place === 'room' ? (o.room.startsWith('floor') ? 'floor' : 'house') : ['tv', 'post', 'game'].includes(o.place) ? 'house' : o.place === 'trip' || o.place === 'pit' ? 'road' : o.place === 'photo' ? 'seven' : o.place === 'end' ? (o.end.how === 'below' ? 'seven' : 'house') : o.place === 'scope' ? 'menu' : o.place !== 'shot' ? o.place : o.shot === HOME || o.shot.img !== 'house' ? 'menu' : 'house'); Object.assign(stage, 'zoom' in o ? { exam: null } : {}, o); document.body.classList.toggle('play', ['game', 'trip', 'pit', 'end'].includes(stage.place)); $('buttons').classList.toggle('faint', stage.still && !!stage.who && stage.going !== 'down'); lastBoil = -1; };

const looks = (id) => ({ ...(id === stage.who && stage.exam ? { [stage.exam]: g.people[id].seen[stage.exam] } : {}), drip: g.people[id].signs.includes('drip') });
const tint = (c, w, h, cool = 'rgba(70,150,170,.34)', warm = 'rgba(255,160,60,.30)') => {
  c.save(); c.globalCompositeOperation = 'source-atop'; const k = c.createLinearGradient(0, 0, w, 0); k.addColorStop(0, cool); k.addColorStop(0.5, 'rgba(50,40,90,.10)'); k.addColorStop(1, warm); c.fillStyle = k; c.fillRect(0, 0, w, h); c.restore();
};
const pose = (c, w, h, x, y, draw) => { c.clearRect(0, 0, w, h); c.save(); c.translate(x, y); draw(); c.restore(); };
const shade = (c, colour, k) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = k; c.fillStyle = colour; c.fillRect(0, 0, PW, PH); c.restore(); };
const redraw = (t, boil) => {
  const seed = 40 + boil % 3, id = stage.who;
  if (g) { fc.clearRect(0, 0, 150, 150); fc.save(); fc.translate(76, 118); fc.scale(0.86, 0.86); drawFace(fc, t, mood(), seed); fc.restore(); }
  if (id) {
    const fake = g.people[id].fake, held = (c) => { if (g.people[id].pressed === 'crack') drawThing(c, g.people[id].soul, PW / 2 - 62, FEET - VISITORS[id].hands - 4, 0.95, seed); };
    if (stage.man) for (const c of [pc, tc]) pose(c, PW, PH, PW / 2, FEET, () => drawMan(c, stage.man, t, seed));
    else {
      pose(pc, PW, PH, PW / 2, FEET, () => drawVisitor(pc, id, t, looks(id), seed)); held(pc); tint(pc, PW, PH);
      pose(tc, PW, PH, PW / 2, FEET, () => drawVisitor(tc, id, t, fake ? { truth: true } : {}, seed)); if (fake) shade(tc, '#071820', 0.45); held(tc);
    }
  }
  if (stage.place === 'lobby') pose(mc, 260, 440, 130, 425, () => drawOperator(mc, t, seed, mood()));
  if (['room', 'pit', 'end'].includes(stage.place) || stage.end) stand(t, seed);
  if (stage.place === 'photo') for (const id of stage.photo.all) { const c = small[id][1]; pose(c, PW, PH, PW / 2, FEET, () => drawVisitor(c, id, id === stage.photo.now ? t : 1, { dry: true }, id === stage.photo.now ? seed : 41)); }
  if (['house', 'tv', 'pit'].includes(stage.place)) for (const h of R.housed(g)) { const c = small[h][1]; pose(c, PW, PH, PW / 2, FEET, () => drawVisitor(c, h, t, looks(h), seed)); }
  if (stage.place === 'seven') for (const h of stage.ghosts) { const c = small[h][1]; pose(c, PW, PH, PW / 2, FEET, () => drawVisitor(c, h, t, {}, seed)); shade(c, '#0b2a33', 0.62); }
};

const stand = (t, seed) => { pose(bc, 360, 470, 180, 450, () => { if (me.face > 0) bc.scale(-1, 1); drawWalker(bc, t, me.step, me.busy, seed, mood()); }); tint(bc, 360, 470, 'rgba(60,80,130,.2)', 'rgba(255,170,80,.2)'); };
const narrow = () => innerWidth <= 820;
const fitted = () => { // how the 1600 by 900 picture sits in the window
  if (stage.place === 'house' && narrow()) { const s = innerWidth / 1230; return { s, x: -185 * s, y: 150 }; }
  if (['trip', 'pit', 'end', 'photo'].includes(stage.place) && narrow()) { const s = innerWidth / 740; return { s, x: innerWidth / 2 - (stage.end?.how === 'street' ? 560 : 800) * s, y: Math.max(130, (innerHeight - 900 * s) / 2) }; }
  const s = Math.max(innerWidth / W, innerHeight / H), focus = stage.place === 'room' ? me.view : stage.place === 'scope' ? scope.at[0] : stage.place === 'tv' ? 730 : narrow() && stage.place !== 'shot' && stage.place !== 'post' ? 740 : 800; return { s, x: Math.min(0, Math.max(innerWidth - W * s, innerWidth / 2 - focus * s)), y: (innerHeight - H * s) / 2 };
};
const spotOf = (id) => { const f = g.people[id].floor; return [SPOTS[R.housed(g, f).indexOf(id)][0], base(f)]; };
const ease = (k) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;

const paintLobby = (t, still, layer) => {
  const go = still ? 1 : ease((t - stage.since) / (stage.going === 'in' ? 1.4 : 1.9)), since = t - stage.since, slow = still ? 1 : Math.min(1, since / 7), fast = still ? 0.6 : ease(since / 2.8), slid = still ? 0.4 : Math.min(1, since / 3), lit = { in: go, lift: 1 - go ** 3, down: 1, away: 1, wade: 1 - fast ** 5, ring: 1 - fast * 0.3, sink: 1, stare: 1 - slid ** 3, rush: 1 }[stage.going];
  // away: walking off while you can still call. Then wade or ring for people; sink, stare or rush for what is not.
  const leaving = ['away', 'wade', 'ring', 'sink', 'stare', 'rush'].includes(stage.going), step = still ? 0 : Math.sin(t * 5), rush = stage.going === 'rush' ? (still ? 0.5 : Math.min(1, (since / 1.1) ** 3)) : 0, shiver = still || leaving ? 0 : Math.sin(t * 38) * heat * 1.8;
  const px = shiver + { in: 700 + 40 * go, lift: 740 + 500 * go, down: 740, away: 740 - 70 * slow, wade: 670 - 60 * fast, ring: 670 + 70 * fast, sink: 670, stare: 670, rush: 670 + 80 * rush }[stage.going], py = WATER + 26 + (still ? 0 : Math.sin(t * 9) * 3 * (1 - go)) + (stage.going === 'down' ? 60 * go : 0) - (leaving ? 26 * (stage.going === 'away' ? slow : 1) * (1 - rush) : 0) + (leaving && !rush && stage.going !== 'stare' && stage.going !== 'sink' ? step * 2.5 : 0) + rush * 420;
  const size = { away: 1 - 0.3 * slow, wade: 0.7 - 0.38 * fast, ring: 0.7 - 0.3 * fast, sink: 0.7, stare: 0.7 - 0.4 * slid, rush: 0.7 + 1.9 * rush }[stage.going] ?? 1;
  clear += ((stage.still ? 1 : 0) - clear) * 0.04;
  const room = (c) => {
    layer(c, 0.3, () => {
      c.drawImage(far, 0, 0, W, H); c.globalAlpha = 1 - clear * 0.9; c.strokeStyle = 'rgba(220,240,225,.42)'; c.lineWidth = 1.6; c.beginPath();
      for (const d of rain) { const y = still ? d.y : (d.y + t * d.v) % 760, x = 400 + ((d.x - 400 - y * 0.12) % 640 + 640) % 640; c.moveTo(x, y); c.lineTo(x - d.l * 0.12, y + d.l); } c.stroke(); c.globalAlpha = 1;
    });
    layer(c, 1, () => { c.drawImage(wall, 0, 0, W, H); c.drawImage(cageBack, 0, 0, W, H); c.drawImage(man, 1312 - 117, 712 - 382, 234, 396); c.drawImage(cageFront, 0, 0, W, H); });
  };
  room(ctx); room(sc);
  const calmness = still ? 0 : 1 - clear * 0.93;
  layer(ctx, 1, () => {
    const deep = ctx.createLinearGradient(0, WATER, 0, H); deep.addColorStop(0, '#24505a'); deep.addColorStop(1, '#0a1822'); ctx.fillStyle = deep; ctx.fillRect(-100, WATER, W + 200, H);
    for (let y = 0; y < 210; y += 3) { const sway = (Math.sin(y * 0.16 - t * 2.2) * (1 + y * 0.045) + Math.sin(y * 0.05 + t) * 2) * calmness; ctx.globalAlpha = 0.62 - y * 0.0024; ctx.drawImage(scene, 0, (WATER - 3 - y * 1.9) * 0.6, W * 0.6, 3.4, sway - 6, WATER + y, W + 12, 3.4); }
    ctx.globalAlpha = 1;
  });
  layer(ctx, 1.25, () => {
    if (stage.who && lit > 0.01) {
      // Rough water only shows a dark smear. When it lies still it shows who is there.
      const seen = clear * lit, smear = (0.5 - clear * 0.5) * lit;
      for (let y = 0; y < 150; y += 2) {
        const from = FEET - y * 3.4, sway = Math.sin(y * 0.2 - t * 2.4) * (1.5 + y * 0.05) * calmness; if (from < 6) break;
        for (const [img, k, a] of [[person, SHARP, smear * Math.max(0, 1 - y / 46)], [truth, 1.4, seen * 0.95]]) if (a > 0.01) { ctx.globalAlpha = a; ctx.drawImage(img, 0, from * k - 8, PW * k, 8, px - PW / 2 + sway, py + y - 4, PW, 2.6); }
      }
      const cut = stage.going === 'down' ? 60 * go : stage.going === 'sink' ? (still ? 200 : Math.min(FEET - 40, Math.max(0, since - 0.6) * 190)) : stage.going === 'ring' ? 120 * fast : leaving && stage.going !== 'rush' ? 34 : 0;
      // The mask: what is underneath shows for a moment when it cracks, and when something stops pretending.
      const c0 = t - stage.crack, bare = !stage.man && ((c0 > 0 && c0 < 0.4) || (c0 > 0.75 && c0 < 1.3) || stage.going === 'rush' || ((stage.going === 'sink' || stage.going === 'stare') && since > 0.5)), [img, k] = bare ? [truth, 1.4] : [person, SHARP];
      ctx.globalAlpha = Math.min(1, lit * 1.6); ctx.save(); ctx.translate(px, 0); if (stage.going === 'wade' || (stage.going === 'away' && since > 1.4 && since < 5)) ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, PW * k, (FEET - 3 - cut) * k, -PW / 2 * size, py - (FEET - 3 - (leaving ? 0 : cut)) * size + (leaving ? cut * size : -cut) - (leaving ? 0 : 3 * size), PW * size, (FEET - 3 - cut) * size); ctx.restore();
      if (stage.going === 'ring') { ctx.strokeStyle = '#17131a'; ctx.lineWidth = 20 * size + 5; ctx.beginPath(); ctx.ellipse(px, py - 8, 78 * size, 22 * size, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 20 * size; ctx.setLineDash([38 * size, 26 * size]); ctx.strokeStyle = '#b7433a'; ctx.stroke(); ctx.lineDashOffset = 38 * size; ctx.setLineDash([26 * size, 38 * size]); ctx.strokeStyle = '#ece2c8'; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
      if (stage.going === 'sink' && since > 0.6) glow(ctx, px, py, 120, 'rgba(90,235,215,.3)');
      ctx.strokeStyle = 'rgba(214,240,214,.75)';
      for (let i = 0; i < 3; i++) { const k = still ? i / 3 : (t * 0.4 + i / 3) % 1; ctx.globalAlpha = (1 - k) * 0.8 * lit * (1 - clear * 0.8); ctx.lineWidth = 2.6 * (1 - k) + 0.6; ctx.beginPath(); ctx.ellipse(px, py - 3 - (leaving ? 0 : cut), (48 + k * 95) * Math.min(1, size), (7 + k * 12) * Math.min(1, size), 0, 0.12 + i * 0.4, 5.6 + i * 0.4); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    glow(ctx, 1270, 660, 210, `rgba(255,180,80,${0.34 + (still ? 0 : 0.05 * Math.sin(t * 11) * Math.sin(t * 3))})`);
    ctx.globalCompositeOperation = 'screen';
    for (const m of motes) { const x = m.x + (still ? 0 : Math.sin(t * 0.3 + m.p) * 34), y = m.y + (still ? 0 : Math.cos(t * 0.24 + m.p * 2) * 22); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.3 * !still + m.p); ctx.fillStyle = x > 1000 ? '#ffd487' : '#c8f0dc'; ctx.beginPath(); ctx.arc(x, y, m.s, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  });
};

const OUTLINE = [[902, 800], [914, 176], [890, 176], [902, 142], [1010, 142], [1022, 92], [1060, 58], [1100, 40], [1140, 58], [1178, 92], [1190, 142], [1298, 142], [1310, 176], [1290, 214], [1352, 214], [1352, 560], [1306, 560], [1298, 800]];
const lightning = (t) => { const k = t % 11.7; return k < 0.12 || (k > 0.22 && k < 0.42) ? 0.5 : 0; };
const paintShot = (t, still) => { // a phone sees a narrow slice, so wide views are aimed at the hotel
  const { img, from, to, secs, since } = stage.shot, k = still ? 1 : Math.min(1, (t - since) / secs), u = k * k * (3 - 2 * k), at = from.map((v, i) => v + (to[i] - v) * u), f = fitted(), z = at[2];
  const vis = Math.min(1, innerWidth / (W * f.s)), half = W / 2 / z * vis, tall = H / 2 / z * Math.min(1, innerHeight / (H * f.s)), x = Math.max(half, Math.min(W - half, (narrow() && img === 'outside' ? Math.max(1090, at[0]) : at[0]) + cam[0] * 9)), y = Math.max(tall, Math.min(H - tall, at[1] + cam[1] * 5));
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-x, -y);
  if (img === 'map') ctx.drawImage(map, 0, 0, W, H); else if (img === 'house') ctx.drawImage(rooms, 0, 0, W, H);
  else {
    ctx.drawImage(storm, 0, 0, W, H); const flash = still ? 0 : lightning(t);
    if (flash) { ctx.fillStyle = `rgba(214,200,255,${flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
    if (stage.storm === 'dark') { // the dark comes in from the left and goes round the hotel, and then, if nothing stops it, over it
      const edge = -300 + u * 2300, e = ctx.createLinearGradient(edge - 420, 0, edge, 0); e.addColorStop(0, 'rgba(6,5,18,.86)'); e.addColorStop(1, 'rgba(6,5,18,0)');
      const hotel = new Path2D(); OUTLINE.forEach(([a, b]) => hotel.lineTo(a, b)); hotel.closePath(); const around = new Path2D(hotel); around.rect(0, 0, W, H); ctx.fillStyle = e; ctx.fill(around, 'evenodd');
      if (!g.event.held) { ctx.fillStyle = `rgba(6,5,18,${0.88 * Math.max(0, u * 4 - 3)})`; ctx.fill(hotel); ctx.globalAlpha = Math.max(0, u * 4 - 3); for (let n = 0; n < 6; n++) glow(ctx, 955 + n * 56 + (n > 2 ? 10 : 0), ROWS[7] - 14, 34, 'rgba(90,235,215,.75)'); ctx.globalAlpha = 1; }
    }
    const rise = stage.storm === 'surge' ? u * 200 : 0;
    if (!still && t % 23 > 15 && t % 23 < 19) { const wx = 942 + 2 * 56 + 13, wy = ROWS[7] - 4, w = Math.sin(t * 5) * 4; ctx.fillStyle = '#7ff0dc'; ctx.beginPath(); ctx.arc(wx, wy - 16, 5, 0, 7); ctx.fill(); ctx.fillRect(wx - 5, wy - 11, 10, 13); ctx.strokeStyle = '#7ff0dc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(wx + 4, wy - 8); ctx.lineTo(wx + 10 + w, wy - 22); ctx.stroke(); }
    [['#3b3560', 748, 9, 0.011, 0.7], ['#2c3a5e', 782, 12, 0.009, -0.9], ['#1e3350', 824, 15, 0.0075, 1.1], ['#122238', 872, 17, 0.006, -1.3]].forEach(([colour, top, high, wide, fast], n) => {
      if (n === 2) { ctx.save(); ctx.translate(0, still ? 0 : Math.sin(t * 0.9) * 6); ctx.drawImage(adrift, 0, 0, W, H); ctx.restore(); }
      const wave = (px) => top - rise * (0.55 + n * 0.15) + (still ? 0 : Math.sin(px * wide + t * fast) * high + Math.sin(px * wide * 2.7 - t * fast * 1.4) * high * 0.4);
      ctx.beginPath(); ctx.moveTo(0, H); for (let px = 0; px <= W; px += 16) ctx.lineTo(px, wave(px)); ctx.lineTo(W, H); ctx.fillStyle = colour; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
      ctx.beginPath(); for (let px = 0; px <= W; px += 16) ctx[px ? 'lineTo' : 'moveTo'](px, wave(px)); ctx.strokeStyle = n < 2 ? 'rgba(255,190,150,.5)' : 'rgba(150,190,220,.4)'; ctx.lineWidth = 3; ctx.stroke();
    });
    glow(ctx, 1100, 800, 190, 'rgba(255,180,90,.35)');
    ctx.strokeStyle = 'rgba(225,215,245,.38)'; ctx.lineWidth = 1.7; ctx.beginPath(); for (const d of rain) { const ry = still ? d.y : (d.y + t * d.v) % 960, rx = (((d.x - 400) * 2.5 - ry * 0.32) % W + W) % W; ctx.moveTo(rx, ry); ctx.lineTo(rx - d.l * 0.32, ry + d.l); } ctx.stroke();
  }
  ctx.restore();
};

const paintHouse = (t, still, layer) => layer(ctx, 0.35, () => {
  ctx.drawImage(rooms, 0, 0, W, H);
  for (const f of R.FLOORS) for (const [i, [x]] of SPOTS.entries()) {
    const id = R.housed(g, f)[i], y = base(f) - 6;
    if (!id) { ctx.fillStyle = 'rgba(10,10,24,.66)'; ctx.fillRect(x - 234, y - 148, 468, 146); continue; }
    ctx.save(); ctx.beginPath(); ctx.rect(x - 234, y - 148, 468, 148); ctx.clip(); glow(ctx, x, y - 120, 260, 'rgba(255,190,90,.6)'); const k = Math.min(0.42, 142 / (VISITORS[id].tall ?? VISITORS[id].head + 90)); ctx.drawImage(small[id][0], x - PW / 2 * k, y - 4 - FEET * k, PW * k, PH * k); ctx.restore();
  }
  carX += (base(Math.min(5, stage.car)) - carX) * 0.06; ctx.fillStyle = '#17131a'; for (const x of [768, 829]) ctx.fillRect(x, -10, 4, carX - 90); ctx.fillRect(752, carX - 106, 96, 102); ctx.fillStyle = '#e0a94e'; ctx.fillRect(757, carX - 101, 86, 92); ctx.fillStyle = '#5a2f26'; for (let i = 0; i < 6; i++) ctx.fillRect(762 + i * 15, carX - 101, 3, 92); glow(ctx, 800, carX - 66, 130, 'rgba(255,190,90,.6)');
  const goal = g.flood ? base(1) - 118 : base(0) - 128; level += (goal - level) * (level ? 0.02 : 1);
  for (const [dy, a] of [[0, 0.62], [9, 0.4]]) { ctx.fillStyle = `rgba(28,74,88,${a})`; ctx.beginPath(); ctx.moveTo(-60, H + 40); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, level + dy + (still ? 0 : Math.sin(x * 0.02 + t * 1.6 + dy) * 4)); ctx.lineTo(W + 60, H + 40); ctx.fill(); }
  ctx.strokeStyle = 'rgba(225,238,235,.34)'; ctx.lineWidth = 1.7; ctx.beginPath(); for (const d of rain) { const y = still ? d.y : (d.y + t * d.v * 0.8) % 900, x = (d.x - 400) * 2.5; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + d.l); } ctx.stroke();
});

const paintLanding = (t, still, layer) => {
  const seven = stage.place === 'seven'; layer(ctx, 0.5, () => ctx.drawImage(seven ? seventh : landing, 0, 0, W, H));
  layer(ctx, 1, () => {
    if (seven) {
      const n = stage.ghosts.length; stage.ghosts.forEach((id, i) => { const x = 800 + (i - (n - 1) / 2) * Math.min(170, 1100 / n), back = i % 2; ctx.globalAlpha = 0.92; ctx.drawImage(small[id][0], x - PW * 0.4, 776 + (back ? 0 : 34) - FEET * 0.8, PW * 0.8, PH * 0.8); }); ctx.globalAlpha = 1;
      if (!n) { ctx.fillStyle = '#0a141b'; ctx.fillRect(764, 716, 76, 13); for (const x of [770, 826]) ctx.fillRect(x, 724, 8, 84); }
    } else if (stage.who) { ctx.fillStyle = 'rgba(14,10,24,.4)'; ctx.beginPath(); ctx.ellipse(748, 802, 96, 15, 0, 0, 7); ctx.fill(); const c0 = t - stage.crack, bare = !stage.man && ((c0 > 0 && c0 < 0.4) || (c0 > 0.75 && c0 < 1.3)); ctx.drawImage(bare ? truth : person, 740 - PW / 2 * 1.12, 802 - FEET * 1.12, PW * 1.12, PH * 1.12); }
    glow(ctx, 801, 130, 560, `rgba(255,190,90,${seven ? 0 : 0.12 + (still ? 0 : 0.05 * Math.sin(t * 13) * Math.sin(t * 2.3))})`);
  });
};

// ---------- walking about by day ----------
const move = (t, dt) => {
  const way = me.on ? me.key || (me.to === null ? 0 : Math.sign(me.to - me.x) || me.face) : 0, was = me.x;
  if (way) {
    me.face = way; me.x = Math.max(50, Math.min(1550, me.x + way * dt * 430)); me.step = (me.step ?? 0) + dt * 9;
    if (!me.key && (me.x - me.to) * way >= 0) { me.x = me.to; me.to = null; const act = me.then; me.then = null; me.step = null; act?.(); }
    else if (me.key && me.x === was) { const side = way < 0 ? 'left' : 'right'; me.step = null; if (MAP[stage.room][side]) use(side); }
  } else me.step = null;
  const half = innerWidth / fitted().s / 2, goal = Math.max(half, Math.min(W - half, me.x)); me.view += ((half * 2 >= W ? 800 : goal) - me.view) * Math.min(1, dt * 6);
};
const paintRoom = (t, still, layer) => layer(ctx, 0.5, () => {
  ctx.drawImage(picture(stage.room), 0, 0, W, H);
  if (stage.room === 'reception' && !g.done.bags) ctx.drawImage(pile, 1150, 574, 300, 170);
  if (stage.room === 'terrace') { ctx.strokeStyle = 'rgba(225,238,235,.4)'; ctx.lineWidth = 1.8; ctx.beginPath(); for (const d of rain) { const y = still ? d.y : (d.y + t * d.v) % 900, x = (d.x - 400) * 2.5; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + d.l); } ctx.stroke(); }
  if (stage.room === 'lounge') { ctx.globalAlpha = 0.5 + (still ? 0 : 0.2 * Math.sin(t * 17) * Math.sin(t * 5)); glow(ctx, 624, 540, 190, 'rgba(150,200,220,.6)'); ctx.globalAlpha = 1; }
  ctx.fillStyle = 'rgba(12,9,22,.42)'; ctx.beginPath(); ctx.ellipse(me.x, FLOOR + 3, 74, 12, 0, 0, 7); ctx.fill();
  const shake = me.busy && !still ? Math.sin(t * 30) * 1.5 : 0; ctx.drawImage(body, me.x - 189 + shake, FLOOR - 472, 378, 493);
  if (g.flood && stage.room === 'floor1') { ctx.fillStyle = 'rgba(28,74,88,.62)'; ctx.beginPath(); ctx.moveTo(-60, H + 40); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, 762 + (still ? 0 : Math.sin(x * 0.02 + t * 1.6) * 5)); ctx.lineTo(W + 60, H + 40); ctx.fill(); }
});
const paintTv = (t, still, layer) => layer(ctx, 0.4, () => {
  const [x, y, w, h] = SCREEN, k = still ? 1 : t; ctx.save(); ctx.beginPath(); ctx.rect(x - 14, y - 4, w + 28, h + 8); ctx.clip();
  const back = ctx.createLinearGradient(0, y, 0, y + h); back.addColorStop(0, '#3c5664'); back.addColorStop(1, '#16242e'); ctx.fillStyle = back; ctx.fillRect(x - 14, y - 4, w + 28, h + 8);
  ctx.translate(x + w / 2 + (stage.tv > 0.4 && k % 2.3 < 0.1 ? 22 : 0), y + 330); ctx.scale(1.5, 1.5); drawAnchor(ctx, k, stage.tv, 60 + Math.floor(k * 7) % 3); ctx.restore();
  ctx.fillStyle = 'rgba(6,14,20,.24)'; for (let i = 0; i < h; i += 7) ctx.fillRect(x - 14, y + i, w + 28, 3);
  ctx.fillStyle = 'rgba(210,235,240,.10)'; ctx.fillRect(x - 14, y + (k * 90) % h, w + 28, 46);
  ctx.drawImage(picture('set'), 0, 0, W, H); glow(ctx, x + w / 2, y + h / 2, 620, 'rgba(150,200,220,.16)');
  R.housed(g).slice(0, 2).forEach((id, i) => { const s = 0.78; ctx.save(); ctx.filter = 'brightness(.16)'; ctx.drawImage(small[id][0], (i ? 1130 : 330) - PW * s / 2, 1010 - FEET * s, PW * s, PH * s); ctx.restore(); });
});
// What moves in the city while you look at it.
const alive = (c, t) => {
  if (g.night === 1) {
    for (let i = 0; i < 9; i++) { const x = (i * 211 + t * (16 + i * 2)) % 1750 - 70, y = 150 + (i * 67) % 190 + Math.sin(t * 0.7 + i) * 12, f = Math.sin(t * 6 + i * 2) * 5, s = 0.6 + (i % 3) * 0.3; c.strokeStyle = '#2b2838'; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x - 12 * s, y - f * s); c.quadraticCurveTo(x - 5 * s, y - 5 * s, x, y); c.quadraticCurveTo(x + 5 * s, y - 5 * s, x + 12 * s, y - f * s); c.stroke(); }
    c.lineCap = 'round'; for (const [lw, a] of [[13, 0.35], [6, 0.95]]) { c.strokeStyle = `rgba(255,255,250,${a})`; c.lineWidth = lw; c.beginPath(); for (let x = 1060; x <= W + 20; x += 12) c[x === 1060 ? 'moveTo' : 'lineTo'](x, 374 - (x - 1060) * 0.016 + Math.sin(x * 0.05 + t * 1.6) * 2.4 + Math.sin(x * 0.13 - t * 2) * 1.2); c.stroke(); }
    c.strokeStyle = '#4a3020'; c.lineWidth = 4; c.beginPath(); c.moveTo(1106, 592); c.lineTo(1052 + Math.sin(t * 1.4) * 22, 616); c.lineTo(996 + Math.sin(t * 1.4) * 44, 686); c.stroke();
  } else {
    const a = t * 0.5, k = Math.cos(a); c.save(); c.globalCompositeOperation = 'screen'; for (const m of [1, -1]) { const e = c.createLinearGradient(1243, 0, 1243 + m * k * 900, 0); e.addColorStop(0, 'rgba(255,236,180,.5)'); e.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = e; c.beginPath(); c.moveTo(1243, 315); c.lineTo(1243 + m * k * 900, 315 - 70); c.lineTo(1243 + m * k * 900, 315 + 80); c.fill(); } c.restore();
    for (let i = 0; i < 8; i++) { if (i === 5) continue; const x = 820 + i * 52, y = 700 + Math.sin(i * 0.7) * 10 + Math.sin(t * 1.5 + i) * 2.5; glow(c, x, y, 44, 'rgba(255,190,100,.6)'); c.fillStyle = '#ffe2a0'; c.fillRect(x - 3, y - 5, 6, 9); c.fillStyle = 'rgba(255,205,130,.35)'; for (let q = 1; q < 5; q++) c.fillRect(x - 5 + Math.sin(t * 3 + q + i) * 3, y + q * 9, 10, 2.4); }
    const rise = Math.max(0, Math.sin(t * 0.35)); if (rise > 0.02) { c.strokeStyle = '#0a1228'; c.lineCap = 'round'; c.lineWidth = 26; for (let h = 0; h < 4; h++) { const x = 480 + h * 100 + t * 3 % 60, top = 812 - rise * (34 - h * 4); c.beginPath(); c.moveTo(x - 40, 822); c.quadraticCurveTo(x, top - 24, x + 40, 822); c.stroke(); } c.strokeStyle = 'rgba(160,190,230,.5)'; c.lineWidth = 2; for (let h = 0; h < 4; h++) { const x = 480 + h * 100 + t * 3 % 60; c.beginPath(); c.moveTo(x - 60, 824); c.lineTo(x + 60, 824); c.stroke(); } }
    if (t % 7 < 0.18) { c.fillStyle = 'rgba(200,190,255,.16)'; c.fillRect(0, 0, W, 400); }
  }
};
const LENS = () => (narrow() ? 168 : 235);
const paintScope = (t, still) => {
  const list = VIEW[g.night - 1], look = still ? 1 : t, R0 = LENS(), z = 2.3; for (const i of [0, 1]) scope.at[i] += (scope.to[i] - scope.at[i]) * (still ? 1 : 0.09);
  const [x, y] = scope.at, city = picture(`bay${g.night}`); ctx.drawImage(city, 0, 0, W, H); alive(ctx, look); ctx.fillStyle = 'rgba(9,8,24,.2)'; ctx.fillRect(0, 0, W, H);
  list.forEach((v, i) => { if (scope.seen.includes(i)) return; const k = 0.5 + 0.5 * Math.sin(look * 2.4 + i * 2), l = 7 + k * 9; ctx.strokeStyle = `rgba(255,240,190,${0.35 + k * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.x - l, v.y); ctx.lineTo(v.x + l, v.y); ctx.moveTo(v.x, v.y - l); ctx.lineTo(v.x, v.y + l); ctx.stroke(); });
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, R0, 0, 7); ctx.fillStyle = '#0b1016'; ctx.fill(); ctx.clip(); ctx.translate(x + (still ? 0 : Math.sin(t * 0.8) * 3), y + (still ? 0 : Math.sin(t * 1.1) * 2.5)); ctx.scale(z, z); ctx.translate(-x, -y); ctx.drawImage(city, 0, 0, W, H); alive(ctx, look); ctx.restore();
  const e = ctx.createRadialGradient(x - R0 * 0.2, y - R0 * 0.25, R0 * 0.3, x, y, R0); e.addColorStop(0, 'rgba(255,250,230,.05)'); e.addColorStop(0.75, 'rgba(10,8,24,.06)'); e.addColorStop(1, 'rgba(10,8,24,.72)'); ctx.fillStyle = e; ctx.beginPath(); ctx.arc(x, y, R0, 0, 7); ctx.fill();
  for (const [r0, lw, colour] of [[14, 34, '#17131a'], [14, 26, '#a87a2c'], [8, 5, '#e6c06a'], [23, 4, '#6d4a1c']]) { ctx.strokeStyle = colour; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, R0 + r0, 0, 7); ctx.stroke(); }
  ctx.strokeStyle = '#4a3212'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, l = i % 5 ? 5 : 11; ctx.moveTo(x + Math.cos(a) * (R0 + 22), y + Math.sin(a) * (R0 + 22)); ctx.lineTo(x + Math.cos(a) * (R0 + 22 - l), y + Math.sin(a) * (R0 + 22 - l)); } ctx.stroke();
  if (scope.hold > 0) { ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, R0 + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * scope.hold); ctx.stroke(); }
  if (g.night === 1 || !still) { ctx.strokeStyle = 'rgba(235,235,245,.2)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (const d of rain) { const ry = still ? d.y : (d.y + t * d.v * 0.8) % 900, rx = (d.x - 400) * 2.5; ctx.moveTo(rx, ry); ctx.lineTo(rx - d.l * 0.2, ry + d.l); } ctx.stroke(); }
};
// Hold the glass on something for a moment and it comes clear.
const steady = (dt) => {
  const list = VIEW[g.night - 1], i = list.findIndex((v, k) => !scope.seen.includes(k) && Math.hypot(v.x - scope.at[0], v.y - scope.at[1]) < 62);
  scope.hold = i < 0 || !scope.spy || i !== scope.aim ? 0 : scope.hold + dt / 0.8; scope.aim = i; if (scope.hold >= 1) { scope.hold = 0; scope.spy(i); }
};

const letterOf = (m) => (m.to === 'seven' ? SEVENTH.find((x) => x.id === g.old[m.n - 1]) : { ...CAST[m.to].letter, opened: m.opened, kind: 'letter', by: 'reader', title: `To ${CAST[m.to].name}` });
const side = (n, which) => { // drawn once for each letter
  const m = g.mail[n], k = `${m.to}${m.n ?? ''}${m.opened}${which}`; if (!post.sides.has(k)) { const [el, c] = canvas(...LETTER, 2); c.translate(LETTER[0] / 2, LETTER[1] / 2); drawLetter(c, 300 + k.length * 7 + (m.n ?? m.to.charCodeAt(0)), letterOf(m), which); post.sides.set(k, el); } return post.sides.get(k);
};
const LAMP = () => (narrow() ? [800, 440, 0.62, 118] : [800, 330, 1.06, 165]); // where the letter lies, its size, and how far the lamp reaches
const paintPost = (t, still) => {
  const [x, y, k, reach] = LAMP(), ease = (v, to, by) => v + (to - v) * (still ? 1 : by), [w, h] = LETTER; post.turn = ease(post.turn, post.back ? 1 : 0, 0.16); post.slide = ease(post.slide, 0, 0.14); for (const i of [0, 1]) post.at[i] = ease(post.at[i], post.to[i], 0.12);
  ctx.drawImage(picture('desk'), 0, 0, W, H); if (!g.mail[post.i]) return;
  const card = (n, dx, dy, a, flip = 1, which = 'front') => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(a); ctx.scale(k * flip, k); ctx.fillStyle = 'rgba(8,4,14,.4)'; ctx.fillRect(-w / 2 + 22, -h / 2 + 28, w - 24, h - 28); ctx.drawImage(side(n, which), -w / 2, -h / 2, w, h); ctx.restore(); };
  g.mail.forEach((_, n) => { if (n !== post.i) card(n, 34 + 16 * ((n - post.i + g.mail.length) % g.mail.length), 26 + 12 * n, 0.07 + 0.05 * n); });
  const flip = Math.abs(1 - post.turn * 2), a = -0.02 + (still ? 0 : Math.sin(t * 0.7) * 0.004); card(post.i, post.slide * 900, post.slide * -60, a + post.slide * 0.4, Math.max(0.02, flip), post.turn > 0.5 ? 'back' : 'front');
  if (!post.lamp) return;
  ctx.fillStyle = 'rgba(8,6,20,.62)'; ctx.fillRect(0, 0, W, H); const [lx, ly] = [x + post.at[0], y + post.at[1]], flame = reach * (still ? 1 : 1 + Math.sin(t * 13) * 0.012 + Math.sin(t * 5) * 0.015);
  glow(ctx, lx, ly, reach * 2, 'rgba(255,176,84,.55)'); ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, flame, 0, 7); ctx.clip(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k); ctx.drawImage(side(post.i, 'inside'), -w / 2, -h / 2, w, h); ctx.restore();
  const e = ctx.createRadialGradient(lx, ly, flame * 0.35, lx, ly, flame); e.addColorStop(0, 'rgba(255,240,190,.28)'); e.addColorStop(0.7, 'rgba(120,60,20,.06)'); e.addColorStop(1, 'rgba(8,6,20,.72)'); ctx.fillStyle = e; ctx.beginPath(); ctx.arc(lx, ly, flame, 0, 7); ctx.fill();
};
// ---------- things played by hand ----------
const tabletop = () => { const s = narrow() ? innerWidth / 790 : Math.min(innerWidth / 1000, innerHeight * 0.76 / 640); return { s, x: innerWidth / 2, y: narrow() ? (innerHeight + 60) / 2 : innerHeight * 0.055 + 320 * s }; }; // where a board of 760 by 640 lies
const spotOn = (id) => { const [room, r] = Object.entries(MAP).find(([, x]) => id in x.spots); return [room, r.spots[id][0]]; };
const paintGame = (t, still, d) => { ctx.drawImage(picture(spotOn(game.id)[0]), 0, 0, W, H); ctx.fillStyle = 'rgba(9,7,20,.68)'; ctx.fillRect(0, 0, W, H); const f = tabletop(); ctx.save(); ctx.setTransform(f.s * d, 0, 0, f.s * d, f.x * d, f.y * d); drawTask(ctx, game.id, game.s, t, still); ctx.restore(); };
const paintTrip = (t, still, fit) => { drawTrip(ctx, game.s, game.view, t, still, mood()); const w = narrow() ? 560 : 520; drawChart(ctx, game.s, W / 2 - w / 2, Math.max(0, -fit.y / fit.s) + 48, w); };
// The last night: everyone still in the hotel, and every man already up, stands behind the winch.
const paintPit = (t, still) => { const s = game.s, men = [...g.freed, ...s.up], people = R.housed(g).filter((id) => !g.people[id].fake), boil = still ? 0 : Math.floor(t * 6); drawPit(ctx, s, t, still, { man: body, crew: [...men.map((id, i) => (x, y) => putMan(ctx, id, 'pull', boil + i, x, y, 0.4)), ...people.map((id) => (x, y) => ctx.drawImage(small[id][0], x - PW * 0.2, y - FEET * 0.4, PW * 0.4, PH * 0.4))] }); };
const paintPhoto = (still) => { const { all, now, since } = stage.photo, print = (id) => ({ person: (x, y, k) => ctx.drawImage(small[id][0], x - PW / 2 * k, y - FEET * k, PW * k, PH * k), name: CAST[id].short, kind: outcome(id) }); drawPhotos(ctx, all.filter((id) => id !== now).map(print), now && print(now), seventh, still, before - since); };
// What can be heard: a sound for each number that goes up.
const NOISE = {
  carrom: (s) => ({ clack: s.hits, fine: s.me }), fish: (s) => ({ slam: s.grabs ?? 0, splash: s.landed.length, tick: +!!s.load }), dial: (s) => ({ fine: s.heard.length }), dish: (s) => ({ tick: s.pot.length, clack: s.stirs.length }),
  wires: (s) => ({ tick: s.turns }), cat: (s) => ({ purr: s.mode === 'show' ? Math.floor(s.t / PACE) + 1 : 0, tick: s.got * 9 + s.step }), trip: (s) => ({ slam: s.bites, thud: s.knocks, bell: s.bag.length + s.lost.length }), pit: (s) => ({ clack: Math.floor((s.angle ?? 0) / 1.6), slam: s.slips, splash: s.waves + +T.swell(s), bell: s.up.length }),
};
const playOn = (dt) => {
  const s = game.s, k = touch.keys, any = (...x) => +x.some((q) => k.has(q)), slide = any('d') - any('a'), h = { ...touch, slide, dx: any('ArrowRight', 'd') - any('ArrowLeft', 'a'), dy: any('ArrowDown', 's') - any('ArrowUp', 'w') };
  if (stage.place === 'trip') { B.step(s, dt, { ...h, x: h.x - W / 2 + game.view, y: rowOf(h.y) }); atSea(s, dt); } else if (stage.place === 'pit') { const pull = touch.down || k.has(' ') || k.has('ArrowUp'); T.step(s, dt, pull); me.busy = pull && s.mode === 'haul' && !s.stun; if (me.busy) s.angle = (s.angle ?? 0) + dt * 6; atRope(s); } else { GAMES[game.id].step(s, dt, h); if (s.mode === 'stir' && !game.noise.clack && $('note').textContent !== TASK.dish.stir) $('note').textContent = TASK.dish.stir; if (game.id === 'dial') hiss(s.over ? 0 : 1 - s.clear * 0.95); }
  touch.tap = touch.act = false; touch.push = null; const now = NOISE[game.id](s); for (const [name, n] of Object.entries(now)) if (n > (game.noise[name] ?? 0)) play(name); game.noise = now;
  if (s.over) { game.on = false; hiss(0); game.done(); }
};
// Keep the light on the middle of the letter for a moment and you can make out the words.
const readThrough = (dt) => { const m = g.mail[post.i], near = post.lamp && m && !m.lit && Math.hypot(post.at[0], post.at[1] * 1.6) < LAMP()[3] * 0.6; post.hold = near ? post.hold + dt : 0; if (post.hold > 0.7) { m.lit = true; post.hold = 0; save(); play('fine'); desk(); } };

const frame = (ms) => {
  const t = ms / 1000, dt = Math.min(0.05, t - before), still = calm.matches, boil = still ? 0 : Math.floor(t * 7); before = t;
  if (stage.end) me.step = ['home', 'street'].includes(stage.end.how) ? (me.step ?? 0) + dt * 7 : null;
  if (game.on && ['game', 'trip', 'pit'].includes(stage.place) && !document.querySelector('dialog[open]')) playOn(dt); if (stage.place === 'trip') game.view += (game.s.x + game.s.face * (narrow() ? 110 : 170) - game.view) * Math.min(1, dt * 2.6);
  if (stage.place === 'scope') steady(dt); else if (stage.place === 'post') readThrough(dt);
  if (stage.place === 'room') { move(t, dt); place(); if (me.step !== null || me.busy) stand(still ? 0 : t, 40 + boil % 3); }
  if (boil !== lastBoil) { lastBoil = boil; redraw(still ? 0 : t, boil); }
  heat += ((stage.place === 'lobby' && stage.who ? stage.heat : 0) - heat) * Math.min(1, dt * 2);
  zoom += (stage.zoom - zoom) * (still ? 1 : 1 - Math.exp(-dt * 5)); for (const i of [0, 1]) cam[i] += ((still ? 0 : mouse[i]) - cam[i]) * (1 - Math.exp(-dt * 4));
  const upstairs = stage.place === 'floor', low = stage.exam === 'hands', tall = !stage.who ? 0 : low ? VISITORS[stage.who].hands - 24 : VISITORS[stage.who].head - 40, feet = upstairs ? 802 : WATER + 26;
  const z = 1.03 + zoom * (upstairs ? 1.2 : 1.47), aim = Math.min(1, zoom), fx = W / 2 + (740 - W / 2) * aim, fy = H / 2 + (feet - tall * (upstairs ? 1.12 : 1) - H / 2) * aim, fit = fitted(), d = view.width / innerWidth;
  const layer = (c, depth, draw) => { c.save(); if (c === ctx) { c.translate(W / 2 - cam[0] * 16 * depth, H / 2 - cam[1] * 8 * depth); c.scale(z, z); c.translate(-fx, -fy); } draw(c); c.restore(); };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = stage.place === 'house' ? '#1c4552' : '#0b1016'; ctx.fillRect(0, 0, view.width, view.height); if (stage.place === 'house') { ctx.fillStyle = '#6f8095'; ctx.fillRect(0, 0, view.width, view.height * 0.25); } if (['trip', 'pit', 'end', 'photo'].includes(stage.place)) { ctx.fillStyle = '#080b1c'; ctx.fillRect(0, 0, view.width, view.height); } ctx.setTransform(fit.s * d, 0, 0, fit.s * d, fit.x * d, fit.y * d);
  if (stage.place === 'lobby') paintLobby(t, still, layer); else if (stage.place === 'shot') paintShot(t, still); else if (stage.place === 'house') paintHouse(t, still, layer); else if (stage.place === 'room') paintRoom(t, still, layer); else if (stage.place === 'tv') paintTv(t, still, layer); else if (stage.place === 'scope') paintScope(t, still); else if (stage.place === 'post') paintPost(t, still); else if (stage.place === 'game') paintGame(t, still, d); else if (stage.place === 'trip') paintTrip(t, still, fit); else if (stage.place === 'pit') paintPit(t, still); else if (stage.place === 'end') drawEnding(ctx, stage.end.how, t, still, { ...stage.end, walker: body, storm, since: t - stage.end.since }); else if (stage.place === 'photo') paintPhoto(still); else paintLanding(t, still, layer);
  if (stage.place === 'lobby' && stage.end) layer(ctx, 1, () => (stage.end.how === 'shift' ? homeward(ctx, stage.end.men, t, still, t - stage.end.since) : double(ctx, body, t, still, t - stage.end.since)));
  if (stage.place === 'lobby' && zoom < 0.98) { ctx.save(); ctx.globalAlpha = 1 - zoom; ctx.translate(W / 2 - cam[0] * 46, H / 2 - cam[1] * 20); ctx.scale(1 + zoom, 1 + zoom); ctx.drawImage(near, -W / 2 - 100, -H / 2 - 60); ctx.restore(); }
  if (stage.place === 'lobby' && heat > 0.02) { // the walls close in, in time with the heart
    const e = ctx.createRadialGradient(760, 430, 520 - heat * 230 + (still ? 0 : Math.sin(t * (5 + heat * 5)) * 14 * heat), 760, 430, 980 - heat * 160); e.addColorStop(0, 'rgba(20,2,10,0)'); e.addColorStop(1, `rgba(20,2,10,${0.85 * heat})`); ctx.fillStyle = e; ctx.fillRect(-100, -100, W + 200, H + 200);
  }
  if (stage.place === 'lobby' && stage.going === 'rush') { const s = t - stage.since; if (s > 1.05 || still) { ctx.fillStyle = 'rgba(6,5,14,.96)'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, s - 1.6)); if (narrow()) ctx.drawImage(palms, 740 - W * 0.24, 250, W * 0.48, H * 0.48); else ctx.drawImage(palms, 0, 0, W, H); ctx.restore(); } }
  if (stage.place === 'lobby' && g?.phase === 'night' && g.event?.kind === 'blackout' && !g.event.held) { const l = 1 + (still ? 0 : 0.04 * Math.sin(t * 9)), e = ctx.createRadialGradient(870, 560, 60, 870, 560, 560 * l); e.addColorStop(0, 'rgba(5,6,16,.12)'); e.addColorStop(0.55, 'rgba(5,6,16,.5)'); e.addColorStop(1, 'rgba(5,6,16,.95)'); ctx.fillStyle = e; ctx.fillRect(-200, -200, W + 400, H + 400); }
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.42; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  if (!['house', 'trip', 'game', 'pit', 'end'].includes(stage.place)) { const e = ctx.createRadialGradient(W / 2, H * 0.46, 420, W / 2, H * 0.5, 1020); e.addColorStop(0, 'rgba(8,8,20,0)'); e.addColorStop(1, 'rgba(8,8,20,.86)'); ctx.fillStyle = e; ctx.fillRect(0, 0, W, H); }
  requestAnimationFrame(frame);
};

// ---------- words and choices ----------
const say = (line, note = '') => { $('line').textContent = line; $('note').textContent = note; };
const offer = (list) => {
  const had = $('buttons').contains(document.activeElement);
  $('buttons').replaceChildren(...list.filter(Boolean).map(([text, act, { off, look = '' } = {}]) => { const b = document.createElement('button'); b.textContent = text; b.className = look; b.disabled = !!off; b.onclick = () => { play('tick'); act(); }; return b; }));
  if (had) $('buttons').querySelector('button:not(:disabled)')?.focus();
};
const wait = (ms) => new Promise((done) => { setTimeout(done, calm.matches ? Math.min(ms, 300) : ms); });
const finish = (speech) => Promise.all([wait(2600), Promise.race([speech, wait(9000)])]); // time to hear them out
const cut = async (change) => { telling++; me.on = false; document.body.classList.remove('roam'); nerve(null); heartbeat(0); hiss(0); game.on = false; document.body.classList.remove('film'); hush(); offer([]); $('tags').replaceChildren(); $('dark').classList.add('on'); await wait(480); zoom = 0; stage.man = stage.end = null; me.busy = false; change(); $('dark').classList.remove('on'); };
// Pages of story: [words, who says them, what else happens]. Spoken and shown together. Each page turns itself
// once it has been said and there has been time to read it, unless that is switched off in the settings.
let telling = 0; const auto = { on: true };
const tell = (list, done, i = 0) => {
  const [text, voice, before] = list[i], mine = ++telling, words = typeof text === 'string' ? text : `${text.line} ${text.note}`;
  before?.(); if (typeof text === 'string') say('', text); else say(text.line, text.note);
  const turnTo = (n) => { if (mine !== telling) return; telling++; document.body.classList.remove('film'); if (n < list.length) tell(list, done, n); else done(); };
  document.body.classList.toggle('film', auto.on);
  offer([['Continue', () => turnTo(i + 1), { look: 'wide' }], list.length - i > 2 && ['Skip', () => turnTo(list.length), { look: 'wide quiet' }]]);
  const said = speak(...(voice ?? [[ME, words]])), pause = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  if (auto.on) Promise.all([said, pause(900 + words.length * 48)]).then(async () => { await pause(700); while (mine === telling && (document.hidden || document.querySelector('dialog[open]'))) await pause(400); turnTo(i + 1); });
};
const save = () => { try { if (g.phase === 'over') localStorage.removeItem(SAVE); else localStorage.setItem(SAVE, JSON.stringify(g)); } catch { /* private window: play without saving */ } };
const read = (k, other) => { try { return JSON.parse(localStorage.getItem(k)) ?? other; } catch { return other; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
const load = () => read(SAVE, null);
const when = () => { $('when').textContent = !g ? '' : g.phase === 'night' ? `Night ${g.night}. ${g.queue.length} at the gate${g.told?.night === g.night ? `. ${g.told.by ? 'Domingo counts' : 'The short wave said'} ${['none', 'one', 'two'][g.told.n]}` : ''}` : g.phase === 'last' ? 'The last night' : g.phase === 'day' ? `Day ${g.night}. ${g.hours} ${g.hours === 1 ? 'hour' : 'hours'} left` : ''; };

const seenText = (id, sign) => CHECK_TEXT[sign][g.people[id].seen[sign]];
const checks = (id, after, spent) => R.knownChecks(g).map((sign) => [CHECK_TEXT[sign].do, () => {
  const found = R.check(g, id, sign); if (!found) return; save(); set({ zoom: sign === 'hands' && !narrow() ? 1.7 : 1, exam: sign }); play(found === 'bad' ? 'wrong' : 'fine'); feel(found === 'bad' ? 'afraid' : 'relieved', 4); speak(...(found === 'bad' ? [[id, EXCUSE[sign]]] : [])); after(found === 'bad' ? EXCUSE[sign] : '', seenText(id, sign));
}, { off: sign in g.people[id].seen || spent }]);

let lull = 0;
const arrive = () => {
  const id = R.visitor(g); clearTimeout(lull); play('knock'); set({ place: 'lobby', who: id, zoom: 0, going: 'in', since: before, still: false, heat: 0, crack: -9 }); gate(CAST[id].hello); speak([id, CAST[id].hello]);
};
const paired = (list) => { const all = list.filter(Boolean); if (all.length % 2) { const [text, fn, how] = all.pop(); all.push([text, fn, { ...how, look: 'wide' }]); } return all; }; // no gap beside the last button
const gate = (line, note = '') => {
  const id = R.visitor(g), p = g.people[id], c = CAST[id], spent = p.patience < 1, badly = Object.values(p.seen).filter((v) => v === 'bad').length + (p.slipped ? 1 : 0); when(); nerve(p.patience);
  stage.heat = Math.min(1, Math.max(0, R.PATIENCE - p.patience) * 0.2 + badly * 0.25 + (p.pressed === 'crack' ? 0.4 : 0)); heartbeat(stage.heat);
  say(line, note || (spent ? 'They have had enough of questions. Decide.' : p.patience === R.PATIENCE && g.night === 1 && g.queue.length === g.nights[0].length ? 'You have three questions or checks for each visitor. Then decide.' : ''));
  const question = (what, answer) => () => { const a = R.ask(g, id, what); save(); set({ zoom: 0.35 + 0.2 * (R.PATIENCE - p.patience) }); if (a === 'slip') feel('afraid'); else feel('stern', 3); const said = a === 'slip' ? c.slip : answer, asked = what === 'why' ? WHY : c.q; gate(said); speak(...(asked.startsWith('(') ? [] : [[ME, asked]]), [id, said]); };
  const free = R.openFloors(g).some((f) => R.hasRoom(g, f));
  offer([...paired([[WHY, question('why', c.why), { off: spent || p.asked.includes('why') }], [c.q, question('test', c.fine), { off: spent || p.asked.includes('test') }], ...checks(id, gate, spent), ['Press them: “You’re lying”', () => accuse(id), { off: !R.canPress(g, id), look: 'grave' }], ['Say a name', () => pickName(id, () => gate(line, note)), { off: !R.canName(g, id) }],
    [stage.zoom ? 'Step back' : 'Look closer', () => { set({ zoom: stage.zoom ? 0 : 1 }); gate($('line').textContent, $('note').textContent); }]]),
    [free ? 'Take them up' : 'No room left', () => { set({ zoom: 0 }); chooseFloor(id, (f) => leave(id, f), () => gate(line)); }, { off: !free }], ['Turn them away', () => turnAway(id), { look: 'grave' }]]);
  if (p.still && !p.hushed && spent) { p.hushed = true; save(); lull = setTimeout(() => { if (R.visitor(g) !== id) return; set({ still: true, zoom: 0 }); if ([...$('buttons').children].some((b) => b.textContent === 'Step back')) gate($('line').textContent, 'For a moment the rain stops. The water goes flat.'); else $('note').textContent = 'For a moment the rain stops. The water goes flat.'; lull = setTimeout(() => set({ still: false }), 4500); }, 1500); }
};
const accuse = (id) => {
  const how = R.press(g, id), said = PRESSED[id][how], cracked = how === 'crack', { soul } = g.people[id], show = g.phase === 'night' ? gate : (line, note) => visit(id, line, note); save(); set({ zoom: 0.95 }); feel(cracked ? 'afraid' : 'sad', 7);
  if (cracked) { stage.crack = before + 0.5; setTimeout(() => play('crack'), 500); }
  show(said, cracked ? `The face slips. Another voice says: ${MEN[soul].under} There is ${MEN[soul].thing} in its hand.` : 'Nothing moves in the face but the hurt. You cannot tell if it is real.'); speak([ME, PRESS], [id, said], ...(cracked ? [[soul, MEN[soul].under]] : []));
};
// Saying a name. You can only say the ones you have read in the old letters, in this game or an earlier one.
const names = () => SEVENTH.filter((x) => found().includes(x.id));
const pickName = (id, back) => {
  const list = names().filter((x) => !R.freed(g, x.id)); say(list.length ? NAMING.ask : NAMING.none, list.length ? (g.phase === 'day' ? NAMING.room : NAMING.rule) : '');
  offer([...paired(list.map((x) => [x.name, () => sayName(id, x.id)])), ['Back', back, { look: 'wide' }]]);
};
const sayName = async (id, soul) => {
  const night = g.phase === 'night', how = R.name(g, id, soul); if (!how) return; clearTimeout(lull); save(); when();
  if (how === 'no') { feel('uneasy'); (night ? gate : (line, note) => visit(id, line, note))(NOT_ME, NAMING.wrong); return speak([ME, called(soul)], [id, NOT_ME]); }
  const mine = ++telling; nerve(null); heartbeat(0); offer([]); say('', `“${called(soul)}”`); feel('curious', 3); set({ zoom: 0.5, heat: 0, still: false }); speak([ME, called(soul)]); await wait(1300); if (mine !== telling) return;
  stage.crack = before; play('crack'); await wait(1250); if (mine !== telling) return; set({ man: soul }); feel('relieved', 14); play('bell');
  tell([[NAMING.right], [{ line: MEN[soul].freed, note: manOf(soul).name }, [[soul, MEN[soul].freed]]], [MEN[soul].job]], () => { if (!night) cut(home(id)); else if (g.phase === 'night') cut(arrive); else dawn(); });
};
const nerve = (left) => { // one lit match for each question they will still answer
  $('nerve').hidden = left === null; if (left === null) return; $('nerve').setAttribute('aria-label', `${left} ${left === 1 ? 'question' : 'questions'} left`);
  $('nerve').replaceChildren(...Array.from({ length: R.PATIENCE + (g.extra ?? 0) }, (_, i) => Object.assign(document.createElement('i'), { className: i < left ? 'lit' : '' })));
};
// Turning someone away takes a few seconds, and you can still change your mind.
const turnAway = (id) => {
  clearTimeout(lull); const mine = ++telling, sent = CAST[id].sent, p = g.people[id]; nerve(null); heartbeat(0); set({ zoom: 0, still: false, going: 'away', since: before, heat: 0 }); feel('sad', 9); play('splash'); say(sent, 'They turn, and walk back into the water.'); speak([id, sent]);
  const go = async (ring) => {
    if (mine !== telling) return; telling++; const fake = p.fake, way = !fake ? (ring ? 'ring' : 'wade') : ['sink', 'stare', 'rush'][(g.seed + id.length) % 3], me2 = telling;
    offer([]); hush(); R.refuse(g, id, ring); save(); set({ going: way, since: before }); say('', LEFT[way]); feel(fake ? 'afraid' : ring ? 'relieved' : 'sad', 6); play(fake ? 'wrong' : 'splash'); if (way === 'rush') setTimeout(() => play('slam'), 1050);
    await wait(way === 'ring' || way === 'wade' ? 3600 : 3200); if (me2 !== telling) return; if (g.phase === 'night') await cut(arrive); else dawn();
  };
  offer([['Let them go', () => go(false), { look: 'wide' }], [g.rings ? `Throw a life ring (${g.rings} left)` : 'No life rings left', () => go(true), { off: !g.rings, look: 'wide' }],
    [p.called ? 'They will not come back again' : 'Call them back', () => { if (mine !== telling) return; telling++; R.recall(g, id); save(); feel('uneasy'); set({ going: 'in', since: before }); play('knock'); gate(CAST[id].hello, 'They come back. They will not answer anything more.'); }, { off: p.called, look: 'wide' }]]);
  const until = async () => { for (let left = 8; left > 0; left -= 0.5) { await wait(500); while (mine === telling && (document.hidden || document.querySelector('dialog[open]'))) await wait(400); if (mine !== telling) return; } go(false); };
  until();
};
const chooseFloor = (id, done, back) => {
  say($('line').textContent, `Where will ${CAST[id].short} sleep?`);
  offer([...R.openFloors(g).toReversed().filter((f) => f !== g.people[id].floor).map((f) => { const n = R.housed(g, f); return [`Floor ${f}: ${n.length ? `${R.hasRoom(g, f) ? 'with' : 'full,'} ${n.map((i) => CAST[i].short).join(' and ')}` : 'empty'}`, () => done(f), { off: !R.hasRoom(g, f), look: 'wide' }]; }), ['Back', back, { look: 'wide' }]]);
};
const leave = async (id, floor) => {
  clearTimeout(lull); nerve(null); heartbeat(0); R.admit(g, id, floor); save(); offer([]); set({ zoom: 0, still: false, going: 'lift', since: before, heat: 0 }); feel('uneasy');
  play('ride'); say('', `${CAST[id].short} steps in. Floor ${floor}.`); hush(); await wait(2100); play('bell');
  if (g.phase === 'night') await cut(arrive); else dawn();
};

// What happened in the night, one page each: who is gone, who was turned away for nothing.
const news = (e) => {
  if (e.kind === 'killed') return [`${CAST[e.id].short}’s room on floor ${e.floor} is empty. ${BED}`, [[ME, ABOUT[e.id].gone], [ME, BED]], () => play('wrong')];
  const text = e.kind === 'floats' ? CAST[e.id].floats : e.kind === 'quiet' && !R.housed(g).length ? NEWS.nobody : NEWS[e.kind]; return [text, undefined, () => play('fine')];
};
// The night's disaster, seen from outside.
const happened = () => { const { kind, held } = g.event, [what, how] = EVENT[kind], look = shot('outside', [1000, 470, 1.1], [1060, 560, 1.45], 11); return [[what, undefined, () => { look.shot.since = before; set({ ...look, storm: kind === 'surge' ? 'surge' : 'dark' }); play('wrong'); }], [held ? how.held : how.lost]]; };
const dawn = () => cut(() => {
  when(); if (g.phase === 'last') return finale(); if (g.phase === 'over') return lost();
  set({ place: 'house', who: null, zoom: 0, car: 1 });
  const surge = g.event?.kind === 'surge' && happened();
  tell([...(surge || []), ...g.report.map((e, i) => { const [a, b, c] = news(e); return [a, b, () => { if (!i) set({ place: 'house', storm: 0 }); c(); }]; }), ...(g.flood ? [[NEWS.flood]] : [])], () => { g.used = []; drop([LOG[g.night - 1]], () => cut(() => roam('lounge', LIFT))); });
});

// ---------- papers ----------
const ALL = [...LOG, ...PAPERS, ...SEVENTH], found = () => read(FOUND, []);
const sheet = (p) => { $('paper').className = p.kind; $('papername').textContent = p.title; $('papertext').replaceChildren(...p.text.map((x) => { const e = document.createElement('p'); e.textContent = x; return e; })); };
const drop = (list, done) => { // something has been left in the lift
  const p = typeof list[0] === 'string' ? ALL.find((x) => x.id === list[0]) : list[0], fresh = !found().includes(p.id);
  if (fresh) keep(FOUND, [...found(), p.id]); offer([]); say('', p.kind === 'log' ? 'There is a page on the floor of the lift. It wasn’t there last night.' : 'Something else has come up with the water.');
  sheet(p); play('paper'); speak(...p.text.map((x) => [p.by, x])); $('paper').returnValue = ''; $('paper').showModal();
  $('paper').onclose = () => { $('paper').onclose = null; hush(); if (list.length > 1) drop(list.slice(1), done); else done(); };
};
// ---------- the hotel by day ----------
const hours = (n) => `${n} ${n === 1 ? 'hour' : 'hours'}`, roomOf = (f) => (f === 0 ? 'lounge' : f === 5 ? 'terrace' : `floor${f}`), once = (id) => { if (!g.used.includes(id)) g.used.push(id); save(); };
const guestAt = (door) => R.housed(g, MAP[stage.room].lift)[door === 'doorA' ? 0 : 1];
const JOBS = { cook: () => `Cook for ${R.housed(g).length}`, bags: () => 'Carry sandbags to the gate', generator: () => 'Get the generator ready' };
const NAMES = { left: () => ({ kitchen: '← Kitchen', reception: '← Reception' })[MAP[stage.room].left], right: () => ({ reception: 'Reception →', lounge: 'Lounge →' })[MAP[stage.room].right], lift: () => 'Lift', wireless: () => 'Wireless', lost: () => 'Look in the cupboard', post: () => (g.mail.length ? `Letters (${g.mail.length})` : 'No letters'), newspaper: () => 'Newspaper', phone: () => 'Telephone', tv: () => 'Television', scope: () => 'Telescope' };
const label = (id) => {
  if (TASKS.includes(id)) return g.done[id] ? 'Done for today' : `${TASK[id].name}: 1 hour`; if (id === 'boat') return g.done.boat ? 'The tide is in' : `Take the boat out: ${hours(R.rowing(g))}`;
  if (JOBS[id]) return g.done[id] ? 'Done for today' : `${JOBS[id]()}: ${R.JOBS[id]} ${R.JOBS[id] === 1 ? 'hour' : 'hours'}`;
  if (id.startsWith('door')) { const who = guestAt(id); return who ? CAST[who].short : 'Empty room'; }
  return NAMES[id]();
};
const roam = (room, x) => {
  Object.assign(me, { x, to: null, then: null, step: null, busy: false }); if (narrow()) me.view = x; set({ place: 'room', room, who: null, zoom: 0, storm: 0, still: false });
  const wet = R.wet(g), n = R.housed(g).length;
  ready('', wet.length ? `${wet.map((i) => CAST[i].short).join(' and ')} cannot stay on the first floor.` : room === 'kitchen' ? `There is food for ${g.food} ${g.food === 1 ? 'plate' : 'plates'}. ${n ? 'People talk more once they have eaten.' : 'And nobody to eat it.'}` : g.night === 1 && !g.used.length ? 'Walk with the arrow keys, or tap where you want to go.' : !n ? 'Eight rooms and nobody in them.' : '');
};
const ready = (line, note = '') => {
  document.body.classList.add('roam'); me.on = true; when(); save(); say(line, note);
  offer([['Things to do', plans], ['Open the gate', () => { if (R.startNight(g)) { save(); cut(nightfall); } }, { off: R.wet(g).length }]]);
  $('tags').replaceChildren(...Object.keys(MAP[stage.room].spots).filter((id) => !TASKS.includes(id) || R.today(g).includes(id)).map((id) => {
    const b = document.createElement('button'); b.textContent = label(id); b.dataset.spot = id; b.disabled = JOBS[id] ? !R.canDo(g, id) : TASKS.includes(id) ? !R.canPlay(g, id) : id === 'boat' ? !R.canRow(g) : (id.startsWith('door') && !guestAt(id)) || (id === 'post' && !g.mail.length);
    b.classList.toggle('new', ['wireless', 'lost', 'newspaper', 'phone', 'tv', 'scope', 'post'].includes(id) ? !g.used.includes(id) : (id === 'boat' || TASKS.includes(id)) && !b.disabled);
    b.onclick = () => { b.blur(); if (me.on) { me.to = MAP[stage.room].spots[id][0]; me.then = () => use(id); } }; return b;
  })); place();
};
const closest = () => [...$('tags').children].filter((b) => !b.disabled).map((b) => [Math.abs(MAP[stage.room].spots[b.dataset.spot][0] - me.x), b]).filter(([far]) => far < 120).sort((a, b) => a[0] - b[0])[0]?.[1];
const use = async (id) => {
  if (!me.on) return; const d = g.night - 1; me.to = me.then = null;
  if (id === 'left' || id === 'right') { const room = MAP[stage.room][id]; return cut(() => roam(room, id === 'left' ? 1480 : 125)); }
  if (id === 'lift') { play('bell'); return cut(() => board(MAP[stage.room].lift)); }
  if (id.startsWith('door')) { const who = guestAt(id); play('knock'); return cut(() => { set({ place: 'floor', who, zoom: 0 }); visit(who); }); }
  if (id === 'boat') return cut(launch); if (TASKS.includes(id)) return TASK[id].who ? company(id) : cut(() => sit(id));
  if (JOBS[id]) {
    if (!R.work(g, id)) return; me.on = false; me.busy = true; hush(); offer([]); $('tags').replaceChildren(); when(); save(); play(id === 'cook' ? 'paper' : 'ride'); await wait(2400); if (stage.place !== 'room') return;
    me.busy = false; play('fine'); ready('', DONE[id]); return speak([ME, DONE[id]]);
  }
  const fresh = !g.used.includes(id); once(id);
  if (id === 'post') return cut(() => { if (fresh) speak([ME, SACK[d]]); sort(0, fresh ? SACK[d] : undefined); });
  if (id === 'phone') { play('bell'); ready(`“${CALLS[d][0]}”`, 'Then only the sound of water, listening.'); return speak(['caller', CALLS[d][0]]); }
  if (id === 'wireless') { const r0 = RADIO[d][g.air]; ready(`“…${r0.say}…”`, r0.aside); return speak(['radio', r0.say], [ME, r0.aside]); }
  if (id === 'lost') { me.on = false; $('tags').replaceChildren(); return drop([g.papers[d]], () => ready('')); }
  if (id === 'newspaper') return press(0);
  if (id === 'tv') return cut(watch);
  if (id === 'scope') return cut(look);
};
// Sitting down to play something. It costs its hour once you start, won or lost.
const company = (id) => { me.on = false; $('tags').replaceChildren(); say(TASK[id].who, id === 'dish' ? 'Everybody has something they would eat if they could have anything.' : 'You will be looking at their hands for a while.'); offer([...R.housed(g).map((who) => [CAST[who].short, () => cut(() => sit(id, who))]), ['Nobody', () => ready(''), { look: 'wide' }]]); };
const sit = (id, who = null) => {
  const x = TASK[id], back = () => cut(() => roam(...spotOn(id))), about = id === 'dish' ? DISHES[who] : { flood: g.flood }, wish = id === 'dish' ? `${CAST[who].short}: “${DISHES[who].hint}”` : '';
  Object.assign(game, { id, who, s: GAMES[id].make(rng(g.seed + g.night * 31), about), on: false, noise: {}, done: () => rise(back) }); Object.assign(touch, { used: false, down: false, tap: false }); set({ place: 'game', who: null, zoom: 0 }); when(); say(wish || x.name, x.how);
  offer([['Start: 1 hour', () => { if (!R.begin(g, id)) return; save(); when(); game.on = true; document.activeElement?.blur(); if (wish) say(wish, 'Pick three things.'); else say(x.name, x.play); offer([['Give up', () => { game.s.over = true; game.on = false; hiss(0); game.done(); }, { look: 'wide quiet' }]]); }, { look: 'wide' }], ['Not now', back, { look: 'wide quiet' }]]);
};
const plates = (n) => `${n} ${n === 1 ? 'plate' : 'plates'} for the kitchen.`;
const rise = (back) => { // what came of it
  const { id, who, s } = game, x = TASK[id], how = R.finish(g, id, s, who), up = ['Get up', back, { look: 'wide' }]; save(); when(); let by = ME, line = s.win ? x.win : x.lose, note = '';
  if (id === 'dish') { by = who; line = { joy: DISHES[who].joy, flat: FLAT, kind: KIND }[how]; note = how === 'kind' && s.got === 3 ? x.burnt : x[how]; } else if (id === 'dial' && how) { by = 'caller'; line = `“${COUNT[how]}”`; } else if (id === 'carrom' && how) note = seenText(who, how); else if (id === 'fish') note = `${plates(how)}${s.boots ? ` And ${s.boots === 1 ? 'a boot' : `${s.boots} boots`}, all left feet.` : ''}`; else if (id === 'cat' && how) note = `You have ${g.rings} life ${g.rings === 1 ? 'ring' : 'rings'}.`;
  const bad = id === 'dish' ? how === 'flat' : id === 'carrom' && g.people[who].seen[how] === 'bad'; feel(bad ? 'afraid' : s.win ? 'relieved' : 'sad', 6); play(bad || !s.win ? 'wrong' : 'fine'); say(line, note); speak([by, id === 'dial' && how ? COUNT[how] : line]);
  offer(how === 'wires' ? [...R.openFloors(g).toReversed().map((f) => { const n = R.housed(g, f); return [`Lock floor ${f}${n.length ? `: ${n.map((i) => CAST[i].short).join(', ')}` : ''}`, () => { R.lock(g, f); save(); play('slam'); say(x.locked, `Floor ${f}, until morning.`); speak([ME, x.locked]); offer([up]); }, { look: 'wide' }]; })] : [up]);
};
// Out of the lounge window and along the road.
const launch = () => {
  Object.assign(game, { id: 'trip', who: null, s: B.newTrip(rng(g.seed + g.night * 77), g.night), on: false, view: 520, noise: {}, told: {}, done: ashore }); Object.assign(touch, { used: false, down: false }); set({ place: 'trip', who: null, zoom: 0 }); when(); say(BOAT.name, BOAT.how);
  offer([[`Row out: ${hours(R.rowing(g))}`, () => { if (!R.row(g)) return; save(); game.on = true; document.activeElement?.blur(); say('', BOAT.row); oars(); }, { look: 'wide' }], ['Not today', () => cut(() => roam(...spotOn('boat'))), { look: 'wide quiet' }]]);
};
const oars = () => { const s = game.s; offer([[s.lamp ? 'Put out the lamp' : B.canLight(s) ? 'Light the lamp' : s.oil ? 'The lamp is wet' : 'No oil left', flicker, { look: 'wide', off: !s.lamp && !B.canLight(s) }]]); const b = $('buttons').firstChild; b.onpointerdown = flicker; b.onclick = (e) => { if (!e.detail) flicker(); }; }; // at once, so that one thumb can row while the other works the lamp
const flicker = () => { if (!game.on) return; B.toggle(game.s); play('tick'); oars(); };
const atSea = (s) => { // what the liftman notices while he rows
  const was = game.told, now = { got: s.bag.length + s.lost.length, bite: s.bites, knock: s.knocks, late: +(s.time < 25), dry: +!s.oil }; for (const k of Object.keys(now)) if (now[k] > (was[k] ?? 0)) say('', BOAT[k]); if (now.bite > (was.bite ?? 0)) feel('afraid', 4);
  const lamp = `${s.lamp}${B.canLight(s)}`; if (lamp !== was.lamp) oars(); game.told = { ...now, lamp }; const close = s.thing.rest ? 0 : Math.max(0, 1 - B.near(s) / 900); heartbeat(close > 0.1 ? close : 0);
  const clock = `Tide ${Math.max(0, Math.ceil(s.time))} s. Lamp ${Math.ceil(s.oil / B.OIL * 100)}%`; if ($('when').textContent !== clock) $('when').textContent = clock;
};
const ashore = async () => {
  const how = game.s.over, got = R.land(g, how, game.s.bag); save(); heartbeat(0); offer([]); say(''); play(how === 'home' ? 'bell' : 'splash'); await wait(how === 'home' ? 500 : 1300);
  cut(() => { const [room, x] = spotOn('boat'); Object.assign(me, { x, to: null, then: null, step: null, busy: false }); if (narrow()) me.view = x; set({ place: 'room', room, who: null, zoom: 0 }); when(); tell([BOAT[how === 'home' && !got.length ? 'empty' : how], ...got.map((f) => (!f.id ? FINDS[f.at] : f.at === 'cinema' ? RESCUE[f.id] : TRACE[f.id][g.people[f.id].trace]))].map((x) => [x]), () => roam(room, x)); });
};
// The sorting desk. `line` is something to say before the usual words.
const sort = (i, line) => { Object.assign(post, { i, back: false, turn: 0, slide: 1, lamp: false, hold: 0 }); set({ place: 'post', who: null, zoom: 0 }); desk(line); };
const cityOf = (to) => (to === 'seven' ? '' : CAST[to].from.split(',')[0]);
const desk = (line) => {
  when(); const m = g.mail[post.i], leaveIt = ['Leave the desk', () => { post.sides.clear(); cut(() => roam('reception', MAP.reception.spots.post[0])); }, { look: 'wide' }]; if (!m) { say('The sack is empty.'); return offer([leaveIt]); }
  const x = letterOf(m), old = m.to === 'seven', n = g.mail.length, note = old ? `An old one, for ${x.name}. There is no seventh floor. There is a letter for it, though.` : m.lit ? `Through the paper: “…${x.glimpse}…”` : post.lamp ? 'Move the light about until you can make out some words.' : 'The name has run. The stamp and the postmark have not, and the register says where everyone is from.';
  say(line ?? (n > 1 ? `Letter ${post.i + 1} of ${n}.` : 'The last letter.'), note);
  const lamp = () => { post.lamp = !post.lamp; Object.assign(post, { back: false, hold: 0, at: [250 * LAMP()[2], 150 * LAMP()[2]], to: [230 * LAMP()[2], 130 * LAMP()[2]] }); play(post.lamp ? 'tick' : 'paper'); desk(); };
  offer([n > 1 && ['Next letter', () => { play('paper'); sort((post.i + 1) % n); }], ['Turn it over', () => { play('paper'); post.lamp = false; post.back = !post.back; desk(); }, n > 1 ? {} : { look: 'wide' }],
    !old && [post.lamp ? 'Take the lamp away' : 'Hold it to the lamp', lamp], [old ? 'Read it' : m.opened ? 'Read it again' : 'Open it', () => (old || m.opened ? unfold() : unseal()), { look: old ? 'wide' : m.opened ? '' : 'grave' }],
    old ? [`Send it up to seven: ${R.UP} hours`, () => up(), { off: !R.canSendUp(g, post.i), look: 'wide' }] : [R.housed(g).length ? 'Give it to someone: 1 hour' : 'Nobody here to give it to', give, { off: !R.canGive(g, post.i) || !R.housed(g).length, look: 'wide' }], leaveIt]);
};
const unseal = () => { say('', 'Once it is open, whoever it belongs to will know.'); offer([['Open it', () => { g.mail[post.i].opened = true; save(); unfold(); }, { look: 'grave' }], ['Leave it shut', () => desk()]]); };
const unfold = () => {
  const x = letterOf(g.mail[post.i]); if (x.id && !found().includes(x.id)) keep(FOUND, [...found(), x.id]);
  post.lamp = false; sheet(x); play('paper'); speak(...x.text.map((l) => [x.by, l])); $('paper').showModal(); $('paper').onclose = () => { $('paper').onclose = null; hush(); desk(); };
};
const up = async () => { if (!R.sendUp(g, post.i)) return; save(); when(); offer([]); post.slide = 0; say('', ''); play('ride'); feel('uneasy', 8); await cut(() => { post.sides.clear(); set({ place: 'house', who: null, zoom: 0, car: 5 }); carX = base(0); say(UP); speak([ME, UP]); play('bell'); offer([['Go back to the desk', () => cut(() => sort(0)), { look: 'wide' }]]); }); };
const give = () => { post.lamp = false; say('Who is it for?', 'Sitting with someone while they read takes an hour.'); offer([...R.housed(g).map((id) => [`${CAST[id].short}, floor ${g.people[id].floor}`, () => hand(post.i, id)]), ['Back', () => desk(), { look: 'wide' }]]); };
const REPLY = { not: () => NOT_MINE, all: () => ALL_MINE, opened: () => OPENED, glad: (id) => CAST[id].letter.glad, wrong: (id) => CAST[id].letter.wrong };
const hand = (i, id) => {
  const how = R.give(g, i, id); if (!how) return; save(); post.sides.clear(); const said = REPLY[how](id);
  play('knock'); return cut(() => {
    set({ place: 'floor', who: id, zoom: 0.35 }); when(); play('paper'); if (how === 'glad') feel('relieved'); else if (how === 'opened') feel('sad');
    say(said, { glad: GIFT[R.GIFTS[id]], not: 'They hand it back to you.', opened: 'They take it in, and shut the door sooner than they need to.' }[how] ?? 'They hold it in both hands, very still.'); speak([id, said]);
    offer([['Stay and talk', () => visit(id)], ['Leave', () => cut(home(id))], g.mail.length && ['Back to the letters', () => cut(() => sort(0)), { look: 'wide' }]]);
  });
};
const board = (from) => {
  set({ place: 'house', who: null, zoom: 0, car: from }); carX = base(Math.min(5, from)); say('', 'Where to?');
  const go = async (f) => { offer([]); $('tags').replaceChildren(); stage.car = f; play('ride'); await wait(1500); play('bell'); cut(() => roam(roomOf(f), LIFT)); };
  offer([5, 4, 3, 2, 1, 0].map((f) => { const n = R.housed(g, f); return [f === from ? 'Get out here' : f === 5 ? 'Terrace' : f ? `Floor ${f}${n.length ? `: ${n.map((i) => CAST[i].short).join(', ')}` : ''}` : 'Ground floor', () => (f === from ? cut(() => roam(roomOf(f), LIFT)) : go(f)), { look: 'wide' }]; }));
};
const watch = () => {
  const lines = TV[g.night - 1], last = lines.length - 1; set({ place: 'tv', tv: 0 });
  tell([...lines.map((x, i) => [x, [['anchor', x]], () => { stage.tv = g.night === 1 ? (i === last ? 0.45 : 0) : i / last; }]), ...(g.night === 1 ? [[NOSTATION]] : []), ...R.housed(g).slice(0, 2).map((id) => [{ line: WATCHED[id], note: CAST[id].short }, [[id, WATCHED[id]]]])], () => cut(() => roam('lounge', 650)));
};
const look = () => {
  const list = VIEW[g.night - 1], left = () => list.length - scope.seen.length; g.sights ??= []; Object.assign(scope, { at: [1000, 290], to: [1000, 290], seen: g.sights.filter((x) => x[0] === g.night).map((x) => x[1]), hold: 0, aim: -1 }); set({ place: 'scope' }); say('', left() ? 'Move the glass over the city, and hold it still on anything that glints.' : 'You have seen all there is to see today. It is still worth looking.');
  const choices = () => offer([left() && [`Look further (${left()} to find)`, () => { const v = list.find((_, i) => !scope.seen.includes(i)); scope.to = [v.x, v.y]; }, { look: 'wide' }], ['Put it down', () => cut(() => roam('terrace', 800)), { look: 'wide' }]]);
  scope.spy = (i) => { scope.seen.push(i); g.sights.push([g.night, i]); save(); play('fine'); feel(i === list.length - 1 ? 'afraid' : 'curious', 6); say(list[i].name, list[i].say); speak([ME, list[i].say]); choices(); };
  scope.point = (x, y) => { scope.to = [Math.max(60, Math.min(W - 60, x)), Math.max(60, Math.min(H - 60, y))]; };
  choices();
};
const press = (n) => { // the newspaper, a page at a time
  const pages = NEWSPAPER[g.night - 1], p = pages[n], add = (tag, text, name = '') => { const e = document.createElement(tag); e.textContent = text; e.className = name; return e; };
  me.on = false; $('paper').className = 'news'; $('papername').textContent = 'The Evening Dispatch'; const inside = [add('p', `Sevenholm, July 1972. Page ${n + 1}. Price: 2 crowns`, 'date'), add('h3', p.head)];
  if (p.picture) { const f = add('figure', ''), pic = photograph(p.picture); pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', p.caption); f.append(pic, add('figcaption', p.caption)); inside.push(f); }
  inside.push(add('p', p.lead)); const bits = add('div', '', 'bits'); for (const [h, x] of p.bits) { const b = add('section', ''); b.append(add('h4', h), add('p', x)); bits.append(b); } inside.push(bits);
  if (pages.length > 1) inside.push(button(n ? 'Back to the front page' : 'Turn the page', () => { play('paper'); press(n ? 0 : 1); }));
  $('papertext').replaceChildren(...inside); play('paper'); if (!$('paper').open) $('paper').showModal(); $('paper').scrollTop = 0; $('paper').onclose = () => { $('paper').onclose = null; ready(''); };
};
const place = () => {
  if (stage.place !== 'room') return; const f = fitted(), near = me.on ? closest() : null;
  for (const b of $('tags').children) { const id = b.dataset.spot, [x, high] = MAP[stage.room].spots[id], y = b === near ? Math.min(high, 300) : high, at = f.x + (W / 2 - cam[0] * 8 + (x - W / 2) * 1.03) * f.s, half = b.offsetWidth / 2 + 8; // the ways out stay in sight
    b.style.left = `${id === 'left' || id === 'right' ? Math.max(half, Math.min(innerWidth - half, at)) : at}px`; b.style.top = `${f.y + (H / 2 - cam[1] * 4 + (y - H / 2) * 1.03) * f.s}px`; b.classList.toggle('near', b === near); }
};
const PLACES = [...TASKS.map((id) => [id, null, TASK[id].name]), ['boat', 'lounge', 'Take the boat out'], ['newspaper', 'reception', 'Read the newspaper'], ['wireless', 'reception', 'Listen to the wireless'], ['phone', 'reception', 'Answer the telephone'], ['lost', 'reception', 'Search the lost property'], ['post', 'reception', 'Sort the letters'], ['tv', 'lounge', 'Watch the television'], ['scope', 'terrace', 'Look through the telescope'], ['cook', 'kitchen', 'Cook, so that guests will talk'], ['bags', 'reception', 'Carry sandbags to the gate'], ['generator', 'terrace', 'Get the generator ready']];
const plans = () => { // everything there is to do today, and a short cut to each
  const list = make('div', 'list', ...PLACES.filter(([id]) => !TASKS.includes(id) || R.today(g).includes(id)).map(([id, at, text]) => {
    const room = at ?? spotOn(id)[0], task = TASKS.includes(id), done = JOBS[id] || task || id === 'boat' ? g.done[id] : g.used.includes(id), cost = task ? '1 hour' : id === 'boat' ? hours(R.rowing(g)) : JOBS[id] ? `${R.JOBS[id]} ${R.JOBS[id] === 1 ? 'hour' : 'hours'}` : 'free', b = button('', () => { $('book').close(); cut(() => roam(room, MAP[room].spots[id][0])); });
    b.className = 'todo'; b.append(make('span', '', text), make('span', '', done ? 'Done' : `${room[0].toUpperCase()}${room.slice(1).replace(/(\d)/, ' $1')}, ${cost}`)); b.disabled = task ? !R.canPlay(g, id) : id === 'boat' ? !R.canRow(g) : JOBS[id] ? !R.canDo(g, id) : id === 'post' && !g.mail.length; return b;
  }));
  book('Things to do today', make('p', '', `You have ${g.hours} ${g.hours === 1 ? 'hour' : 'hours'} left. Checking a guest in their room takes one hour. Pick something to go there.`), list);
};
const home = (id) => { const f = g.people[id].floor; return () => (f ? roam(roomOf(f), MAP[roomOf(f)].spots[R.housed(g, f).indexOf(id) === 1 ? 'doorB' : 'doorA'][0]) : roam('lounge', LIFT)); };
const chat = (id) => {
  const w = R.testimony(g, id), p = g.people[id], parts = [CAST[id].day[(g.night - 1) % 2], p.pressed === 'hurt' && g.kills.length > 0 && SULK, w && (g.done.cook ? HEARD[w.heard] : HUNGRY), id === 'granny' && CAT[g.cat ?? 0]].filter(Boolean);
  return [parts.join(' '), [w && g.done.cook && `About the night ${CAST[w.victim].short} was taken.`, p.night === g.night && `${CAST[id].short} came in last night.`].filter(Boolean).join(' '), parts];
};
const visit = (id, line, note = '') => {
  when(); if (line === undefined) { const c = chat(id); [line, note] = c; speak(...c[2].map((x) => [id, x])); } say(line, note);
  offer(paired([...checks(id, (l, n) => visit(id, l, n), g.hours < 1), [stage.zoom ? 'Step back' : 'Look closer', () => { set({ zoom: stage.zoom ? 0 : 1 }); visit(id, $('line').textContent, $('note').textContent); }],
    ['Move them', () => { set({ zoom: 0 }); const now = [$('line').textContent, $('note').textContent]; chooseFloor(id, (f) => { R.move(g, id, f); save(); play('ride'); cut(home(id)); }, () => visit(id, ...now)); }], ['Send them down', () => sure(id), { look: 'grave' }], ['Press them: 1 hour', () => accuse(id), { off: !R.canPress(g, id), look: 'grave' }], ['Say a name: 1 hour', () => { const now = [$('line').textContent, $('note').textContent]; pickName(id, () => visit(id, ...now)); }, { off: !R.canName(g, id) }], g.mail.some((_, i) => R.canGive(g, i)) && ['Give them a letter: 1 hour', () => pickLetter(id)], ['Leave', () => cut(home(id))]]));
};
const pickLetter = (id) => { say('Which letter?', 'You know them by their postmarks.'); offer([...g.mail.map((m, i) => R.canGive(g, i) && [`The one from ${cityOf(m.to)}`, () => hand(i, id)]), ['Back', () => visit(id), { look: 'wide' }]]); };
const sure = (id) => { say('', `Send ${CAST[id].short} down to the water? If you are wrong, the others will stop helping you, and every day will be an hour shorter.`); offer([['Send them down', () => sendDown(id), { look: 'grave' }], ['No', () => visit(id)]]); };
const sendDown = async (id) => {
  let said;
  R.evict(g, id); save(); play('ride');
  await cut(() => { set({ place: 'lobby', who: id, zoom: 0, going: 'down', since: before, still: true }); say(CAST[id].sent); said = speak([id, CAST[id].sent]); }); await finish(said);
  const fake = g.people[id].fake, shown = ABOUT[id][fake ? 'never' : 'only']; play(fake ? 'wrong' : 'fine'); say(CAST[id].sent, shown); speak([ME, shown]);
  offer([['Go back up', () => cut(() => roam('lounge', LIFT)), { look: 'wide' }]]);
};

const fate = (id) => { const p = g.people[id], up = { in: ['alive when the lift stopped', 'still in the hotel'], killed: ['taken in the night', ''], refused: ['turned away', 'turned away'], safe: [p.found ? 'alive on the cinema roof, because you rowed out' : 'alive on the cinema roof, with your life ring', ''], sent: ['sent back down by you', 'sent back down by you'], freed: ['', `set free. He was ${p.soul && manOf(p.soul).name}`], coming: ['never reached the gate', 'never reached the gate'] }[p.status][+p.fake]; return `${CAST[id].name}: ${p.fake ? 'not a person' : 'a person'}, ${up}.`; };
const GAVE = { eyes: 'eyes that opened in the light', teeth: 'a second row of teeth', hands: 'too many fingers', breath: 'no breath', drip: 'water running up instead of down', story: 'an answer the register proves wrong' };
const tells = (id) => { const p = g.people[id], list = p.signs.map((x) => GAVE[x]).join(', '); return !list ? [] : [p.fake ? `The signs: ${list}.` : `Only a scare: ${list}.`]; };
const tally = (heading, text) => {
  g.phase = 'over'; save(); say(heading, text);
  offer([['Who was who', () => { $('bookname').textContent = 'Who was who'; $('pages').replaceChildren(...Object.keys(g.people).map((id) => entry(fate(id), tells(id)))); $('book').showModal(); }], ['Main menu', () => cut(title)]]);
};
const lost = () => {
  play('wrong'); set({ place: 'lobby', who: null, still: true, zoom: 0 });
  tell((g.over === 'taken' ? TAKEN : ALONE).map((x) => [x]), () => tally('The lift is out of service.', `You lasted ${g.night} ${g.night === 1 ? 'night' : 'nights'}.`));
};
const finale = () => {
  when(); set({ place: 'lobby', who: null, zoom: 0, still: false }); play('ride');
  const ghosts = Object.keys(g.people).filter((id) => { const p = g.people[id]; return !p.fake && ['killed', 'refused', 'sent'].includes(p.status); });
  tell([[SEVEN[0]], [SEVEN[1], undefined, () => play('ride')]], () => cut(() => {
    play('bell'); set({ place: 'seven', ghosts });
    tell([[SEVEN[2]], ...g.report.map(news), [LOST[ghosts.length ? 1 : 0]], [LAST[0]]], () => drop([LOG[2]], () => tell([[LAST[1]], ...(g.freed.length ? [[DRY]] : [])], () => cut(descend))));
  }));
};
// The winch. The men who were not named at the gate are on the end of the rope, one after another.
const descend = () => {
  Object.assign(game, { id: 'pit', who: null, s: T.newRope(rng(g.seed + 1901), R.winch(g)), on: false, noise: {}, told: {}, done: lastChoice }); Object.assign(touch, { used: false, down: false }); touch.keys.clear(); Object.assign(me, { face: -1, step: null }); set({ place: 'pit', who: null, zoom: 0 }); when();
  tell(PIT.map((x) => [x]), () => { say('', ROPE.how); offer([[ROPE.start, () => { game.on = true; onRope(); }, { look: 'wide' }]]); });
};
const onRope = (tried = []) => { // who is calling, or what to do about it
  const s = game.s, id = T.caller(s), last = s.up.at(-1), up = last && !tried.length ? `${manOf(last).name} ${ROPE.up} ` : ''; game.told.at = `${s.up.length}${s.mode}`; if (s.over) return;
  if (s.mode === 'haul') { offer([]); document.activeElement?.blur(); return say('', s.sure.includes(id) ? `${up}Next, ${manOf(id).name}. ${ROPE.sure}` : `${manOf(id).name}. ${ROPE.haul}`); }
  if (!tried.length) speak([id, MEN[id].below]); say(MEN[id].below, tried.length ? ROPE.wrong : `${up}${ROPE.who}`);
  offer(paired(SEVENTH.filter((x) => s.line.includes(x.id)).map((x) => [x.name, () => { if (!game.on) return; const how = T.call(s, x.id); feel(how === 'right' ? 'relieved' : 'afraid', 3); if (how === 'right') { play('fine'); speak([ME, called(x.id)]); onRope(); } else { play('splash'); onRope([...tried, x.id]); } }, { off: tried.includes(x.id) }])));
};
const atRope = (s) => { // what the liftman notices while he winds
  if (s.over) return; const was = game.told, now = { slip: s.slips, wave: s.waves + +(T.wary(s) && s.mode === 'haul'), half: +(s.water > 0.5), late: +(s.water > 0.8) }; if (was.at !== `${s.up.length}${s.mode}`) onRope();
  else if (s.mode === 'haul') for (const k of Object.keys(now)) if (now[k] > (was[k] ?? 0)) { say('', ROPE[k]); feel(k === 'wave' ? 'uneasy' : 'afraid', 3); }
  game.told = { ...game.told, ...now }; heartbeat(s.water > 0.45 ? Math.min(1, s.water) : 0); const clock = `Water ${Math.min(100, Math.floor(s.water * 100))}%. ${g.freed.length + s.up.length} of 7 up`; if ($('when').textContent !== clock) $('when').textContent = clock;
};
const lastChoice = () => {
  const can = R.ways(g, game.s.up); heartbeat(0); hush(); me.busy = false; if (can[0] === 'again') return ending('again');
  const line = ASK[can[0] === 'home' ? 'all' : 'some']; feel('sad', 60); say('', line); speak([ME, line]); offer(can.map((how) => [LASTLY[how], () => ending(how), { look: 'wide' }]));
};
const ending = (how) => cut(() => {
  const { up, line } = game.s, end = { how, men: [...g.freed, ...up], left: [...line], since: before }; if (!R.decide(g, up, how)) return; save(); when(); feel(how === 'home' ? 'relieved' : how === 'below' ? 'calm' : 'sad', 90); Object.assign(me, { face: -1, step: null });
  set(['shift', 'again'].includes(how) ? { place: 'lobby', who: null, zoom: 0, still: false, end } : { place: 'end', who: null, zoom: 0, end }); play(how === 'again' ? 'splash' : 'bell'); $('card').textContent = ENDING[how].title; $('card').className = 'high'; $('card').hidden = false;
  tell(ENDING[how].text.map((x, i) => [x, undefined, () => { $('card').hidden = i > 0; }]), () => { $('card').hidden = true; $('card').className = ''; cut(aftermath); });
});
// One photograph for each of them, in the order they came to the gate.
const outcome = (id) => { const p = g.people[id]; return p.fake ? 'real' : ['in', 'safe'].includes(p.status) ? 'alive' : 'lost'; };
const aftermath = () => {
  const all = g.nights.flat(), lived = all.filter((id) => outcome(id) === 'alive').length, up = g.freed.length + g.raised.length;
  tell(all.map((id) => { const line = EPILOGUE[id][outcome(id)]; return [line, [['reader', line]], () => { play('paper'); set({ place: 'photo', photo: { all: all.slice(0, all.indexOf(id) + 1), now: id, since: before } }); }]; }), () => cut(() => {
    set({ place: 'photo', who: null, photo: { all, now: null, since: before } }); tally(`${ENDING[g.over].title}.`, `${lived} of the ${all.length - 4} real people who came to your gate lived. ${up === 7 ? 'All seven were called by name, and came up' : up ? `${up} of the seven ${up === 1 ? 'was' : 'were'} called by name and came up` : 'None of the seven came up'}.`);
  }));
};

const entry = (text, found = []) => { const p = document.createElement('p'); p.textContent = text; for (const f of found) { const e = document.createElement('em'); e.textContent = f; p.append(e); } return p; };
// ---------- register, papers and menus ----------
const book = (name, ...inside) => { $('bookname').textContent = name; $('pages').replaceChildren(...inside); if (!$('book').open) $('book').showModal(); $('book').scrollTop = 0; };
const button = (text, act) => { const b = document.createElement('button'); b.textContent = text; b.onclick = () => { play('tick'); act(); }; return b; };
const byName = Object.keys(CAST).sort((x, y) => CAST[x].name.localeCompare(CAST[y].name));
// The register opens at whoever is in front of you. The rest are one tap away.
const make = (tag, look, ...inside) => { const e = document.createElement(tag); e.className = look; e.append(...inside); return e; };
const portrait = (id) => { const [el, c] = canvas(150, 160, 2), v = VISITORS[id]; c.translate(75, 62); c.scale(0.72, 0.72); c.translate(0, v.head); drawVisitor(c, id, 1, {}, 41); el.setAttribute('aria-hidden', 'true'); return el; };
const whereabouts = (id) => { const p = g.people[id]; return p.status === 'in' ? `On floor ${p.floor}` : p.status === 'killed' ? 'Taken in the night' : p.status === 'refused' ? 'Turned away' : p.status === 'safe' ? 'On the cinema roof' : p.status === 'sent' ? 'Sent back down' : p.status === 'freed' ? `Set free. It was ${manOf(p.soul).name}` : R.visitor(g) === id ? 'At the gate now' : 'Not seen yet'; };
const register = (id) => {
  const c = CAST[id], p = g.people[id], seen = Object.keys(p.seen), list = (items) => make('ul', '', ...items.map((x) => make('li', '', x)));
  const person = make('div', 'person', portrait(id), make('div', '', make('h3', '', c.name), make('p', 'where', `From ${c.from}. ${c.room ? `Room ${c.room}` : 'Known at the gate'}. ${whereabouts(id)}.`)));
  const names = make('div', 'names', ...byName.map((n) => { const b = button(CAST[n].short, () => register(n)); if (n === id) b.setAttribute('aria-current', 'true'); return b; }), button('The seven', theSeven));
  book('Register', names, person, make('h4', '', 'What is known'), list(c.book), make('h4', '', 'What you have seen'), list(seen.length || p.letters || p.trace || p.dish ? [...seen.map((x) => make('span', p.seen[x], seenText(id, x))), ...(p.pressed === 'crack' ? [make('span', 'bad', `Under the face: ${MEN[p.soul].under} It was holding ${MEN[p.soul].thing}.`)] : []), ...(p.letters ?? []).map((l) => `Given the letter from ${cityOf(l.to)}. ${REPLY[l.how](id)}`), ...(p.dish ? [`Cooked for them: ${DISHES[id].name}. ${{ joy: DISHES[id].joy, flat: FLAT, kind: KIND }[p.dish]}`] : []), ...(p.trace ? [TRACE[id][p.trace]] : [])] : ['Nothing yet']));
};
const theSeven = () => { // every name you have read, and what the letter said about him
  const have = names(), row = make('div', 'names', button('Back to the guests', () => $('open').click())), left = SEVENTH.length - have.length;
  book('The seven', row, entry('Seven men drowned under this hotel in 1901. The wage book has their numbers in it, and no names. Their letters do.'), ...have.flatMap((x) => [make('h4', '', x.name), make('ul', '', ...[...x.text, R.freed(g, x.id) ? 'You said his name. He is free.' : g.up.some((n) => g.old[n - 1] === x.id) ? 'You sent his letter up to him.' : ''].filter(Boolean).map((l) => make('li', '', l)))]), ...(left ? [entry(`${left} ${left === 1 ? 'name' : 'names'} still to find, in the morning post or in the drowned post office.`)] : []));
};
$('open').onclick = () => { play('paper'); register(stage.who ?? R.visitor(g) ?? R.housed(g)[0] ?? byName[0]); };
const papers = () => {
  const have = found(), list = document.createElement('div'); list.className = 'list';
  list.append(...ALL.map((p) => { const b = button(have.includes(p.id) ? p.title : 'Not found yet', () => { sheet(p); $('paper').showModal(); play('paper'); speak(...p.text.map((x) => [p.by, x])); $('paper').onclose = () => { $('paper').onclose = null; hush(); }; }); b.disabled = !have.includes(p.id); return b; }));
  book('Papers', entry(`${have.length} of ${ALL.length} found. Look in the lift, in the lost property cupboard and in the post.`), list);
};
const slider = (name, k) => { const l = document.createElement('label'), i = document.createElement('input'); l.textContent = name; Object.assign(i, { type: 'range', min: 0, max: 1, step: 0.1, value: volume[k] }); i.oninput = () => { setVolume(k, +i.value); keep(SET, { ...volume, auto: auto.on }); }; i.onchange = () => { if (k === 'voice') speak([ME, WHY]); else if (k === 'sound') play('bell'); }; l.append(i); return l; };
const tick = (name) => { const l = document.createElement('label'), i = document.createElement('input'); l.textContent = name; i.type = 'checkbox'; i.checked = auto.on; i.onchange = () => { auto.on = i.checked; keep(SET, { ...volume, auto: auto.on }); }; l.append(i); return l; };
const settings = () => book('Settings', slider('Voices', 'voice'), slider('Music', 'music'), slider('Rain and other sounds', 'sound'), tick('Story plays by itself'), entry('Every spoken line is also written on screen. If your device asks for less motion, the picture keeps still.'));
const how = () => book('How to play', ...HOW.map((x) => entry(x)));
const credits = () => book('Credits', entry('A game by sorodent, made with Claude.'), entry('Voices: recorded with Kokoro-82M by hexgrad, Apache 2.0.'), entry('Font: Almendra by Ana Sanfelippo, Open Font License.'), entry('Pictures and other sounds are made by the game itself.'));
$('menu').onclick = () => { hush(); const list = document.createElement('div'); list.className = 'list'; list.append(button('Papers', papers), button('How to play', how), button('Settings', settings), button('Save and leave', () => { $('book').close(); clearTimeout(lull); cut(title); })); book('Menu', list); };
$('shut').onclick = () => $('book').close(); $('keep').onclick = () => $('paper').close();

const begin = () => {
  front(false); $('open').hidden = true; g = R.newGame(Number(new URLSearchParams(location.search).get('seed')) || Date.now() % 1e9, Object.keys(CAST)); level = 0;
  // The story varies between games: which broadcast is on the air, and which papers turn up. Unseen ones come first.
  const seen = found(), mix = PAPERS.map((p, i) => [seen.includes(p.id) * 10 + ((g.seed * (i + 3)) % 97) / 97, p.id]).sort((x, y) => x[0] - y[0]); g.air = g.seed % 2; g.papers = mix.slice(0, 2).map((x) => x[1]);
  const shots = [shot('outside', [800, 420, 1.05], [900, 440, 1.3], 11), shot('map', [800, 300, 1.25], [800, 560, 1.7], 12), shot('outside', [1100, 250, 2.1], [1100, 640, 2.3], 12), shot('house', [800, 330, 1.4], [800, 200, 2], 11), { place: 'lobby', shot: null }];
  $('title').hidden = true; tell(INTRO.map((x, n) => [x, undefined, () => { const o = shots[n]; if (o.shot) o.shot.since = before; set(o); }]), () => { set({ place: 'lobby', shot: null }); save(); $('open').hidden = false; arrive(); });
};
const nightfall = () => { const [name, line] = NIGHT[g.night]; set({ place: 'lobby', who: null, zoom: 0, still: false }); when(); $('card').textContent = `Night ${g.night}. ${name}`; $('card').hidden = false; const dark = g.event.kind === 'blackout' ? happened() : []; tell([[line], ...dark.map(([a, b, c]) => [a, b, () => { $('card').hidden = true; c?.(); }])], () => { $('card').hidden = true; set({ place: 'lobby', storm: 0, shot: null }); arrive(); }); };
const front = (on) => { document.body.classList.toggle('front', on); for (const id of ['open', 'menu']) $(id).hidden = on; $('title').hidden = !on; if (on) $('when').textContent = ''; nerve(null); if (on) heartbeat(0); };
const title = () => {
  const old = load(), have = found().length; g = null; front(true); say('', ''); $('tags').replaceChildren(); $('card').hidden = true; set({ place: 'shot', shot: HOME, who: null, zoom: 0, still: false });
  const fresh = () => cut(begin);
  offer([old && [old.phase === 'last' ? 'Continue, the last night' : `Continue, ${old.phase === 'day' ? 'day' : 'night'} ${old.night}`, () => cut(() => { g = old; front(false); if (g.phase === 'last') finale(); else if (g.phase === 'day') roam('lounge', LIFT); else arrive(); })],
    ['New game', () => { if (!old) return fresh(); say('', 'This replaces your saved game.'); offer([['Start again', fresh, { look: 'grave' }], ['Back', title]]); }], ['How to play', how], [`Papers, ${have} of ${ALL.length}`, papers], ['Settings', settings], ['Credits', credits]]);
};
for (const [k, v] of Object.entries(read(SET, {}))) if (k in volume && v >= 0 && v <= 1) volume[k] = v; else if (k === 'auto') auto.on = v === true;
const shine = (px, py) => { const [x, y, k] = LAMP(); post.to = [Math.max(-330 * k, Math.min(330 * k, px - x)), Math.max(-220 * k, Math.min(220 * k, py - y))]; };
const WAY = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (stage.place === 'room' && WAY[e.key]) { e.preventDefault(); me.key = WAY[e.key]; me.to = me.then = null; }
  if (stage.place === 'room' && me.on && !e.repeat && ['e', 'E', 'ArrowUp'].includes(e.key)) { const b = closest(); if (b) use(b.dataset.spot); }
  if (stage.place === 'post' && post.lamp) { const d = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -45], ArrowDown: [0, 45] }[e.key], [x, y] = LAMP(); if (d) { e.preventDefault(); shine(x + post.to[0] + d[0], y + post.to[1] + d[1]); } }
  if (stage.place === 'scope') { const [x, y] = scope.to, d = { ArrowLeft: [-90, 0], ArrowRight: [90, 0], ArrowUp: [0, -70], ArrowDown: [0, 70] }[e.key]; if (d) { e.preventDefault(); scope.point(x + d[0], y + d[1]); } }
});
const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'], PUSH = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
addEventListener('keydown', (e) => {
  if (!game.on || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (KEYS.includes(k)) { e.preventDefault(); touch.keys.add(k); if (!e.repeat) touch.push = PUSH[k]; } else if ((k === ' ' || k === 'Enter') && e.target.tagName !== 'BUTTON' && !e.repeat) { e.preventDefault(); if (stage.place === 'trip') flicker(); else if (stage.place === 'pit') touch.keys.add(k); else touch.act = true; }
});
addEventListener('keyup', (e) => touch.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); addEventListener('blur', () => { touch.keys.clear(); touch.down = false; });
const grip = (e) => { const f = stage.place === 'game' ? tabletop() : fitted(); Object.assign(touch, { x: (e.clientX - f.x) / f.s, y: (e.clientY - f.y) / f.s, used: true }); };
view.addEventListener('pointerdown', (e) => { if (!game.on) return; grip(e); touch.down = touch.tap = true; view.setPointerCapture(e.pointerId); });
view.addEventListener('pointermove', (e) => { if (game.on) grip(e); }); for (const x of ['pointerup', 'pointercancel']) view.addEventListener(x, () => { touch.down = false; });
addEventListener('keyup', (e) => { if (WAY[e.key] === me.key) me.key = 0; }); addEventListener('blur', () => { me.key = 0; });
view.addEventListener('pointerdown', (e) => {
  const f = fitted(), x = (e.clientX - f.x) / f.s, y = (e.clientY - f.y) / f.s;
  if (stage.place === 'room' && me.on) { me.to = Math.max(50, Math.min(1550, W / 2 + (x - W / 2) / 1.03)); me.then = null; }
  if (stage.place === 'scope') scope.point(x, y); else if (stage.place === 'post') shine(x, y);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && g && !document.querySelector('dialog[open]')) { e.preventDefault(); $('menu').click(); } });
const resize = () => { const d = Math.min(devicePixelRatio, 2, 2560 / innerWidth); view.width = innerWidth * d; view.height = innerHeight * d; place(); };
addEventListener('resize', resize); addEventListener('pointermove', (e) => { if ((stage.place === 'scope' || stage.place === 'post') && e.target === view) { const f = fitted(); (stage.place === 'scope' ? scope.point : shine)((e.clientX - f.x) / f.s, (e.clientY - f.y) / f.s); } mouse = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; });
if (location.hostname === '127.0.0.1') window.lift = { stage, set, me, game, tabletop, fitted, get g() { return g; } };
resize(); title(); loadVoices(); requestAnimationFrame(frame);
