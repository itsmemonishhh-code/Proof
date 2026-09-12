import { echoDefs, combinationRules } from './echoData.js';

// Creates, stores, plants and combines Echoes -- the game's signature
// mechanic (spec section 2). The Echo Chamber UI reads `chamber` directly;
// this class only owns state transitions and event emission.
export class EchoSystem {
  constructor(bus) {
    this.bus = bus;
    this.defsById = new Map(echoDefs.map((d) => [d.id, d]));
    this.chamber = []; // { instanceId, defId, source }
    this._nextId = 1;
  }

  def(defId) {
    return this.defsById.get(defId);
  }

  grant(defId, source) {
    const def = this.defsById.get(defId);
    if (!def) return null;
    const instance = { instanceId: `echo_${this._nextId++}`, defId, source };
    this.chamber.push(instance);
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
    return this.chamber.map((e) => ({ defId: e.defId, source: e.source }));
  }

  restore(list = []) {
    list.forEach((e) => {
      this.chamber.push({ instanceId: `echo_${this._nextId++}`, defId: e.defId, source: e.source });
    });
  }
}
