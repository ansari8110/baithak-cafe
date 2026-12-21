// Original game sounds, synthesised live with the Web Audio API (no audio files).
let ac = null, master = null;
let muted = localStorage.getItem('baithak-muted') === '1';

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
// Browsers only allow audio after a tap or key press, so unlock on the first one.
['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => ctx(), { once: true, capture: true }));

function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0, attack = 0.005 } = {}) {
  const a = ctx(); if (!a || muted) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, { vol = 0.25, at = 0, freq = 2000, q = 1 } = {}) {
  const a = ctx(); if (!a || muted) return;
  const t = a.currentTime + at, len = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

export const sfx = {
  tap: () => tone(660, 0.06, { type: 'triangle', vol: 0.2 }),
  select: () => { tone(520, 0.05, { type: 'triangle', vol: 0.2 }); tone(780, 0.06, { type: 'triangle', vol: 0.18, at: 0.04 }); },
  // Dice: a handful of wooden clacks, then a final thunk.
  dice: () => { for (let i = 0; i < 7; i++) noise(0.04, { vol: 0.35, at: i * 0.055 + Math.random() * 0.02, freq: 1400 + Math.random() * 1600, q: 4 }); noise(0.09, { vol: 0.45, at: 0.42, freq: 700, q: 2 }); },
  step: () => tone(880, 0.05, { type: 'square', vol: 0.08, slide: 200 }),
  move: () => { tone(420, 0.08, { type: 'triangle', vol: 0.25, slide: 300 }); noise(0.03, { vol: 0.15, at: 0.06, freq: 3000 }); },
  capture: () => { tone(700, 0.35, { type: 'sawtooth', vol: 0.18, slide: -550 }); noise(0.15, { vol: 0.3, freq: 500, at: 0.05 }); },
  home: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { type: 'triangle', vol: 0.25, at: i * 0.08 })),
  six: () => { tone(988, 0.1, { type: 'square', vol: 0.12 }); tone(1319, 0.15, { type: 'square', vol: 0.12, at: 0.08 }); },
  win: () => { [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'square', vol: 0.13, at: i * 0.12 })); [262, 330, 392].forEach((f) => tone(f, 0.9, { type: 'triangle', vol: 0.15, at: 0.6 })); },
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.28, { type: 'triangle', vol: 0.22, at: i * 0.2 })),
  point: () => { tone(784, 0.08, { type: 'square', vol: 0.12 }); tone(1175, 0.14, { type: 'square', vol: 0.12, at: 0.07 }); },
  bad: () => tone(180, 0.25, { type: 'sawtooth', vol: 0.15, slide: -60 }),
  jump: () => tone(300, 0.15, { type: 'square', vol: 0.12, slide: 500 }),
  coin: () => { tone(988, 0.06, { type: 'square', vol: 0.12 }); tone(1319, 0.12, { type: 'square', vol: 0.12, at: 0.05 }); },
  shoot: () => tone(900, 0.08, { type: 'square', vol: 0.08, slide: -600 }),
  boom: () => noise(0.35, { vol: 0.5, freq: 300, q: 0.7 }),
  hit: () => noise(0.05, { vol: 0.3, freq: 1800, q: 3 }),
  ball: () => { tone(1200, 0.03, { type: 'sine', vol: 0.25 }); noise(0.02, { vol: 0.2, freq: 4000, q: 3 }); },
  pocket: () => { tone(220, 0.2, { type: 'sine', vol: 0.3, slide: -120 }); noise(0.1, { vol: 0.2, freq: 400, at: 0.03 }); },
  cue: () => { noise(0.05, { vol: 0.4, freq: 1200, q: 2 }); tone(300, 0.06, { type: 'triangle', vol: 0.2 }); },
  card: () => noise(0.08, { vol: 0.3, freq: 5000, q: 0.8 }),
  flip: () => { noise(0.05, { vol: 0.25, freq: 4500, q: 1 }); tone(600, 0.05, { type: 'triangle', vol: 0.1, at: 0.02 }); },
  drop: () => { tone(500, 0.18, { type: 'triangle', vol: 0.2, slide: -250 }); noise(0.05, { vol: 0.25, freq: 900, at: 0.15 }); },
  beep: () => tone(440, 0.12, { type: 'square', vol: 0.1 }),
  go: () => tone(880, 0.25, { type: 'square', vol: 0.15 }),
  check: () => { tone(880, 0.12, { type: 'square', vol: 0.14 }); tone(880, 0.12, { type: 'square', vol: 0.14, at: 0.16 }); },
  isMuted: () => muted,
  toggle() { muted = !muted; localStorage.setItem('baithak-muted', muted ? '1' : '0'); if (!muted) this.select(); return muted; },
};
