// audio.js — tiny WebAudio blips only. No audio files, no network.
// The context is created on the first user gesture, so nothing autoplays.

let ctx = null;

export function ensureAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch (e) {
    ctx = null;
  }
}

function tone(freq, dur, type, gain) {
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) {
    /* audio is decoration; a failure must never break the game */
  }
}

export function blip(freq, dur) {
  tone(freq || 440, dur || 0.08, 'triangle', 0.07);
}

export function chime() {
  tone(660, 0.12, 'sine', 0.08);
  setTimeout(() => tone(880, 0.18, 'sine', 0.08), 90);
}

export function fanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => tone(n, 0.3, 'triangle', 0.09), i * 130));
}
