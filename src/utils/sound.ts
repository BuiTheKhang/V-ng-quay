class LuckyDrawAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimerId: number | null = null;
  private musicGain: GainNode | null = null;
  private stepIndex = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startSpinMusic(): void {
    this.stopSpinMusic();
    const ctx = this.getContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.08);
    master.connect(ctx.destination);
    this.musicGain = master;
    this.stepIndex = 0;

    // Upbeat celebratory gala progression (C major -> G major -> A minor -> F/G tension)
    const arpeggioNotes = [
      523.25, 659.25, 783.99, 1046.5, // C5 E5 G5 C6
      587.33, 783.99, 987.77, 1174.66, // D5 G5 B5 D6
      523.25, 659.25, 880.0, 1046.5, // C5 E5 A5 C6
      587.33, 698.46, 880.0, 1174.66, // D5 F5 A5 D6
    ];
    const bassNotes = [130.81, 196.0, 110.0, 146.83]; // C3, G3, A2, D3

    const playStep = () => {
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const idx = this.stepIndex;

      // Bright plucky arpeggio note
      const arpOsc = this.ctx.createOscillator();
      const arpGain = this.ctx.createGain();
      arpOsc.type = 'triangle';
      arpOsc.frequency.setValueAtTime(arpeggioNotes[idx % arpeggioNotes.length], now);

      arpGain.gain.setValueAtTime(0.001, now);
      arpGain.gain.linearRampToValueAtTime(0.26, now + 0.012);
      arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      arpOsc.connect(arpGain);
      arpGain.connect(this.musicGain);
      arpOsc.start(now);
      arpOsc.stop(now + 0.14);

      // Rhythmic pulse / bass on every 2nd step
      if (idx % 2 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        const barIdx = Math.floor(idx / 4) % bassNotes.length;

        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassNotes[barIdx], now);

        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(0.32, now + 0.015);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        bassOsc.connect(bassGain);
        bassGain.connect(this.musicGain);
        bassOsc.start(now);
        bassOsc.stop(now + 0.24);
      }

      // Crisp hi-hat tick for wheel excitement
      const tickOsc = this.ctx.createOscillator();
      const tickGain = this.ctx.createGain();
      tickOsc.type = 'square';
      tickOsc.frequency.setValueAtTime(idx % 2 === 0 ? 1400 : 1050, now);

      tickGain.gain.setValueAtTime(0.045, now);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      tickOsc.connect(tickGain);
      tickGain.connect(this.musicGain);
      tickOsc.start(now);
      tickOsc.stop(now + 0.03);

      this.stepIndex += 1;
    };

    playStep();
    this.musicTimerId = window.setInterval(playStep, 125);
  }

  public stopSpinMusic(): void {
    if (this.musicTimerId !== null) {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }

    if (this.musicGain && this.ctx) {
      const gainNode = this.musicGain;
      const now = this.ctx.currentTime;
      try {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.05);
        window.setTimeout(() => {
          try {
            gainNode.disconnect();
          } catch {
            // Ignore
          }
        }, 70);
      } catch {
        // Ignore
      }
      this.musicGain = null;
    }
  }

  public playFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Celebratory C5 - E5 - G5 - C6 arpeggio + rich final chord
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const duration = idx === notes.length - 1 ? 0.75 : 0.24;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.06);
    });
  }
}

export const soundEngine = new LuckyDrawAudioEngine();
