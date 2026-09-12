// Simple pooled particle system. Kept intentionally dependency-free so it
// stays cheap on mobile browsers -- a fixed-size pool avoids GC churn.
export class ParticleSystem {
  constructor(maxParticles = 400) {
    this.pool = new Array(maxParticles).fill(null).map(() => ({ active: false }));
    this.cursor = 0;
  }

  _next() {
    for (let i = 0; i < this.pool.length; i++) {
      const idx = (this.cursor + i) % this.pool.length;
      if (!this.pool[idx].active) {
        this.cursor = idx + 1;
        return this.pool[idx];
      }
    }
    return this.pool[this.cursor++ % this.pool.length];
  }

  spawn({ x, y, vx = 0, vy = 0, life = 1, size = 3, color = '#ffffff', drag = 0.9, gravity = 0, glow = true, spin = 0 }) {
    const p = this._next();
    Object.assign(p, { active: true, x, y, vx, vy, life, maxLife: life, size, color, drag, gravity, glow, angle: 0, spin });
  }

  burst(x, y, count, opts = {}) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (opts.minSpeed ?? 20) + Math.random() * ((opts.maxSpeed ?? 90) - (opts.minSpeed ?? 20));
      this.spawn({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: (opts.minLife ?? 0.6) + Math.random() * ((opts.maxLife ?? 1.4) - (opts.minLife ?? 0.6)),
        size: (opts.minSize ?? 1.5) + Math.random() * ((opts.maxSize ?? 4) - (opts.minSize ?? 1.5)),
        color: opts.color ?? '#ffffff',
        drag: opts.drag ?? 0.94,
        gravity: opts.gravity ?? 0,
      });
    }
  }

  spiral(x, y, count, color, radiusSpeed = 70) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      this.spawn({
        x: x + Math.cos(angle) * 4,
        y: y + Math.sin(angle) * 4,
        vx: Math.cos(angle) * radiusSpeed,
        vy: Math.sin(angle) * radiusSpeed,
        life: 1.6 + Math.random() * 0.6,
        size: 2 + Math.random() * 3,
        color,
        drag: 0.965,
        spin: (Math.random() - 0.5) * 2,
      });
    }
  }

  update(dt) {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60) + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
    }
  }

  render(ctx, worldToScreen, zoom) {
    for (const p of this.pool) {
      if (!p.active) continue;
      const s = worldToScreen(p.x, p.y);
      const alpha = Math.max(0, p.life / p.maxLife);
      const r = p.size * zoom;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = r * 4;
      }
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(0.4, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
