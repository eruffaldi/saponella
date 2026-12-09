/**
 * Finestra dei tasti (SR-KEYS): tre schemi a schede, per ogni azione due posti. Si clicca un posto e si
 * preme il tasto voluto; Esc annulla, Canc toglie il secondo tasto. Ogni modifica si salva subito.
 * Tutte le scritte usano il font a pixel del gioco (SR-FONT).
 */
import { pixelSvg } from './render/pixelfont';
import {
  ACTIONS, ACTION_LABEL, MAX_KEYS, SLOTS, SLOT_LABEL, bind, defaultKeys, keyName, unbind,
  type Action, type KeyConfig, type Slot,
} from './keys';

/** Etichetta a pixel di un elemento, con il testo vero per lettori di schermo e test. */
export function pixelLabel(el: Element, text: string, aria = text): void {
  el.innerHTML = pixelSvg(text);
  el.setAttribute('aria-label', aria);
}

interface Ascolto {
  slot: Slot;
  action: Action;
  index: number;
}

export class KeysDialog {
  private slot: Slot = 'solo';
  private ascolto: Ascolto | null = null;
  private messaggio = '';
  /** Etichette reali dei tasti sulla tastiera dell'utente, se il browser le fornisce. */
  layout: Map<string, string> = new Map();

  constructor(
    private readonly root: HTMLElement,
    private cfg: KeyConfig,
    private readonly mac: boolean,
    private readonly onChange: (cfg: KeyConfig) => void,
    private readonly onToggle: (open: boolean) => void,
  ) {
    // in cattura sulla finestra: mentre è aperta, nessun tasto arriva al gioco
    root.ownerDocument.defaultView?.addEventListener('keydown', (e) => this.key(e), { capture: true });
    root.addEventListener('click', (e) => {
      if (e.target === root) this.close();
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  name(code: string): string {
    return keyName(code, this.layout.get(code));
  }

  open(slot?: Slot): void {
    if (slot) this.slot = slot;
    this.ascolto = null;
    this.messaggio = 'CLICCA UN TASTO PER CAMBIARLO';
    this.root.hidden = false;
    this.render();
    this.onToggle(true);
    this.root.querySelector<HTMLElement>('button')?.focus();
  }

  close(): void {
    if (this.root.hidden) return;
    this.root.hidden = true;
    this.ascolto = null;
    this.onToggle(false);
  }

  private set(cfg: KeyConfig): void {
    this.cfg = cfg;
    this.onChange(cfg);
  }

  private key(e: KeyboardEvent): void {
    if (this.root.hidden) return;
    const a = this.ascolto;
    if (a) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        this.messaggio = 'ANNULLATO';
      } else if (e.code === 'Backspace' || e.code === 'Delete') {
        this.set(unbind(this.cfg, a.slot, a.action, a.index));
        this.messaggio = a.index > 0 ? 'TASTO TOLTO' : 'IL PRIMO TASTO NON SI TOGLIE';
      } else {
        const nuovo = bind(this.cfg, a.slot, a.action, a.index, e.code);
        if (nuovo) {
          this.set(nuovo);
          this.messaggio = `${ACTION_LABEL[a.action]}: ${this.name(e.code)}`;
        } else {
          this.messaggio = `${this.name(e.code)} NON SI PUO' USARE`;
        }
      }
      this.ascolto = null;
      this.render();
      return;
    }
    // finestra aperta senza ascolto: Esc e O chiudono, Tab e Invio restano alla navigazione
    if (e.code === 'Escape' || e.code === 'KeyO') {
      e.preventDefault();
      e.stopPropagation();
      this.close();
      return;
    }
    if (e.code !== 'Tab' && e.code !== 'Enter' && e.code !== 'Space') {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  private button(label: string, aria: string, cls: string, fn: () => void): HTMLButtonElement {
    const b = this.root.ownerDocument.createElement('button');
    b.type = 'button';
    b.className = cls;
    pixelLabel(b, label, aria);
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      fn();
    });
    return b;
  }

  render(): void {
    const doc = this.root.ownerDocument;
    this.root.replaceChildren();
    const pannello = doc.createElement('div');
    pannello.className = 'panel';
    const titolo = doc.createElement('h2');
    pixelLabel(titolo, 'TASTI', 'Tasti');
    pannello.append(titolo);

    const schede = doc.createElement('div');
    schede.className = 'tabs';
    schede.setAttribute('role', 'tablist');
    for (const sl of SLOTS) {
      const b = this.button(SLOT_LABEL[sl], SLOT_LABEL[sl], sl === this.slot ? 'tab on' : 'tab', () => {
        this.slot = sl;
        this.ascolto = null;
        this.render();
      });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(sl === this.slot));
      schede.append(b);
    }
    pannello.append(schede);

    const griglia = doc.createElement('div');
    griglia.className = 'grid';
    for (const a of ACTIONS) {
      const nome = doc.createElement('span');
      nome.className = 'act';
      pixelLabel(nome, ACTION_LABEL[a]);
      griglia.append(nome);
      for (let i = 0; i < MAX_KEYS; i++) {
        const code = this.cfg[this.slot][a][i];
        const attesa = this.ascolto?.action === a && this.ascolto.index === i && this.ascolto.slot === this.slot;
        const testo = attesa ? '...' : code ? this.name(code) : '-';
        const b = this.button(testo, `${ACTION_LABEL[a]}, tasto ${i + 1}: ${code ? this.name(code) : 'nessuno'}`,
          attesa ? 'key wait' : 'key', () => {
            this.ascolto = { slot: this.slot, action: a, index: i };
            this.messaggio = `PREMI IL TASTO PER ${ACTION_LABEL[a]} (ESC ANNULLA)`;
            this.render();
          });
        b.dataset.action = a;
        b.dataset.index = String(i);
        griglia.append(b);
      }
    }
    pannello.append(griglia);

    const msg = doc.createElement('p');
    msg.className = 'msg';
    msg.setAttribute('aria-live', 'polite');
    pixelLabel(msg, this.messaggio);
    pannello.append(msg);

    const barra = doc.createElement('div');
    barra.className = 'bar';
    barra.append(
      this.button('PREDEFINITI', 'Ripristina i tasti predefiniti', 'cmd', () => {
        this.set(defaultKeys(this.mac));
        this.messaggio = 'TASTI PREDEFINITI';
        this.render();
      }),
      this.button('CHIUDI', 'Chiudi', 'cmd', () => this.close()),
    );
    pannello.append(barra);
    this.root.append(pannello);
  }
}
