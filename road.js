// The drowned road, seen from the side. The houses stand along the far side of the water; see boat.js for the rules.
import { Pen, INK, rng, wash, blob, box } from './paint.js';
import { W, H, canvas, glow } from './lobby.js';
import { drawFace } from './people.js';
import * as B from './boat.js';

export const FAR = 520, NEAR = 716, yOf = (y) => FAR + 14 + y * (NEAR - FAR - 14), rowOf = (py) => (py - FAR - 14) / (NEAR - FAR - 14);
const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], write = (c, text, x, y, size, colour = INK) => { c.fillStyle = colour; c.font = `${size}px Almendra`; c.textAlign = 'center'; c.fillText(text, x, y); };
const lit = (g, x, y, w, h, on) => { g.shape(quad(x, y, w, h), on ? '#e8b45a' : '#22283c', { sharp: true, w: 3.4, shade: null }); g.line([[x + w / 2, y], [x + w / 2, y + h]], 2.6); g.line([[x, y + h * 0.45], [x + w, y + h * 0.45]], 2.6); };

// Every house is drawn standing on y 0, and the water covers its feet.
const plain = (g, r, x, w, h, colour) => {
  g.shape(quad(x, -h, w, h + 60), colour, { sharp: true, w: 5, hatch: 9, shade: [w * 0.1, 0], inside: () => { for (let i = 0; i < 7; i++) wash(g.c, r, blob(x + r() * w, -r() * h, 70, 40), ['#4a4668', '#6a5a70', '#3c4a62'][i % 3], { alpha: 0.32, layers: 7 }); } });
  const top = Math.floor(r() * 3); if (top === 0) g.shape([[x - 14, -h], [x + w * 0.2, -h - 54], [x + w * 0.8, -h - 58], [x + w + 14, -h]], '#5a3a44', { sharp: true, w: 5, hatch: 8 }); else g.shape(quad(x - 10, -h - 16, w + 20, 20), colour, { sharp: true, w: 4.4, shade: null });
  if (top === 1) { g.shape(quad(x + w * 0.6, -h - 62, 26, 48), '#5a3a44', { sharp: true, w: 4, hatch: 5 }); g.shape(blob(x + w * 0.28, -h - 34, 30, 19), '#4a4650', { w: 4, hatch: 5 }); }
  for (let y = -h + 28; y < -56; y += 86) for (let k = x + 24; k < x + w - 44; k += 66) lit(g, k, y, 36, 50, r() < 0.12); for (let i = 0; i < 3; i++) g.line([[x + 10, -12 - i * 9], [x + w / 2, -9 - i * 9], [x + w - 10, -13 - i * 9]], 2, { colour: 'rgba(150,190,180,.35)' });
};
const door = (g, colour = '#3a2a34') => { g.shape([[-46, 40], [-48, -96], [-30, -124], [30, -124], [48, -96], [46, 40]], colour, { w: 5, hatch: 6, shade: [9, 0] }); g.shape(quad(-30, -92, 60, 60), '#6d5a3a', { sharp: true, w: 3, shade: null }); glow(g.c, 0, -62, 80, 'rgba(255,190,90,.4)'); };
const STOP = {
  grocer: (g, r) => {
    plain(g, r, -190, 380, 330, '#6a6458'); door(g); for (let i = 0; i < 8; i++) g.shape([[-196 + i * 49, -190], [-147 + i * 49, -190], [-140 + i * 50, -132], [-165 + i * 50, -118], [-190 + i * 50, -132]], i % 2 ? '#e6dcc0' : '#4f8a5c', { sharp: true, w: 3.4, shade: null }); g.shape(quad(-130, -254, 260, 50), '#e2b34c', { sharp: true, w: 4, shade: null }); write(g.c, 'GROCER', 0, -217, 38);
    for (const [x, colour] of [[-150, '#c4383a'], [-104, '#d9813a'], [86, '#7fae4a'], [134, '#c9973a']]) { g.shape(quad(x - 22, -46, 46, 40), '#8a5733', { sharp: true, w: 3.4, hatch: 5 }); for (let i = 0; i < 5; i++) g.dot(x - 14 + i * 8, -50 - (i % 2) * 7, 8, 8, colour); }
  },
  chemist: (g, r) => {
    plain(g, r, -180, 360, 370, '#5a7470'); door(g, '#2f4a44'); g.shape(quad(-140, -256, 280, 50), '#e6dcc0', { sharp: true, w: 4, shade: null }); write(g.c, 'CHEMIST', 0, -219, 38, '#2f5a4a'); for (const m of [-1, 1]) { g.shape(quad(m * 118 - 40, -176, 80, 120), '#1d2f36', { sharp: true, w: 4, shade: null }); for (const y of [-126, -76]) for (let i = 0; i < 3; i++) g.shape([[m * 118 - 28 + i * 24, y], [m * 118 - 26 + i * 24, y - 22], [m * 118 - 21 + i * 24, y - 34], [m * 118 - 15 + i * 24, y - 22], [m * 118 - 13 + i * 24, y]], ['#a8323a', '#c9973a', '#4f7c8c'][i], { w: 2.4, shade: null }); }
    g.shape([[150, -330], [180, -330], [180, -304], [206, -304], [206, -274], [180, -274], [180, -248], [150, -248], [150, -274], [124, -274], [124, -304], [150, -304]], '#4fae7a', { sharp: true, w: 4.4, shade: null }); glow(g.c, 165, -289, 110, 'rgba(90,235,160,.45)');
  },
  post: (g, r) => {
    plain(g, r, -230, 460, 300, '#7a4f4a'); g.shape([[-250, -300], [0, -400], [250, -300]], '#8a5f54', { sharp: true, w: 5, hatch: 8 }); g.dot(0, -330, 32, 32); g.dot(0, -330, 27, 27, '#efe2bc'); g.line([[0, -330], [0, -352]], 4); g.line([[0, -330], [14, -322]], 4); for (const x of [-190, -120, 120, 190]) g.shape(quad(x - 14, -290, 28, 330), '#c9b494', { sharp: true, w: 4, hatch: 6, shade: [6, 0] }); door(g, '#4a2a2c'); g.shape(quad(-150, -262, 300, 46), '#a8323a', { sharp: true, w: 4, shade: null }); write(g.c, 'POST OFFICE', 0, -227, 38, '#f1e4c6');
    g.shape([[258, 30], [258, -70], [270, -92], [306, -92], [318, -70], [318, 30]], '#b7333a', { w: 5, hatch: 6 }); g.line([[270, -62], [306, -62]], 6); for (const [x, y, a] of [[-250, -14, 0.3], [250, -8, -0.4], [90, -10, 0.1]]) { g.c.save(); g.c.translate(x, y); g.c.rotate(a); g.shape(quad(-20, -13, 40, 26), '#efe6cc', { sharp: true, w: 3, shade: null }); g.line([[-20, -13], [0, 3], [20, -13]], 2); g.c.restore(); }
  },
  cinema: (g, r) => {
    plain(g, r, -250, 500, 390, '#5a3f5c'); g.shape(quad(-46, -470, 92, 250), '#8e2430', { sharp: true, w: 5, hatch: 8 }); ['R', 'E', 'G', 'A', 'L'].forEach((k, i) => write(g.c, k, 0, -426 + i * 45, 42, '#ffdf8e')); glow(g.c, 0, -350, 190, 'rgba(255,170,90,.35)');
    g.shape([[-210, -200], [210, -200], [226, -138], [-226, -138]], '#e6dcc0', { sharp: true, w: 5, shade: null }); write(g.c, 'STORM QUEEN. ALWAYS SHOWING', 0, -158, 26, '#2a2026'); for (let i = 0; i < 22; i++) g.dot(-214 + i * 20.4, -205, 5, 5, i % 3 ? '#ffdf8e' : '#8a6a4a'); door(g, '#2a1a30'); for (const m of [-1, 1]) { g.shape(quad(m * 150 - 38, -112, 76, 96), '#c9973a', { sharp: true, w: 4, shade: null }); g.shape(quad(m * 150 - 30, -104, 60, 80), m < 0 ? '#3f6f7a' : '#a8506a', { sharp: true, w: 2.4, shade: null }); g.dot(m * 150, -72, 14, 17, '#8a5a44'); }
    g.line([[-236, -470], [-150, -452], [-64, -468]], 3); for (const [x, y, colour] of [[-214, -464, '#b7433a'], [-172, -455, '#e6dcc0'], [-126, -455, '#5e8a76']]) g.shape([[x, y], [x + 30, y + 1], [x + 27, y + 42], [x + 4, y + 44]], colour, { w: 3, hatch: 5 });
  },
  train: (g, r) => {
    for (const x of [-250, -90, 90, 250]) g.shape([[x - 24, -96], [x + 24, -96], [x + 34, 60], [x - 34, 60]], '#5d5a62', { sharp: true, w: 5, hatch: 8 }); g.shape(quad(-330, -116, 660, 26), '#4a4650', { sharp: true, w: 5, hatch: 7 });
    g.shape([[-306, -132], [-310, -300], [-290, -322], [290, -322], [310, -300], [306, -132]], '#7a2f34', { w: 6, hatch: 9, shade: [0, -14] }); g.shape(quad(-306, -214, 612, 20), '#e2b34c', { sharp: true, w: 3, shade: null }); for (let i = 0; i < 7; i++) { const x = -274 + i * 82; if (i === 3) continue; lit(g, x, -296, 54, 66, i === 1 || i === 5); } g.shape(quad(-34, -300, 68, 170), '#1f1b2a', { sharp: true, w: 5, shade: null }); glow(g.c, 0, -210, 90, 'rgba(255,190,90,.4)'); for (const x of [-236, -170, 170, 236]) { g.dot(x, -124, 20, 20); g.dot(x, -124, 12, 12, '#8a8f8a'); }
    write(g.c, 'HARBOUR LINE', 200, -199, 19); g.line([[0, -96], [-2, 44]], 7, { colour: '#8a6a4a' }); g.line([[34, -96], [36, 44]], 7, { colour: '#8a6a4a' }); for (let i = 0; i < 6; i++) g.line([[0, -80 + i * 24], [35, -79 + i * 24]], 5, { colour: '#8a6a4a' });
  },
};
const inn = (g, r) => { // home: the hotel, with its gate and its one good lamp
  plain(g, r, -300, 520, 470, '#8c5560'); g.shape([[60, 40], [60, -170], [96, -226], [160, -226], [196, -170], [196, 40]], '#1f1b2a', { w: 7, shade: null }); glow(g.c, 128, -110, 200, 'rgba(255,180,80,.8)'); for (let i = 0; i < 5; i++) g.line([[76 + i * 26, -200 + Math.abs(i - 2) * 14], [76 + i * 26, 30]], 4.5); g.shape(quad(-250, -286, 380, 50), '#17131a', { sharp: true, w: 4, shade: null }); write(g.c, 'HOTEL HALCYON', -60, -249, 40, '#ffdf8e'); glow(g.c, -60, -262, 220, 'rgba(255,190,90,.4)');
};
// The whole road is painted once, in pieces, for the order the places come in that day.
const LONG = 800, pieces = new Map();
const piece = (s, n) => {
  const k = `${s.stops.map((p) => p.id).join()}${n}`; if (!pieces.has(k)) {
    if (pieces.size > 12) pieces.clear(); const [el, c] = canvas(LONG, 640, 1.4), from = n * LONG; c.translate(-from, 560); const at = (x, half, draw) => { if (x + half < from || x - half > from + LONG) return; const g = new Pen(c, 900 + Math.round(x)); c.save(); c.translate(x, 0); draw(g, rng(Math.round(x) + 3)); c.restore(); };
    const taken = [[HOTEL, 330], ...s.stops.map((p) => [p.x, 340])], r = rng(61); for (let x = -500; x < B.ROAD + 900;) { const w = 150 + r() * 110, h = 170 + r() * 230, colour = ['#4f4a62', '#5a5a68', '#64505c', '#46566a'][Math.floor(r() * 4)], mid = x + w / 2; if (taken.every(([a, half]) => Math.abs(a - mid) > half - 40)) at(mid, w, (g, q) => plain(g, q, -w / 2, w, h, colour)); x += w + (r() < 0.3 ? 34 : 4); }
    at(HOTEL, 330, inn); for (const p of s.stops) at(p.x, 350, STOP[p.id]); pieces.set(k, el);
  } return pieces.get(k);
};
const HOTEL = 160;
let skies = null; const sky = (day) => (skies ??= {})[day] ??= (() => { const [el, c] = canvas(W + 400, 620, 1), r = rng(40 + day), top = c.createLinearGradient(0, 0, 0, 560), tones = day === 1 ? ['#3c3a5a', '#8a6a78', '#d8a070'] : ['#151a36', '#2c3a62', '#5f6f8c']; top.addColorStop(0, tones[0]); top.addColorStop(0.7, tones[1]); top.addColorStop(1, tones[2]); c.fillStyle = top; c.fillRect(0, 0, W + 400, 620); for (let i = 0; i < 40; i++) wash(c, r, blob(r() * (W + 400), r() * 420, 200, 48), day === 1 ? ['#5a5074', '#b98a80', '#4a4668'][i % 3] : ['#24305a', '#3c4a72', '#1a2040'][i % 3], { alpha: 0.4, layers: 9 }); for (let x = 0; x < W + 400;) { const w = 50 + r() * 80, h = 90 + r() * 170; wash(c, r, box(x, 560 - h, w, h + 60), day === 1 ? '#5a4c68' : '#1f2a4a', { alpha: 0.75, rough: 0.05, layers: 6 }); x += w * 0.9; } return el; })();

const bits = new Map(), kept = (name, w, h, draw) => { if (!bits.has(name)) { const [el, c] = canvas(w, h, 2); c.translate(w / 2, h / 2); draw(new Pen(c, 77 + name.length), c); bits.set(name, el); } return bits.get(name); };
const WRECK = [
  (g) => { g.shape([[-78, 30], [-66, -6], [-34, -34], [34, -36], [62, -8], [80, 30]], '#d8a63a', { w: 5, hatch: 7 }); g.shape([[-52, -6], [-28, -27], [-4, -28], [-4, -6]], '#22303c', { sharp: true, w: 3.4, shade: null }); g.shape([[6, -6], [6, -28], [28, -28], [48, -7]], '#22303c', { sharp: true, w: 3.4, shade: null }); g.shape(quad(-20, -50, 40, 16), '#e6dcc0', { sharp: true, w: 3, shade: null }); write(g.c, 'TAXI', 0, -37, 15); },
  (g) => { g.shape([[-84, 26], [-70, 2], [10, -8], [84, 6], [80, 26]], '#6b4a30', { w: 5, hatch: 6 }); for (const [x, y, a] of [[-30, -40, -1], [16, -58, 1], [48, -34, 1]]) g.line([[x, 0], [x + a * 8, y / 2], [x + a * 22, y]], 7); },
  (g) => { g.c.rotate(-0.12); g.shape(quad(-74, -30, 148, 58), '#7a4a2c', { sharp: true, w: 5, hatch: 7 }); for (const x of [-66, 4]) g.shape(quad(x, -22, 60, 42), '#8a5733', { sharp: true, w: 3, shade: [5, 5], hatch: 5 }); g.dot(-10, 0, 5, 5, '#d8c37a'); g.dot(12, 0, 5, 5, '#d8c37a'); },
  (g) => { g.line([[-16, 34], [-4, -40], [6, -92]], 11); g.shape([[-26, -96], [-20, -128], [32, -126], [36, -94]], '#355349', { w: 4.4, hatch: 5 }); g.shape(quad(-60, -44, 96, 30), '#e6dcc0', { sharp: true, w: 4, shade: null }); write(g.c, 'NO ENTRY', -12, -22, 19, '#8e2430'); },
];
const tail = [];
const [veil, vc] = canvas(W, H, 0.5);

// `view` is the road position in the middle of the picture. Returns nothing; everything about the trip is in `s`.
export const drawTrip = (c, s, view, t, still, mood) => {
  const left = view - W / 2, tide = 1 - s.time / B.TIDE[s.day - 1], sea = FAR - tide * 34, sx = (x) => x - left, k = still ? 0 : 1;
  c.drawImage(sky(s.day), -((left * 0.12) % 400 + 400) % 400, 0, W + 400, 620);
  for (let n = Math.floor(left / LONG); n * LONG < left + W; n++) c.drawImage(piece(s, n), n * LONG - left, FAR - 560, LONG, 640);
  const deep = c.createLinearGradient(0, sea, 0, H); const [a0, a1] = s.day === 1 ? ['#4a5a72', '#141c30'] : ['#24365a', '#0a1024']; deep.addColorStop(0, a0); deep.addColorStop(1, a1); c.fillStyle = deep; c.globalAlpha = 0.93; c.beginPath(); c.moveTo(-20, H); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, sea + Math.sin((x + left) * 0.02 + t * 1.4 * k) * 4); c.lineTo(W + 20, H); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = 'rgba(190,205,225,.3)'; c.lineWidth = 2.4; for (let i = 0; i < 46; i++) { const y = sea + 16 + (i * 73) % (H - sea), x = (((i * 397 - left * (0.92 + (y - FAR) / 1500) + Math.sin(t * k + i) * 14) % (W + 200)) + W + 200) % (W + 200) - 100, l = 26 + (y - sea) * 0.2; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 5, x + l, y); c.stroke(); }
  for (const p of s.stops) if (p.done < 1 && Math.abs(p.x - view) < W) { // where to stop
    const x = sx(p.x), y = yOf(0.2), near = B.stopNear(s) === p; c.strokeStyle = `rgba(255,214,130,${near ? 0.95 : 0.5 + 0.2 * Math.sin(t * 3 * k)})`; c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.ellipse(x, y, 122, 27, 0, 0, 7); c.stroke(); c.setLineDash([]); if (p.done > 0) { c.lineWidth = 8; c.beginPath(); c.ellipse(x, y, 122, 27, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.done); c.stroke(); }
  }
  const T = s.thing; if (!tail.length || Math.hypot(tail[0].x - T.x, tail[0].y - T.y) > 900) { tail.length = 0; for (let i = 0; i < 8; i++) tail.push({ x: T.x + i * 62, y: T.y }); }
  tail[0] = { x: T.x, y: T.y }; for (let i = 1; i < tail.length; i++) { const a = tail[i - 1], b = tail[i], l = Math.hypot(a.x - b.x, (a.y - b.y) * 200) || 1; if (l > 62) { b.x += (a.x - b.x) * (l - 62) / l; b.y += (a.y - b.y) * (l - 62) / l; } }
  const back = () => { for (let i = tail.length - 1; i > 0; i--) { const q = tail[i], up = Math.sin(t * 2.4 * k + i * 1.1) * 9 + (T.rest ? -26 : 4), x = sx(q.x), y = yOf(q.y), r = 40 - i * 2.6; if (up < -20) continue; c.save(); c.beginPath(); c.rect(x - 70, y - 90, 140, 90); c.clip(); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - up * 0.4 + 6, r + 4, r * 0.72 + 4, 0, 0, 7); c.fill(); c.fillStyle = '#1d3442'; c.beginPath(); c.ellipse(x, y - up * 0.4 + 6, r, r * 0.72, 0, 0, 7); c.fill(); c.restore(); c.strokeStyle = 'rgba(190,220,230,.45)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, y, r + 14, 7, 0, 0, 7); c.stroke(); } };
  const boat = () => {
    const x = sx(s.x), y = yOf(s.y) + (still ? 0 : Math.sin(t * 2) * 3), g = new Pen(c, 40 + (still ? 0 : Math.floor(t * 7) % 3)), tilt = s.vx / B.SPEED * 0.05 + (s.bump ? Math.sin(t * 34) * 0.09 * s.bump : 0) + (still ? 0 : Math.sin(t * 1.3) * 0.02), stroke = Math.abs(s.vx) > 30 && !still ? t * 4.2 : 0;
    c.fillStyle = 'rgba(6,8,20,.42)'; c.beginPath(); c.ellipse(x, y + 8, 128, 15, 0, 0, 7); c.fill(); c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s.face, 1);
    g.shape([[-38, 4], [-34, -58], [-14, -76], [16, -74], [28, -52], [32, 4]], '#9a8a5c', { w: 4.4, hatch: 6 }); g.line([[-34, -14], [30, -14]], 5, { colour: '#7c2e35' });
    c.save(); c.translate(0, -96); c.scale(-0.62, 0.62); drawFace(c, t, mood, 40 + (still ? 0 : Math.floor(t * 7) % 3)); c.restore();
    const reach = Math.cos(stroke) * 26, dip = Math.sin(stroke) * 9; g.limb([[4, -56], [28, -40], [44 + reach * 0.4, -32]], 13, '#9a8a5c'); g.line([[30 + reach * 0.3, -44], [66 + reach, -6 + dip], [94 + reach * 1.6, 26 + dip]], 8, { colour: '#8a5733' }); g.shape([[84 + reach * 1.6, 16 + dip], [98 + reach * 1.6, 20 + dip], [112 + reach * 1.7, 40 + dip], [96 + reach * 1.6, 42 + dip]], '#a06a3c', { w: 3.4, shade: null });
    g.shape([[-122, -22], [-60, -12], [50, -12], [130, -30], [106, 14], [70, 24], [-84, 24], [-108, 12]], '#7a3a34', { w: 5.4, hatch: 8, shade: [0, -9] }); g.line([[-118, -10], [0, 0], [118, -14]], 3.4, { colour: '#e2b34c' });
    s.bag.forEach((_, i) => g.shape(blob(-92 + i * 17, -24 - (i % 2) * 7, 14, 13, 7), ['#a08a62', '#8a9a7a', '#b98a5a'][i % 3], { w: 3.2, shade: null })); g.line([[104, -20], [110, -92], [122, -100]], 6); if (s.lamp) glow(c, 122, -76, 130, 'rgba(255,214,130,.95)'); g.shape([[111, -92], [133, -92], [137, -62], [107, -62]], s.lamp ? '#fff1b8' : '#39404c', { sharp: true, w: 4, shade: null }); g.line([[109, -94], [122, -104], [135, -94]], 5); c.restore();
    for (let i = 1; i < 4; i++) { c.strokeStyle = `rgba(210,225,235,${Math.abs(s.vx) / B.SPEED * 0.4 / i})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s.face * (90 + i * 40), y + 12 + i * 3); c.lineTo(x - s.face * (120 + i * 62), y + 16 + i * 8); c.stroke(); }
  };
  const all = [...s.wrecks.filter((w) => Math.abs(w.x - view) < W).map((w, i) => [w.y, () => { const x = sx(w.x), y = yOf(w.y) + (still ? 0 : Math.sin(t * 1.2 + i * 2) * 4); c.save(); c.beginPath(); c.rect(x - 120, y - 170, 240, 176); c.clip(); c.drawImage(kept(`wreck${w.kind}`, 220, 280, WRECK[w.kind]), x - 110, y - 154, 220, 280); c.restore(); c.strokeStyle = 'rgba(200,218,230,.4)'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, y + 5, 86, 9, 0, 0, 7); c.stroke(); }]), [T.y, back], [s.y, boat]];
  for (const [, draw] of all.sort((a, b) => a[0] - b[0])) draw();
  // the dark, and the hole the lamp makes in it
  const x = sx(s.x), y = yOf(s.y) - 60, lamp = 330 + 260 * s.oil / B.OIL, reach = s.lamp ? lamp * (still ? 1 : 1 + Math.sin(t * 11) * 0.012) : 190, cx = x + (s.lamp ? s.face * 120 : 0);
  vc.clearRect(0, 0, W, H); vc.fillStyle = s.day === 1 ? 'rgba(12,10,34,.8)' : 'rgba(6,8,28,.86)'; if (!s.lamp) vc.fillStyle = 'rgba(5,6,20,.93)'; vc.fillRect(0, 0, W, H); vc.globalCompositeOperation = 'destination-out'; const e = vc.createRadialGradient(cx, y, reach * 0.15, cx, y, reach); e.addColorStop(0, s.lamp ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,.55)'); e.addColorStop(0.55, s.lamp ? 'rgba(0,0,0,.85)' : 'rgba(0,0,0,.25)'); e.addColorStop(1, 'rgba(0,0,0,0)'); vc.fillStyle = e; vc.fillRect(0, 0, W, H); vc.globalCompositeOperation = 'source-over'; c.drawImage(veil, 0, 0, W, H);
  if (s.lamp) glow(c, cx, y + 20, reach * 0.8, 'rgba(255,190,90,.16)');
  // seven lights along its back, which is all you see of it in the dark
  if (!T.rest) for (let i = 1; i < tail.length; i++) { const q = tail[i], up = Math.sin(t * 2.4 * k + i * 1.1) * 4, px = sx(q.x), py = yOf(q.y) - 24 + i * 1.4 - up; glow(c, px, py, 34 + (T.sees ? 16 : 0), T.sees ? 'rgba(255,120,80,.75)' : 'rgba(127,240,220,.55)'); c.fillStyle = T.sees ? '#ffd0a0' : '#c8fff0'; c.beginPath(); c.arc(px, py, 4.6, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(210,220,240,.3)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 130; i++) { const v = 700 + (i * 53) % 500, ry = (i * 97 + t * v * k) % 940, rx = ((i * 211 - left * 0.8 - ry * 0.2) % W + W) % W; c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 30); } c.stroke();
};
// The road at a glance: home, the five places, the boat, and the tide coming in from the far end.
export const drawChart = (c, s, x, y, w) => {
  const at = (v) => x + Math.min(1, v / B.ROAD) * w, tide = 1 - s.time / B.TIDE[s.day - 1]; c.lineCap = 'round'; for (const [lw, colour] of [[16, INK], [10, '#3f4a5e']]) { c.strokeStyle = colour; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
  c.strokeStyle = tide > 0.75 ? '#e2664a' : '#7fb8d8'; c.lineWidth = 10; if (tide > 0.01) { c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w - w * Math.min(1, tide), y); c.stroke(); } c.lineCap = 'butt';
  for (const p of s.stops) { c.fillStyle = INK; c.beginPath(); c.arc(at(p.x), y, 11, 0, 7); c.fill(); c.fillStyle = p.done < 1 ? '#ffcf78' : '#5a5f6a'; c.beginPath(); c.arc(at(p.x), y, 7.5, 0, 7); c.fill(); }
  c.fillStyle = INK; c.beginPath(); c.moveTo(x - 19, y - 2); c.lineTo(x, y - 21); c.lineTo(x + 19, y - 2); c.lineTo(x + 14, y + 15); c.lineTo(x - 14, y + 15); c.fill(); c.fillStyle = '#d98a7a'; c.beginPath(); c.moveTo(x - 12, y - 2); c.lineTo(x, y - 14); c.lineTo(x + 12, y - 2); c.lineTo(x + 10, y + 11); c.lineTo(x - 10, y + 11); c.fill();
  const b = at(s.x); c.fillStyle = INK; c.beginPath(); c.moveTo(b - 17, y - 24); c.lineTo(b + 17, y - 24); c.lineTo(b, y - 5); c.fill(); c.fillStyle = '#fff1b8'; c.beginPath(); c.moveTo(b - 10, y - 20); c.lineTo(b + 10, y - 20); c.lineTo(b, y - 9); c.fill();
};
