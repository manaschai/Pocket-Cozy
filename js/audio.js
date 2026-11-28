// Cozy Web Audio Synthesizer - Zero-dependency sound effects
(() => {
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, type = 'sine', duration = 0.12, delay = 0, volume = 0.14) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop() {
    this.playTone(520, 'triangle', 0.07, 0, 0.12);
  }

  playPackRip() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    // White noise burst for foil wrapper tear
    const bufferSize = this.ctx.sampleRate * 0.22;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(3200, this.ctx.currentTime + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();

    // Followed by a cheerful sparkle chord
    this.playTone(523.25, 'triangle', 0.18, 0.12, 0.11);
    this.playTone(659.25, 'triangle', 0.18, 0.17, 0.11);
    this.playTone(783.99, 'triangle', 0.24, 0.22, 0.12);
  }

  playCardFlip(rarity = 'common', finish = 'standard') {
    if (rarity === 'secret' || finish === 'prismatic' || finish === 'gold') {
      // Magical arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 'sine', 0.28, idx * 0.055, 0.15);
      });
    } else if (rarity === 'rare' || finish === 'holo') {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((n, idx) => {
        this.playTone(n, 'triangle', 0.22, idx * 0.05, 0.13);
      });
    } else if (rarity === 'uncommon') {
      this.playTone(440, 'triangle', 0.12, 0, 0.11);
      this.playTone(587.33, 'triangle', 0.16, 0.05, 0.11);
    } else {
      this.playTone(380, 'sine', 0.09, 0, 0.1);
      this.playTone(460, 'sine', 0.1, 0.03, 0.08);
    }
  }

  playCoin() {
    this.playTone(987.77, 'sine', 0.08, 0, 0.11);
    this.playTone(1318.51, 'sine', 0.18, 0.06, 0.13);
  }

  playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.22, idx * 0.07, 0.14);
    });
  }
}

window.CozyTCG = window.CozyTCG || {};
window.CozyTCG.sound = new SoundEngine();
})();
