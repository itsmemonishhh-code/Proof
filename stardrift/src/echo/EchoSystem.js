import { echoDefs, combinationRules } from './echoData.js';

// Creates, stores, plants and combines Echoes -- the game's signature
// mechanic (spec section 2). The Echo Chamber UI reads `chamber` directly;
// this class only owns state transitions and event emission.
export class EchoSystem {
  constructor(bus) {
    this.bus = bus;
    this.defsById = new Map(echoDefs.map((d) => [d.id, d]));
    this.chamber = []; // { instanceId, defId, source }
    this.everGranted = new Set(); // for cosmetic-unlock checks that must survive planting/combining
    this._nextId = 1;
  }

  everHad(defId) {
    return this.everGranted.has(defId);
  }

  def(defId) {
    return this.defsById.get(defId);
  }

  grant(defId, source) {
    const def = this.defsById.get(defId);
    if (!def) return null;
    const instance = { instanceId: `echo_${this._nextId++}`, defId, source };
    this.chamber.push(instance);
    this.everGranted.add(defId);
    this.bus.emit('echo:new', { def, instance });
    return instance;
  }

  has(defId) {
    return this.chamber.some((e) => e.defId === defId);
  }

  plant(defId, targetId) {
    const idx = this.chamber.findIndex((e) => e.defId === defId);
    if (idx === -1) return false;
    this.chamber.splice(idx, 1);
    this.bus.emit('echo:planted', { defId, targetId });
    return true;
  }

  availableCombination() {
    return combinationRules.find((rule) => rule.inputs.every((id) => this.has(id))) ?? null;
  }

  combine(rule) {
    rule.inputs.forEach((defId) => {
      const idx = this.chamber.findIndex((e) => e.defId === defId);
      if (idx !== -1) this.chamber.splice(idx, 1);
    });
    this.bus.emit('echo:combined', { rule });
  }

  serialize() {
    return {
      chamber: this.chamber.map((e) => ({ defId: e.defId, source: e.source })),
      everGranted: Array.from(this.everGranted),
    };
  }

  restore(data = []) {
    // Accept both the current { chamber, everGranted } shape and the older
    // bare-array shape for backwards compatibility with existing saves.
    const chamber = Array.isArray(data) ? data : data.chamber ?? [];
    const everGranted = Array.isArray(data) ? chamber.map((e) => e.defId) : data.everGranted ?? [];
    chamber.forEach((e) => {
      this.chamber.push({ instanceId: `echo_${this._nextId++}`, defId: e.defId, source: e.source });
    });
    everGranted.forEach((id) => this.everGranted.add(id));
  }
}
