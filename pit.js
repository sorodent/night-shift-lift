// The foundation pit, before dawn on 3 July 1901. The rules are in rope.js; this only draws them.
import { Pen, INK, rng, wash, blob, box } from './paint.js';
import { W, H, canvas, glow } from './lobby.js';
import { putMan } from './men.js';
import * as T from './rope.js';

const TOP = 400, LEFT = 762, RIGHT = 1088, ROPE = 925, PULLEY = 116, quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const SHELF = [[812, 846], [1040, 846], [812, 706], [1040, 706], [812, 566], [1040, 566]]; // where the men wait
let scene;
const pit = () => (scene ??= (() => {
  const [el, c] = canvas(W, H, 1.6), r = rng(191), g = new Pen(c, 93);
  const sky = c.createLinearGradient(0, 0, 0, TOP + 60); sky.addColorStop(0, '#10132c'); sky.addColorStop(0.6, '#2b2f58'); sky.addColorStop(1, '#7a5470'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) wash(c, r, blob(r() * W, r() * 330, 150 + r() * 170, 26 + r() * 50), ['#171a38', '#33305c', '#4d3f66', '#232848'][i % 4], { alpha: 0.42 });
  glow(c, 1500, 380, 420, 'rgba(255,170,130,.28)');
  // two floors of a hotel that will have ten
  for (const [y, h] of [[262, 138], [150, 112]]) { g.shape(quad(56, y, 420, h), '#3c2f48', { sharp: true, w: 5, hatch: 10 }); for (let i = 0; i < 5; i++) g.shape([[84 + i * 78, y + h - 18], [84 + i * 78, y + 44], [104 + i * 78, y + 28], [124 + i * 78, y + 44], [124 + i * 78, y + h - 18]], '#171530', { w: 3.4, shade: null }); }
  for (const x of [30, 150, 270, 390, 500]) g.line([[x, TOP], [x + 3, 60]], 7, { colour: '#6b4a34' }); for (const y of [96, 210, 322]) g.line([[14, y], [270, y - 5], [520, y + 3]], 7, { colour: '#6b4a34' }); g.line([[30, 330], [150, 210]], 5, { colour: '#6b4a34' }); g.line([[390, 210], [500, 96]], 5, { colour: '#6b4a34' });
  // the ground, cut open
  const earth = c.createLinearGradient(0, TOP, 0, H); earth.addColorStop(0, '#57414a'); earth.addColorStop(1, '#211c2e');
  for (const [x, w] of [[-20, LEFT + 20], [RIGHT, W - RIGHT + 20]]) { c.fillStyle = earth; c.fillRect(x, TOP, w, H - TOP); c.save(); c.beginPath(); c.rect(x, TOP, w, H - TOP); c.clip(); for (let i = 0; i < 24; i++) wash(c, r, blob(x + r() * w, TOP + r() * 500, 120, 40), ['#6a4f4c', '#3a2f42', '#4f4350'][i % 3], { alpha: 0.35 }); for (let i = 0; i < 46; i++) g.shape(blob(x + r() * w, TOP + 50 + r() * 440, 12 + r() * 22, 9 + r() * 13, 7), ['#75616a', '#54485a', '#8a7468'][i % 3], { w: 3, hatch: 7 }); c.restore(); g.line([[x, TOP], [x + w / 2, TOP - 4], [x + w, TOP]], 8); }
  const deep = c.createLinearGradient(0, TOP, 0, H); deep.addColorStop(0, '#2c2838'); deep.addColorStop(1, '#0d0f1e'); c.fillStyle = deep; c.fillRect(LEFT, TOP - 4, RIGHT - LEFT, H);
  for (let y = TOP + 6, n = 0; y < H; y += 44, n++) for (let x = LEFT + (n % 2 ? -34 : 0); x < RIGHT; x += 68) { c.save(); c.beginPath(); c.rect(LEFT, TOP, RIGHT - LEFT, H); c.clip(); g.shape(quad(x + 2, y, 64, 40), ['#3b3546', '#332f40', '#443b48'][Math.floor(r() * 3)], { w: 2.6, sharp: true, shade: [5, 5], hatch: 0 }); c.restore(); }
  for (const x of [LEFT, RIGHT]) g.line([[x, TOP - 8], [x + 3, 650], [x, H + 10]], 13, { colour: '#6b4a34' });
  for (const [x, y] of SHELF) g.shape(quad(x - 48, y, 96, 15), '#7a5438', { sharp: true, w: 4, hatch: 6 });
  for (const x of [882, 962]) { g.line([[x, TOP + 20], [x + 1, H]], 2, { colour: 'rgba(120,110,140,.3)' }); }
  for (let n = 1; n < 5; n++) { g.line([[LEFT + 8, TOP + n * 100], [LEFT + 30, TOP + n * 100]], 5, { colour: '#d8cba6' }); } // how far the water has come
  // the crane over it, and the drum that winds the rope
  g.limb([[668, TOP], [ROPE - 6, PULLEY - 8]], 15, '#7a5438'); g.limb([[1070, TOP], [ROPE + 6, PULLEY - 8]], 13, '#6b4a34'); g.limb([[752, 296], [1034, 296]], 9, '#6b4a34'); g.dot(ROPE, PULLEY, 23); g.dot(ROPE, PULLEY, 17, 17, '#b98a3c'); g.dot(ROPE, PULLEY, 5);
  for (const x of [596, 690]) g.shape([[x - 9, TOP], [x - 5, 306], [x + 9, 306], [x + 13, TOP]], '#6b4a34', { sharp: true, w: 4.4, hatch: 6 });
  // the sea wall
  g.shape([[1176, TOP + 6], [1188, 274], [1262, 274], [1278, TOP + 6]], '#77685e', { sharp: true, w: 5.5, hatch: 9 }); for (const y of [308, 342, 374]) g.line([[1184, y], [1270, y + 2]], 3); g.line([[1226, 278], [1212, 312], [1236, 344], [1218, 398]], 5);
  g.line([[812, 300], [812, 322]], 4); glow(c, 812, 340, 260, 'rgba(255,196,100,.75)'); glow(c, 600, 330, 190, 'rgba(255,196,100,.4)'); g.shape([[798, 322], [826, 322], [830, 360], [794, 360]], '#fff0b4', { sharp: true, w: 4, shade: null });
  return el;
})());

const swellAt = (s) => (s.mode !== 'haul' ? 0 : T.swell(s) ? 1 - Math.max(0, -s.wave - T.SWELL + 0.35) / 0.35 : T.wary(s) ? 1 - s.wave / T.WARN : 0); // how far the next wave has climbed
// `crew` draws one helper at a time at (x, feet), `man` is the liftman, already drawn.
export const drawPit = (c, s, t, still, { crew, man }) => {
  const k = still ? 0 : 1, boil = Math.floor(t * 6 * k), wave = swellAt(s), over = T.swell(s) && s.mode === 'haul', level = Math.min(1, s.water), sea = H - 22 - level * (H - 22 - TOP) + Math.sin(t * 1.7 * k) * 3;
  c.drawImage(pit(), 0, 0, W, H);
  // the open sea, standing higher than the ground
  const top = (x) => 318 - level * 26 - wave * 74 * Math.exp(-(((x - 1290) / 150) ** 2)) + Math.sin(x * 0.02 + t * 1.8 * k) * 7; c.save(); c.beginPath(); c.moveTo(1262, TOP + 2); for (let x = 1262; x <= W + 20; x += 14) c.lineTo(x, top(x)); c.lineTo(W + 20, TOP + 2); c.closePath(); c.fillStyle = '#29466a'; c.fill(); c.clip(); c.strokeStyle = 'rgba(190,215,235,.4)'; c.lineWidth = 3; for (let y = 24; y < 110; y += 24) { c.beginPath(); for (let x = 1262; x <= W + 20; x += 14) c[x === 1262 ? 'moveTo' : 'lineTo'](x, top(x) + y + Math.sin(x * 0.05 + y) * 4); c.stroke(); } c.restore();
  c.strokeStyle = wave ? '#f4fbff' : 'rgba(225,238,245,.7)'; c.lineWidth = 4 + wave * 5; c.lineCap = 'round'; c.beginPath(); for (let x = 1262; x <= W + 20; x += 14) c[x === 1262 ? 'moveTo' : 'lineTo'](x, top(x)); c.stroke();
  // everyone who came to help, behind the winch
  crew.forEach((draw, i) => draw(440 - i * 58 + (i % 2) * 8, TOP + 4 - (i % 2) * 12));
  const angle = s.angle ?? 0; c.save(); c.translate(643, 312); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 54, 44, 0, 0, 7); c.fill(); c.fillStyle = '#8a5f3c'; c.beginPath(); c.ellipse(0, 0, 49, 39, 0, 0, 7); c.fill(); c.strokeStyle = '#d8bd84'; c.lineWidth = 5; for (let i = -3; i < 4; i++) { c.beginPath(); c.ellipse(i * 12, 0, 6, 39 - Math.abs(i) * 3, 0, 0, 7); c.stroke(); } c.restore();
  const hx = 612 + Math.cos(angle) * 34, hy = 306 + Math.sin(angle) * 34; c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.moveTo(612, 306); c.lineTo(hx, hy); c.stroke(); c.strokeStyle = '#b98a3c'; c.lineWidth = 9; c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(hx, hy, 10, 0, 7); c.fill();
  c.save(); c.translate(532, TOP + 6); c.scale(-0.44, 0.44); c.drawImage(man, -180, -450, 360, 470); c.restore();
  // the rope: it goes red as it strains
  const y = 838 - s.height * 330, bad = s.strain, shake = bad > 0.5 && k ? Math.sin(t * 70) * (bad - 0.5) * 9 : 0, hung = s.mode === 'haul' && !s.over, end = hung ? y - 176 : 640; const lines = (w, colour) => { c.strokeStyle = colour; c.lineWidth = w; c.beginPath(); c.moveTo(660, 276); c.lineTo(ROPE - 14, PULLEY - 10); c.moveTo(ROPE + 1, PULLEY + 14); c.quadraticCurveTo(ROPE + shake * 2, (PULLEY + end) / 2, ROPE + shake, end + (hung ? 30 : 0)); c.stroke(); }; lines(10, INK); lines(5.5, `rgb(${216 + bad * 30},${Math.round(189 - bad * 130)},${Math.round(132 - bad * 90)})`);
  // the men still down there climb from shelf to shelf ahead of the water
  const wait = s.line.slice(hung ? 1 : 0); wait.slice(hung ? 0 : 1).forEach((id, i) => { const row = Math.floor(i / 2), [x0, y0] = SHELF[i], stand = Math.min(y0, Math.max(TOP + 118 - row * 24, sea + 26 - row * 92)), x = x0 + (stand < y0 - 4 ? (i % 2 ? -1 : 1) * row * 24 : 0); putMan(c, id, 'stand', boil + i, x, stand, 0.36); glow(c, x - 13, stand - 60, 62, 'rgba(255,196,110,.5)'); });
  if (s.line.length && !hung) { putMan(c, s.line[0], 'stand', 0, ROPE, Math.min(880, sea + 40), 0.42, 0.93); c.strokeStyle = 'rgba(255,214,130,.9)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = still ? i / 3 : (t * 0.6 + i / 3) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.arc(ROPE, Math.min(880, sea + 40) - 150, 26 + q * 66, -2.5, -0.64); c.stroke(); } c.globalAlpha = 1; }
  if (hung) { c.save(); c.translate(ROPE + shake, y); c.rotate(k * Math.sin(t * 1.6) * 0.03); putMan(c, s.line[0], 'hang', boil, 0, 0, 0.42); c.restore(); glow(c, ROPE, y - 80, 110, 'rgba(255,196,110,.35)'); }
  // the wave comes over the wall and down into the pit
  if (over) { const f = Math.min(1, -s.wave / 0.35); c.save(); c.globalAlpha = 0.85 * wave; const pour = c.createLinearGradient(1190, 0, 1000, 0); pour.addColorStop(0, '#a9cbe0'); pour.addColorStop(1, '#5d8bb0'); c.fillStyle = pour; c.beginPath(); c.moveTo(1290, 262); c.quadraticCurveTo(1190, 236, 1130, 330); c.quadraticCurveTo(1066, 420, 1040, TOP + (sea - TOP) * f); c.lineTo(1086, TOP + (sea - TOP) * f); c.quadraticCurveTo(1120, 430, 1176, 372); c.quadraticCurveTo(1220, 300, 1300, 300); c.closePath(); c.fill(); c.strokeStyle = '#f0f8fc'; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 16; i++) { c.fillStyle = '#eaf5fb'; c.beginPath(); c.arc(1062 + Math.sin(i * 9 + t * 11) * 44, sea - 8 - Math.abs(Math.sin(i * 5 + t * 8)) * 62, 3 + i % 4, 0, 7); c.fill(); } c.restore(); }
  c.save(); c.beginPath(); c.rect(LEFT, TOP - 6, RIGHT - LEFT, H); c.clip(); const w = c.createLinearGradient(0, sea, 0, H); w.addColorStop(0, 'rgba(58,112,138,.78)'); w.addColorStop(1, 'rgba(10,26,48,.95)'); c.fillStyle = w; c.beginPath(); c.moveTo(LEFT, H); const rough = over ? 13 : 4; for (let x = LEFT; x <= RIGHT; x += 10) c.lineTo(x, sea + Math.sin(x * 0.05 + t * 3 * k) * rough + Math.sin(x * 0.021 - t * 2 * k) * rough); c.lineTo(RIGHT, H); c.fill(); c.strokeStyle = 'rgba(220,240,245,.8)'; c.lineWidth = 3.4; c.stroke(); c.restore();
  if (!s.over && s.mode === 'haul') { // how much more the rope will take
    const [gx, gy] = [643, 216]; c.lineWidth = 17; c.strokeStyle = INK; c.beginPath(); c.arc(gx, gy, 40, Math.PI * 0.9, Math.PI * 2.1); c.stroke(); c.lineWidth = 10; c.strokeStyle = '#4a4258'; c.stroke(); c.strokeStyle = bad > 0.72 ? '#ff6a4c' : bad > 0.45 ? '#ffc24c' : '#8fd6a0'; c.beginPath(); c.arc(gx, gy, 40, Math.PI * 0.9, Math.PI * (0.9 + 1.2 * Math.max(0.02, bad))); c.stroke();
  }
  c.strokeStyle = 'rgba(210,220,240,.32)'; c.lineWidth = 1.7; c.beginPath(); for (let i = 0; i < 130; i++) { const v = 760 + (i * 53) % 500, ry = (i * 97 + t * v * k) % 940, rx = ((i * 211 - ry * 0.2) % W + W) % W; if (rx > LEFT && rx < RIGHT && ry > TOP + 60) continue; c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 30); } c.stroke();
};
