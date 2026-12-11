/**
 * Tasti del PC (SR-KEYS): tre schemi rimappabili — da soli, e in due il primo e il secondo giocatore.
 * Modulo puro: niente DOM, niente localStorage; la pagina carica, salva e mostra.
 *
 * Gli schemi predefiniti seguono le convenzioni più diffuse dei giochi da PC. Da soli (dalla v1.20,
 * scelta del committente): WASD — W salta, A/D muovono, S scudo — con Ctrl per la bolla, e le frecce
 * come secondo tasto di ogni movimento; X è la seconda bolla. Sul Mac Ctrl+frecce cambia scrivania,
 * quindi lì la bolla va su X e Option. Ctrl+W chiude la scheda e la pagina non può impedirlo: durante
 * una partita la pagina chiede conferma prima di chiudersi (RISK-83). In due, il primo giocatore tiene
 * la parte sinistra della tastiera, il secondo le frecce con Invio vicino.
 */
import type { Input } from './game/types';

export type Action = keyof Input;
export const ACTIONS: readonly Action[] = ['left', 'right', 'jump', 'fire', 'shield'];
export const ACTION_LABEL: Readonly<Record<Action, string>> = {
  left: 'SINISTRA', right: 'DESTRA', jump: 'SALTO', fire: 'BOLLA', shield: 'SCUDO',
};

export const SLOTS = ['solo', 'p1', 'p2'] as const;
export type Slot = (typeof SLOTS)[number];
export const SLOT_LABEL: Readonly<Record<Slot, string>> = { solo: 'DA SOLO', p1: 'IN DUE: 1UP', p2: 'IN DUE: 2UP' };

/** Ogni azione ha uno o due tasti. */
export const MAX_KEYS = 2;
export type KeySet = Record<Action, string[]>;
export type KeyConfig = Record<Slot, KeySet>;

/** Tasti della pagina, che non si possono assegnare al gioco. */
export const RESERVED: readonly string[] = ['KeyP', 'Escape', 'KeyM', 'KeyT', 'KeyO', 'F1', 'F2', 'Tab'];

export function defaultKeys(mac: boolean): KeyConfig {
  return {
    solo: {
      left: ['KeyA', 'ArrowLeft'],
      right: ['KeyD', 'ArrowRight'],
      jump: ['KeyW', 'ArrowUp'],
      fire: mac ? ['KeyX', 'AltLeft'] : ['ControlLeft', 'KeyX'],
      shield: ['KeyS', 'ArrowDown'],
    },
    p1: {
      left: ['KeyA'],
      right: ['KeyD'],
      jump: ['Space', 'KeyW'],
      fire: mac ? ['KeyX', 'AltLeft'] : ['ControlLeft', 'KeyX'],
      shield: ['ShiftLeft', 'KeyS'],
    },
    p2: {
      left: ['ArrowLeft'],
      right: ['ArrowRight'],
      jump: ['ArrowUp', 'ShiftRight'],
      fire: ['Enter', 'Numpad0'],
      shield: ['ArrowDown', 'ControlRight'],
    },
  };
}

/** Schemi che non devono condividere tasti: lo stesso schema con sé, e i due giocatori fra loro. */
function rivali(slot: Slot): Slot[] {
  return slot === 'solo' ? ['solo'] : ['p1', 'p2'];
}

function clone(cfg: KeyConfig): KeyConfig {
  const out = {} as KeyConfig;
  for (const sl of SLOTS) {
    const set = {} as KeySet;
    for (const a of ACTIONS) set[a] = [...cfg[sl][a]];
    out[sl] = set;
  }
  return out;
}

/**
 * Assegna `code` al posto `index` (0 o 1) dell'azione. Il tasto viene tolto da dove era già usato negli
 * schemi rivali, così non può mai comandare due cose insieme; un'azione rimasta senza tasti riceve
 * quello che aveva il posto sovrascritto (scambio). Restituisce null per i tasti riservati.
 */
export function bind(cfg: KeyConfig, slot: Slot, action: Action, index: number, code: string): KeyConfig | null {
  if (RESERVED.includes(code) || index < 0 || index >= MAX_KEYS) return null;
  const out = clone(cfg);
  const lista = out[slot][action];
  const gia = lista.indexOf(code);
  if (gia >= 0) {
    // è già di questa azione: si scambiano di posto i due tasti
    if (index < lista.length) [lista[gia], lista[index]] = [lista[index]!, lista[gia]!];
    return out;
  }
  const prima = lista[index];
  for (const sl of rivali(slot)) {
    for (const a of ACTIONS) out[sl][a] = out[sl][a].filter((c) => c !== code);
  }
  // il filtro qui sopra ha creato liste nuove: si riprende quella dell'azione
  const nuova = out[slot][action];
  if (index < nuova.length) nuova[index] = code;
  else nuova.push(code);
  // chi ha perso il suo unico tasto prende quello lasciato libero (scambio): nessuna azione resta muta
  for (const sl of rivali(slot)) {
    for (const a of ACTIONS) if (out[sl][a].length === 0 && prima !== undefined) out[sl][a] = [prima];
  }
  return problems(out).length === 0 ? out : null;
}

/** Toglie il secondo tasto di un'azione; il primo resta, perché ogni azione deve averne uno. */
export function unbind(cfg: KeyConfig, slot: Slot, action: Action, index: number): KeyConfig {
  const out = clone(cfg);
  if (out[slot][action].length > 1) out[slot][action].splice(index, 1);
  return out;
}

/** Problemi di una configurazione: vuota se è valida. */
export function problems(cfg: KeyConfig): string[] {
  const out: string[] = [];
  for (const sl of SLOTS) {
    for (const a of ACTIONS) {
      const k = cfg[sl]?.[a];
      if (!Array.isArray(k) || k.length < 1 || k.length > MAX_KEYS) out.push(`${sl}.${a}: da 1 a ${MAX_KEYS} tasti`);
      else if (k.some((c) => typeof c !== 'string' || c === '' || RESERVED.includes(c))) out.push(`${sl}.${a}: tasto non valido`);
    }
  }
  if (out.length > 0) return out;
  for (const gruppo of [['solo'], ['p1', 'p2']] as const) {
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

/** Configurazione salvata (JSON) o, se manca o non è valida, quella predefinita. */
export function loadKeys(raw: string | null, mac: boolean): KeyConfig {
  if (!raw) return defaultKeys(mac);
  try {
    const cfg = JSON.parse(raw) as KeyConfig;
    return problems(cfg).length === 0 ? clone(cfg) : defaultKeys(mac);
  } catch {
    return defaultKeys(mac);
  }
}

/** Da tasto ad azione, per uno schema. */
export function keyMap(set: KeySet): Map<string, Action> {
  const m = new Map<string, Action>();
  for (const a of ACTIONS) for (const c of set[a]) m.set(c, a);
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
 * reale del tasto sulla tastiera dell'utente, se il browser la sa dire (tastiere non QWERTY).
 */
export function keyName(code: string, layout?: string): string {
  const fisso = NOMI[code];
  if (fisso) return fisso;
  const lettera = /^Key([A-Z])$/.exec(code);
  if (lettera?.[1]) return (layout && layout.length === 1 ? layout : lettera[1]).toUpperCase();
  const cifra = /^Digit(\d)$/.exec(code);
  if (cifra?.[1]) return cifra[1];
  const num = /^Numpad(.+)$/.exec(code);
  if (num?.[1]) return `NUM ${NOMI[num[1]] ?? num[1].replace('Add', '+').replace('Subtract', '-').replace('Multiply', '*').replace('Divide', '/').replace('Decimal', '.').toUpperCase()}`;
  if (layout && layout.length === 1) return layout.toUpperCase();
  return code.replace(/(Left|Right)$/, '').toUpperCase();
}

/** Riga d'aiuto di uno schema: "← → MUOVI · SPAZIO SALTO · ...", col primo tasto di ogni azione. */
export function helpLine(set: KeySet, name: (c: string) => string = (c) => keyName(c)): string[] {
  const primo = (a: Action): string => name(set[a][0] ?? '');
  return [
    `${primo('left')} ${primo('right')} MUOVI`,
    `${primo('jump')} SALTO`,
    `${primo('fire')} BOLLA`,
    `${primo('shield')} SCUDO`,
  ];
}

/**
 * Ctrl+W (Cmd+W) chiude la scheda e la pagina non può fermarlo: con W che salta e Ctrl che spara
 * succede per sbaglio. Durante una partita la pagina chiede conferma prima di chiudersi (RISK-83).
 */
export function confermaUscita(mode: string): boolean {
  return mode === 'intro' || mode === 'play' || mode === 'clear';
}
