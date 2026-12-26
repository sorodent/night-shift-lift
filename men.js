// The seven men of the night shift, as they were in 1901. Feet at 0,0, like the visitors in people.js.
import { Pen, INK } from './paint.js';
import { canvas, glow } from './lobby.js';
import { eye, hand, turned } from './people.js';

// What each of them has kept in his hand.
const THING = {
  manila: (g) => { g.shape([[-4, -4], [-24, -16], [-26, 6], [-5, 5]], '#f4c93a', { w: 3, shade: null }); g.shape([[4, -4], [24, -16], [26, 6], [5, 5]], '#f4c93a', { w: 3, shade: null }); g.shape([[-4, 2], [-16, 34], [-6, 30], [0, 6], [8, 32], [17, 28], [5, 2]], '#e8b52c', { w: 3, shade: null }); g.dot(0, 0, 7, 7, '#d99f1e'); },
  cork: (g) => { g.line([[0, 26], [0, -10]], 7, { colour: INK }); g.line([[0, 25], [0, -8]], 4, { colour: '#c9d2d4' }); g.shape([[0, -36], [11, -28], [9, -12], [0, -6], [-9, -12], [-11, -28]], '#d5dcdc', { w: 3, hatch: 0, shade: [4, 3] }); },
  smyrna: (g) => { g.shape([[-20, 8], [-18, -14], [-6, -16], [-2, -4], [16, 0], [22, 10], [0, 13]], '#a8482f', { w: 3.4, hatch: 0, shade: [0, -5] }); g.line([[-20, 10], [2, 14], [23, 11]], 3.4); g.dot(-4, -5, 3, 3, '#f0d9a0'); g.line([[-18, -15], [-12, -20], [-5, -16]], 3); },
  cape: (g) => { g.shape([[-30, -4], [0, 2], [30, -6], [20, 12], [-18, 13]], '#8a5733', { w: 3.4, hatch: 5, shade: [0, -5] }); g.line([[0, 0], [1, -34]], 3.4); g.shape([[3, -32], [24, -8], [3, -5]], '#e6dabb', { sharp: true, w: 3, shade: null }); },
  canton: (g) => { g.line([[0, -40], [2, -20], [0, -6]], 2.6, { colour: '#a3262f' }); g.dot(0, 8, 15); g.dot(0, 8, 12, 12, '#c79a3c'); g.shape([[-4, 4], [4, 4], [4, 12], [-4, 12]], '#2a2130', { sharp: true, w: 2, shade: null }); },
  trieste: (g) => { g.shape([[-5, -20], [5, -20], [5, 14], [0, 28], [-5, 14]], '#d9a441', { sharp: true, w: 3.2, hatch: 0, shade: [3, 0] }); g.shape([[-5, -28], [5, -28], [5, -20], [-5, -20]], '#b0525a', { sharp: true, w: 3, shade: null }); g.dot(0, 25, 2.4); },
  goa: (g) => { g.shape([[0, -22], [18, -10], [20, 10], [2, 20], [-18, 10], [-16, -10]], '#aeb6bd', { w: 3.4, hatch: 0, shade: [5, 4] }); g.line([[2, -16], [10, -2], [2, 6], [-6, 0], [0, -6]], 3); g.line([[-14, 8], [0, 14], [14, 8]], 2.4); },
};
export const drawThing = (c, id, x, y, k = 1, seed = 5) => { glow(c, x, y, 70 * k, 'rgba(127,240,220,.75)'); c.save(); c.translate(x, y); c.scale(k, k); THING[id](new Pen(c, seed)); c.restore(); };

const LOOK = {
  manila: { skin: '#b07a4e', hair: '#1f1a22', shirt: '#d8cba6', trousers: '#5b5348', tall: 0.94, face: 'thin', hat: 'straw' },
  cork: { skin: '#dcae8a', hair: '#a5502a', shirt: '#6f7f5c', trousers: '#4b4038', tall: 1, face: 'stubble', hat: 'flat', vest: '#4a3a34' },
  smyrna: { skin: '#c08f63', hair: '#1c1820', shirt: '#b7a27a', trousers: '#3e4454', tall: 0.98, face: 'big', hat: 'wool', cap: '#7c2e35', vest: '#5b4a34' },
  cape: { skin: '#5f3d29', hair: '#141118', shirt: '#4a6a7c', trousers: '#4a3f36', tall: 1.1, face: 'short', hat: 'wool', cap: '#c08a34', bare: true },
  canton: { skin: '#d3a274', hair: '#17141c', shirt: '#33466a', trousers: '#2d3444', tall: 0.95, face: 'none', hat: 'none', ties: true },
  trieste: { skin: '#d9b08c', hair: '#8f8a86', shirt: '#8c7460', trousers: '#47433f', tall: 1.02, face: 'full', hat: 'brim', vest: '#5d5148' },
  goa: { skin: '#8f5f3d', hair: '#1a1519', shirt: '#cfc7b4', trousers: '#7a4a3c', tall: 0.99, face: 'none', hat: 'curls', bare: true },
};
const head = (g, m, t, up) => {
  const { skin, hair } = m, blink = (t + m.tall * 9) % 3.9 > 3.75, e = { look: up ? [0, -5] : [Math.sin(t * 0.6 + m.tall * 20) * 3, 1], s: {}, lid: blink ? 1.8 : 0.55, skin };
  if (m.hat !== 'none' && m.hat !== 'curls') g.shape([[-46, -56], [-50, -84], [0, -104], [50, -84], [46, -56]], hair, { shade: null, w: 3 });
  g.shape([[-40, -22], [-47, -62], [-34, -98], [0, -108], [34, -98], [47, -62], [40, -22], [0, 2]], skin, { shade: [10, -4] });
  for (const k of [-1, 1]) g.shape([[k * 44, -66], [k * 56, -68], [k * 54, -48], [k * 44, -44]], skin, { w: 3.2, hatch: 0, shade: null });
  if (m.face === 'full') g.shape([[-44, -44], [-24, -40], [0, -34], [24, -40], [44, -44], [40, -2], [14, 26], [-14, 26], [-40, -2]], hair, { w: 3.6, hatch: 6 });
  if (m.face === 'short') g.shape([[-42, -40], [-26, -26], [0, -18], [26, -26], [42, -40], [34, -8], [0, 8], [-34, -8]], hair, { w: 3, hatch: 0, shade: null });
  if (m.face === 'stubble') for (let i = 0; i < 16; i++) g.dot(-30 + (i % 8) * 8.6, -20 + Math.floor(i / 8) * 9 - Math.abs(i % 8 - 3.5) * 1.5, 1.7, 1.7, hair);
  eye(g, -17, -62, 11, 10, e); eye(g, 17, -62, 11, 10, e); for (const k of [-1, 1]) g.line([[k * 29, -78], [k * 17, -84], [k * 6, -79]], 6, { colour: m.face === 'full' ? '#6d6864' : hair });
  g.line([[0, -58], [-7, -40], [6, -38]], 3.4);
  if (m.face === 'big') g.shape([[0, -36], [22, -32], [36, -24], [22, -18], [0, -26], [-22, -18], [-36, -24], [-22, -32]], hair, { w: 3, shade: null, hatch: 0 });
  if (m.face === 'thin') { g.line([[-18, -28], [-6, -33], [0, -31]], 4, { colour: hair }); g.line([[0, -31], [6, -33], [18, -28]], 4, { colour: hair }); }
  g.line(up ? [[-9, -20], [0, -17], [9, -20]] : [[-13, -21], [0, -16], [13, -21]], 3.4);
  const top = { straw: () => { g.shape([[-84, -76], [-40, -100], [0, -106], [40, -100], [84, -76], [0, -88]], '#d9bd74', { hatch: 6 }); g.shape([[-36, -98], [-22, -136], [0, -144], [22, -136], [36, -98], [0, -104]], '#e2c983', { hatch: 6 }); },
    flat: () => g.shape([[-60, -82], [-48, -112], [4, -124], [50, -108], [54, -88], [0, -98]], '#6b5442', { hatch: 6 }),
    wool: () => g.shape([[-50, -78], [-44, -116], [0, -132], [44, -116], [50, -78], [0, -92]], m.cap, { hatch: 6, shade: [8, 2] }),
    brim: () => { g.shape([[-74, -84], [0, -100], [74, -84], [0, -76]], '#3c332f', { hatch: 0 }); g.shape([[-40, -92], [-34, -134], [0, -126], [34, -134], [40, -92], [0, -98]], '#4a403a', { hatch: 6 }); },
    none: () => g.shape([[-48, -64], [-48, -100], [-10, -122], [36, -112], [50, -86], [47, -64], [30, -96], [-28, -94]], hair, { shade: null, w: 3 }),
    curls: () => { for (const [x, y, r] of [[-42, -80, 16], [-34, -102, 18], [-12, -114, 19], [14, -114, 19], [34, -102, 18], [43, -80, 16]]) g.dot(x, y, r, r, hair); } }[m.hat]; top();
};
// `pose`: 'stand' shows what is in his hand, 'hang' is both hands on a rope overhead, 'pull' is hauling on a handle to his right.
export const drawMan = (ctx, id, t, seed, pose = 'stand') => {
  const m = LOOK[id], g = new Pen(ctx, seed), { skin, shirt, trousers } = m, b = Math.sin(t * 1.3 + m.tall * 11) * 1.5, hang = pose === 'hang', sway = hang ? Math.sin(t * 2) * 6 : 0; ctx.save(); ctx.scale(m.tall, m.tall);
  for (const k of [-1, 1]) { const x = k * 17 + (hang ? sway * k * 0.6 + k * 2 : pose === 'pull' ? k * 14 : 0), lift = hang && k > 0 ? 22 : 0; g.limb([[k * 13, -124], [k * 17 + (hang ? 8 : 0), -66 - lift], [x, -12 - lift]], 24, trousers); g.shape([[x - 15, 3 - lift], [x - 14, -18 - lift], [x + 12, -20 - lift], [x + 20, -6 - lift], [x + 20, 3 - lift]], '#2f2526', { hatch: 0, w: 3.5 }); }
  const lean = pose === 'pull' ? 10 + Math.sin(t * 7) * 8 : 0, sleeve = m.bare ? skin : shirt, arm = (p) => g.limb(p, 17, sleeve), fist = (x, y) => hand(g, x, y, skin, {});
  if (pose === 'pull') { arm([[-24 + lean, -222], [6 + lean, -190], [58 + lean * 1.6, -168]]); fist(62 + lean * 1.6, -168); }
  g.shape([[-34 + lean, -232 + b], [0 + lean, -244 + b], [34 + lean, -232 + b], [44 + lean * 0.6, -176], [36, -112], [0, -106], [-36, -112], [-44 + lean * 0.6, -176]], shirt, { hatch: 7 });
  if (m.vest) for (const k of [-1, 1]) g.shape([[k * 34 + lean, -230 + b], [k * 14 + lean, -236 + b], [k * 9 + lean * 0.5, -150], [k * 12, -112], [k * 37, -114], [k * 44 + lean * 0.6, -176]], m.vest, { w: 3.6, hatch: 6 });
  if (m.ties) for (const y of [-214, -186, -158, -130]) g.line([[-9 + lean * 0.5, y], [9 + lean * 0.5, y]], 4, { colour: '#d9c48c' }); else g.line([[lean, -236 + b], [2 + lean * 0.5, -176], [0, -114]], 2.6);
  g.line([[-37, -118], [0, -112], [37, -118]], 7, { colour: '#c7a872' }); g.line([[-8, -112], [-12, -92]], 5, { colour: '#c7a872' });
  if (pose === 'pull') { arm([[24 + lean, -222], [44 + lean, -186], [74 + lean * 1.6, -160]]); fist(78 + lean * 1.6, -160); }
  else if (!hang) { arm([[32, -222], [48, -176], [44, -128 + b]]); fist(44, -122 + b); arm([[-32, -222], [-56, -184], [-34, -156 + b]]); }
  turned(g, lean * 1.2, -240 + b, hang ? sway * 0.006 : pose === 'pull' ? 0.06 : -0.02, () => head(g, m, t, hang));
  if (hang) { arm([[-32, -222], [-62, -300], [-5, -384]]); arm([[32, -222], [64, -310], [6, -410]]); fist(-3, -388); fist(4, -414); }
  if (pose === 'stand') { drawThing(ctx, id, -36, -164 + b, 1, seed); fist(-34, -146 + b); }
  ctx.restore();
};
// Kept drawings, three of each so that the ink still boils. `ghost` makes him look like the water he came out of.
export const MAN = [260, 540, 470], kept = new Map(); // width, height, and how far down his feet are
export const manPicture = (id, pose, boil, ghost = 0) => {
  const k = `${id}${pose}${boil % 3}${ghost}`; if (kept.has(k)) return kept.get(k); const [w, h, feet] = MAN, [el, c] = canvas(w, h, 1.2); c.translate(w / 2, feet + 40); drawMan(c, id, boil * 0.9, 40 + boil % 3, pose);
  if (ghost) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = ghost; c.fillStyle = '#2f7f86'; c.fillRect(0, 0, el.width, el.height); } kept.set(k, el); return el;
};
export const putMan = (c, id, pose, boil, x, y, k, ghost) => { const [w, h, feet] = MAN; c.drawImage(manPicture(id, pose, boil, ghost), x - w / 2 * k, y - (feet + 40) * k, w * k, h * k); };
