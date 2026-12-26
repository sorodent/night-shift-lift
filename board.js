// How the six daily tasks look. Everything is drawn on a board 760 wide and 640 high around 0,0.
import { Pen, INK, rng, wash, blob, box } from './paint.js';
import { canvas, glow } from './lobby.js';
import * as T from './tasks.js';

const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], store = new Map();
const kept = (name, w, h, draw) => { if (!store.has(name)) { const [el, c] = canvas(w, h, 2); c.translate(w / 2, h / 2); draw(new Pen(c, 700 + name.length * 31 + name.charCodeAt(0)), c, rng(name.charCodeAt(1) + 5)); store.set(name, el); } return store.get(name); };
const put = (c, name, w, h, draw, x = 0, y = 0) => c.drawImage(kept(name, w, h, draw), x - w / 2, y - h / 2, w, h);
const write = (c, text, x, y, size, colour = INK, align = 'center') => { c.fillStyle = colour; c.font = `${size}px Almendra`; c.textAlign = align; c.fillText(text, x, y); };
const grain = (g, c, r, colours, x, y, w, h, n = 26) => { for (let i = 0; i < n; i++) wash(c, r, blob(x + r() * w, y + r() * h, w * 0.24, h * 0.1), colours[i % colours.length], { alpha: 0.35, layers: 8 }); };
const bar = (c, x, y, w, k, colour) => { c.fillStyle = INK; c.fillRect(x - 3, y - 3, w + 6, 18); c.fillStyle = '#3a3340'; c.fillRect(x, y, w, 12); c.fillStyle = colour; c.fillRect(x, y, w * Math.max(0, k), 12); };

// ---------- carrom ----------
const carrom = (c, s, t, still) => {
  const H = T.HALF;
  put(c, 'carrom', 700, 700, (g, k, r) => {
    g.shape(quad(-326, -318, 652, 640), '#5a3020', { sharp: true, w: 7, hatch: 9, shade: [12, -10] }); g.shape(quad(-H, -H, H * 2, H * 2), '#d9ab68', { sharp: true, w: 6, shade: null, inside: () => grain(g, k, r, ['#e6bf82', '#c4904e', '#d19c58'], -H, -H, H * 2, H * 2) });
    for (let i = 0; i < 24; i++) { const y = -H + 12 + i * 24; g.line([[-H + 4, y], [r() * 200 - 100, y + 4], [H - 4, y - 2]], 1.2, { colour: 'rgba(120,70,30,.35)' }); }
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.dot(x * (H - 14), y * (H - 14), 37, 37); g.dot(x * (H - 14), y * (H - 14), 31, 31, '#0b0910'); g.line([[x * 200, y * 200], [x * 120, y * 120]], 3, { colour: '#8e2430' }); }
    for (const y of [-T.BASE, T.BASE]) { for (const d of [-14, 14]) g.line([[-172, y + d], [0, y + d + 1], [172, y + d]], 3); for (const x of [-172, 172]) { g.dot(x, y, 15, 15); g.dot(x, y, 11, 11, '#a8323a'); } } for (const x of [-T.BASE, T.BASE]) for (const d of [-14, 14]) g.line([[x + d, -172], [x + d + 1, 0], [x + d, 172]], 3);
    g.line(blob(0, 0, 82, 80, 16), 4, { closed: true }); g.line(blob(0, 0, 30, 29, 12), 4, { closed: true, colour: '#8e2430' }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.line([[Math.cos(a) * 34, Math.sin(a) * 34], [Math.cos(a) * 76, Math.sin(a) * 76]], 2.4, { colour: '#8e2430' }); }
  });
  const coin = (n, r, colour, ring) => (x, y) => { c.fillStyle = 'rgba(20,10,16,.4)'; c.beginPath(); c.arc(x + 4, y + 6, r, 0, 7); c.fill(); put(c, n, 64, 64, (g) => { g.dot(0, 0, r + 1, r + 1); g.dot(0, 0, r - 2.5, r - 2.5, colour); g.line(blob(0, 0, r * 0.55, r * 0.55, 10), 2.4, { closed: true, colour: ring }); }, x, y); };
  s.coins.forEach((d, i) => coin(`coin${i % 2}`, T.COIN, i % 2 ? '#2f2730' : '#ecd9a8', i % 2 ? '#c9973a' : '#8e2430')(d.x, d.y));
  if (s.foul) return score(c, s);
  const k = s.striker; coin('striker', T.STRIKER, '#e8e4d6', '#2f4f7a')(k.x, k.y); put(c, 'star', 40, 40, (g) => g.shape(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, l = i % 2 ? 5 : 12; return [Math.sin(a) * l, -Math.cos(a) * l]; }), '#2f4f7a', { sharp: true, w: 1, shade: null }), k.x, k.y);
  if (s.mode === 'aim' && s.turn === 'me') { const l = 70 + s.power * 230; c.strokeStyle = 'rgba(142,36,48,.85)'; c.lineWidth = 5; c.setLineDash([13, 10]); c.lineDashOffset = still ? 0 : -t * 40; c.beginPath(); c.moveTo(k.x + Math.cos(s.angle) * 32, k.y + Math.sin(s.angle) * 32); c.lineTo(k.x + Math.cos(s.angle) * l, k.y + Math.sin(s.angle) * l); c.stroke(); c.setLineDash([]); c.lineWidth = 3; c.beginPath(); c.arc(k.x, k.y, T.STRIKER + 7 + (still ? 0 : Math.sin(t * 5) * 2), 0, 7); c.stroke(); }
  score(c, s);
};
const score = (c, s) => { for (const [who, n, y] of [['You', s.me, 318], ['Them', s.them, -298]]) { c.fillStyle = INK; for (let i = 0; i < T.FIRST; i++) { c.fillStyle = INK; c.beginPath(); c.arc(-42 + i * 28, y - 9, 11, 0, 7); c.fill(); c.fillStyle = i < n ? '#ffcf78' : '#3f2a24'; c.beginPath(); c.arc(-42 + i * 28, y - 9, 8, 0, 7); c.fill(); } write(c, who, -78, y - 1, 24, '#f1e4c6', 'right'); } };

// ---------- the stairwell ----------
const LINES = {
  fish: (g) => { g.shape([[-28, 0], [-8, -15], [18, -11], [30, 0], [18, 12], [-8, 14]], '#c98a5a', { w: 3.4, hatch: 5, shade: [4, -5] }); g.shape([[-24, 0], [-42, -14], [-36, 0], [-42, 15]], '#a86a44', { w: 3, shade: null }); g.dot(17, -3, 3.4); g.line([[6, -9], [2, 0], [6, 9]], 2.2); },
  tin: (g) => { g.shape(quad(-19, -24, 38, 48), '#a7b1ae', { sharp: true, w: 3.6, hatch: 5, shade: [7, 0] }); g.shape(quad(-19, -11, 38, 24), '#b7433a', { sharp: true, w: 2.4, shade: null }); g.dot(0, 1, 7, 7, '#e6dcc0'); g.line([[-19, -20], [0, -17], [19, -20]], 2); },
  boot: (g) => { g.shape([[-14, -28], [10, -28], [10, 4], [30, 12], [32, 24], [-15, 24]], '#5a4030', { w: 3.6, hatch: 5 }); g.line([[-15, 18], [32, 18]], 2.6); for (let i = 0; i < 3; i++) g.line([[-2, -18 + i * 9], [10, -16 + i * 9]], 2, { colour: '#d8c37a' }); },
  hand: (g) => { g.shape([[-15, 90], [-13, 26], [-24, 6], [-20, -10], [-12, 2], [-13, -30], [-5, -31], [-3, -4], [0, -38], [8, -37], [7, -4], [14, -29], [21, -26], [15, 4], [22, 0], [26, 6], [13, 28], [14, 90]], '#9fc4b8', { w: 3.6, hatch: 5, shade: [5, 0] }); },
  hook: (g) => { g.line([[0, -24], [0, 8], [8, 19], [18, 10], [17, 1]], 6); g.line([[0, -24], [0, 8], [8, 17], [16, 10], [16, 2]], 2.6, { colour: '#d8dcd6' }); g.dot(0, -25, 4.4, 4.4, '#d8dcd6'); },
};
const sprite = (c, name, x, y, flip = 1, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(flip, 1); put(c, name, 200, 200, LINES[name]); c.restore(); };
const fish = (c, s, t, still) => {
  put(c, 'stairs', 780, 660, (g, k, r) => {
    g.shape(quad(-376, -316, 752, 632), '#3b2a34', { sharp: true, w: 7, shade: null }); k.save(); g.trace(quad(-370, -310, 740, 620), true); k.clip(); grain(g, k, r, ['#5a4568', '#4a3a50', '#6d4a54'], -370, -310, 740, 200); const deep = k.createLinearGradient(0, T.TOP, 0, 310); deep.addColorStop(0, '#3f7a80'); deep.addColorStop(0.45, '#1f4a58'); deep.addColorStop(1, '#0a1a26'); k.fillStyle = deep; k.fillRect(-370, T.TOP + 8, 740, 600);
    for (let i = 0; i < 26; i++) wash(k, r, blob(-370 + r() * 740, -220 + r() * 500, 120, 34), ['#2f6470', '#17394a', '#3b6f78'][i % 3], { alpha: 0.3, layers: 7 });
    // the stairs go on down, with their banister, and a picture still hangs on the wall
    for (const [side, y0] of [[1, -200], [-1, 40]]) for (let i = 0; i < 7; i++) { const x = side * (-330 + i * 84), y = y0 + i * 34; g.line([[x, y], [x + side * 84, y + 1]], 5, { colour: 'rgba(10,20,30,.65)' }); g.line([[x + side * 84, y], [x + side * 84, y + 34]], 5, { colour: 'rgba(10,20,30,.65)' }); g.line([[x + side * 40, y], [x + side * 40, y - 84]], 4, { colour: 'rgba(10,20,30,.45)' }); }
    for (const [side, y0] of [[1, -284], [-1, -44]]) g.line([[side * -320, y0], [0, y0 + 122], [side * 270, y0 + 240]], 10, { colour: 'rgba(10,20,30,.5)' });
    g.shape(quad(210, -150, 92, 112), '#8a6a34', { sharp: true, w: 4, shade: null }); g.shape(quad(220, -140, 72, 92), '#24505a', { sharp: true, w: 2.4, shade: null }); g.dot(256, -100, 17, 21, '#7fa09a'); k.restore(); g.line(quad(-376, -316, 752, 632), 7, { sharp: true, closed: true });
  });
  c.save(); c.beginPath(); c.rect(-370, -310, 740, 620); c.clip();
  c.strokeStyle = 'rgba(214,240,214,.7)'; c.lineWidth = 4; c.beginPath(); for (let x = -370; x <= 370; x += 14) c[x === -370 ? 'moveTo' : 'lineTo'](x, T.TOP + 8 + (still ? 0 : Math.sin(x * 0.03 + t * 2) * 4)); c.stroke();
  for (const i of s.things) sprite(c, i.kind, i.x, i.y, i.kind === 'fish' ? Math.sign(i.v) : 1, i.kind === 'fish' || still ? 0 : Math.sin(t + i.y) * 0.3);
  for (const h of s.hands) { glow(c, h.x, h.y, 90, 'rgba(127,240,220,.2)'); sprite(c, 'hand', h.x, h.y + 12, h.x < 0 ? 1 : -1, still ? 0 : Math.sin(t * 2 + h.x) * 0.1); }
  const k = s.hook; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(k.x * 0.94, -316); c.quadraticCurveTo(k.x * 0.97, (k.y - 316) / 2, k.x, k.y - 22); c.stroke(); c.strokeStyle = '#e6dcc0'; c.lineWidth = 1.8; c.stroke(); if (!s.stun) glow(c, k.x, k.y, 70, 'rgba(255,220,150,.35)'); sprite(c, 'hook', k.x, k.y); if (s.load) sprite(c, s.load, k.x + 6, k.y + 24, 1, 1.2); c.restore();
  bar(c, -356, -300, 220, s.time / T.LONG, '#ffcf78'); write(c, `${s.got} ${s.got === 1 ? 'plate' : 'plates'}`, 356, -284, 30, '#f1e4c6', 'right');
};

// ---------- the short-wave set ----------
const SAID = { weather: 'Rain, followed by rain.', band: 'The Halcyon Dance Band, standing on their chairs.', count: 'I can see your gate from here.' };
const dial = (c, s, t, still) => {
  put(c, 'set', 780, 640, (g, k, r) => {
    g.shape([[-370, 300], [-376, -230], [-330, -280], [330, -282], [376, -230], [370, 300]], '#7a4428', { w: 8, hatch: 10, shade: [16, -10], inside: () => grain(g, k, r, ['#8f5532', '#6a3820', '#9c6238'], -370, -280, 740, 580) });
    g.shape(quad(-334, -246, 668, 190), '#0f1a1c', { sharp: true, w: 7, shade: null }); g.shape(quad(-334, -30, 668, 120), '#e6d3a0', { sharp: true, w: 6, shade: null }); for (let i = 0; i <= 60; i++) { const x = -300 + i * 10; g.line([[x, 46], [x, i % 10 ? (i % 5 ? 62 : 70) : 82]], i % 10 ? 1.8 : 3); if (!(i % 10)) write(k, 3 + i / 5, x, 36, 21); } write(k, 'megacycles', 0, 8, 20, '#8e2430');
    for (const x of [-250, 250]) { for (let i = 0; i < 6; i++) g.line([[x - 74, 130 + i * 25], [x + 74, 131 + i * 25]], 7); }
  });
  const u = still ? 1 : t, noise = 1 - s.clear, x0 = -324; c.save(); c.beginPath(); c.rect(-330, -242, 660, 182); c.clip();
  c.strokeStyle = 'rgba(127,240,190,.16)'; c.lineWidth = 1.4; c.beginPath(); for (let x = -330; x <= 330; x += 44) { c.moveTo(x, -242); c.lineTo(x, -60); } for (let y = -242; y < -60; y += 36) { c.moveTo(-330, y); c.lineTo(330, y); } c.stroke();
  for (const [lw, a] of [[9, 0.16], [2.6, 0.95]]) { c.strokeStyle = `rgba(127,240,190,${a})`; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 216; i++) { const x = x0 + i * 3, wave = Math.sin(i * 0.16 + u * 9) * Math.sin(i * 0.029 + u * 2) * 46 * s.clear, rough = (Math.sin(i * 12.9898 + Math.floor(u * 18) * 7.23) * 43758.5453 % 1) * 54 * noise; c[i ? 'lineTo' : 'moveTo'](x, -172 + wave + rough); } c.stroke(); }
  const words = s.near && s.clear > 0.1 ? SAID[s.near.kind] : ''; write(c, [...words].map((q, i) => (q === ' ' || ((i * 37 + Math.floor(u * 6) * 11) % 100) / 100 < s.clear ** 2 ? q : '·~×+'[(i + Math.floor(u * 9)) % 4])).join(''), 0, -82, 27, '#c8f5dc'); c.restore();
  const x = -300 + s.f * 600; c.fillStyle = '#c4383a'; c.fillRect(x - 2.5, -26, 5, 112); glow(c, x, 30, 60, `rgba(255,190,90,${0.2 + s.clear * 0.6})`);
  if (s.hold > 0) { c.fillStyle = '#ffcf78'; c.fillRect(x - 40, 94, 80 * Math.min(1, s.hold / T.HOLD), 7); }
  c.save(); c.translate(0, 196); c.rotate((s.f - 0.5) * 5); put(c, 'knob', 200, 200, (g) => { g.dot(0, 0, 80, 80); g.dot(0, 0, 73, 73, '#2f2730'); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; g.line([[Math.cos(a) * 60, Math.sin(a) * 60], [Math.cos(a) * 72, Math.sin(a) * 72]], 4, { colour: '#a87a2c' }); } g.dot(0, 0, 50, 50, '#c9973a'); g.line([[0, -12], [0, -46]], 7); }); c.restore();
  for (let i = 0; i < 3; i++) { c.fillStyle = INK; c.beginPath(); c.arc(-34 + i * 34, 296, 11, 0, 7); c.fill(); c.fillStyle = i < s.heard.length ? '#ffcf78' : '#4a2f22'; c.beginPath(); c.arc(-34 + i * 34, 296, 7.5, 0, 7); c.fill(); if (i < s.heard.length) glow(c, -34 + i * 34, 296, 40, 'rgba(255,200,110,.6)'); }
  bar(c, -334, -274, 200, s.time / T.BATTERY, '#7fd0a8');
};

// ---------- the kitchen ----------
const leaf = (g, x, y, a, l, w, colour) => { const [u, v] = [Math.cos(a), Math.sin(a)]; g.shape([[x, y], [x + u * l * 0.4 - v * w, y + v * l * 0.4 + u * w], [x + u * l, y + v * l], [x + u * l * 0.4 + v * w, y + v * l * 0.4 - u * w]], colour, { w: 2.6, shade: null }); g.line([[x, y], [x + u * l * 0.8, y + v * l * 0.8]], 1.8); };
const many = (g, n, colour, rx, ry, spread = [30, 16], y = 8) => { for (let i = 0; i < n; i++) { const a = i * 2.4, k = Math.sqrt(i / n); g.shape(blob(Math.cos(a) * k * spread[0], y + Math.sin(a) * k * spread[1] - (1 - k) * 8, rx, ry, 7), colour, { w: 2, shade: null }); } };
const bowl = (g, colour) => { g.shape([[-36, 4], [-26, 32], [26, 32], [36, 4]], colour, { w: 3, hatch: 5 }); };
const sack = (g, colour, top) => { g.shape([[-28, 32], [-31, -8], [-20, -24], [20, -24], [31, -8], [28, 32]], colour, { w: 3, hatch: 5 }); g.shape(blob(0, -22, 21, 9), top, { w: 2.4, shade: null }); };
const FOOD = {
  pumpkin: (g) => { for (const [x, w] of [[-20, 15], [20, 15], [0, 17]]) g.shape(blob(x, 8, w, 25), '#d9813a', { w: 3, hatch: 6, shade: [5, 0] }); g.line([[0, -16], [5, -30]], 7, { colour: '#4f7350' }); },
  potato: (g) => { g.shape([[-32, 8], [-20, -15], [10, -20], [32, -2], [26, 22], [-10, 28]], '#b98a5a', { w: 3, hatch: 6 }); for (const [x, y] of [[-10, 0], [12, -6], [6, 14]]) g.dot(x, y, 2.4); },
  corn: (g) => { g.shape([[-11, 24], [-14, -10], [0, -32], [14, -10], [11, 24]], '#e2b34c', { w: 3, shade: null }); for (let y = -16; y < 22; y += 8) for (const x of [-6, 0, 6]) g.dot(x, y, 2.4, 2.4, '#a87a2c'); leaf(g, -4, 30, -2.4, 48, 9, '#5e8a4c'); leaf(g, 4, 30, -0.7, 48, 9, '#4f7350'); },
  rice: (g) => { many(g, 16, '#fff', 6, 3.4, [28, 8], 0); bowl(g, '#4f7c8c'); },
  tea: (g) => { g.shape([[-24, 26], [-28, -2], [-14, -16], [14, -16], [28, -2], [24, 26]], '#5e8a76', { w: 3, hatch: 5 }); g.line([[26, 14], [40, -4], [44, -8]], 8); g.line([[-26, -2], [-42, 4], [-26, 18]], 5); g.dot(0, -20, 5, 5, '#c9973a'); },
  plum: (g) => { for (const [x, y] of [[-14, 8], [14, 4], [2, 20]]) g.shape(blob(x, y, 15, 15), '#8a3a5c', { w: 3, hatch: 4, shade: [4, -4] }); g.line([[-12, -6], [0, -26], [13, -9]], 3); leaf(g, 0, -26, -0.3, 24, 6, '#5e8a4c'); },
  peanuts: (g) => { for (const [x, y, a] of [[-14, -6, 0.4], [14, 2, -0.5], [-4, 20, 0.1]]) { g.c.save(); g.c.translate(x, y); g.c.rotate(a); g.shape([[-20, 0], [-12, -10], [0, -5], [12, -10], [20, 0], [12, 10], [0, 5], [-12, 10]], '#d2a56a', { w: 2.8, hatch: 4 }); g.c.restore(); } },
  tomato: (g) => { g.shape(blob(0, 6, 29, 25), '#c4383a', { w: 3, hatch: 6, shade: [6, -5] }); for (let i = 0; i < 5; i++) leaf(g, 0, -15, i * 1.25, 16, 4, '#4f7350'); },
  fish: (g) => { g.c.save(); g.c.scale(1.05, 1.15); g.shape([[-26, 4], [-6, -14], [20, -8], [32, 4], [20, 15], [-6, 18]], '#8fa9b0', { w: 3, hatch: 5 }); g.shape([[-22, 4], [-38, -10], [-34, 4], [-38, 19]], '#6d8a94', { w: 2.6, shade: null }); g.dot(20, 1, 3); g.c.restore(); },
  flour: (g) => sack(g, '#d8c9a4', '#fff'), sugar: (g) => { sack(g, '#8fb8bc', '#fdf6e4'); g.shape(quad(-10, -2, 20, 16), '#fff', { sharp: true, w: 2.4, shade: null }); },
  lentils: (g) => { many(g, 18, '#c08a3c', 5, 4, [28, 8], 0); bowl(g, '#a5532f'); },
  onion: (g) => { g.shape([[-26, 10], [-14, -10], [0, -30], [14, -10], [26, 10], [12, 28], [-12, 28]], '#a8607a', { w: 3, hatch: 6, shade: [6, 0] }); g.line([[-12, 24], [-10, 0], [0, -22]], 1.8); g.line([[12, 24], [10, 0], [0, -22]], 1.8); },
  leaves: (g) => { for (const a of [-2.5, -0.65, -1.57]) leaf(g, 0, 30, a, 60, 21, a === -1.57 ? '#5e8a4c' : '#4f7350'); },
  beef: (g) => { g.shape([[-27, 28], [-32, -20], [28, -20], [33, 28]], '#a8323a', { sharp: true, w: 3, hatch: 6 }); g.shape(quad(-31, -26, 60, 9), '#a7b1ae', { sharp: true, w: 2.6, shade: null }); g.shape([[-16, 14], [-18, -4], [-6, -8], [14, -6], [16, 14], [10, 14], [8, 6], [-8, 6], [-10, 14]], '#e6dcc0', { w: 2.2, shade: null }); },
  coconut: (g) => { g.shape(blob(0, 4, 29, 27), '#6b4428', { w: 3, hatch: 4 }); for (const [x, y] of [[-8, -4], [8, -4], [0, 8]]) g.dot(x, y, 4.4); for (let i = 0; i < 6; i++) g.line([[-18 + i * 7, -20], [-21 + i * 8, -31]], 2); },
  cheese: (g) => { g.shape([[-34, 24], [-34, 0], [32, -20], [32, 24]], '#e6bf5a', { sharp: true, w: 3, hatch: 6 }); g.line([[-34, 0], [32, 0]], 2.4); for (const [x, y] of [[-12, 12], [10, 8], [18, 17]]) g.dot(x, y, 4, 4, '#b98a3c'); },
  okra: (g) => { for (const [x, a] of [[-15, -0.2], [0, 0.05], [15, 0.25]]) { g.c.save(); g.c.translate(x, 4); g.c.rotate(a); g.shape([[-8, -20], [8, -20], [6, 8], [0, 30], [-6, 8]], '#6d9a54', { w: 2.8, hatch: 4 }); g.line([[0, -18], [0, 20]], 1.6); g.line([[-6, -22], [0, -29], [6, -22]], 4, { colour: '#4f7350' }); g.c.restore(); } },
  prawns: (g) => { for (const [x, y, f] of [[-6, -9, 1], [8, 17, -1]]) { g.c.save(); g.c.translate(x, y); g.c.scale(f, 1); g.shape([[-24, -8], [0, -16], [24, -4], [22, 12], [10, 14], [12, 2], [-2, -3], [-22, 2]], '#e29a86', { w: 2.8, hatch: 4 }); g.dot(-18, -4, 2.2); g.line([[-24, -6], [-36, -14]], 1.8); g.c.restore(); } },
  lime: (g) => { g.shape(blob(-9, 2, 24, 22), '#7fae4a', { w: 3, hatch: 5 }); g.shape(blob(15, 14, 18, 18), '#d6e6a0', { w: 3, shade: null }); for (let i = 0; i < 6; i++) g.line([[15, 14], [15 + Math.cos(i * 1.05) * 14, 14 + Math.sin(i * 1.05) * 14]], 1.8, { colour: '#6d9a54' }); },
  chilli: (g) => { for (const [x, a] of [[-10, 0.35], [12, -0.15]]) { g.c.save(); g.c.translate(x, 2); g.c.rotate(a); g.shape([[-8, -16], [8, -16], [7, 8], [-6, 31], [-3, 8]], '#c4302c', { w: 2.8, hatch: 4 }); g.line([[0, -16], [4, -30]], 5, { colour: '#4f7350' }); g.c.restore(); } },
  cabbage: (g) => { g.shape(blob(0, 4, 31, 28), '#8fb46a', { w: 3, hatch: 6 }); g.shape([[-20, 18], [-24, -8], [-4, -18], [6, 0], [-4, 22]], '#a9c98a', { w: 2.4, shade: null }); g.shape([[22, 16], [24, -8], [8, -18], [0, 2], [8, 24]], '#b9d69a', { w: 2.4, shade: null }); g.line([[2, 28], [2, -6]], 2); },
  butter: (g) => { g.shape(blob(0, 20, 38, 11), '#dfe3dc', { w: 2.8, shade: null }); g.shape([[-26, 18], [-26, -4], [-14, -14], [28, -14], [28, 8], [18, 18]], '#f0cf5c', { sharp: true, w: 3, hatch: 6 }); g.line([[-26, -4], [18, -4], [28, -14]], 2.2); g.line([[18, -4], [18, 18]], 2.2); },
};
const POT = [212, 70], dish = (c, s, t, still) => {
  put(c, 'counter', 780, 640, (g, k, r) => { g.shape(quad(-376, -200, 752, 500), '#8a5733', { sharp: true, w: 7, hatch: 9, shade: [10, -8], inside: () => grain(g, k, r, ['#a06a3c', '#7a4a2c', '#96603a'], -376, -200, 752, 500) }); for (const y of [-70, 60, 180]) g.line([[-370, y], [0, y + 4], [370, y - 2]], 3); });
  s.shelf.forEach((f, i) => {
    const { x, y } = T.cell(i), inPot = s.pot.includes(f); put(c, 'tile', 130, 140, (g) => g.shape(quad(-54, -58, 108, 116), '#e6d8b2', { sharp: true, w: 3.6, shade: [5, -5], hatch: 0 }), x, y); if (s.at === i && s.mode === 'pick') { c.strokeStyle = '#ffcf78'; c.lineWidth = 5; c.strokeRect(x - 57, y - 61, 114, 122); }
    c.globalAlpha = inPot ? 0.22 : 1; put(c, `food-${f}`, 110, 90, FOOD[f], x, y - 14); c.globalAlpha = 1; write(c, f[0].toUpperCase() + f.slice(1), x, y + 48, 22, '#2a2026');
  });
  const [px, py] = POT; glow(c, px, py + 120, 170, 'rgba(255,130,50,.55)'); put(c, 'pot', 340, 300, (g) => { g.shape([[-128, -50], [-116, 100], [116, 100], [128, -50]], '#55606a', { w: 6, hatch: 9, shade: [20, 0] }); for (const m of [-1, 1]) g.line([[m * 126, -20], [m * 154, -12], [m * 126, 16]], 11); g.shape(blob(0, -50, 130, 38, 14), '#8a959a', { w: 6, shade: null }); g.shape(blob(0, -48, 112, 29, 14), '#7a3f26', { w: 4, shade: null }); }, px, py);
  s.pot.forEach((f, i) => { c.save(); c.translate(px - 62 + i * 62, py - 56 + (still ? 0 : Math.sin(t * 2 + i) * 4)); c.scale(0.62, 0.62); put(c, `food-${f}`, 110, 90, FOOD[f]); c.restore(); });
  if (!still || s.mode === 'stir') for (let i = 0; i < 5; i++) { const k = still ? i / 5 : (t * 0.35 + i / 5) % 1; c.strokeStyle = `rgba(255,250,235,${0.4 * (1 - k)})`; c.lineWidth = 8; c.beginPath(); c.moveTo(px - 60 + i * 30, py - 80 - k * 100); c.quadraticCurveTo(px - 46 + i * 30, py - 100 - k * 100, px - 60 + i * 30, py - 122 - k * 100); c.stroke(); }
  if (s.mode === 'stir') { // stop the spoon in the warm part
    const y = py - 190, w = 150; c.fillStyle = INK; c.fillRect(px - w - 6, y - 20, w * 2 + 12, 40); c.fillStyle = '#4a2f3a'; c.fillRect(px - w, y - 14, w * 2, 28); c.fillStyle = '#e2a23c'; c.fillRect(px + (s.zone - T.WARM) * w, y - 14, T.WARM * 2 * w, 28); const x = px + T.swing(s) * w; c.fillStyle = '#fff6d2'; c.fillRect(x - 5, y - 26, 10, 52); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x - 5, y - 26, 10, 52);
    c.save(); c.translate(px, py - 50); c.rotate(T.swing(s) * 0.5); put(c, 'spoon', 60, 260, (g) => { g.line([[0, 40], [0, -110]], 13); g.line([[0, 38], [0, -108]], 7, { colour: '#b98a5a' }); }, 0, -40); c.restore();
  } else write(c, `${s.pot.length} of 3 in the pot`, px, py + 160, 26, '#f1e4c6');
  for (let i = 0; i < T.STIRS && s.mode === 'stir'; i++) { c.fillStyle = INK; c.beginPath(); c.arc(px - 40 + i * 40, py + 152, 13, 0, 7); c.fill(); c.fillStyle = s.stirs[i] === undefined ? '#4a2f22' : s.stirs[i] ? '#ffcf78' : '#8e2430'; c.beginPath(); c.arc(px - 40 + i * 40, py + 152, 9, 0, 7); c.fill(); }
};

// ---------- the wiring ----------
const wires = (c, s, t, still) => {
  const L = T.SIDE, on = T.live(s), w = T.COLS * L, h = T.LINES * L;
  put(c, 'panel', 780, 640, (g, k, r) => { g.shape(quad(-374, -300, 748, 580), '#4f5f5c', { sharp: true, w: 8, hatch: 10, shade: [14, -10], inside: () => grain(g, k, r, ['#5d706a', '#41504e', '#6a7a70'], -374, -300, 748, 580) }); g.shape(quad(-w / 2 - 12, -h / 2 - 22, w + 24, h + 24), '#17131a', { sharp: true, w: 5, shade: null }); for (const [x, y] of [[-352, -278], [352, -278], [-352, 258], [352, 258]]) { g.dot(x, y, 10, 10); g.dot(x, y, 7, 7, '#a7b1ae'); g.line([[x - 5, y - 4], [x + 5, y + 4]], 2.4); } });
  const cable = (points, hot) => { c.lineCap = 'round'; for (const [lw, colour] of [[25, INK], [17, hot ? '#ffb84a' : '#8a4a34'], [6, hot ? '#fff6d2' : '#b8733a']]) { c.strokeStyle = colour; c.lineWidth = lw; c.beginPath(); for (const [x, y, a, b] of points) { c.moveTo(x, y); c.lineTo(a, b); } c.stroke(); } };
  s.tiles.forEach((tile, i) => {
    const { x, y } = T.spotAt(i), hot = on.has(i), bits = T.ends(tile); c.fillStyle = tile.stuck ? '#3a4648' : '#24303a'; c.fillRect(x - L / 2 + 4, y - L / 2 + 4, L - 8, L - 8); if (hot) glow(c, x, y, 80, 'rgba(255,180,80,.35)');
    c.save(); c.beginPath(); c.rect(x - L / 2 + 4, y - L / 2 + 4, L - 8, L - 8); c.clip(); cable([[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].filter(([b]) => bits & b).map(([, a, b]) => [x, y, x + a * L * 0.6, y + b * L * 0.6]), hot); c.restore(); c.fillStyle = INK; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); c.fillStyle = hot ? '#fff6d2' : '#a87a2c'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
    if (tile.stuck) for (const a of [-1, 1]) for (const b of [-1, 1]) { c.fillStyle = '#a7b1ae'; c.beginPath(); c.arc(x + a * 41, y + b * 41, 5, 0, 7); c.fill(); }
    if (s.at === i) { c.strokeStyle = '#ffcf78'; c.lineWidth = 4; c.strokeRect(x - L / 2 + 5, y - L / 2 + 5, L - 10, L - 10); }
  });
  const a = T.spotAt(s.from * T.COLS).y, b = T.spotAt(s.to * T.COLS).y, lit = s.win; cable([[-372, a, -w / 2 + 2, a]], true); cable([[w / 2 - 2, b, 340, b]], lit); put(c, 'plug', 80, 80, (g) => { g.shape(quad(-22, -30, 44, 60), '#8e2430', { sharp: true, w: 4, hatch: 5 }); g.line([[4, -20], [-8, 2], [6, 2], [-6, 22]], 5, { colour: '#ffcf78' }); }, -340, a);
  if (lit || !still) glow(c, 342, b, lit ? 190 : 50, lit ? 'rgba(255,220,130,.9)' : `rgba(255,150,80,${0.12 + 0.08 * Math.sin(t * 7)})`); put(c, lit ? 'bulb-on' : 'bulb-off', 90, 90, (g) => { g.dot(0, -6, 25, 25); g.dot(0, -6, 20, 20, lit ? '#fff6d2' : '#4d5a5c'); g.shape(quad(-11, 14, 22, 18), '#c9973a', { sharp: true, w: 3, shade: null }); }, 342, b);
  bar(c, -w / 2 - 8, -284, 240, s.time / T.FUSE, '#ffb84a');
};

// ---------- the cat ----------
const cat = (c, s, t, still) => {
  put(c, 'cathouse', 780, 660, (g, k, r) => { g.shape(quad(-368, -306, 736, 612), '#5a3626', { sharp: true, w: 8, hatch: 9, shade: null }); for (let i = 0; i < 8; i++) { const { x, y } = T.roomAt(i); g.shape(quad(x - 166, y - 66, 332, 132), ['#2f2a48', '#243a4a', '#3a2838', '#2a3a38'][Math.floor(i / 2)], { sharp: true, w: 5, shade: null, inside: () => grain(g, k, r, ['#3a3458', '#1c2438', '#40364a'], x - 166, y - 66, 332, 132, 7) }); g.shape(quad(x - 144, y + 14, 92, 34), '#1c1626', { w: 3, shade: null }); g.shape(quad(x + 84, y - 44, 50, 58), '#4a5a78', { sharp: true, w: 3.4, shade: null }); g.line([[x + 109, y - 44], [x + 109, y + 14]], 2.6); g.line([[x - 166, y + 50], [x + 166, y + 51]], 3); } g.shape(quad(-14, -306, 28, 612), '#17131a', { sharp: true, w: 3, shade: null }); });
  if (s.rooms < 8) { c.fillStyle = 'rgba(40,100,116,.8)'; c.fillRect(-341, 158, 682, 134); }
  const eyes = (i, a = 1) => { const { x, y } = T.roomAt(i); c.globalAlpha = a; glow(c, x + 6, y + 10, 100, 'rgba(255,215,110,.5)'); put(c, 'cat', 150, 130, (g) => { g.shape([[-34, 46], [-38, 0], [-34, -36], [-18, -20], [12, -20], [28, -37], [32, 0], [40, 46]], '#0b0910', { w: 3, shade: null }); g.line([[38, 40], [60, 20], [54, -8], [62, -18]], 9); for (const m of [-18, 12]) { g.shape([[m - 10, -2], [m, -9], [m + 10, -2], [m, 5]], '#ffe07a', { w: 2, shade: null }); g.dot(m, -2, 2, 6); } g.shape(quad(-26, 15, 46, 8), '#c9973a', { sharp: true, w: 2, shade: null }); }, x, y + 5); c.globalAlpha = 1; };
  if (s.seen !== null && s.seen !== undefined) eyes(s.seen); if (s.mode !== 'show') { const n = s.mode === 'pause' ? s.path.length : s.step; for (let j = Math.max(0, n - 3); j < n; j++) eyes(s.path[j], 0.25 + 0.25 * (j - n + 3)); }
  if (s.last && !s.last.ok) { const { x, y } = T.roomAt(s.last.i); c.strokeStyle = '#c4383a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 30, y - 30); c.lineTo(x + 30, y + 30); c.moveTo(x + 30, y - 30); c.lineTo(x - 30, y + 30); c.stroke(); eyes(s.path[s.step]); }
  if (s.mode === 'follow') { const { x, y } = T.roomAt(s.at); c.strokeStyle = 'rgba(255,207,120,.75)'; c.lineWidth = 4; c.strokeRect(x - 162, y - 62, 324, 124); }
  for (let i = 0; i < T.TRAILS.length; i++) { c.fillStyle = INK; c.beginPath(); c.arc(-30 + i * 30, -288, 11, 0, 7); c.fill(); c.fillStyle = i < s.got ? '#ffcf78' : '#4a2f22'; c.beginPath(); c.arc(-30 + i * 30, -288, 8, 0, 7); c.fill(); }
};
const DRAW = { carrom, fish, dial, dish, wires, cat };
export const drawTask = (c, id, s, t, still) => DRAW[id](c, s, t, still);
