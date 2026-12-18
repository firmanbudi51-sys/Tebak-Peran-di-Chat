class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(value: boolean) {
    this.muted = value;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainValue = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, "triangle", 0.05);
  }

  playSend() {
    this.playTone(440, 0.08, "sine", 0.06, 0);
    this.playTone(620, 0.1, "sine", 0.06, 0.05);
  }

  playReceive() {
    this.playTone(587.33, 0.09, "triangle", 0.05, 0);
    this.playTone(783.99, 0.12, "triangle", 0.05, 0.07);
  }

  playTick() {
    this.playTone(880, 0.04, "sine", 0.035);
  }

  playRevealWin() {
    this.playTone(523.25, 0.14, "triangle", 0.08, 0);
    this.playTone(659.25, 0.14, "triangle", 0.08, 0.1);
    this.playTone(783.99, 0.18, "triangle", 0.08, 0.2);
    this.playTone(1046.5, 0.32, "sine", 0.09, 0.3);
  }

  playRevealMiss() {
    this.playTone(392.0, 0.16, "triangle", 0.06, 0);
    this.playTone(329.63, 0.24, "triangle", 0.06, 0.14);
  }
}

export const soundFX = new SoundEffects();
