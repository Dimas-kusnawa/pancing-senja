// WebAudio synth sounds only — no audio files.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.15, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination);
  o.start(); o.stop(c.currentTime + dur);
}

function noise(dur, vol, low) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low || 1200;
  const g = c.createGain(); g.gain.value = vol || 0.2;
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start();
}

export const sfx = {
  cast() { noise(0.35, 0.18, 900); tone(300, 0.25, 'sine', 0.08, 700); },
  splash() { noise(0.3, 0.3, 700); tone(220, 0.18, 'sine', 0.1, 90); },
  bite() { tone(880, 0.12, 'square', 0.12); setTimeout(() => tone(1174, 0.15, 'square', 0.12), 90); },
  reel() { tone(1400 + Math.random() * 400, 0.05, 'square', 0.05); },
  snap() { noise(0.15, 0.3, 3000); tone(180, 0.3, 'sawtooth', 0.15, 60); },
  catch() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.15), i * 110)); },
  coin() { tone(1320, 0.1, 'triangle', 0.12); setTimeout(() => tone(1760, 0.18, 'triangle', 0.12), 80); },
  click() { tone(600, 0.05, 'square', 0.06); },
  escape() { tone(400, 0.4, 'sawtooth', 0.1, 120); },
};
