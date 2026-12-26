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
