const DEFAULT_FLAGS = {
  introSeen: false,
  discoveredLumiMoth: false,
  beaconFound: false,
  helpedLumiMoth: false,
  beaconRepaired: false,
  firstEchoCreated: false,
  echoChamberOpened: false,
  echoPlanted: false,
  hiddenStarRevealed: false,
  starSnailDiscovered: false,
  singingCoralDiscovered: false,
  resonanceDiscovered: false,
  heartStarReady: false,
  heartStarLit: false,
  galaxyMapRevealed: false,
};

// Controls narrative flags (spec section 38 "StorySystem"). Listens to the
// other systems over the event bus so nothing else needs to know the story
// exists -- it just reacts to what already happened.
export class StorySystem {
  constructor(bus) {
    this.bus = bus;
    this.flags = { ...DEFAULT_FLAGS };
    this._wire();
  }

  _wire() {
    this.bus.on('discovery:new', ({ def }) => {
      const map = {
        lumi_moth: 'discoveredLumiMoth',
        lumi_moth_helped: 'helpedLumiMoth',
        singing_coral: 'singingCoralDiscovered',
        hidden_star: 'hiddenStarRevealed',
        star_snail: 'starSnailDiscovered',
        resonance_beacon: 'resonanceDiscovered',
      };
      const flag = map[def.id];
      if (flag) this.flags[flag] = true;
    });

    this.bus.on('beacon:found', () => {
      this.flags.beaconFound = true;
    });

    this.bus.on('beacon:repaired', () => {
      this.flags.beaconRepaired = true;
    });

    this.bus.on('echo:new', ({ def }) => {
      if (def.id === 'echo_light') this.flags.firstEchoCreated = true;
    });

    this.bus.on('ui:echoChamberOpened', () => {
      this.flags.echoChamberOpened = true;
    });

    this.bus.on('echo:planted', () => {
      this.flags.echoPlanted = true;
    });

    this.bus.on('heartstar:lit', () => {
      this.flags.heartStarLit = true;
      this.flags.galaxyMapRevealed = true;
    });
  }

  update() {
    const ready = this.flags.beaconRepaired && this.flags.helpedLumiMoth && this.flags.starSnailDiscovered;
    if (ready && !this.flags.heartStarReady) {
      this.flags.heartStarReady = true;
      this.bus.emit('heartstar:ready');
    }
  }

  serialize() {
    return { ...this.flags };
  }

  restore(data = {}) {
    this.flags = { ...DEFAULT_FLAGS, ...data };
  }
}
