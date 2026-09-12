import { discoveryDefs } from './discoveryData.js';

export class DiscoverySystem {
  constructor(bus) {
    this.bus = bus;
    this.discovered = new Set();
    this.defsById = new Map(discoveryDefs.map((d) => [d.id, d]));
  }

  hasDiscovered(id) {
    return this.discovered.has(id);
  }

  register(id, extra = {}) {
    if (this.discovered.has(id)) return null;
    const def = this.defsById.get(id);
    if (!def) return null;
    this.discovered.add(id);
    this.bus.emit('discovery:new', { def, extra });
    return def;
  }

  all() {
    return discoveryDefs.map((d) => ({ ...d, discovered: this.discovered.has(d.id) }));
  }

  serialize() {
    return Array.from(this.discovered);
  }

  restore(list = []) {
    list.forEach((id) => this.discovered.add(id));
  }
}
