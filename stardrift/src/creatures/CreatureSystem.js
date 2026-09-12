import { Vec2, damp, dist, randRange } from '../utilities/math.js';
import { drawGlowCircle } from '../vfx/Renderer.js';

// Lumi-Moth: tiny glowing creature attracted to light (spec section 13).
// Behaviour stages: wander -> (discovered) leads toward the beacon ->
// hovers, dimming periodically until the player "helps" it (a second,
// longer hold-interaction distinct from the initial scan).
export class LumiMoth {
  constructor(id, x, y, leadTarget) {
    this.id = id;
    this.kind = 'creature';
    this.type = 'lumi_moth';
    this.pos = new Vec2(x, y);
    this.spawn = new Vec2(x, y);
    this.leadTarget = leadTarget;
    this.radius = 9;
    this.interactRadius = 110;
    this.discovered = false;
    this.helped = false;
    this.needsHelp = false;
    this.helpTimer = 6;
    this.phase = Math.random() * Math.PI * 2;
    this.wingPhase = 0;
    this.dim = 0;
    this._wanderTarget = this._pickWander();
  }

  _pickWander() {
    return new Vec2(this.spawn.x + randRange(-70, 70), this.spawn.y + randRange(-70, 70));
  }

  getHitTargets() {
    if (!this.discovered) {
      return [{ id: this.id, x: this.pos.x, y: this.pos.y, radius: this.interactRadius, kind: 'scan', ref: this }];
    }
    if (this.needsHelp && !this.helped) {
      return [{ id: `${this.id}-help`, x: this.pos.x, y: this.pos.y, radius: this.interactRadius, kind: 'help', ref: this }];
    }
    return [];
  }

  onScanned() {
    this.discovered = true;
  }

  onHelped() {
    this.helped = true;
    this.needsHelp = false;
    this.dim = 0;
  }

  update(dt, shipPos) {
    this.phase += dt;
    this.wingPhase += dt * 14;

    if (!this.discovered) {
      const toTarget = this._wanderTarget.sub(this.pos);
      if (toTarget.length() < 6) this._wanderTarget = this._pickWander();
      const dir = toTarget.normalized();
      this.pos.x += dir.x * 18 * dt;
      this.pos.y += dir.y * 18 * dt;
    } else if (this.leadTarget && !this.helped) {
      const toBeacon = new Vec2(this.leadTarget.x - this.pos.x, this.leadTarget.y - this.pos.y);
      const d = toBeacon.length();
      if (d > 40) {
        const dir = toBeacon.normalized();
        this.pos.x += dir.x * 46 * dt;
        this.pos.y += dir.y * 46 * dt;
      } else {
        this.pos.x += Math.cos(this.phase * 0.8) * 8 * dt;
        this.pos.y += Math.sin(this.phase) * 8 * dt;
        this.helpTimer -= dt;
        if (this.helpTimer <= 0) this.needsHelp = true;
      }
    } else if (this.helped) {
      const targetX = shipPos.x + Math.cos(this.phase) * 46;
      const targetY = shipPos.y + Math.sin(this.phase * 1.3) * 46 - 20;
      this.pos.x = damp(this.pos.x, targetX, 2.5, dt);
      this.pos.y = damp(this.pos.y, targetY, 2.5, dt);
    }

    if (this.needsHelp) this.dim = 0.4 + 0.35 * Math.sin(this.phase * 3);
  }

  render(ctx, w2s, zoom, t) {
    const s = w2s(this.pos.x, this.pos.y);
    const flap = Math.sin(this.wingPhase) * 0.5 + 0.5;
    const alpha = this.needsHelp ? 0.45 + this.dim : 0.95;
    const color = '#ffe9a8';
    drawGlowCircle(ctx, s.x, s.y, (this.radius + flap * 3) * zoom, color, alpha, this.radius * 5 * zoom);
    ctx.save();
    ctx.globalAlpha = alpha * 0.8;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2 * zoom;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, (6 + flap * 4) * zoom, 3 * zoom, this.wingPhase * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// Star Snail: slow, gentle creature that emerges once the Hidden Star is
// revealed -- the "unexpected result" of planting the Echo of Light.
export class StarSnail {
  constructor(id, x, y) {
    this.id = id;
    this.kind = 'creature';
    this.type = 'star_snail';
    this.pos = new Vec2(x, y);
    this.radius = 13;
    this.interactRadius = 115;
    this.discovered = false;
    this.phase = Math.random() * Math.PI * 2;
    this.dir = randRange(0, Math.PI * 2);
  }

  getHitTargets() {
    if (this.discovered) return [];
    return [{ id: this.id, x: this.pos.x, y: this.pos.y, radius: this.interactRadius, kind: 'scan', ref: this }];
  }

  onScanned() {
    this.discovered = true;
  }

  update(dt) {
    this.phase += dt;
    this.dir += (Math.random() - 0.5) * dt;
    this.pos.x += Math.cos(this.dir) * 6 * dt;
    this.pos.y += Math.sin(this.dir) * 6 * dt;
  }

  render(ctx, w2s, zoom, t) {
    const s = w2s(this.pos.x, this.pos.y);
    drawGlowCircle(ctx, s.x, s.y, this.radius * zoom, '#a7f3d0', 0.9, this.radius * 3.2 * zoom);
    drawGlowCircle(ctx, s.x - 4 * zoom, s.y - 4 * zoom, this.radius * 0.55 * zoom, '#ffffff', 0.5 + 0.3 * Math.sin(this.phase * 2), this.radius * zoom);
  }
}
