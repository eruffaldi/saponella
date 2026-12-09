import type { Input } from './game/types';
import { keyMap, type Action, type KeyConfig } from './keys';

/**
 * Unisce tastiera e controlli touch (multi-tocco) in un Input campionato a ogni tick. La tastiera
 * segue la configurazione rimappabile (SR-KEYS): da soli lo schema 'solo', in due 'p1' e 'p2'.
 * Si tengono i tasti fisici premuti e si traducono in azioni solo alla lettura, così cambiare
 * schema a metà pressione non lascia azioni appese.
 */
export class InputController {
  private readonly held = new Set<string>();
  /** Tasti premuti dall'ultimo campionamento: un tocco più breve di un tick non va perso. */
  private readonly latched = new Set<string>();
  private readonly touches = new Map<number, Action>();
  private maps = { solo: new Map<string, Action>(), p1: new Map<string, Action>(), p2: new Map<string, Action>() };
  /** In due giocatori: la tastiera si divide fra 1UP e 2UP. */
  duo = false;
  /** Tastiera sospesa (es. mentre si rimappano i tasti). */
  muted = false;
  onAnyPress: (() => void) | null = null;

  constructor(target: Window, cfg: KeyConfig) {
    this.configure(cfg);
    target.addEventListener('keydown', (e) => {
      if (this.muted || !this.bound(e.code)) return;
      e.preventDefault();
      this.held.add(e.code);
      this.latched.add(e.code);
      this.onAnyPress?.();
    });
    target.addEventListener('keyup', (e) => {
      this.held.delete(e.code);
    });
    target.addEventListener('blur', () => {
      this.held.clear();
      this.latched.clear();
      this.touches.clear();
    });
  }

  configure(cfg: KeyConfig): void {
    this.maps = { solo: keyMap(cfg.solo), p1: keyMap(cfg.p1), p2: keyMap(cfg.p2) };
    this.held.clear();
    this.latched.clear();
  }

  /** Il tasto comanda il gioco nello schema attivo (allora la pagina non lo usa per altro). */
  bound(code: string): boolean {
    return this.duo ? this.maps.p1.has(code) || this.maps.p2.has(code) : this.maps.solo.has(code);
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

  private keys(map: Map<string, Action>): Set<Action> {
    const out = new Set<Action>();
    for (const c of [...this.held, ...this.latched]) {
      const a = map.get(c);
      if (a) out.add(a);
    }
    return out;
  }

  /** Primo giocatore: tastiera (schema da soli o 1UP) più touch. */
  read(): Input {
    const k = this.keys(this.duo ? this.maps.p1 : this.maps.solo);
    const t = new Set(this.touches.values());
    const on = (a: Action): boolean => k.has(a) || t.has(a);
    return {
      left: on('left'), right: on('right'), jump: on('jump'), fire: on('fire'), shield: on('shield'),
    };
  }

  /** Secondo giocatore: solo tastiera, schema 2UP; fermo se non si gioca in due. */
  read2(): Input {
    const k = this.duo ? this.keys(this.maps.p2) : new Set<Action>();
    return { left: k.has('left'), right: k.has('right'), jump: k.has('jump'), fire: k.has('fire'), shield: k.has('shield') };
  }

  /** Un campione per tick, dei due giocatori; consuma i tocchi brevi già visti. */
  sample(): [Input, Input] {
    const out: [Input, Input] = [this.read(), this.read2()];
    this.latched.clear();
    return out;
  }
}
