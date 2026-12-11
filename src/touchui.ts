/**
 * Disposizione dei comandi touch (SR-INPUT-TOUCH): specchio, dimensione e posizione di ciascun
 * pulsante, applicate come trasformazioni CSS sopra la griglia frazionaria (SR-UI), così i comandi
 * restano nello schermo anche su telefoni stretti. In modalità SPOSTA i pulsanti si trascinano.
 */
import { TOUCH_IDS, clampTouch, defaultTouch, type TouchId, type TouchLayout } from './controls';
import { pixelLabel } from './keysui';

const ELEMENTO: Readonly<Record<TouchId, string>> = {
  dpad: 'dpad', shield: 'btn-shield', jump: 'btn-jump', fire: 'btn-fire',
};

/** Trasformazione CSS di un pulsante: spostamento in frazioni della fascia comandi, poi scala. */
export function touchTransform(layout: TouchLayout, id: TouchId, w: number, h: number): string {
  const o = layout.offsets[id];
  return `translate(${Math.round(o.x * w)}px, ${Math.round(o.y * h)}px) scale(${layout.size})`;
}

export class TouchLayoutUI {
  private layout: TouchLayout = defaultTouch();
  private editing = false;
  private drag: { id: TouchId; pointer: number; x0: number; y0: number; ox: number; oy: number } | null = null;

  constructor(
    private readonly doc: Document,
    private readonly onChange: (t: TouchLayout) => void,
    private readonly onEditing: (on: boolean) => void,
  ) {
    const pad = doc.getElementById('pad');
    pad?.addEventListener('pointerdown', (e) => this.down(e), { capture: true });
    pad?.addEventListener('pointermove', (e) => this.move(e), { capture: true });
    const fine = (e: PointerEvent): void => {
      if (this.drag?.pointer !== e.pointerId) return;
      this.drag = null;
      this.onChange(this.layout);
    };
    pad?.addEventListener('pointerup', fine, { capture: true });
    pad?.addEventListener('pointercancel', fine, { capture: true });
    doc.defaultView?.addEventListener('resize', () => this.apply(this.layout));
    const done = doc.getElementById('sposta-fine');
    const reset = doc.getElementById('sposta-reset');
    const msg = doc.getElementById('sposta-msg');
    if (msg) pixelLabel(msg, 'TRASCINA I PULSANTI', 'Trascina i pulsanti');
    if (done) {
      pixelLabel(done, 'FINE', 'Fine');
      done.addEventListener('click', () => this.edit(false));
    }
    if (reset) {
      pixelLabel(reset, 'RIPRISTINA', 'Ripristina la disposizione');
      reset.addEventListener('click', () => {
        const t = defaultTouch();
        t.mirror = this.layout.mirror;
        t.size = this.layout.size;
        this.apply(t);
        this.onChange(t);
      });
    }
  }

  get isEditing(): boolean {
    return this.editing;
  }

  apply(t: TouchLayout): void {
    this.layout = clampTouch(t);
    const pad = this.doc.getElementById('pad');
    if (!pad) return;
    pad.classList.toggle('mirror', this.layout.mirror);
    const r = pad.getBoundingClientRect();
    for (const id of TOUCH_IDS) {
      const el = this.doc.getElementById(ELEMENTO[id]);
      if (el) el.style.transform = touchTransform(this.layout, id, r.width, r.height);
    }
  }

  edit(on: boolean): void {
    this.editing = on;
    this.drag = null;
    this.doc.body.classList.toggle('sposta', on);
    const bar = this.doc.getElementById('sposta');
    if (bar) bar.hidden = !on;
    this.apply(this.layout);
    this.onEditing(on);
  }

  private idOf(target: EventTarget | null): TouchId | null {
    let el = target as HTMLElement | null;
    while (el && el.id !== 'pad') {
      const id = TOUCH_IDS.find((t) => ELEMENTO[t] === el?.id);
      if (id) return id;
      el = el.parentElement;
    }
    return null;
  }

  private down(e: PointerEvent): void {
    if (!this.editing) return;
    const id = this.idOf(e.target);
    e.preventDefault();
    e.stopPropagation();
    if (!id) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const o = this.layout.offsets[id];
    this.drag = { id, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, ox: o.x, oy: o.y };
  }

  private move(e: PointerEvent): void {
    const d = this.drag;
    if (!this.editing || !d || d.pointer !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    const pad = this.doc.getElementById('pad');
    const r = pad?.getBoundingClientRect();
    if (!r || r.width === 0 || r.height === 0) return;
    const t = clampTouch({
      ...this.layout,
      offsets: { ...this.layout.offsets, [d.id]: { x: d.ox + (e.clientX - d.x0) / r.width, y: d.oy + (e.clientY - d.y0) / r.height } },
    });
    this.apply(t);
  }
}
