class HapticEngine {
  public enabled = true;

  private pulse(pattern: number | number[]) {
    if (!this.enabled || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore unsupported browser vibration policies
      }
    }
  }

  tap() {
    this.pulse(7);
  }

  roll() {
    this.pulse(18);
  }

  six() {
    this.pulse([24, 30, 42]);
  }

  hop() {
    this.pulse(9);
  }

  capture() {
    this.pulse([50, 30, 75]);
  }

  win() {
    this.pulse([40, 35, 40, 35, 95]);
  }
}

export const haptics = new HapticEngine();

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        this.masterGain.connect(compressor);
        compressor.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    if (!this.enabled) return;
    const ctx = this.getCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.16,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getCtx();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain ?? ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  setEnabled(val: boolean) {
    this.enabled = val;
  }

  playClick() {
    this.playTone(760, 0.05, 'triangle', 0.12, 0, 440);
  }

  playWheelTick() {
    this.playTone(980, 0.03, 'triangle', 0.12, 0, 620);
  }

  playCoinReward() {
    const notes = [1046.5, 1318.51, 1567.98, 2093.0];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.18, i * 0.065);
    });
  }

  playDiceRoll(material: 'wood' | 'crystal' | 'metal' | 'standard' = 'standard') {
    const baseFreqs =
      material === 'crystal'
        ? [980, 1240, 1480, 1120]
        : material === 'metal'
          ? [520, 740, 620, 880]
          : material === 'wood'
            ? [240, 310, 270, 210]
            : [380, 490, 430, 560];

    const wave: OscillatorType =
      material === 'crystal'
        ? 'sine'
        : 'triangle';

    baseFreqs.forEach((f, idx) => {
      this.playTone(f, 0.065, wave, 0.15, idx * 0.075, f * 0.72);
    });
  }

  playDiceLand(isSix: boolean) {
    if (isSix) {
      this.playTone(523.25, 0.12, 'triangle', 0.2, 0);
      this.playTone(659.25, 0.14, 'triangle', 0.2, 0.07);
      this.playTone(783.99, 0.24, 'sine', 0.22, 0.14);
    } else {
      this.playTone(220, 0.09, 'triangle', 0.18, 0, 140);
    }
  }

  playHop(stepIdx = 0) {
    const pitch = 420 + (stepIdx % 6) * 45;
    this.playTone(pitch, 0.065, 'sine', 0.15, 0, pitch * 1.18);
  }

  playCapture() {
    this.playTone(320, 0.14, 'sawtooth', 0.18, 0, 90);
    this.playTone(660, 0.16, 'triangle', 0.2, 0.06, 990);
  }

  playSafe() {
    this.playTone(587.33, 0.12, 'sine', 0.16, 0);
    this.playTone(880, 0.16, 'sine', 0.15, 0.06);
  }

  playHome() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.2, 'triangle', 0.2, i * 0.075);
    });
  }

  playWin() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((n, i) => {
      this.playTone(n, 0.35, 'triangle', 0.22, i * 0.1);
    });
  }

  playForfeit() {
    this.playTone(310, 0.18, 'sawtooth', 0.16, 0, 180);
    this.playTone(210, 0.24, 'sawtooth', 0.16, 0.14, 120);
  }
}

export const soundEngine = new SoundEngine();
