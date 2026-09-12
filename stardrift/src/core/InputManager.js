import { Vec2, clamp, dist } from '../utilities/math.js';

const MOVE_DEADZONE = 8;
const MOVE_MAX_RADIUS = 78;

// Unifies mouse + touch via the Pointer Events API into one "one-thumb drag"
// control, and disambiguates "drag to move" from "hold on a target to
// interact" using a single hit-test callback supplied by the region.
export class InputManager {
  constructor(canvas, { screenToWorld, getHitTargets }) {
    this.canvas = canvas;
    this.screenToWorld = screenToWorld;
    this.getHitTargets = getHitTargets;

    this.active = false;
    this.mode = 'idle'; // 'idle' | 'move' | 'interact'
    this.moveVector = new Vec2(0, 0); // normalized direction * magnitude (0..1)
    this.interactTarget = null;
    this.holdMs = 0;

    this._origin = new Vec2(0, 0);
    this._pointerId = null;

    canvas.addEventListener('pointerdown', this._onDown.bind(this));
    window.addEventListener('pointermove', this._onMove.bind(this));
    window.addEventListener('pointerup', this._onUp.bind(this));
    window.addEventListener('pointercancel', this._onUp.bind(this));
  }

  _onDown(e) {
    if (this._pointerId !== null) return;
    this._pointerId = e.pointerId;
    this.active = true;
    this._origin.set(e.clientX, e.clientY);
    this.holdMs = 0;

    // When multiple interactables' zones overlap (e.g. Lumi-Moth hovering
    // right beside the Beacon), prefer whichever one's center is closest to
    // the tap rather than whichever happens to be listed first.
    const worldPos = this.screenToWorld(e.clientX, e.clientY);
    let target = null;
    let bestDist = Infinity;
    for (const t of this.getHitTargets()) {
      const d = dist(worldPos.x, worldPos.y, t.x, t.y);
      if (d <= t.radius && d < bestDist) {
        target = t;
        bestDist = d;
      }
    }

    if (target) {
      this.mode = 'interact';
      this.interactTarget = target;
      this.moveVector.set(0, 0);
    } else {
      this.mode = 'move';
      this.interactTarget = null;
    }
  }

  _onMove(e) {
    if (e.pointerId !== this._pointerId || !this.active) return;
    if (this.mode !== 'move') {
      // Bail to movement if the player drags far enough away from a target.
      const d = dist(e.clientX, e.clientY, this._origin.x, this._origin.y);
      if (d > MOVE_MAX_RADIUS * 1.4) {
        this.mode = 'move';
        this.interactTarget = null;
      } else {
        return;
      }
    }
    const dx = e.clientX - this._origin.x;
    const dy = e.clientY - this._origin.y;
    const d = Math.hypot(dx, dy);
    if (d < MOVE_DEADZONE) {
      this.moveVector.set(0, 0);
      return;
    }
    const clamped = clamp(d, 0, MOVE_MAX_RADIUS);
    const mag = (clamped - MOVE_DEADZONE) / (MOVE_MAX_RADIUS - MOVE_DEADZONE);
    this.moveVector.set((dx / d) * mag, (dy / d) * mag);
  }

  _onUp(e) {
    if (e.pointerId !== this._pointerId) return;
    this._pointerId = null;
    this.active = false;
    this.mode = 'idle';
    this.interactTarget = null;
    this.moveVector.set(0, 0);
    this.holdMs = 0;
  }

  update(dt) {
    if (this.active && this.mode === 'interact') {
      this.holdMs += dt * 1000;
    }
  }
}
