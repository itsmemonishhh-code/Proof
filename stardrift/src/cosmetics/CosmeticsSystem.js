import { cosmeticDefs } from './cosmeticData.js';

const DEFAULT_EQUIPPED = { trail: 'trail_turquoise', hull: 'hull_pearl', wisp: 'wisp_sky' };

// Tracks which cosmetics are unlocked (derived live from progress, not
// stored) and which one is equipped per slot (spec section 33: cosmetics
// never affect gameplay power -- this system has no notion of "stats").
export class CosmeticsSystem {
  constructor(bus, { discovery, echo, story }) {
    this.bus = bus;
    this.discovery = discovery;
    this.echo = echo;
    this.story = story;
    this.equipped = { ...DEFAULT_EQUIPPED };
  }

  all() {
    return cosmeticDefs.map((d) => ({ ...d, unlocked: this.isUnlocked(d) }));
  }

  isUnlocked(def) {
    if (def.unlock === 'default') return true;
    if (def.unlock === 'heartStarLit') return !!this.story.flags.heartStarLit;
    if (def.unlock.startsWith('discoveries:')) {
      return this.discovery.discovered.size >= Number(def.unlock.split(':')[1]);
    }
    if (def.unlock.startsWith('echo:')) {
      return this.echo.everHad(def.unlock.split(':')[1]);
    }
    return false;
  }

  colorFor(slot) {
    const def = cosmeticDefs.find((d) => d.id === this.equipped[slot]);
    return def ? def.color : DEFAULT_EQUIPPED[slot];
  }

  equip(id) {
    const def = cosmeticDefs.find((d) => d.id === id);
    if (!def || !this.isUnlocked(def)) return false;
    this.equipped[def.slot] = id;
    this.bus.emit('cosmetics:equipped', { def });
    return true;
  }

  serialize() {
    return { ...this.equipped };
  }

  restore(data = {}) {
    this.equipped = { ...DEFAULT_EQUIPPED, ...data };
  }
}
