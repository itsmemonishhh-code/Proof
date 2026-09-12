import { Vec2, damp } from '../utilities/math.js';

// Wisp communicates entirely through light, motion and chimes -- never
// forced dialogue. `pointTarget` is a world-space position it leans toward
// to nudge the player's curiosity.
export class Wisp {
  constructor() {
    this.pos = new Vec2(0, 0);
    this.bob = Math.random() * Math.PI * 2;
    this.pointTarget = null;
    this.color = '#bfe8ff';
    this.pulse = 0;
    this.stage = 1; // visual evolves with story progress
  }

  setPointTarget(pos) {
    this.pointTarget = pos;
  }

  pulseOnce() {
    this.pulse = 1;
  }

  update(dt, shipPos, shipHeading) {
    this.bob += dt * 1.6;
    let offsetX = Math.cos(shipHeading + Math.PI * 0.65) * 34;
    let offsetY = Math.sin(shipHeading + Math.PI * 0.65) * 34 - 10;

    if (this.pointTarget) {
      const dx = this.pointTarget.x - shipPos.x;
      const dy = this.pointTarget.y - shipPos.y;
      const d = Math.hypot(dx, dy) || 1;
      offsetX = damp(offsetX, (dx / d) * 30, 3, dt);
      offsetY = damp(offsetY, (dy / d) * 30 - 6, 3, dt);
    }

    const targetX = shipPos.x + offsetX;
    const targetY = shipPos.y + offsetY + Math.sin(this.bob) * 6;
    this.pos.x = damp(this.pos.x, targetX, 4, dt);
    this.pos.y = damp(this.pos.y, targetY, 4, dt);
    this.pulse = Math.max(0, this.pulse - dt * 1.2);
  }
}
