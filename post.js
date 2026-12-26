// The sorting desk: its letters, their stamps, and what shows through the paper when there is a lamp behind it.
import { Pen, INK, rng, wash, blob } from './paint.js';
import { W, H, canvas, glow } from './lobby.js';

export const LETTER = [640, 420];
const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const PAPER = '#e9dfc4', BLUE = '#2f4f7a', RED = '#a8323a';

// Each country's stamp, drawn inside a box 80 wide and 70 high around 0,0.
const hills = (g, colour, tops) => g.shape([[-46, 40], ...tops, [46, 40]], colour, { sharp: true, w: 2.4, hatch: 4, shade: [5, 0] });
export const STAMPS = {
  'PERÚ': ['#e7b56a', (g) => { g.dot(22, -20, 11, 11, '#f7ecc4'); hills(g, '#7d6a8a', [[-30, -8], [-14, 10], [6, -26], [34, 14]]); g.shape([[-16, 34], [-18, 14], [-24, -2], [-16, -6], [-10, 8], [12, 8], [14, 34], [8, 34], [6, 20], [-8, 20], [-9, 34]], PAPER, { w: 2.2, shade: null }); }],
  NIPPON: ['#cfdcdc', (g) => { g.dot(0, -8, 24, 24, '#c4383a'); hills(g, '#4c6488', [[-26, 20], [-6, -4], [6, -4], [26, 20]]); g.shape([[-10, 1], [-6, -4], [6, -4], [10, 1], [4, 6], [0, 1], [-4, 6]], '#fff', { sharp: true, w: 1.6, shade: null }); }],
  GHANA: ['#d9a441', (g) => { g.shape(quad(-46, -36, 92, 22), '#a8323a', { sharp: true, w: 0.1, shade: null }); g.shape(quad(-46, 14, 92, 26), '#3f7350', { sharp: true, w: 0.1, shade: null }); g.shape(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 11 : 27; return [Math.cos(a) * k, Math.sin(a) * k]; }), INK, { sharp: true, w: 1, shade: null }); }],
  INDIA: ['#e6c9a0', (g) => { for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) g.shape([[0, 18], [Math.sin(a) * 26 - 8, -Math.cos(a) * 14 + 6], [Math.sin(a) * 40, -Math.cos(a) * 36 + 8], [Math.sin(a) * 26 + 8, -Math.cos(a) * 14 + 6]], '#c25a7a', { w: 2, shade: null }); g.line([[-34, 26], [0, 32], [34, 26]], 4, { colour: BLUE }); }],
  LIBAN: ['#dfe3dc', (g) => { g.line([[0, 34], [0, -8]], 7, { colour: '#6a4527' }); for (const [y, w] of [[18, 36], [4, 30], [-10, 22], [-22, 12]]) g.shape([[-w, y], [0, y - 13], [w, y], [0, y + 5]], '#3f7350', { w: 2, shade: null }); }],
  TONGA: ['#8fb8bc', (g) => { g.shape([[-38, 12], [-26, -8], [4, -14], [26, -2], [38, -20], [40, 0], [30, 14], [0, 24], [-28, 22]], '#33506a', { w: 2.4, hatch: 4 }); g.dot(-24, 6, 2.4, 2.4, PAPER); for (const m of [-1, 1]) g.line([[-16, -14], [-16 + m * 4, -26], [-16 + m * 13, -30]], 2.6, { colour: PAPER }); }],
  POLSKA: ['#d8d3c2', (g) => { g.shape([[-8, 2], [10, -6], [32, 4], [12, 14], [-6, 12]], '#fff', { w: 2.2, shade: null }); g.shape([[8, 0], [34, 2], [36, 12], [16, 12]], INK, { w: 1, shade: null }); g.line([[-4, 4], [-14, -14], [-10, -26]], 5, { colour: '#fff' }); g.dot(-10, -27, 6, 6, '#fff'); g.line([[-14, -26], [-36, -18]], 4, { colour: RED }); g.line([[4, 12], [2, 36]], 2.6, { colour: RED }); g.line([[10, 12], [18, 24], [12, 36]], 2.6, { colour: RED }); }],
  'U.S. POSTAGE': ['#b9c6d6', (g) => { g.shape(quad(-46, 18, 92, 24), '#4f7280', { sharp: true, w: 0.1, shade: null }); g.shape([[-36, 16], [-30, 28], [30, 28], [38, 16]], '#a8323a', { sharp: true, w: 2.2, shade: null }); g.shape(quad(-26, 2, 50, 14), PAPER, { sharp: true, w: 2, shade: null }); g.shape(quad(-20, -10, 38, 12), PAPER, { sharp: true, w: 2, shade: null }); for (const x of [-10, 6]) g.line([[x, -10], [x, -30]], 5); for (let i = 0; i < 3; i++) g.dot(16 + i * 9, -28 - i * 3, 6, 5, '#e8e8e0'); }],
  THAILAND: ['#e2b34c', (g) => { g.shape([[-30, 32], [-30, 4], [-14, -14], [12, -14], [26, 0], [28, 32], [16, 32], [14, 16], [-14, 16], [-16, 32]], '#8a93a0', { w: 2.4, hatch: 4 }); g.shape([[-26, 6], [-40, 0], [-42, 30], [-35, 30], [-32, 14]], '#8a93a0', { w: 2.2, shade: null }); g.shape([[-18, -8], [-6, -10], [-6, 6], [-18, 6]], '#6d7684', { w: 2, shade: null }); g.dot(-26, -1, 2.2); g.shape(quad(-6, -26, 20, 12), RED, { sharp: true, w: 2, shade: null }); }],
  'ÉIRE': ['#a9c49a', (g) => { g.shape([[-20, 32], [-16, -24], [-8, -30], [14, -22], [28, -28], [22, -14], [-2, -14], [-8, 26]], '#c9973a', { w: 2.6, hatch: 4 }); for (let i = 0; i < 6; i++) g.line([[-4 + i * 4.5, -14], [-8 + i * 2, 24 - i * 6]], 1.4, { wobble: 0.1 }); }],
};

// A line of somebody's handwriting, too far gone to read.
const scrawl = (g, x, y, w, colour = BLUE, w0 = 2.4) => { const p = []; for (let k = x; k < x + w; k += 7) p.push([k, y + (g.r() - 0.5) * 15]); g.line(p, w0, { colour, wobble: 0.3 }); };
const write = (c, text, x, y, size, colour = BLUE, align = 'left') => { c.fillStyle = colour; c.font = `${size}px Almendra`; c.textAlign = align; c.fillText(text, x, y); };
const stains = (g, colour, n) => { for (let i = 0; i < n; i++) wash(g.c, g.r, blob(-300 + g.r() * 600, -190 + g.r() * 380, 50 + g.r() * 90, 24 + g.r() * 50), colour, { alpha: 0.24, layers: 7 }); };
const wrap = (text, long) => text.split(' ').reduce((rows, word) => { const last = rows.at(-1); if (last && `${last} ${word}`.length <= long) rows[rows.length - 1] = `${last} ${word}`; else rows.push(word); return rows; }, []);
const sheet = (g, colour, edged) => g.shape([[-300, -190], [300, -192], [302, 190], [-298, 192]], colour, { sharp: true, w: 5, shade: [7, -7], hatch: 0, inside: () => {
  stains(g, '#a8916a', 6); if (edged) for (let i = 0; i < 17; i++) for (const y of [-200, 180]) g.shape([[-310 + i * 38, y], [-292 + i * 38, y], [-298 + i * 38, y + 20], [-316 + i * 38, y + 20]], i % 2 ? RED : BLUE, { sharp: true, w: 0.1, shade: null });
} });
const postmark = (g, x, y, city) => {
  const { c } = g, wide = Math.max(130, 36 + city.length * 16); g.line(blob(x, y, 62, 60, 16), 4, { closed: true, colour: 'rgba(28,24,44,.75)' }); g.line(blob(x, y, 50, 48, 16), 2, { closed: true, colour: 'rgba(28,24,44,.6)' });
  for (let i = 0; i < 4; i++) g.line([[x + 60, y - 30 + i * 20], [x + 110, y - 38 + i * 20], [x + 170, y - 26 + i * 20], [x + 220, y - 34 + i * 20]], 2.6, { colour: 'rgba(28,24,44,.55)' });
  g.shape(quad(x - wide / 2, y - 18, wide, 36), PAPER, { sharp: true, w: 3, shade: null }); write(c, city, x, y + 10, 27, '#26203a', 'center');
};
const stamp = (g, x, y, name) => {
  const { c } = g, [colour, art] = STAMPS[name]; c.save(); c.translate(x, y); c.rotate(0.05); g.shape(quad(-62, -72, 124, 144), '#f4ecd6', { sharp: true, w: 2.4, shade: null }); for (let i = 0; i < 9; i++) for (const s of [-72, 72]) g.dot(-56 + i * 14, s, 3.6, 3.6, PAPER); for (let i = 0; i < 10; i++) for (const s of [-62, 62]) g.dot(s, -63 + i * 14, 3.6, 3.6, PAPER);
  c.save(); g.trace(quad(-50, -60, 100, 92), true); c.clip(); c.fillStyle = colour; c.fillRect(-50, -60, 100, 92); c.translate(0, -12); art(g); c.restore(); g.line(quad(-50, -60, 100, 92), 2.2, { sharp: true, closed: true }); write(c, name, 0, 58, name.length > 9 ? 16 : 22, '#26203a', 'center'); c.restore();
};

// One side of a letter, centred on 0,0. `side` is front, back or inside, which is what a lamp shows through the paper.
export const drawLetter = (ctx, seed, x, side) => {
  const g = new Pen(ctx, seed), c = ctx, old = !x.stamp;
  if (side === 'inside') {
    sheet(g, '#ffdc92'); for (let i = 0; i < 3; i++) for (const y of [-136 + i * 38, 90 + i * 38]) scrawl(g, -250 + g.r() * 20, y, 430 + g.r() * 60, 'rgba(90,56,30,.45)');
    const rows = wrap(x.glimpse, 26); rows.forEach((row, i) => write(c, row, 0, 12 + (i - (rows.length - 1) / 2) * 46, 42, '#4a2a18', 'center')); return;
  }
  sheet(g, old ? '#cdb380' : PAPER, !old && side === 'front');
  if (side === 'back') {
    if (x.opened) { g.shape([[-298, -188], [-150, -96], [-60, -58], [0, -66], [70, -52], [160, -100], [300, -190]], old ? '#a88a58' : '#c9bb98', { sharp: true, w: 4, shade: null }); for (let i = 0; i < 9; i++) g.line([[-130 + i * 32, -84 + Math.abs(i - 4) * -9], [-122 + i * 32, -66 + Math.abs(i - 4) * -9]], 2.4); }
    else { g.shape([[-298, -188], [0, 26], [300, -190]], '#ded2b2', { sharp: true, w: 4.4, shade: [0, -9], hatch: 0 }); g.dot(0, 10, 30, 29); g.dot(0, 10, 26, 25, RED); g.line(blob(0, 10, 15, 15, 8), 2.4, { closed: true, colour: '#6d1c24' }); }
    write(c, old ? 'If not found, please ask again' : 'From', 0, 104, 30, '#6b4a30', 'center'); if (!old) write(c, x.back, 0, 148, 42, BLUE, 'center'); return;
  }
  if (old) { g.shape(quad(186, -164, 86, 104), '#8a4a34', { sharp: true, w: 3, hatch: 5 }); g.dot(229, -114, 27, 31, '#cdb380'); g.shape([[214, -102], [216, -126], [229, -136], [242, -126], [244, -102]], '#6b3626', { w: 2.4, shade: null }); }
  else stamp(g, 226, -98, x.stamp);
  postmark(g, old ? 60 : 30, -112, x.city);
  if (old) { write(c, x.name, -250, 12, 50, '#4a2f22'); write(c, 'The seventh floor', -226, 72, 42, '#4a2f22'); write(c, 'Hotel Halcyon, Sevenholm', -202, 128, 36, '#4a2f22'); return; }
  // the name has run
  scrawl(g, -250, -2, 260, BLUE, 5); for (let i = 0; i < 5; i++) wash(c, g.r, blob(-220 + i * 58, 6 + g.r() * 16, 46, 26 + g.r() * 14), BLUE, { alpha: 0.4, layers: 8 }); for (let i = 0; i < 4; i++) { const k = -210 + i * 66 + g.r() * 20; g.line([[k, 14], [k + 2, 50 + g.r() * 40]], 5, { colour: 'rgba(47,79,122,.5)' }); }
  write(c, 'Hotel Halcyon', -226, 96, 44); write(c, 'Sevenholm', -202, 146, 44);
};

export const desk = () => {
  const [el, c] = canvas(W, H, 1.6), r = rng(211), g = new Pen(c, 212); c.fillStyle = '#4a2c20'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) wash(c, r, blob(r() * W, r() * H, 160 + r() * 200, 40 + r() * 50), ['#5f3a26', '#3a2220', '#7a4c2c', '#46283a'][i % 4], { alpha: 0.4 });
  for (const y of [150, 330, 520, 720]) g.line([[0, y], [500, y + 5], [1100, y - 4], [W, y + 3]], 6); for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H; g.line([[x, y], [x + 80, y + 4], [x + 150 + r() * 120, y - 2]], 1.6, { colour: 'rgba(18,10,20,.5)' }); }
  for (const [x, y, k] of [[250, 250, 58], [1420, 610, 52]]) g.line(blob(x, y, k, k * 0.94, 16), 7, { closed: true, colour: 'rgba(20,10,18,.42)' });
  // the sack, spilling
  g.shape([[-60, 900], [-60, 470], [40, 420], [170, 470], [250, 590], [262, 760], [220, 920]], '#a08a62', { w: 7, hatch: 9 }); g.line([[60, 430], [130, 560], [240, 620]], 12, { colour: '#5a3626' }); for (const [x, y, a, k] of [[250, 520, 0.5, PAPER], [310, 640, -0.3, '#dfe3dc'], [200, 440, -0.7, '#cdb380'], [330, 780, 0.2, PAPER]]) { c.save(); c.translate(x, y); c.rotate(a); g.shape(quad(-74, -48, 148, 96), k, { sharp: true, w: 4, hatch: 0, shade: [5, -5] }); g.line([[-74, -48], [0, 8], [74, -48]], 3); c.restore(); }
  // ink, a rubber stamp and a paper knife
  g.shape([[1290, 200], [1284, 130], [1304, 112], [1376, 112], [1396, 130], [1390, 200]], '#2a3a56', { hatch: 7 }); g.shape(quad(1312, 82, 56, 32), '#17131a', { sharp: true, shade: null }); g.dot(1340, 158, 20, 16, '#cfc6ac');
  g.shape([[1470, 330], [1480, 290], [1530, 290], [1540, 330]], '#6b4428', { hatch: 5 }); g.shape(quad(1492, 206, 26, 86), '#a8323a', { sharp: true, hatch: 5 }); g.dot(1505, 200, 25, 22, '#a8323a');
  c.save(); c.translate(1420, 770); c.rotate(-0.5); g.shape([[-170, -8], [40, -13], [40, 13], [-150, 11]], '#a7b1ae', { w: 4, hatch: 6, shade: [0, -6] }); g.shape(quad(40, -17, 96, 34), '#c9973a', { w: 4, hatch: 6 }); c.restore();
  glow(c, 800, 330, 900, 'rgba(255,186,96,.55)'); const e = c.createRadialGradient(800, 360, 420, 800, 420, 1050); e.addColorStop(0, 'rgba(10,6,18,0)'); e.addColorStop(1, 'rgba(10,6,18,.85)'); c.fillStyle = e; c.fillRect(0, 0, W, H); return el;
};
