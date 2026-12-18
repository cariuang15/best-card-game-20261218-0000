// Synthesised WebAudio: soft plucks for cards, a chime for resonance,
// a low thud for hits. No audio files, nothing loaded over the network.
let ctx = null;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

const SUIT_NOTES = { ember: 392, wave: 330, leaf: 440, star: 523 };

export const sfx = {
  deal() { tone(660, 0.09, 'triangle', 0.05, 880); },
  play(suit) { tone(SUIT_NOTES[suit] || 440, 0.22, 'triangle', 0.12); },
  resonance() { tone(784, 0.3, 'sine', 0.14); setTimeout(() => tone(1175, 0.4, 'sine', 0.12), 90); },
  hurt() { tone(140, 0.25, 'sawtooth', 0.1, 70); },
  shield() { tone(520, 0.18, 'sine', 0.09, 700); },
  heal() { tone(587, 0.3, 'sine', 0.1, 880); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.13), i * 140)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.11), i * 170)); },
};
