import { Vec2, damp } from '../utilities/math.js';

const MAX_SPEED = 260; // world units / second
const ACCEL_LAMBDA = 3.2;
const DECEL_LAMBDA = 2.0;

export class ShipController {
  constructor(x, y) {
    this.pos = new Vec2(x, y);
    this.vel = new Vec2(0, 0);
    this.heading = -Math.PI / 2;
    this.trail = [];
    this.engineGlow = 0;
    this.scanGlow = 0; // brightens while helping/scanning creatures
  }

  update(dt, moveVector, isMoving) {
    const targetVel = moveVector.scale(MAX_SPEED);
    const lambda = isMoving ? ACCEL_LAMBDA : DECEL_LAMBDA;
    this.vel.x = damp(this.vel.x, targetVel.x, lambda, dt);
    this.vel.y = damp(this.vel.y, targetVel.y, lambda, dt);

    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;

    const speed = this.vel.length();
    this.engineGlow = damp(this.engineGlow, Math.min(1, speed / MAX_SPEED), 6, dt);

    if (speed > 8) {
      this.heading = Math.atan2(this.vel.y, this.vel.x);
    }

    this.trail.push({ x: this.pos.x, y: this.pos.y, life: 1 });
    if (this.trail.length > 26) this.trail.shift();
    for (const p of this.trail) p.life -= dt * 1.8;
    this.trail = this.trail.filter((p) => p.life > 0);
  }
}
