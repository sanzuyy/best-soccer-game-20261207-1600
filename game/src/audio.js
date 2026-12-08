// Sunset Strikers — synthesized sound effects.
// One clear job: make every sound with WebAudio oscillators, no audio files.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = null) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, gain, when = 0, filterFreq = 1200) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ac.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    kick() {
      tone(140, 0.12, 'sine', 0.5, 0, 55);
      noise(0.06, 0.25, 0, 900);
    },
    click() {
      tone(880, 0.06, 'square', 0.12);
    },
    whistle(blasts = 1) {
      for (let i = 0; i < blasts; i++) {
        tone(2350, 0.28, 'square', 0.14, i * 0.38);
        tone(2450, 0.28, 'sine', 0.1, i * 0.38);
      }
    },
    goalCheer() {
      noise(1.4, 0.35, 0, 900);
      tone(523, 0.16, 'triangle', 0.22, 0.05);
      tone(659, 0.16, 'triangle', 0.22, 0.2);
      tone(784, 0.3, 'triangle', 0.25, 0.35);
    },
    fullTime() {
      tone(2350, 0.3, 'square', 0.14, 0);
      tone(2350, 0.3, 'square', 0.14, 0.4);
      tone(2350, 0.7, 'square', 0.16, 0.8);
    },
  };
}
