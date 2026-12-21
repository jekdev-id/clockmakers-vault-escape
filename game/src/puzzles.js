// Puzzle state and the clue chain for The Clockmaker's Vault.
//
// The chain, in the order a player can work it out:
//   1. A brass key hides in the fern by the window.
//   2. It opens the desk drawer: a screwdriver and a torn note inside.
//   3. The screwdriver opens the wall vent: a glass fuse inside.
//   4. The fuse wakes the door keypad. Its code is hidden in plain sight
//      in the star painting above the fireplace (count the bright stars
//      in each of the four constellations: 4 - 7 - 2 - 9).
//   5. The three dial rings beside the door must read Moon, Star, Sun —
//      the order stitched into the rug and repeated in the open book.
//   6. The grandfather clock's pendulum case hides the iron door key,
//      but its little door only springs open once the clock is wound
//      with the crank from the safe... no: the crank hangs by the fire.
//      Winding the clock chimes midnight and pops the case open.
//   7. Iron key -> padlock. Keypad code -> bolt. Dial -> latch.
//      All three locks open, the vault door swings wide.

export const KEYPAD_CODE = '4729';
export const DIAL_TARGET = ['moon', 'star', 'sun'];
export const DIAL_SYMBOLS = ['sun', 'moon', 'star', 'key'];

export const ITEMS = {
  brassKey: { name: 'Brass Key', hint: 'Small, warm from the fern soil.' },
  screwdriver: { name: 'Screwdriver', hint: 'Flat head, well worn.' },
  note: { name: 'Torn Note', hint: '"Count what the painting keeps bright."' },
  fuse: { name: 'Glass Fuse', hint: 'Intact. Something dead wants this.' },
  crank: { name: 'Clock Crank', hint: 'Fits the grandfather clock.' },
  ironKey: { name: 'Iron Key', hint: 'Heavy. This is the padlock key.' },
};

export function freshState() {
  return {
    startedAt: performance.now(),
    finishedAt: null,
    inventory: [],          // item ids, in pickup order
    selected: null,         // item id the player is holding ready
    flags: {
      fernSearched: false,
      drawerOpen: false,
      ventOpen: false,
      fuseInstalled: false,
      clockWound: false,
      caseOpen: false,
      paintingSeen: false,
      bookSeen: false,
    },
    locks: { padlock: false, keypad: false, dial: false },
    keypadEntry: '',
    dialRings: [0, 2, 1],   // indices into DIAL_SYMBOLS; target is 1,2,0
    overlay: null,          // 'painting' | 'book' | 'note' | 'keypad' | 'dial' | null
    message: 'Midnight. The vault door has three locks — and the room keeps its secrets in plain sight.',
    messageAt: performance.now(),
    hintsUsed: 0,
    lastProgressAt: performance.now(),
    won: false,
    sparkle: null,          // {x, y, at} pickup flourish anchor
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
  state.selected = item;
  state.lastProgressAt = performance.now();
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
}

export function locksOpen(state) {
  return (state.locks.padlock ? 1 : 0) + (state.locks.keypad ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

export function checkWin(state) {
  if (!state.won && locksOpen(state) === 3) {
    state.won = true;
    state.finishedAt = performance.now();
    state.overlay = null;
    return true;
  }
  return false;
}

// The next honest hint, based on how far the chain has actually got.
// Hints are only offered after the room has stalled for a while.
export function nextHint(state) {
  const f = state.flags;
  if (!f.fernSearched) return 'Something glints in the fern by the moonlit window.';
  if (!f.drawerOpen) return 'The brass key looks desk-drawer sized.';
  if (!f.ventOpen) return 'Four screws hold the wall vent. You have the tool now.';
  if (!f.fuseInstalled) return 'The keypad by the door is dark. Fuses wake dead panels.';
  if (!state.locks.keypad) return 'Count the bright stars in each constellation in the painting.';
  if (!f.clockWound) return 'A crank hangs by the fireplace. The old clock wants winding.';
  if (!has(state, 'ironKey')) return 'Midnight chimed the pendulum case open. Look inside.';
  if (!state.locks.padlock) return 'The iron key was made for that padlock.';
  if (!state.locks.dial) return 'Moon, Star, Sun — the rug and the book agree on the order.';
  return 'All three locks are open. Push the door.';
}

export function elapsedSeconds(state, now = performance.now()) {
  const end = state.finishedAt ?? now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function score(state) {
  const secs = elapsedSeconds(state);
  const base = 3000;
  const timePenalty = secs * 4;
  const hintPenalty = state.hintsUsed * 150;
  return Math.max(100, base - timePenalty - hintPenalty + locksOpen(state) * 250);
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
