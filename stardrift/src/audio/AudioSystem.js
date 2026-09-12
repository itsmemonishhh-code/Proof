// Fully procedural audio (no external asset files) via the Web Audio API:
// a soft adaptive ambient pad that gains layers as the player progresses,
// plus short bell/chime stings for interactions. Mobile browsers require a
// user gesture before audio starts, so init() is called lazily on first tap.
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.layers = {};
    this.started = false;
    this.muted = false;
  }

  init() {
    if (this.started) return;
    this.started = true;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);
    this._buildPad();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.6;
  }

  _buildPad() {
    const notes = [110, 164.81, 220]; // A2, E3, A3 -- calm open fifths
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i === 1 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      osc.connect(filter).connect(gain).connect(this.master);
      osc.start();
      this.layers[`pad${i}`] = { gain, baseVolume: i === 0 ? 0.18 : 0.1 };
    });
    this.setLayerActive('pad0', true);
  }

  setLayerActive(name, active) {
    const layer = this.layers[name];
    if (!layer || !this.ctx) return;
    const target = active ? layer.baseVolume : 0;
    layer.gain.gain.cancelScheduledValues(this.ctx.currentTime);
    layer.gain.gain.linearRampToValueAtTime(target, this.ctx.currentTime + 2.2);
  }

  addShimmerLayer() {
    if (this.layers.shimmer || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 440 * 2;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.15;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(gain.gain);
    lfo.start();
    osc.connect(gain).connect(this.master);
    osc.start();
    this.layers.shimmer = { gain, baseVolume: 0.05 };
    this.setLayerActive('shimmer', true);
  }

  swellForHeartStar() {
    Object.keys(this.layers).forEach((k) => this.setLayerActive(k, true));
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const melody = [440, 523.25, 659.25, 880];
    melody.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, t0 + i * 0.5);
      gain.gain.linearRampToValueAtTime(0.12, t0 + i * 0.5 + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + i * 0.5 + 1.6);
      osc.connect(gain).connect(this.master);
      osc.start(t0 + i * 0.5);
      osc.stop(t0 + i * 0.5 + 1.7);
    });
  }

  chime(freq = 880, duration = 0.5, type = 'sine') {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  scanPulse() {
    this.chime(660, 0.35, 'sine');
  }
  discoveryChime() {
    this.chime(784, 0.4, 'sine');
    setTimeout(() => this.chime(988, 0.5, 'sine'), 140);
  }
  echoCollectChime() {
    this.chime(523.25, 0.3, 'triangle');
    setTimeout(() => this.chime(659.25, 0.45, 'triangle'), 110);
  }
  errorTick() {
    this.chime(220, 0.18, 'square');
  }
}
