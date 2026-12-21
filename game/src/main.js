// The Clockmaker's Vault — a one-room escape game.
// Click the room to search it, hold what you find, and open the vault
// door's three locks: padlock, keypad and symbol dial. Keyboard: H for
// a hint, R to restart, Esc to close a close-up, digits on the keypad.

import { drawRoom, W, H } from './room.js';
import { drawHud, HINT_BUTTON, RESTART_BUTTON, inventorySlotAt } from './hud.js';
import {
  drawPaintingOverlay, drawBookOverlay, drawNoteOverlay,
  drawKeypadOverlay, drawDialOverlay, drawWinOverlay,
  CLOSE_BUTTON, KEYPAD_KEYS, DIAL_RING_RECTS,
} from './overlays.js';
import {
  freshState, has, give, say, checkWin, nextHint,
  KEYPAD_CODE, DIAL_TARGET, DIAL_SYMBOLS, ITEMS,
} from './puzzles.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
let state = freshState();
let hover = null;
let mouse = { x: -99, y: -99 };

// Clickable regions of the room, named for what they are.
const HOTSPOTS = [
  { id: 'fern', x: 104, y: 330, w: 132, h: 216, label: 'Fern by the window' },
  { id: 'drawer', x: 368, y: 430, w: 92, h: 96, label: 'Desk drawer' },
  { id: 'book', x: 362, y: 368, w: 140, h: 44, label: 'Open almanac' },
  { id: 'vent', x: 462, y: 170, w: 98, h: 76, label: 'Wall vent' },
  { id: 'painting', x: 566, y: 68, w: 288, h: 216, label: 'Star painting' },
  { id: 'crankHook', x: 786, y: 396, w: 62, h: 104, label: 'Crank by the fire' },
  { id: 'clock', x: 856, y: 76, w: 116, h: 486, label: 'Grandfather clock' },
  { id: 'padlock', x: 1046, y: 252, w: 124, h: 132, label: 'Lock I · Padlock' },
  { id: 'keypad', x: 1008, y: 404, w: 104, h: 142, label: 'Lock II · Keypad' },
  { id: 'dial', x: 1110, y: 404, w: 104, h: 142, label: 'Lock III · Dial' },
  { id: 'door', x: 992, y: 62, w: 232, h: 492, label: 'Vault door' },
];

function hotspotAt(mx, my) {
  for (const spot of HOTSPOTS) {
    if (mx >= spot.x && mx < spot.x + spot.w && my >= spot.y && my < spot.y + spot.h) return spot;
  }
  return null;
}

function inRect(mx, my, r) {
  return mx >= r.x && mx < r.x + r.w && my >= r.y && my < r.y + r.h;
}

function progress() {
  state.lastProgressAt = performance.now();
}

function maybeWin() {
  if (checkWin(state)) {
    say(state, 'All three locks open. Dawn, at last.');
    sfx.doorCreak();
    setTimeout(() => sfx.win(), 900);
  }
}

function useFern() {
  if (!state.flags.fernSearched) {
    state.flags.fernSearched = true;
    give(state, 'brassKey');
    say(state, 'A brass key glints in the fern soil. The clockmaker hides things from himself.');
    sfx.pickup();
  } else {
    say(state, 'Only damp soil and fern fronds now.');
    sfx.click();
  }
}

function useDrawer() {
  if (state.flags.drawerOpen) {
    if (!has(state, 'note')) {
      give(state, 'note');
      state.overlay = 'note';
      say(state, 'Under the screwdriver: a torn note.');
      sfx.paper();
    } else {
      say(state, 'The drawer holds only gears and pencil stubs now.');
      sfx.click();
    }
    return;
  }
  if (state.selected === 'brassKey' || has(state, 'brassKey')) {
    state.flags.drawerOpen = true;
    give(state, 'screwdriver');
    say(state, 'The brass key turns. Inside: a screwdriver — and something papery beneath it.');
    sfx.keyTurn();
    setTimeout(() => sfx.drawer(), 180);
    progress();
  } else {
    say(state, 'Locked. A small brass keyhole winks at you.');
    sfx.deny();
  }
}

function useVent() {
  if (state.flags.ventOpen) {
    say(state, 'The vent is empty now, but for dust and old cobweb.');
    sfx.click();
    return;
  }
  if (has(state, 'screwdriver')) {
    state.flags.ventOpen = true;
    give(state, 'fuse');
    say(state, 'Four screws, one swing of the cover — a glass fuse, intact and waiting.');
    sfx.screw();
    setTimeout(() => sfx.pickup(), 480);
    progress();
  } else {
    say(state, 'A vent cover held by four flat-head screws.');
    sfx.click();
  }
}

function useCrankHook() {
  if (!has(state, 'crank') && !state.flags.clockWound) {
    give(state, 'crank');
    say(state, 'You take the clock crank from its hook by the fire.');
    sfx.pickup();
  } else {
    say(state, 'The hook by the fireplace is empty.');
    sfx.click();
  }
}

function useClock() {
  if (state.flags.caseOpen && !has(state, 'ironKey') && !state.locks.padlock) {
    give(state, 'ironKey');
    say(state, 'Inside the pendulum case: the heavy iron key.');
    sfx.pickup();
    progress();
    return;
  }
  if (!state.flags.clockWound) {
    if (has(state, 'crank')) {
      state.flags.clockWound = true;
      state.flags.caseOpen = true;
      say(state, 'You wind the clock. It chimes midnight — and the pendulum case springs open!');
      sfx.dialTurn();
      setTimeout(() => sfx.chime(), 350);
      progress();
    } else {
      say(state, 'Five to midnight, and the pendulum case is shut fast. It wants winding.');
      sfx.click();
    }
    return;
  }
  say(state, 'Midnight, exactly. The old clock ticks on, pleased with itself.');
  sfx.click();
}

function usePadlock() {
  if (state.locks.padlock) {
    say(state, 'Lock I hangs open. One down.');
    sfx.click();
    return;
  }
  if (has(state, 'ironKey')) {
    state.locks.padlock = true;
    say(state, 'The iron key turns with a deep clunk. Lock I is open!');
    sfx.keyTurn();
    setTimeout(() => sfx.clunk(), 220);
    progress();
    maybeWin();
  } else {
    say(state, 'A heavy padlock. It wants a heavy iron key.');
    sfx.deny();
  }
}

function useKeypad() {
  if (!state.flags.fuseInstalled) {
    if (has(state, 'fuse')) {
      state.flags.fuseInstalled = true;
      state.overlay = 'keypad';
      say(state, 'The fuse clicks in. The keypad wakes, hungry for four digits.');
      sfx.accept();
      progress();
    } else {
      say(state, 'The keypad is dark and dead. Something inside it has blown.');
      sfx.deny();
    }
    return;
  }
  state.overlay = 'keypad';
  sfx.click();
}

function pressKey(label) {
  if (state.locks.keypad) return;
  if (label === 'C') {
    state.keypadEntry = '';
    sfx.click();
    return;
  }
  if (label === '⌫') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    sfx.click();
    return;
  }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += label;
  sfx.beep(Number(label));
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      say(state, '4-7-2-9. The bolt slides home. Lock II is open!');
      sfx.accept();
      setTimeout(() => sfx.clunk(), 320);
      progress();
      maybeWin();
    } else {
      say(state, 'A flat buzz. Those are not the painting’s numbers.');
      sfx.deny();
      setTimeout(() => { state.keypadEntry = ''; }, 650);
    }
  }
}

function turnRing(i) {
  if (state.locks.dial) return;
  state.dialRings[i] = (state.dialRings[i] + 1) % DIAL_SYMBOLS.length;
  sfx.dialTurn();
  const current = state.dialRings.map((r) => DIAL_SYMBOLS[r]);
  if (current.join() === DIAL_TARGET.join()) {
    state.locks.dial = true;
    say(state, 'Moon, Star, Sun. The latch gives with a deep thunk. Lock III is open!');
    sfx.accept();
    setTimeout(() => sfx.clunk(), 300);
    progress();
    maybeWin();
  }
}

function useHint() {
  state.hintsUsed += 1;
  say(state, `✦ ${nextHint(state)}`);
  sfx.click();
}

function restart() {
  state = freshState();
  say(state, 'Midnight again. One room, three locks — you know where things hide now.');
  sfx.click();
}

function onRoomClick(spot) {
  if (!spot || state.won) return;
  switch (spot.id) {
    case 'fern': useFern(); break;
    case 'drawer': useDrawer(); break;
    case 'book':
      state.flags.bookSeen = true;
      state.overlay = 'book';
      sfx.paper();
      break;
    case 'vent': useVent(); break;
    case 'painting':
      state.flags.paintingSeen = true;
      state.overlay = 'painting';
      sfx.click();
      break;
    case 'crankHook': useCrankHook(); break;
    case 'clock': useClock(); break;
    case 'padlock': usePadlock(); break;
    case 'keypad': useKeypad(); break;
    case 'dial':
      state.overlay = 'dial';
      sfx.click();
      break;
    case 'door':
      say(state, 'Three locks hold the vault door: padlock, keypad, dial. Open them all.');
      sfx.clunk();
      break;
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  mouse = canvasPos(event);
  hover = computeHover(mouse.x, mouse.y);
  canvas.style.cursor = hover ? 'pointer' : 'default';
});

function computeHover(mx, my) {
  if (inRect(mx, my, HINT_BUTTON)) return 'hint';
  if (inRect(mx, my, RESTART_BUTTON)) return 'restart';
  if (state.overlay) {
    if (inRect(mx, my, CLOSE_BUTTON)) return 'close';
    if (state.overlay === 'keypad') {
      const key = KEYPAD_KEYS.find((k) => inRect(mx, my, k));
      if (key) return `key:${key.label}`;
    }
    if (state.overlay === 'dial') {
      const ring = DIAL_RING_RECTS.find((r) => inRect(mx, my, r));
      if (ring) return `ring:${ring.ring}`;
    }
    return null;
  }
  const item = inventorySlotAt(state, mx, my);
  if (item) return `item:${item}`;
  const spot = hotspotAt(mx, my);
  return spot ? spot.id : null;
}

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const { x, y } = canvasPos(event);
  if (inRect(x, y, HINT_BUTTON)) { useHint(); return; }
  if (inRect(x, y, RESTART_BUTTON)) { restart(); return; }
  if (state.overlay) {
    if (inRect(x, y, CLOSE_BUTTON)) {
      state.overlay = null;
      sfx.click();
      return;
    }
    if (state.overlay === 'keypad') {
      const key = KEYPAD_KEYS.find((k) => inRect(x, y, k));
      if (key) pressKey(key.label);
      return;
    }
    if (state.overlay === 'dial') {
      const ring = DIAL_RING_RECTS.find((r) => inRect(x, y, r));
      if (ring) turnRing(ring.ring);
      return;
    }
    state.overlay = null;
    sfx.click();
    return;
  }
  const item = inventorySlotAt(state, x, y);
  if (item) {
    state.selected = item;
    say(state, `${ITEMS[item].name} — ${ITEMS[item].hint}`);
    sfx.click();
    return;
  }
  onRoomClick(hotspotAt(x, y));
});

window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key;
  if (key === 'Escape') state.overlay = null;
  else if (key === 'h' || key === 'H') useHint();
  else if (key === 'r' || key === 'R') restart();
  else if (state.overlay === 'keypad' && /^[0-9]$/.test(key)) pressKey(key);
  else if (state.overlay === 'keypad' && key === 'Backspace') pressKey('⌫');
});

function drawHoverLabel(t) {
  if (!hover || state.overlay || state.won) return;
  const spot = HOTSPOTS.find((s) => s.id === hover);
  if (!spot) return;
  // A soft breathing outline around the thing under the cursor.
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,138,${0.45 + 0.25 * Math.sin(t / 300)})`;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '700 15px Georgia, serif';
  const labelW = ctx.measureText(spot.label).width + 28;
  const lx = Math.min(W - labelW - 10, Math.max(10, mouse.x - labelW / 2));
  const ly = Math.max(84, mouse.y - 52);
  ctx.fillStyle = 'rgba(12,18,30,0.82)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, labelW, 30, 15);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,197,132,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#f6ecd2';
  ctx.textAlign = 'center';
  ctx.fillText(spot.label, lx + labelW / 2, ly + 20);
  ctx.restore();
}

function frame(t) {
  drawRoom(ctx, state, t);
  drawHoverLabel(t);
  drawHud(ctx, state, t, hover);
  if (state.overlay === 'painting') drawPaintingOverlay(ctx, state, t);
  else if (state.overlay === 'book') drawBookOverlay(ctx, state, t);
  else if (state.overlay === 'note') drawNoteOverlay(ctx, state, t);
  else if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state, t, hover);
  else if (state.overlay === 'dial') drawDialOverlay(ctx, state, t, hover);
  if (state.won) drawWinOverlay(ctx, state, t);
  requestAnimationFrame(frame);
}

// Deterministic screenshot states (?shot=cover|painting|keypad|escaped):
// real game states reached through the same flags a player would set,
// so the screenshots are honest renders of the game's own code.
function applyShotState(name) {
  const now = performance.now();
  if (name === 'cover') {
    state.flags.fernSearched = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.fuseInstalled = true;
    state.inventory = ['brassKey', 'screwdriver', 'note', 'fuse'];
    state.selected = 'fuse';
    state.keypadEntry = '47';
    state.startedAt = now - 154000;
    say(state, 'The keypad wakes. Now — what did the painting count?');
  } else if (name === 'painting') {
    state.flags.fernSearched = true;
    state.flags.drawerOpen = true;
    state.inventory = ['brassKey', 'screwdriver', 'note'];
    state.selected = 'note';
    state.overlay = 'painting';
    state.startedAt = now - 96000;
    say(state, 'Count what the painting keeps bright.');
  } else if (name === 'dial') {
    state.flags.fernSearched = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.fuseInstalled = true;
    state.flags.clockWound = true;
    state.flags.caseOpen = true;
    state.locks.keypad = true;
    state.inventory = ['brassKey', 'screwdriver', 'note', 'fuse', 'crank', 'ironKey'];
    state.selected = 'ironKey';
    state.dialRings = [1, 2, 3];
    state.overlay = 'dial';
    state.startedAt = now - 221000;
    say(state, 'Moon, Star… one ring left to turn.');
  } else if (name === 'escaped') {
    state.flags.fernSearched = true;
    state.flags.drawerOpen = true;
    state.flags.ventOpen = true;
    state.flags.fuseInstalled = true;
    state.flags.clockWound = true;
    state.flags.caseOpen = true;
    state.locks = { padlock: true, keypad: true, dial: true };
    state.dialRings = [1, 2, 0];
    state.inventory = ['brassKey', 'screwdriver', 'note', 'fuse', 'crank', 'ironKey'];
    state.selected = 'ironKey';
    state.won = true;
    state.startedAt = now - 268000;
    state.finishedAt = now - 4200;
    say(state, 'All three locks open. Dawn, at last.');
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotState(shot);
requestAnimationFrame(frame);
