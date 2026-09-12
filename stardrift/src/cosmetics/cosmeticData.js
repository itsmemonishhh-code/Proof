// CosmeticDefinition table (spec sections 20/33): purely visual, never
// affects gameplay power. `unlock` is a small data-driven condition string
// evaluated by CosmeticsSystem.isUnlocked -- a designer adds a new cosmetic
// here without touching engine code.
export const cosmeticDefs = [
  { id: 'trail_turquoise', name: 'Turquoise Trail', slot: 'trail', color: '#8be9ff', icon: '💧', unlock: 'default' },
  { id: 'trail_coral', name: 'Coral Trail', slot: 'trail', color: '#ff8a65', icon: '🪸', unlock: 'discoveries:3' },
  { id: 'trail_violet', name: 'Violet Trail', slot: 'trail', color: '#c4b5fd', icon: '🔮', unlock: 'echo:echo_light' },
  { id: 'trail_gold', name: 'Comet Trail', slot: 'trail', color: '#ffd166', icon: '☄️', unlock: 'heartStarLit' },

  { id: 'hull_pearl', name: 'Pearl Hull', slot: 'hull', color: '#e9edff', icon: '🤍', unlock: 'default' },
  { id: 'hull_mint', name: 'Mint Hull', slot: 'hull', color: '#a7f3d0', icon: '💚', unlock: 'discoveries:6' },
  { id: 'hull_coral', name: 'Coral Hull', slot: 'hull', color: '#ffab91', icon: '🧡', unlock: 'echo:echo_kindness' },

  { id: 'wisp_sky', name: 'Sky Wisp', slot: 'wisp', color: '#bfe8ff', icon: '💙', unlock: 'default' },
  { id: 'wisp_gold', name: 'Golden Wisp', slot: 'wisp', color: '#ffe9a8', icon: '💛', unlock: 'heartStarLit' },
];
