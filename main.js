import { VISITORS, drawVisitor, drawOperator } from './people.js';
import { W, H, WATER, DETAIL, canvas, street, lobby, cage, foreground, paper, glow } from './lobby.js';
import { rng } from './paint.js';

const $ = (id) => document.getElementById(id), view = $('view'), ctx = view.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
await document.fonts.load('20px Almendra');

const far = street(), wall = lobby(), [cageBack, cageFront] = cage(), near = foreground(), grain = paper();
const PW = 440, PH = 560, SHARP = 2.6, FEET = 500;
const [person, pc] = canvas(PW, PH, SHARP), [truth, tc] = canvas(PW, PH, 1.4), [man, mc] = canvas(260, 440, SHARP);
const [scene, sc] = canvas(W, H, 0.6); // what the water reflects
const VX = 700, r = rng(77);
const rain = Array.from({ length: 150 }, () => ({ x: 400 + r() * 640, y: r() * 760, v: 900 + r() * 700, l: 16 + r() * 34 }));
const motes = Array.from({ length: 34 }, () => ({ x: 460 + r() * 980, y: 160 + r() * 560, p: r() * 7, s: 1 + r() * 2.6 }));

let who = 0, impostor = false, close = false, zoom = 0, scale = 1, entered = 0, lastBoil = -1, mouse = [0, 0], cam = [0, 0], before = 0;

const tint = (c, w, h) => { // street light from the left, lamp light from the right
  c.save(); c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(70,150,170,.34)'); g.addColorStop(0.5, 'rgba(50,40,90,.10)'); g.addColorStop(1, 'rgba(255,160,60,.30)');
  c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
};
const pose = (c, w, h, x, y, draw) => { c.clearRect(0, 0, w, h); c.save(); c.translate(x, y); draw(); c.restore(); };
const redraw = (t, boil) => {
  const v = VISITORS[who], seed = 40 + boil % 3;
  pose(pc, PW, PH, PW / 2, FEET, () => drawVisitor(pc, v, t, impostor ? 'wrong' : 'human', seed)); tint(pc, PW, PH);
  pose(tc, PW, PH, PW / 2, FEET, () => drawVisitor(tc, v, t, impostor ? 'true' : 'human', seed));
  if (impostor) { tc.save(); tc.globalCompositeOperation = 'source-atop'; tc.globalAlpha = 0.45; tc.fillStyle = '#071820'; tc.fillRect(0, 0, PW, PH); tc.restore(); }
  pose(mc, 260, 440, 130, 425, () => drawOperator(mc, t, seed));
};

const frame = (ms) => {
  const t = ms / 1000, dt = Math.min(0.05, t - before); before = t;
  const still = calm.matches, boil = still ? 0 : Math.floor(t * 7);
  if (boil !== lastBoil) { lastBoil = boil; redraw(still ? 0 : t, boil); }
  zoom += ((close ? 1 : 0) - zoom) * (still ? 1 : 1 - Math.exp(-dt * 5));
  for (const i of [0, 1]) cam[i] += ((still ? 0 : mouse[i]) - cam[i]) * (1 - Math.exp(-dt * 4));
  const arrive = still ? 1 : 1 - (1 - Math.min(1, (t - entered) / 1.4)) ** 3, px = VX + 40 * arrive, py = WATER + 26 + (still ? 0 : Math.sin(t * 9) * 3 * (1 - arrive));

  // far things move less than near ones
  const z = 1.03 + zoom * 1.47, fx = W / 2 + (px - W / 2) * zoom, fy = H / 2 + (py - VISITORS[who].head + 40 - H / 2) * zoom;
  const layer = (c, depth, draw) => { c.save(); if (c === ctx) { c.translate(W / 2 - cam[0] * 16 * depth, H / 2 - cam[1] * 8 * depth); c.scale(z, z); c.translate(-fx, -fy); } draw(c); c.restore(); };
  const paintRoom = (c) => {
    layer(c, 0.3, () => {
      c.drawImage(far, 0, 0, W, H);
      c.strokeStyle = 'rgba(220,240,225,.42)'; c.lineWidth = 1.6; c.beginPath();
      for (const d of rain) { const y = still ? d.y : (d.y + t * d.v) % 760, x = 400 + ((d.x - 400 - y * 0.12) % 640 + 640) % 640; c.moveTo(x, y); c.lineTo(x - d.l * 0.12, y + d.l); } c.stroke();
    });
    layer(c, 1, () => { c.drawImage(wall, 0, 0, W, H); c.drawImage(cageBack, 0, 0, W, H); c.drawImage(man, 1312 - 117, 712 - 382, 234, 396); c.drawImage(cageFront, 0, 0, W, H); });
  };
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paintRoom(ctx); paintRoom(sc);

  layer(ctx, 1, () => {
    const deep = ctx.createLinearGradient(0, WATER, 0, H); deep.addColorStop(0, '#24505a'); deep.addColorStop(1, '#0a1822'); ctx.fillStyle = deep; ctx.fillRect(-100, WATER, W + 200, H);
    for (let y = 0; y < 210; y += 3) {
      const sway = still ? 0 : Math.sin(y * 0.16 - t * 2.2) * (1 + y * 0.045) + Math.sin(y * 0.05 + t) * 2;
      ctx.globalAlpha = 0.62 - y * 0.0024;
      ctx.drawImage(scene, 0, (WATER - 3 - y * 1.9) * 0.6, W * 0.6, 3.4, sway - 6, WATER + y, W + 12, 3.4);
    }
    ctx.globalAlpha = 1;
  });
  layer(ctx, 1.25, () => {
    for (let y = 0; y < 150; y += 2) {
      const sway = still ? 0 : Math.sin(y * 0.2 - t * 2.4) * (1.5 + y * 0.05), from = FEET - y * 3.4;
      if (from < 6) break;
      ctx.globalAlpha = (impostor ? 0.95 : 0.7) * arrive;
      ctx.drawImage(truth, 0, from * 1.4 - 8, PW * 1.4, 8, px - PW / 2 + sway, py + y - 4, PW, 2.6);
    }
    ctx.globalAlpha = Math.min(1, arrive * 1.6); ctx.drawImage(person, 0, 0, PW * SHARP, (FEET - 3) * SHARP, px - PW / 2, py - FEET, PW, FEET - 3); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(214,240,214,.75)';
    for (let i = 0; i < 3; i++) { const k = still ? i / 3 : (t * 0.4 + i / 3) % 1; ctx.globalAlpha = (1 - k) * 0.8; ctx.lineWidth = 2.6 * (1 - k) + 0.6; ctx.beginPath(); ctx.ellipse(px, py - 3, 48 + k * 95, 7 + k * 12, 0, 0.12 + i * 0.4, 5.6 + i * 0.4); ctx.stroke(); }
    ctx.globalAlpha = 1;
    glow(ctx, 1270, 660, 210, `rgba(255,180,80,${0.34 + (still ? 0 : 0.05 * Math.sin(t * 11) * Math.sin(t * 3))})`);
    ctx.globalCompositeOperation = 'screen';
    for (const m of motes) { const x = m.x + (still ? 0 : Math.sin(t * 0.3 + m.p) * 34), y = m.y + (still ? 0 : Math.cos(t * 0.24 + m.p * 2) * 22); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.3 * !still + m.p); ctx.fillStyle = x > 1000 ? '#ffd487' : '#c8f0dc'; ctx.beginPath(); ctx.arc(x, y, m.s, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  });
  if (zoom < 0.98) { ctx.save(); ctx.globalAlpha = 1 - zoom; ctx.translate(W / 2 - cam[0] * 46, H / 2 - cam[1] * 20); ctx.scale(1 + zoom, 1 + zoom); ctx.drawImage(near, -W / 2 - 100, -H / 2 - 60); ctx.restore(); }

  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.42; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  const edge = ctx.createRadialGradient(W / 2, H * 0.46, 420, W / 2, H * 0.5, 1020); edge.addColorStop(0, 'rgba(8,8,20,0)'); edge.addColorStop(1, 'rgba(8,8,20,.86)'); ctx.fillStyle = edge; ctx.fillRect(0, 0, W, H);
  requestAnimationFrame(frame);
};

const fit = () => {
  const s = Math.max(innerWidth / W, innerHeight / H), d = Math.min(devicePixelRatio, 2);
  scale = Math.min(s * d, DETAIL); view.width = W * scale; view.height = H * scale;
  view.style.width = `${W * s}px`; view.style.height = `${H * s}px`; view.style.left = `${(innerWidth - W * s) / 2}px`; view.style.top = `${(innerHeight - H * s) / 2}px`;
};
const tell = () => {
  $('line').textContent = VISITORS[who].line; $('look').textContent = close ? 'Step back' : 'Look closer';
  $('swap').textContent = impostor ? 'Show the human' : 'Show what came in'; lastBoil = -1;
};
$('look').onclick = () => { close = !close; tell(); };
$('swap').onclick = () => { impostor = !impostor; tell(); };
$('next').onclick = () => { who = (who + 1) % VISITORS.length; close = false; entered = before; tell(); };
addEventListener('resize', fit);
addEventListener('pointermove', (e) => { mouse = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; });
fit(); tell(); requestAnimationFrame(frame);
