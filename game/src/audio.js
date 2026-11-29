// Ember Fist Duel — WebAudio synthesized hits, whoosh, KO sting, round jingle.
// One job: make every sound from oscillators and noise, no audio files.

const AudioSys = {
  ctx: null,
  muted: false,

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, dur, type, vol, slideTo) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },

  noise(dur, vol, lowpass) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    let node = src;
    if (lowpass) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = lowpass;
      src.connect(filter);
      node = filter;
    }
    node.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  },

  whoosh(strength) {
    this.noise(0.12, 0.08 + 0.08 * (strength || 0.5), 2400);
  },

  hit(kind) {
    if (kind === 'heavy') {
      this.noise(0.16, 0.3, 900);
      this.tone(140, 0.14, 'square', 0.2, 55);
    } else if (kind === 'special') {
      this.noise(0.35, 0.35, 1600);
      this.tone(220, 0.3, 'sawtooth', 0.22, 40);
    } else {
      this.noise(0.08, 0.22, 1800);
      this.tone(220, 0.08, 'square', 0.16, 90);
    }
  },

  block() {
    this.tone(520, 0.06, 'triangle', 0.14, 380);
    this.noise(0.05, 0.1, 3200);
  },

  jump() {
    this.tone(300, 0.12, 'sine', 0.1, 520);
  },

  special() {
    this.tone(180, 0.35, 'sawtooth', 0.2, 720);
    this.noise(0.3, 0.16, 3000);
  },

  ko() {
    this.noise(0.5, 0.35, 700);
    this.tone(90, 0.5, 'sawtooth', 0.25, 30);
    this.tone(440, 0.18, 'square', 0.12, 440);
    setTimeout(() => this.tone(330, 0.22, 'square', 0.12, 330), 160);
    setTimeout(() => this.tone(220, 0.4, 'square', 0.14, 220), 360);
  },

  roundJingle() {
    this.tone(523, 0.12, 'square', 0.12, 523);
    setTimeout(() => this.tone(659, 0.12, 'square', 0.12, 659), 120);
    setTimeout(() => this.tone(784, 0.22, 'square', 0.14, 784), 240);
  },

  winJingle() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.25, 'square', 0.13, n), i * 140));
  },
};
