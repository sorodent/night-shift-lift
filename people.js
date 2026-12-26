import { Pen, INK } from './paint.js';

// Everyone stands with their feet at 0,0 and y going up as it gets more negative.
const PALE = '#eadfc4';

export const eye = (g, x, y, rx, ry, { look = [0, 0], pupil = 3.6, s, lid = 0, skin }) => {
  if (s.truth) { g.dot(x, y, rx * 1.35, ry * 1.5); g.dot(x, y, rx * 0.95, ry * 1.1, '#e9fff4'); return; }
  g.dot(x, y + 2, rx + 5, ry + 6, 'rgba(40,16,44,.34)');
  g.dot(x, y, rx + 2, ry + 2); g.dot(x, y, rx, ry, PALE);
  if (s.eyes) { g.dot(x, y, s.eyes === 'bad' ? Math.min(rx, ry) - 1.6 : 2); return; }
  g.dot(x + look[0], y + look[1], pupil);
  if (lid) { g.dot(x, y - ry * 1.05, rx + 1.5, ry * lid, skin); g.line([[x - rx - 2, y - ry * (1.1 - lid)], [x, y - ry * (1.25 - lid)], [x + rx + 2, y - ry * (1 - lid)]], 3); }
};
const grin = (g, x, y, w, h, teeth) => {
  g.shape([[x - w, y - h * 0.5], [x, y + h * 0.1], [x + w, y - h * 0.5], [x + w * 0.6, y + h * 0.7], [x, y + h], [x - w * 0.6, y + h * 0.7]], PALE, { w: 3, shade: null });
  for (let i = 1; i < teeth; i++) { const u = i / teeth * 2 - 1; g.line([[x + u * w, y - h * 0.4 * Math.abs(u)], [x + u * w * 0.93, y + h * (0.95 - 0.7 * u * u)]], 1.8, { wobble: 0.3 }); }
};
// Shut until you ask to see the teeth.
const mouth = (g, x, y, s, wide, shut) => {
  if (s.truth) return grin(g, x, y, wide, 16, 14);
  if (!s.teeth) return shut();
  g.dot(x, y, 17, 9.5); const row = (dy, n) => { for (let i = 0; i < n; i++) g.dot(x - 11 + i * 22 / (n - 1), y + dy, 2.1, 2.8, PALE); };
  if (s.teeth === 'bad') { row(-5, 7); row(0.5, 8); row(6, 6); } else row(-5, 5);
};
// A fist until you ask to see the hands.
export const hand = (g, x, y, skin, s, n = 5) => {
  const bad = s.hands === 'bad', count = s.hands ? (bad ? 7 : n) : 0, len = bad ? 38 : 22;
  for (let i = 0; i < count; i++) { const a = Math.PI / 2 + (i - (count - 1) / 2) * (bad ? 0.36 : 0.42); g.limb([[x, y], [x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6], [x + Math.cos(a) * len, y + Math.sin(a) * len]], 4.6, skin); }
  g.dot(x, y, 10); g.dot(x, y, 7.5, 7.5, skin);
};
export const turned = (g, x, y, a, draw) => { g.c.save(); g.c.translate(x, y); g.c.rotate(a); draw(); g.c.restore(); };

const boy = (g, t, s) => {
  const skin = '#a8764f', coat = '#c9973a', b = Math.sin(t * 1.7);
  for (const m of [-1, 1]) { g.limb([[m * 17, -70], [m * 19, -30], [m * 18, 0]], 9, skin); g.shape([[m * 18 - 14, 6], [m * 18 - 13, -36], [m * 18 + 13, -36], [m * 18 + 15, 6]], '#3d4a4c', { hatch: 6 }); }
  g.shape([[-28, -196], [0, -204 + b], [28, -196], [52, -120], [68, -52], [34, -44], [0, -50], [-34, -43], [-68, -54], [-50, -124]], coat, { hatch: 7 });
  g.line([[0, -190], [3, -120], [0, -52]], 3);
  for (const y of [-160, -124, -88]) g.dot(10, y, 4.5);
  g.limb([[-34, -172], [-56, -136], [-54, -104 + b]], 17, coat); hand(g, -54, -92 + b, skin, s);
  // paper boat
  g.limb([[34, -172], [58, -146], [46, -124 - b]], 17, coat);
  g.shape([[24, -140 - b], [50, -132 - b], [78, -142 - b], [68, -116 - b], [36, -114 - b]], '#d8cdb0', { sharp: true, w: 3, shade: [6, -5], hatch: 5 });
  g.shape([[40, -134 - b], [52, -160 - b], [64, -134 - b]], '#d8cdb0', { sharp: true, w: 3, shade: [5, 0], hatch: 5 });
  hand(g, 46, -112 - b, skin, s);
  g.shape([[-40, -200], [0, -186], [40, -200], [42, -178], [4, -164], [-42, -178]], '#b7332f', { w: 3.6, hatch: 6 }); g.shape([[14, -178], [34, -182], [40, -112 + b], [18, -108 + b]], '#b7332f', { w: 3.6, hatch: 6, inside: () => { for (const [y, k] of [[-164, '#ecd9a8'], [-148, '#4f7c8c'], [-132, '#ecd9a8']]) g.line([[8, y], [44, y - 3]], 7, { colour: k, wobble: 0 }); } });
  turned(g, 0, -196, 0.07 + b * 0.012, () => {
    g.shape([[-74, -18], [-84, -76], [-56, -132], [-8, -158], [22, -148], [62, -124], [84, -72], [72, -16], [30, 8], [-30, 8]], coat, { hatch: 7 });
    g.shape([[-52, -22], [-58, -66], [-34, -104], [4, -112], [40, -102], [60, -62], [50, -20], [20, -2], [-20, -2]], skin, { shade: [8, 14], w: 3.5 });
    g.shape([[-48, -78], [-30, -106], [4, -114], [40, -102], [54, -74], [34, -88], [22, -76], [8, -90], [-6, -76], [-20, -90], [-32, -74]], INK, { shade: null, w: 2 });
    eye(g, -23, -52, 14, 16, { look: [4, 2], s }); eye(g, 25, -52, 15, 17, { look: [4, 2], s });
    g.line([[0, -42], [5, -34], [-2, -31]], 3);
    mouth(g, 1, -18, s, 44, () => g.line([[-10, -16], [1, -19], [12, -15]], 3.5));
  });
};

const clerk = (g, t, s) => {
  const skin = '#d3a47c', b = Math.sin(t * 1.3);
  for (const m of [-1, 1]) { g.shape([[m * 14 - 13, -186], [m * 14 + 13, -186], [m * 18 + 12, -80], [m * 17 + 14, -4], [m * 17 - 12, -4], [m * 17 - 13, -90]], '#4b4550', { hatch: 7, shade: [8, 0] }); g.shape([[m * 17 - 15, 6], [m * 17 - 12, -9], [m * 17 + 10, -9], [m * 17 + 24, 6]], '#2a2228', { hatch: 0 }); }
  g.limb([[-36, -304], [-56, -242], [-50, -180 + b]], 17, '#cfc6ac'); hand(g, -50, -168 + b, skin, s);
  // briefcase, held shut with string
  g.shape([[-98, -156 + b], [-8, -152 + b], [-10, -92 + b], [-96, -94 + b]], '#6d452d', { sharp: true, hatch: 6 });
  g.line([[-55, -155 + b], [-51, -124 + b], [-54, -93 + b]], 2.5, { colour: '#cfc6ac' }); g.line([[-97, -126 + b], [-9, -121 + b]], 2.5, { colour: '#cfc6ac' });
  g.shape([[-34, -322], [0, -330 + b], [34, -322], [40, -250], [34, -176], [0, -172], [-34, -176], [-40, -250]], '#cfc6ac', { hatch: 8 });
  g.shape([[-8, -322], [8, -322], [6, -300], [13, -216], [0, -200], [-12, -216], [-5, -300]], '#7c2e35', { w: 3, shade: [5, 0], hatch: 5 });
  g.shape([[10, -280], [30, -280], [29, -252], [11, -252]], '#c1b797', { w: 2.5, shade: null }); g.line([[16, -286], [17, -268]], 3, { colour: '#294a78' }); g.line([[23, -287], [23, -268]], 3);
  g.limb([[36, -306], [60, -262], [34, -226 + b * 2]], 17, '#cfc6ac'); hand(g, 27, -222 + b * 2, skin, s);
  turned(g, 0, -322, -0.06 + b * 0.01, () => {
    g.shape([[-14, 6], [-13, -22], [13, -22], [14, 6]], skin, { w: 3.5 });
    g.shape([[-70, -74], [-60, -96], [-50, -72], [-54, -54]], skin, { w: 3.5, hatch: 0 }); g.shape([[70, -74], [60, -96], [50, -72], [54, -54]], skin, { w: 3.5, hatch: 0 });
    g.shape([[-44, -26], [-56, -84], [-46, -136], [0, -158], [46, -136], [56, -84], [44, -26], [16, -6], [-16, -6]], skin, { shade: [12, -4] });
    g.shape([[-54, -96], [-58, -138], [-22, -166], [30, -164], [58, -136], [54, -98], [44, -124], [6, -136], [-36, -126]], INK, { shade: null, w: 2 });
    g.line([[-30, -152], [2, -156], [38, -140]], 2, { colour: '#5d6c7a' }); g.line([[-34, -142], [0, -146], [40, -130]], 2, { colour: '#5d6c7a' });
    const e = { look: [5, 3], pupil: 3.4, s, lid: 0.7, skin }; eye(g, -23, -84, 14, 13, e); eye(g, 25, -84, 14, 13, e);
    if (!s.truth) { for (const x of [-23, 25]) g.line([[x - 21, -84], [x - 14, -102], [x + 13, -102], [x + 20, -84], [x + 13, -67], [x - 14, -67]], 4, { closed: true }); g.line([[-2, -86], [4, -86]], 4); }
    g.shape([[-5, -76], [-11, -52], [2, -46], [13, -53], [7, -76]], skin, { w: 3, shade: [6, 0], hatch: 4 });
    if (!s.truth) g.shape([[-15, -34], [-8, -41], [0, -39], [8, -41], [16, -34], [7, -34], [0, -32], [-7, -34]], INK, { shade: null, w: 2 });
    mouth(g, 0, -23, s, 40, () => g.line([[-12, -23], [0, -25], [12, -21]], 3));
  });
};

const fisher = (g, t, s) => {
  const skin = '#5c3829', print = '#d08a2e', edge = '#234f6b', b = Math.sin(t * 1.5);
  for (const m of [-1, 1]) { g.limb([[m * 22, -50], [m * 24, -20], [m * 24, 0]], 12, skin); g.dot(m * 25 + 5, 2, 17, 7); g.dot(m * 25 + 5, 1, 14, 5, skin); }
  g.shape([[-44, -196], [0, -204], [44, -196], [64, -130], [70, -44], [36, -30], [0, -44], [-34, -28], [-72, -46], [-66, -130]], print, { hatch: 8,
    inside: () => { for (let i = 0; i < 20; i++) { const x = -60 + (i % 4) * 40 + (Math.floor(i / 4) % 2) * 20, y = -184 + Math.floor(i / 4) * 32; g.dot(x, y, 12, 12, edge); g.dot(x, y, 7, 7, '#e9dcb4'); g.dot(x, y, 3, 3, '#8e2430'); } g.line([[-80, -46], [-34, -34], [0, -50], [36, -36], [80, -50]], 11, { colour: edge, wobble: 0 }); } });
  for (const k of [-34, -8, 18, 40]) g.line([[k, -118], [k * 1.2, -80], [k * 1.35, -48]], 2.4);
  // fish hanging from the left hand
  g.limb([[-46, -182], [-78, -150], [-80, -112 + b]], 17, skin);
  g.shape([[-80, -96 + b], [-98, -66 + b], [-84, -26 + b], [-70, -10 + b], [-94, -4 + b], [-62, -4 + b], [-72, -26 + b], [-62, -66 + b]], '#93a5a4', { w: 3.5, hatch: 5, shade: [7, 0] }); g.dot(-84, -78 + b, 5.5, 5.5, PALE); g.dot(-84, -78 + b, 2.4);
  hand(g, -80, -106 + b, skin, s);
  for (const y of [-134, -128]) g.line([[-90, y + b], [-79, y + 4 + b], [-68, y + b]], 4, { colour: '#d9a441' });
  g.limb([[46, -184], [94, -226], [78, -330 + b]], 17, skin); g.limb([[46, -186], [62, -200]], 22, edge);
  turned(g, 0, -200, b * 0.012, () => {
    g.shape([[-46, -24], [-68, -60], [-56, -108], [0, -128], [56, -108], [68, -60], [46, -22], [0, 4]], skin, { shade: [13, -4] });
    g.shape([[-66, -70], [-66, -112], [0, -142], [66, -112], [66, -70], [44, -98], [0, -106], [-44, -98]], edge, { hatch: 7, inside: () => { for (let i = -3; i <= 3; i++) g.line([[i * 22 - 14, -90], [i * 22 + 10, -140]], 6, { colour: print, wobble: 0 }); } }); g.shape([[58, -106], [88, -132], [92, -108], [74, -92]], edge, { w: 3.6, hatch: 5 });
    eye(g, -25, -64, 14, 12, { look: [4, -1], s, lid: 0.55, skin }); eye(g, 25, -64, 14, 12, { look: [4, -1], s, lid: 0.55, skin });
    g.line([[-42, -86], [-26, -92], [-10, -82]], 5); g.line([[42, -86], [26, -92], [10, -82]], 5);
    g.line([[-4, -58], [-13, -40], [0, -34], [13, -40]], 3.4); for (const m of [-1, 1]) g.dot(m * 66, -46, 6, 6, '#e2b34c');
    mouth(g, 0, -15, s, 46, () => g.shape([[-17, -19], [0, -24], [18, -20], [8, -12], [-8, -12]], '#5a2430', { w: 3, shade: null }));
    if (!s.truth) { g.line([[-30, -36], [-34, -22]], 2.4); g.line([[31, -36], [35, -22]], 2.4); }
    // basket on her head
    const fish = ['#93a5a4', '#a9a78c', '#7f979c'];
    [-46, -14, 20, 50].forEach((x, i) => { g.shape([[x - 24, -186], [x, -204 - i % 2 * 9], [x + 24, -192], [x + 44, -214], [x + 40, -178], [x + 6, -172]], fish[i % 3], { w: 3.4, hatch: 5, shade: [5, -6] }); g.dot(x - 12, -190, 3.4, 3.4, PALE); g.dot(x - 12, -190, 1.6); });
    g.shape([[-88, -184], [0, -174], [88, -184], [66, -132], [0, -122], [-66, -132]], '#96703f', { hatch: 7 });
    for (let i = -3; i <= 3; i++) g.line([[i * 24, -178], [i * 19, -128]], 2.6); g.line([[-80, -164], [0, -154], [80, -164]], 3); g.line([[-72, -148], [0, -138], [72, -148]], 3);
  });
  hand(g, 78, -334 + b, skin, s);
};

const bride = (g, t, s) => {
  const skin = '#b98a6c', red = '#8e2430', gold = '#d6a544', b = Math.sin(t * 1.1);
  g.shape([[-30, -200], [0, -206], [30, -200], [58, -130], [104, -20], [70, -2], [30, -14], [0, 2], [-36, -12], [-74, 0], [-106, -20], [-58, -130]], red, { hatch: 8,
    inside: () => { g.line([[-116, -24], [-50, -18], [0, -10], [50, -18], [116, -24]], 15, { colour: gold, wobble: 0 }); for (let i = 0; i < 16; i++) g.dot(-72 + (i % 6) * 29, -52 - Math.floor(i / 6) * 34 - (i % 2) * 10, 3.6, 3.6, gold); } });
  for (const k of [-44, -16, 14, 42]) g.line([[k * 0.6, -160], [k, -90], [k * 1.7, -26]], 2.6);
  g.shape([[-32, -282], [0, -290 + b], [32, -282], [34, -230], [26, -196], [-26, -196], [-34, -230]], '#a62f37', { hatch: 7 });
  for (const m of [-1, 1]) g.limb([[m * 32, -268], [m * 52, -226], [m * 10, -202 + b]], 13, skin);
  for (const m of [-1, 1]) for (let i = 0; i < 4; i++) g.line([[m * (22 + i * 6), -214 - i * 4], [m * (25 + i * 6), -201 - i * 4]], 4, { colour: i % 2 ? gold : '#c23a3f', wobble: 0 });
  hand(g, 0, -203 + b, skin, s); 
  turned(g, 0, -284, 0.11 + b * 0.014, () => {
    g.shape([[-72, 86], [-86, 10], [-74, -72], [-40, -122], [4, -136], [48, -120], [78, -70], [88, 12], [74, 92], [50, 60], [44, -10], [-42, -10], [-48, 58]], red, { hatch: 8,
      inside: () => { g.line([[-68, 100], [-80, 10], [-68, -72], [-36, -114], [4, -128], [44, -112], [70, -70], [82, 12], [68, 100]], 11, { colour: gold, wobble: 0 }); } });
    g.shape([[-36, -20], [-50, -60], [-40, -100], [2, -116], [44, -100], [52, -60], [38, -20], [2, 2]], skin, { shade: [11, 8], w: 3.6 });
    g.shape([[-50, -58], [-42, -104], [2, -120], [46, -104], [54, -58], [34, -90], [2, -102], [-30, -90]], INK, { shade: null, w: 2 });
    g.line([[2, -112], [2, -92]], 3, { colour: gold }); g.dot(2, -86, 6, 7, gold); g.dot(2, -86, 3, 3, red);
    const e = { look: [3, 3], s, lid: 0.6, skin }; eye(g, -20, -58, 13, 11, e); eye(g, 24, -58, 13, 11, e);
    if (!s.truth) for (const x of [-20, 24]) { g.line([[x - 4, -46], [x - 6, -34], [x - 4, -20]], 4); g.line([[x + 6, -46], [x + 7, -34]], 3); } // kohl, running
    g.line([[0, -52], [-5, -36], [5, -34]], 3); g.line([[-6, -37], [-22, -28], [-42, -48]], 2.4, { colour: gold }); g.dot(-6, -36, 4, 4, gold);
    mouth(g, 2, -18, s, 36, () => g.shape([[-9, -20], [2, -25], [13, -20], [2, -13]], '#7c1f2b', { w: 2.6, shade: null }));
  });
};

const doctor = (g, t, s) => {
  const skin = '#d0a27c', white = '#d9d8c8', b = Math.sin(t * 1.4);
  for (const m of [-1, 1]) { g.limb([[m * 18, -80], [m * 19, -30], [m * 18, 0]], 11, '#6a5f63'); g.shape([[m * 18 - 14, 6], [m * 18 - 12, -8], [m * 18 + 10, -9], [m * 18 + 19, 6]], '#3a2a2c', { hatch: 0, w: 3.5 }); }
  g.shape([[-28, -246], [0, -252 + b], [28, -246], [46, -170], [58, -56], [0, -48], [-58, -56], [-46, -170]], white, { hatch: 8 });
  g.shape([[-13, -248], [13, -248], [6, -196], [0, -184], [-6, -196]], '#4d7a86', { w: 3, shade: null }); g.line([[2, -184], [4, -120], [2, -52]], 3);
  g.shape([[14, -136], [42, -134], [44, -98], [16, -100]], white, { w: 3, shade: [4, -4], hatch: 0 });
  g.line([[-18, -244], [-24, -204], [-2, -174], [20, -204], [16, -244]], 5); g.dot(-2, -166, 9); g.dot(-2, -166, 5.5, 5.5, '#aebcc0');
  g.limb([[-34, -232], [-60, -184], [-62, -134 + b]], 18, white);
  g.line([[-84, -112 + b], [-62, -138 + b], [-40, -112 + b]], 5); g.shape([[-104, -112 + b], [-22, -110 + b], [-16, -54 + b], [-110, -56 + b]], '#33262c', { hatch: 6 }); g.dot(-63, -86 + b, 13, 13, PALE); g.line([[-63, -95 + b], [-63, -77 + b]], 5, { colour: '#b7332f' }); g.line([[-72, -86 + b], [-54, -86 + b]], 5, { colour: '#b7332f' });
  hand(g, -62, -128 + b, skin, s);
  g.limb([[34, -232], [62, -190], [40, -156 - b]], 18, white); hand(g, 36, -150 - b, skin, s);
  turned(g, 0, -246, 0.03 + b * 0.012, () => {
    g.shape([[-60, -10], [-74, -64], [-54, -126], [0, -146], [56, -126], [74, -62], [58, -8], [40, -40], [-42, -40]], '#a9a7a4', { hatch: 6 });
    g.shape([[-42, -22], [-52, -64], [-42, -104], [0, -116], [42, -104], [52, -62], [40, -20], [0, 0]], skin, { shade: [12, 0], w: 3.8 });
    g.shape([[-50, -70], [-46, -110], [-8, -126], [12, -106], [-18, -96], [-36, -80]], '#a9a7a4', { w: 3, shade: null }); g.shape([[8, -120], [44, -112], [52, -70], [34, -90]], '#a9a7a4', { w: 3, shade: null });
    const e = { look: [3, 2], s, lid: 0.45, skin }; eye(g, -22, -62, 12, 12, e); eye(g, 22, -62, 12, 12, e);
    g.line([[-37, -56], [-22, -46], [-7, -56]], 3); g.line([[7, -56], [22, -46], [37, -56]], 3); g.line([[-7, -56], [7, -56]], 3);
    g.line([[0, -60], [-6, -38], [6, -36]], 3); g.line([[-34, -36], [-29, -24]], 2.2); g.line([[34, -36], [29, -24]], 2.2);
    mouth(g, 1, -20, s, 38, () => g.line([[-14, -20], [0, -17], [13, -22]], 3.6));
  });
};

const constable = (g, t, s) => {
  const skin = '#9a6844', blue = '#3b5878', yellow = '#d8a63a', b = Math.sin(t * 1.5);
  g.line([[88, -292], [84, -140], [90, 4]], 11, { colour: '#6a4527' });
  for (const m of [-1, 1]) { g.limb([[m * 26, -90], [m * 25, -40], [m * 24, 0]], 15, skin); g.shape([[m * 24 - 13, -8], [m * 24 - 12, -36], [m * 24 + 12, -36], [m * 24 + 13, -8]], blue, { w: 3, hatch: 0 }); g.shape([[m * 24 - 15, 6], [m * 24 - 13, -10], [m * 24 + 12, -10], [m * 24 + 24, 6]], '#2a2026', { hatch: 0, w: 3.5 }); }
  g.shape([[-54, -130], [54, -130], [58, -72], [6, -70], [0, -92], [-6, -70], [-58, -72]], blue, { sharp: true, hatch: 7 });
  g.shape([[-34, -262], [0, -268 + b], [34, -262], [64, -196], [74, -152 + b], [54, -118], [0, -108], [-54, -118], [-74, -152 + b], [-64, -196]], blue, { hatch: 7 });
  g.line([[-68, -132], [0, -118], [68, -132]], 13, { colour: '#4a2c20' }); g.shape([[-10, -132], [10, -132], [10, -112], [-10, -112]], '#c9a24a', { sharp: true, w: 3, shade: null });
  for (const y of [-240, -206, -172]) g.dot(0, y, 4.4, 4.4, '#e0b04a'); g.shape([[-44, -226], [-18, -226], [-18, -210], [-44, -210]], '#d8c37a', { sharp: true, w: 2.6, shade: null });
  g.limb([[-44, -248], [-86, -196], [-66, -150 + b]], 21, blue); hand(g, -62, -146 + b, skin, s);
  g.limb([[44, -248], [90, -216], [86, -176]], 21, blue); hand(g, 86, -172, skin, s);
  turned(g, 0, -262, -0.02 + b * 0.014, () => {
    g.shape([[-52, -20], [-64, -56], [-50, -100], [0, -112], [50, -100], [64, -56], [52, -18], [0, 8]], skin, { shade: [13, -5] });
    for (const m of [-1, 1]) g.shape([[m * 58, -72], [m * 74, -76], [m * 74, -50], [m * 58, -46]], skin, { w: 3.5, hatch: 0 });
    const e = { look: [2, 1], s, lid: 0.3, skin }; eye(g, -23, -62, 13, 13, e); eye(g, 23, -62, 13, 13, e);
    g.line([[-42, -82], [-24, -90], [-8, -78]], 7); g.line([[42, -82], [24, -90], [8, -78]], 7);
    g.shape([[-9, -54], [-16, -36], [0, -28], [16, -36], [9, -54]], skin, { w: 3.2, shade: [5, 0], hatch: 0 });
    if (!s.truth) g.shape([[-54, -40], [-40, -24], [-20, -34], [0, -26], [20, -34], [40, -24], [54, -40], [34, -10], [0, -18], [-34, -10]], INK, { shade: null, w: 2 });
    mouth(g, 0, -6, s, 48, () => g.line([[-9, -7], [0, -9], [9, -6]], 3));
    g.shape([[-58, -98], [-78, -132], [-40, -150], [0, -154], [40, -150], [78, -132], [58, -98], [0, -108]], '#26364c', { hatch: 7 }); g.line([[-58, -102], [0, -113], [58, -102]], 13, { colour: '#e9e3d0' }); g.shape([[-52, -98], [0, -108], [52, -98], [34, -82], [0, -88], [-34, -82]], '#17131a', { shade: null, w: 3 }); g.shape([[-9, -138], [9, -138], [7, -122], [0, -116], [-7, -122]], yellow, { w: 2.6, shade: null });
  });
};

const musician = (g, t, s) => {
  const skin = '#dcb28f', coat = '#3c4456', b = Math.sin(t * 1.2);
  for (const m of [-1, 1]) { g.limb([[m * 15, -80], [m * 16, -30], [m * 16, 0]], 15, PALE); g.shape([[m * 16 - 13, 6], [m * 16 - 11, -9], [m * 16 + 10, -9], [m * 16 + 26, 1], [m * 16 + 16, 7]], '#7a3f2b', { hatch: 0, w: 3.5 }); }
  g.shape([[-28, -286], [0, -292 + b], [28, -286], [42, -200], [54, -62], [0, -54], [-54, -62], [-42, -200]], coat, { hatch: 8 });
  g.line([[0, -284], [2, -180], [0, -58]], 3); for (const y of [-266, -240, -214, -188]) g.dot(6, y, 3.6, 3.6, '#d6a544');
  g.limb([[-34, -270], [-68, -214], [-34, -170 + b]], 19, coat);
  turned(g, 24, -150, 0.26, () => { // violin
    g.shape([[-8, -142], [8, -142], [7, -58], [-7, -58]], '#2a1c1a', { sharp: true, hatch: 0 }); g.dot(0, -148, 10, 10); g.dot(0, -148, 6, 6, '#96572d'); for (const y of [-138, -126]) { g.line([[-20, y], [-8, y]], 5); g.line([[8, y], [20, y]], 5); }
    g.shape([[-20, -66], [0, -72], [20, -66], [27, -44], [17, -22], [18, -8], [34, 16], [26, 46], [0, 54], [-26, 46], [-34, 16], [-18, -8], [-17, -22], [-27, -44]], '#a4562a', { hatch: 7 });
    for (const m of [-1, 1]) g.line([[m * 13, -18], [m * 10, -4], [m * 14, 10]], 3.4); for (const x of [-4, 0, 4]) g.line([[x, -136], [x, 36]], 1.6, { wobble: 0.2, colour: '#e6dcc0' }); g.line([[-12, 4], [12, 4]], 5); g.shape([[-6, 26], [6, 26], [4, 50], [-4, 50]], '#2a1c1a', { shade: null, w: 2.6 });
  });
  hand(g, -28, -166 + b, skin, s); g.limb([[34, -270], [74, -234], [62, -200 - b]], 19, coat); hand(g, 58, -196 - b, skin, s);
  turned(g, 0, -286, 0.1 + b * 0.02, () => {
    g.shape([[-42, -24], [-54, -66], [-44, -106], [0, -120], [44, -106], [54, -66], [42, -22], [0, 0]], skin, { shade: [12, 0] });
    g.shape([[-52, -58], [-40, -40], [-14, -42], [0, -36], [14, -42], [40, -40], [52, -58], [46, -6], [18, 32], [0, 42], [-18, 32], [-46, -6]], '#dcd6c6', { hatch: 7, w: 3.8 });
    g.line([[-20, -10], [-10, 18]], 2.2); g.line([[14, -8], [8, 22]], 2.2);
    if (s.eyes || s.truth) { eye(g, -21, -68, 12, 12, { s, skin }); eye(g, 21, -68, 12, 12, { s, skin }); }
    else { for (const x of [-21, 21]) { g.dot(x, -68, 18, 17); g.line([[x - 10, -74], [x - 3, -78]], 3, { colour: '#7fa3a8' }); } g.line([[-6, -70], [6, -70]], 4); }
    g.line([[0, -66], [-7, -48], [6, -46]], 3.2);
    mouth(g, 0, -26, s, 38, () => g.line([[-11, -28], [0, -25], [11, -29]], 3.4));
    g.shape([[-58, -96], [-60, -122], [-24, -146], [30, -144], [58, -120], [56, -98], [0, -104]], '#6a5a4c', { hatch: 7 }); g.shape([[-64, -94], [-40, -106], [30, -106], [44, -98], [0, -92], [-40, -86]], '#4a3e36', { shade: null, w: 3.2 }); g.line([[-10, -142], [-16, -108]], 2.4); g.line([[24, -142], [26, -108]], 2.4);
  });
};

const actress = (g, t, s) => {
  const skin = '#7d5039', pink = '#b8517a', b = Math.sin(t * 1.3);
  g.shape([[-28, -204], [0, -210], [30, -204], [44, -140], [36, -70], [66, -10], [20, -2], [-20, -4], [-56, -10], [-40, -70], [-46, -140]], pink, { hatch: 8,
    inside: () => { for (let i = 0; i < 24; i++) g.dot(-56 + (i % 5) * 28 + (Math.floor(i / 5) % 2) * 14, -190 + Math.floor(i / 5) * 40, 6, 6, PALE); g.line([[-60, -16], [0, -10], [70, -16]], 12, { colour: '#51304f', wobble: 0 }); } });
  g.shape([[-30, -286], [0, -294 + b], [30, -286], [28, -240], [32, -204], [-32, -204], [-28, -240]], pink, { hatch: 6 }); g.shape([[-20, -292], [20, -292], [13, -268], [0, -256], [-13, -268]], skin, { w: 3, shade: null }); g.line([[-32, -206], [0, -200], [32, -206]], 9, { colour: '#51304f' });
  g.limb([[-32, -272], [-70, -234], [-42, -196 + b]], 13, skin); hand(g, -38, -192 + b, skin, s);
  g.limb([[32, -272], [74, -248], [72, -304 - b]], 13, skin); g.line([[66, -314 - b], [92, -336 - b], [116, -352 - b]], 5); g.dot(118, -353 - b, 4, 4, '#ffb04a'); g.shape([[-44, -276], [-26, -290], [-14, -268], [0, -250], [14, -268], [28, -290], [46, -276], [38, -246], [14, -226], [0, -230], [-14, -226], [-40, -246]], '#e6dac0', { hatch: 5, w: 4 }); for (let i = 0; i < 9; i++) g.line([[-36 + i * 9, -258 + Math.abs(i - 4) * -4], [-34 + i * 9, -244 + Math.abs(i - 4) * -4]], 2.2); g.line([[120, -360 - b], [112, -382], [126, -402 - b * 3]], 3, { colour: 'rgba(230,226,210,.6)' }); hand(g, 72, -308 - b, skin, s);
  turned(g, 0, -286, -0.09 + b * 0.014, () => {
    g.shape([[-56, 6], [-82, -40], [-82, -104], [-44, -160], [14, -170], [68, -142], [88, -84], [80, -26], [58, 10], [40, -30], [-40, -30]], '#2a1a26', { shade: null }); g.line([[-62, -92], [-30, -140], [20, -152]], 3, { colour: '#7d5a78' }); g.line([[-70, -60], [-66, -20], [-52, -2]], 3, { colour: '#7d5a78' }); g.line([[72, -92], [68, -30], [56, -4]], 3, { colour: '#7d5a78' });
    g.shape([[-36, -20], [-50, -62], [-38, -106], [2, -118], [42, -104], [52, -60], [38, -18], [2, 6]], skin, { shade: [11, 0], w: 3.8 });
    g.shape([[-46, -74], [-40, -112], [2, -128], [46, -108], [50, -76], [22, -102], [-14, -102]], '#2a1a26', { shade: null, w: 2 });
    if (!s.truth) for (const x of [-21, 24]) g.dot(x, -66, 19, 15, '#4f7c8c');
    const e = { look: [-3, 2], s, lid: 0.8, skin: '#4f7c8c' }; eye(g, -21, -60, 13, 12, e); eye(g, 24, -60, 13, 12, e);
    g.line([[-38, -62], [-47, -72]], 4); g.line([[41, -62], [50, -72]], 4); g.line([[-36, -84], [-22, -93], [-7, -86]], 3.6); g.line([[10, -86], [26, -93], [41, -84]], 3.6);
    if (!s.truth) { g.line([[-26, -46], [-29, -28]], 3); g.line([[28, -46], [31, -26]], 3); }
    g.line([[2, -54], [-3, -38], [6, -36]], 3); g.dot(24, -27, 2.8);
    mouth(g, 2, -18, s, 36, () => { g.shape([[-15, -20], [-5, -27], [2, -23], [9, -27], [19, -20], [2, -9]], '#c22f42', { w: 2.8, shade: null }); g.line([[-14, -19], [2, -17], [18, -19]], 2.4); });
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; g.dot(-62 + Math.cos(a) * 13, -110 + Math.sin(a) * 13, 11); g.dot(-62 + Math.cos(a) * 13, -110 + Math.sin(a) * 13, 8.5, 8.5, '#e3c15a'); } g.dot(-62, -110, 6, 6, '#b7433a');
  });
};

const porter = (g, t, s) => {
  const skin = '#b27c52', cloth = '#41597e', b = Math.sin(t * 1.8);
  for (const m of [-1, 1]) { g.shape([[m * 16 - 14, -120], [m * 16 + 14, -120], [m * 20 + 13, -16], [m * 20 - 13, -16]], '#6b6152', { hatch: 7, shade: [8, 0] }); g.dot(m * 21 + 5, 1, 17, 7); g.dot(m * 21 + 5, 0, 14, 5, skin); }
  g.shape([[-32, -236], [0, -242 + b], [32, -236], [44, -170], [48, -88], [0, -82], [-48, -88], [-44, -170]], cloth, { hatch: 8 }); g.line([[0, -236], [1, -190]], 3); g.shape([[-34, -160], [-10, -160], [-10, -132], [-34, -132]], cloth, { w: 2.6, shade: null });
  const tins = (x, y, lids) => { g.line([[x - 23, y + 16], [x - 21, y - 14], [x, y - 24], [x + 21, y - 14], [x + 23, y + 16]], 4.5); lids.forEach((c, i) => { g.shape([[x - 25, y + i * 24], [x + 25, y + i * 24], [x + 25, y + 22 + i * 24], [x - 25, y + 22 + i * 24]], '#a7b1ae', { w: 3.4, shade: [8, 0], hatch: 5, sharp: true }); g.dot(x, y + 11 + i * 24, 6, 6, c); }); };
  g.limb([[-40, -224], [-72, -178], [-76, -126 + b]], 17, cloth); tins(-76, -92 + b, ['#d8a63a', '#b7433a', '#4f7c8c']); hand(g, -76, -118 + b, skin, s);
  g.limb([[40, -224], [72, -178], [76, -126 - b]], 17, cloth); tins(76, -92 - b, ['#4f8a5c', '#d8a63a', '#8a4f86']); hand(g, 76, -118 - b, skin, s);
  turned(g, 0, -236, 0.04 + b * 0.016, () => {
    for (const m of [-1, 1]) g.shape([[m * 48, -72], [m * 68, -82], [m * 68, -50], [m * 48, -46]], skin, { w: 3.5, hatch: 0 });
    g.shape([[-40, -24], [-52, -68], [-46, -106], [0, -116], [46, -106], [52, -68], [40, -22], [0, 2]], skin, { shade: [12, -4] });
    const e = { look: [0, -3], s, lid: 0.25, skin }; eye(g, -21, -66, 13, 14, e); eye(g, 21, -66, 13, 14, e);
    g.line([[-36, -84], [-22, -94], [-8, -92]], 4.5); g.line([[36, -84], [22, -94], [8, -92]], 4.5);
    g.line([[-2, -58], [-9, -40], [8, -38]], 3.4); if (!s.truth) g.line([[-15, -32], [0, -36], [15, -32]], 5);
    mouth(g, 0, -20, s, 38, () => g.line([[-13, -21], [0, -16], [14, -22]], 3.6));
    g.shape([[-50, -78], [-52, -104], [0, -118], [52, -104], [50, -78], [32, -94], [0, -100], [-32, -94]], INK, { shade: null, w: 2 }); g.shape([[-46, -102], [-38, -138], [0, -146], [38, -138], [46, -102], [0, -110]], '#c9b88e', { hatch: 7 }); g.shape([[-78, -92], [-46, -108], [0, -114], [46, -108], [78, -92], [40, -96], [0, -100], [-40, -96]], '#c9b88e', { hatch: 0, w: 4 }); g.line([[-44, -110], [0, -120], [44, -110]], 8, { colour: '#8e2430' });
  });
};

const granny = (g, t, s) => {
  const skin = '#e2b795', white = '#5d7a5c', edge = '#c9973a', b = Math.sin(t * 1.1);
  g.line([[74, -140], [70, -176], [56, -178]], 7, { colour: '#6a4527' }); g.line([[74, -150], [76, -70], [74, 4]], 9, { colour: '#6a4527' });
  for (const m of [-1, 1]) { g.dot(m * 18 + 5, 0, 17, 7); g.dot(m * 18 + 5, -1, 14, 5, skin); }
  g.shape([[-30, -146], [6, -160 + b], [38, -144], [52, -80], [56, -14], [0, -6], [-54, -14], [-52, -84]], white, { hatch: 8, inside: () => g.line([[-60, -22], [0, -14], [62, -22]], 11, { colour: edge, wobble: 0 }) });
  for (const k of [-24, 4, 30]) g.line([[k, -70], [k * 1.2, -40], [k * 1.3, -14]], 2.2);
  g.limb([[36, -134], [66, -124], [73, -142]], 14, white); hand(g, 73, -146, skin, s);
  // the Admiral
  g.line([[-46, -58], [-72, -40 + b * 3], [-62, -18 + b * 5]], 11, { colour: '#c07a35' });
  g.shape([[-52, -104], [-20, -112], [14, -102], [18, -72], [-10, -56], [-48, -62]], '#c07a35', { hatch: 6 }); for (const x of [-30, -14, 0]) g.line([[x, -108], [x + 3, -90]], 4);
  g.shape([[-66, -92], [-70, -128], [-54, -116], [-38, -116], [-24, -130], [-22, -96], [-32, -80], [-56, -80]], '#c07a35', { sharp: true, hatch: 6 });
  g.dot(-55, -100, 6, 6, '#e6e07a'); g.dot(-55, -100, 2, 5); g.line([[-41, -102], [-32, -98]], 3.4); g.line([[-51, -89], [-46, -92], [-42, -88]], 2.6); for (const m of [-1, 1]) g.line([[-46 + m * 10, -91], [-46 + m * 28, -94 + m]], 1.6);
  g.limb([[-26, -138], [-36, -96], [2, -76 + b]], 14, white); hand(g, 6, -74 + b, skin, s);
  turned(g, 4, -148, 0.12 + b * 0.014, () => {
    g.shape([[-58, 8], [-76, -44], [-62, -104], [-10, -130], [48, -112], [70, -56], [58, 8], [38, -10], [-40, -10]], white, { hatch: 7, inside: () => g.line([[-62, 14], [-70, -44], [-56, -98], [-10, -121], [44, -104], [64, -54], [56, 14]], 8, { colour: edge, wobble: 0 }) });
    g.shape([[-42, -18], [-52, -52], [-38, -90], [0, -100], [40, -88], [50, -50], [38, -16], [0, 4]], skin, { shade: [10, 4], w: 3.8 });
    g.shape([[-46, -62], [-34, -96], [0, -106], [38, -94], [46, -60], [24, -86], [-20, -86]], '#cfcac0', { shade: null, w: 2.6 });
    const e = { look: [2, 2], s, lid: 0.7, skin }; eye(g, -20, -48, 12, 11, e); eye(g, 20, -48, 12, 11, e);
    for (const m of [-1, 1]) { g.line([[m * 36, -44], [m * 42, -38]], 2.2); g.line([[m * 35, -40], [m * 39, -32]], 2.2); g.line([[m * 22, -28], [m * 28, -14]], 2.4); } g.line([[-14, -74], [0, -77], [14, -74]], 2.2); g.line([[-18, -68], [0, -71], [18, -68]], 2.2);
    g.line([[0, -48], [-8, -30], [8, -28]], 3.4); mouth(g, 0, -14, s, 38, () => g.line([[-14, -13], [0, -17], [14, -13]], 3.4));
  });
};

export const VISITORS = {
  boy: { draw: boy, head: 262, hands: 105, mouth: [6, -212] }, clerk: { draw: clerk, head: 402, hands: 195, mouth: [0, -345] }, fisher: { draw: fisher, tall: 425, head: 280, hands: 125, mouth: [0, -215] }, bride: { draw: bride, head: 340, hands: 203, mouth: [4, -302] },
  doctor: { draw: doctor, head: 312, hands: 140, mouth: [1, -266] }, constable: { draw: constable, head: 325, hands: 160, mouth: [0, -268] }, musician: { draw: musician, head: 355, hands: 185, mouth: [2, -312] }, actress: { draw: actress, head: 350, hands: 205, mouth: [2, -304] },
  porter: { draw: porter, head: 300, hands: 122, mouth: [0, -256] }, granny: { draw: granny, head: 205, hands: 135, mouth: [6, -162] },
};

// `s` says what can be seen: eyes, teeth, hands and breath are 'ok' or 'bad' once looked at; drip is water running the wrong way; truth is the face in the water.
export const drawVisitor = (ctx, id, t, s, seed) => {
  const v = VISITORS[id], g = new Pen(ctx, seed); v.draw(g, t, s);
  if (s.truth || s.dry) return;
  for (let i = 0; i < 7; i++) {
    const way = s.drip ? -1 : 1, top = v.head + 20, fall = ((t * 0.55 + i * 0.37) % 1), x = [-66, 58, -40, 72, -80, 36, 48][i], y = s.drip ? -30 - fall * top : -top + fall * top;
    g.shape([[x, y - 11 * way], [x + 5.5, y + 2 * way], [x, y + 7 * way], [x - 5.5, y + 2 * way]], '#c4ecf0', { w: 2.2, shade: null });
  }
  if (s.breath === 'ok') for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 0.55 * (1 - k); g.dot(v.mouth[0] + 22 + k * 60, v.mouth[1] - k * 16, 9 + k * 17, 7 + k * 13, '#e4f2ee'); ctx.globalAlpha = 1; }
};

// How the liftman feels. `brow` tilts the inner ends of his eyebrows up, `lift` raises them, `mouth` curls up or down, `open` drops his jaw.
export const MOODS = {
  calm: { lid: 0.8, brow: 0, lift: 0, mouth: 0, open: 0 }, uneasy: { lid: 0.35, brow: 4, lift: 3, mouth: -2, open: 0, sweat: 1 }, afraid: { lid: 0, brow: 8, lift: 8, mouth: -3, open: 7, sweat: 3, pupil: 2.2 },
  stern: { lid: 0.95, brow: -7, lift: -2, mouth: -3, open: 0 }, sad: { lid: 0.95, brow: 9, lift: 2, mouth: -5, open: 0, tear: true }, relieved: { lid: 1.05, brow: 2, lift: 5, mouth: 9, open: 0 }, curious: { lid: 0.2, brow: -2, lift: 7, mouth: 1, open: 2 },
};
const liftHead = (g, skin, mood = 'calm', t = 0) => {
  const m = MOODS[mood], blink = t % 4.3 > 4.15, away = Math.sin(t * 0.9) * Math.sin(t * 0.37), look = [-4 + away * 4, mood === 'sad' ? 3 : away * 1.5], lid = blink ? 1.8 : m.lid, e = { look, s: {}, lid, skin, pupil: m.pupil };
  g.shape([[-46, -26], [-58, -60], [-48, -102], [0, -116], [48, -102], [58, -58], [40, -18], [0, -2]], skin, { shade: [-13, -4] });
  g.shape([[44, -74], [60, -80], [62, -56], [46, -48]], skin, { w: 3.5, hatch: 0 });
  g.shape([[-52, -36], [-40, -44], [-12, -46], [-10, -30], [8, -18], [40, -26], [42, -56], [56, -48], [46, -12], [6, 10], [-34, 0]], '#c9c1b1', { w: 3.5, hatch: 6 });
  if (m.open) { g.dot(-26, -25, 13, m.open + 3); g.dot(-26, -23, 9, m.open, '#5a2630'); } else g.line([[-40, -26 - m.mouth], [-26, -29 + m.mouth * 0.4], [-12, -25 - m.mouth]], 3.5);
  eye(g, -36, -72, 11, m.lid < 0.1 ? 13 : 11, e); eye(g, -2, -72, 13, m.lid < 0.1 ? 14 : 12, e);
  g.shape([[-24, -74], [-46, -52], [-34, -42], [-16, -48]], skin, { w: 3.4, hatch: 0 });
  g.shape([[-54, -92], [-46, -136], [2, -150], [50, -136], [56, -92], [0, -100]], '#6e2b2f', { hatch: 7, shade: [-12, -6] });
  g.shape([[-78, -84], [-54, -98], [0, -102], [54, -96], [0, -90], [-50, -84]], '#2c2023', { shade: null, w: 3 });
  for (const [x, w, inner] of [[-38, 13, 1], [0, 16, -1]]) { const y = -89 - m.lift; g.line([[x - w, y + (inner > 0 ? m.brow : -m.brow) * 0.5], [x, y - 4], [x + w, y + (inner > 0 ? -m.brow : m.brow) * 0.5]], 8, { colour: '#17131a' }); g.line([[x - w + 2, y + (inner > 0 ? m.brow : -m.brow) * 0.5], [x, y - 4], [x + w - 2, y + (inner > 0 ? -m.brow : m.brow) * 0.5]], 5, { colour: '#d9d2c3' }); }
  for (let i = 0; i < (m.sweat ?? 0); i++) { const k = (t * 0.5 + i * 0.37) % 1, x = [30, 46, 16][i], y = -78 + k * 46; g.shape([[x, y + 8], [x + 4, y], [x, y - 8], [x - 4, y]], '#cfe6ea', { w: 2, shade: null }); }
  if (m.tear) { const k = (t * 0.35) % 1, y = -58 + k * 34; g.shape([[-44, y + 9], [-39, y], [-44, y - 9], [-49, y]], '#cfe6ea', { w: 2, shade: null }); }
  g.dot(-16, -122, 9, 9, '#e0b04a'); g.line([[-21, -127], [-11, -127], [-17, -116]], 3, { sharp: true, wobble: 0.2 });
};
// The liftman, on his stool, facing left.
export const drawFace = (ctx, t, mood, seed) => { const g = new Pen(ctx, seed); g.shape([[-60, 60], [-44, 6], [8, -8], [56, 6], [72, 60]], '#8d7645', { hatch: 7 }); turned(g, 0, 0, -0.04 + Math.sin(t * 1.2) * 0.015, () => liftHead(g, '#94643f', mood, t)); };
export const drawOperator = (ctx, t, seed, mood) => {
  const g = new Pen(ctx, seed), khaki = '#8d7645', skin = '#94643f', b = Math.sin(t * 1.2);
  for (const x of [-24, 34]) g.limb([[x * 0.7 + 10, -112], [x + 10, 0]], 7, '#5c3a22');
  g.limb([[18, -130], [-44, -122], [-50, -14]], 24, '#6d5a37'); g.limb([[26, -126], [-24, -112], [-24, -14]], 24, khaki);
  for (const x of [-50, -24]) g.shape([[x - 30, 2], [x - 20, -16], [x + 12, -18], [x + 13, 2]], '#2c2023', { hatch: 0, w: 3.5 });
  g.shape([[-16, -122], [6, -128], [54, -122], [58, -106], [-14, -106]], '#7a4c2b', { hatch: 5 });
  g.shape([[-22, -238], [14, -252 + b], [46, -236], [58, -180], [50, -118], [10, -112], [-26, -122], [-30, -180]], khaki, { hatch: 7 });
  g.line([[-12, -244], [-10, -180], [-8, -118]], 3); for (const y of [-220, -190, -160]) g.dot(-17, y, 4, 4, '#e0b04a');
  g.limb([[34, -226], [30, -168], [-20, -156 + b]], 19, khaki); hand(g, -30, -156 + b, skin, {});
  // lantern
  g.line([[-32, -146 + b], [-44, -132 + b], [-32, -124 + b], [-20, -132 + b]], 3.5, { closed: true });
  g.shape([[-48, -122 + b], [-16, -122 + b], [-13, -82 + b], [-51, -82 + b]], '#ffd77a', { sharp: true, shade: null }); g.dot(-32, -98 + b, 7, 12, '#fff6d8');
  turned(g, 8, -240, -0.05 + b * 0.012, () => liftHead(g, skin, mood, t));
};

// The liftman on his feet, facing left. `step` is how far through a stride he is, or null when he stands; `busy` swings his arms at some work.
export const drawWalker = (ctx, t, step, busy, seed, mood) => {
  const g = new Pen(ctx, seed), khaki = '#8d7645', skin = '#94643f', going = step !== null, a = going ? Math.sin(step) : 0, b = going ? Math.abs(Math.cos(step)) * 5 : Math.sin(t * 1.2);
  for (const m of [1, -1]) {
    const swing = a * m * 30, lift = going ? Math.max(0, Math.cos(step) * m) * 16 : 0, x = m * 9 + swing;
    g.limb([[m * 8 + 4, -128 - b], [m * 10 + swing * 0.35 - (lift ? 8 : 0), -66 - lift * 0.6], [x, -10 - lift]], 23, m > 0 ? '#6d5a37' : '#7d6840'); g.shape([[x - 30, 3 - lift], [x - 20, -14 - lift], [x + 11, -16 - lift], [x + 13, 3 - lift]], '#2c2023', { hatch: 0, w: 3.5 });
  }
  const arm = (m, reach) => { g.limb([[8 + m * 22, -238 - b], [6 + m * 34 - reach * 0.4, -190 - b], [m * 30 - reach, -146 - b - Math.abs(reach) * 0.25]], 18, khaki); hand(g, m * 30 - reach, -142 - b - Math.abs(reach) * 0.25, skin, {}); };
  const pull = busy ? Math.sin(t * 7) * 26 : 0; arm(1, busy ? 60 + pull : a * 30);
  g.shape([[-26, -248 - b], [8, -262 - b], [40, -248 - b], [54, -190 - b], [48, -124 - b], [8, -114 - b], [-34, -124 - b], [-38, -190 - b]], khaki, { hatch: 7 });
  g.line([[-16, -254 - b], [-20, -186 - b], [-18, -122 - b]], 3); for (const y of [-230, -200, -170]) g.dot(-25, y - b, 4, 4, '#e0b04a'); g.line([[-34, -138 - b], [8, -130 - b], [48, -138 - b]], 9, { colour: '#4a2c20' });
  arm(-1, busy ? 60 - pull : -a * 30);
  turned(g, 2, -252 - b, (busy ? 0.1 : -0.03) + a * 0.02, () => liftHead(g, skin, mood, t));
};

// The newsreader. As `wrong` goes from 0 to 1 she stops blinking and starts looking at you.
export const drawAnchor = (ctx, t, wrong, seed) => {
  const g = new Pen(ctx, seed), skin = '#c9ccc4', dark = '#23262e', jacket = '#7f8b92', b = Math.sin(t * 1.4) * (1 - wrong);
  g.shape([[-150, 130], [-118, 6], [-40, -34], [0, -26], [40, -34], [118, 6], [150, 130]], jacket, { hatch: 9 }); g.shape([[-24, -30], [24, -30], [0, 74]], '#dfe3dc', { w: 3, shade: null }); for (const m of [-1, 1]) g.shape([[m * 26, -36], [m * 58, -8], [m * 34, 14], [m * 4, 84]], '#6b767e', { w: 3.4, hatch: 6 }); g.shape([[-20, -24], [-18, -66], [18, -66], [20, -24], [0, -8]], skin, { w: 4 });
  turned(g, 0, -56, b * 0.02 + wrong * 0.13, () => {
    g.shape([[-66, 6], [-82, -60], [-56, -130], [0, -148], [56, -130], [82, -60], [66, 6], [46, -20], [-46, -20]], dark, { shade: null });
    g.shape([[-46, -12], [-58, -62], [-42, -106], [0, -118], [42, -106], [58, -60], [46, -10], [0, 14]], skin, { shade: [12, -2] }); g.shape([[-56, -66], [-44, -110], [0, -128], [44, -110], [56, -66], [22, -104], [0, -108], [-22, -104]], dark, { shade: null, w: 2 });
    const blink = !wrong && t % 3.1 < 0.16, e = { look: wrong ? [0, 0] : [Math.sin(t * 0.7) * 4, 1], s: wrong > 0.6 ? { eyes: 'bad' } : {}, lid: blink ? 1.7 : wrong ? 0 : 0.5, skin }; eye(g, -23, -58, 13, 13, e); eye(g, 23, -58, 13, 13, e);
    g.line([[0, -52], [-6, -32], [6, -30]], 3); const open = Math.abs(Math.sin(t * 9)) * 7;
    if (wrong > 0.6) grin(g, 0, -10, 40, 15, 14); else { g.dot(0, -10, 15, 3 + open, dark); g.dot(0, -10, 11, open * 0.6, '#8d8f90'); }
  });
  g.shape([[-210, 190], [-200, 112], [200, 112], [210, 190]], '#4d545c', { sharp: true, hatch: 9 }); g.shape([[-84, 122], [30, 116], [36, 138], [-80, 144]], '#e9ebe2', { sharp: true, w: 3, shade: null });
  if (wrong) for (let i = 0; i < 9; i++) { const k = (t * 0.3 + i * 0.29) % 1; g.shape([[-180 + i * 45, 170 - k * 330 + 9], [-175 + i * 45, 170 - k * 330 - 2], [-180 + i * 45, 170 - k * 330 - 8], [-185 + i * 45, 170 - k * 330 - 2]], '#dfe8ea', { w: 2.4, shade: null }); }
};
