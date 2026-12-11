/**
 * Configurazione completa dei comandi (SR-INPUT-CFG): tasti, schemi attivi da soli, gamepad e
 * disposizione dei comandi touch, con i preset e il salvataggio a schema versionato.
 * Modulo puro: la pagina legge e scrive la stringa JSON nel localStorage.
 */
import {
  cloneKeys, defaultKeys, defaultSet, problems, type KeyConfig, type KeySet, type Slot,
} from './keys';
import { defaultPad, defaultPadSet, padProblems, type PadConfig } from './gamepad';

/** Chiave e versione del salvataggio. Una versione diversa (anche la v1 coi tasti Ctrl) si azzera. */
export const CONTROLS_STORE = 'saponella.comandi';
export const CONTROLS_VERSION = 2;

export const TOUCH_IDS = ['dpad', 'shield', 'jump', 'fire'] as const;
export type TouchId = (typeof TOUCH_IDS)[number];
export interface Offset {
  /** Frazioni della larghezza e dell'altezza della fascia dei comandi. */
  x: number;
  y: number;
}
export interface TouchLayout {
  /** Croce a destra e pulsanti a sinistra, per chi muove col pollice sinistro... al contrario. */
  mirror: boolean;
  /** Scala dei pulsanti. */
  size: number;
  offsets: Record<TouchId, Offset>;
}
export const TOUCH_SIZE_MIN = 0.7;
export const TOUCH_SIZE_MAX = 1.4;
export const TOUCH_OFFSET_MAX = 0.5;

export interface SoloAttivi {
  classico: boolean;
  mancino: boolean;
}

export interface Controls {
  keys: KeyConfig;
  solo: SoloAttivi;
  pad: PadConfig;
  touch: TouchLayout;
}

export function defaultTouch(): TouchLayout {
  const offsets = {} as Record<TouchId, Offset>;
  for (const id of TOUCH_IDS) offsets[id] = { x: 0, y: 0 };
  return { mirror: false, size: 1, offsets };
}

export function defaultControls(): Controls {
  return { keys: defaultKeys(), solo: { classico: true, mancino: true }, pad: defaultPad(), touch: defaultTouch() };
}

export function cloneControls(c: Controls): Controls {
  return {
    keys: cloneKeys(c.keys),
    solo: { ...c.solo },
    pad: JSON.parse(JSON.stringify(c.pad)) as PadConfig,
    touch: { mirror: c.touch.mirror, size: c.touch.size, offsets: JSON.parse(JSON.stringify(c.touch.offsets)) as Record<TouchId, Offset> },
  };
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** Riporta una disposizione nei limiti: scala e spostamenti non possono mandare i pulsanti fuori. */
export function clampTouch(t: TouchLayout): TouchLayout {
  const out = defaultTouch();
  out.mirror = t.mirror === true;
  out.size = Number.isFinite(t.size) ? clamp(t.size, TOUCH_SIZE_MIN, TOUCH_SIZE_MAX) : 1;
  for (const id of TOUCH_IDS) {
    const o = t.offsets?.[id];
    const x = typeof o?.x === 'number' && Number.isFinite(o.x) ? o.x : 0;
    const y = typeof o?.y === 'number' && Number.isFinite(o.y) ? o.y : 0;
    out.offsets[id] = { x: clamp(x, -TOUCH_OFFSET_MAX, TOUCH_OFFSET_MAX), y: clamp(y, -TOUCH_OFFSET_MAX, TOUCH_OFFSET_MAX) };
  }
  return out;
}

/** Schemi da tastiera che comandano la rana quando si gioca da soli. */
export function soloSets(c: Controls): KeySet[] {
  const out: KeySet[] = [];
  if (c.solo.classico) out.push(c.keys.classico);
  if (c.solo.mancino) out.push(c.keys.mancino);
  return out.length > 0 ? out : [c.keys.classico];
}

export const PRESETS = ['entrambi', 'classico', 'mancino', 'due'] as const;
export type Preset = (typeof PRESETS)[number];
export const PRESET_LABEL: Readonly<Record<Preset, string>> = {
  entrambi: 'DESTRA E SINISTRA', classico: 'CLASSICO', mancino: 'MANCINO', due: 'DUE GIOCATORI',
};

/**
 * Applica un preset (la finestra lo fa dopo una conferma): Classico = frecce + Z/X da soli;
 * Mancino = WASD + K/L da soli; Destra e sinistra = i due insieme (predefinito); Due giocatori =
 * gli schemi 1UP e 2UP predefiniti. Il resto della configurazione non cambia.
 */
export function applyPreset(c: Controls, p: Preset): Controls {
  const out = cloneControls(c);
  const rimetti = (sl: Slot): void => {
    out.keys[sl] = defaultSet(sl);
  };
  if (p === 'due') {
    rimetti('p1');
    rimetti('p2');
    return out;
  }
  if (p !== 'mancino') rimetti('classico');
  if (p !== 'classico') rimetti('mancino');
  out.solo = { classico: p !== 'mancino', mancino: p !== 'classico' };
  return out;
}

/** Il preset a cui corrisponde la configurazione da soli, se corrisponde a uno. */
export function currentPreset(c: Controls): Preset | null {
  const d = defaultKeys();
  const uguale = (sl: Slot): boolean => JSON.stringify(c.keys[sl]) === JSON.stringify(d[sl]);
  if (c.solo.classico && c.solo.mancino && uguale('classico') && uguale('mancino')) return 'entrambi';
  if (c.solo.classico && !c.solo.mancino && uguale('classico')) return 'classico';
  if (!c.solo.classico && c.solo.mancino && uguale('mancino')) return 'mancino';
  return null;
}

/** Ripristino per giocatore: da soli i due schemi e il primo pad; 1UP; 2UP e il secondo pad. */
export function resetPlayer(c: Controls, chi: 'solo' | 'p1' | 'p2'): Controls {
  const out = cloneControls(c);
  if (chi === 'solo') {
    out.keys.classico = defaultSet('classico');
    out.keys.mancino = defaultSet('mancino');
    out.solo = { classico: true, mancino: true };
    out.pad[0] = defaultPadSet();
  } else if (chi === 'p1') {
    out.keys.p1 = defaultSet('p1');
    out.pad[0] = defaultPadSet();
  } else {
    out.keys.p2 = defaultSet('p2');
    out.pad[1] = defaultPadSet();
  }
  return out;
}

export function saveControls(c: Controls): string {
  return JSON.stringify({ version: CONTROLS_VERSION, ...c });
}

/**
 * Configurazione salvata o, se manca, è illeggibile o è di un'altra versione, quella predefinita.
 * Le parti singole non valide (tasti, pad, touch) tornano predefinite senza toccare le altre.
 */
export function loadControls(raw: string | null): Controls {
  const d = defaultControls();
  if (!raw) return d;
  let dati: Partial<Controls> & { version?: unknown };
  try {
    dati = JSON.parse(raw) as Partial<Controls> & { version?: unknown };
  } catch {
    return d;
  }
  if (!dati || typeof dati !== 'object' || dati.version !== CONTROLS_VERSION) return d;
  const keys = dati.keys && problems(dati.keys).length === 0 ? cloneKeys(dati.keys) : d.keys;
  const s = dati.solo;
  const solo = s && typeof s.classico === 'boolean' && typeof s.mancino === 'boolean' && (s.classico || s.mancino) ? { ...s } : d.solo;
  const pad = dati.pad && padProblems(dati.pad).length === 0 ? (JSON.parse(JSON.stringify(dati.pad)) as PadConfig) : d.pad;
  const touch = dati.touch && typeof dati.touch === 'object' ? clampTouch(dati.touch) : d.touch;
  return { keys, solo, pad, touch };
}
