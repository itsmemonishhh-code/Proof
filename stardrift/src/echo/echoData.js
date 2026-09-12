// EchoDefinition table + combination rules (spec sections 22-23/40).
// Combinations are pure data: `inputs` lists the Echo ids required, and
// `resultDiscovery` is a DiscoveryDefinition id to unlock when combined.
// Extending the system (a new Echo, a new combo) never touches engine code.
export const echoDefs = [
  {
    id: 'echo_curiosity',
    name: 'Echo of Curiosity',
    essence: 'CURIOUS',
    color: '#8be9ff',
    icon: '✨',
    description: 'A spark of wonder from a first encounter.',
  },
  {
    id: 'echo_kindness',
    name: 'Echo of Kindness',
    essence: 'KIND',
    color: '#ffb0c8',
    icon: '💛',
    description: 'The warmth of trust, freely given.',
  },
  {
    id: 'echo_light',
    name: 'Echo of Light',
    essence: 'LUMINOUS',
    color: '#ffd166',
    icon: '🔆',
    description: 'The memory of a beacon remembering how to shine.',
    plantable: true,
  },
  {
    id: 'echo_sound',
    name: 'Echo of Sound',
    essence: 'RESONANT',
    color: '#c4b5fd',
    icon: '🎐',
    description: 'A note that never quite fades.',
    plantable: false,
  },
];

export const combinationRules = [
  {
    id: 'combo_resonance',
    inputs: ['echo_light', 'echo_sound'],
    name: 'Resonance',
    resultDiscovery: 'resonance_beacon',
  },
];
