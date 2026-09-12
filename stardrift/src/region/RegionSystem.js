import { Beacon, HiddenStar, HeartStar, Curio } from '../world/entities.js';
import { LumiMoth, StarSnail } from '../creatures/CreatureSystem.js';
import { randRange, choice } from '../utilities/math.js';

// The Coral Expanse (spec section 12): a cosmic reef region. Everything a
// designer would tweak -- palette, layout, which curios exist -- lives here
// as plain data/config rather than scattered through engine code.
export const CORAL_EXPANSE_PALETTE = {
  bgTop: '#0a0e24',
  bgBottom: '#160f33',
  starWarm: '#ffe9c4',
  starCool: '#cfe8ff',
  nebulae: ['#2dd4c8', '#ff8a65', '#a78bfa', '#7ee8c7'],
  accentTurquoise: '#2dd4c8',
  accentCoral: '#ff8a65',
  accentViolet: '#a78bfa',
  accentGold: '#ffd166',
};

const WORLD_SIZE = 2400;

export class RegionSystem {
  constructor() {
    this.palette = CORAL_EXPANSE_PALETTE;
    this.worldSize = WORLD_SIZE;

    this.beacon = new Beacon('broken_beacon', 420, -260);
    this.hiddenStar = new HiddenStar('hidden_star', -520, 380);
    this.heartStar = new HeartStar('heart_star', 0, 900);
    this.lumiMoth = new LumiMoth('lumi_moth', 120, 90, this.beacon.pos);
    this.lumiMoth.helpDiscoveryId = 'lumi_moth_helped';
    this.starSnail = null;

    this.curios = [
      new Curio('coral_sprite', -180, -340, { visualKind: 'sprite', color: '#7ee8c7', radius: 10 }),
      new Curio('ancient_glyph', 620, 140, { visualKind: 'glyph', color: '#a78bfa', radius: 13 }),
      new Curio('singing_coral', -760, -120, { visualKind: 'singing-coral', color: '#c4b5fd', radius: 16, holdKind: 'listen', interactRadius: 120 }),
    ];

    this.reef = this._generateReef();
  }

  _generateReef() {
    const pieces = [];
    for (let i = 0; i < 46; i++) {
      pieces.push({
        x: randRange(-WORLD_SIZE * 0.6, WORLD_SIZE * 0.6),
        y: randRange(-WORLD_SIZE * 0.6, WORLD_SIZE * 0.6),
        r: randRange(14, 46),
        color: choice([this.palette.accentTurquoise, this.palette.accentCoral, this.palette.accentViolet]),
        phase: randRange(0, Math.PI * 2),
        speed: randRange(0.1, 0.3),
        kind: choice(['coral', 'bubble']),
      });
    }
    return pieces;
  }

  spawnStarSnail() {
    if (this.starSnail) return this.starSnail;
    const s = new StarSnail('star_snail', this.hiddenStar.pos.x + randRange(-40, 40), this.hiddenStar.pos.y + randRange(-40, 40));
    this.starSnail = s;
    return s;
  }

  getAllHitTargets() {
    const list = [
      ...this.beacon.getHitTargets(),
      ...this.lumiMoth.getHitTargets(),
      ...this.curios.flatMap((c) => c.getHitTargets()),
      ...this.heartStar.getHitTargets(),
    ];
    if (this.starSnail) list.push(...this.starSnail.getHitTargets());
    return list;
  }

  update(dt, shipPos) {
    this.beacon.update(dt);
    this.hiddenStar.update(dt, shipPos);
    this.heartStar.update(dt);
    this.lumiMoth.update(dt, shipPos);
    this.curios.forEach((c) => c.update(dt));
    if (this.starSnail) this.starSnail.update(dt);
    for (const p of this.reef) p.phase += dt * p.speed;
  }

  renderReef(ctx, w2s, zoom, t) {
    for (const p of this.reef) {
      const s = w2s(p.x, p.y);
      const r = p.r * zoom;
      if (s.x < -r - 40 || s.x > 100000 || s.y < -r - 40) continue;
      const bob = Math.sin(p.phase) * 6 * zoom;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = r * 1.2;
      ctx.fillStyle = p.color;
      if (p.kind === 'bubble') {
        ctx.beginPath();
        ctx.arc(s.x, s.y + bob, r, 0, Math.PI * 2);
        ctx.globalAlpha = 0.1;
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        ctx.strokeStyle = p.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y + bob, r, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(s.x, s.y + r * 0.5 + bob);
        ctx.quadraticCurveTo(s.x + r * 0.6, s.y - r * 0.4 + bob, s.x, s.y - r + bob);
        ctx.quadraticCurveTo(s.x - r * 0.6, s.y - r * 0.4 + bob, s.x, s.y + r * 0.5 + bob);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  render(ctx, w2s, zoom, t) {
    this.renderReef(ctx, w2s, zoom, t);
    this.hiddenStar.render(ctx, w2s, zoom, t);
    this.curios.forEach((c) => c.render(ctx, w2s, zoom, t));
    this.beacon.render(ctx, w2s, zoom, t);
    this.lumiMoth.render(ctx, w2s, zoom, t);
    if (this.starSnail) this.starSnail.render(ctx, w2s, zoom, t);
    this.heartStar.render(ctx, w2s, zoom, t);
  }
}
