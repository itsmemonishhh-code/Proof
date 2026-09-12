import { randRange } from '../utilities/math.js';

// Procedural background: layered parallax starfield + soft nebula blobs,
// approximating the "painterly, luminous, atmospheric" art direction with
// primitives instead of authored art (see spec section 43 fallback rule).
export class BackgroundRenderer {
  constructor(palette, worldSize) {
    this.palette = palette;
    this.worldSize = worldSize;
    this.stars = [];
    this.nebulae = [];
    this._generate();
  }

  _generate() {
    const w = this.worldSize;
    for (let i = 0; i < 420; i++) {
      this.stars.push({
        x: randRange(-w, w),
        y: randRange(-w, w),
        r: randRange(0.4, 1.8),
        twinkleSpeed: randRange(0.5, 2.2),
        twinklePhase: randRange(0, Math.PI * 2),
        parallax: randRange(0.15, 0.55),
        color: Math.random() < 0.15 ? this.palette.starWarm : this.palette.starCool,
      });
    }
    for (let i = 0; i < 14; i++) {
      this.nebulae.push({
        x: randRange(-w, w),
        y: randRange(-w, w),
        r: randRange(260, 620),
        color: this.palette.nebulae[Math.floor(Math.random() * this.palette.nebulae.length)],
        drift: randRange(-3, 3),
        phase: randRange(0, Math.PI * 2),
      });
    }
  }

  render(ctx, cam, viewW, viewH, t) {
    const g = ctx.createLinearGradient(0, 0, 0, viewH);
    g.addColorStop(0, this.palette.bgTop);
    g.addColorStop(1, this.palette.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);

    for (const n of this.nebulae) {
      const px = n.x - cam.pos.x * 0.25 + Math.sin(t * 0.05 + n.phase) * n.drift * 10;
      const py = n.y - cam.pos.y * 0.25 + Math.cos(t * 0.04 + n.phase) * n.drift * 10;
      const sx = px * cam.zoom + viewW / 2;
      const sy = py * cam.zoom + viewH / 2;
      const r = n.r * cam.zoom;
      if (sx + r < 0 || sx - r > viewW || sy + r < 0 || sy - r > viewH) continue;
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      grad.addColorStop(0, n.color + '55');
      grad.addColorStop(1, n.color + '00');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const s of this.stars) {
      const px = s.x - cam.pos.x * s.parallax;
      const py = s.y - cam.pos.y * s.parallax;
      const sx = px * cam.zoom + viewW / 2;
      const sy = py * cam.zoom + viewH / 2;
      if (sx < -10 || sx > viewW + 10 || sy < -10 || sy > viewH + 10) continue;
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      ctx.globalAlpha = 0.35 + twinkle * 0.65;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * Math.max(0.7, cam.zoom), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

// Lower graphics settings skip the (relatively expensive) canvas shadowBlur
// glow entirely rather than just shrinking it, since it's the single
// biggest cost on low-end mobile GPUs.
let glowEnabled = true;
export function setGlowEnabled(v) {
  glowEnabled = v;
}

export function drawGlowCircle(ctx, x, y, radius, color, alpha = 1, blur = null) {
  ctx.save();
  ctx.globalAlpha = alpha;
  if (glowEnabled) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur ?? radius * 1.4;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRing(ctx, x, y, radius, color, alpha, lineWidth = 2) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (glowEnabled) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
  }
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0, radius), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
