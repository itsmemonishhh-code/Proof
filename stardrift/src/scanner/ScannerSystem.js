// Interprets InputManager's "interact" mode into the actual scan / listen /
// help / beacon-puzzle-tap / heart-star-hold actions, and produces the
// expanding scan ring used for on-screen feedback (spec section 10).
// Heavier orchestrated moments (beacon activation cinematic, Heart Star
// relighting) are left to main.js, which is where camera + audio + VFX all
// come together -- this system only handles the moment-to-moment hold.
const HOLD_MS = {
  scan: 800,
  listen: 1000,
  help: 1200,
  'heart-star': 2200,
};

export class ScannerSystem {
  constructor({ input, audio, particles, discovery, echo, bus }) {
    this.input = input;
    this.audio = audio;
    this.particles = particles;
    this.discovery = discovery;
    this.echo = echo;
    this.bus = bus;
    this.activeRing = null; // { x, y, progress, kind }
    this._lastHandledId = null;
    this._completedThisHold = false;
  }

  update() {
    const im = this.input;
    if (im.mode !== 'interact' || !im.interactTarget) {
      this.activeRing = null;
      this._lastHandledId = null;
      return;
    }

    const target = im.interactTarget;
    const isNewPress = target.id !== this._lastHandledId;
    if (isNewPress) {
      this._lastHandledId = target.id;
      this._completedThisHold = false;
      if (target.kind === 'beacon-start') {
        target.ref.startPuzzle();
        this.audio.chime(440, 0.2);
        this.bus.emit('beacon:found');
      } else if (target.kind === 'beacon-node') {
        target.ref.tapNode(target.nodeIndex, this.audio);
      }
    }

    const holdNeeded = HOLD_MS[target.kind];
    if (holdNeeded) {
      const progress = Math.min(1, im.holdMs / holdNeeded);
      this.activeRing = { x: target.x, y: target.y, progress, kind: target.kind };
      if (progress >= 1 && !this._completedThisHold) {
        this._completedThisHold = true;
        this._complete(target);
      }
    } else {
      this.activeRing = null;
    }
  }

  _complete(target) {
    if (target.kind === 'scan' || target.kind === 'listen') {
      const discId = target.ref.id;
      target.ref.onScanned();
      this.particles.burst(target.x, target.y, 26, { color: '#bfe8ff', maxSpeed: 70, minLife: 0.5, maxLife: 1 });
      const def = this.discovery.register(discId);
      if (def) this._celebrate(def, target.x, target.y);
    } else if (target.kind === 'help') {
      const discId = target.ref.helpDiscoveryId;
      target.ref.onHelped();
      this.particles.burst(target.x, target.y, 30, { color: '#ffb0c8', maxSpeed: 60 });
      const def = this.discovery.register(discId);
      if (def) this._celebrate(def, target.x, target.y);
    } else if (target.kind === 'heart-star') {
      this.bus.emit('heartstar:relight-start', { ref: target.ref });
    }
  }

  _celebrate(def, x, y) {
    this.audio.discoveryChime();
    if (def.echo) {
      this.echo.grant(def.echo, def.id);
      this.audio.echoCollectChime();
    }
    this.bus.emit('ui:discoveryPopup', { def });
  }
}
