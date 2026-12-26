// The pictures behind the endings, and the wall of photographs for what became of everyone.
import { Pen, INK, rng, wash, blob, box } from './paint.js';
import { W, H, canvas, glow } from './lobby.js';
import { putMan } from './men.js';

const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], pages = new Map(), page = (name, make) => { if (!pages.has(name)) { const [el, c] = canvas(W, H, 1.6); make(c); pages.set(name, el); } return pages.get(name); };
const HOTEL = [[902, 800], [914, 176], [890, 176], [902, 142], [1010, 142], [1022, 92], [1060, 58], [1100, 40], [1140, 58], [1178, 92], [1190, 142], [1298, 142], [1310, 176], [1290, 214], [1352, 214], [1352, 560], [1306, 560], [1298, 800]];
// The hotel cut out of its stormy picture, standing on `y` at size `k`, in morning light.
const hotel = (c, storm, x, y, k) => { c.save(); c.translate(x - 1100 * k, y - 800 * k); c.scale(k, k); c.beginPath(); HOTEL.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.clip(); c.drawImage(storm, 0, 0, W, H); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,220,160,.85)'; c.fillRect(860, 0, 520, 820); c.restore(); };

const morning = (storm) => page('home', (c) => {
  const r = rng(211), g = new Pen(c, 77), sky = c.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, '#6f9fb4'); sky.addColorStop(0.55, '#f0d3a0'); sky.addColorStop(1, '#f7b27c'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) wash(c, r, blob(r() * W, 40 + r() * 380, 150 + r() * 190, 18 + r() * 38), ['#fbe6c0', '#f3b994', '#a9c6cc', '#fff4dc'][i % 4], { alpha: 0.42 }); glow(c, 420, 590, 620, 'rgba(255,236,170,.85)'); c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(420, 588, 58, 0, 7); c.fill();
  c.fillStyle = '#7fa9b4'; c.fillRect(0, 602, W, 60); for (let i = 0; i < 40; i++) { const x = r() * W, y = 612 + r() * 40; g.line([[x, y], [x + 40 + r() * 60, y]], 2.4, { colour: 'rgba(255,248,220,.6)' }); }
  for (let i = 0; i < 18; i++) { const x = i * 96 - 20, h = 60 + r() * 130; if (x > 1000 && x < 1420) continue; wash(c, r, box(x, 660 - h, 62 + r() * 36, h + 14), i % 2 ? '#c89a8c' : '#a98a94', { alpha: 0.7, rough: 0.05 }); }
  const sand = c.createLinearGradient(0, 640, 0, H); sand.addColorStop(0, '#e2bd84'); sand.addColorStop(1, '#a87d58'); c.fillStyle = sand; c.fillRect(0, 650, W, H); for (let i = 0; i < 22; i++) wash(c, r, blob(r() * W, 690 + r() * 200, 160, 16), i % 3 ? '#cfa36e' : '#9fc0c0', { alpha: 0.5 }); g.line([[0, 650], [500, 654], [1000, 648], [W, 652]], 4);
  hotel(c, storm, 1230, 700, 0.78);
  for (const [x, y] of [[180, 830], [700, 868], [1080, 842], [1430, 862]]) { g.shape(blob(x, y, 34, 12, 7), '#8a6a50', { w: 3, hatch: 5 }); g.line([[x + 20, y - 8], [x + 46, y - 34]], 4); }
});
const underwater = () => page('below', (c) => {
  const r = rng(223), g = new Pen(c, 79), deep = c.createLinearGradient(0, 0, 0, H); deep.addColorStop(0, '#3d8a96'); deep.addColorStop(0.45, '#1b4a62'); deep.addColorStop(1, '#0a1a30'); c.fillStyle = deep; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) wash(c, r, blob(r() * W, r() * H, 170, 70), ['#1f5a6a', '#2c7480', '#12304a'][i % 3], { alpha: 0.32 });
  for (let i = 0; i < 6; i++) { const x = 380 + i * 170, e = c.createLinearGradient(0, 0, 0, 720); e.addColorStop(0, 'rgba(210,250,240,.26)'); e.addColorStop(1, 'rgba(210,250,240,0)'); c.fillStyle = e; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 66, 0); c.lineTo(x + 10 - i * 18, 740); c.lineTo(x - 130 - i * 18, 740); c.fill(); }
  g.shape([[-20, 812], [260, 786], [620, 806], [1000, 790], [1380, 808], [W + 20, 784], [W + 20, H + 20], [-20, H + 20]], '#2a3a48', { w: 6, hatch: 0, shade: null }); for (let i = 0; i < 34; i++) g.shape(blob(r() * W, 822 + r() * 70, 18 + r() * 34, 10 + r() * 14, 7), ['#3d5260', '#2e4152', '#4d6068'][i % 3], { w: 3, hatch: 6 });
  for (const x of [90, 210, 1370, 1500]) { const p = [[x, 820]]; for (let k = 1; k < 7; k++) p.push([x + Math.sin(k * 1.4 + x) * 24, 820 - k * 62]); g.line(p, 13, { colour: '#1d5a4c' }); }
  g.shape(quad(1240, 560, 200, 250), '#34505c', { sharp: true, w: 5, hatch: 9 }); for (const y of [600, 660, 720]) g.line([[1240, y], [1440, y + 4]], 3); g.line([[1240, 560], [1180, 640], [1160, 800]], 7); // the old wall
});
const street = (storm) => page('street', (c) => {
  const r = rng(227), g = new Pen(c, 83), sky = c.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, '#8d9aa6'); sky.addColorStop(1, '#d9cdb8'); c.fillStyle = sky; c.fillRect(0, 0, W, H); for (let i = 0; i < 22; i++) wash(c, r, blob(r() * W, r() * 360, 190, 40), ['#a9b2b8', '#7f8c9a', '#c9c4b8'][i % 3], { alpha: 0.4 });
  for (let i = 0; i < 9; i++) { const x = 560 + i * 130, h = 280 + (i * 97) % 170; g.shape(quad(x, 690 - h, 122, h), ['#8f7f78', '#a08c74', '#77808a', '#9a7a70'][i % 4], { sharp: true, w: 4.6, hatch: 9 }); for (let y = 690 - h + 34; y < 620; y += 74) for (const k of [20, 72]) g.shape(quad(x + k, y, 30, 44), '#3b4252', { sharp: true, w: 3, shade: null }); g.shape(quad(x + 42, 622, 38, 68), '#5a3f34', { sharp: true, w: 3.4, hatch: 5 }); }
  hotel(c, storm, 300, 706, 0.8); const road = c.createLinearGradient(0, 690, 0, H); road.addColorStop(0, '#77767a'); road.addColorStop(1, '#4a4a54'); c.fillStyle = road; c.fillRect(0, 690, W, H); for (let i = 0; i < 26; i++) wash(c, r, blob(r() * W, 716 + r() * 170, 120, 12), i % 2 ? '#a9b6bf' : '#5e5f68', { alpha: 0.45 }); g.line([[0, 690], [800, 694], [W, 690]], 6); for (let i = 0; i < 12; i++) g.line([[i * 150, 742], [i * 150 + 60, 744]], 3, { colour: 'rgba(235,235,225,.4)' });
  for (const x of [640, 1210]) { g.line([[x, 700], [x + 2, 470], [x + 30, 452]], 8); g.shape(quad(x + 22, 452, 26, 30), '#c9c6b8', { sharp: true, w: 3.4, shade: null }); }
});
const lantern = (c, x, y, k = 1) => { glow(c, x, y, 74 * k, 'rgba(255,214,130,.85)'); c.fillStyle = '#fff2c0'; c.fillRect(x - 6 * k, y - 9 * k, 12 * k, 17 * k); };

// `men` are the ones who came up, `left` the ones who did not, `walker` is the liftman, already drawn, facing right when flipped.
export const drawEnding = (c, how, t, still, { men, left, walker, storm, since }) => {
  const k = still ? 0 : 1, boil = Math.floor(t * 6 * k), go = still ? 1 : Math.min(1, since / 14), me = (x, y, s, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.drawImage(walker, -180, -450, 360, 470); c.restore(); };
  if (how === 'home') {
    c.drawImage(morning(storm), 0, 0, W, H); const all = [...men.slice(0, 4), 'me', ...men.slice(4)];
    all.forEach((id, i) => { const x = 1120 - i * 84 - go * 240, y = 816 + (i % 2) * 26, hop = k * Math.abs(Math.sin(t * 4 + i)) * 5; c.save(); c.translate(x, y + 2); c.transform(1, 0, 1.5, -0.22, 0, 0); c.globalAlpha = 0.24; c.fillStyle = '#4a2c30'; c.beginPath(); c.ellipse(0, -80, 24, 92, 0, 0, 7); c.fill(); c.restore(); if (id === 'me') me(x, y - hop, 0.52, false); else putMan(c, id, 'stand', boil + i, x, y - hop, 0.5); });
    for (let i = 0; i < 7; i++) { const x = (i * 260 + t * 22 * k) % 1750 - 70, y = 150 + (i * 61) % 170, f = Math.sin(t * 6 + i * 2) * 6; c.strokeStyle = '#4a4250'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 15, y - f); c.quadraticCurveTo(x - 6, y - 7, x, y); c.quadraticCurveTo(x + 6, y - 7, x + 15, y - f); c.stroke(); }
  } else if (how === 'below') {
    c.drawImage(underwater(), 0, 0, W, H); const y = 90 + go * 470, sway = Math.sin(t * 0.8 * k) * 8;
    left.concat(men).slice(0, 7).forEach((id, i, a) => { const side = i % 2 ? 1 : -1, x = 800 + side * (150 + Math.floor(i / 2) * 96), f = 826 - Math.sin(t * k + i) * 4; if (i >= left.length) return; putMan(c, id, 'stand', boil + i, x, f, 0.52); lantern(c, x + 26, f - 66); });
    c.save(); c.translate(800 + sway, y); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -150); c.lineTo(-sway, -y - 160); c.stroke(); glow(c, 0, 40, 330, 'rgba(255,200,110,.75)'); const g = new Pen(c, 40 + boil % 3); g.shape(quad(-86, -120, 172, 262), '#a5642c', { sharp: true, w: 6, hatch: 9 }); g.shape(quad(-66, -96, 132, 226), '#ffd98a', { sharp: true, w: 4, shade: null }); me(0, 122, 0.5, false); for (const x of [-60, -36, 36, 60]) g.line([[x, -96], [x, 130]], 5, { colour: '#8a5f2c' }); g.shape([[-98, -118], [-66, -156], [66, -156], [98, -118]], '#b98a3c', { w: 5, hatch: 6 }); c.restore();
    for (let i = 0; i < 26; i++) { const u = still ? (i * 0.137) % 1 : (t * (0.05 + (i % 5) * 0.012) + i * 0.137) % 1, x = 800 + Math.sin(i * 7 + t * k) * (60 + i * 22); c.strokeStyle = `rgba(215,250,245,${0.65 * (1 - u)})`; c.lineWidth = 2.2; c.beginPath(); c.arc(x, H - u * (H + 40), 3 + i % 6, 0, 7); c.stroke(); }
  } else if (how === 'street') {
    c.drawImage(street(storm), 0, 0, W, H); const f = k * Math.sin(t * 9) * 0.06; glow(c, 300, 652, 130, `rgba(255,200,110,${0.75 + f})`); c.save(); c.beginPath(); c.rect(256, 604, 88, 102); c.clip(); c.filter = 'brightness(.32)'; me(300, 706, 0.27, true); c.restore(); c.fillStyle = '#c8fff0'; for (const x of [297, 309]) { glow(c, x, 624, 16, 'rgba(127,240,220,.95)'); c.beginPath(); c.arc(x, 624, 2.6, 0, 7); c.fill(); }
    const x = 700 + go * 330; c.fillStyle = 'rgba(20,18,30,.35)'; c.beginPath(); c.ellipse(x, 842, 90, 12, 0, 0, 7); c.fill(); me(x, 838, 0.86, true);
  }
  if (how === 'street') { c.strokeStyle = 'rgba(235,240,245,.28)'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 70 * (1 - go * 0.8); i++) { const y = (i * 97 + t * 800 * k) % 940, x = (i * 211 - y * 0.2 + W) % W; c.moveTo(x, y); c.lineTo(x - 6, y + 28); } c.stroke(); }
};
// Over the lobby: the men who came up, going home through the arch; or somebody with your face, waiting at the gate.
export const homeward = (c, men, t, still, since) => men.forEach((id, i) => { const u = still ? 0.45 : Math.min(1, Math.max(0, (since - i * 0.9) / 16)), x = 880 - i * 62 - u * 190, k = 0.56 - u * 0.3, y = 742 - u * 58; c.globalAlpha = Math.min(1, (1 - u) * 3); putMan(c, id, 'stand', still ? 0 : Math.floor(t * 6) + i, x, y, k); c.globalAlpha = 1; lantern(c, x + 28 * k * 2, y - 130 * k, k * 1.6); });
export const double = (c, walker, t, still, since) => { const go = still ? 1 : 1 - (1 - Math.min(1, since / 3)) ** 3, x = 700 + 40 * go; c.save(); c.globalAlpha = go; c.translate(x, 728); c.scale(-1, 1); c.drawImage(walker, -198, -495, 396, 517); c.restore(); if (since > 5 || still) for (const dx of [-3, 34]) glow(c, x + dx, 420, 30, `rgba(127,240,220,${0.6 + 0.3 * Math.sin(t * 3 * !still)})`); c.globalAlpha = 1; };

// Photographs on the wall of the seventh floor. `kind` is alive, lost or real.
const photo = (c, { person, name, kind }) => {
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-206, -262, 436, 552); c.fillStyle = '#efe3c6'; c.fillRect(-218, -276, 436, 552); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-218, -276, 436, 552);
  c.save(); c.beginPath(); c.rect(-190, -248, 380, 430); c.clip(); const e = c.createLinearGradient(0, -248, 0, 182), [a, b] = kind === 'lost' ? ['#31485a', '#17222e'] : kind === 'real' ? ['#d9e2d0', '#8fae9c'] : ['#ffe3a6', '#e09a5c']; e.addColorStop(0, a); e.addColorStop(1, b); c.fillStyle = e; c.fillRect(-190, -248, 380, 430); if (kind !== 'lost') glow(c, 90, -190, 260, 'rgba(255,250,215,.7)', 'soft-light');
  if (kind === 'lost') c.filter = 'grayscale(.75) brightness(.75)'; person(0, 176, 0.92); c.filter = 'none'; if (kind === 'lost') { c.strokeStyle = 'rgba(200,225,240,.35)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 30; i++) { const x = -190 + (i * 53) % 380, y = -248 + (i * 97) % 430; c.moveTo(x, y); c.lineTo(x - 5, y + 24); } c.stroke(); } c.restore(); c.lineWidth = 4; c.strokeRect(-190, -248, 380, 430);
  c.fillStyle = INK; c.font = '46px Almendra, serif'; c.textAlign = 'center'; c.fillText(name, 0, 244); c.beginPath(); c.arc(0, -262, 12, 0, 7); c.fill(); c.fillStyle = '#a3262f'; c.beginPath(); c.arc(-1, -264, 8.5, 0, 7); c.fill();
};
// The ones already spoken of hang small on the wall, and `now` drops in front of them.
export const drawPhotos = (c, hung, now, wall, still, since) => {
  c.drawImage(wall, 0, 0, W, H); c.fillStyle = 'rgba(24,14,12,.4)'; c.fillRect(0, 0, W, H); if (!now) glow(c, 800, 90, 700, 'rgba(255,214,150,.4)');
  hung.forEach((x, i) => { c.save(); c.translate(504 + (i % 5) * 148, 262 + Math.floor(i / 5) * 212); c.rotate(((i * 37) % 9 - 4) * 0.012); c.scale(0.32, 0.32); photo(c, x); c.restore(); });
  if (!now) return; const u = still ? 1 : 1 - (1 - Math.min(1, since / 0.7)) ** 3; c.fillStyle = `rgba(6,8,16,${0.45 * u})`; c.fillRect(0, 0, W, H); c.save(); c.translate(800, 380 - (1 - u) * 620); c.rotate(-0.035 + (1 - u) * 0.3); photo(c, now); c.restore();
};
