// The rooms you can walk through by day. Everything stands on a floor whose near edge is at FEET.
import { Pen, INK, rng, wash, blob, box } from './paint.js';
import { W, H, DETAIL, canvas, glow, cage } from './lobby.js';

export const FEET = 796, LIFT = 1312;
// Where each room leads, and where to stand to use what is in it: [x, height of its label].
const guestFloor = (up) => ({ lift: up, spots: { doorA: [230, 150], doorB: [700, 150], lift: [LIFT, 330] } });
export const MAP = {
  kitchen: { right: 'reception', spots: { cook: [690, 420], right: [1545, 170] } },
  reception: { left: 'kitchen', right: 'lounge', spots: { left: [55, 180], wireless: [320, 200], lost: [215, 440], newspaper: [640, 470], phone: [994, 440], bags: [1290, 600], right: [1545, 170] } },
  lounge: { left: 'reception', lift: 0, spots: { left: [55, 180], tv: [650, 400], lift: [LIFT, 330] } },
  floor1: guestFloor(1), floor2: guestFloor(2), floor3: guestFloor(3), floor4: guestFloor(4),
  terrace: { lift: 5, spots: { generator: [243, 370], scope: [800, 490], lift: [LIFT, 330] } },
};
const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const begin = (seed, wall, floor, tiles) => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(seed), g = new Pen(c, seed + 1);
  c.fillStyle = wall[0]; c.fillRect(0, 0, W, H); for (let i = 0; i < 42; i++) wash(c, r, blob(r() * W, r() * 760, 90 + r() * 170, 60 + r() * 130), wall[i % wall.length], { alpha: 0.42 });
  c.fillStyle = floor; c.fillRect(0, 730, W, H); g.line([[0, 730], [800, 727], [W, 730]], 7);
  if (tiles) { for (let i = -9; i < 27; i++) g.line([[i * 100, 730], [i * 170 - 560, H]], 2.6); for (const y of [764, 816]) g.line([[0, y], [800, y + 2], [W, y]], 2.6); } else for (const y of [752, 786, 836]) g.line([[0, y], [500, y + 3], [1100, y - 2], [W, y]], 2.6);
  return { el, c, r, g };
};
const withLift = (c) => { const [back, front] = cage(); c.save(); c.translate(0, -26); c.drawImage(back, 0, 0, W, H); c.drawImage(front, 0, 0, W, H); c.restore(); };
const skirting = (g, colour) => { g.shape(quad(-10, 640, W + 20, 92), colour, { sharp: true, w: 5, shade: null }); for (let x = 12; x < W; x += 112) g.shape(quad(x, 656, 90, 58), colour, { sharp: true, w: 3, shade: [6, 6], hatch: 6 }); };
const bulb = (g, c, x, y, colour = 'rgba(255,196,100,.62)') => { g.line([[x, 0], [x + 1, y - 34]], 4); g.shape([[x - 46, y], [x - 22, y - 32], [x + 22, y - 32], [x + 46, y]], '#355349', { hatch: 0 }); g.dot(x, y + 5, 13, 13, '#fff6d2'); glow(c, x, y + 10, 640, colour); glow(c, x, y + 6, 150, 'rgba(255,236,180,.8)'); };

const reception = () => {
  const { el, c, r, g } = begin(101, ['#5a3f3a', '#7a4f3c', '#43303c', '#8a6440'], '#4a5a5c', true);
  skirting(g, '#5a3626'); for (let x = 20; x < W; x += 60) g.line([[x, 0], [x + 1, 636]], 1.8, { colour: 'rgba(20,12,24,.35)' });
  // keys: there is no hook for 7, only the mark where one was
  g.shape(quad(560, 210, 470, 250), '#6b4428', { sharp: true, hatch: 8 }); [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((n, i) => {
    const x = 612 + (i % 5) * 92, y = 268 + Math.floor(i / 5) * 112; if (n === 7) { g.dot(x, y, 4); g.line([[x - 14, y + 20], [x + 12, y + 34]], 2, { colour: '#4a2c1a' }); return; }
    c.fillStyle = '#ecd9a8'; c.font = '30px Almendra'; c.textAlign = 'center'; c.fillText(n, x, y - 14); g.line([[x, y], [x + 6, y + 8], [x, y + 12]], 4, { colour: '#d2b06a' });
    if (r() < 0.75) { g.dot(x, y + 24, 9, 9); g.dot(x, y + 24, 6, 6, '#d2b06a'); g.line([[x, y + 30], [x + 1, y + 58]], 5, { colour: '#d2b06a' }); g.line([[x, y + 56], [x + 9, y + 57]], 4, { colour: '#d2b06a' }); }
  });
  c.fillStyle = '#ecd9a8'; c.font = '34px Almendra'; c.fillText('HOTEL SAGAR MAHAL', 795, 190);
  // desk with the paper, the bell and the telephone
  g.shape([[470, 734], [482, 548], [1100, 548], [1112, 734]], '#7a4a2c', { sharp: true, hatch: 9, shade: [18, 0] }); for (let i = 0; i < 4; i++) g.shape(quad(512 + i * 146, 582, 118, 124), '#8a5733', { sharp: true, w: 4, shade: [8, 8], hatch: 7 }); g.shape(quad(452, 524, 680, 28), '#a06a3c', { sharp: true, hatch: 6, shade: [0, -8] });
  g.shape([[560, 522], [578, 498], [700, 498], [694, 522]], '#e6dcc0', { sharp: true, w: 4, shade: null }); for (const y of [505, 512, 518]) g.line([[584, y], [686, y]], 2, { colour: '#6b5a4a' }); g.line([[590, 502], [650, 502]], 5);
  g.shape([[792, 522], [798, 504], [822, 496], [846, 504], [852, 522]], '#d2a03c', { hatch: 0 }); g.dot(822, 494, 5);
  g.shape([[946, 522], [954, 488], [1034, 488], [1042, 522]], '#1f1b22', { hatch: 0 }); g.dot(994, 505, 13, 11, '#cfc6ac'); g.dot(994, 505, 5); g.line([[936, 484], [952, 470], [994, 466], [1036, 470], [1054, 484]], 14); g.dot(940, 486, 12, 9); g.dot(1050, 486, 12, 9);
  // lost property, and the wireless on top
  g.shape(quad(120, 330, 250, 402), '#4d5b4a', { sharp: true, hatch: 9 }); g.line([[245, 334], [246, 730]], 4); for (const x of [228, 262]) g.dot(x, 540, 7, 7, '#d2b06a'); g.shape(quad(160, 372, 170, 44), '#e6dcc0', { sharp: true, w: 3, shade: null }); c.fillStyle = INK; c.font = '25px Almendra'; c.fillText('Lost property', 245, 402);
  g.shape([[330, 700], [352, 690], [372, 724], [340, 730]], '#c9973a', { w: 3.5 });
  g.shape([[166, 330], [172, 246], [196, 226], [300, 226], [324, 246], [328, 330]], '#8a4f2c', { hatch: 7 }); g.shape(quad(188, 250, 82, 58), '#d8b878', { sharp: true, w: 3.4, shade: null }); for (let i = 0; i < 5; i++) g.line([[200 + i * 15, 254], [200 + i * 15, 304]], 2.6); g.dot(298, 266, 10, 10, '#e6d8b2'); g.dot(298, 294, 10, 10, '#e6d8b2');
  // a painting of the sea, hung a little too low, and the way to the lift
  g.shape(quad(1200, 250, 250, 180), '#b98a3c', { sharp: true, w: 5 }); g.shape(quad(1220, 270, 210, 140), '#3f6f7a', { sharp: true, w: 3, shade: null, inside: () => { for (let i = 0; i < 7; i++) wash(c, r, blob(1230 + r() * 190, 280 + r() * 130, 60, 22), i % 2 ? '#a9cdb4' : '#24505a', { alpha: 0.5 }); g.line([[1220, 350], [1290, 338], [1360, 352], [1430, 340]], 4, { colour: '#dff0e0' }); } }); g.line([[1240, 410], [1238, 470], [1244, 520]], 4, { colour: '#7fb0b0' });
  g.shape([[1490, 736], [1490, 200], [1620, 200], [1620, 736]], '#1a2430', { sharp: true, w: 6, shade: null }); glow(c, 1590, 500, 220, 'rgba(255,170,80,.6)');
  g.shape([[0, 736], [0, 214], [78, 214], [78, 736]], '#1a2430', { sharp: true, w: 6, shade: null }); glow(c, 20, 520, 170, 'rgba(120,180,210,.5)');
  bulb(g, c, 790, 70); return el;
};

const lounge = () => {
  const { el, c, r, g } = begin(111, ['#3f5560', '#5a6a64', '#2f3c4e', '#7a6a4c'], '#5a3c2c');
  skirting(g, '#4a3024'); for (let x = 30; x < 1100; x += 74) for (let y = 60; y < 620; y += 84) g.shape([[x, y - 14], [x + 10, y], [x, y + 14], [x - 10, y]], 'rgba(230,200,130,.22)', { w: 1.6, shade: null, sharp: true });
  g.shape([[0, 736], [0, 214], [92, 214], [92, 736]], '#1a1a24', { sharp: true, w: 6, shade: null }); glow(c, 30, 520, 180, 'rgba(255,160,70,.5)');
  // window with the drowned road
  g.shape(quad(170, 170, 210, 300), '#7c9aa0', { sharp: true, w: 7, shade: null, inside: () => { for (let i = 0; i < 10; i++) wash(c, r, blob(170 + r() * 210, 180 + r() * 280, 70, 40), i % 2 ? '#a9bcb8' : '#4f7280', { alpha: 0.5 }); for (const [x, h] of [[180, 120], [240, 170], [310, 100]]) wash(c, r, box(x, 470 - h, 52, h), '#33505e', { alpha: 0.8, rough: 0.05 }); } }); g.line([[275, 170], [275, 470]], 6); g.line([[170, 320], [380, 320]], 6);
  for (const [a, b] of [[142, 206], [348, 412]]) g.shape([[a, 146], [b, 146], [b - 8, 330], [b + 4, 540], [a - 4, 540], [a + 8, 330]], '#8e2430', { hatch: 8 }); g.line([[120, 146], [430, 146]], 9);
  // the television, on legs
  for (const x of [566, 734]) g.line([[x, 640], [x + (x < 600 ? -14 : 14), 736]], 8); g.shape([[520, 640], [516, 436], [784, 436], [780, 640]], '#8a5733', { hatch: 9 }); g.shape([[546, 616], [540, 480], [554, 460], [694, 460], [708, 480], [702, 616], [690, 624], [558, 624]], '#0f1a22', { w: 6, shade: null }); g.dot(742, 490, 13, 13, '#d8c37a'); g.dot(742, 532, 13, 13, '#d8c37a'); for (let i = 0; i < 4; i++) g.line([[724, 570 + i * 12], [762, 570 + i * 12]], 3);
  g.line([[640, 436], [560, 330]], 4); g.line([[650, 436], [736, 316]], 4);
  // sofa seen from the side, lamp, books
  g.shape([[830, 740], [822, 628], [848, 590], [900, 590], [922, 640], [1064, 644], [1078, 740]], '#7c3a42', { hatch: 9 }); g.shape([[916, 664], [928, 640], [1060, 642], [1068, 668]], '#96505a', { hatch: 6 }); g.shape([[930, 640], [946, 600], [990, 606], [984, 642]], '#d6a544', { w: 4, hatch: 6 });
  g.shape(quad(860, 230, 200, 230), '#5a3626', { sharp: true, w: 6, hatch: 0, shade: [10, 10] }); for (const y of [240, 350]) for (let x = 870; x < 1044;) { const w = 12 + r() * 14, h = 70 + r() * 26; g.shape(quad(x, y + 98 - h, w, h), ['#8e2430', '#3f5a4c', '#c9973a', '#40566e', '#b98a7a'][Math.floor(r() * 5)], { sharp: true, w: 3, shade: [4, 0], hatch: 0 }); x += w + 3; }
  bulb(g, c, 640, 84, 'rgba(255,196,100,.45)'); withLift(c); return el;
};

const kitchen = () => {
  const { el, c, r, g } = begin(121, ['#7a8a78', '#93a08a', '#5a6e6c', '#b09a6a'], '#6a6258', true);
  for (let y = 470; y < 726; y += 42) for (let x = -10; x < W; x += 42) { wash(c, r, box(x + 2, y + 2, 38, 38), ['#c9d0bc', '#b3c0b0', '#d8d6bc'][Math.floor(r() * 3)], { alpha: 0.5, layers: 4, rough: 0.05 }); } for (let x = -10; x < W; x += 42) g.line([[x, 470], [x, 728]], 1.8); for (let y = 470; y < 728; y += 42) g.line([[0, y], [W, y]], 1.8);
  // stove
  g.shape(quad(520, 560, 330, 174), '#3a3a42', { sharp: true, hatch: 9 }); for (const x of [548, 706]) g.shape(quad(x, 604, 116, 100), '#2a2228', { sharp: true, w: 4.5, shade: null }); for (const x of [606, 764]) glow(c, x, 670, 90, 'rgba(255,130,50,.75)'); g.shape(quad(506, 542, 358, 22), '#55555c', { sharp: true, shade: null });
  g.shape([[562, 540], [552, 448], [724, 448], [714, 540]], '#a7b1ae', { hatch: 8, shade: [18, 0] }); g.line([[546, 448], [638, 440], [730, 448]], 8); for (const m of [-1, 1]) g.line([[638 + m * 86, 470], [638 + m * 108, 478], [638 + m * 86, 496]], 5);
  g.shape([[760, 540], [752, 506], [840, 506], [832, 540]], '#c07a35', { hatch: 6 }); g.line([[838, 514], [900, 500]], 9);
  g.shape([[510, 236], [560, 120], [810, 120], [860, 236]], '#6d6a5a', { sharp: true, hatch: 9 }); g.shape(quad(640, -10, 90, 130), '#6d6a5a', { sharp: true, hatch: 8 });
  // pans, shelf of tins, sacks, sink
  g.line([[930, 180], [1290, 184]], 8); [[970, 44], [1060, 54], [1160, 40], [1246, 50]].forEach(([x, s]) => { g.line([[x, 184], [x, 214]], 4); g.dot(x, 220 + s, s + 4, s + 4); g.dot(x, 220 + s, s, s, '#b8733a'); g.dot(x - s * 0.2, 214 + s, s * 0.55, s * 0.55, '#cf8d50'); });
  for (const y of [250, 380]) { g.line([[110, y], [430, y + 2]], 10, { colour: '#5a3626' }); for (let i = 0; i < 6; i++) { const h = 50 + r() * 24, x = 122 + i * 51; g.shape(quad(x, y - 6 - h, 38, h), ['#b7433a', '#d8a63a', '#4f7c8c', '#a7b1ae', '#4f8a5c'][Math.floor(r() * 5)], { sharp: true, w: 3.4, shade: [7, 0], hatch: 5 }); g.shape(quad(x + 5, y - h + 12, 28, 18), '#e6dcc0', { sharp: true, w: 2, shade: null }); } }
  g.shape(quad(120, 566, 270, 168), '#8a8f8a', { sharp: true, hatch: 9 }); g.shape([[136, 566], [146, 604], [366, 604], [376, 566]], '#4f5a5c', { shade: null, w: 4 }); g.line([[250, 566], [250, 500], [270, 488], [290, 500], [290, 516]], 9);
  g.shape(quad(1500, 200, 120, 536), '#1a2430', { sharp: true, w: 6, shade: null }); glow(c, 1590, 500, 200, 'rgba(120,180,210,.5)');
  bulb(g, c, 1000, 70); return el;
};

const terrace = () => {
  const { el, c, r, g } = begin(131, ['#6d7f94', '#8a97a4', '#56667e', '#b9b3a4'], '#7a7670');
  for (let i = 0; i < 20; i++) wash(c, r, blob(r() * W, r() * 360, 170, 46), i % 2 ? '#4a5a76' : '#cfc6b8', { alpha: 0.4 }); for (let x = -20; x < 1140; x += 74) wash(c, r, box(x, 520 - r() * 110, 60, 200), i2(x) ? '#55717e' : '#456070', { alpha: 0.7, rough: 0.05 }); wash(c, r, box(-20, 560, 1200, 90), '#7fa0a4', { alpha: 0.7, rough: 0.04 });
  for (let i = 0; i < 9; i++) wash(c, r, blob(r() * W, 760 + r() * 110, 110, 14), '#3f4c56', { alpha: 0.4 });
  g.shape(quad(-10, 610, 1150, 122), '#a08a78', { sharp: true, w: 6, shade: null }); for (let x = 20; x < 1120; x += 50) g.shape([[x, 632], [x + 18, 632], [x + 22, 672], [x + 18, 712], [x, 712], [x - 4, 672]], '#c0a890', { w: 3.4, shade: [6, 0], hatch: 6 }); g.shape(quad(-10, 596, 1156, 24), '#b89c84', { sharp: true, w: 5, shade: null });
  // generator shed
  g.shape([[60, 740], [60, 330], [430, 330], [430, 740]], '#5d5048', { sharp: true, w: 6, hatch: 10 }); g.shape([[30, 336], [56, 288], [436, 262], [466, 318]], '#7d8a8c', { sharp: true, w: 6, hatch: 7 }); g.shape(quad(100, 400, 290, 336), '#1f1b22', { sharp: true, w: 5, shade: null });
  g.shape([[130, 734], [130, 590], [356, 590], [356, 734]], '#4f7350', { sharp: true, hatch: 9 }); g.dot(190, 662, 46); g.dot(190, 662, 39, 39, '#3a4a3c'); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.line([[190, 662], [190 + Math.cos(a) * 36, 662 + Math.sin(a) * 36]], 5); } g.shape(quad(256, 612, 80, 44), '#c9973a', { sharp: true, w: 4, shade: null }); g.dot(276, 634, 9, 9, '#8e2430'); g.line([[330, 590], [330, 500], [372, 470], [372, 420]], 13); g.shape(quad(262, 680, 74, 40), '#8e2430', { sharp: true, w: 4 });
  // telescope, tank, washing
  for (const d of [-44, 0, 44]) g.line([[800, 600], [800 + d, 752]], 8, { colour: '#5a3626' }); g.shape([[700, 560], [716, 520], [890, 576], [880, 606]], '#c9973a', { sharp: true, hatch: 6 }); g.shape([[676, 548], [694, 506], [724, 516], [706, 560]], '#a8843f', { sharp: true }); g.shape([[884, 610], [894, 574], [922, 584], [914, 616]], '#6b4428', { sharp: true, hatch: 0 });
  g.shape([[930, 420], [930, 300], [1090, 300], [1090, 420]], '#4a4a52', { hatch: 9 }); for (const x of [944, 1076]) g.line([[x, 420], [x + 2, 600]], 9); g.line([[944, 440], [1076, 590]], 5); g.line([[430, 430], [560, 470], [700, 440]], 3); for (const [x, y, col] of [[480, 446, '#b7433a'], [544, 464, '#e6dcc0'], [610, 460, '#5e8a76']]) g.shape([[x, y], [x + 48, y + 2], [x + 44, y + 74], [x + 24, y + 66], [x + 4, y + 76]], col, { w: 4, hatch: 7 });
  g.shape(quad(1090, 60, 480, 680), '#8c5560', { sharp: true, w: 6, hatch: 10, shade: [18, 0] }); withLift(c); return el;
};
const i2 = (x) => Math.floor((x + 20) / 74) % 2;

// A guest landing: two doors and the lift. Each floor has its own paper.
export const DOORS = [230, 700];
const landing = (n) => {
  const P = [['#5b6b52', '#7d7a4c', '#3c4c4a', '#8a6a4a'], ['#5a4568', '#7a5470', '#3a3450', '#94705a'], ['#7a4a3a', '#a06a48', '#56343a', '#8a7a4a'], ['#3a566c', '#527684', '#2c3c56', '#7a7a6a']][n - 1], { el, c, r, g } = begin(140 + n, P, '#6a4a38');
  for (let x = 14; x < W; x += 46) { g.line([[x, 0], [x + 2, 640]], 2, { colour: 'rgba(18,14,28,.35)' }); for (let y = 40 + (x % 92 < 46 ? 0 : 40); y < 620; y += 80) g.dot(x + 23, y, 5, 8, 'rgba(235,205,130,.24)'); } skirting(g, '#4a3024');
  DOORS.forEach((d, i) => {
    const x = d - 118; g.shape(quad(x - 22, 214, 280, 520), '#4b3226', { sharp: true, hatch: 8 }); g.shape(quad(x, 240, 236, 494), '#6d4a34', { sharp: true, hatch: 8, shade: [16, 10] }); for (const [a, b, h] of [[24, 272, 160], [130, 272, 160], [24, 466, 220], [130, 466, 220]]) g.shape(quad(x + a, b, 82, h), '#6d4a34', { sharp: true, w: 3.4, shade: [8, 8], hatch: 6 });
    g.dot(x + 210, 480, 12); g.dot(x + 210, 480, 8, 8, '#c79a4a'); g.dot(x + 118, 256, 0.1); g.shape(quad(x + 88, 176, 62, 32), '#d2b06a', { sharp: true, w: 3.4, shade: null }); c.fillStyle = INK; c.font = '27px Almendra'; c.textAlign = 'center'; c.fillText(`${n}${'AB'[i]}`, x + 119, 202);
  });
  g.shape([[930, 734], [936, 676], [1012, 676], [1018, 734]], '#a5532f', { hatch: 7 }); for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.4; g.shape([[966, 680], [970 + Math.cos(a) * 60, 640 + Math.sin(a) * 60], [974 + Math.cos(a) * 118, 660 + Math.sin(a) * 126], [980, 680]], i % 2 ? '#4f8a5c' : '#3c6a4a', { w: 3.4, hatch: 0 }); }
  bulb(g, c, 466, 84, 'rgba(255,196,100,.5)'); withLift(c); return el;
};

// The city through the telescope, on each day.
const bay = (day) => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(150 + day), g = new Pen(c, 151 + day), late = day === 2, sky = c.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, late ? '#141230' : '#5f7290'); sky.addColorStop(1, late ? '#6a4668' : '#d8c0a0'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) wash(c, r, blob(r() * W, r() * 330, 150, 40), late ? ['#0e0e26', '#3a2a4c'][i % 2] : ['#48597a', '#e6d5b8'][i % 2], { alpha: 0.45 });
  wash(c, r, box(-20, 420, W + 40, 520), late ? '#1a2f48' : '#a99a7c', { alpha: 0.95, rough: 0.03 });
  if (!late) { for (let i = 0; i < 30; i++) wash(c, r, blob(500 + r() * 1100, 470 + r() * 420, 120, 18), i % 2 ? '#7f8a7c' : '#c9b48c', { alpha: 0.5 }); g.line([[1000, 340], [1300, 332], [W, 338]], 11, { colour: '#f2f4ec' }); g.line([[1000, 352], [1300, 346], [W, 350]], 5, { colour: '#6f98a4' }); wash(c, r, box(980, 352, 640, 70), '#5f8a98', { alpha: 0.7, rough: 0.03 }); }
  else for (let i = 0; i < 60; i++) { const x = r() * W, y = 440 + r() * 440; g.line([[x, y], [x + 40 + r() * 60, y + 2]], 2.4, { colour: 'rgba(150,180,220,.5)' }); }
  const lit = (x) => late ? x < 560 : r() < 0.2;
  for (const row of [0, 1]) for (let x = row * 40 - 20; x < (row ? 760 : late ? 1240 : 900); x += 96 + r() * 30) { const h = 90 + r() * 130, y = 470 + row * 150; g.shape(quad(x, y - h, 80 + r() * 20, h + 40), late ? ['#2c2a4a', '#3a3354'][row] : ['#6f8288', '#8a7468'][row], { sharp: true, w: 4, hatch: 8 }); for (let k = 0; k < 6; k++) if (lit(x)) { const wx = x + 12 + (k % 3) * 24, wy = y - h + 18 + Math.floor(k / 3) * 32; c.fillStyle = '#ffd583'; c.fillRect(wx, wy, 11, 16); glow(c, wx + 5, wy + 8, 28, 'rgba(255,180,80,.4)'); } }
  if (!late) {
    g.shape(quad(310, 548, 190, 170), '#b58a6a', { sharp: true, w: 5, hatch: 8 }); c.fillStyle = '#8e2430'; c.font = '34px Almendra'; c.textAlign = 'center'; c.fillText('CINEMA', 405, 598); g.line([[318, 500], [404, 512], [494, 498]], 2.6); for (const [x, col] of [[334, '#e6dcc0'], [366, '#b7433a'], [430, '#5e8a76'], [460, '#d8a63a']]) g.shape([[x, 506], [x + 20, 508], [x + 18, 536], [x + 2, 534]], col, { w: 2.6, shade: null });
    for (const [x, s, col] of [[388, 1, '#5a3a4c'], [412, 0.8, '#40566e'], [482, 0.6, '#c9973a']]) { g.shape([[x - 7 * s, 548], [x - 6 * s, 526], [x + 6 * s, 526], [x + 7 * s, 548]], col, { w: 2.4, shade: null }); g.dot(x, 518, 7 * s, 8 * s, '#7a4a34'); }
    for (let i = 0; i < 26; i++) { const u = i / 26, x = 1240 - u * 560, y = 470 + u * 330, s = 0.5 + u; g.dot(x + (i % 2) * 14 * s, y, 6 * s, 3.4 * s, '#4a3f3a'); }
    g.shape([[1050, 560], [1064, 420], [1096, 420], [1110, 560]], '#e6dcc0', { sharp: true, w: 4 }); g.shape(quad(1060, 392, 40, 28), '#8e2430', { sharp: true, w: 3.4, shade: null }); for (const [x, y] of [[760, 600], [800, 676], [980, 700], [690, 740]]) g.shape([[x, y], [x + 8, y - 26], [x + 24, y - 24], [x + 24, y - 8], [x + 40, y - 6], [x + 42, y + 2]], '#3a2a24', { w: 3 });
  } else {
    g.shape([[250, 660], [230, 560], [600, 548], [640, 520], [606, 660]], '#2a2f3e', { sharp: true, w: 6, hatch: 9 }); g.shape(quad(300, 500, 230, 56), '#c9c4b0', { sharp: true, w: 4.5 }); g.shape(quad(340, 452, 140, 50), '#c9c4b0', { sharp: true, w: 4.5 }); g.shape([[380, 452], [386, 392], [424, 392], [430, 452]], '#8e2430', { sharp: true, w: 4.5 }); for (let i = 0; i < 8; i++) { c.fillStyle = '#ffd583'; c.fillRect(312 + i * 27, 516, 14, 18); glow(c, 319 + i * 27, 525, 34, 'rgba(255,190,90,.7)'); }
    for (let x = 660; x < 1240; x += 116) { g.line([[x, 560], [x + 2, 396]], 6); g.line([[x - 20, 412], [x + 22, 410]], 5); g.line([[x, 412], [x + 58, 436], [x + 116, 412]], 2.4); }
    g.shape([[884, 412], [876, 330], [890, 290], [910, 290], [922, 330], [916, 412], [936, 470], [922, 474], [900, 420], [880, 476], [866, 472]], '#07060f', { w: 5, shade: null }); g.line([[884, 330], [838, 380], [820, 420]], 8); g.line([[918, 330], [960, 372], [984, 418]], 8); for (const m of [-1, 1]) g.dot(900 + m * 6, 308, 2.6, 2.6, '#c9fff0');
    g.line([[1300, 0], [1301, 330]], 5); g.shape(quad(1250, 330, 100, 140), '#b98a3c', { sharp: true, w: 6, shade: null }); c.fillStyle = '#ffd98a'; c.fillRect(1262, 342, 76, 116); for (let i = 0; i < 5; i++) g.line([[1266 + i * 17, 340], [1266 + i * 17, 460]], 3.4); glow(c, 1300, 400, 190, 'rgba(255,200,100,.8)'); g.line([[1262, 520], [1300, 540], [1340, 522]], 4, { colour: 'rgba(255,210,120,.6)' });
  }
  return el;
};

// The television, close to. The screen itself is a hole that the programme shows through.
export const SCREEN = [360, 130, 740, 560];
const set = () => {
  const { el, c, g } = begin(161, ['#22303a', '#2c3a40', '#1a222e', '#3a3a34'], '#2a1f1c');
  g.shape([[270, 800], [262, 60], [1390, 60], [1382, 800]], '#7a4a2c', { w: 9, hatch: 11, shade: [30, -16] }); const [x, y, w, h] = SCREEN, hole = [[x, y + 40], [x + 40, y], [x + w - 40, y], [x + w, y + 40], [x + w + 10, y + h / 2], [x + w, y + h - 40], [x + w - 40, y + h], [x + 40, y + h], [x, y + h - 40], [x - 10, y + h / 2]];
  g.shape(hole.map(([a, b]) => [a + (a > 730 ? 22 : -22), b + (b > 410 ? 22 : -22)]), '#d8cdb0', { w: 7, shade: null }); c.save(); c.globalCompositeOperation = 'destination-out'; g.trace(hole, true); c.fill(); c.restore(); g.line(hole, 9, { closed: true });
  for (const k of [200, 340]) { g.dot(1246, k, 46); g.dot(1246, k, 40, 40, '#d8c37a'); g.line([[1246, k], [1270, k - 24]], 8); } for (let i = 0; i < 9; i++) g.line([[1196, 450 + i * 26], [1300, 450 + i * 26]], 6); return el;
};

export const sandbags = () => {
  const [el, c] = canvas(300, 170, 2), g = new Pen(c, 181);
  for (const [x, y] of [[8, 118], [102, 120], [196, 117], [54, 74], [148, 76], [100, 32]]) { g.shape([[x, y + 24], [x + 8, y + 4], [x + 48, y], [x + 86, y + 5], [x + 94, y + 26], [x + 84, y + 43], [x + 10, y + 44]], '#b09a6c', { w: 4.5, hatch: 7, shade: [8, -7] }); g.line([[x + 80, y + 8], [x + 74, y + 24], [x + 80, y + 40]], 2.6); }
  return el;
};

const MAKE = { reception, lounge, kitchen, terrace, floor1: () => landing(1), floor2: () => landing(2), floor3: () => landing(3), floor4: () => landing(4), bay1: () => bay(1), bay2: () => bay(2), set };
// Painted when first needed. Only the last few are kept, because each one is a large picture.
const kept = new Map();
export const picture = (name) => { const have = kept.get(name) ?? MAKE[name](); kept.delete(name); kept.set(name, have); if (kept.size > 4) { const [old, el] = kept.entries().next().value; el.width = 0; kept.delete(old); } return have; };

// The two photographs in the newspaper.
export const photograph = (name) => {
  const [el, c] = canvas(520, 300, 2), r = rng(name === 'crew' ? 171 : 173), g = new Pen(c, 172); c.fillStyle = '#cfc8b4'; c.fillRect(0, 0, 520, 300); for (let i = 0; i < 14; i++) wash(c, r, blob(r() * 520, r() * 300, 90, 50), i % 2 ? '#a8a294' : '#e2dcc8', { alpha: 0.5 });
  if (name === 'crew') {
    g.line([[0, 90], [260, 80], [520, 92]], 5); for (let x = 20; x < 520; x += 70) g.line([[x, 86], [x + 4, 0]], 7, { colour: '#6e695e' });
    for (let i = 0; i < 8; i++) { const x = 42 + i * 62, me = i === 7, y = 128 + (i % 2) * 10; g.shape([[x - 24, 300], [x - 22, y + 44], [x, y + 32], [x + 22, y + 44], [x + 24, 300]], me ? '#6e695e' : '#8f897b', { w: 4, hatch: 6 }); g.shape([[x - 17, y + 24], [x - 21, y], [x, y - 24], [x + 21, y], [x + 17, y + 24], [x, y + 36]], '#a49c8b', { w: 4, hatch: 5 }); if (me) { g.shape([[x - 18, y + 12], [x, y + 18], [x + 18, y + 12], [x + 12, y + 40], [x - 12, y + 40]], '#f0ebdc', { w: 3, hatch: 0 }); g.shape([[x - 24, y - 8], [x - 18, y - 32], [x + 18, y - 32], [x + 22, y - 8]], '#38343a', { w: 4, shade: null }); g.line([[x - 34, y - 6], [x + 16, y - 10]], 6); } else g.line([[x - 21, y - 12], [x, y - 26], [x + 21, y - 12]], 9, { colour: '#5a564e' }); for (const m of [-1, 1]) if (me) { g.dot(x + m * 8, y + 2, 4.5, 4.5, '#f0ebdc'); g.dot(x + m * 8 - 1, y + 2, 1.6); } else g.dot(x + m * 8, y + 2, 5, 6); }
  } else { g.line([[0, 110], [520, 104]], 4); for (let i = 0; i < 9; i++) { const x = 40 + r() * 440, y = 160 + r() * 110; g.shape([[x, y], [x + 6, y - 24], [x + 22, y - 22], [x + 22, y - 6], [x + 40, y - 3], [x + 40, y + 4]], '#4d4840', { w: 3.4 }); } g.line([[300, 104], [330, 260]], 6); g.line([[340, 104], [374, 260]], 6); for (let i = 0; i < 7; i++) g.line([[304 + i * 4, 122 + i * 20], [346 + i * 5, 122 + i * 20]], 4); }
  return el;
};
