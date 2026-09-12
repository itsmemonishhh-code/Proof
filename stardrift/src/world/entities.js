import { drawGlowCircle, drawRing } from '../vfx/Renderer.js';
import { dist } from '../utilities/math.js';

// --- Broken Beacon ------------------------------------------------------
// A simple "follow the lights" puzzle (spec section 16, "early: follow
// lights"): the beacon flashes a short sequence around its ring, the player
// taps the nodes back in order. Wrong taps just gently replay -- no fail
// state, per the "timing without punishment" design rule.
export class Beacon {
  constructor(id, x, y) {
    this.id = id;
    this.kind = 'beacon';
    this.pos = { x, y };
    this.radius = 30;
    this.interactRadius = 150;
    this.nodeCount = 4;
    this.nodeRingRadius = 62;
    this.state = 'dormant'; // dormant -> sequence -> input -> success -> active
    this.sequence = [];
    this.inputIndex = 0;
    this.sequenceTimer = 0;
    this.sequenceStep = -1;
    this.activateT = 0;
    this.repaired = false;
    this.pulsePhase = Math.random() * Math.PI * 2;
    this.lastTap = null; // { index, t }
    this.glow = 0.15;
  }

  nodePositions() {
    const pts = [];
    for (let i = 0; i < this.nodeCount; i++) {
      const a = (i / this.nodeCount) * Math.PI * 2 - Math.PI / 2;
      pts.push({ x: this.pos.x + Math.cos(a) * this.nodeRingRadius, y: this.pos.y + Math.sin(a) * this.nodeRingRadius });
    }
    return pts;
  }

  getHitTargets() {
    if (this.state === 'dormant') {
      return [{ id: `${this.id}-core`, x: this.pos.x, y: this.pos.y, radius: this.radius + 26, kind: 'beacon-start', ref: this }];
    }
    if (this.state === 'input') {
      return this.nodePositions().map((p, i) => ({ id: `${this.id}-node${i}`, x: p.x, y: p.y, radius: 28, kind: 'beacon-node', ref: this, nodeIndex: i }));
    }
    return [];
  }

  startPuzzle() {
    if (this.state !== 'dormant') return;
    this.sequence = Array.from({ length: 3 }, () => Math.floor(Math.random() * this.nodeCount));
    this.inputIndex = 0;
    this.state = 'sequence';
    this.sequenceTimer = 0.65;
    this.sequenceStep = -1;
  }

  tapNode(index, audio) {
    if (this.state !== 'input') return false;
    this.lastTap = { index, t: 0.4 };
    if (index === this.sequence[this.inputIndex]) {
      this.inputIndex++;
      audio?.chime(520 + index * 90, 0.25);
      if (this.inputIndex >= this.sequence.length) {
        this.state = 'success';
        this.activateT = 0;
        return true;
      }
    } else {
      this.inputIndex = 0;
      this.state = 'sequence';
      this.sequenceTimer = 0.65;
      this.sequenceStep = -1;
      audio?.errorTick();
    }
    return false;
  }

  update(dt) {
    this.pulsePhase += dt;
    if (this.lastTap) {
      this.lastTap.t -= dt;
      if (this.lastTap.t <= 0) this.lastTap = null;
    }
    if (this.state === 'sequence') {
      this.sequenceTimer -= dt;
      if (this.sequenceTimer <= 0) {
        this.sequenceStep++;
        if (this.sequenceStep >= this.sequence.length) {
          this.state = 'input';
          this.sequenceStep = -1;
        } else {
          this.sequenceTimer = 0.55;
        }
      }
    } else if (this.state === 'success') {
      this.activateT += dt;
      if (this.activateT > 0.5 && !this.repaired) {
        this.repaired = true;
        this.state = 'active';
      }
    }
    this.glow = this.state === 'active' ? Math.min(1, this.glow + dt * 0.8) : this.glow;
  }

  render(ctx, w2s, zoom, t) {
    const s = w2s(this.pos.x, this.pos.y);
    const baseColor = this.state === 'active' ? '#ffd166' : '#3c4a72';
    const pulse = 0.7 + 0.3 * Math.sin(this.pulsePhase * (this.state === 'active' ? 2.2 : 0.8));

    // pillar body
    drawGlowCircle(ctx, s.x, s.y, this.radius * zoom * (0.55 + this.glow * 0.25), baseColor, 0.85, 30 * zoom);
    drawRing(ctx, s.x, s.y, this.radius * zoom * 1.4, baseColor, 0.5 * pulse, 2);

    if (this.state === 'active') {
      drawRing(ctx, s.x, s.y, this.radius * zoom * (1.8 + Math.sin(t * 1.5) * 0.15), '#ffe9a8', 0.35, 1.5);
    }

    if (this.state === 'sequence' || this.state === 'input') {
      const nodes = this.nodePositions();
      nodes.forEach((p, i) => {
        const ns = w2s(p.x, p.y);
        const isFlashing = this.state === 'sequence' && this.sequenceStep >= 0 && this.sequence[this.sequenceStep] === i;
        const isTapFeedback = this.lastTap && this.lastTap.index === i;
        const correctTap = isTapFeedback && this.sequence[Math.max(0, this.inputIndex - 1)] === i;
        let color = '#5b6a9c';
        let alpha = 0.6;
        let r = 9;
        if (isFlashing) { color = '#8be9ff'; alpha = 1; r = 13; }
        else if (isTapFeedback) { color = correctTap ? '#9dffb0' : '#ff8b8b'; alpha = 1; r = 12; }
        drawGlowCircle(ctx, ns.x, ns.y, r * zoom, color, alpha, 18 * zoom);
      });
    }
  }
}

// --- Hidden Star ---------------------------------------------------------
// Invisible until an Echo is planted nearby -- rendered as only the
// faintest glint ("a subtle environmental clue") when the ship draws close,
// per the BEFORE step of the discovery language in spec section 11.
export class HiddenStar {
  constructor(id, x, y) {
    this.id = id;
    this.kind = 'hidden-star';
    this.pos = { x, y };
    this.radius = 16;
    this.interactRadius = 190;
    this.plantRadius = 170;
    this.revealed = false;
    this.hintAlpha = 0;
    this.pulsePhase = Math.random() * 10;
  }

  getHitTargets() {
    return [];
  }

  isPlantable(shipPos) {
    return !this.revealed && dist(shipPos.x, shipPos.y, this.pos.x, this.pos.y) <= this.plantRadius;
  }

  reveal() {
    this.revealed = true;
  }

  update(dt, shipPos) {
    this.pulsePhase += dt;
    if (!this.revealed) {
      const near = dist(shipPos.x, shipPos.y, this.pos.x, this.pos.y) < this.plantRadius * 1.3;
      this.hintAlpha += ((near ? 0.3 : 0) - this.hintAlpha) * Math.min(1, dt * 1.5);
    }
  }

  render(ctx, w2s, zoom, t) {
    const s = w2s(this.pos.x, this.pos.y);
    if (this.revealed) {
      const pulse = 0.75 + 0.25 * Math.sin(this.pulsePhase * 1.4);
      drawGlowCircle(ctx, s.x, s.y, this.radius * zoom * pulse, '#c4b5fd', 0.95, 44 * zoom);
      drawRing(ctx, s.x, s.y, this.radius * zoom * 2.4, '#e9d8ff', 0.3, 1.5);
    } else if (this.hintAlpha > 0.01) {
      drawGlowCircle(ctx, s.x, s.y, this.radius * zoom * 0.4, '#c4b5fd', this.hintAlpha * (0.6 + 0.4 * Math.sin(t * 2)), 20 * zoom);
    }
  }
}

// --- Heart Star ------------------------------------------------------------
export class HeartStar {
  constructor(id, x, y) {
    this.id = id;
    this.kind = 'heart-star';
    this.pos = { x, y };
    this.radius = 78;
    this.ready = false;
    this.lit = false;
    this.pulsePhase = 0;
  }

  setReady(v) {
    this.ready = v;
  }

  getHitTargets() {
    if (this.ready && !this.lit) {
      return [{ id: this.id, x: this.pos.x, y: this.pos.y, radius: this.radius + 60, kind: 'heart-star', ref: this }];
    }
    return [];
  }

  update(dt) {
    this.pulsePhase += dt;
  }

  render(ctx, w2s, zoom, t) {
    const s = w2s(this.pos.x, this.pos.y);
    if (this.lit) {
      const pulse = 0.85 + 0.15 * Math.sin(this.pulsePhase * 1.2);
      drawGlowCircle(ctx, s.x, s.y, this.radius * zoom * pulse, '#ffe9a8', 1, 120 * zoom);
      drawGlowCircle(ctx, s.x, s.y, this.radius * zoom * 0.5, '#ffffff', 0.9, 60 * zoom);
      for (let i = 0; i < 3; i++) {
        drawRing(ctx, s.x, s.y, this.radius * zoom * (1.5 + i * 0.6 + Math.sin(t * 0.8 + i) * 0.1), '#ffd166', 0.25 - i * 0.05, 1.5);
      }
    } else {
      const pulse = this.ready ? 0.6 + 0.25 * Math.sin(this.pulsePhase * 1.6) : 0.35;
      drawGlowCircle(ctx, s.x, s.y, this.radius * zoom * 0.55, this.ready ? '#8b7bd8' : '#232a4a', pulse, 60 * zoom);
      drawRing(ctx, s.x, s.y, this.radius * zoom, this.ready ? '#c4b5fd' : '#3a4270', this.ready ? 0.5 : 0.25, 2);
    }
  }
}

// --- Curio (ambient scan/listen discoveries: coral sprites, glyphs, etc.) --
export class Curio {
  constructor(id, x, y, opts = {}) {
    this.id = id;
    this.kind = 'curio';
    this.pos = { x, y };
    this.radius = opts.radius ?? 12;
    this.interactRadius = opts.interactRadius ?? 105;
    this.visualKind = opts.visualKind ?? 'sprite';
    this.color = opts.color ?? '#7ee8c7';
    this.discovered = false;
    this.phase = Math.random() * Math.PI * 2;
    this.holdKind = opts.holdKind ?? 'scan';
  }

  getHitTargets() {
    if (this.discovered) return [];
    return [{ id: this.id, x: this.pos.x, y: this.pos.y, radius: this.interactRadius, kind: this.holdKind, ref: this }];
  }

  onScanned() {
    this.discovered = true;
  }

  update(dt) {
    this.phase += dt;
  }

  render(ctx, w2s, zoom, t) {
    const s = w2s(this.pos.x, this.pos.y);
    const bob = Math.sin(this.phase * 1.3) * 4 * zoom;
    const alpha = this.discovered ? 0.9 : 0.55 + 0.25 * Math.sin(t * 2 + this.phase);
    drawGlowCircle(ctx, s.x, s.y + bob, this.radius * zoom, this.color, alpha, this.radius * zoom * 3);
    if (this.holdKind === 'listen') {
      drawRing(ctx, s.x, s.y + bob, this.radius * zoom * (1.6 + 0.3 * Math.sin(t * 1.8)), this.color, 0.25, 1.5);
    }
  }
}
