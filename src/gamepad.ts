/**
 * Gamepad (SR-INPUT-PAD): mappatura standard della Gamepad API, letta a ogni fotogramma con
 * navigator.getGamepads() e non con gli eventi. I pad vanno ai giocatori in ordine di
 * connessione. Modulo puro: riceve i pad come dati, così la logica si prova senza browser.
 */
import type { Input } from './game/types';
import { ACTIONS, type Action } from './keys';

export type PadAction = Action | 'pause';
export const PAD_ACTIONS: readonly PadAction[] = [...ACTIONS, 'pause'];
export type PadSet = Record<PadAction, number[]>;
/** Una configurazione per giocatore: il primo pad connesso è del primo giocatore. */
export type PadConfig = [PadSet, PadSet];

/** Pulsanti come la mappatura standard: croce 14/15, A salta, X o B bolla, Y o dorsale destro scudo, Start pausa. */
export const DEFAULT_PAD: Readonly<Record<PadAction, readonly number[]>> = {
  left: [14], right: [15], jump: [0], fire: [2, 1], shield: [3, 5], pause: [9],
};
/** Levetta sinistra: oltre questa soglia conta come croce. */
export const DEADZONE = 0.3;
export const MAX_PAD_BUTTONS = 2;

export function defaultPadSet(): PadSet {
  const d = DEFAULT_PAD;
  return { left: [...d.left], right: [...d.right], jump: [...d.jump], fire: [...d.fire], shield: [...d.shield], pause: [...d.pause] };
}

export function defaultPad(): PadConfig {
  return [defaultPadSet(), defaultPadSet()];
}

/** Ciò che serve di un Gamepad: indice, nome, pulsanti, assi. */
export interface PadLike {
  index: number;
  id: string;
  connected?: boolean;
  buttons: readonly { pressed: boolean; value?: number }[];
  axes: readonly number[];
}

/** I pad connessi, nell'ordine in cui sono arrivati: il primo è del giocatore 1, il secondo del 2. */
export function assignPads(pads: readonly (PadLike | null | undefined)[]): PadLike[] {
  return pads.filter((p): p is PadLike => !!p && p.connected !== false).sort((a, b) => a.index - b.index).slice(0, 2);
}

function premuto(pad: PadLike, b: number): boolean {
  const btn = pad.buttons[b];
  return !!btn && (btn.pressed || (btn.value ?? 0) > 0.5);
}

/** Azioni attive su un pad: pulsanti assegnati, più la levetta sinistra per muoversi. */
export function padActions(pad: PadLike | undefined, set: PadSet): Record<PadAction, boolean> {
  const out = { left: false, right: false, jump: false, fire: false, shield: false, pause: false };
  if (!pad) return out;
  for (const a of PAD_ACTIONS) out[a] = set[a].some((b) => premuto(pad, b));
  const x = pad.axes[0] ?? 0;
  if (x < -DEADZONE) out.left = true;
  if (x > DEADZONE) out.right = true;
  return out;
}

export function padInput(pad: PadLike | undefined, set: PadSet): Input {
  const a = padActions(pad, set);
  return { left: a.left, right: a.right, jump: a.jump, fire: a.fire, shield: a.shield };
}

/** Primo pulsante premuto ora e non al giro prima: serve alla rimappatura. */
export function nuovoPulsante(pad: PadLike, prima: ReadonlySet<number>): number | null {
  for (let b = 0; b < pad.buttons.length; b++) if (premuto(pad, b) && !prima.has(b)) return b;
  return null;
}

export function pulsantiPremuti(pad: PadLike): Set<number> {
  const out = new Set<number>();
  for (let b = 0; b < pad.buttons.length; b++) if (premuto(pad, b)) out.add(b);
  return out;
}

/** Nomi dei pulsanti della mappatura standard, scrivibili col font a pixel. */
const NOMI_PAD = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3', 'SU', 'GIU\'', '←', '→', 'HOME'];
export function padButtonName(b: number): string {
  return NOMI_PAD[b] ?? `P${b}`;
}

/** Nome del pad leggibile col font: solo lettere e cifre, corto. */
export function padLabel(id: string): string {
  const pulito = id.toUpperCase().replace(/\(.*?\)/g, '').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  return (pulito || 'GAMEPAD').slice(0, 22);
}

export function padProblems(cfg: PadConfig): string[] {
  const out: string[] = [];
  if (!Array.isArray(cfg) || cfg.length !== 2) return ['servono due configurazioni'];
  cfg.forEach((set, i) => {
    const visti = new Map<number, PadAction>();
    for (const a of PAD_ACTIONS) {
      const k = set?.[a];
      if (!Array.isArray(k) || k.length < 1 || k.length > MAX_PAD_BUTTONS || k.some((b) => !Number.isInteger(b) || b < 0 || b > 31)) {
        out.push(`pad ${i + 1}.${a}: da 1 a ${MAX_PAD_BUTTONS} pulsanti`);
        continue;
      }
      for (const b of k) {
        const gia = visti.get(b);
        if (gia) out.push(`pad ${i + 1}: pulsante ${b} su ${gia} e ${a}`);
        visti.set(b, a);
      }
    }
  });
  return out;
}

function clonePad(cfg: PadConfig): PadConfig {
  return cfg.map((set) => {
    const o = {} as PadSet;
    for (const a of PAD_ACTIONS) o[a] = [...set[a]];
    return o;
  }) as PadConfig;
}

export type PadEsito =
  | { kind: 'ok'; cfg: PadConfig }
  | { kind: 'conflitto'; action: PadAction; scambio: PadConfig | null }
  | { kind: 'rifiutato' };

/** Come per la tastiera: libero si assegna, già usato è un conflitto da risolvere con scambio o annullando. */
export function assegnaPad(cfg: PadConfig, player: 0 | 1, action: PadAction, index: number, button: number): PadEsito {
  const set = cfg[player];
  if (index < 0 || index >= MAX_PAD_BUTTONS || index > set[action].length || button < 0 || button > 31) return { kind: 'rifiutato' };
  const out = clonePad(cfg);
  const lista = out[player][action];
  const gia = lista.indexOf(button);
  if (gia >= 0) {
    if (index < lista.length) [lista[gia], lista[index]] = [lista[index]!, lista[gia]!];
    return { kind: 'ok', cfg: out };
  }
  const altra = PAD_ACTIONS.find((a) => a !== action && set[a].includes(button));
  const prima = lista[index];
  lista[index] = button;
  if (!altra) return { kind: 'ok', cfg: out };
  const loro = out[player][altra];
  const i = loro.indexOf(button);
  if (prima !== undefined && !loro.includes(prima)) loro[i] = prima;
  else loro.splice(i, 1);
  return { kind: 'conflitto', action: altra, scambio: padProblems(out).length === 0 ? out : null };
}

export function unbindPad(cfg: PadConfig, player: 0 | 1, action: PadAction, index: number): PadConfig {
  const out = clonePad(cfg);
  if (out[player][action].length > 1) out[player][action].splice(index, 1);
  return out;
}

export function resetPad(cfg: PadConfig, player: 0 | 1): PadConfig {
  const out = clonePad(cfg);
  out[player] = defaultPadSet();
  return out;
}

const PAD_COL: Readonly<Record<PadAction, string>> = {
  left: 'Sinistra', right: 'Destra', jump: 'Salto', fire: 'Bolla', shield: 'Scudo', pause: 'Pausa',
};
/** La tabella del pad come la riporta la SPEC (SSR-INPUT-01). */
export function padSpecTable(): string {
  return [
    '| Azione | Pulsanti (mappatura standard) |',
    '|---|---|',
    ...PAD_ACTIONS.map((a) => `| ${PAD_COL[a]} | ${DEFAULT_PAD[a].map((b) => `${b} (${padButtonName(b)})`).join(' · ')} |`),
  ].join('\n');
}
