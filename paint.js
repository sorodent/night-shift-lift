export const INK = '#17131a';

export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const spline = (p, closed) => {
  const out = [], n = p.length, at = (i) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
};
const straight = (p, closed) => {
  const out = [], n = p.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 8; k++) {
    const a = p[i], b = p[(i + 1) % n];
    out.push([a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8]);
  }
  if (!closed) out.push(p[n - 1]);
  return out;
};

// A dip pen: lines swell and thin, never run quite straight, and go over themselves.
export class Pen {
  constructor(ctx, seed) { this.c = ctx; this.r = rng(seed); }

  trace(p, closed) {
    this.c.beginPath();
    p.forEach(([x, y], i) => (i ? this.c.lineTo(x, y) : this.c.moveTo(x, y)));
    if (closed) this.c.closePath();
  }

  ribbon(p, w, colour, closed, wobble) {
    const { c, r } = this, n = p.length, a = r() * 7, b = r() * 7, d = r() * 7, left = [], right = [];
    for (let i = 0; i < n; i++) {
      const q = p[closed ? (i + n - 1) % n : Math.max(0, i - 1)], s = p[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const l = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1, nx = (q[1] - s[1]) / l, ny = (s[0] - q[0]) / l, u = i / (closed ? n : n - 1 || 1), turn = u * Math.PI * 2;
      const off = wobble * (Math.sin(turn * 2 + a) + 0.6 * Math.sin(turn * 5 + b));
      const swell = closed ? 0.72 + 0.4 * Math.sin(turn + d) : 0.25 + 0.85 * Math.sin(Math.PI * u) ** 0.6;
      const h = w / 2 * swell * (0.85 + 0.3 * r());
      left.push([p[i][0] + nx * (off + h), p[i][1] + ny * (off + h)]);
      right.push([p[i][0] + nx * (off - h), p[i][1] + ny * (off - h)]);
    }
    c.fillStyle = colour;
    if (closed) {
      c.beginPath();
      for (const side of [left, right.reverse()]) { side.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
      c.fill();
    } else { this.trace([...left, ...right.reverse()], true); c.fill(); }
  }

  line(p, w = 4, { colour = INK, sharp = false, closed = false, wobble = 0.9 } = {}) {
    const s = (sharp ? straight : spline)(p, closed);
    this.ribbon(s, w, colour, closed, wobble);
    if (w >= 3 && s.length > 12) {
      const from = Math.floor(this.r() * s.length * 0.4), part = s.slice(from, from + Math.ceil(s.length * 0.5));
      this.ribbon(part, w * 0.35, colour, false, wobble * 2.2);
    }
  }

  // A filled, shaded and outlined piece. `shade` moves the shadow's edge, `hatch` is the gap between pen strokes.
  shape(p, fill, { w = 4.5, sharp = false, shade = [14, -10], hatch = 8, dark = 'rgba(20,12,34,.36)', inside } = {}) {
    const { c, r } = this, s = (sharp ? straight : spline)(p, true);
    this.trace(s, true); c.fillStyle = fill; c.fill();
    c.save(); c.clip();
    const xs = s.map((q) => q[0]), ys = s.map((q) => q[1]), x0 = Math.min(...xs) - 40, x1 = Math.max(...xs) + 40, y0 = Math.min(...ys) - 40, y1 = Math.max(...ys) + 40;
    inside?.();
    if (shade) {
      c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0);
      s.forEach(([x, y], i) => (i ? c.lineTo(x + shade[0], y + shade[1]) : c.moveTo(x + shade[0], y + shade[1]))); c.closePath();
      c.fillStyle = dark; c.fill('evenodd'); c.clip('evenodd');
      if (hatch) for (let k = x0 - (y1 - y0); k < x1; k += hatch * (0.7 + 0.6 * r())) this.ribbon([[k, y1], [k + (y1 - y0) * 0.25, y1 - (y1 - y0) * 0.5], [k + (y1 - y0) * 0.5, y0]], 1.5, INK, false, 0.8);
    }
    c.restore();
    this.line(p, w, { sharp, closed: true });
  }

  limb(p, w, fill) { this.tube(p, w + 7, INK); this.tube(p, w, fill); }
  tube(p, w, colour) { const { c } = this; this.trace(spline(p, false)); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = colour; c.stroke(); }

  dot(x, y, rx, ry = rx, colour = INK) {
    const { c, r } = this; c.beginPath();
    const n = rx > 20 ? 48 : 14, rag = rx > 20 ? 0.03 : 0.14;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 - rag / 2 + rag * r(); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); }
    c.closePath(); c.fillStyle = colour; c.fill();
  }
}

const roughen = (p, r, amount) => {
  const out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * amount;
    out.push(a, [(a[0] + b[0]) / 2 + (r() + r() - 1) * l, (a[1] + b[1]) / 2 + (r() + r() - 1) * l]);
  });
  return out;
};

// Watercolour: the same blot laid down many times, each with a different ragged edge.
export const wash = (c, r, p, colour, { alpha = 0.6, layers = 16, rough = 0.35, mode = 'source-over' } = {}) => {
  let base = p; for (let i = 0; i < 2; i++) base = roughen(base, r, rough);
  c.save(); c.globalCompositeOperation = mode; c.fillStyle = colour; c.globalAlpha = 1 - (1 - alpha) ** (1 / layers);
  for (let k = 0; k < layers; k++) {
    let q = base; for (let i = 0; i < 3; i++) q = roughen(q, r, rough);
    c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  }
  c.restore();
};
export const blob = (x, y, rx, ry = rx, n = 9) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * rx, y + Math.sin(i / n * Math.PI * 2) * ry]);
export const box = (x, y, w, h) => [[x, y], [x + w / 2, y], [x + w, y], [x + w, y + h / 2], [x + w, y + h], [x + w / 2, y + h], [x, y + h], [x, y + h / 2]];
