// audio.js — tiny WebAudio synth: no audio files, just oscillator blips.
// A soft pentatonic palette keeps every cue pleasant; M or the button mutes.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

// One enveloped note. `slide` bends the pitch for whooshes and falls.
function note(freq, { at = 0, dur = 0.16, type = "sine", gain = 0.12, slide = 0 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Named cues the game fires; each is a small chord or arpeggio.
export const sfx = {
  select() { note(660, { dur: 0.08, type: "triangle", gain: 0.06 }); },
  play() {
    note(392, { type: "triangle", gain: 0.1 });
    note(587, { at: 0.07, type: "triangle", gain: 0.1 });
    note(880, { at: 0.14, dur: 0.22, type: "sine", gain: 0.08 });
  },
  draw() { note(523, { dur: 0.1, type: "triangle", gain: 0.05, slide: 160 }); },
  strike() { note(196, { dur: 0.18, type: "sawtooth", gain: 0.07, slide: -110 }); },
  heroHit() {
    note(147, { dur: 0.3, type: "square", gain: 0.08, slide: -60 });
    note(98, { at: 0.05, dur: 0.35, type: "sine", gain: 0.14 });
  },
  shield() { note(1047, { dur: 0.2, type: "sine", gain: 0.09 }); note(1568, { at: 0.04, dur: 0.24, gain: 0.05 }); },
  heal() { [523, 659, 784].forEach((f, i) => note(f, { at: i * 0.09, dur: 0.24, gain: 0.07 })); },
  down() { note(330, { dur: 0.35, type: "triangle", gain: 0.09, slide: -220 }); },
  turn() { note(440, { dur: 0.12, type: "triangle", gain: 0.06 }); note(659, { at: 0.09, dur: 0.16, gain: 0.06 }); },
  denied() { note(185, { dur: 0.14, type: "square", gain: 0.05 }); },
  win() {
    [392, 523, 659, 784, 1047].forEach((f, i) =>
      note(f, { at: i * 0.13, dur: 0.5, type: "triangle", gain: 0.11 }));
    note(1319, { at: 0.7, dur: 0.9, gain: 0.08 });
  },
  lose() {
    [392, 370, 330, 262].forEach((f, i) =>
      note(f, { at: i * 0.22, dur: 0.55, type: "triangle", gain: 0.1 }));
  },
};
