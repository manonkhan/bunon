/**
 * Classic Italian Ambient Music Synthesizer (Web Audio API).
 * Gentle Neapolitan/Cinema-style acoustic plucked arpeggios + warm sustained strings in slow 3/4 waltz time.
 */
export class ItalianAmbientAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.timerId = null;
    this.step = 0;

    // Classic Italian romantic progression in A minor / C major (slow 3/4 waltz)
    this.progression = [
      { root: 110.0, arp: [220.0, 261.63, 329.63, 440.0, 329.63, 261.63] }, // Am
      { root: 146.83, arp: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23] }, // Dm7
      { root: 98.0, arp: [246.94, 293.66, 392.0, 493.88, 392.0, 293.66] }, // G6
      { root: 130.81, arp: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63] }, // Cmaj7
      { root: 87.31, arp: [220.0, 261.63, 349.23, 440.0, 349.23, 261.63] }, // Fmaj7
      { root: 82.41, arp: [207.65, 246.94, 329.63, 415.3, 329.63, 246.94] }  // E7 (classic Italian cadence)
    ];
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.2;

    this.warmFilter = this.ctx.createBiquadFilter();
    this.warmFilter.type = "lowpass";
    this.warmFilter.frequency.value = 2400;
    this.warmFilter.Q.value = 0.6;

    this.warmFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
  }

  // Soft mandolin / classical nylon guitar pluck
  playPluck(freq, time, duration = 1.4, vol = 0.065) {
    const osc = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    oscOver.type = "sine";
    oscOver.frequency.setValueAtTime(freq * 2, time);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(vol, time + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

    osc.connect(gain);
    oscOver.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.warmFilter);

    osc.start(time);
    oscOver.start(time);
    osc.stop(time + duration + 0.05);
    oscOver.stop(time + duration + 0.05);
  }

  // Warm Italian string / accordion-pad swell on bar start
  playStringPad(notes, time, duration = 2.6) {
    notes.forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.024, time + 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0006, time + duration);

      osc.connect(gain);
      gain.connect(this.warmFilter);
      osc.start(time);
      osc.stop(time + duration + 0.05);
    });
  }

  tick() {
    if (!this.isPlaying || !this.ctx) return;

    const now = this.ctx.currentTime + 0.05;
    const barIdx = Math.floor(this.step / 6) % this.progression.length;
    const beat = this.step % 6;
    const chord = this.progression[barIdx];

    if (beat === 0) {
      // Warm bass + soft string chord swell
      this.playPluck(chord.root, now, 2.2, 0.09);
      this.playStringPad(chord.arp.slice(0, 3), now, 2.6);
    }

    // Flowing Italian 6/8 arpeggio
    this.playPluck(chord.arp[beat], now, 1.35, 0.052);
    this.step += 1;
  }

  async toggle() {
    this.init();
    if (!this.ctx) return false;

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    if (this.isPlaying) {
      this.stop();
      return false;
    }

    this.isPlaying = true;
    this.tick();
    this.timerId = setInterval(() => this.tick(), 460);
    return true;
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
