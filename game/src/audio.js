// Procedural WebAudio sounds for The Clockmaker's Vault.
// Every sound is synthesised live: no audio files, no network requests.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startRoomTone();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.15, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.12, freq = 1800, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startRoomTone() {
  // A barely-there brown-noise hush so the room feels alive, plus a slow
  // clock tick that the main loop can lean on.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const g = ctx.createGain();
  g.gain.value = 0.035;
  src.connect(filter).connect(g).connect(master);
  src.start();
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.08); },
  hoverTick() { tone(1180, 0.03, 'sine', 0.02); },
  pickup() { tone(740, 0.12, 'triangle', 0.12, 1180); noiseBurst(0.06, 0.05, 3200); },
  keyTurn() { noiseBurst(0.09, 0.14, 2400); tone(196, 0.16, 'square', 0.05, 147, 0.05); },
  drawer() { noiseBurst(0.35, 0.1, 700); tone(98, 0.3, 'sine', 0.08, 73); },
  screw() { for (let i = 0; i < 4; i++) noiseBurst(0.05, 0.09, 2800, i * 0.11); },
  clunk() { tone(82, 0.28, 'sine', 0.22, 55); noiseBurst(0.12, 0.1, 500); },
  beep(digit) { tone(520 + digit * 46, 0.11, 'square', 0.05); },
  deny() { tone(220, 0.18, 'square', 0.07); tone(185, 0.24, 'square', 0.07, null, 0.16); },
  accept() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.1)); },
  dialTurn() { noiseBurst(0.07, 0.12, 1500); tone(330, 0.09, 'triangle', 0.07, 262); },
  chime() { [1046, 784, 659, 523].forEach((f, i) => tone(f, 0.9, 'sine', 0.1, null, i * 0.22)); },
  paper() { noiseBurst(0.22, 0.07, 4200); },
  doorCreak() {
    tone(140, 1.1, 'sawtooth', 0.035, 210);
    tone(96, 1.2, 'triangle', 0.08, 64, 0.1);
    noiseBurst(0.8, 0.05, 900, 0.15);
  },
  win() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 1.1, 'triangle', 0.13, null, i * 0.16));
    noiseBurst(0.5, 0.04, 6000, 0.4);
  },
};
