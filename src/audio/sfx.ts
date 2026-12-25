import type { SfxName } from '../game/types';

/** Suono sintetizzato: sequenza di note con glissato esponenziale per nota. */
export interface SfxDef {
  wave: OscillatorType;
  seq: readonly number[];
  noteDur: number;
  /** Moltiplicatore di frequenza a fine nota (> 0). */
  slide: number;
  vol: number;
}

/** Tabella esaustiva: un evento senza suono non compila (SSR-AUD-01). */
export const SFX: Readonly<Record<SfxName, SfxDef>> = {
  jump: { wave: 'square', seq: [520], noteDur: 0.12, slide: 1.8, vol: 0.1 },
  shoot: { wave: 'triangle', seq: [900], noteDur: 0.09, slide: 0.5, vol: 0.18 },
  trap: { wave: 'sine', seq: [660, 880], noteDur: 0.06, slide: 1.2, vol: 0.2 },
  pop: { wave: 'square', seq: [300], noteDur: 0.08, slide: 2.5, vol: 0.14 },
  pickup: { wave: 'square', seq: [880, 1320], noteDur: 0.06, slide: 1, vol: 0.1 },
  death: { wave: 'sawtooth', seq: [440, 330, 220, 110], noteDur: 0.15, slide: 0.7, vol: 0.12 },
  clear: { wave: 'square', seq: [523, 659, 784, 1047], noteDur: 0.1, slide: 1, vol: 0.1 },
  hurry: { wave: 'square', seq: [880, 660, 880, 660], noteDur: 0.08, slide: 1, vol: 0.1 },
  escape: { wave: 'sawtooth', seq: [200], noteDur: 0.2, slide: 2, vol: 0.1 },
  start: { wave: 'triangle', seq: [392, 523, 659, 784], noteDur: 0.09, slide: 1, vol: 0.18 },
  bounce: { wave: 'sine', seq: [400], noteDur: 0.1, slide: 2, vol: 0.16 },
  spit: { wave: 'square', seq: [180, 120], noteDur: 0.05, slide: 0.8, vol: 0.1 },
  shield: { wave: 'triangle', seq: [300, 900], noteDur: 0.07, slide: 1.6, vol: 0.18 },
  stun: { wave: 'square', seq: [1200, 700, 400], noteDur: 0.05, slide: 0.8, vol: 0.14 },
  empty: { wave: 'square', seq: [180], noteDur: 0.06, slide: 0.7, vol: 0.1 },
  water: { wave: 'sine', seq: [220, 440, 330], noteDur: 0.08, slide: 1.4, vol: 0.14 },
  splash: { wave: 'triangle', seq: [600, 300], noteDur: 0.09, slide: 0.6, vol: 0.16 },
  split: { wave: 'square', seq: [700, 1400, 700, 1400], noteDur: 0.04, slide: 1.2, vol: 0.14 },
  door: { wave: 'triangle', seq: [330, 494, 659], noteDur: 0.06, slide: 1.1, vol: 0.14 },
  menu: { wave: 'square', seq: [660], noteDur: 0.04, slide: 1, vol: 0.08 },
  powerup: { wave: 'triangle', seq: [523, 784, 1047, 1568], noteDur: 0.05, slide: 1.05, vol: 0.18 },
  // singhiozzo di chi è spinto dalla bolla del compagno (SR-SPINTA)
  pianto: { wave: 'triangle', seq: [740, 620, 700, 560], noteDur: 0.07, slide: 0.85, vol: 0.12 },
  // serie, soglie dei mostri e premi di fine schema (SR-SERIE, SR-MOSTRI)
  serie: { wave: 'square', seq: [784, 988, 1175, 1568, 1175, 1568], noteDur: 0.05, slide: 1, vol: 0.09 },
  // roccia friabile colpita e roccia che frana (SR-FRIABILE)
  crepa: { wave: 'square', seq: [196, 147], noteDur: 0.04, slide: 0.8, vol: 0.12 },
  frana: { wave: 'sawtooth', seq: [220, 165, 123, 98, 73], noteDur: 0.05, slide: 0.7, vol: 0.14 },
  // raffica della Grotta del Vento (SR-VENTO)
  vento: { wave: 'triangle', seq: [300, 420, 560, 700, 560], noteDur: 0.09, slide: 1.1, vol: 0.06 },
};

type AudioCtor = typeof AudioContext;

export class Sfx {
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;

  /** Da chiamare in un gestore di gesto utente (policy autoplay). */
  unlock(): void {
    if (!this.ac) {
      const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
      const C = w.AudioContext ?? w.webkitAudioContext;
      if (!C) return;
      this.ac = new C();
      this.master = this.ac.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ac.destination);
    }
    void this.ac.resume();
  }

  play(name: SfxName): void {
    const ac = this.ac;
    const master = this.master;
    if (!ac || !master || this.muted || ac.state !== 'running') return;
    const d = SFX[name];
    let t = ac.currentTime;
    for (const f of d.seq) {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = d.wave;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * d.slide, t + d.noteDur);
      g.gain.setValueAtTime(d.vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d.noteDur);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + d.noteDur + 0.02);
      t += d.noteDur;
    }
  }
}
