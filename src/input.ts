import type { Input } from './game/types';
import { keyMap, type Action } from './keys';
import { soloSets, type Controls } from './controls';
import { assignPads, padActions, type PadConfig, type PadLike } from './gamepad';

const NIENTE: Input = { left: false, right: false, jump: false, fire: false, shield: false };
const o = (a: Input, b: Input): Input => ({
  left: a.left || b.left, right: a.right || b.right, jump: a.jump || b.jump, fire: a.fire || b.fire, shield: a.shield || b.shield,
});

/**
 * Unisce tastiera, gamepad e comandi touch (multi-tocco) in un Input campionato a ogni tick
 * (SR-INPUT). Il gioco legge azioni, mai tasti: si tengono i tasti fisici premuti (`event.code`) e
 * si traducono in azioni solo alla lettura, così cambiare schema a metà pressione non lascia azioni
 * appese. Da soli comandano insieme gli schemi attivi (classico e mancino); in due 1UP e 2UP.
 * I pad si leggono a ogni fotogramma (pollPads), il primo connesso al primo giocatore.
 * Con sinistra e destra premute insieme la rana sta ferma: lo decide la simulazione, che sottrae
 * le due velocità (SSR-INPUT-04).
 */
export class InputController {
  private readonly held = new Set<string>();
  /** Tasti premuti dall'ultimo campionamento: un tocco più breve di un tick non va perso. */
  private readonly latched = new Set<string>();
  private readonly touches = new Map<number, Action>();
  private maps = { solo: new Map<string, Action>(), p1: new Map<string, Action>(), p2: new Map<string, Action>() };
  private padCfg: PadConfig | null = null;
  private pads: PadLike[] = [];
  private padPausa = [false, false];
  private padAttivo = [false, false];
  /** In due giocatori: la tastiera si divide fra 1UP e 2UP. */
  duo = false;
  /** Tastiera sospesa (es. mentre si rimappano i tasti). */
  muted = false;
  /** Comandi touch sospesi (mentre si spostano i pulsanti). */
  touchOff = false;
  onAnyPress: (() => void) | null = null;
  /** Chiamata quando la finestra perde il fuoco: la pagina mette in pausa. */
  onFocusLost: (() => void) | null = null;

  constructor(target: Window, cfg: Controls) {
    this.configure(cfg);
    target.addEventListener('keydown', (e) => {
      if (this.muted || !this.bound(e.code)) return;
      // un tasto del gioco non fa altro: niente scorrimento con frecce e spazio, niente ricerca con "/"
      e.preventDefault();
      this.held.add(e.code);
      this.latched.add(e.code);
      this.onAnyPress?.();
    });
    target.addEventListener('keyup', (e) => {
      this.held.delete(e.code);
    });
    const perso = (): void => {
      this.clear();
      this.onFocusLost?.();
    };
    target.addEventListener('blur', perso);
    target.document?.addEventListener('visibilitychange', () => {
      if (target.document.hidden) perso();
    });
  }

  /** Nessun tasto né dito più premuto: dopo un cambio di finestra non resta nulla appeso. */
  clear(): void {
    this.held.clear();
    this.latched.clear();
    this.touches.clear();
  }

  configure(cfg: Controls): void {
    this.maps = { solo: keyMap(...soloSets(cfg)), p1: keyMap(cfg.keys.p1), p2: keyMap(cfg.keys.p2) };
    this.padCfg = cfg.pad;
    this.held.clear();
    this.latched.clear();
  }

  /** Il tasto comanda il gioco nello schema attivo (allora la pagina non lo usa per altro). */
  bound(code: string): boolean {
    return this.duo ? this.maps.p1.has(code) || this.maps.p2.has(code) : this.maps.solo.has(code);
  }

  /** Tasti fisici premuti ora, per l'area di prova. */
  heldKeys(): string[] {
    return [...this.held];
  }

  /**
   * Legge i pad connessi (una volta per fotogramma) e restituisce quali giocatori hanno appena
   * premuto Start: la pagina lo usa per la pausa.
   */
  pollPads(raw: readonly (PadLike | null | undefined)[]): boolean {
    this.pads = assignPads(raw);
    let pausa = false;
    this.pads.forEach((p, i) => {
      const set = this.padCfg?.[i as 0 | 1];
      const az = set ? padActions(p, set) : null;
      const ora = az?.pause ?? false;
      if (ora && !this.padPausa[i]) pausa = true;
      this.padPausa[i] = ora;
      // come un tasto: alla prima pressione (non a ogni fotogramma in cui resta premuto)
      const qualcosa = !!az && !ora && Object.values(az).some(Boolean);
      if (qualcosa && !this.padAttivo[i]) this.onAnyPress?.();
      this.padAttivo[i] = qualcosa;
    });
    for (let i = this.pads.length; i < 2; i++) {
      this.padPausa[i] = false;
      this.padAttivo[i] = false;
    }
    return pausa;
  }

  private pad(i: 0 | 1): Input {
    const p = this.pads[i];
    const set = this.padCfg?.[i];
    if (!p || !set) return NIENTE;
    const a = padActions(p, set);
    return { left: a.left, right: a.right, jump: a.jump, fire: a.fire, shield: a.shield };
  }

  /** Pulsante semplice: premuto finché almeno un dito è sopra. */
  bindButton(el: HTMLElement, action: Action): void {
    this.bindZone(el, () => action);
  }

  /** Croce direzionale: metà sinistra = sinistra, metà destra = destra; segue il dito. */
  bindDpad(el: HTMLElement): void {
    this.bindZone(el, (e) => {
      const r = el.getBoundingClientRect();
      return e.clientX < r.left + r.width / 2 ? 'left' : 'right';
    });
  }

  private bindZone(el: HTMLElement, pick: (e: PointerEvent) => Action): void {
    const set = (e: PointerEvent): void => {
      this.touches.set(e.pointerId, pick(e));
      el.classList.add('on');
    };
    const clear = (e: PointerEvent): void => {
      this.touches.delete(e.pointerId);
      el.classList.remove('on');
    };
    el.addEventListener('pointerdown', (e) => {
      if (this.touchOff) return;
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      set(e);
      this.onAnyPress?.();
    });
    el.addEventListener('pointermove', (e) => {
      if (this.touches.has(e.pointerId)) set(e);
    });
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointercancel', clear);
    el.addEventListener('lostpointercapture', clear);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private keys(map: Map<string, Action>): Input {
    const out = { ...NIENTE };
    for (const c of [...this.held, ...this.latched]) {
      const a = map.get(c);
      if (a) out[a] = true;
    }
    return out;
  }

  private touch(): Input {
    const out = { ...NIENTE };
    for (const a of this.touches.values()) out[a] = true;
    return out;
  }

  /** Primo giocatore: tastiera (schemi da soli o 1UP), touch e primo pad; da soli anche il secondo pad. */
  read(): Input {
    const k = this.keys(this.duo ? this.maps.p1 : this.maps.solo);
    const base = o(o(k, this.touch()), this.pad(0));
    return this.duo ? base : o(base, this.pad(1));
  }

  /** Secondo giocatore: schema 2UP e secondo pad; fermo se non si gioca in due. */
  read2(): Input {
    return this.duo ? o(this.keys(this.maps.p2), this.pad(1)) : { ...NIENTE };
  }

  /** Un campione per tick, dei due giocatori; consuma i tocchi brevi già visti. */
  sample(): [Input, Input] {
    const out: [Input, Input] = [this.read(), this.read2()];
    this.latched.clear();
    return out;
  }
}
