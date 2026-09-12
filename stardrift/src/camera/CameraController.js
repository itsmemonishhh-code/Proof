import { Vec2, damp, clamp } from '../utilities/math.js';

// Smooth top-down camera: gentle follow inertia, and a cinematic zoom/target
// override used for discovery reveals and the Heart Star sequence.
export class CameraController {
  constructor() {
    this.pos = new Vec2(0, 0);
    this.zoom = 1;
    this.targetZoom = 1;
    this.baseZoom = 1;
    this.shake = 0;
    this.cinematicTarget = null; // { x, y, zoom } | null
    this.cinematicHold = 0;
  }

  focusCinematic(x, y, zoom, holdSeconds = 2) {
    this.cinematicTarget = { x, y, zoom };
    this.cinematicHold = holdSeconds;
  }

  releaseCinematic() {
    this.cinematicTarget = null;
  }

  update(dt, followX, followY, viewWidth) {
    let tx = followX;
    let ty = followY;
    let tz = this.baseZoom;

    if (this.cinematicTarget) {
      tx = this.cinematicTarget.x;
      ty = this.cinematicTarget.y;
      tz = this.cinematicTarget.zoom;
      this.cinematicHold -= dt;
      if (this.cinematicHold <= 0) this.cinematicTarget = null;
    }

    this.pos.x = damp(this.pos.x, tx, 2.4, dt);
    this.pos.y = damp(this.pos.y, ty, 2.4, dt);
    this.zoom = damp(this.zoom, tz, 1.8, dt);

    if (this.shake > 0.001) {
      this.shake = damp(this.shake, 0, 6, dt);
    } else {
      this.shake = 0;
    }
  }

  setBaseZoom(z) {
    this.baseZoom = clamp(z, 0.4, 2);
  }

  worldToScreen(x, y, viewW, viewH) {
    const sx = (x - this.pos.x) * this.zoom + viewW / 2;
    const sy = (y - this.pos.y) * this.zoom + viewH / 2;
    const shakeX = this.shake ? (Math.random() - 0.5) * this.shake : 0;
    const shakeY = this.shake ? (Math.random() - 0.5) * this.shake : 0;
    return { x: sx + shakeX, y: sy + shakeY };
  }

  screenToWorld(sx, sy, viewW, viewH) {
    return {
      x: (sx - viewW / 2) / this.zoom + this.pos.x,
      y: (sy - viewH / 2) / this.zoom + this.pos.y,
    };
  }
}
