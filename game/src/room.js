// The room itself: one clockmaker's vault workshop, drawn whole in a
// single frame with Canvas2D. Layered gradients, seeded speckle texture,
// moonlight through the arched window, firelight from the hearth, a
// swinging pendulum and drifting dust keep the still room breathing.

import { DIAL_SYMBOLS } from './puzzles.js';

export const W = 1280;
export const H = 720;

// Deterministic speckle so every frame (and every screenshot) matches.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lin(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

function speckle(ctx, x, y, w, h, count, colour, alpha, seed) {
  const rnd = seeded(seed);
  ctx.save();
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    ctx.fillRect(x + rnd() * w, y + rnd() * h, 1.6, 1.6);
  }
  ctx.restore();
}

function woodPanel(ctx, x, y, w, h, base, dark, seed = 7) {
  ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, base], [1, dark]]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < Math.floor(h / 9); i++) {
    const yy = y + 5 + i * 9 + rnd() * 4;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    for (let xx = x; xx <= x + w; xx += 32) {
      ctx.lineTo(xx, yy + Math.sin((xx + seed * 40) / 47) * 2.2);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSymbol(ctx, symbol, x, y, size, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(2, size / 7);
  ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.52, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + size * 0.34, y, size * 0.42, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? size * 0.58 : size * 0.25;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'sun') {
    ctx.beginPath();
    ctx.arc(x, y, size * 0.3, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * size * 0.42, y + Math.sin(a) * size * 0.42);
      ctx.lineTo(x + Math.cos(a) * size * 0.62, y + Math.sin(a) * size * 0.62);
      ctx.stroke();
    }
  } else { // key
    ctx.beginPath();
    ctx.arc(x - size * 0.28, y, size * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - size * 0.04, y);
    ctx.lineTo(x + size * 0.55, y);
    ctx.moveTo(x + size * 0.38, y);
    ctx.lineTo(x + size * 0.38, y + size * 0.3);
    ctx.moveTo(x + size * 0.55, y);
    ctx.lineTo(x + size * 0.55, y + size * 0.38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx, t) {
  // Back wall: deep teal plaster with damask diamonds.
  ctx.fillStyle = lin(ctx, 0, 0, 0, 540, [[0, '#1d2b3a'], [0.7, '#16222f'], [1, '#101922']]);
  ctx.fillRect(0, 0, W, 545);
  ctx.save();
  ctx.strokeStyle = 'rgba(214,178,106,0.07)';
  ctx.lineWidth = 1.2;
  for (let x = -80; x < W + 80; x += 64) {
    for (let y = 0; y < 540; y += 64) {
      ctx.beginPath();
      ctx.moveTo(x + 32, y);
      ctx.lineTo(x + 64, y + 32);
      ctx.lineTo(x + 32, y + 64);
      ctx.lineTo(x, y + 32);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
  speckle(ctx, 0, 0, W, 545, 900, '#d8c9a3', 0.05, 41);
  // Wainscot rail and skirting.
  woodPanel(ctx, 0, 468, W, 77, '#3a2a1c', '#241a10', 13);
  ctx.fillStyle = '#57402a';
  ctx.fillRect(0, 462, W, 8);
  ctx.fillStyle = 'rgba(255,220,160,0.14)';
  ctx.fillRect(0, 462, W, 2);
  for (let x = 26; x < W; x += 128) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 482, 96, 48);
    ctx.strokeStyle = 'rgba(255,220,160,0.08)';
    ctx.strokeRect(x + 3, 485, 90, 42);
  }
  // Floor: perspective planks running to the viewer.
  ctx.fillStyle = lin(ctx, 0, 545, 0, H, [[0, '#2c2014'], [1, '#17100a']]);
  ctx.fillRect(0, 545, W, H - 545);
  ctx.save();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 92, 545);
    ctx.lineTo(640 + i * 190, H);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const y = 552 + i * i * 9 + i * 16;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
  speckle(ctx, 0, 545, W, 175, 500, '#e8cf9e', 0.04, 97);
  // Rug with the dial order stitched in: Moon, Star, Sun.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(330, 575);
  ctx.lineTo(950, 575);
  ctx.lineTo(1040, 688);
  ctx.lineTo(240, 688);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, 575, 0, 688, [[0, '#5d2430'], [1, '#3d1620']]);
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(232,197,132,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 588, 680, 88);
  ctx.strokeStyle = 'rgba(232,197,132,0.3)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(316, 598, 648, 68);
  const rnd = seeded(5);
  ctx.fillStyle = 'rgba(232,197,132,0.5)';
  for (let i = 0; i < 70; i++) {
    ctx.beginPath();
    ctx.arc(320 + rnd() * 640, 596 + rnd() * 72, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSymbol(ctx, 'moon', 500, 590, 27, '#e8c584');
  drawSymbol(ctx, 'star', 640, 590, 29, '#f4dc9e');
  drawSymbol(ctx, 'sun', 780, 590, 27, '#e8c584');
  ctx.fillStyle = 'rgba(244,220,158,0.85)';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('M O O N', 500, 668);
  ctx.fillText('S T A R', 640, 668);
  ctx.fillText('S U N', 780, 668);
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 72, y = 64, w = 196, h = 300;
  // Moonlight shaft into the room.
  ctx.save();
  ctx.globalAlpha = 0.13 + Math.sin(t / 2600) * 0.02;
  const shaft = lin(ctx, x, y, x + 430, 620, [[0, '#bcd6ff'], [1, 'rgba(188,214,255,0)']]);
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 30);
  ctx.lineTo(x + w - 16, y + 60);
  ctx.lineTo(x + 470, 640);
  ctx.lineTo(x + 120, 650);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Arched frame.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#0a1430'], [0.6, '#14264d'], [1, '#1d3560']]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(23);
  for (let i = 0; i < 90; i++) {
    const sx = x + rnd() * w;
    const sy = y + rnd() * h * 0.85;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + i));
    ctx.fillStyle = '#eaf1ff';
    ctx.fillRect(sx, sy, 1.8, 1.8);
  }
  ctx.globalAlpha = 1;
  // Moon with halo and craters.
  glow(ctx, x + 132, y + 78, 86, 'rgba(190,214,255,0.55)', 0.8);
  ctx.fillStyle = '#eef3ff';
  ctx.beginPath();
  ctx.arc(x + 132, y + 78, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,178,214,0.5)';
  for (const [cx, cy, cr] of [[-10, -6, 7], [9, 8, 5], [2, -15, 4], [-4, 14, 4]]) {
    ctx.beginPath();
    ctx.arc(x + 132 + cx, y + 78 + cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rooftop silhouettes.
  ctx.fillStyle = '#081020';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 252);
  ctx.lineTo(x + 44, y + 226);
  ctx.lineTo(x + 88, y + 252);
  ctx.lineTo(x + 128, y + 232);
  ctx.lineTo(x + 168, y + 256);
  ctx.lineTo(x + w, y + 240);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[30, 268], [112, 262], [156, 274]]) ctx.fillRect(x + wx, y + wy, 7, 9);
  ctx.restore();
  // Frame, mullions, sill, curtains.
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,178,106,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 7, y + h);
  ctx.lineTo(x + 7, y + 92);
  ctx.quadraticCurveTo(x + 7, y + 7, x + w / 2, y + 7);
  ctx.quadraticCurveTo(x + w - 7, y + 7, x + w - 7, y + 92);
  ctx.lineTo(x + w - 7, y + h);
  ctx.stroke();
  ctx.strokeStyle = '#3c2b18';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 150);
  ctx.lineTo(x + w - 4, y + 150);
  ctx.moveTo(x + 4, y + 238);
  ctx.lineTo(x + w - 4, y + 238);
  ctx.stroke();
  woodPanel(ctx, x - 14, y + h, w + 28, 16, '#543d24', '#33241280'.slice(0, 7), 31);
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 6 : x + w - 34;
    ctx.fillStyle = lin(ctx, cx, 0, cx + 40, 0, [[0, '#4d1626'], [0.5, '#7a2440'], [1, '#431222']]);
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.quadraticCurveTo(cx + 42, y + 60, cx + 30, y + 180);
    ctx.quadraticCurveTo(cx + 24, y + 268, cx + 36, y + h + 4);
    ctx.lineTo(cx + 2, y + h + 4);
    ctx.quadraticCurveTo(cx - 6, y + 170, cx, y - 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,197,132,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 34, y + h + 2);
    ctx.quadraticCurveTo(cx + 22, y + 268, cx + 28, y + 180);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(x - 18, y - 14, w + 36, 7);
  ctx.beginPath();
  ctx.arc(x - 20, y - 10, 8, 0, Math.PI * 2);
  ctx.arc(x + w + 20, y - 10, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawFern(ctx, state, t) {
  const x = 168, baseY = 545;
  // Stand and pot.
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY);
  ctx.lineTo(x - 14, 470);
  ctx.moveTo(x + 34, baseY);
  ctx.lineTo(x + 14, 470);
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, 478);
  ctx.stroke();
  ctx.fillStyle = lin(ctx, x - 46, 0, x + 46, 0, [[0, '#6e3b26'], [0.5, '#9a5a38'], [1, '#5d2f1e']]);
  ctx.beginPath();
  ctx.moveTo(x - 48, 424);
  ctx.lineTo(x + 48, 424);
  ctx.lineTo(x + 34, 486);
  ctx.lineTo(x - 34, 486);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7c452c';
  rr(ctx, x - 54, 408, 108, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#2e1c10';
  ctx.beginPath();
  ctx.ellipse(x, 414, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Fronds, swaying a breath.
  const rnd = seeded(61);
  for (let i = 0; i < 26; i++) {
    const angle = -Math.PI / 2 + (rnd() - 0.5) * 2.1;
    const len = 74 + rnd() * 78;
    const sway = Math.sin(t / 1400 + i * 1.7) * 4;
    const tipX = x + Math.cos(angle) * len + sway;
    const tipY = 412 + Math.sin(angle) * len + Math.abs(Math.cos(angle)) * 34;
    ctx.strokeStyle = i % 3 === 0 ? '#2f7a4a' : '#1f5c36';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, 412);
    ctx.quadraticCurveTo(x + Math.cos(angle) * len * 0.55, 412 + Math.sin(angle) * len * 0.72, tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,220,150,0.5)';
    ctx.lineWidth = 1.6;
    for (let j = 1; j <= 5; j++) {
      const p = j / 6;
      const lx = x + (tipX - x) * p;
      const ly = 412 + (tipY - 412) * p - Math.sin(p * Math.PI) * 12;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 11 * Math.cos(angle + 0.9), ly + 11 * Math.sin(angle + 0.9));
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 11 * Math.cos(angle - 0.9), ly + 11 * Math.sin(angle - 0.9));
      ctx.stroke();
    }
  }
  if (!state.flags.fernSearched) {
    const tw = 0.55 + 0.45 * Math.sin(t / 280);
    glow(ctx, x + 30, 402, 26, 'rgba(255,214,120,0.8)', tw * 0.75);
    ctx.fillStyle = `rgba(255,226,150,${tw})`;
    ctx.beginPath();
    ctx.arc(x + 30, 402, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, state, t) {
  const x = 282, y = 402, w = 268;
  // Shadow, body, top.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 556, w / 2 + 16, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  woodPanel(ctx, x, y + 22, w, 118, '#4a331e', '#2e1f10', 17);
  woodPanel(ctx, x - 12, y, w + 24, 26, '#6b4a2a', '#452d16', 19);
  ctx.fillStyle = 'rgba(255,224,170,0.16)';
  ctx.fillRect(x - 12, y, w + 24, 3);
  // Legs and side panels.
  for (const lx of [x + 8, x + w - 24]) woodPanel(ctx, lx, y + 138, 16, 18, '#3a2814', '#221708', 21);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, y + 36, 66, 92);
  ctx.strokeRect(x + w - 82, y + 36, 66, 92);
  // The drawer: shut with a brass pull, or open showing its contents.
  const dx = x + 96, dy = y + 40, dw = 76, dh = 56;
  if (state.flags.drawerOpen) {
    ctx.fillStyle = '#170f07';
    ctx.fillRect(dx, dy, dw, dh);
    woodPanel(ctx, dx - 6, dy + dh - 8, dw + 12, 34, '#5a3f22', '#38260f', 23);
    ctx.fillStyle = '#e8dcc0';
    ctx.save();
    ctx.translate(dx + 20, dy + dh + 6);
    ctx.rotate(-0.08);
    ctx.fillRect(-14, -8, 30, 20);
    ctx.strokeStyle = 'rgba(90,70,40,0.7)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-10, -3 + i * 6);
      ctx.lineTo(11, -3 + i * 6);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    woodPanel(ctx, dx, dy, dw, dh, '#5d4023', '#3c2812', 23);
    ctx.strokeStyle = 'rgba(232,197,132,0.35)';
    ctx.strokeRect(dx + 6, dy + 6, dw - 12, dh - 12);
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2 - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8823f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dx + dw / 2, dy + dh / 2 + 6, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Green banker's lamp, lit.
  glow(ctx, x + 52, y - 34, 118, 'rgba(150,255,190,0.5)', 0.5 + Math.sin(t / 700) * 0.05);
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 52, y);
  ctx.quadraticCurveTo(x + 52, y - 44, x + 66, y - 52);
  ctx.stroke();
  ctx.fillStyle = '#6e5426';
  ctx.beginPath();
  ctx.ellipse(x + 52, y + 2, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lin(ctx, x + 30, y - 78, x + 104, y - 40, [[0, '#1f7a4d'], [0.55, '#35b06e'], [1, '#14532f']]);
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 42);
  ctx.quadraticCurveTo(x + 34, y - 80, x + 67, y - 80);
  ctx.quadraticCurveTo(x + 100, y - 80, x + 104, y - 42);
  ctx.quadraticCurveTo(x + 67, y - 30, x + 30, y - 42);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,246,200,0.9)';
  ctx.beginPath();
  ctx.ellipse(x + 67, y - 40, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Open book with the dial order in the margin.
  ctx.save();
  ctx.translate(x + 150, y - 8);
  ctx.fillStyle = '#5d2430';
  rr(ctx, -58, -16, 116, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(-30, -20, -52, -13);
  ctx.lineTo(-52, 10);
  ctx.quadraticCurveTo(-28, 3, 0, 11);
  ctx.quadraticCurveTo(28, 3, 52, 10);
  ctx.lineTo(52, -13);
  ctx.quadraticCurveTo(30, -20, 0, -12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(100,80,50,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-46, -7 + i * 5);
    ctx.lineTo(-8, -9 + i * 5);
    ctx.moveTo(8, -9 + i * 5);
    ctx.lineTo(46, -7 + i * 5);
    ctx.stroke();
  }
  drawSymbol(ctx, 'moon', -34, 22, 11, '#7a5a20');
  drawSymbol(ctx, 'star', 0, 22, 12, '#7a5a20');
  drawSymbol(ctx, 'sun', 34, 22, 11, '#7a5a20');
  ctx.restore();
  // Stack of books, pocket watch, scattered gears and papers.
  const bookCols = ['#274b63', '#6e2f35', '#2f5c40'];
  bookCols.forEach((c, i) => {
    const bx = x + 216 + (i % 2) * 5;
    const by = y - 14 - i * 15;
    ctx.fillStyle = c;
    rr(ctx, bx, by, 44, 14, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,226,190,0.85)';
    ctx.fillRect(bx + 4, by + 3, 34, 8);
    ctx.fillStyle = 'rgba(232,197,132,0.8)';
    ctx.fillRect(bx + 2, by + 2, 3, 10);
  });
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 206, y - 12, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f2e7c8';
  ctx.beginPath();
  ctx.arc(x + 206, y - 12, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + 206, y - 12);
  ctx.lineTo(x + 206, y - 20);
  ctx.moveTo(x + 206, y - 12);
  ctx.lineTo(x + 212, y - 9);
  ctx.stroke();
  const rnd = seeded(37);
  for (let i = 0; i < 5; i++) {
    const gx = x + 96 + rnd() * 60;
    const gy = y - 6 + rnd() * 8;
    ctx.strokeStyle = '#b08a42';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(gx, gy, 6 + rnd() * 4, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + i;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * 7, gy + Math.sin(a) * 7);
      ctx.lineTo(gx + Math.cos(a) * 10, gy + Math.sin(a) * 10);
      ctx.stroke();
    }
  }
}

function drawVent(ctx, state) {
  const x = 468, y = 176, w = 86, h = 64;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 4, y + 6, w, h, 6);
  ctx.fill();
  if (state.flags.ventOpen) {
    ctx.fillStyle = '#0a0d12';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#5a6672';
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 6);
    ctx.stroke();
    // Copper pipes and the empty fuse clips the fuse came from.
    ctx.strokeStyle = '#a86a3c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + h);
    ctx.lineTo(x + 14, y + 18);
    ctx.quadraticCurveTo(x + 14, y + 8, x + 30, y + 8);
    ctx.lineTo(x + w - 12, y + 8);
    ctx.stroke();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 3.4;
    for (const clipX of [x + 26, x + w - 26]) {
      ctx.beginPath();
      ctx.arc(clipX, y + 38, 8, Math.PI * 0.15, Math.PI * 1.7);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,180,90,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 38);
    ctx.lineTo(x + w - 34, y + 38);
    ctx.stroke();
    // The cover leans against the wall below, screws beside it.
    ctx.save();
    ctx.translate(x + 8, y + h + 10);
    ctx.rotate(0.06);
    ctx.fillStyle = lin(ctx, 0, 0, w, 0, [[0, '#7d8894'], [1, '#4c565f']]);
    rr(ctx, 0, 0, w - 14, 34, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    for (let i = 0; i < 3; i++) ctx.fillRect(9, 7 + i * 10, w - 32, 4.5);
    ctx.restore();
    ctx.fillStyle = '#c7d0d9';
    for (const [sx, sy] of [[x + w + 8, y + h + 18], [x + w + 18, y + h + 30]]) {
      ctx.beginPath(); ctx.arc(sx, sy, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#8b96a2'], [0.5, '#646f7a'], [1, '#454f58']]);
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(8,12,16,0.75)';
    for (let i = 0; i < 5; i++) {
      rr(ctx, x + 10, y + 10 + i * 11, w - 20, 5.5, 2.5);
      ctx.fill();
    }
    ctx.fillStyle = '#c7d0d9';
    for (const [sx, sy] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#39424b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 3, sy);
      ctx.lineTo(sx + 3, sy);
      ctx.stroke();
    }
  }
}

// Four constellations; the bright stars count 4, 7, 2, 9 — the keypad
// code, hidden in plain sight above the fireplace.
export const CONSTELLATIONS = [
  { name: 'The Key', bright: [[0.12, 0.62], [0.3, 0.44], [0.5, 0.5], [0.72, 0.3]] },
  { name: 'The River', bright: [[0.08, 0.3], [0.22, 0.46], [0.36, 0.38], [0.5, 0.56], [0.64, 0.46], [0.78, 0.62], [0.9, 0.5]] },
  { name: 'The Twins', bright: [[0.34, 0.42], [0.66, 0.42]] },
  { name: 'The Crown', bright: [[0.1, 0.66], [0.18, 0.4], [0.3, 0.6], [0.42, 0.32], [0.54, 0.58], [0.66, 0.3], [0.78, 0.58], [0.88, 0.42], [0.94, 0.68]] },
];

export function drawStarField(ctx, x, y, w, h, t, big = false) {
  ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, '#0b1633'], [0.65, '#13264d'], [1, '#1b3358']]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(101);
  for (let i = 0; i < 130; i++) {
    ctx.globalAlpha = 0.16 + rnd() * 0.4;
    ctx.fillStyle = '#cfe0ff';
    ctx.fillRect(x + rnd() * w, y + rnd() * h, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;
  // Hills and a lone tower along the bottom of the painting.
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * 0.82);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.7, x + w * 0.55, y + h * 0.84);
  ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.74, x + w, y + h * 0.86);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + w * 0.482, y + h * 0.62, w * 0.036, h * 0.26);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.474, y + h * 0.62);
  ctx.lineTo(x + w * 0.5, y + h * 0.52);
  ctx.lineTo(x + w * 0.526, y + h * 0.62);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + w * 0.494, y + h * 0.7, 4, 6);
  // The four constellations in quadrants.
  const quads = [[0.02, 0.04], [0.52, 0.04], [0.02, 0.46], [0.52, 0.46]];
  CONSTELLATIONS.forEach((con, qi) => {
    const qx = x + quads[qi][0] * w;
    const qy = y + quads[qi][1] * h;
    const qw = w * 0.46;
    const qh = h * 0.42;
    ctx.strokeStyle = 'rgba(170,200,255,0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    con.bright.forEach(([px, py], i) => {
      const sx = qx + px * qw;
      const sy = qy + py * qh;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    con.bright.forEach(([px, py], i) => {
      const sx = qx + px * qw;
      const sy = qy + py * qh;
      const pulse = 0.8 + 0.2 * Math.sin(t / 500 + qi * 3 + i);
      glow(ctx, sx, sy, big ? 20 : 13, 'rgba(255,230,160,0.75)', 0.65 * pulse);
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.arc(sx, sy, (big ? 4.4 : 3.2) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,243,207,0.85)';
      ctx.lineWidth = 1.4;
      const spike = (big ? 11 : 8) * pulse;
      ctx.beginPath();
      ctx.moveTo(sx - spike, sy);
      ctx.lineTo(sx + spike, sy);
      ctx.moveTo(sx, sy - spike);
      ctx.lineTo(sx, sy + spike);
      ctx.stroke();
    });
    if (big) {
      ctx.fillStyle = 'rgba(220,232,255,0.9)';
      ctx.font = 'italic 600 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(con.name, qx + qw / 2, qy + qh + 20);
    }
  });
}

function drawPainting(ctx, t) {
  const x = 584, y = 86, w = 252, h = 168;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x - 8, y - 4, w + 22, h + 22, 6);
  ctx.fill();
  const frame = lin(ctx, x, y, x + w, y + h, [[0, '#8a6a30'], [0.5, '#d9b96a'], [1, '#7a5c26']]);
  ctx.fillStyle = frame;
  rr(ctx, x - 12, y - 12, w + 24, h + 24, 6);
  ctx.fill();
  ctx.fillStyle = '#4a3814';
  rr(ctx, x - 5, y - 5, w + 10, h + 10, 3);
  ctx.fill();
  drawStarField(ctx, x, y, w, h, t);
  ctx.strokeStyle = 'rgba(255,240,200,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 9, y - 9, w + 18, h + 18);
  // Brass plaque.
  ctx.fillStyle = '#c9a45c';
  rr(ctx, x + w / 2 - 62, y + h - 24, 124, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#3a2a0c';
  ctx.font = '600 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COUNT WHAT STAYS BRIGHT', x + w / 2, y + h - 11);
}

function drawFireplace(ctx, state, t) {
  const x = 588, y = 330, w = 244;
  // Stone surround.
  ctx.fillStyle = lin(ctx, x, y, x, y + 215, [[0, '#4c4238'], [1, '#2e2721']]);
  ctx.fillRect(x, y, w, 215);
  const rnd = seeded(53);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const yy = y + row * 31;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    for (let col = 0; col < 4; col++) {
      const xx = x + ((col + (row % 2) * 0.5) * w) / 4;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + 31);
      ctx.stroke();
    }
  }
  speckle(ctx, x, y, w, 215, 420, '#e8d9b8', 0.06, 59);
  // Mantel shelf with candlesticks and a small clock.
  woodPanel(ctx, x - 16, y - 18, w + 32, 20, '#5d4023', '#38260f', 29);
  for (const cx of [x + 26, x + w - 26]) {
    glow(ctx, cx, y - 52, 44, 'rgba(255,190,90,0.65)', 0.55 + Math.sin(t / 240 + cx) * 0.1);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(cx - 4, y - 48, 8, 30);
    ctx.fillStyle = '#8a6a30';
    ctx.fillRect(cx - 9, y - 20, 18, 5);
    const flick = Math.sin(t / 130 + cx * 2) * 2;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.4, y - 56, 4.5, 9 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0c0';
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.4, y - 53, 2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#33241280'.slice(0, 7);
  rr(ctx, x + w / 2 - 30, y - 62, 60, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#f2e7c8';
  ctx.beginPath();
  ctx.arc(x + w / 2, y - 40, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 40);
  ctx.lineTo(x + w / 2, y - 53);
  ctx.moveTo(x + w / 2, y - 40);
  ctx.lineTo(x + w / 2 - 9, y - 34);
  ctx.stroke();
  // Firebox, logs, flames, embers.
  const fx = x + 52, fy = y + 62, fw = w - 104, fh = 132;
  ctx.fillStyle = '#120b06';
  ctx.beginPath();
  ctx.moveTo(fx, fy + fh);
  ctx.lineTo(fx, fy + 34);
  ctx.quadraticCurveTo(fx + fw / 2, fy - 22, fx + fw, fy + 34);
  ctx.lineTo(fx + fw, fy + fh);
  ctx.closePath();
  ctx.fill();
  glow(ctx, fx + fw / 2, fy + fh - 34, 190, 'rgba(255,140,50,0.55)', 0.62 + Math.sin(t / 310) * 0.08);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(fx, fy + fh);
  ctx.lineTo(fx, fy + 34);
  ctx.quadraticCurveTo(fx + fw / 2, fy - 22, fx + fw, fy + 34);
  ctx.lineTo(fx + fw, fy + fh);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    const phase = t / 260 + i * 1.93;
    const fxPos = fx + 18 + i * ((fw - 36) / 5) + Math.sin(phase) * 5;
    const fhgt = 52 + 26 * Math.abs(Math.sin(phase * 0.83)) + (i % 2) * 14;
    const grad = lin(ctx, 0, fy + fh, 0, fy + fh - fhgt, [[0, 'rgba(255,90,20,0.95)'], [0.55, 'rgba(255,160,40,0.9)'], [1, 'rgba(255,220,120,0)']]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fxPos - 15, fy + fh - 8);
    ctx.quadraticCurveTo(fxPos - 12, fy + fh - fhgt * 0.6, fxPos + Math.sin(phase * 1.7) * 7, fy + fh - fhgt);
    ctx.quadraticCurveTo(fxPos + 13, fy + fh - fhgt * 0.55, fxPos + 15, fy + fh - 8);
    ctx.closePath();
    ctx.fill();
  }
  // Logs.
  for (const [lx, ly, ang] of [[fx + 26, fy + fh - 16, 0.16], [fx + fw - 70, fy + fh - 12, -0.13], [fx + 52, fy + fh - 26, 0.05]]) {
    ctx.save();
    ctx.translate(lx + 26, ly);
    ctx.rotate(ang);
    ctx.fillStyle = '#3a2412';
    rr(ctx, -30, -8, 62, 16, 7);
    ctx.fill();
    ctx.fillStyle = '#c8a06a';
    ctx.beginPath();
    ctx.ellipse(30, 0, 6, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,0.8)';
    ctx.beginPath();
    ctx.ellipse(30, 0, 3.4, 4.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const ernd = seeded(71);
  for (let i = 0; i < 26; i++) {
    const ex = fx + 12 + ernd() * (fw - 24);
    const ey = fy + fh - 6 - ernd() * 14;
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t / 420 + i * 2.4));
    ctx.fillStyle = i % 3 ? '#ff7a26' : '#ffc46b';
    ctx.beginPath();
    ctx.arc(ex, ey, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Hearth stone and the crank hanging on its hook beside the fire.
  ctx.fillStyle = '#3d352c';
  ctx.fillRect(x - 8, y + 212, w + 16, 14);
  if (!state.inventory.includes('crank') && !state.flags.clockWound) {
    const cx = x + w - 18, cy = y + 84;
    ctx.strokeStyle = '#8a6a30';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 7, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#b08a42';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx, cy + 18);
    ctx.lineTo(cx + 24, cy + 18);
    ctx.lineTo(cx + 24, cy + 44);
    ctx.stroke();
    ctx.fillStyle = '#5d4023';
    rr(ctx, cx + 17, cy + 40, 14, 26, 6);
    ctx.fill();
    glow(ctx, cx + 10, cy + 16, 34, 'rgba(255,214,120,0.5)', 0.35 + 0.2 * Math.sin(t / 360));
  }
}

function drawGrandfatherClock(ctx, state, t) {
  const x = 862, y = 94, w = 104;
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, 552, 66, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  // Case with arched bonnet and finials.
  woodPanel(ctx, x, y + 26, w, 430, '#4a331e', '#2a1c0d', 43);
  ctx.fillStyle = lin(ctx, x, y, x, y + 60, [[0, '#5d4023'], [1, '#3c2812']]);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 58);
  ctx.lineTo(x - 6, y + 30);
  ctx.quadraticCurveTo(x + w / 2, y - 26, x + w + 6, y + 30);
  ctx.lineTo(x + w + 6, y + 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a45c';
  for (const fx of [x - 2, x + w / 2, x + w + 2]) {
    ctx.beginPath();
    ctx.arc(fx, y + (fx === x + w / 2 ? -16 : 22), 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(232,197,132,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 8, y + 34, w - 16, 412);
  // Dial: moon-phase arch, roman numerals, hands at five to midnight
  // until wound, then midnight exactly.
  const cx = x + w / 2, cy = y + 104;
  ctx.fillStyle = '#101c33';
  ctx.beginPath();
  ctx.arc(cx, cy - 44, 30, Math.PI, 0);
  ctx.fill();
  drawSymbol(ctx, 'moon', cx, cy - 56, 17, '#f4dc9e');
  ctx.fillStyle = '#e8dcc0';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(cx - 22 + i * 7.5, cy - 66 + Math.abs(i - 3) * 2.4, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lin(ctx, cx - 42, cy - 42, cx + 42, cy + 42, [[0, '#f6ecd2'], [1, '#dcc79c']]);
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#33270f';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 31, cy + Math.sin(a) * 31);
  });
  ctx.textBaseline = 'alphabetic';
  const minuteAngle = state.flags.clockWound ? -Math.PI / 2 : -Math.PI / 2 - (5 / 60) * Math.PI * 2;
  const hourAngle = state.flags.clockWound ? -Math.PI / 2 : -Math.PI / 2 - (5 / 720) * Math.PI * 2;
  ctx.strokeStyle = '#1c1508';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 22, cy + Math.sin(hourAngle) * 22);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 34, cy + Math.sin(minuteAngle) * 34);
  ctx.stroke();
  ctx.fillStyle = '#8a6a30';
  ctx.beginPath();
  ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
  ctx.fill();
  // Pendulum case: glass door, swinging pendulum, weights. Once the
  // clock is wound the case springs open and the iron key shows inside.
  const px = x + 16, py = y + 176, pw = w - 32, ph = 236;
  ctx.fillStyle = '#140d06';
  ctx.fillRect(px, py, pw, ph);
  const swing = Math.sin(t / (state.flags.clockWound ? 620 : 980)) * (state.flags.clockWound ? 0.34 : 0.16);
  const bobX = cx + Math.sin(swing) * 168;
  const bobY = py + 26 + Math.cos(swing) * 168;
  ctx.strokeStyle = '#a8823f';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, py + 26);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();
  const bobGrad = ctx.createRadialGradient(bobX - 6, bobY - 6, 2, bobX, bobY, 21);
  bobGrad.addColorStop(0, '#ffe9ae');
  bobGrad.addColorStop(0.55, '#c9a45c');
  bobGrad.addColorStop(1, '#7a5c26');
  ctx.fillStyle = bobGrad;
  ctx.beginPath();
  ctx.arc(bobX, bobY, 20, 0, Math.PI * 2);
  ctx.fill();
  drawSymbol(ctx, 'star', bobX, bobY, 15, 'rgba(58,42,12,0.8)');
  for (const wx of [px + 13, px + pw - 13]) {
    ctx.strokeStyle = 'rgba(200,170,110,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wx, py + 8);
    ctx.lineTo(wx, py + 128);
    ctx.stroke();
    ctx.fillStyle = lin(ctx, wx - 7, 0, wx + 7, 0, [[0, '#8a6a30'], [0.5, '#d9b96a'], [1, '#6e5426']]);
    rr(ctx, wx - 7, py + 128, 14, 52, 6);
    ctx.fill();
  }
  if (state.flags.caseOpen && !state.inventory.includes('ironKey') && !state.locks.padlock) {
    glow(ctx, cx, py + ph - 30, 40, 'rgba(255,214,120,0.7)', 0.55 + 0.25 * Math.sin(t / 300));
    drawSymbol(ctx, 'key', cx, py + ph - 30, 30, '#e8c584');
  }
  if (state.flags.caseOpen) {
    // Glass door swung open to the left.
    ctx.save();
    ctx.translate(px, py);
    ctx.transform(0.42, 0.06, 0, 1, -pw * 0.42, 0);
    ctx.fillStyle = 'rgba(190,220,255,0.13)';
    ctx.fillRect(0, 0, pw, ph);
    ctx.strokeStyle = '#5d4023';
    ctx.lineWidth = 7;
    ctx.strokeRect(0, 0, pw, ph);
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(190,220,255,0.08)';
    ctx.fillRect(px, py, pw, ph);
    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.moveTo(px + 8, py + ph);
    ctx.lineTo(px + 34, py);
    ctx.lineTo(px + 52, py);
    ctx.lineTo(px + 26, py + ph);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#5d4023';
    ctx.lineWidth = 6;
    ctx.strokeRect(px, py, pw, ph);
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath();
    ctx.arc(px + pw - 9, py + ph / 2, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  woodPanel(ctx, x - 8, y + 448, w + 16, 22, '#543d24', '#332412', 47);
}

export function drawPadlock(ctx, x, y, open, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = open ? '#9fb4c4' : '#7d8894';
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (open) {
    ctx.arc(-4, -16, 17, Math.PI * 0.95, Math.PI * 2.15);
  } else {
    ctx.arc(0, -14, 17, Math.PI, 0);
  }
  ctx.stroke();
  const body = lin(ctx, -26, -14, 26, 34, [[0, open ? '#b08a42' : '#8a6a30'], [0.5, open ? '#e3c078' : '#c9a45c'], [1, '#6e5426']]);
  ctx.fillStyle = body;
  rr(ctx, -27, -14, 54, 48, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,42,12,0.65)';
  ctx.lineWidth = 2;
  rr(ctx, -27, -14, 54, 48, 8);
  ctx.stroke();
  ctx.fillStyle = '#2a1e08';
  ctx.beginPath();
  ctx.arc(0, 6, 6.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-3, 8, 6, 13);
  ctx.restore();
}

function drawVaultDoor(ctx, state, t) {
  const x = 992, y = 62, w = 232, h = 492;
  // Stone arch surround.
  ctx.fillStyle = lin(ctx, x - 22, y, x + w + 22, y, [[0, '#3d352c'], [0.5, '#574c40'], [1, '#332b23']]);
  ctx.beginPath();
  ctx.moveTo(x - 22, y + h);
  ctx.lineTo(x - 22, y + 86);
  ctx.quadraticCurveTo(x + w / 2, y - 58, x + w + 22, y + 86);
  ctx.lineTo(x + w + 22, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + 92);
  ctx.quadraticCurveTo(x + w / 2, y - 30, x, y + 92);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  speckle(ctx, x - 22, y - 30, w + 44, h + 30, 380, '#e8d9b8', 0.05, 83);
  // Dawn light behind the door once it opens.
  if (state.won) {
    const open01 = Math.min(1, (performance.now() - state.finishedAt) / 1400);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 92);
    ctx.quadraticCurveTo(x + w / 2, y - 30, x + w, y + 92);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.clip();
    const dawn = lin(ctx, 0, y, 0, y + h, [[0, '#ffe9b8'], [0.55, '#ffc98a'], [1, '#ff9e6b']]);
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y - 40, w, h + 40);
    glow(ctx, x + w / 2, y + 210, 210, 'rgba(255,240,200,0.9)', 0.85 * open01);
    ctx.fillStyle = '#fff6dc';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 210, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,70,40,0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h - 70);
    ctx.quadraticCurveTo(x + w * 0.4, y + h - 116, x + w * 0.68, y + h - 76);
    ctx.quadraticCurveTo(x + w * 0.88, y + h - 52, x + w, y + h - 66);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    // The door itself, swung toward the viewer on its left hinge.
    ctx.translate(x, 0);
    ctx.transform(Math.max(0.08, 1 - open01 * 0.92), 0, -open01 * 0.05, 1, 0, 0);
    ctx.translate(-x, 0);
  }
  // Door leaf: riveted teal-iron with brass bands.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 92);
  ctx.quadraticCurveTo(x + w / 2, y - 30, x + w, y + 92);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#1f4a4a'], [0.5, '#173a3e'], [1, '#0f2b30']]);
  ctx.fillRect(x, y - 40, w, h + 40);
  speckle(ctx, x, y, w, h, 650, '#bfe8dd', 0.05, 89);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, y);
    ctx.lineTo(x + (w / 4) * i, y + h);
    ctx.stroke();
  }
  for (const by of [y + 118, y + 268, y + 418]) {
    ctx.fillStyle = lin(ctx, 0, by, 0, by + 26, [[0, '#8a6a30'], [0.5, '#d9b96a'], [1, '#6e5426']]);
    ctx.fillRect(x, by, w, 26);
    ctx.fillStyle = '#4a3814';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(x + 20 + i * 32, by + 13, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Round window with bars near the top.
  const wx = x + w / 2, wy = y + 66;
  ctx.fillStyle = '#0a1a26';
  ctx.beginPath();
  ctx.arc(wx, wy, 34, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, wx - 10, wy - 12, 30, 'rgba(190,214,255,0.6)', 0.7);
  ctx.fillStyle = '#eef3ff';
  ctx.beginPath();
  ctx.arc(wx - 10, wy - 12, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(wx, wy, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#2c2c30';
  ctx.lineWidth = 5;
  for (const off of [-17, 0, 17]) {
    ctx.beginPath();
    ctx.moveTo(wx + off, wy - 30);
    ctx.lineTo(wx + off, wy + 30);
    ctx.stroke();
  }
  ctx.restore();
  if (state.won) ctx.restore();
  if (state.won) return;

  // --- Lock I: the padlock on its hasp, centre of the door.
  const lockX = x + w / 2, lockY = y + 252;
  ctx.fillStyle = '#2c2c30';
  rr(ctx, lockX - 44, lockY - 58, 88, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#45454c';
  for (const off of [-32, 32]) {
    ctx.beginPath();
    ctx.arc(lockX + off, lockY - 45, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPadlock(ctx, lockX, lockY, state.locks.padlock, 1.15);
  lockLabel(ctx, lockX, lockY + 58, 'I · PADLOCK', state.locks.padlock);

  // --- Lock II: the keypad panel, dark until the fuse wakes it.
  const kx = x + 26, ky = y + 352;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, kx + 4, ky + 6, 82, 108, 10);
  ctx.fill();
  ctx.fillStyle = lin(ctx, kx, ky, kx + 82, ky + 108, [[0, '#3a4149'], [1, '#20262e']]);
  rr(ctx, kx, ky, 82, 108, 10);
  ctx.fill();
  ctx.strokeStyle = state.locks.keypad ? '#57d98a' : 'rgba(201,164,92,0.7)';
  ctx.lineWidth = 2.4;
  rr(ctx, kx, ky, 82, 108, 10);
  ctx.stroke();
  const lit = state.flags.fuseInstalled;
  ctx.fillStyle = state.locks.keypad ? '#12351f' : lit ? '#0d2b26' : '#0a0d10';
  rr(ctx, kx + 10, ky + 9, 62, 24, 4);
  ctx.fill();
  ctx.font = '700 16px "Courier New", monospace';
  ctx.textAlign = 'center';
  if (state.locks.keypad) {
    ctx.fillStyle = '#6dffa6';
    ctx.fillText('OPEN', kx + 41, ky + 27);
  } else if (lit) {
    ctx.fillStyle = '#5ef2c8';
    ctx.fillText(state.keypadEntry.padEnd(4, '·'), kx + 41, ky + 27);
  } else {
    ctx.fillStyle = '#39424b';
    ctx.fillText('····', kx + 41, ky + 27);
  }
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = kx + 13 + c * 21;
      const by = ky + 42 + r * 20;
      ctx.fillStyle = lit ? '#4c5866' : '#31383f';
      rr(ctx, bx, by, 17, 15, 3.5);
      ctx.fill();
      ctx.fillStyle = lit ? '#eaf6ff' : '#6b7682';
      ctx.font = '700 10px Georgia, serif';
      ctx.fillText(String(r * 3 + c + 1), bx + 8.5, by + 11.5);
    }
  }
  lockLabel(ctx, kx + 41, ky + 128, 'II · KEYPAD', state.locks.keypad);

  // --- Lock III: three symbol dial rings.
  const dx = x + w - 66, dy = y + 352;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, dx - 36, dy + 6, 82, 108, 10);
  ctx.fill();
  ctx.fillStyle = lin(ctx, dx - 40, dy, dx + 42, dy + 108, [[0, '#43331c'], [1, '#2a1f0f']]);
  rr(ctx, dx - 40, dy, 82, 108, 10);
  ctx.fill();
  ctx.strokeStyle = state.locks.dial ? '#57d98a' : 'rgba(201,164,92,0.7)';
  ctx.lineWidth = 2.4;
  rr(ctx, dx - 40, dy, 82, 108, 10);
  ctx.stroke();
  state.dialRings.forEach((ring, i) => {
    const ry = dy + 26 + i * 32;
    const ringGrad = ctx.createRadialGradient(dx - 5, ry - 5, 2, dx, ry, 17);
    ringGrad.addColorStop(0, '#ffe9ae');
    ringGrad.addColorStop(0.6, '#c9a45c');
    ringGrad.addColorStop(1, '#7a5c26');
    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.arc(dx, ry, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a0c';
    ctx.beginPath();
    ctx.arc(dx, ry, 11.5, 0, Math.PI * 2);
    ctx.fill();
    drawSymbol(ctx, DIAL_SYMBOLS[ring], dx, ry, 15, state.locks.dial ? '#6dffa6' : '#f4dc9e');
    ctx.fillStyle = 'rgba(244,220,158,0.8)';
    ctx.beginPath();
    ctx.moveTo(dx + 22, ry - 5);
    ctx.lineTo(dx + 30, ry);
    ctx.lineTo(dx + 22, ry + 5);
    ctx.fill();
  });
  lockLabel(ctx, dx + 1, dy + 128, 'III · DIAL', state.locks.dial);

  // Ring handle above the two panels.
  const hx = x + w / 2, hy = y + 338;
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(hx, hy, 15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath();
  ctx.arc(hx, hy - 15, 6, 0, Math.PI * 2);
  ctx.fill();
}

function lockLabel(ctx, x, y, text, open) {
  ctx.save();
  ctx.font = '700 12.5px Georgia, serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = open ? 'rgba(18,64,36,0.88)' : 'rgba(10,14,20,0.72)';
  rr(ctx, x - w / 2, y - 15, w, 21, 10);
  ctx.fill();
  ctx.strokeStyle = open ? 'rgba(109,255,166,0.8)' : 'rgba(232,197,132,0.45)';
  ctx.lineWidth = 1.2;
  rr(ctx, x - w / 2, y - 15, w, 21, 10);
  ctx.stroke();
  ctx.fillStyle = open ? '#a8ffc6' : '#e8c584';
  ctx.fillText(open ? `${text} ✓` : text, x, y);
  ctx.restore();
}

function drawDust(ctx, t) {
  const rnd = seeded(131);
  ctx.save();
  ctx.fillStyle = '#ffeec4';
  for (let i = 0; i < 46; i++) {
    const baseX = rnd() * W;
    const baseY = 60 + rnd() * 520;
    const drift = Math.sin(t / 3200 + i * 2.1) * 16;
    const fall = ((t / 90 + i * 37) % 90) - 45;
    ctx.globalAlpha = 0.05 + 0.1 * Math.abs(Math.sin(t / 1500 + i));
    ctx.beginPath();
    ctx.arc(baseX + drift, baseY + fall * 0.4, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx, t);
  drawWindow(ctx, t);
  drawVent(ctx, state);
  drawPainting(ctx, t);
  drawFireplace(ctx, state, t);
  drawGrandfatherClock(ctx, state, t);
  drawVaultDoor(ctx, state, t);
  drawDesk(ctx, state, t);
  drawFern(ctx, state, t);
  drawDust(ctx, t);
  // Vignette to pull the eye to the middle of the room.
  const v = ctx.createRadialGradient(W / 2, H / 2 - 30, 330, W / 2, H / 2, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,4,10,0.52)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
