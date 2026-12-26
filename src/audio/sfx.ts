import type { SfxName } from '../game/types';
import { JINGLES, SR, jingle, type JingleName } from './jingle';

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
  // il Guardiano (SR-GUARDIANO)
  luce: { wave: 'sine', seq: [880, 1320], noteDur: 0.06, slide: 1.2, vol: 0.08 },
  saetta: { wave: 'sawtooth', seq: [1400, 300], noteDur: 0.08, slide: 0.3, vol: 0.12 },
  colpo: { wave: 'square', seq: [220, 160, 110], noteDur: 0.06, slide: 0.8, vol: 0.16 },
  sguardo: { wave: 'triangle', seq: [600, 400], noteDur: 0.05, slide: 0.7, vol: 0.06 },
  // eventi dei jingle (SR-MUSICA): suonano il jingle; queste note servono solo se il jingle non c'è
  partita: { wave: 'triangle', seq: [392, 523, 659, 784], noteDur: 0.09, slide: 1, vol: 0.18 },
  schema: { wave: 'square', seq: [659, 784, 1047], noteDur: 0.07, slide: 1, vol: 0.1 },
  tempesta: { wave: 'sawtooth', seq: [220, 110], noteDur: 0.2, slide: 0.6, vol: 0.12 },
};

/**
 * Eventi che suonano un jingle al posto del suono breve (SR-MUSICA): inizio partita, schema nuovo,
 * morte, SBRIGATI, power-up preso, arrivo della tempesta. Gli altri eventi restano suoni brevi.
 */
export const JINGLE_DI: Readonly<Partial<Record<SfxName, JingleName>>> = {
  partita: 'partita',
  schema: 'schema',
  death: 'morte',
  hurry: 'sbrigati',
  powerup: 'potere',
  tempesta: 'fulmine',
};

/** Volume dei jingle rispetto ai suoni brevi. */
export const JINGLE_VOL = 0.5;

type AudioCtor = typeof AudioContext;

export class Sfx {
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  private muto = false;
  /** Jingle già generati, pronti da suonare. */
  private readonly buffer = new Map<JingleName, AudioBuffer>();
  /** Jingle che stanno suonando: si fermano se si spegne l'audio. */
  private readonly attivi = new Set<AudioBufferSourceNode>();

  get muted(): boolean {
    return this.muto;
  }

  /** Spegnere l'audio ferma anche i jingle che stanno suonando. */
  set muted(v: boolean) {
    this.muto = v;
    if (!v) return;
    for (const src of this.attivi) {
      try {
        src.stop();
      } catch {
        // già fermo
      }
    }
    this.attivi.clear();
  }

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
      // i jingle si preparano un po' alla volta dopo lo sblocco, per non fermare il gioco
      JINGLES.forEach((n, i) => setTimeout(() => this.prepara(n), 200 + i * 120));
    }
    void this.ac.resume();
  }

  /** Genera (una volta sola) il buffer di un jingle. */
  private prepara(nome: JingleName): AudioBuffer | null {
    const ac = this.ac;
    if (!ac) return null;
    const pronto = this.buffer.get(nome);
    if (pronto) return pronto;
    const x = jingle(nome);
    const b = ac.createBuffer(1, x.length, SR);
    b.getChannelData(0).set(x);
    this.buffer.set(nome, b);
    return b;
  }

  /** Suona un jingle una volta sola. */
  private suonaJingle(nome: JingleName): void {
    const ac = this.ac;
    const master = this.master;
    const b = this.prepara(nome);
    if (!ac || !master || !b) return;
    const src = ac.createBufferSource();
    const g = ac.createGain();
    g.gain.value = JINGLE_VOL;
    src.buffer = b;
    src.connect(g);
    g.connect(master);
    this.attivi.add(src);
    src.onended = () => this.attivi.delete(src);
    src.start();
  }

  play(name: SfxName): void {
    const ac = this.ac;
    const master = this.master;
    if (!ac || !master || this.muted || ac.state !== 'running') return;
    const j = JINGLE_DI[name];
    if (j) {
      this.suonaJingle(j);
      return;
    }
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
