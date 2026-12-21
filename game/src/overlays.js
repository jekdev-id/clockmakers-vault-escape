// Close-up overlays: the star painting, the open book, the torn note,
// the keypad you type on, the symbol dial you turn, and the dawn win
// screen. Each is a glass panel over the room, never a separate scene.

import { rr, drawSymbol, drawStarField, drawPadlock, W, H } from './room.js';
import { drawItemIcon } from './hud.js';
import { DIAL_SYMBOLS, elapsedSeconds, formatClock, score } from './puzzles.js';

export const CLOSE_BUTTON = { x: 0, y: 0, w: 44, h: 44 }; // positioned per panel
export const KEYPAD_KEYS = [];
export const DIAL_RING_RECTS = [];

function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,7,14,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(14,21,34,0.92)';
  rr(ctx, x, y, w, h, 26);
  ctx.fill();
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  rr(ctx, x, y, w, h, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,197,132,0.55)';
  ctx.lineWidth = 1.8;
  rr(ctx, x, y, w, h, 26);
  ctx.stroke();
  ctx.fillStyle = '#f4dc9e';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 34, y + 48);
  // Close button.
  CLOSE_BUTTON.x = x + w - 62;
  CLOSE_BUTTON.y = y + 18;
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.beginPath();
  ctx.arc(CLOSE_BUTTON.x + 22, CLOSE_BUTTON.y + 22, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = '#f6ecd2';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(CLOSE_BUTTON.x + 15, CLOSE_BUTTON.y + 15);
  ctx.lineTo(CLOSE_BUTTON.x + 29, CLOSE_BUTTON.y + 29);
  ctx.moveTo(CLOSE_BUTTON.x + 29, CLOSE_BUTTON.y + 15);
  ctx.lineTo(CLOSE_BUTTON.x + 15, CLOSE_BUTTON.y + 29);
  ctx.stroke();
  ctx.restore();
  return CLOSE_BUTTON;
}

function caption(ctx, text, y) {
  ctx.fillStyle = 'rgba(230,238,255,0.92)';
  ctx.font = 'italic 600 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, y);
}

export function drawPaintingOverlay(ctx, state, t) {
  panel(ctx, 190, 78, 900, 540, '“Count What Stays Bright”');
  const x = 240, y = 138, w = 800, h = 392;
  ctx.fillStyle = '#8a6a30';
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 8);
  ctx.fill();
  drawStarField(ctx, x, y, w, h, t, true);
  caption(ctx, 'Four constellations. Count only the bright stars in each — left to right, top to bottom.', 582);
}

export function drawBookOverlay(ctx, state, t) {
  panel(ctx, 240, 92, 800, 512, 'The Clockmaker’s Almanac');
  const x = 320, y = 160, w = 640, h = 340;
  ctx.fillStyle = '#5d2430';
  rr(ctx, x - 14, y - 10, w + 28, h + 24, 10);
  ctx.fill();
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.quadraticCurveTo(x + w * 0.26, y - 8, x, y + 10);
  ctx.lineTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.26, y + h - 16, x + w / 2, y + h - 4);
  ctx.quadraticCurveTo(x + w * 0.74, y + h - 16, x + w, y + h);
  ctx.lineTo(x + w, y + 10);
  ctx.quadraticCurveTo(x + w * 0.74, y - 8, x + w / 2, y + 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,95,55,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h - 4);
  ctx.stroke();
  ctx.fillStyle = '#4a3814';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Of the Vault Door', x + w * 0.25, y + 52);
  ctx.font = 'italic 16.5px Georgia, serif';
  const lines = [
    'Three locks guard my vault,',
    'and none of them is cruel.',
    'The padlock wants its iron key.',
    'The keypad sleeps until it is fed,',
    'then asks what the painting knows.',
    'The dial turns by the old order —',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + w * 0.25, y + 92 + i * 27));
  drawSymbol(ctx, 'moon', x + w * 0.13, y + 282, 34, '#7a5a20');
  drawSymbol(ctx, 'star', x + w * 0.25, y + 282, 36, '#7a5a20');
  drawSymbol(ctx, 'sun', x + w * 0.37, y + 282, 34, '#7a5a20');
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('MOON', x + w * 0.13, y + 322);
  ctx.fillText('STAR', x + w * 0.25, y + 322);
  ctx.fillText('SUN', x + w * 0.37, y + 322);
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('Workshop Notes', x + w * 0.75, y + 52);
  ctx.font = 'italic 16.5px Georgia, serif';
  const notes = [
    'Spare fuse behind the vent,',
    'as always. Mind the screws.',
    '',
    'Wind me at five to midnight',
    'and I shall chime the case open',
    'where the iron key sleeps.',
    '',
    'Brass key in the fern again.',
    'I must stop hiding things',
    'from myself.',
  ];
  notes.forEach((line, i) => ctx.fillText(line, x + w * 0.75, y + 92 + i * 26));
  caption(ctx, 'The almanac spells out the whole room — if you read it before you need it.', 566);
}

export function drawNoteOverlay(ctx, state, t) {
  panel(ctx, 380, 130, 520, 430, 'A Torn Note');
  ctx.save();
  ctx.translate(W / 2, 350);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(-190, -130);
  ctx.lineTo(178, -142);
  ctx.lineTo(196, 60);
  ctx.lineTo(120, 92);
  ctx.lineTo(60, 70);
  ctx.lineTo(-10, 108);
  ctx.lineTo(-90, 76);
  ctx.lineTo(-196, 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,95,55,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#4a3814';
  ctx.font = 'italic 600 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('“Count what the painting', 0, -58);
  ctx.fillText('keeps bright.', 0, -20);
  ctx.fillText('Feed the keypad first —', 0, 34);
  ctx.fillText('it cannot count while dead.”', 0, 72);
  ctx.restore();
  caption(ctx, 'Tucked in the desk drawer, in the clockmaker’s own hand.', 528);
}

export function drawKeypadOverlay(ctx, state, t, hover) {
  panel(ctx, 420, 72, 440, 566, 'Lock II · Keypad');
  const cx = W / 2;
  // Display.
  ctx.fillStyle = state.locks.keypad ? '#12351f' : '#0d2b26';
  rr(ctx, cx - 150, 150, 300, 76, 14);
  ctx.fill();
  ctx.strokeStyle = state.locks.keypad ? '#57d98a' : 'rgba(94,242,200,0.6)';
  ctx.lineWidth = 2.4;
  rr(ctx, cx - 150, 150, 300, 76, 14);
  ctx.stroke();
  ctx.font = '700 46px "Courier New", monospace';
  ctx.textAlign = 'center';
  if (state.locks.keypad) {
    ctx.fillStyle = '#6dffa6';
    ctx.fillText('OPEN ✓', cx, 202);
  } else {
    ctx.fillStyle = '#5ef2c8';
    const shown = state.keypadEntry.split('').join(' ') +
      (state.keypadEntry.length ? ' ' : '') +
      '· '.repeat(4 - state.keypadEntry.length).trim();
    ctx.fillText(shown, cx, 202);
  }
  caption(ctx, state.locks.keypad
    ? 'The bolt slides home with a satisfied clunk.'
    : 'Four digits. The painting counted them for you.', 262);
  KEYPAD_KEYS.length = 0;
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  labels.forEach((label, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const kx = cx - 150 + col * 104;
    const ky = 292 + row * 76;
    const rect = { x: kx, y: ky, w: 92, h: 62, label };
    KEYPAD_KEYS.push(rect);
    const hot = hover === `key:${label}`;
    ctx.fillStyle = hot ? 'rgba(255,214,120,0.32)' : 'rgba(255,255,255,0.09)';
    rr(ctx, kx, ky, 92, 62, 16);
    ctx.fill();
    const sheen = ctx.createLinearGradient(kx, ky, kx, ky + 62);
    sheen.addColorStop(0, 'rgba(255,255,255,0.2)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    rr(ctx, kx, ky, 92, 62, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,235,255,0.4)';
    ctx.lineWidth = 1.4;
    rr(ctx, kx, ky, 92, 62, 16);
    ctx.stroke();
    ctx.fillStyle = '#f6ecd2';
    ctx.font = '700 30px Georgia, serif';
    ctx.fillText(label, kx + 46, ky + 42);
  });
}

export function drawDialOverlay(ctx, state, t, hover) {
  panel(ctx, 330, 92, 620, 512, 'Lock III · Symbol Dial');
  caption(ctx, 'Click a ring to turn it. The rug and the almanac agree on the order.', 168);
  DIAL_RING_RECTS.length = 0;
  const labels = ['FIRST', 'SECOND', 'THIRD'];
  state.dialRings.forEach((ring, i) => {
    const cx = 470 + i * 170;
    const cy = 330;
    DIAL_RING_RECTS.push({ x: cx - 72, y: cy - 72, w: 144, h: 144, ring: i });
    const hot = hover === `ring:${i}`;
    // Outer toothed ring.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(t / 2400 + i) * 0.02);
    ctx.fillStyle = '#8a6a30';
    for (let k = 0; k < 18; k++) {
      const a = (k * Math.PI) / 9;
      ctx.save();
      ctx.rotate(a);
      rr(ctx, -7, -78, 14, 18, 4);
      ctx.fill();
      ctx.restore();
    }
    const grad = ctx.createRadialGradient(-18, -18, 6, 0, 0, 72);
    grad.addColorStop(0, '#ffe9ae');
    grad.addColorStop(0.6, '#c9a45c');
    grad.addColorStop(1, '#7a5c26');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.locks.dial ? '#12351f' : '#241a0c';
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fill();
    if (hot) {
      ctx.strokeStyle = 'rgba(255,217,138,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 72, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[ring], 0, 0, 56, state.locks.dial ? '#6dffa6' : '#f4dc9e');
    ctx.restore();
    ctx.fillStyle = 'rgba(220,232,255,0.8)';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], cx, cy + 108);
    ctx.fillStyle = '#f4dc9e';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(DIAL_SYMBOLS[ring].toUpperCase(), cx, cy + 134);
  });
  if (state.locks.dial) caption(ctx, 'Moon, Star, Sun — the latch gives with a deep, happy thunk.', 556);
  else caption(ctx, 'Three rings, four symbols each. Only one order is the old order.', 556);
}

export function drawWinOverlay(ctx, state, t) {
  const age = performance.now() - state.finishedAt;
  if (age < 1500) return; // let the door swing first
  const fade = Math.min(1, (age - 1500) / 700);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(20,12,4,0.42)';
  ctx.fillRect(0, 0, W, H);
  const x = 330, y = 128, w = 620, h = 430;
  ctx.fillStyle = 'rgba(22,26,20,0.88)';
  rr(ctx, x, y, w, h, 30);
  ctx.fill();
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(255,240,200,0.22)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  rr(ctx, x, y, w, h, 30);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.75)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 30);
  ctx.stroke();
  drawPadlock(ctx, W / 2, y + 96, true, 1.5);
  ctx.fillStyle = '#ffe9ae';
  ctx.font = '700 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOU ESCAPED', W / 2, y + 196);
  ctx.fillStyle = 'rgba(246,236,210,0.92)';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Dawn spills into the clockmaker’s vault. Every lock, beaten fair.', W / 2, y + 232);
  const stats = [
    ['TIME', formatClock(elapsedSeconds(state))],
    ['HINTS', String(state.hintsUsed)],
    ['SCORE', String(score(state))],
  ];
  stats.forEach(([label, value], i) => {
    const sx = W / 2 - 190 + i * 190;
    ctx.fillStyle = 'rgba(220,232,255,0.75)';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText(label, sx, y + 292);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 36px Georgia, serif';
    ctx.fillText(value, sx, y + 334);
  });
  // Found objects parade.
  state.inventory.forEach((item, i) => {
    const sx = W / 2 - (state.inventory.length - 1) * 34 + i * 68;
    drawItemIcon(ctx, item, sx, y + 382, 36);
  });
  ctx.fillStyle = '#f4dc9e';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('Press R or Restart to play again', W / 2, y + 424 - 8);
  ctx.restore();
}
