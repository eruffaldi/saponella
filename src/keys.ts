/**
 * Tasti del PC (SR-INPUT-KEYS): quattro schemi rimappabili. Da soli ce ne sono due, attivi insieme,
 * così chi usa la destra e chi usa la sinistra gioca senza configurare nulla; in due il primo e il
 * secondo giocatore. Modulo puro: niente DOM, niente localStorage; la pagina carica, salva e mostra.
 *
 * Le tabelle predefinite sono dati (DEFAULT_KEYS): la SPEC le riporta e un test confronta le due
 * copie, così programma e requisiti non possono divergere (SSR-INPUT-01).
 */
import type { Input } from './game/types';
import { missingGlyphs } from './render/pixelfont';

export type Action = keyof Input;
export const ACTIONS: readonly Action[] = ['left', 'right', 'jump', 'fire', 'shield'];
export const ACTION_LABEL: Readonly<Record<Action, string>> = {
  left: 'SINISTRA', right: 'DESTRA', jump: 'SALTO', fire: 'BOLLA', shield: 'SCUDO',
};

/** classico: la destra muove (frecce, Z/X); mancino: la sinistra muove (A/D, K/L). */
export const SLOTS = ['classico', 'mancino', 'p1', 'p2'] as const;
export type Slot = (typeof SLOTS)[number];
export const SLOT_LABEL: Readonly<Record<Slot, string>> = {
  classico: 'CLASSICO', mancino: 'MANCINO', p1: '1UP', p2: '2UP',
};
/** Schemi che non possono condividere tasti: i due da soli fra loro, e i due giocatori fra loro. */
export const GRUPPI: readonly (readonly Slot[])[] = [['classico', 'mancino'], ['p1', 'p2']];

/** Ogni azione ha uno o due tasti per schema. */
export const MAX_KEYS = 2;
export type KeySet = Record<Action, string[]>;
export type KeyConfig = Record<Slot, KeySet>;

/**
 * Tasti predefiniti. Z/X è lo standard storico degli emulatori arcade; ↑ e W saltano anche, perché
 * molti se lo aspettano. In due le mani restano lontane su una tastiera da portatile; il tasto
 * Slash è il "-" della tastiera italiana. Lo scudo, che lo standard non prevede, sta accanto agli
 * altri tasti della stessa mano.
 */
export const DEFAULT_KEYS: Readonly<Record<Slot, Readonly<Record<Action, readonly string[]>>>> = {
  classico: { left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['KeyZ', 'ArrowUp'], fire: ['KeyX'], shield: ['ArrowDown', 'KeyC'] },
  mancino: { left: ['KeyA'], right: ['KeyD'], jump: ['KeyK', 'KeyW'], fire: ['KeyL'], shield: ['KeyS', 'KeyJ'] },
  p1: { left: ['KeyA'], right: ['KeyD'], jump: ['KeyF', 'KeyW'], fire: ['KeyG'], shield: ['KeyS', 'KeyH'] },
  p2: { left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['Period', 'ArrowUp'], fire: ['Slash'], shield: ['ArrowDown', 'Comma'] },
};

/** Tasti della pagina, che non si possono assegnare al gioco. */
export const PAGE_KEYS: readonly string[] = ['KeyP', 'Escape', 'KeyM', 'KeyT', 'KeyO', 'F1', 'F2', 'Tab'];
/** Modificatori: scorciatoie del browser (Ctrl+W chiude la scheda), mai assegnabili. */
export const MODIFIERS: readonly string[] = [
  'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'OSLeft', 'OSRight', 'ContextMenu',
];
export const RESERVED: readonly string[] = [...PAGE_KEYS, ...MODIFIERS];
/**
 * Tasti della modalità sviluppatore (oltre a F1, F2/Tab e alle cifre per i livelli). Scelti fra i
 * tasti che nessuno schema predefinito usa, così non rubano un'azione di gioco (SSR-DEV-12).
 */
export const DEV_KEYS = {
  BracketLeft: 'liv-', BracketRight: 'liv+', KeyV: 'modo', KeyR: 'ricarica',
  KeyI: 'god', KeyE: 'svuota', KeyB: 'power', KeyU: 'vita', Minus: 'lettera-', Equal: 'lettera+',
  KeyY: 'famiglia', KeyN: 'notte', KeyQ: 'passo',
} as const;
export type DevAction = (typeof DEV_KEYS)[keyof typeof DEV_KEYS];

export function defaultSet(slot: Slot): KeySet {
  const d = DEFAULT_KEYS[slot];
  return { left: [...d.left], right: [...d.right], jump: [...d.jump], fire: [...d.fire], shield: [...d.shield] };
}

export function defaultKeys(): KeyConfig {
  return { classico: defaultSet('classico'), mancino: defaultSet('mancino'), p1: defaultSet('p1'), p2: defaultSet('p2') };
}

function gruppoDi(slot: Slot): readonly Slot[] {
  return GRUPPI.find((g) => g.includes(slot)) ?? [slot];
}

export function cloneKeys(cfg: KeyConfig): KeyConfig {
  const out = {} as KeyConfig;
  for (const sl of SLOTS) {
    const set = {} as KeySet;
    for (const a of ACTIONS) set[a] = [...cfg[sl][a]];
    out[sl] = set;
  }
  return out;
}

/** Dove un tasto è già usato nello stesso gruppo di schemi. */
export interface Posto {
  slot: Slot;
  action: Action;
  index: number;
}

export function usoDi(cfg: KeyConfig, slot: Slot, code: string): Posto | null {
  for (const sl of gruppoDi(slot)) {
    for (const a of ACTIONS) {
      const i = cfg[sl][a].indexOf(code);
      if (i >= 0) return { slot: sl, action: a, index: i };
    }
  }
  return null;
}

/** Esito di una richiesta di assegnazione: fatta, in conflitto (da risolvere), o rifiutata. */
export type Esito =
  | { kind: 'ok'; cfg: KeyConfig }
  | { kind: 'conflitto'; con: Posto; scambio: KeyConfig | null }
  | { kind: 'rifiutato' };

/**
 * Chiede di mettere `code` al posto `index` dell'azione. Se il tasto è libero si assegna; se è già
 * dell'azione stessa si scambiano di posto; se è usato altrove nel gruppo è un conflitto, che chi
 * usa la finestra risolve: con lo scambio (il tasto che lascio va dove era l'altro) o annullando.
 * Lo scambio non esiste se lascerebbe un'azione senza tasti.
 */
export function assegna(cfg: KeyConfig, slot: Slot, action: Action, index: number, code: string): Esito {
  if (RESERVED.includes(code) || index < 0 || index >= MAX_KEYS || index > cfg[slot][action].length) return { kind: 'rifiutato' };
  const out = cloneKeys(cfg);
  const lista = out[slot][action];
  const gia = lista.indexOf(code);
  if (gia >= 0) {
    if (index < lista.length) [lista[gia], lista[index]] = [lista[index]!, lista[gia]!];
    return { kind: 'ok', cfg: out };
  }
  const con = usoDi(cfg, slot, code);
  if (!con) {
    lista[index] = code;
    return { kind: 'ok', cfg: out };
  }
  const prima = lista[index];
  lista[index] = code;
  const loro = out[con.slot][con.action];
  if (prima !== undefined && !loro.includes(prima)) loro[con.index] = prima;
  else loro.splice(con.index, 1);
  return { kind: 'conflitto', con, scambio: problems(out).length === 0 ? out : null };
}

/** Toglie il secondo tasto di un'azione; il primo resta, perché ogni azione deve averne uno. */
export function unbind(cfg: KeyConfig, slot: Slot, action: Action, index: number): KeyConfig {
  const out = cloneKeys(cfg);
  if (out[slot][action].length > 1) out[slot][action].splice(index, 1);
  return out;
}

/** Problemi di una configurazione: vuota se è valida. */
export function problems(cfg: KeyConfig): string[] {
  const out: string[] = [];
  for (const sl of SLOTS) {
    for (const a of ACTIONS) {
      const k = cfg?.[sl]?.[a];
      if (!Array.isArray(k) || k.length < 1 || k.length > MAX_KEYS) out.push(`${sl}.${a}: da 1 a ${MAX_KEYS} tasti`);
      else if (k.some((c) => typeof c !== 'string' || c === '' || RESERVED.includes(c))) out.push(`${sl}.${a}: tasto non valido`);
    }
  }
  if (out.length > 0) return out;
  for (const gruppo of GRUPPI) {
    const visti = new Map<string, string>();
    for (const sl of gruppo) {
      for (const a of ACTIONS) {
        for (const c of cfg[sl][a]) {
          const gia = visti.get(c);
          if (gia) out.push(`${c} usato due volte: ${gia} e ${sl}.${a}`);
          visti.set(c, `${sl}.${a}`);
        }
      }
    }
  }
  return out;
}

/** Da tasto ad azione, per uno o più schemi attivi insieme. */
export function keyMap(...sets: KeySet[]): Map<string, Action> {
  const m = new Map<string, Action>();
  for (const set of sets) for (const a of ACTIONS) for (const c of set[a]) if (!m.has(c)) m.set(c, a);
  return m;
}

const NOMI: Readonly<Record<string, string>> = {
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: 'SU', ArrowDown: 'GIU\'',
  Space: 'SPAZIO', Enter: 'INVIO', NumpadEnter: 'INVIO', Backspace: 'CANC', Delete: 'DEL',
  ControlLeft: 'CTRL', ControlRight: 'CTRL DX', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT DX',
  AltLeft: 'ALT', AltRight: 'ALT GR', MetaLeft: 'CMD', MetaRight: 'CMD DX', CapsLock: 'MAIUSC',
  Period: '.', Comma: ',', Slash: '/', Semicolon: ';', Quote: '\'', Minus: '-', Equal: '=',
  BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`', IntlBackslash: '<',
  Home: 'INIZIO', End: 'FINE', PageUp: 'PAG SU', PageDown: 'PAG GIU\'', Insert: 'INS',
};

/**
 * Nome breve di un tasto, scritto con i soli caratteri del font a pixel. `layout` è l'etichetta
 * reale del tasto sulla tastiera dell'utente, se il browser la sa dire: sulla tastiera italiana
 * il tasto Slash si chiama "-".
 */
export function keyName(code: string, layout?: string): string {
  const lettera = /^Key([A-Z])$/.exec(code);
  if (lettera?.[1]) return (layout && layout.length === 1 ? layout : lettera[1]).toUpperCase();
  // per gli altri tasti l'etichetta vera vale solo se il font la sa scrivere
  if (layout && layout.length === 1 && !code.startsWith('Arrow') && !code.startsWith('Numpad') && missingGlyphs(layout).length === 0) {
    return layout.toUpperCase();
  }
  const fisso = NOMI[code];
  if (fisso) return fisso;
  const cifra = /^Digit(\d)$/.exec(code);
  if (cifra?.[1]) return cifra[1];
  const num = /^Numpad(.+)$/.exec(code);
  if (num?.[1]) return `NUM ${NOMI[num[1]] ?? num[1].replace('Add', '+').replace('Subtract', '-').replace('Multiply', '*').replace('Divide', '/').replace('Decimal', '.').toUpperCase()}`;
  return code.replace(/(Left|Right)$/, '').toUpperCase();
}

/**
 * Riga d'aiuto: "← → / A D MUOVI · Z / K SALTO · ...", col primo tasto di ogni azione di ciascuno
 * degli schemi passati (da soli i due attivi, in due quello del giocatore).
 */
export function helpLine(sets: KeySet | readonly KeySet[], name: (c: string) => string = (c) => keyName(c)): string[] {
  const tutti = Array.isArray(sets) ? (sets as readonly KeySet[]) : [sets as KeySet];
  const primo = (a: Action): string => tutti.map((s) => name(s[a][0] ?? '')).join(' / ');
  const muovi = tutti.map((s) => `${name(s.left[0] ?? '')} ${name(s.right[0] ?? '')}`).join(' / ');
  return [`${muovi} MUOVI`, `${primo('jump')} SALTO`, `${primo('fire')} BOLLA`, `${primo('shield')} SCUDO`];
}

/** La tabella dei predefiniti come la riporta la SPEC (SSR-INPUT-01). */
export function specTable(): string {
  const riga = (sl: Slot): string =>
    `| ${SLOT_LABEL[sl]} | ${ACTIONS.map((a) => DEFAULT_KEYS[sl][a].map((c) => `\`${c}\``).join(' · ')).join(' | ')} |`;
  return [
    '| Schema | Sinistra | Destra | Salto | Bolla | Scudo |',
    '|---|---|---|---|---|---|',
    ...SLOTS.map(riga),
  ].join('\n');
}

/**
 * Cmd+W (o Ctrl+W, se qualcuno lo tiene premuto per sbaglio) chiude la scheda e la pagina non può
 * fermarlo: durante una partita la pagina chiede conferma prima di chiudersi (RISK-83).
 */
export function confermaUscita(mode: string): boolean {
  return mode === 'intro' || mode === 'play' || mode === 'clear';
}
