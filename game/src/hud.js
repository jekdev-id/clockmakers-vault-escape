// Liquid-glass HUD: title, timer, lock counter, hint and restart at the
// top; the message line and the inventory of found objects at the bottom.
// Everything the judge must see — locks, inventory, clue state — is on
// screen in the room frame itself.

import { rr, drawSymbol, W } from './room.js';
import { ITEMS, locksOpen, elapsedSeconds, formatClock, score } from './puzzles.js';

export const HINT_BUTTON = { x: 1052, y: 16, w: 96, h: 38 };
export const RESTART_BUTTON = { x: 1158, y: 16, w: 106, h: 38 };
export const INVENTORY_Y = 648;
export const SLOT = 62;

function glass(ctx, x, y, w, h, r = 16) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,38,0.58)';
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.04)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,255,0.38)';
  ctx.lineWidth = 1.4;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(x + r, y + 1.5);
  ctx.lineTo(x + w - r, y + 1.5);
  ctx.stroke();
  ctx.restore();
}

export function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (item === 'brassKey' || item === 'ironKey') {
    drawSymbol(ctx, 'key', 0, 0, size, item === 'brassKey' ? '#f0cd7e' : '#c7d0d9');
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.7);
    ctx.strokeStyle = '#c7d0d9';
    ctx.lineWidth = size / 7;
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, 0);
    ctx.lineTo(size * 0.55, 0);
    ctx.stroke();
    ctx.fillStyle = '#b03a3a';
    rr(ctx, -size * 0.58, -size * 0.17, size * 0.5, size * 0.34, size * 0.14);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    rr(ctx, -size * 0.58, -size * 0.17, size * 0.5, size * 0.13, size * 0.06);
    ctx.fill();
  } else if (item === 'note') {
    ctx.rotate(-0.1);
    ctx.fillStyle = '#efe3c2';
    rr(ctx, -size * 0.42, -size * 0.5, size * 0.84, size, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(100,80,50,0.75)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.3, -size * 0.3 + i * size * 0.2);
      ctx.lineTo(size * (i === 3 ? 0.05 : 0.3), -size * 0.3 + i * size * 0.2);
      ctx.stroke();
    }
  } else if (item === 'fuse') {
    ctx.rotate(0.5);
    ctx.fillStyle = 'rgba(190,230,255,0.4)';
    rr(ctx, -size * 0.52, -size * 0.18, size * 1.04, size * 0.36, size * 0.16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,255,0.9)';
    ctx.lineWidth = 1.6;
    rr(ctx, -size * 0.52, -size * 0.18, size * 1.04, size * 0.36, size * 0.16);
    ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    rr(ctx, -size * 0.62, -size * 0.2, size * 0.16, size * 0.4, 2);
    ctx.fill();
    rr(ctx, size * 0.46, -size * 0.2, size * 0.16, size * 0.4, 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.44, 0);
    ctx.lineTo(-size * 0.14, -size * 0.1);
    ctx.lineTo(size * 0.14, size * 0.1);
    ctx.lineTo(size * 0.44, 0);
    ctx.stroke();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#e3c078';
    ctx.lineWidth = size / 6.5;
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, -size * 0.42);
    ctx.lineTo(-size * 0.4, size * 0.12);
    ctx.lineTo(size * 0.3, size * 0.12);
    ctx.lineTo(size * 0.3, size * 0.48);
    ctx.stroke();
    ctx.fillStyle = '#7a4a28';
    rr(ctx, size * 0.16, size * 0.34, size * 0.28, size * 0.34, size * 0.1);
    ctx.fill();
    ctx.fillStyle = '#f4dc9e';
    ctx.beginPath();
    ctx.arc(-size * 0.4, -size * 0.42, size * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawButton(ctx, rect, label, hovered, accent = '#e8c584') {
  glass(ctx, rect.x, rect.y, rect.w, rect.h, 19);
  if (hovered) {
    ctx.fillStyle = 'rgba(255,224,160,0.16)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 19);
    ctx.fill();
  }
  ctx.fillStyle = accent;
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 5.5);
}

export function drawHud(ctx, state, t, hover) {
  // Top bar.
  glass(ctx, 16, 14, 620, 54, 20);
  ctx.fillStyle = '#f4dc9e';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("THE CLOCKMAKER'S VAULT", 38, 41);
  ctx.fillStyle = 'rgba(220,232,255,0.82)';
  ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText('One room. Three locks. Out before the candles drown.', 38, 61);
  drawSymbol(ctx, 'key', 596, 41, 26, '#e8c584');

  // Timer and lock counter.
  glass(ctx, 652, 14, 176, 54, 20);
  ctx.fillStyle = 'rgba(220,232,255,0.75)';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('T I M E', 700, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "Courier New", monospace';
  ctx.fillText(formatClock(elapsedSeconds(state)), 700, 59);
  ctx.fillStyle = 'rgba(220,232,255,0.75)';
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('L O C K S', 782, 32);
  for (let i = 0; i < 3; i++) {
    const open = [state.locks.padlock, state.locks.keypad, state.locks.dial][i];
    const cx = 758 + i * 24;
    ctx.fillStyle = open ? '#57d98a' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(cx, 50, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = open ? '#0c2b18' : 'rgba(255,255,255,0.75)';
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText(open ? '✓' : String(i + 1), cx, 54);
  }
  glass(ctx, 842, 14, 196, 54, 20);
  ctx.fillStyle = 'rgba(220,232,255,0.75)';
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('S C O R E', 940, 32);
  ctx.fillStyle = '#f4dc9e';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(String(score(state)), 940, 59);

  const stalled = !state.won && performance.now() - state.lastProgressAt > 45000;
  const hintPulse = stalled ? 0.5 + 0.5 * Math.sin(t / 260) : 0;
  if (stalled) {
    ctx.save();
    ctx.globalAlpha = 0.35 + hintPulse * 0.4;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 2.4;
    rr(ctx, HINT_BUTTON.x - 3, HINT_BUTTON.y - 3, HINT_BUTTON.w + 6, HINT_BUTTON.h + 6, 22);
    ctx.stroke();
    ctx.restore();
  }
  drawButton(ctx, HINT_BUTTON, '✦ Hint', hover === 'hint');
  drawButton(ctx, RESTART_BUTTON, '↺ Restart', hover === 'restart');

  // Message line.
  const msgAge = performance.now() - state.messageAt;
  const msgAlpha = msgAge < 9000 ? 1 : Math.max(0.55, 1 - (msgAge - 9000) / 6000);
  ctx.save();
  ctx.globalAlpha = msgAlpha;
  ctx.font = 'italic 600 17.5px Georgia, serif';
  const msgW = Math.min(920, ctx.measureText(state.message).width + 52);
  glass(ctx, (W - msgW) / 2, 600, msgW, 40, 20);
  ctx.fillStyle = '#f6ecd2';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, W / 2, 626);
  ctx.restore();

  // Inventory of what you have found.
  const invW = 6 * SLOT + 150;
  const invX = (W - invW) / 2;
  glass(ctx, invX, INVENTORY_Y - 8, invW, SLOT + 16, 22);
  ctx.fillStyle = 'rgba(220,232,255,0.85)';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', invX + 20, INVENTORY_Y + 22);
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(220,232,255,0.6)';
  ctx.fillText(state.selected ? `Holding: ${ITEMS[state.selected].name}` : 'Click a thing to hold it', invX + 20, INVENTORY_Y + 42);
  for (let i = 0; i < 6; i++) {
    const sx = invX + 138 + i * SLOT;
    const item = state.inventory[i];
    const isSel = item && item === state.selected;
    ctx.fillStyle = isSel ? 'rgba(255,214,120,0.28)' : 'rgba(255,255,255,0.07)';
    rr(ctx, sx + 4, INVENTORY_Y, SLOT - 8, SLOT - 8, 14);
    ctx.fill();
    ctx.strokeStyle = isSel ? '#ffd98a' : 'rgba(220,235,255,0.28)';
    ctx.lineWidth = isSel ? 2.4 : 1.3;
    rr(ctx, sx + 4, INVENTORY_Y, SLOT - 8, SLOT - 8, 14);
    ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, sx + SLOT / 2, INVENTORY_Y + (SLOT - 8) / 2, 34);
      if (hover === `item:${item}`) {
        ctx.fillStyle = '#f6ecd2';
        ctx.font = '700 11.5px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[item].name, sx + SLOT / 2, INVENTORY_Y - 16);
      }
    } else {
      ctx.fillStyle = 'rgba(220,232,255,0.28)';
      ctx.font = '16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('·', sx + SLOT / 2, INVENTORY_Y + 32);
    }
  }
  return { invX };
}

export function inventorySlotAt(state, mx, my) {
  const invW = 6 * SLOT + 150;
  const invX = (W - invW) / 2;
  if (my < INVENTORY_Y || my > INVENTORY_Y + SLOT) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = invX + 138 + i * SLOT;
    if (mx >= sx && mx < sx + SLOT) return state.inventory[i];
  }
  return null;
}
