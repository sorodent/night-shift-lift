import { Pen, INK } from './paint.js';

// Everyone stands with their feet at 0,0 and y going up as it gets more negative.
// `form` is 'human', 'wrong' (one thing is off) or 'true' (what the water shows).
const PALE = '#eadfc4';

const eye = (g, x, y, rx, ry, { look = [0, 0], pupil = 3.6, form, lid = 0, skin }) => {
  if (form === 'true') { g.dot(x, y, rx * 1.35, ry * 1.5, INK); g.dot(x, y, rx * 0.95, ry * 1.1, '#e9fff4'); return; }
  g.dot(x, y + 2, rx + 5, ry + 6, 'rgba(40,16,44,.34)');
  g.dot(x, y, rx + 2, ry + 2); g.dot(x, y, rx, ry, PALE);
  g.dot(x + look[0], y + look[1], pupil);
  if (lid) { g.dot(x, y - ry * 1.05, rx + 1.5, ry * lid, skin); g.line([[x - rx - 2, y - ry * (1.1 - lid)], [x, y - ry * (1.25 - lid)], [x + rx + 2, y - ry * (1 - lid)]], 3); }
};
const grin = (g, x, y, w, h, teeth) => {
  g.shape([[x - w, y - h * 0.5], [x, y + h * 0.1], [x + w, y - h * 0.5], [x + w * 0.6, y + h * 0.7], [x, y + h], [x - w * 0.6, y + h * 0.7]], PALE, { w: 3, shade: null });
  for (let i = 1; i < teeth; i++) { const u = i / teeth * 2 - 1; g.line([[x + u * w, y - h * 0.4 * Math.abs(u)], [x + u * w * 0.93, y + h * (0.95 - 0.7 * u * u)]], 1.8, { wobble: 0.3 }); }
};
const hand = (g, x, y, skin, fingers = 4, dir = 1, len = 13) => {
  for (let i = 0; i < fingers; i++) { const a = Math.PI / 2 + (i - (fingers - 1) / 2) * 0.36; g.limb([[x, y], [x + Math.cos(a) * len * 0.6 * dir, y + Math.sin(a) * len * 0.6], [x + Math.cos(a) * len * dir, y + Math.sin(a) * len]], 3.4, skin); }
  g.dot(x, y, 9.5); g.dot(x, y, 7, 7, skin);
};
const turned = (g, x, y, a, draw) => { g.c.save(); g.c.translate(x, y); g.c.rotate(a); draw(); g.c.restore(); };

const boy = (g, t, form) => {
  const skin = '#a8764f', coat = '#c9973a', b = Math.sin(t * 1.7);
  for (const s of [-1, 1]) { g.limb([[s * 17, -70], [s * 19, -30], [s * 18, 0]], 9, skin); g.shape([[s * 18 - 14, 6], [s * 18 - 13, -36], [s * 18 + 13, -36], [s * 18 + 15, 6]], '#3d4a4c', { hatch: 6 }); }
  g.shape([[-28, -196], [0, -204 + b], [28, -196], [52, -120], [68, -52], [34, -44], [0, -50], [-34, -43], [-68, -54], [-50, -124]], coat, { hatch: 7 });
  g.line([[0, -190], [3, -120], [0, -52]], 3);
  for (const y of [-160, -124, -88]) g.dot(10, y, 4.5);
  g.limb([[-34, -172], [-56, -136], [-54, -104 + b]], 17, coat); hand(g, -54, -92 + b, skin);
  // paper boat
  g.limb([[34, -172], [58, -146], [46, -124 - b]], 17, coat);
  g.shape([[24, -140 - b], [50, -132 - b], [78, -142 - b], [68, -116 - b], [36, -114 - b]], '#d8cdb0', { sharp: true, w: 3, shade: [6, -5], hatch: 5 });
  g.shape([[40, -134 - b], [52, -160 - b], [64, -134 - b]], '#d8cdb0', { sharp: true, w: 3, shade: [5, 0], hatch: 5 });
  hand(g, 46, -112 - b, skin, 3);
  turned(g, 0, -196, 0.07 + b * 0.012, () => {
    g.shape([[-74, -18], [-84, -76], [-56, -132], [-8, -158], [22, -148], [62, -124], [84, -72], [72, -16], [30, 8], [-30, 8]], coat, { hatch: 7 });
    g.shape([[-52, -22], [-58, -66], [-34, -104], [4, -112], [40, -102], [60, -62], [50, -20], [20, -2], [-20, -2]], skin, { shade: [8, 14], w: 3.5 });
    g.shape([[-48, -78], [-30, -106], [4, -114], [40, -102], [54, -74], [34, -88], [22, -76], [8, -90], [-6, -76], [-20, -90], [-32, -74]], INK, { shade: null, w: 2 });
    eye(g, -23, -52, 14, 16, { look: [4, 2], form }); eye(g, 25, -52, 15, 17, { look: [4, 2], form });
    g.line([[0, -42], [5, -34], [-2, -31]], 3);
    if (form === 'true') grin(g, 1, -18, 44, 16, 15);
    else if (form === 'wrong') { g.dot(2, -17, 16, 8); for (const [y, n] of [[-22, 6], [-15, 7]]) for (let i = 0; i < n; i++) g.dot(-10 + i * 24 / (n - 1), y, 2, 2.7, PALE); }
    else g.line([[-10, -16], [1, -19], [12, -15]], 3.5);
  });
};

const clerk = (g, t, form) => {
  const skin = '#8f6a50', b = Math.sin(t * 1.3);
  for (const s of [-1, 1]) { g.shape([[s * 14 - 13, -186], [s * 14 + 13, -186], [s * 18 + 12, -80], [s * 17 + 14, -4], [s * 17 - 12, -4], [s * 17 - 13, -90]], '#4b4550', { hatch: 7, shade: [8, 0] }); g.shape([[s * 17 - 15, 6], [s * 17 - 12, -9], [s * 17 + 10, -9], [s * 17 + 24, 6]], '#2a2228', { hatch: 0 }); }
  g.limb([[-36, -304], [-56, -242], [-50, -180 + b]], 17, '#cfc6ac'); hand(g, -50, -168 + b, skin, 4);
  // briefcase, held shut with string
  g.shape([[-98, -156 + b], [-8, -152 + b], [-10, -92 + b], [-96, -94 + b]], '#6d452d', { sharp: true, hatch: 6 });
  g.line([[-55, -155 + b], [-51, -124 + b], [-54, -93 + b]], 2.5, { colour: '#cfc6ac' }); g.line([[-97, -126 + b], [-9, -121 + b]], 2.5, { colour: '#cfc6ac' });
  g.shape([[-34, -322], [0, -330 + b], [34, -322], [40, -250], [34, -176], [0, -172], [-34, -176], [-40, -250]], '#cfc6ac', { hatch: 8 });
  g.shape([[-8, -322], [8, -322], [6, -300], [13, -216], [0, -200], [-12, -216], [-5, -300]], '#7c2e35', { w: 3, shade: [5, 0], hatch: 5 });
  g.shape([[10, -280], [30, -280], [29, -252], [11, -252]], '#c1b797', { w: 2.5, shade: null }); g.line([[16, -286], [17, -268]], 3, { colour: '#294a78' }); g.line([[23, -287], [23, -268]], 3);
  g.limb([[36, -306], [60, -262], [34, -226 + b * 2]], 17, '#cfc6ac'); hand(g, 27, -222 + b * 2, skin, 4);
  turned(g, 0, -322, -0.06 + b * 0.01, () => {
    g.shape([[-14, 6], [-13, -22], [13, -22], [14, 6]], skin, { w: 3.5 });
    g.shape([[-70, -74], [-60, -96], [-50, -72], [-54, -54]], skin, { w: 3.5, hatch: 0 }); g.shape([[70, -74], [60, -96], [50, -72], [54, -54]], skin, { w: 3.5, hatch: 0 });
    g.shape([[-44, -26], [-56, -84], [-46, -136], [0, -158], [46, -136], [56, -84], [44, -26], [16, -6], [-16, -6]], skin, { shade: [12, -4] });
    g.shape([[-54, -96], [-58, -138], [-22, -166], [30, -164], [58, -136], [54, -98], [44, -124], [6, -136], [-36, -126]], INK, { shade: null, w: 2 });
    g.line([[-30, -152], [2, -156], [38, -140]], 2, { colour: '#5d6c7a' }); g.line([[-34, -142], [0, -146], [40, -130]], 2, { colour: '#5d6c7a' });
    const huge = form === 'wrong';
    eye(g, -23, -84, 14, 13, { look: huge ? [0, 0] : [5, 3], pupil: huge ? 11.5 : 3.4, form, lid: huge ? 0 : 0.7, skin }); eye(g, 25, -84, 14, 13, { look: huge ? [0, 0] : [5, 3], pupil: huge ? 11.5 : 3.4, form, lid: huge ? 0 : 0.7, skin });
    if (form !== 'true') { for (const x of [-23, 25]) g.line([[x - 21, -84], [x - 14, -102], [x + 13, -102], [x + 20, -84], [x + 13, -67], [x - 14, -67]], 4, { closed: true }); g.line([[-2, -86], [4, -86]], 4); }
    g.shape([[-5, -76], [-11, -52], [2, -46], [13, -53], [7, -76]], skin, { w: 3, shade: [6, 0], hatch: 4 });
    if (form === 'true') grin(g, 0, -28, 40, 17, 14);
    else { g.shape([[-28, -34], [-14, -46], [0, -42], [14, -46], [29, -34], [12, -35], [0, -32], [-12, -35]], INK, { shade: null, w: 2 }); g.line([[-12, -23], [0, -25], [12, -21]], 3); }
  });
};

const fisher = (g, t, form) => {
  const skin = '#7d4c39', sari = '#5e8a76', edge = '#b7433a', b = Math.sin(t * 1.5);
  for (const s of [-1, 1]) { g.limb([[s * 22, -50], [s * 24, -20], [s * 24, 0]], 12, skin); g.dot(s * 25 + 5, 2, 17, 7); g.dot(s * 25 + 5, 1, 14, 5, skin); }
  g.shape([[-44, -196], [0, -204], [44, -196], [64, -130], [70, -44], [36, -30], [0, -44], [-34, -28], [-72, -46], [-66, -130]], sari, { hatch: 8,
    inside: () => { g.line([[-80, -52], [-34, -40], [0, -56], [36, -42], [80, -56]], 17, { colour: edge, wobble: 0 }); g.line([[-60, -200], [-6, -150], [70, -118]], 21, { colour: edge, wobble: 0 }); } });
  for (const k of [-34, -8, 18, 40]) g.line([[k, -118], [k * 1.2, -80], [k * 1.35, -48]], 2.4);
  // fish hanging from the left hand
  g.limb([[-46, -182], [-78, -150], [-80, -112 + b]], 17, skin);
  g.shape([[-80, -96 + b], [-98, -66 + b], [-84, -26 + b], [-70, -10 + b], [-94, -4 + b], [-62, -4 + b], [-72, -26 + b], [-62, -66 + b]], '#93a5a4', { w: 3.5, hatch: 5, shade: [7, 0] }); g.dot(-84, -78 + b, 5.5, 5.5, PALE); g.dot(-84, -78 + b, 2.4);
  hand(g, -80, -106 + b, skin, form === 'wrong' ? 7 : 4, 1, form === 'wrong' ? 21 : 13);
  for (const y of [-134, -128]) g.line([[-90, y + b], [-79, y + 4 + b], [-68, y + b]], 4, { colour: '#d9a441' });
  g.limb([[46, -184], [94, -226], [78, -330 + b]], 17, skin); g.limb([[46, -186], [62, -200]], 22, edge);
  turned(g, 0, -200, b * 0.012, () => {
    g.shape([[-46, -24], [-68, -60], [-56, -108], [0, -128], [56, -108], [68, -60], [46, -22], [0, 4]], skin, { shade: [13, -4] });
    g.shape([[-66, -60], [-62, -110], [0, -138], [62, -110], [66, -60], [44, -96], [0, -110], [-44, -96]], INK, { shade: null, w: 2 });
    eye(g, -25, -64, 14, 12, { look: [4, -1], form, lid: 0.55, skin }); eye(g, 25, -64, 14, 12, { look: [4, -1], form, lid: 0.55, skin });
    g.line([[-42, -86], [-26, -92], [-10, -82]], 5); g.line([[42, -86], [26, -92], [10, -82]], 5);
    g.dot(0, -88, 5, 5, edge);
    g.line([[-4, -58], [-13, -40], [0, -34], [13, -40]], 3.4); g.dot(13, -42, 4.5, 4.5, '#e2b34c');
    if (form === 'true') grin(g, 0, -14, 46, 17, 15);
    else { g.shape([[-17, -19], [0, -24], [18, -20], [8, -12], [-8, -12]], '#5a2430', { w: 3, shade: null }); g.line([[-30, -36], [-34, -22]], 2.4); g.line([[31, -36], [35, -22]], 2.4); }
    // basket on her head
    const fish = ['#93a5a4', '#a9a78c', '#7f979c'];
    [-46, -14, 20, 50].forEach((x, i) => { g.shape([[x - 24, -186], [x, -204 - i % 2 * 9], [x + 24, -192], [x + 44, -214], [x + 40, -178], [x + 6, -172]], fish[i % 3], { w: 3.4, hatch: 5, shade: [5, -6] }); g.dot(x - 12, -190, 3.4, 3.4, PALE); g.dot(x - 12, -190, 1.6); });
    g.shape([[-88, -184], [0, -174], [88, -184], [66, -132], [0, -122], [-66, -132]], '#96703f', { hatch: 7 });
    for (let i = -3; i <= 3; i++) g.line([[i * 24, -178], [i * 19, -128]], 2.6); g.line([[-80, -164], [0, -154], [80, -164]], 3); g.line([[-72, -148], [0, -138], [72, -148]], 3);
  });
  hand(g, 78, -334 + b, skin, 4);
};

const bride = (g, t, form) => {
  const skin = '#b98a6c', red = '#8e2430', gold = '#d6a544', b = Math.sin(t * 1.1);
  g.shape([[-30, -200], [0, -206], [30, -200], [58, -130], [104, -20], [70, -2], [30, -14], [0, 2], [-36, -12], [-74, 0], [-106, -20], [-58, -130]], red, { hatch: 8,
    inside: () => { g.line([[-116, -24], [-50, -18], [0, -10], [50, -18], [116, -24]], 15, { colour: gold, wobble: 0 }); for (let i = 0; i < 16; i++) g.dot(-72 + (i % 6) * 29, -52 - Math.floor(i / 6) * 34 - (i % 2) * 10, 3.6, 3.6, gold); } });
  for (const k of [-44, -16, 14, 42]) g.line([[k * 0.6, -160], [k, -90], [k * 1.7, -26]], 2.6);
  g.shape([[-32, -282], [0, -290 + b], [32, -282], [34, -230], [26, -196], [-26, -196], [-34, -230]], '#a62f37', { hatch: 7 });
  for (const s of [-1, 1]) g.limb([[s * 32, -268], [s * 52, -226], [s * 10, -202 + b]], 13, skin);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.line([[s * (22 + i * 6), -214 - i * 4], [s * (25 + i * 6), -201 - i * 4]], 4, { colour: i % 2 ? gold : '#c23a3f', wobble: 0 });
  hand(g, 0, -203 + b, skin, 5); 
  turned(g, 0, -284, 0.11 + b * 0.014, () => {
    g.shape([[-72, 86], [-86, 10], [-74, -72], [-40, -122], [4, -136], [48, -120], [78, -70], [88, 12], [74, 92], [50, 60], [44, -10], [-42, -10], [-48, 58]], red, { hatch: 8,
      inside: () => { g.line([[-68, 100], [-80, 10], [-68, -72], [-36, -114], [4, -128], [44, -112], [70, -70], [82, 12], [68, 100]], 11, { colour: gold, wobble: 0 }); } });
    g.shape([[-36, -20], [-50, -60], [-40, -100], [2, -116], [44, -100], [52, -60], [38, -20], [2, 2]], skin, { shade: [11, 8], w: 3.6 });
    g.shape([[-50, -58], [-42, -104], [2, -120], [46, -104], [54, -58], [34, -90], [2, -102], [-30, -90]], INK, { shade: null, w: 2 });
    g.line([[2, -112], [2, -92]], 3, { colour: gold }); g.dot(2, -86, 6, 7, gold); g.dot(2, -86, 3, 3, red);
    const e = { look: [3, 3], form, lid: 0.6, skin }; eye(g, -20, -58, 13, 11, e); eye(g, 24, -58, 13, 11, e);
    if (form !== 'true') for (const [x, k] of [[-20, 1], [24, 1.15]]) { // kohl, running down; or, if she is wrong, up
      if (form === 'wrong') { g.line([[x - 5, -68], [x - 8, -86], [x - 4, -108 * k]], 4.5); g.line([[x + 6, -68], [x + 8, -92], [x + 5, -100 * k]], 3.5); }
      else { g.line([[x - 4, -46], [x - 6, -34], [x - 4, -20 * k]], 4); g.line([[x + 6, -46], [x + 7, -34]], 3); }
    }
    g.line([[0, -52], [-5, -36], [5, -34]], 3); g.line([[-6, -37], [-22, -28], [-42, -48]], 2.4, { colour: gold }); g.dot(-6, -36, 4, 4, gold);
    if (form === 'true') grin(g, 2, -17, 36, 15, 13); else g.shape([[-9, -20], [2, -25], [13, -20], [2, -13]], '#7c1f2b', { w: 2.6, shade: null });
  });
};

export const VISITORS = [
  { id: 'boy', draw: boy, head: 262, line: '“Mummy said floor four. She went up before me. Yesterday, I think.”' },
  { id: 'clerk', draw: clerk, head: 402, line: '“Nineteen years I have lived on six. You know me. Say that you know me.”' },
  { id: 'fisher', draw: fisher, head: 280, line: '“Take the fish, bhaiya, only take me also. They are fresh. They were fresh.”' },
  { id: 'bride', draw: bride, head: 340, line: '“Has the groom’s side gone up already? I can hear the band.”' },
];

export const drawVisitor = (ctx, visitor, t, form, seed) => visitor.draw(new Pen(ctx, seed), t, form);

// The liftman, on his stool, facing left.
export const drawOperator = (ctx, t, seed) => {
  const g = new Pen(ctx, seed), khaki = '#8d7645', skin = '#94643f', b = Math.sin(t * 1.2);
  for (const x of [-24, 34]) g.limb([[x * 0.7 + 10, -112], [x + 10, 0]], 7, '#5c3a22');
  g.limb([[18, -130], [-44, -122], [-50, -14]], 24, '#6d5a37'); g.limb([[26, -126], [-24, -112], [-24, -14]], 24, khaki);
  for (const x of [-50, -24]) g.shape([[x - 30, 2], [x - 20, -16], [x + 12, -18], [x + 13, 2]], '#2c2023', { hatch: 0, w: 3.5 });
  g.shape([[-16, -122], [6, -128], [54, -122], [58, -106], [-14, -106]], '#7a4c2b', { hatch: 5 });
  g.shape([[-22, -238], [14, -252 + b], [46, -236], [58, -180], [50, -118], [10, -112], [-26, -122], [-30, -180]], khaki, { hatch: 7 });
  g.line([[-12, -244], [-10, -180], [-8, -118]], 3); for (const y of [-220, -190, -160]) g.dot(-17, y, 4, 4, '#e0b04a');
  g.limb([[34, -226], [30, -168], [-20, -156 + b]], 19, khaki); hand(g, -30, -156 + b, skin, 4);
  // lantern
  g.line([[-32, -146 + b], [-44, -132 + b], [-32, -124 + b], [-20, -132 + b]], 3.5, { closed: true });
  g.shape([[-48, -122 + b], [-16, -122 + b], [-13, -82 + b], [-51, -82 + b]], '#ffd77a', { sharp: true, shade: null }); g.dot(-32, -98 + b, 7, 12, '#fff6d8');
  turned(g, 8, -240, -0.05 + b * 0.012, () => {
    g.shape([[-46, -26], [-58, -60], [-48, -102], [0, -116], [48, -102], [58, -58], [40, -18], [0, -2]], skin, { shade: [-13, -4] });
    g.shape([[44, -74], [60, -80], [62, -56], [46, -48]], skin, { w: 3.5, hatch: 0 });
    g.shape([[-52, -36], [-40, -44], [-12, -46], [-10, -30], [8, -18], [40, -26], [42, -56], [56, -48], [46, -12], [6, 10], [-34, 0]], '#c9c1b1', { w: 3.5, hatch: 6 });
    g.line([[-40, -26], [-26, -30], [-12, -25]], 3.5);
    eye(g, -36, -72, 11, 11, { look: [-4, 0], form: 'human', lid: 0.8, skin }); eye(g, -2, -72, 13, 12, { look: [-5, 0], form: 'human', lid: 0.8, skin });
    g.shape([[-24, -74], [-46, -52], [-34, -42], [-16, -48]], skin, { w: 3.4, hatch: 0 });
    g.shape([[-54, -92], [-46, -136], [2, -150], [50, -136], [56, -92], [0, -100]], '#6e2b2f', { hatch: 7, shade: [-12, -6] });
    g.shape([[-78, -84], [-54, -98], [0, -102], [54, -96], [0, -90], [-50, -84]], '#2c2023', { shade: null, w: 3 });
    g.dot(-16, -122, 9, 9, '#e0b04a'); g.line([[-20, -127], [-12, -127], [-17, -115]], 2.4);
  });
};
