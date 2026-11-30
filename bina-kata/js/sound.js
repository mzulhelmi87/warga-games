// Bina Kata's sounds, synthesised (no files to download): a pop for each letter traced (rising
// with the word), a chord for a word (fuller for 6 letters or more), a buzz for a miss, a
// flutter for Kocok, a tick in the last 10 seconds, and a falling tune when time is up.
let ctx = null;
let muted = false;

export const setMuted = (m) => { muted = m; };

/** Creates or wakes the audio context; call from a tap (browsers require one). */
export function unlockSound() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx?.state === 'suspended') ctx.resume();
}

function tone(type, from, to, gain, length, delay = 0) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, now);
  if (to !== from) osc.frequency.linearRampToValueAtTime(to, now + length * 0.9);
  g.gain.setValueAtTime(gain, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + length);
  osc.connect(g).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + length + 0.02);
}

const POP = [330, 370, 415, 494, 554, 659, 740, 831, 988];

/** pop (`n` = letters so far) · word (`n` = its length) · miss · shuffle · tick · end */
export function play(name, n = 1) {
  if (muted || !ctx || ctx.state !== 'running') return;
  if (name === 'pop') {
    const f = POP[Math.min(Math.max(0, n - 1), POP.length - 1)];
    tone('sine', f, f, 0.11, 0.085);
  }
  if (name === 'word') {
    const chord = n >= 6 ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
    chord.forEach((f, i) => tone('triangle', f, f, 0.13, 0.2, i * 0.05));
  }
  if (name === 'miss') tone('sawtooth', 185, 135, 0.065, 0.14);
  if (name === 'shuffle') [310, 430, 560].forEach((f, i) => tone('sine', f, f, 0.08, 0.08, i * 0.038));
  if (name === 'tick') tone('sine', 880, 880, 0.045, 0.045);
  if (name === 'end') [587.33, 523.25, 440, 349.23].forEach((f, i) => tone('triangle', f, f, 0.12, 0.26, i * 0.11));
}
