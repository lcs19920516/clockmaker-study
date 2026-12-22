// Game state: inventory, puzzle progress, the three door locks, timer.
const ITEMS = {
  brassKey:   { icon: '🗝️', name: 'Brass key' },
  screwdriver:{ icon: '🪛', name: 'Screwdriver' },
  note:       { icon: '✉️', name: "Mara's note" },
  silverKey:  { icon: '🔑', name: 'Silver key' },
  fuse:       { icon: '🔋', name: 'Glass fuse' },
};
function freshState() {
  return {
    started: false, won: false, startAt: 0, elapsed: 0,
    inventory: [], selected: null,
    rugLifted: false, drawerOpen: false, clockSolved: false,
    booksSolved: false, safeOpen: false, ventOpen: false,
    locks: [false, false, false], // keypad, silver key, dial
    hintsUsed: 0, lastProgressAt: 0,
  };
}
const state = freshState();
function resetState() { Object.assign(state, freshState()); }
function has(id) { return state.inventory.includes(id); }
function give(id) { if (!has(id)) state.inventory.push(id); }
function locksOpen() { return state.locks.filter(Boolean).length; }
