// The rooms you can walk through by day. Everything stands on a floor whose near edge is at FEET.
import { Pen, INK, rng, wash, blob, box } from './paint.js';
import { W, H, DETAIL, canvas, glow, cage } from './lobby.js';
import { desk } from './post.js';

export const FEET = 796, LIFT = 1312;
// Where each room leads, and where to stand to use what is in it: [x, height of its label].
const guestFloor = (up, more) => ({ lift: up, spots: { doorA: [230, 150], doorB: [700, 150], ...more, lift: [LIFT, 330] } });
export const MAP = {
  kitchen: { right: 'reception', spots: { cook: [690, 420], dish: [1180, 470], right: [1545, 170] } },
  reception: { left: 'kitchen', right: 'lounge', spots: { left: [55, 180], wireless: [320, 200], lost: [215, 440], newspaper: [640, 470], post: [822, 380], phone: [994, 440], bags: [1290, 600], right: [1545, 170] } },
  lounge: { left: 'reception', lift: 0, spots: { left: [55, 180], boat: [275, 130], tv: [650, 400], carrom: [958, 520], lift: [LIFT, 330] } },
  floor1: guestFloor(1), floor2: guestFloor(2, { fish: [972, 460] }), floor3: guestFloor(3, { dial: [972, 440] }), floor4: guestFloor(4, { cat: [972, 520] }),
  terrace: { lift: 5, spots: { generator: [243, 370], scope: [800, 490], wires: [1020, 540], lift: [LIFT, 330] } },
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
  c.fillStyle = '#ecd9a8'; c.font = '34px Almendra'; c.fillText('HOTEL HALCYON', 795, 190);
  // desk with the paper, the post and the telephone
  g.shape([[470, 734], [482, 548], [1100, 548], [1112, 734]], '#7a4a2c', { sharp: true, hatch: 9, shade: [18, 0] }); for (let i = 0; i < 4; i++) g.shape(quad(512 + i * 146, 582, 118, 124), '#8a5733', { sharp: true, w: 4, shade: [8, 8], hatch: 7 }); g.shape(quad(452, 524, 680, 28), '#a06a3c', { sharp: true, hatch: 6, shade: [0, -8] });
  g.shape([[560, 522], [578, 498], [700, 498], [694, 522]], '#e6dcc0', { sharp: true, w: 4, shade: null }); for (const y of [505, 512, 518]) g.line([[584, y], [686, y]], 2, { colour: '#6b5a4a' }); g.line([[590, 502], [650, 502]], 5);
  g.shape([[762, 524], [750, 476], [776, 438], [822, 446], [868, 436], [892, 478], [880, 524]], '#a08a62', { hatch: 7 }); g.line([[776, 440], [822, 452], [868, 438]], 6, { colour: '#5a3626' }); for (const [x, y, a, k] of [[792, 432, -0.3, '#e9dfc4'], [828, 424, 0.12, '#dfe3dc'], [858, 434, 0.4, '#d8bd86']]) { c.save(); c.translate(x, y); c.rotate(a); g.shape(quad(-24, -30, 48, 34), k, { sharp: true, w: 3.2, shade: null }); g.line([[-24, -30], [0, -10], [24, -30]], 2.2); c.restore(); }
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
  // a carrom board on a stool, and the boat tied up outside the window
  for (const x of [896, 1020]) g.line([[x, 668], [x + (x < 950 ? -16 : 16), 758]], 9, { colour: '#5a3020' }); g.shape([[858, 668], [886, 590], [1030, 590], [1058, 668]], '#5a3020', { sharp: true, w: 5, shade: null }); g.shape([[876, 660], [896, 598], [1020, 598], [1040, 660]], '#d9ab68', { sharp: true, w: 3, shade: null }); g.dot(958, 628, 17, 9, '#8e2430'); for (const [x, y] of [[950, 625], [964, 622], [958, 633], [930, 640]]) g.dot(x, y, 5, 3, '#ecd9a8');
  g.shape([[196, 446], [220, 452], [330, 452], [356, 442], [338, 468], [212, 468]], '#7a3a34', { w: 4, shade: null }); g.line([[336, 448], [338, 408]], 4); g.shape(quad(330, 392, 16, 18), '#fff1b8', { sharp: true, w: 3, shade: null }); glow(c, 338, 400, 60, 'rgba(255,214,130,.8)');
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
  // the worktop, where a proper dinner starts
  g.shape(quad(1040, 590, 300, 144), '#7a4a2c', { sharp: true, hatch: 9 }); for (const x of [1056, 1200]) g.shape(quad(x, 622, 124, 92), '#8a5733', { sharp: true, w: 4, shade: [7, 7], hatch: 6 }); g.shape(quad(1024, 566, 332, 26), '#c9a26a', { sharp: true, shade: null }); g.shape(quad(1090, 552, 130, 14), '#8a5733', { sharp: true, w: 4, shade: null }); for (const [x, colour] of [[1116, '#c4383a'], [1146, '#c4383a'], [1254, '#b98a5a'], [1290, '#8fb46a']]) { const k = x > 1270 ? 24 : 15; g.dot(x, 546, k, k - 2); g.dot(x, 546, k - 3, k - 5, colour); } g.shape([[1162, 552], [1210, 536], [1216, 546], [1170, 556]], '#dfe3dc', { sharp: true, w: 3, shade: null }); g.line([[1212, 541], [1238, 530]], 8, { colour: '#5a3626' });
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
  g.shape(quad(960, 590, 120, 146), '#4f5f5c', { sharp: true, w: 5, hatch: 8 }); g.shape(quad(972, 604, 96, 118), '#3a4648', { sharp: true, w: 3.4, shade: null }); for (const [a, b] of [[990, 1010], [1016, 1050], [1044, 996]]) g.line([[a, 612], [b, 660], [a + 8, 714]], 5, { colour: '#b8733a' }); g.dot(1050, 622, 8, 8, '#c4383a');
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
  if (n === 2) { // the stairs go down into the water
    g.shape(quad(866, 236, 216, 498), '#3a2a34', { sharp: true, w: 7, shade: null, inside: () => { const k = c.createLinearGradient(0, 520, 0, 734); k.addColorStop(0, '#3f7a80'); k.addColorStop(1, '#10242e'); c.fillStyle = k; c.fillRect(860, 560, 230, 180); } }); for (let i = 0; i < 6; i++) { g.line([[872, 470 + i * 44], [1076, 470 + i * 44]], 4, { colour: i > 1 ? 'rgba(10,20,30,.6)' : INK }); g.line([[1048 - i * 14, 400 + i * 44], [1048 - i * 14, 470 + i * 44]], 5); } g.line([[1070, 372], [960, 640]], 11, { colour: '#7a4a2c' }); g.line([[868, 562], [970, 557], [1080, 563]], 5, { colour: '#cfe8dc' }); g.line([[912, 420], [918, 562]], 2.4, { colour: '#e6dcc0' }); g.line([[880, 330], [912, 420]], 7, { colour: '#8a5733' });
  } else if (n === 3) { // a short-wave set somebody left on the hall table
    for (const x of [890, 1050]) g.line([[x, 610], [x + (x < 950 ? -6 : 6), 740]], 10, { colour: '#5a3626' }); g.shape(quad(866, 592, 210, 22), '#8a5733', { sharp: true, w: 5, hatch: 6 }); g.shape(quad(894, 484, 154, 108), '#7a4428', { sharp: true, w: 5, hatch: 7 }); g.shape(quad(908, 498, 126, 34), '#0f1a1c', { sharp: true, w: 3.4, shade: null }); g.line([[912, 516], [930, 504], [946, 526], [964, 506], [984, 524], [1004, 510], [1030, 516]], 2.6, { colour: '#7fe0b0' }); g.dot(971, 562, 20, 20); g.dot(971, 562, 15, 15, '#c9973a'); for (const x of [918, 1024]) g.dot(x, 562, 7, 7, '#e6d8b2'); g.line([[1040, 484], [1078, 380]], 4); glow(c, 971, 514, 90, 'rgba(127,224,176,.4)');
  } else if (n === 4) { // the Admiral's basket
    g.shape([[886, 736], [872, 680], [1072, 680], [1058, 736]], '#a87a4c', { w: 5, hatch: 5 }); g.shape([[896, 682], [900, 664], [1044, 664], [1050, 682]], '#8e2430', { w: 4, shade: null }); g.shape([[930, 676], [926, 616], [936, 590], [952, 608], [984, 608], [1000, 588], [1008, 616], [1010, 676]], '#17131a', { w: 3, shade: null }); g.line([[1004, 670], [1044, 646], [1038, 610]], 10); for (const x of [950, 984]) { g.dot(x, 634, 9, 7, '#ffe07a'); g.dot(x, 634, 2.4, 6); }
  } else g.shape([[930, 734], [936, 676], [1012, 676], [1018, 734]], '#a5532f', { hatch: 7 }); if (n === 1) for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.4; g.shape([[966, 680], [970 + Math.cos(a) * 60, 640 + Math.sin(a) * 60], [974 + Math.cos(a) * 118, 660 + Math.sin(a) * 126], [980, 680]], i % 2 ? '#4f8a5c' : '#3c6a4a', { w: 3.4, hatch: 0 }); }
  bulb(g, c, 466, 84, 'rgba(255,196,100,.5)'); withLift(c); return el;
};

// The city from the terrace, on each day. Painted finely, because the telescope goes close.
const house = (c, g, r, x, y, w, h, colour, { lit = () => 0, top = 0, w: pen = 3 } = {}) => {
  g.shape(quad(x, y - h, w, h + 30), colour, { sharp: true, w: pen, hatch: 7, shade: [w * 0.16, 0] }); g.shape(quad(x - 4, y - h - 6, w + 8, 9), colour, { sharp: true, w: pen * 0.8, hatch: 0, shade: null });
  if (top === 1) { g.shape([[x + w * 0.3, y - h - 6], [x + w * 0.32, y - h - 26], [x + w * 0.5, y - h - 42], [x + w * 0.68, y - h - 26], [x + w * 0.7, y - h - 6]], colour, { w: pen, hatch: 6 }); g.line([[x + w * 0.5, y - h - 42], [x + w * 0.5, y - h - 62]], 2.4); }
  if (top === 2) { g.shape(quad(x + w * 0.2, y - h - 34, w * 0.36, 22), '#4a4650', { w: 2.6, hatch: 6 }); for (const k of [0.25, 0.5]) g.line([[x + w * k, y - h - 12], [x + w * k, y - h - 2]], 2.4); }
  if (top === 3) { g.shape(quad(x + w * 0.22, y - h - 24, w * 0.56, 20), colour, { sharp: true, w: pen * 0.8, hatch: 6 }); g.line([[x + w * 0.5, y - h - 24], [x + w * 0.5, y - h - 54]], 2.4); g.line([[x + w * 0.4, y - h - 44], [x + w * 0.6, y - h - 44]], 2); }
  const cols = Math.max(2, Math.floor(w / 21)), rows = Math.floor(h / 30);
  for (let a = 0; a < rows; a++) { for (let b = 0; b < cols; b++) { const wx = x + 8 + b * ((w - 14) / cols), wy = y - h + 12 + a * 30, on = lit() > r(); c.fillStyle = on ? '#ffd583' : 'rgba(16,14,34,.55)'; c.fillRect(wx, wy, 9, 14); c.fillStyle = 'rgba(16,14,34,.7)'; c.fillRect(wx + 4, wy, 1.4, 14); if (on) glow(c, wx + 4, wy + 7, 24, 'rgba(255,180,80,.38)'); } if (a % 2) g.line([[x + 3, y - h + 30 + a * 30], [x + w - 3, y - h + 30 + a * 30]], 1.6); }
};
const palm = (g, x, y, s) => { g.line([[x, y], [x + 4 * s, y - 34 * s], [x - 2 * s, y - 70 * s]], 5 * s); for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.45; g.line([[x - 2 * s, y - 70 * s], [x - 2 * s + Math.cos(a) * 20 * s, y - 80 * s + Math.sin(a) * 12 * s], [x - 2 * s + Math.cos(a) * 38 * s, y - 64 * s + Math.sin(a) * 10 * s]], 3.6 * s, { colour: '#1f3a34' }); } };
const MOON = [1130, 150];
const bay = (day) => {
  const [el, c] = canvas(W, H, 2.4), r = rng(150 + day), g = new Pen(c, 151 + day), late = day === 2, sky = c.createLinearGradient(0, 0, 0, 440), SEA = 400;
  (late ? [[0, '#0d0c26'], [0.5, '#2b2350'], [0.85, '#7a4a78'], [1, '#c77a80']] : [[0, '#3f5478'], [0.45, '#8d90a4'], [0.75, '#e8b98a'], [1, '#ffe2a8']]).forEach((x) => sky.addColorStop(...x)); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  if (late) { for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,246,220,${0.2 + r() * 0.6})`; c.beginPath(); c.arc(r() * W, r() * 250, 0.6 + r() * 1.3, 0, 7); c.fill(); } glow(c, ...MOON, 330, 'rgba(240,225,200,.55)'); g.dot(...MOON, 58, 58, '#f3ead0'); for (const [x, y, k] of [[-16, -12, 11], [14, 10, 15], [20, -22, 7]]) g.dot(MOON[0] + x, MOON[1] + y, k, k, 'rgba(190,176,160,.6)'); }
  else { glow(c, 1080, 360, 620, 'rgba(255,226,150,.85)'); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 7; i++) { const x = 860 + i * 74, k = c.createLinearGradient(0, 60, 0, 430); k.addColorStop(0, 'rgba(255,230,170,0)'); k.addColorStop(1, 'rgba(255,226,160,.24)'); c.fillStyle = k; c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 24, 60); c.lineTo(x - 60 + i * 34, 440); c.lineTo(x - 130 + i * 34, 440); c.fill(); } c.restore(); }
  for (let i = 0; i < 46; i++) { const y = r() ** 1.4 * 300, far = y / 300; wash(c, r, blob(r() * W, y, 90 + r() * 170, 12 + 34 * (1 - far) * (0.5 + r())), late ? ['#151334', '#3a2c5c', '#5a3a68'][i % 3] : ['#3d4c6e', '#a98f92', '#f0cfa0'][i % 3], { alpha: 0.42, layers: 9 }); }
  // far headland and its houses, then the sea or what it left behind
  wash(c, r, [[-20, SEA + 10], [-20, 330], [180, 312], [420, 344], [640, 356], [840, SEA - 12], [900, SEA + 10]], late ? '#2a2550' : '#7d86a0', { alpha: 0.85, rough: 0.05 }); for (let x = 10; x < 800; x += 17) { const h = 14 + r() * 40, y = 352 + (x / 800) * 42; c.fillStyle = late ? '#241f48' : '#74809c'; c.fillRect(x, y - h, 14, h + 8); if (late && x < 380 && r() < 0.6) { c.fillStyle = '#ffd08a'; c.fillRect(x + 4, y - h + 5, 3, 4); } }
  const floor = c.createLinearGradient(0, SEA, 0, H); (late ? [[0, '#4a4474'], [0.3, '#20365c'], [1, '#0a1730']] : [[0, '#e6c592'], [0.25, '#b9a07c'], [1, '#6f6a58']]).forEach((x) => floor.addColorStop(...x)); c.fillStyle = floor; c.fillRect(0, SEA, W, H - SEA);
  if (late) { for (let i = 0; i < 260; i++) { const u = r() ** 1.5, y = SEA + 6 + u * 470, l = 8 + u * 60, near = Math.abs(r() + r() - 1), x = r() < 0.5 ? MOON[0] + (r() - 0.5) * (60 + u * 330) : r() * W; g.line([[x, y], [x + l / 2, y + 2], [x + l, y]], 0.8 + u * 2.2, { colour: Math.abs(x - MOON[0]) < 60 + u * 170 ? `rgba(246,226,190,${0.3 + near * 0.5})` : 'rgba(120,150,205,.34)' }); } }
  else {
    for (let i = 0; i < 54; i++) { const u = r(), y = SEA + 30 + u * 440; wash(c, r, blob(480 + r() * 1140, y, 30 + u * 130, 4 + u * 15), i % 3 ? '#8a7a60' : '#d8bd90', { alpha: 0.4, layers: 8 }); }
    for (let i = 0; i < 18; i++) { const u = r(), x = 500 + r() * 1080, y = SEA + 40 + u * 400, w = 20 + u * 80, p = blob(x, y, w, w * 0.17, 11).map(([a, b]) => [a + (r() - 0.5) * w * 0.5, b + (r() - 0.5) * w * 0.07]); g.shape(p, '#8fa0ae', { w: 1.8, shade: null, inside: () => { for (let k = 0; k < 4; k++) wash(c, r, blob(x + (r() - 0.5) * w, y + (r() - 0.5) * w * 0.2, w * 0.4, w * 0.05), '#f6dca8', { alpha: 0.5, layers: 6 }); } }); }
    c.fillStyle = '#6f95a6'; c.beginPath(); c.moveTo(960, SEA + 4); c.lineTo(1100, SEA - 16); c.lineTo(W, SEA - 22); c.lineTo(W, SEA + 24); c.lineTo(1080, SEA + 16); c.fill();
  }
  // lighthouse on its rock
  g.shape([[1172, 456], [1190, 430], [1250, 422], [1300, 440], [1322, 460]], late ? '#1c1a34' : '#5f5650', { w: 3, hatch: 7 }); g.shape([[1222, 430], [1230, 326], [1256, 326], [1264, 430]], late ? '#8d86a4' : '#eee3cc', { sharp: true, w: 3, hatch: 6 }); for (const y of [350, 390]) g.shape([[1228, y], [1258, y], [1260, y + 16], [1226, y + 16]], '#8e2430', { sharp: true, w: 2, shade: null }); g.shape(quad(1230, 304, 26, 22), '#ffe9b0', { sharp: true, w: 2.6, shade: null }); g.shape([[1226, 304], [1243, 286], [1260, 304]], '#8e2430', { w: 2.6, hatch: 0 });
  // the town, back row then front row, with the light only on the left of it on the second night
  const dark = (x) => () => (late ? (x < 430 ? 0.62 : 0) : 0.16), far = late ? ['#2d2950', '#352c56', '#292a50'] : ['#8b8ea0', '#a3929a', '#7f8c9c'], near = late ? ['#3a2f58', '#46345a', '#2f3056'] : ['#a27c6c', '#8f8478', '#b59a7a', '#7d7a80'];
  for (let x = -14, i = 0; x < 700; i++) { const w = 54 + r() * 40; house(c, g, r, x, 540 - x * 0.05, w, 80 + r() * 110 - x * 0.05, far[i % 3], { lit: dark(x), top: Math.floor(r() * 4), w: 2.4 }); x += w + 5; }
  for (let x = -30, i = 0; x < 560; i++) { const w = 78 + r() * 40; if (x < 210 || x > 440) house(c, g, r, x, 700 - x * 0.1, w, 120 + r() * 100 - x * 0.12, near[i % near.length], { lit: dark(x), top: Math.floor(r() * 4), w: 3.2 }); x += w + 8; }
  for (const [x, y, s] of [[196, 700, 1], [462, 672, 0.9], [30, 742, 1.2]]) palm(g, x, y, s);
  if (!late) {
    // the cinema, and the family on it
    g.shape(quad(236, 508, 214, 190), '#b98a68', { sharp: true, w: 4, hatch: 8 }); g.shape(quad(300, 470, 86, 40), '#c99a74', { sharp: true, w: 3, hatch: 7 }); g.shape(quad(258, 548, 170, 44), '#8e2430', { sharp: true, w: 3, shade: null }); c.fillStyle = '#ffe2a0'; c.font = '34px Almendra'; c.textAlign = 'center'; c.fillText('CINEMA', 343, 581); for (let i = 0; i < 9; i++) g.dot(262 + i * 20, 600, 3, 3, '#ffd583'); g.shape(quad(262, 612, 46, 66), '#e0a04a', { sharp: true, w: 2.6, shade: null }); c.fillStyle = INK; c.font = '10px Almendra'; c.fillText('STORM', 285, 628); c.fillText('QUEEN', 285, 640); g.dot(285, 660, 9, 11, '#c98d6a');
    g.line([[240, 452], [240, 508]], 3); g.line([[446, 448], [446, 508]], 3); g.line([[240, 456], [340, 468], [446, 452]], 1.6); for (const [x, col] of [[256, '#e6dcc0'], [282, '#b7433a'], [396, '#5e8a76'], [420, '#d8a63a']]) g.shape([[x, 459], [x + 18, 461], [x + 17, 486], [x + 9, 482], [x + 2, 487]], col, { w: 2, shade: [3, 0], hatch: 5 });
    for (const [x, s, col] of [[316, 1, '#5a3a4c'], [338, 1.08, '#40566e'], [360, 0.66, '#c9973a'], [374, 0.55, '#8e2430']]) { g.shape([[x - 7 * s, 470], [x - 6 * s, 446], [x + 6 * s, 446], [x + 7 * s, 470]], col, { w: 2, shade: [3, 0], hatch: 4 }); g.dot(x, 439, 6 * s, 7 * s, '#7a4a34'); }
    // what the tide uncovered
    g.shape([[520, 742], [526, 676], [700, 660], [716, 726]], '#7a6a5c', { sharp: true, w: 3.6, hatch: 7 }); for (let i = 0; i < 4; i++) g.line([[524, 690 + i * 14], [712, 674 + i * 14]], 1.6); for (let i = 0; i < 9; i++) g.line([[540 + i * 20, 676 + (i % 2) * 14], [541 + i * 20, 690 + (i % 2) * 14]], 1.5); g.line([[600, 640], [606, 772]], 4.6, { colour: '#4a3020' }); g.line([[630, 638], [638, 770]], 4.6, { colour: '#4a3020' }); for (let i = 0; i < 8; i++) g.line([[601 + i, 652 + i * 15], [631 + i, (i === 5 ? 662 : 650) + i * 15]], 3.4, { colour: '#4a3020' });
    for (let i = 0; i < 40; i++) { const u = i / 40, x = 1210 - u * 660, y = 460 + u * 330 + Math.sin(u * 7) * 16, s = 0.3 + u; g.dot(x + (i % 2) * 13 * s, y, 5.4 * s, 2.6 * s, 'rgba(50,38,34,.8)'); }
    for (const [x, y, s] of [[760, 640, 0.9], [846, 700, 1.1], [930, 660, 1], [716, 790, 1.2], [1010, 760, 1.2], [880, 590, 0.7], [972, 590, 0.7]]) g.shape([[0, 0], [5, -17], [16, -16], [16, -5], [27, -4], [28, 2]].map(([a, b]) => [x + a * s, y + b * s]), '#3a2a24', { w: 2.4 });
    // the boat, and the man still rowing it
    g.shape([[1010, 640], [1040, 604], [1200, 588], [1242, 604], [1190, 650], [1060, 662]], '#8a4a38', { w: 4, hatch: 7 }); g.line([[1016, 636], [1120, 622], [1236, 606]], 3); g.line([[1120, 600], [1176, 470]], 5, { colour: '#4a3020' }); g.shape([[1172, 484], [1230, 560], [1140, 578]], '#d8cdb0', { sharp: true, w: 3, hatch: 7 }); g.shape([[1086, 612], [1090, 584], [1108, 580], [1114, 608]], '#40566e', { w: 2.6, hatch: 4 }); g.dot(1099, 572, 8, 9, '#6a4030');
    for (const [x, y] of [[1400, 560], [1480, 620], [1330, 700]]) { g.shape([[x, y], [x + 14, y - 14], [x + 80, y - 18], [x + 96, y - 8], [x + 70, y + 6], [x + 20, y + 8]], '#5e4a44', { w: 3, hatch: 6 }); g.line([[x + 50, y - 16], [x + 64, y - 66]], 3); }
  } else {
    g.shape([[210, 676], [186, 566], [196, 562], [560, 548], [612, 516], [580, 676]], '#232840', { sharp: true, w: 5, hatch: 8 }); g.line([[196, 590], [596, 570]], 3, { colour: '#c9c4b0' }); g.shape(quad(262, 506, 240, 50), '#c9c4b0', { sharp: true, w: 3.6 }); g.shape(quad(300, 462, 160, 44), '#d8d2bc', { sharp: true, w: 3.6 }); for (const x of [336, 392]) g.shape([[x, 462], [x + 6, 402], [x + 36, 402], [x + 42, 462]], '#8e2430', { sharp: true, w: 3.6, hatch: 6 }); g.line([[226, 560], [240, 420], [336, 402]], 1.8); g.line([[600, 520], [560, 410], [434, 404]], 1.8);
    for (let i = 0; i < 10; i++) { c.fillStyle = '#ffd583'; c.fillRect(272 + i * 23, 520, 13, 18); glow(c, 278 + i * 23, 529, 30, 'rgba(255,190,90,.6)'); if (i % 3 === 1) { c.fillStyle = '#3a2430'; c.fillRect(276 + i * 23, 526, 5, 12); } } for (let i = 0; i < 14; i++) { g.dot(236 + i * 24, 600 - i * 1.3, 4.6); g.dot(236 + i * 24, 600 - i * 1.3, 3.2, 3.2, '#ffd583'); }
    for (let i = 0; i < 26; i++) g.line([[250 + r() * 300, 686 + i * 3], [280 + r() * 300, 687 + i * 3]], 2, { colour: 'rgba(255,205,120,.4)' });
    for (let x = 640; x < 1180; x += 108) { g.line([[x, 566], [x + 2, 420]], 4.6); g.line([[x - 16, 434], [x + 18, 432]], 4); g.line([[x, 434], [x + 54, 456], [x + 108, 434]], 1.8); }
    g.shape([[786, 434], [780, 370], [790, 336], [808, 336], [818, 370], [812, 434], [836, 492], [824, 496], [800, 446], [780, 498], [768, 492]], '#07060f', { w: 4, shade: null }); g.line([[786, 370], [748, 408], [734, 438]], 6); g.line([[814, 370], [848, 404], [864, 436]], 6); for (const m of [-1, 1]) g.dot(799 + m * 5, 352, 2.2, 2.2, '#c9fff0');
    g.line([[1330, 0], [1331, 344]], 4); g.shape(quad(1286, 344, 90, 128), '#b98a3c', { sharp: true, w: 5, shade: null }); c.fillStyle = '#ffd98a'; c.fillRect(1297, 356, 68, 104); g.shape([[1318, 460], [1320, 420], [1342, 420], [1346, 460]], '#6d5a37', { w: 2.4, hatch: 4 }); g.dot(1331, 410, 9, 10, '#94643f'); g.shape([[1318, 408], [1322, 396], [1342, 396], [1344, 408]], '#6e2b2f', { w: 2, shade: null }); for (let i = 0; i < 5; i++) g.line([[1301 + i * 15, 354], [1301 + i * 15, 462]], 2.6); glow(c, 1331, 408, 190, 'rgba(255,200,100,.7)');
  }
  // rain haze near the ground, then the edge of our own terrace
  for (let i = 0; i < 9; i++) wash(c, r, blob(r() * W, 440 + r() * 190, 260, 26), late ? '#6a5a8c' : '#f0d8b0', { alpha: 0.16, layers: 7 });
  g.shape([[-20, 930], [-20, 846], [500, 838], [1100, 842], [1620, 836], [1620, 930]], late ? '#1a1630' : '#3f3438', { sharp: true, w: 6, hatch: 9 }); for (const [x, s] of [[90, 1], [1500, 1.2], [1390, 0.8]]) { g.shape([[x - 34 * s, 846], [x - 28 * s, 796], [x + 28 * s, 796], [x + 34 * s, 846]], late ? '#4a2430' : '#8a4a30', { w: 4, hatch: 6 }); for (let i = 0; i < 9; i++) { const a = -2.8 + i * 0.31; g.shape([[x - 5, 798], [x + Math.cos(a) * 40 * s, 760 + Math.sin(a) * 34 * s], [x + Math.cos(a) * 78 * s, 762 + Math.sin(a) * 76 * s], [x + 5, 798]], late ? '#14302e' : '#2f5a40', { w: 2.8, hatch: 0, shade: [5, 0] }); } }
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

// Two wet hands on the inside of the dark.
export const prints = () => {
  const [el, c] = canvas(W, H, 1), r = rng(191); c.strokeStyle = c.fillStyle = 'rgba(150,215,210,1)'; c.lineCap = 'round'; c.globalAlpha = 0.6;
  for (const [x, y, a, m] of [[520, 470, -0.16, 1], [1010, 430, 0.2, -1]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(m, 1); c.beginPath(); c.moveTo(-78, 10); c.quadraticCurveTo(-92, 90, -44, 150); c.quadraticCurveTo(0, 178, 46, 148); c.quadraticCurveTo(96, 80, 80, 6); c.quadraticCurveTo(0, -34, -78, 10); c.fill();
    for (let i = 0; i < 6; i++) { const k = (i - 2.5) / 2.5, bx = k * 70, by = -14 + k * k * 22, l = 150 - k * k * 44, tx = bx + k * 52, ty = by - l; c.lineWidth = 27; for (const [p, q] of [[0.14, 0.42], [0.55, 0.76], [0.9, 1]]) { c.beginPath(); c.moveTo(bx + (tx - bx) * p, by + (ty - by) * p); c.lineTo(bx + (tx - bx) * q, by + (ty - by) * q); c.stroke(); } }
    c.lineWidth = 30; c.beginPath(); c.moveTo(-88, 84); c.lineTo(-128, 40); c.stroke(); c.beginPath(); c.moveTo(-142, 22); c.lineTo(-150, 6); c.stroke(); c.lineWidth = 5; for (let i = 0; i < 7; i++) { const q = -60 + i * 20; c.beginPath(); c.moveTo(q, 130); c.lineTo(q + 2, 190 + r() * 150); c.stroke(); } c.restore(); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { c.globalAlpha = r() * 0.5; c.beginPath(); c.arc(350 + r() * 850, 220 + r() * 560, r() * 5, 0, 7); c.fill(); } return el;
};
export const sandbags = () => {
  const [el, c] = canvas(300, 170, 2), g = new Pen(c, 181);
  for (const [x, y] of [[8, 118], [102, 120], [196, 117], [54, 74], [148, 76], [100, 32]]) { g.shape([[x, y + 24], [x + 8, y + 4], [x + 48, y], [x + 86, y + 5], [x + 94, y + 26], [x + 84, y + 43], [x + 10, y + 44]], '#b09a6c', { w: 4.5, hatch: 7, shade: [8, -7] }); g.line([[x + 80, y + 8], [x + 74, y + 24], [x + 80, y + 40]], 2.6); }
  return el;
};

const MAKE = { reception, lounge, kitchen, terrace, floor1: () => landing(1), floor2: () => landing(2), floor3: () => landing(3), floor4: () => landing(4), desk, bay1: () => bay(1), bay2: () => bay(2), set };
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
