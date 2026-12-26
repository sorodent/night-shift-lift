import { Pen, INK, rng, wash, blob, box } from './paint.js';

export const W = 1600, H = 900, WATER = 700, DETAIL = 1.6;
export const canvas = (w, h, scale) => {
  const el = document.createElement('canvas'); el.width = w * scale; el.height = h * scale;
  const c = el.getContext('2d'); c.scale(scale, scale);
  return [el, c];
};
const glow = (c, x, y, r, colour, mode = 'screen') => {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
};

// Grain that watercolour leaves in the hollows of the paper.
export const paper = () => {
  const [el, c] = canvas(400, 400, 1), img = c.createImageData(400, 400), r = rng(5), n = new Float32Array(160000).map(() => r());
  for (let y = 0; y < 400; y++) for (let x = 0; x < 400; x++) {
    let v = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) v += n[((y + j) % 400) * 400 + (x + i) % 400] / 9;
    const i = (y * 400 + x) * 4, k = 128 + (v - 0.5) * 130 + (n[y * 400 + x] - 0.5) * 26; img.data[i] = img.data[i + 1] = img.data[i + 2] = k; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0); return el;
};

const ARCH = [[430, 760], [430, 380], [448, 280], [510, 190], [605, 136], [700, 118], [795, 136], [890, 190], [952, 280], [970, 380], [970, 760]];
const grown = (k) => ARCH.map(([x, y]) => [700 + (x - 700) * (1 + k / 270), y > 700 ? y : 440 + (y - 440) * (1 + k / 320)]);

export const street = () => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(11), g = new Pen(c, 3);
  const sky = c.createLinearGradient(0, 80, 0, 760); sky.addColorStop(0, '#16314a'); sky.addColorStop(0.5, '#3f7f8a'); sky.addColorStop(1, '#a9cdb4'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) wash(c, r, blob(380 + r() * 640, 120 + r() * 260, 90 + r() * 120, 30 + r() * 46), i % 3 ? '#173049' : '#6fb0ae', { alpha: 0.42 });
  glow(c, 730, 330, 330, 'rgba(214,240,200,.75)'); wash(c, r, blob(752, 262, 46, 46, 40), '#f4f3d3', { alpha: 0.9, rough: 0.3 });
  const block = (x, w, top, colour, alpha, lit) => {
    wash(c, r, box(x, top, w, 780 - top), colour, { alpha, rough: 0.05 });
    for (let y = top + 26; y < 640; y += 36) for (let k = x + 13; k < x + w - 16; k += 25) if (r() < 0.75) { const on = r() < lit; wash(c, r, box(k, y, 11, 17), on ? '#ffd583' : '#12303e', { alpha: on ? 0.95 : 0.4, layers: 5, rough: 0.12 }); if (on) glow(c, k + 5, y + 8, 34, 'rgba(255,180,80,.4)'); }
  };
  for (const [x, w, top] of [[405, 90, 330], [505, 70, 410], [585, 95, 372], [700, 60, 440], [775, 100, 392], [890, 105, 320]]) block(x, w, top, '#5d9a9d', 0.6, 0.04);
  wash(c, r, box(380, 560, 640, 220), '#b8d8bd', { alpha: 0.4 });
  for (const [x, w, top] of [[395, 112, 250], [885, 120, 210]]) block(x, w, top, '#204a5a', 0.86, 0.12);
  for (const [x, y] of [[395, 246], [885, 206]]) { g.line([[x + 20, y], [x + 20, y - 50]], 3, { colour: '#173c4b' }); g.line([[x + 4, y - 40], [x + 38, y - 44]], 3, { colour: '#173c4b' }); g.line([[x + 8, y - 28], [x + 34, y - 31]], 3, { colour: '#173c4b' }); }
  // a drowned bus and a lamp-post
  g.line([[842, 700], [838, 520], [828, 446], [792, 430]], 8, { colour: '#173c4b' }); glow(c, 790, 442, 120, 'rgba(255,214,130,.95)'); g.dot(790, 440, 9, 7, '#fff3c9');
  g.shape([[512, 700], [510, 622], [524, 606], [664, 618], [678, 634], [676, 712]], '#7d3b35', { sharp: true, shade: [10, -8], w: 3.5 });
  for (let i = 0; i < 5; i++) g.shape([[522 + i * 30, 628 + i * 2], [545 + i * 30, 630 + i * 2], [545 + i * 30, 656 + i * 2], [522 + i * 30, 654 + i * 2]], '#183340', { sharp: true, w: 2.5, shade: null });
  for (const [x, y, x2, y2] of [[420, 300, 980, 270], [420, 336, 980, 318]]) g.line([[x, y], [700, y + 74], [x2, y2]], 2.2, { colour: '#173c4b' });
  for (const [x, y] of [[560, 366], [592, 373], [842, 361]]) { // crows
    g.shape([[x - 16, y - 2], [x - 4, y - 22], [x + 6, y - 32], [x + 15, y - 29], [x + 25, y - 24], [x + 14, y - 21], [x + 9, y - 6], [x - 4, y]], '#122c38', { shade: null, w: 2, sharp: true }); g.dot(x + 11, y - 27, 1.6, 1.6, '#e9f3d8');
  }
  wash(c, r, box(380, 672, 640, 110), '#2d6470', { alpha: 0.75, rough: 0.05 }); for (let i = 0; i < 22; i++) { const x = 440 + r() * 480, y = 690 + r() * 50; g.line([[x, y], [x + 26 + r() * 50, y + 1]], 2.4, { colour: '#c9e6c9' }); }
  return el;
};

export const lobby = () => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(23), g = new Pen(c, 9);
  c.fillStyle = '#3d3148'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) wash(c, r, blob(r() * W, r() * 700, 80 + r() * 170, 60 + r() * 120), ['#5b4459', '#2c2740', '#75535a', '#33405a', '#8a6455'][i % 5], { alpha: 0.4 });
  glow(c, 1300, 420, 620, 'rgba(240,150,60,.62)'); glow(c, 700, 480, 560, 'rgba(90,170,175,.42)');
  for (const [x, y, s] of [[180, 250, 60], [330, 480, 40], [1050, 210, 46], [90, 520, 50], [1545, 300, 44]]) { // fallen plaster over brick
    const p = blob(x, y, s * 1.25, s, 8).map(([a, b]) => [a + (r() - 0.5) * s * 0.7, b + (r() - 0.5) * s * 0.7]);
    g.shape(p, '#80463c', { w: 3, shade: [7, 7], hatch: 7, inside: () => { for (let j = -5; j < 6; j++) { g.line([[x - 100, y + j * 15], [x + 100, y + j * 15]], 2); for (let k = -4; k < 5; k++) g.line([[x + k * 32 + (j & 1) * 16, y + j * 15], [x + k * 32 + (j & 1) * 16, y + j * 15 + 15]], 2); } } });
  }
  for (let i = 0; i < 20; i++) { let x = r() * W, y = r() * 480; const p = [[x, y]]; for (let k = 0; k < 5; k++) p.push([x += (r() - 0.5) * 40, y += r() * 32]); g.line(p, 2.2); }
  // tiled skirting
  c.fillStyle = 'rgba(28,54,66,.72)'; c.fillRect(0, 590, W, 200);
  for (let x = -10; x < W; x += 50) for (const y of [604, 654, 704]) { wash(c, r, box(x + 3, y + 3, 44, 44), ['#3c7272', '#305a66', '#54867a', '#2b4c5c'][Math.floor(r() * 4)], { alpha: 0.62, layers: 5, rough: 0.05 }); if (r() < 0.93) g.line([[x + 25, y + 9], [x + 41, y + 25], [x + 25, y + 41], [x + 9, y + 25]], 2.2, { closed: true, sharp: true, colour: '#d2b06a' }); }
  g.line([[0, 594], [800, 597], [W, 593]], 7); g.line([[0, 582], [800, 584], [W, 581]], 3.5);
  // letterboxes: there is none for 7
  [9, 8, 6, 5, 4, 3, 2, 1].forEach((n, i) => {
    const x = 116 + (i % 2) * 88, y = 330 + Math.floor(i / 2) * 58;
    g.shape([[x, y], [x + 78, y + 1], [x + 77, y + 50], [x + 1, y + 49]], ['#6b3f33', '#3f5a55', '#735b33'][i % 3], { sharp: true, w: 3.6, shade: [6, -5], hatch: 6 });
    g.line([[x + 16, y + 14], [x + 60, y + 14]], 4.5); c.fillStyle = '#ecd9a8'; c.font = '25px Almendra'; c.textAlign = 'center'; c.fillText(n, x + 39, y + 41);
  });
  g.shape([[150, 332], [170, 290], [184, 298], [178, 334]], '#d8cdb0', { sharp: true, w: 2.6, shade: null });
  // the way out
  c.save(); c.globalCompositeOperation = 'destination-out'; g.trace([...ARCH], true); c.fill(); c.restore();
  const stones = grown(44);
  for (let i = 0; i < ARCH.length - 1; i++) g.shape([ARCH[i], ARCH[i + 1], stones[i + 1], stones[i]], i % 2 ? '#7f6558' : '#91705a', { sharp: true, w: 3.6, shade: i < 5 ? [-9, 6] : [9, 6], hatch: 7 });
  g.shape([[668, 136], [676, 62], [726, 62], [734, 136]], '#a8845a', { sharp: true, hatch: 7 }); g.dot(701, 96, 15); g.dot(701, 96, 12, 12, '#e7c878'); g.dot(696, 95, 3); g.dot(707, 95, 3);
  g.line(ARCH, 7);
  // broken doors
  g.shape([[430, 762], [432, 330], [474, 372], [476, 762]], '#3f5a4c', { sharp: true, hatch: 7 }); for (const y of [420, 540, 650]) g.line([[440, y], [468, y + 12], [468, y + 86], [441, y + 80]], 3, { closed: true, sharp: true });
  g.shape([[970, 762], [968, 440], [930, 484], [936, 762]], '#3f5a4c', { sharp: true, hatch: 7, shade: [-10, 0] }); g.line([[942, 560], [962, 548], [962, 690], [943, 690]], 3, { closed: true, sharp: true });
  // stopped clock
  g.line([[1050, 300], [1050, 340]], 4); g.dot(1052, 392, 47); g.dot(1052, 392, 42, 42, '#a8843f'); g.dot(1052, 392, 34, 34, INK); g.dot(1052, 392, 32, 32, '#e6d8b2'); for (let i = 0; i < 12; i++) g.line([[1052 + Math.cos(i * Math.PI / 6) * 24, 392 + Math.sin(i * Math.PI / 6) * 24], [1052 + Math.cos(i * Math.PI / 6) * 29, 392 + Math.sin(i * Math.PI / 6) * 29]], 2.6); g.line([[1052, 392], [1040, 379]], 5); g.line([[1052, 392], [1060, 368]], 3.5);
  glow(c, 0, 0, 760, 'rgba(12,8,24,.85)', 'multiply');
  return el;
};

export const cage = () => {
  const [back, b] = canvas(W, H, DETAIL), [front, f] = canvas(W, H, DETAIL), r = rng(31), g = new Pen(b, 15), k = new Pen(f, 17), brass = '#b98a3c';
  g.shape([[1136, 762], [1136, 236], [1494, 236], [1494, 762]], '#5a2f26', { sharp: true, shade: null });
  b.save(); b.beginPath(); b.rect(1140, 240, 350, 520); b.clip();
  for (let i = 0; i < 16; i++) wash(b, r, blob(1160 + r() * 310, 250 + r() * 480, 90, 80), ['#7d4327', '#a5642c', '#43212a'][i % 3], { alpha: 0.45 });
  for (let x = 1136; x < 1500; x += 45) g.line([[x, 240], [x + 2, 480], [x, 760]], 3);
  g.line([[1136, 566], [1494, 566]], 5);
  glow(b, 1310, 330, 330, 'rgba(255,190,90,.95)'); glow(b, 1310, 316, 110, 'rgba(255,240,190,.9)');
  b.restore();
  g.line([[1310, 238], [1311, 290]], 3); g.shape([[1284, 304], [1300, 288], [1322, 288], [1338, 304]], '#355349', { w: 3.4, hatch: 0 }); g.dot(1311, 312, 11, 12, '#fffbe0');
  // floor buttons: the gap is where 7 should be
  g.shape([[1430, 398], [1476, 398], [1476, 556], [1430, 556]], brass, { sharp: true, shade: [6, -4], hatch: 7 });
  for (let i = 0; i < 10; i++) if (i !== 7) g.dot(1443 + (i % 2) * 20, 542 - Math.floor(i / 2) * 32, 6.5); else { g.line([[1456, 440], [1470, 452]], 2.4); g.line([[1457, 453], [1469, 440]], 2.4); }

  for (const x of [1122, 1490]) k.shape([[x, 770], [x, 200], [x + 26, 200], [x + 26, 770]], brass, { sharp: true, shade: [10, 0], hatch: 6 });
  k.shape([[1106, 204], [1106, 172], [1532, 172], [1532, 204], [1500, 240], [1138, 240]], brass, { sharp: true, shade: [0, -14], hatch: 7 });
  k.shape([[1190, 172], [1200, 110], [1250, 62], [1318, 42], [1388, 62], [1438, 110], [1448, 172]], '#8f6a35', { hatch: 8 });
  k.shape([[1216, 166], [1230, 112], [1272, 78], [1318, 66], [1366, 78], [1408, 112], [1420, 166]], '#e8d7a8', { w: 3.5, shade: [0, 8], hatch: 0 });
  f.fillStyle = INK; f.font = '22px Almendra'; f.textAlign = 'center';
  ['0', '1', '2', '3', '4', '5', '6', '', '8', '9'].forEach((n, i) => { const a = Math.PI * (1 + (i + 0.5) / 10); f.fillText(n, 1318 + Math.cos(a) * 80, 164 + Math.sin(a) * 76); });
  k.line([[1318, 164], [1272, 148]], 6, { colour: '#8e2430' }); k.dot(1318, 164, 9);
  for (const x of [1292, 1344]) k.line([[x, 50], [x + 1, 0]], 5);
  // the gate, folded back to both sides
  const fold = (x, n, step) => { for (let i = 0; i <= n; i++) k.limb([[x + i * step, 244], [x + i * step, 760]], 3.5, brass); for (let i = 0; i < n; i++) for (let y = 250; y < 740; y += 52) { k.line([[x + i * step, y], [x + (i + 1) * step, y + 52]], 3.6); k.line([[x + (i + 1) * step, y], [x + i * step, y + 52]], 3.6); } };
  fold(1158, 3, 13); fold(1458, 2, 13);
  glow(f, 1310, 330, 420, 'rgba(255,170,70,.30)', 'source-atop');
  return [back, front];
};

export const foreground = () => {
  const [el, c] = canvas(W + 200, H + 120, 1), g = new Pen(c, 21), dark = '#0c0f18';
  c.translate(100, 60);
  g.shape([[-110, -70], [-110, 970], [66, 970], [42, 700], [58, 420], [36, 190], [96, 30], [230, -20], [250, -70]], dark, { shade: null });
  for (const [x, y, s] of [[40, 760, 1], [70, 800, 1.2], [1590, 800, -1.1], [1550, 830, -0.8]]) for (let i = 0; i < 6; i++) { const a = -0.15 - i * 0.27, l = 190 - i * 14; const tx = x + Math.cos(a) * l * s, ty = y + Math.sin(a) * l * Math.abs(s); g.shape([[x, y + 70], [x + (tx - x) * 0.5 - 12, y + (ty - y) * 0.65 - 10], [tx, ty], [x + (tx - x) * 0.6 + 12, y + (ty - y) * 0.5 + 14]], dark, { shade: null, w: 2 }); }
  g.line([[150, -30], [210, 80], [330, 64], [420, -30]], 7, { colour: dark }); g.line([[1000, -30], [1040, 40], [1100, 10], [1120, -30]], 6, { colour: dark });
  return el;
};
export { glow };

// The building by day, cut open. Each floor has a room either side of the lift.
export const SPOTS = [[470, 1], [1130, -1]], base = (floor) => 958 - floor * 170;
export const house = () => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(41), g = new Pen(c, 27);
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6d7f94'); sky.addColorStop(0.6, '#b9b3a4'); sky.addColorStop(1, '#d9b48c'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) wash(c, r, blob(r() * W, r() * 420, 120 + r() * 170, 34 + r() * 50), i % 3 ? '#5b6a82' : '#d8c9b2', { alpha: 0.4 });
  for (const [x, w, top] of [[-10, 90, 420], [70, 80, 560], [150, 90, 480], [1400, 80, 500], [1470, 70, 380], [1530, 90, 590]]) wash(c, r, box(x, top, w, 500), '#6a8590', { alpha: 0.65, rough: 0.05 });
  g.shape([[196, 940], [204, -30], [1396, -30], [1404, 940]], '#8a5f55', { sharp: true, w: 6, shade: [22, 0], hatch: 10 });
  const papers = ['#4f7a74', '#8a6a3c', '#6a4a68', '#9a5442', '#40566e'];
  for (let f = 0; f <= 5; f++) for (const [x, side] of SPOTS) {
    const y = base(f) - 6, l = x - 236, w = 472, top = y - 150;
    g.shape([[l, top], [l + w, top], [l + w, y], [l, y]], papers[f % 5], { sharp: true, w: 5, shade: [12, 12], hatch: 8, inside: () => {
      for (let i = 0; i < 5; i++) wash(c, r, blob(l + r() * w, top + r() * 150, 90, 50), i % 2 ? '#2c2740' : '#e0b070', { alpha: 0.25 });
      for (let k = l + 12; k < l + w; k += 26) g.line([[k, top], [k + 1, y]], 1.6, { colour: 'rgba(20,14,30,.4)' });
      c.fillStyle = '#5a3a2c'; c.fillRect(l, y - 11, w, 12); g.line([[l, y - 12], [l + w, y - 11]], 3);
    } });
    const wx = x - side * 165; // window, bed and a picture
    g.shape([[wx - 34, top + 24], [wx + 34, top + 24], [wx + 34, top + 96], [wx - 34, top + 96]], '#a9c4bf', { sharp: true, w: 5, shade: [7, 7], hatch: 0 }); g.line([[wx, top + 24], [wx, top + 96]], 3.4); g.line([[wx - 34, top + 60], [wx + 34, top + 60]], 3.4);
    const bx = x + side * 140; g.shape([[bx - 66, y - 40], [bx + 66, y - 40], [bx + 66, y - 16], [bx - 66, y - 16]], ['#b8a98a', '#93a5a4', '#b98a7a'][f % 3], { sharp: true, w: 4, hatch: 6, shade: [8, -8] });
    g.line([[bx - side * -66, y - 74], [bx + side * 66, y - 2]], 7); g.line([[bx - side * 66, y - 50], [bx - side * 66, y - 2]], 7); g.shape([[bx + side * 58, y - 42], [bx + side * 24, y - 42], [bx + side * 26, y - 56], [bx + side * 56, y - 56]], '#e4d9bd', { w: 3.4, shade: null });
    g.shape([[bx - 20, top + 28], [bx + 18, top + 32], [bx + 15, top + 66], [bx - 22, top + 62]], '#c9b47e', { sharp: true, w: 3.6, shade: [4, 4], hatch: 5 });
    if (f === 5) { c.save(); g.trace([[l, top], [l + w, top], [l + w, y], [l, y]], true); c.fillStyle = 'rgba(10,10,22,.78)'; c.fill(); c.restore(); for (const k of [-90, 0, 90]) g.line([[x + k - 60, top + 40], [x + k + 60, top + 120]], 12, { colour: '#5a3f2e' }); }
  }
  // shaft
  g.shape([[728, 940], [728, -30], [872, -30], [872, 940]], '#2b2029', { sharp: true, w: 6, shade: null });
  for (let y = -10; y < 940; y += 34) { g.line([[732, y], [800, y + 34], [868, y]], 2.4, { colour: '#6d5330', sharp: true }); }
  for (let f = 1; f <= 5; f++) { g.dot(800, base(f) - 132, 20); g.dot(800, base(f) - 132, 16, 16, '#e7c878'); c.fillStyle = INK; c.font = '25px Almendra'; c.textAlign = 'center'; c.fillText(f, 800, base(f) - 123); }
  return el;
};

// A landing upstairs. `seventh` is the one that is not on the dial.
export const corridor = (seventh) => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(seventh ? 57 : 53), g = new Pen(c, 33), P = seventh ? ['#1f3a44', '#16242f', '#2f5a5c', '#0f1822'] : ['#5b6b52', '#7d7a4c', '#3c4c4a', '#8a6a4a'];
  c.fillStyle = P[0]; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 44; i++) wash(c, r, blob(r() * W, r() * 760, 90 + r() * 170, 60 + r() * 130), P[i % 4], { alpha: 0.42 });
  for (let x = 14; x < W; x += 46) { g.line([[x, 0], [x + 2, 300], [x, 620]], 2.2, { colour: 'rgba(18,14,28,.4)' }); for (let y = 40 + (x % 92 < 46 ? 0 : 40); y < 600; y += 80) g.dot(x + 23, y, 5, 8, seventh ? 'rgba(130,200,190,.16)' : 'rgba(235,205,130,.28)'); }
  c.fillStyle = seventh ? '#10202a' : '#4a3328'; c.fillRect(0, 610, W, 110); g.line([[0, 612], [800, 609], [W, 612]], 7); for (let x = 30; x < W; x += 118) g.shape([[x, 632], [x + 92, 632], [x + 92, 700], [x, 700]], seventh ? '#18303a' : '#5d4030', { sharp: true, w: 3.4, shade: [6, 6], hatch: 6 });
  const wood = seventh ? '#21434a' : '#6d4a34';
  for (const x of [190, 1160]) {
    g.shape([[x - 24, 720], [x - 24, 196], [x + 264, 196], [x + 264, 720]], seventh ? '#152832' : '#4b3226', { sharp: true, hatch: 8 }); g.shape([[x, 720], [x, 224], [x + 240, 224], [x + 240, 720]], wood, { sharp: true, hatch: 8, shade: [16, 10] });
    for (const [a, b, h] of [[24, 256, 160], [132, 256, 160], [24, 450, 220], [132, 450, 220]]) g.shape([[x + a, b], [x + a + 84, b], [x + a + 84, b + h], [x + a, b + h]], wood, { sharp: true, w: 3.4, shade: [8, 8], hatch: 6 });
    g.dot(x + 214, 470, 12); g.dot(x + 214, 470, 8, 8, '#c79a4a');
  }
  g.shape([[0, 720], [W, 720], [W, H], [0, H]], seventh ? '#132a33' : '#7a5a45', { sharp: true, hatch: 0, shade: null }); for (let i = -9; i < 26; i++) g.line([[i * 100, 720], [i * 160 - 480, H]], 3); for (const y of [752, 806]) g.line([[0, y], [800, y + 3], [W, y]], 3);
  if (!seventh) for (let i = 0; i < 9; i++) wash(c, r, blob(260 + r() * 1080, 790 + r() * 60, 70, 12), '#243b46', { alpha: 0.4 });
  g.line([[800, 0], [801, 84]], 4); g.shape([[752, 116], [778, 84], [824, 84], [850, 116]], '#355349', { hatch: 0 }); g.dot(801, 122, 14, 14, seventh ? '#c9fff0' : '#fff6d2');
  glow(c, 801, 130, 720, seventh ? 'rgba(90,220,205,.42)' : 'rgba(255,196,100,.62)'); glow(c, 801, 124, 170, seventh ? 'rgba(200,255,240,.8)' : 'rgba(255,236,180,.85)');
  return el;
};

// The hotel in the storm, from the water. Count the rows of windows.
export const ROWS = Array.from({ length: 10 }, (_, i) => 696 - i * 54);
export const outside = () => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(71), g = new Pen(c, 47);
  const sky = c.createLinearGradient(0, 0, 0, 760); sky.addColorStop(0, '#1a1838'); sky.addColorStop(0.45, '#4a3a68'); sky.addColorStop(0.8, '#b0607a'); sky.addColorStop(1, '#e8a070'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) { const y = r() * 460; wash(c, r, blob(r() * W, y, 150 + r() * 200, 26 + r() * 56), y < 220 ? ['#141430', '#2c2650', '#3a2f5c'][i % 3] : ['#6c4672', '#c8788a', '#40386a'][i % 3], { alpha: 0.46 }); }
  glow(c, 470, 560, 460, 'rgba(255,170,110,.55)');
  for (let i = 0; i < 26; i++) { const x = i * 66 - 20, h = 60 + r() * 150; if (x > 860 && x < 1330) continue; wash(c, r, box(x, 730 - h, 50 + r() * 34, h + 40), i % 2 ? '#5a4470' : '#473a66', { alpha: 0.75, rough: 0.05 }); if (r() < 0.4) wash(c, r, box(x + 16, 742 - h, 7, 10), '#ffd08a', { alpha: 0.9, layers: 4, rough: 0.1 }); }
  // the hotel
  g.shape([[902, 800], [914, 170], [1286, 170], [1298, 800]], '#8c5560', { sharp: true, w: 6, shade: [46, 0], hatch: 11, inside: () => { for (let i = 0; i < 22; i++) wash(c, r, blob(920 + r() * 360, 180 + r() * 600, 60, 46), ['#a86a62', '#6a3f58', '#b98068'][i % 3], { alpha: 0.35 }); } });
  g.shape([[890, 176], [902, 142], [1298, 142], [1310, 176]], '#6a3f4c', { sharp: true, w: 5, hatch: 7 });
  g.shape([[1010, 142], [1022, 92], [1060, 58], [1100, 40], [1140, 58], [1178, 92], [1190, 142]], '#7c4a50', { w: 5, hatch: 7 }); g.dot(1100, 100, 25); g.dot(1100, 100, 20, 20, '#ffe2a0'); g.line([[1100, 100], [1100, 86]], 4); g.line([[1100, 100], [1110, 106]], 4);
  g.line([[1100, 40], [1101, 4]], 4); g.shape([[1101, 6], [1140, 14], [1132, 24], [1101, 28]], '#8e2430', { sharp: true, w: 3, shade: null });
  ROWS.forEach((y, i) => {
    for (let k = 0; k < 6; k++) {
      const x = 942 + k * 56 + (k > 2 ? 10 : 0), seven = i === 7, on = !seven && i > 0 && i < 5 && r() < 0.62;
      g.shape([[x, y], [x + 1, y - 26], [x + 13, y - 34], [x + 26, y - 26], [x + 27, y]], seven ? '#0f3f46' : on ? '#ffcf78' : '#2a2140', { w: 3.2, shade: on || seven ? null : [5, 5], hatch: 0 }); g.line([[x + 13, y - 32], [x + 13, y]], 2.2); g.line([[x - 4, y + 4], [x + 31, y + 4]], 4);
      if (on) glow(c, x + 13, y - 14, 46, 'rgba(255,180,80,.55)'); if (seven) glow(c, x + 13, y - 14, 40, 'rgba(90,235,215,.35)');
      if (i > 4 && !seven) { g.line([[x - 2, y - 6], [x + 30, y - 24]], 4.5, { colour: '#4a2f2c' }); g.line([[x - 2, y - 22], [x + 30, y - 8]], 4.5, { colour: '#4a2f2c' }); }
    }
  });
  // the sign runs down the corner
  g.shape([[1306, 214], [1352, 214], [1352, 560], [1306, 560]], '#3a2338', { sharp: true, w: 5, hatch: 0, shade: [6, 0] }); for (const y of [250, 520]) g.line([[1290, y], [1308, y]], 6);
  c.font = '46px Almendra'; c.textAlign = 'center'; [...'HOTEL'].forEach((ch, i) => { c.fillStyle = i === 3 ? '#7c5a5c' : '#ffb46a'; c.fillText(ch, 1329, 270 + i * 62); if (i !== 3) glow(c, 1329, 255 + i * 62, 62, 'rgba(255,120,70,.55)'); });
  g.shape([[1010, 800], [1010, 716], [1034, 690], [1100, 680], [1166, 690], [1190, 716], [1190, 800]], '#ffcf78', { w: 5.5, shade: null }); glow(c, 1100, 730, 190, 'rgba(255,190,90,.8)'); for (const x of [1056, 1100, 1144]) g.line([[x, 684], [x, 800]], 4); g.shape([[980, 676], [1100, 652], [1220, 676], [1212, 694], [1100, 674], [988, 694]], '#8e2430', { w: 4.5, hatch: 5 });
  return el;
};
// What the sea carries past, drawn over the moving water.
export const flotsam = () => {
  const [el, c] = canvas(W, H, 1.2), g = new Pen(c, 51);
  g.shape([[610, 812], [616, 768], [630, 758], [772, 762], [790, 776], [792, 816]], '#a03a3a', { sharp: true, hatch: 7, shade: [9, -7] }); for (let i = 0; i < 4; i++) g.shape([[630 + i * 38, 778], [658 + i * 38, 779], [658 + i * 38, 800], [630 + i * 38, 799]], '#241a38', { sharp: true, w: 3, shade: null });
  g.shape([[470, 860], [500, 846], [610, 852], [634, 868], [600, 884], [496, 880]], '#5a3a2c', { hatch: 6 }); g.line([[548, 850], [550, 780]], 5); g.shape([[552, 784], [598, 834], [552, 838]], '#d8cdb0', { sharp: true, w: 4, hatch: 6 });
  g.line([[1436, 830], [1430, 640], [1420, 600], [1386, 588]], 8); g.dot(1382, 596, 10, 8, '#ffe9b0'); glow(c, 1382, 598, 90, 'rgba(255,214,130,.9)');
  return el;
};

// The seven islands, before anybody filled in the sea.
export const islands = () => {
  const [el, c] = canvas(W, H, DETAIL), r = rng(83), g = new Pen(c, 61);
  c.fillStyle = '#d9c391'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) wash(c, r, blob(r() * W, r() * H, 130 + r() * 130, 80 + r() * 90), ['#e6d5a8', '#c7a970', '#cdb27c', '#b7946a'][i % 4], { alpha: 0.4 });
  for (let i = 0; i < 26; i++) wash(c, r, blob(300 + r() * 1000, r() * H, 170, 100), i % 2 ? '#6fa3a0' : '#4f8a92', { alpha: 0.34 });
  const spots = [[800, 760, 66, 92], [752, 636, 44, 50], [812, 530, 86, 70], [716, 430, 62, 78], [872, 392, 58, 62], [760, 268, 84, 74], [866, 158, 72, 62]];
  spots.forEach(([x, y, a, b], i) => {
    for (let k = 3; k > 0; k--) g.line(blob(x, y, a + k * 13, b + k * 13, 11), 2, { closed: true, colour: 'rgba(30,62,80,.55)', wobble: 3 });
    g.shape(blob(x, y, a, b, 9).map(([p, q]) => [p + (r() - 0.5) * 26, q + (r() - 0.5) * 26]), ['#a8a75e', '#b58d52', '#8d9c5a'][i % 3], { w: 5, hatch: 8, shade: [10, -8] });
    for (let k = 0; k < 3; k++) { const px = x - a * 0.4 + k * a * 0.4, py = y + (k % 2) * 16; g.line([[px, py + 12], [px + 3, py - 14]], 3.4); for (const m of [-1, 0, 1]) g.line([[px + 3, py - 14], [px + 3 + m * 10, py - 20], [px + 3 + m * 16, py - 11]], 2.6, { colour: '#3c5a35' }); }
  });
  for (let i = 0; i < 6; i++) { const [a, b] = [spots[i], spots[i + 1]]; for (let k = 1; k < 12; k++) { const u = k / 12; g.dot(a[0] + (b[0] - a[0]) * u + (r() - 0.5) * 34, a[1] + (b[1] - a[1]) * u, 6 + r() * 5, 5 + r() * 3, '#6d5a4a'); } }
  g.line([[784, 742], [816, 776]], 7, { colour: '#a3262f' }); g.line([[816, 742], [784, 776]], 7, { colour: '#a3262f' });
  for (const [x, y] of [[420, 300], [1180, 640], [1120, 210], [480, 690]]) for (let k = 0; k < 3; k++) g.line([[x + k * 16, y + k * 20], [x + 26 + k * 16, y - 10 + k * 20], [x + 52 + k * 16, y + k * 20], [x + 78 + k * 16, y - 10 + k * 20]], 3, { colour: '#27566a' });
  g.dot(1240, 380, 62); g.dot(1240, 380, 57, 57, '#e6d5a8'); g.shape([[1240, 306], [1254, 380], [1240, 454], [1226, 380]], '#a3262f', { sharp: true, w: 3.4, shade: [7, 0], hatch: 0 }); g.shape([[1166, 380], [1240, 368], [1314, 380], [1240, 392]], '#e6d5a8', { sharp: true, w: 3.4, shade: null });
  // something large under the water, drawn by a careful hand
  g.line([[330, 520], [420, 470], [520, 520], [600, 590], [640, 560]], 9, { colour: '#27465a' }); for (let k = 0; k < 6; k++) g.line([[370 + k * 40, 500 + k * 10], [380 + k * 40, 462 + k * 12]], 4, { colour: '#27465a' }); g.dot(352, 508, 5, 5, '#e6d5a8');
  c.fillStyle = 'rgba(60,34,20,.22)'; for (const x of [533, 1066]) c.fillRect(x, 0, 5, H); c.fillRect(0, 450, W, 5);
  return el;
};
