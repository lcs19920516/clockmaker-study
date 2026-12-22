// Tiny WebAudio synth: clicks, chimes, lock clunks. No audio files.
let ctx = null, muted = false;
function toggleMute() { muted = !muted; return muted; }
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, dur = .12, type = 'sine', gain = .12, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  click: () => tone(620, .06, 'triangle', .06),
  pickup: () => { tone(880, .1, 'sine', .1); tone(1320, .14, 'sine', .1, .08); },
  unlock: () => { tone(220, .15, 'square', .08); tone(660, .2, 'sine', .12, .12); tone(990, .3, 'sine', .12, .24); },
  denied: () => tone(160, .22, 'sawtooth', .07),
  tick: () => tone(1400, .03, 'square', .03),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .35, 'sine', .12, i * .16)),
};
