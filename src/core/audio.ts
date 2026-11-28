/**
 * Procedural chiptune audio engine — zero audio files required.
 * Music only starts after a user gesture (browser rule), with crossfades and mute support.
 */

export type Wave = 'square' | 'triangle' | 'sawtooth' | 'sine';

export interface ToneChannel {
  kind: 'tone';
  wave: Wave;
  vol: number;
  pattern: (string | null)[];
  len?: number;
}

export interface DrumChannel {
  kind: 'drums';
  vol: number;
  pattern: (string | null)[];
}

export type Channel = ToneChannel | DrumChannel;

export interface Track {
  id: string;
  bpm: number;
  channels: Channel[];
}

export const SFX_NAMES = [
  'click', 'hover', 'back', 'confirm', 'error', 'coin', 'gem', 'xp', 'levelup',
  'success', 'fail', 'tool', 'heartbeat', 'siren', 'star', 'whoosh', 'blip',
  'camera', 'unlock', 'medal',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

const NOTE_OFFSETS: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

export function noteToFreq(note: string): number {
  const m = /^([A-G](?:#|b)?)(-?\d)$/.exec(note);
  if (!m) return 440;
  const name = m[1] ?? 'A';
  const octave = Number(m[2] ?? 4);
  const semitone = NOTE_OFFSETS[name] ?? 0;
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class ChipAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private currentGain: GainNode | null = null;
  private currentTrack: Track | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextTime = 0;
  private musicVolume = 0.55;
  private sfxVolume = 0.7;
  private muted = false;
  private hidden = false;
  private visibilityBound = false;

  get unlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  async unlock(): Promise<void> {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(ctx.destination);
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = this.musicVolume;
      this.musicBus.connect(this.master);
      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = this.sfxVolume;
      this.sfxBus.connect(this.master);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    if (!this.visibilityBound) {
      document.addEventListener('visibilitychange', this.onVisibility);
      this.visibilityBound = true;
    }
  }

  private onVisibility = (): void => {
    this.hidden = document.hidden;
    if (!this.ctx) return;
    if (this.hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  };

  setSettings(s: { musicVolume: number; sfxVolume: number; muted: boolean }): void {
    this.musicVolume = s.musicVolume;
    this.sfxVolume = s.sfxVolume;
    this.muted = s.muted;
    if (!this.ctx) return;
    this.master?.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.05);
    this.musicBus?.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.05);
    this.sfxBus?.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.05);
  }

  duck(on: boolean): void {
    if (!this.ctx || !this.musicBus) return;
    const target = this.musicVolume * (on ? 0.5 : 1);
    this.musicBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
  }

  playTrack(track: Track): void {
    if (!this.ctx || !this.musicBus) return;
    if (this.currentTrack?.id === track.id && this.timer !== null) return;
    this.stopMusic(0.4, false);
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.musicBus);
    gain.gain.setTargetAtTime(1, this.ctx.currentTime, 0.18);
    this.currentGain = gain;
    this.currentTrack = track;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.timer = window.setInterval(() => this.scheduler(track, gain), 25);
  }

  stopMusic(fadeSec = 0.35, clear = true): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.currentGain && this.ctx) {
      const g = this.currentGain;
      g.gain.setTargetAtTime(0, this.ctx.currentTime, fadeSec / 3);
      window.setTimeout(() => g.disconnect(), Math.max(500, fadeSec * 1000));
    }
    this.currentGain = null;
    if (clear) this.currentTrack = null;
  }

  private scheduler(track: Track, gain: GainNode): void {
    const ctx = this.ctx;
    if (!ctx || this.hidden) return;
    const stepDur = 60 / track.bpm / 4;
    const maxPattern = Math.max(...track.channels.map((c) => c.pattern.length));
    while (this.nextTime < ctx.currentTime + 0.12) {
      const step = this.step % maxPattern;
      for (const ch of track.channels) {
        const note = ch.pattern[step % ch.pattern.length];
        if (note === null || note === undefined) continue;
        if (ch.kind === 'tone') {
          const len = (ch.len ?? 1) * stepDur * 0.92;
          this.tone(noteToFreq(note), this.nextTime, len, ch.wave, ch.vol * 0.32, gain);
        } else {
          this.drum(note, this.nextTime, ch.vol * 0.55, gain);
        }
      }
      this.step += 1;
      this.nextTime += stepDur;
    }
  }

  private tone(
    freq: number,
    at: number,
    dur: number,
    wave: Wave,
    vol: number,
    bus: GainNode | null,
    slideTo?: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !bus) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(20, freq), at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), at + dur);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(gain).connect(bus);
    osc.start(at);
    osc.stop(at + dur + 0.03);
  }

  private drum(kind: string, at: number, vol: number, bus: GainNode | null): void {
    const ctx = this.ctx;
    if (!ctx || !bus) return;
    if (kind === 'k') {
      this.tone(150, at, 0.16, 'sine', vol, bus, 45);
      return;
    }
    const length = ctx.sampleRate * 0.09;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    const decay = kind === 's' ? 1 : 0.4;
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay * 8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'h' ? 'highpass' : 'bandpass';
    filter.frequency.value = kind === 'h' ? 7000 : 1800;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(bus);
    src.start(at);
  }

  sfx(name: SfxName): void {
    if (!this.ctx || !this.sfxBus || this.muted) return;
    const t = this.ctx.currentTime;
    const bus = this.sfxBus;
    const seq = (notes: [string, number][], wave: Wave = 'square', vol = 0.22, gap = 0.06): void => {
      notes.forEach(([n, d], i) => this.tone(noteToFreq(n), t + i * gap, d, wave, vol, bus));
    };
    switch (name) {
      case 'click': this.tone(660, t, 0.05, 'square', 0.16, bus); break;
      case 'hover': this.tone(880, t, 0.025, 'square', 0.05, bus); break;
      case 'back': seq([['E5', 0.05], ['C5', 0.07]]); break;
      case 'confirm': seq([['C5', 0.06], ['G5', 0.1]]); break;
      case 'error': this.tone(180, t, 0.18, 'sawtooth', 0.2, bus, 90); break;
      case 'coin': seq([['B5', 0.06], ['E6', 0.16]], 'square', 0.18, 0.065); break;
      case 'gem': seq([['E6', 0.08], ['G6', 0.08], ['B6', 0.2]], 'triangle', 0.24, 0.07); break;
      case 'xp': this.tone(520, t, 0.05, 'triangle', 0.12, bus); break;
      case 'levelup': seq([['C5', 0.1], ['E5', 0.1], ['G5', 0.1], ['C6', 0.28]], 'square', 0.22, 0.1); break;
      case 'success': seq([['C5', 0.08], ['E5', 0.08], ['G5', 0.08], ['C6', 0.22]], 'square', 0.2, 0.08); break;
      case 'fail': seq([['E4', 0.12], ['C4', 0.22]], 'triangle', 0.22, 0.14); break;
      case 'tool': this.tone(330, t, 0.07, 'square', 0.13, bus, 520); break;
      case 'heartbeat':
        this.tone(70, t, 0.1, 'sine', 0.4, bus, 45);
        this.tone(60, t + 0.16, 0.12, 'sine', 0.32, bus, 40);
        break;
      case 'siren':
        this.tone(600, t, 0.35, 'sawtooth', 0.1, bus, 900);
        this.tone(900, t + 0.35, 0.35, 'sawtooth', 0.1, bus, 600);
        break;
      case 'star': seq([['A5', 0.07], ['E6', 0.14]], 'triangle', 0.26, 0.07); break;
      case 'whoosh': this.drum('h', t, 0.16, bus); break;
      case 'blip': this.tone(1000 + Math.random() * 200, t, 0.02, 'square', 0.04, bus); break;
      case 'camera': this.tone(1200, t, 0.04, 'square', 0.1, bus); break;
      case 'unlock': seq([['G5', 0.07], ['C6', 0.07], ['E6', 0.07], ['G6', 0.22]], 'square', 0.2, 0.07); break;
      case 'medal': seq([['G4', 0.08], ['C5', 0.08], ['E5', 0.3]], 'triangle', 0.28, 0.09); break;
    }
  }
}

export const audio = new ChipAudio();
