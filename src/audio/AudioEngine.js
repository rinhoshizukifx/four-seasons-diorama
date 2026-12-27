/**
 * Zero-dependency Web Audio API procedural soundscape & tactile interaction foley.
 * Stays silent until explicitly enabled by the user (mobile autoplay compliant).
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.masterGain = null;
    this.windFilter = null;
    this.windGain = null;
    this.chimeTimer = 0;
  }

  _init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    // Continuous filtered pink/brown noise bed for seasonal wind ambience
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 420;
    this.windFilter.Q.value = 1.6;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.16;

    noiseSrc.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    noiseSrc.start();
  }

  toggle() {
    this._init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.enabled = !this.enabled;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.enabled ? 0.42 : 0.0001, now, 0.25);
    return this.enabled;
  }

  update(dt, seasonState, windSurge = 0) {
    if (!this.enabled || !this.ctx || !this.windFilter) return;
    const now = this.ctx.currentTime;

    // Modulate ambient wind resonance by season
    // Spring: airy 520Hz, Summer: soft warm 340Hz, Autumn: crisp rustle 460Hz, Winter: cool 680Hz
    const seasonFreqs = [520, 340, 460, 690];
    const targetFreq = seasonFreqs[seasonState.nearestIndex] + windSurge * 280;
    this.windFilter.frequency.setTargetAtTime(targetFreq, now, 0.35);
    this.windGain.gain.setTargetAtTime(0.14 + windSurge * 0.16, now, 0.25);

    // Occasional delicate poetic wind-chime / harmonic tone
    this.chimeTimer -= dt;
    if (this.chimeTimer <= 0) {
      this.chimeTimer = 3.2 + Math.random() * 4.5;
      this._playAmbientNote(seasonState.nearestIndex);
    }
  }

  _playAmbientNote(seasonIndex) {
    if (!this.enabled || !this.ctx) return;
    const scales = [
      [523.25, 587.33, 659.25, 783.99, 987.77], // Spring: luminous pentatonic C major
      [440.0, 523.25, 587.33, 659.25, 783.99],  // Summer: warm gentle A minor / C
      [392.0, 440.0, 523.25, 587.33, 659.25],   // Autumn: nostalgic G pentatonic
      [659.25, 783.99, 987.77, 1174.66, 1318.5], // Winter: crystalline high bell tones
    ];
    const notes = scales[seasonIndex] || scales[2];
    const freq = notes[Math.floor(Math.random() * notes.length)];

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.7);
  }

  playPondRipple(isFrozen = false) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (isFrozen) {
      // Crystalline ice sparkle chime
      osc.type = 'triangle';
      const base = 1150 + Math.random() * 450;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    } else {
      // Soft water droplet plop
      osc.type = 'sine';
      const start = 360 + Math.random() * 140;
      osc.frequency.setValueAtTime(start, now);
      osc.frequency.exponentialRampToValueAtTime(start * 2.1, now + 0.12);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    }

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  playTreeRustle() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Soft two-note harp rustle
    [587.33, 783.99, 987.77].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * (0.98 + Math.random() * 0.04), now + i * 0.055);
      gain.gain.setValueAtTime(0.0001, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.055 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.85);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.9);
    });
  }

  playCabinToggle(isLit) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isLit ? 329.63 : 261.63, now);
    osc.frequency.exponentialRampToValueAtTime(isLit ? 523.25 : 196.0, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playCloudWind() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.windFilter && this.windGain) {
      this.windFilter.frequency.exponentialRampToValueAtTime(980, now + 0.45);
      this.windGain.gain.linearRampToValueAtTime(0.32, now + 0.35);
    }
  }
}
