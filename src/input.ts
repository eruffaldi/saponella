import type { Input } from './game/types';

type Action = keyof Input;

const KEYMAP: Readonly<Record<string, Action>> = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump', Space: 'jump',
  KeyX: 'fire', KeyJ: 'fire', ControlLeft: 'fire', ControlRight: 'fire', Enter: 'fire',
  KeyC: 'shield', ShiftLeft: 'shield', ShiftRight: 'shield', ArrowDown: 'shield',
};

/** Unisce tastiera e controlli touch (multi-tocco) in un Input campionato a ogni tick. */
export class InputController {
  private readonly keys = new Set<Action>();
  private readonly touches = new Map<number, Action>();
  onAnyPress: (() => void) | null = null;

  constructor(target: Window) {
    target.addEventListener('keydown', (e) => {
      const a = KEYMAP[e.code];
      if (a) {
        e.preventDefault();
        this.keys.add(a);
        this.onAnyPress?.();
      }
    });
    target.addEventListener('keyup', (e) => {
      const a = KEYMAP[e.code];
      if (a) this.keys.delete(a);
    });
    target.addEventListener('blur', () => {
      this.keys.clear();
      this.touches.clear();
    });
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

  read(): Input {
    const t = new Set(this.touches.values());
    const on = (a: Action): boolean => this.keys.has(a) || t.has(a);
    return {
      left: on('left'), right: on('right'), jump: on('jump'), fire: on('fire'), shield: on('shield'),
    };
  }
}
