/**
 * Jingle di Saponella (SR-MUSICA): sei brevi musiche chiptune costruite sul tema canticchiato
 * dall'autore (tre frasi di cinque note in Do maggiore, 152 bpm).
 *
 * È la traduzione fedele del sintetizzatore Python che li ha generati (saponella-music/sorgente/
 * synth.py): stesse forme d'onda, inviluppi, glissati, vibrato, eco e normalizzazione. I campioni
 * nascono qui, nel gioco, invece di essere incorporati come WAV: il file resta leggero (i WAV
 * peserebbero 1,6 MB). L'unica differenza sono i rumori (batteria, scoppio, tuono), che usano un
 * generatore casuale proprio con seme fisso: stesso carattere, campioni diversi.
 *
 * Funzioni pure: nessun accesso all'audio del browser, così si provano in Node.
 */

/** Frequenza di campionamento dei jingle (come i WAV di riferimento). */
export const SR = 44100;

export const JINGLES = ['partita', 'schema', 'morte', 'sbrigati', 'potere', 'fulmine'] as const;
export type JingleName = (typeof JINGLES)[number];

const hz = (m: number): number => 440 * 2 ** ((m - 69) / 12);
const campioni = (dur: number): number => Math.floor(dur * SR);

interface Inv { a?: number; d?: number; s?: number; r?: number }

/** Inviluppo ADSR come `env` del sintetizzatore: attacco, decadimento al sostegno, rilascio finale. */
function env(n: number, { a = 0.005, d = 0.08, s = 0.6, r = 0.05 }: Inv = {}): Float64Array {
  const e = new Float64Array(n).fill(s);
  const A = Math.min(Math.floor(a * SR), n);
  const D = Math.floor(d * SR);
  const R = Math.min(Math.floor(r * SR), n);
  for (let i = 0; i < A; i++) e[i] = A > 1 ? i / (A - 1) : 0;
  const D2 = Math.min(D, n - A);
  for (let i = 0; i < D2; i++) e[A + i] = D2 > 1 ? 1 + (s - 1) * (i / (D2 - 1)) : 1;
  for (let i = 0; i < R; i++) e[n - R + i]! *= R > 1 ? 1 - i / (R - 1) : 1;
  return e;
}

interface Pulse extends Inv { duty?: number; vib?: number; slide?: number; vol?: number }

/** Onda quadra col duty indicato, glissato in semitoni lungo la nota e vibrato che entra piano. */
function pulse(m: number, dur: number, { duty = 0.25, vib = 0, slide = 0, vol = 0.3, ...inv }: Pulse = {}): Float64Array {
  const n = campioni(dur);
  const e = env(n, inv);
  const out = new Float64Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = hz(m + (slide * t) / dur) * (1 + vib * Math.sin(2 * Math.PI * 6 * t) * Math.min(1, Math.max(0, t / 0.15)));
    acc += f;
    const ph = (acc / SR) % 1;
    out[i] = (ph < duty ? 1 : -1) * e[i]! * vol;
  }
  return out;
}

/** Onda triangolare (il basso). */
function tri(m: number, dur: number, vol = 0.35, slide = 0): Float64Array {
  const n = campioni(dur);
  const e = env(n, { s: 0.9, r: 0.02 });
  const out = new Float64Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += hz(m + (slide * (i / SR)) / dur);
    const ph = (acc / SR) % 1;
    out[i] = (4 * Math.abs(ph - 0.5) - 1) * e[i]! * vol;
  }
  return out;
}

/** Generatore casuale con seme fisso (mulberry32): i rumori sono sempre gli stessi. */
function casuale(seme: number): () => number {
  let a = seme >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rumori accesi; spenti solo per le prove, che così confrontano la parte musicale esatta. */
let conRumore = true;

/** Rumore a gradini come quello delle console a 8 bit, che si spegne in fretta. */
function noise(rnd: () => number, dur: number, vol = 0.25, decay = 30): Float64Array {
  const n = campioni(dur);
  const out = new Float64Array(n);
  if (!conRumore) return out;
  let v = 1;
  for (let i = 0; i < n; i++) {
    if (i % 8 === 0) v = rnd() < 0.5 ? -1 : 1;
    out[i] = v * Math.exp(-(i / SR) * decay) * vol;
  }
  return out;
}

/** Cassa: sinusoide che scende di frequenza. */
function kick(dur = 0.12, vol = 0.5): Float64Array {
  const n = campioni(dur);
  const out = new Float64Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    acc += 150 * Math.exp(-t * 30) + 45;
    out[i] = Math.sin((2 * Math.PI * acc) / SR) * Math.exp(-t * 20) * vol;
  }
  return out;
}

/** Scarica del fulmine: quadra che scende, con frequenza che scatta a 55 Hz. */
function zap(m0: number, m1: number, dur: number, vol = 0.22, jag = 0.08): Float64Array {
  const n = campioni(dur);
  const out = new Float64Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    acc += hz(m0 + ((m1 - m0) * t) / dur) * (1 + jag * Math.sign(Math.sin(2 * Math.PI * 55 * t)));
    out[i] = ((acc / SR) % 1 < 0.5 ? 1 : -1) * Math.exp(-t * 6) * vol;
  }
  return out;
}

/** Media mobile centrata (convoluzione 'same' con una finestra piatta). */
function media(x: Float64Array, w: number): Float64Array<ArrayBuffer> {
  const n = x.length;
  const out = new Float64Array(n);
  const inizio = Math.floor((w - 1) / 2);
  let somma = 0;
  // finestra [i - inizio, i - inizio + w)
  for (let k = -inizio; k < w - inizio; k++) if (k >= 0 && k < n) somma += x[k]!;
  for (let i = 0; i < n; i++) {
    out[i] = somma / w;
    const esce = i - inizio;
    const entra = i - inizio + w;
    if (esce >= 0 && esce < n) somma -= x[esce]!;
    if (entra >= 0 && entra < n) somma += x[entra]!;
  }
  return out;
}

/** Tuono morbido: rumore a gradini lenti, filtrato due volte, che entra e poi cala. */
function rumble(rnd: () => number, dur: number, vol = 0.3, step = 120, smooth = 120, decay = 1.6): Float64Array {
  const n = campioni(dur);
  let x: Float64Array<ArrayBuffer> = new Float64Array(n);
  if (!conRumore) return x;
  let v = 1;
  for (let i = 0; i < n; i++) {
    if (i % step === 0) v = rnd() < 0.5 ? -1 : 1;
    x[i] = v;
  }
  x = media(media(x, smooth), smooth);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    x[i] = x[i]! * Math.exp(-t * decay) * Math.min(1, Math.max(0, t / 0.05)) * vol;
  }
  return x;
}

/** Traccia su cui si posano i suoni, come la classe Track del sintetizzatore. */
class Traccia {
  readonly b: Float64Array;
  constructor(durata: number) {
    this.b = new Float64Array(campioni(durata) + SR);
  }
  add(t: number, x: Float64Array): void {
    const i = Math.floor(t * SR);
    const n = Math.min(x.length, this.b.length - i);
    for (let k = 0; k < n; k++) this.b[i + k]! += x[k]!;
  }
  /** Taglia il silenzio finale, normalizza, aggiunge l'eco leggera e rinormalizza (come `save`). */
  chiudi(): Float32Array {
    let ultimo = 0;
    for (let i = 0; i < this.b.length; i++) if (Math.abs(this.b[i]!) > 1e-4) ultimo = i;
    const y = this.b.slice(0, ultimo + Math.floor(0.05 * SR));
    const norma = (v: Float64Array): void => {
      let max = 0;
      for (const c of v) max = Math.max(max, Math.abs(c));
      if (max > 0) for (let i = 0; i < v.length; i++) v[i] = (v[i]! / max) * 0.89;
    };
    norma(y);
    const d = Math.floor(0.09 * SR);
    const e = y.slice();
    for (let i = d; i < e.length; i++) e[i]! += 0.25 * y[i - d]!;
    norma(e);
    return Float32Array.from(e);
  }
}

type Nota = readonly [number | null, number];
type Gen = (m: number, dur: number) => Float64Array;

/** Note in fila: ognuna dura il 95% del suo passo. Ritorna l'istante dopo l'ultima. */
function seq(tr: Traccia, t0: number, note: readonly Nota[], passo: number, gen: Gen): number {
  let t = t0;
  for (const [m, l] of note) {
    if (m !== null) tr.add(t, gen(m, l * passo * 0.95));
    t += l * passo;
  }
  return t;
}

// il tema canticchiato, in semitoni dalla tonica, con le durate in crome
const P1: readonly Nota[] = [[0, 1], [5, 2], [12, 1], [9, 1], [11, 3]];
const P2: readonly Nota[] = [[0, 1], [5, 2], [9, 1], [14, 1], [11, 3]];
const tp = (p: readonly Nota[], k: number): Nota[] => p.map(([m, l]) => [m === null ? null : m + k, l]);

/** Inizio partita: il tema intero con basso e batteria, poi una fanfara. */
function partita(): Float32Array {
  const rnd = casuale(1);
  const s = 60 / 152 / 2;
  const L = 72;
  const tr = new Traccia(8);
  const lead: Nota[] = [...tp(P1, L), ...tp(P2, L), [L, 1], [L + 7, 2], [L + 4, 1], [L + 7, 1], [L + 12, 3]];
  const fine = seq(tr, 0, lead, s, (m, d) => pulse(m, d, { duty: 0.25, vib: 0.006, vol: 0.28 }));
  seq(tr, 0, lead.map(([m, l]) => [m === null ? null : m - 12, l] as Nota), s, (m, d) => pulse(m, d, { duty: 0.125, vol: 0.1 }));
  const basso: Nota[] = [];
  for (let k = 0; k < 3; k++) basso.push([48, 2], [53, 2], [48, 2], [55, 2]);
  seq(tr, 0, basso, s, (m, d) => tri(m, d));
  for (let i = 0; i < 24; i++) tr.add(i * s, i % 4 === 0 ? kick() : noise(rnd, 0.06, i % 2 ? 0.12 : 0.2, 60));
  [72, 76, 79, 84, 88, 91, 96].forEach((m, j) => tr.add(fine + j * 0.04, pulse(m, 0.07, { duty: 0.5, vol: 0.18 })));
  tr.add(fine + 0.3, pulse(84, 0.7, { duty: 0.25, vib: 0.01, vol: 0.25, s: 0.5, r: 0.4 }));
  tr.add(fine + 0.3, pulse(79, 0.7, { duty: 0.5, vol: 0.12, s: 0.5, r: 0.4 }));
  tr.add(fine + 0.3, tri(36, 0.7));
  tr.add(fine + 0.3, kick());
  return tr.chiudi();
}

/** Inizio schema: la prima frase veloce, con le note che scivolano su, e un accordo luminoso. */
function schema(): Float32Array {
  const s = 60 / 170 / 2;
  const tr = new Traccia(3);
  const fine = seq(tr, 0, [...tp(P1.slice(0, 4), 76), [76 + 12, 1]], s, (m, d) => pulse(m, d, { duty: 0.5, slide: 0.6, vol: 0.26 }));
  seq(tr, 0, [[52, 2], [57, 2], [52, 1]], s, (m, d) => tri(m, d));
  [76, 79, 84, 88, 91, 96, 100].forEach((m, j) => tr.add(fine + j * 0.035, pulse(m, 0.06, { duty: 0.25, vol: 0.2 })));
  tr.add(fine + 0.28, pulse(88, 0.4, { duty: 0.25, vib: 0.012, vol: 0.24, r: 0.3 }));
  tr.add(fine + 0.28, tri(40, 0.4));
  return tr.chiudi();
}

/** Morte: lo scoppio della bolla, poi il tema in minore che rallenta e cala. */
function morte(): Float32Array {
  const rnd = casuale(3);
  const tr = new Traccia(4);
  tr.add(0, noise(rnd, 0.15, 0.35, 25));
  tr.add(0, pulse(96, 0.12, { duty: 0.5, slide: -24, vol: 0.25 }));
  let t = 0.18;
  for (const [m, d] of [[72, 0.12], [77, 0.14], [84, 0.16], [80, 0.2], [79, 0.22], [75, 0.26], [72, 0.5]] as const) {
    tr.add(t, pulse(m - 5, d * 0.95, { duty: 0.25, vib: 0.015, vol: 0.26 }));
    tr.add(t, tri(m - 29, d * 0.95, 0.25));
    t += d;
  }
  tr.add(t, pulse(67, 0.9, { duty: 0.125, slide: -12, vib: 0.02, vol: 0.25, s: 0.7, r: 0.6 }));
  tr.add(t, tri(43, 0.9, 0.35, -12));
  return tr.chiudi();
}

/** Sbrigati: la prima frase acuta e nervosa, due volte salendo di un semitono, poi un trillo d'allarme. */
function sbrigati(): Float32Array {
  const rnd = casuale(4);
  const s = 60 / 200 / 2;
  const tr = new Traccia(4);
  let t = 0;
  for (const k of [79, 80]) {
    t = seq(tr, t, [...tp(P1.slice(0, 4), k), [k + 11, 1]], s, (m, d) => pulse(m, d, { duty: 0.125, vol: 0.25 }));
    for (let i = 0; i < 4; i++) tr.add(t - 5 * s + i * s, noise(rnd, 0.04, 0.15, 80));
  }
  for (let i = 0; i < 12; i++) {
    tr.add(t + i * 0.07, pulse(93 + (i % 2) * 3, 0.065, { duty: 0.5, vol: 0.2 }));
    if (i % 2 === 0) tr.add(t + i * 0.07, tri(57, 0.06));
  }
  return tr.chiudi();
}

/** Potere (speed up): spazzata in su, la prima frase veloce su una quarta, scintillio finale. */
function potere(): Float32Array {
  const rnd = casuale(5);
  const s = 60 / 220 / 2;
  const tr = new Traccia(4);
  for (let j = 0; j < 10; j++) tr.add(j * 0.025, pulse(60 + j * 3, 0.05, { duty: 0.5, vol: 0.16 }));
  const t0 = 0.26;
  const frase = (m: number, d: number): Float64Array => pulse(m, d, { duty: 0.25, slide: 0.4, vol: 0.26 });
  let t = seq(tr, t0, [...tp(P1.slice(0, 4), 79), [91, 1]], s, frase);
  t = seq(tr, t, [...tp(P1.slice(0, 4), 84), [96, 1]], s, frase);
  seq(tr, t0, [[55, 2], [60, 2], [55, 1], [60, 2], [65, 2], [60, 1]], s, (m, d) => tri(m, d));
  for (let i = 0; i < 10; i++) tr.add(t0 + i * s, i % 5 === 0 ? kick(0.08, 0.35) : noise(rnd, 0.04, 0.13, 70));
  [84, 88, 91, 96, 100, 103, 108, 103, 108].forEach((m, j) => tr.add(t + j * 0.035, pulse(m, 0.05, { duty: 0.125, vol: 0.15 })));
  tr.add(t + 0.3, pulse(96, 0.45, { duty: 0.25, vib: 0.015, vol: 0.22, r: 0.35 }));
  tr.add(t + 0.3, pulse(91, 0.45, { duty: 0.5, vol: 0.1, r: 0.35 }));
  tr.add(t + 0.3, tri(48, 0.45));
  tr.add(t + 0.3, kick());
  return tr.chiudi();
}

/** Fulmine: schiocco, il tema in minore grave a colpi brevi, coda scura col tuono. */
function fulmine(): Float32Array {
  const rnd = casuale(6);
  const tr = new Traccia(5);
  tr.add(0, zap(96, 60, 0.18));
  tr.add(0, noise(rnd, 0.22, 0.4, 16));
  tr.add(0, kick(0.25, 0.55));
  const Pm: Nota[] = [[0, 1], [5, 2], [12, 1], [8, 1], [10, 3]];
  let t = 0.24;
  const st = 0.045;
  for (const [m, l] of tp(Pm, 62)) {
    for (let i = 0; i < l * 2; i++) {
      tr.add(t, pulse(m!, st * 0.85, { duty: 0.25, vol: 0.22, a: 0.002, r: 0.01 }));
      tr.add(t, pulse(m! - 12, st * 0.85, { duty: 0.5, vol: 0.1, a: 0.002, r: 0.01 }));
      t += st;
    }
    t += 0.015;
  }
  tr.add(t, tri(38, 1.6, 0.38, -3));
  tr.add(t, pulse(50, 1.4, { duty: 0.5, vol: 0.08, slide: -3, s: 0.5, r: 1.0 }));
  tr.add(0.15, rumble(rnd, 2.4, 0.35));
  tr.add(t - 0.05, rumble(rnd, 1.8, 0.35, 120, 120, 1.8));
  return tr.chiudi();
}

const GENERATORI: Readonly<Record<JingleName, () => Float32Array>> = { partita, schema, morte, sbrigati, potere, fulmine };

/**
 * Campioni di un jingle a SR Hz, mono, tra -0,89 e 0,89. Con `rumore: false` (solo per le prove)
 * batteria, scoppi e tuono tacciono e resta la parte musicale, sempre identica.
 */
export function jingle(nome: JingleName, { rumore = true }: { rumore?: boolean } = {}): Float32Array {
  // ogni chiamata dice se i rumori ci sono: nessuno stato resta da una chiamata all'altra
  conRumore = rumore;
  return GENERATORI[nome]();
}
