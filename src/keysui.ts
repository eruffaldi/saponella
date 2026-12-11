/**
 * Finestra COMANDI (SR-INPUT-UI). Schede: i due schemi da soli (CLASSICO, MANCINO), 1UP, 2UP, PAD,
 * TOUCH e PROVA. Si sceglie un posto e si preme il tasto o il pulsante del pad; Esc annulla, Canc
 * toglie il secondo. Se il tasto è già usato altrove il conflitto si vede e si risolve: SCAMBIA o
 * ANNULLA. I preset e i ripristini chiedono una conferma. Ogni modifica si salva subito.
 * Tutte le scritte usano il font a pixel del gioco (SR-FONT).
 */
import { pixelSvg } from './render/pixelfont';
import {
  ACTIONS, ACTION_LABEL, MAX_KEYS, SLOT_LABEL, SLOTS, assegna, keyMap, keyName, unbind,
  type Action, type Slot,
} from './keys';
import {
  PRESETS, PRESET_LABEL, TOUCH_SIZE_MAX, TOUCH_SIZE_MIN, applyPreset, cloneControls, currentPreset, defaultControls,
  defaultTouch, resetPlayer, soloSets, type Controls, type Preset,
} from './controls';
import {
  MAX_PAD_BUTTONS, PAD_ACTIONS, assegnaPad, assignPads, nuovoPulsante, padActions, padButtonName, padLabel, pulsantiPremuti,
  resetPad, unbindPad, type PadAction, type PadLike,
} from './gamepad';

/** Etichetta a pixel di un elemento, con il testo vero per lettori di schermo e test. */
export function pixelLabel(el: Element, text: string, aria = text): void {
  el.innerHTML = pixelSvg(text);
  el.setAttribute('aria-label', aria);
}

export const SCHEDE = [...SLOTS, 'pad', 'touch', 'prova'] as const;
export type Scheda = (typeof SCHEDE)[number];
const SCHEDA_LABEL: Readonly<Record<Scheda, string>> = {
  ...SLOT_LABEL, pad: 'PAD', touch: 'TOUCH', prova: 'PROVA',
};
const PAD_LABEL: Readonly<Record<PadAction, string>> = { ...ACTION_LABEL, pause: 'PAUSA' };

type Ascolto =
  | { kind: 'tasto'; slot: Slot; action: Action; index: number }
  | { kind: 'pad'; player: 0 | 1; action: PadAction; index: number; prima: Set<number> | null };

interface Conflitto {
  testo: string;
  scambio: Controls | null;
}

type Conferma = { kind: 'preset'; preset: Preset } | { kind: 'tutto' } | { kind: 'scheda' };

const isSlot = (s: Scheda): s is Slot => (SLOTS as readonly string[]).includes(s);

export class KeysDialog {
  private scheda: Scheda = 'classico';
  private padPlayer: 0 | 1 = 0;
  private ascolto: Ascolto | null = null;
  private conflitto: Conflitto | null = null;
  private conferma: Conferma | null = null;
  private messaggio = '';
  /** Tasti premuti mentre la finestra è aperta, per l'area di prova. */
  private readonly premuti = new Set<string>();
  private pads: PadLike[] = [];
  private provaFirma = '';
  private padFirma = '';
  /** Etichette reali dei tasti sulla tastiera dell'utente, se il browser le fornisce. */
  layout: Map<string, string> = new Map();

  constructor(
    private readonly root: HTMLElement,
    private cfg: Controls,
    private readonly onChange: (cfg: Controls) => void,
    private readonly onToggle: (open: boolean) => void,
    private readonly onSposta: () => void = () => undefined,
  ) {
    // in cattura sulla finestra: mentre è aperta, nessun tasto arriva al gioco
    const win = root.ownerDocument.defaultView;
    win?.addEventListener('keydown', (e) => this.key(e), { capture: true });
    win?.addEventListener('keyup', (e) => {
      if (!this.root.hidden) this.premuti.delete(e.code);
    }, { capture: true });
    root.addEventListener('click', (e) => {
      if (e.target === root) this.close();
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  get controls(): Controls {
    return this.cfg;
  }

  name(code: string): string {
    return keyName(code, this.layout.get(code));
  }

  open(scheda?: Scheda): void {
    if (scheda) this.scheda = scheda;
    this.ascolto = null;
    this.conflitto = null;
    this.conferma = null;
    this.premuti.clear();
    this.messaggio = 'SCEGLI UN POSTO E PREMI IL TASTO NUOVO';
    this.root.hidden = false;
    this.render();
    this.onToggle(true);
    this.root.querySelector<HTMLElement>('button')?.focus();
  }

  close(): void {
    if (this.root.hidden) return;
    this.root.hidden = true;
    this.ascolto = null;
    this.conflitto = null;
    this.conferma = null;
    this.premuti.clear();
    this.onToggle(false);
  }

  private set(cfg: Controls): void {
    this.cfg = cfg;
    this.onChange(cfg);
  }

  private dove(slot: Slot, action: Action): string {
    return `${ACTION_LABEL[action]} DI ${SLOT_LABEL[slot]}`;
  }

  private key(e: KeyboardEvent): void {
    if (this.root.hidden) return;
    const a = this.ascolto;
    if (this.conflitto && e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.conflitto = null;
      this.messaggio = 'ANNULLATO';
      this.render();
      return;
    }
    if (a) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        this.messaggio = 'ANNULLATO';
      } else if (e.code === 'Backspace' || e.code === 'Delete') {
        if (a.kind === 'tasto') {
          this.set({ ...cloneControls(this.cfg), keys: unbind(this.cfg.keys, a.slot, a.action, a.index) });
        } else {
          this.set({ ...cloneControls(this.cfg), pad: unbindPad(this.cfg.pad, a.player, a.action, a.index) });
        }
        this.messaggio = a.index > 0 ? 'TOLTO' : 'IL PRIMO NON SI TOGLIE';
      } else if (a.kind === 'tasto') {
        this.tasto(a.slot, a.action, a.index, e.code);
      } else {
        return; // si aspetta un pulsante del pad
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
    this.premuti.add(e.code);
    if (e.code !== 'Tab' && e.code !== 'Enter' && e.code !== 'Space') {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  private tasto(slot: Slot, action: Action, index: number, code: string): void {
    const r = assegna(this.cfg.keys, slot, action, index, code);
    if (r.kind === 'rifiutato') {
      this.messaggio = `${this.name(code)} NON SI PUO' USARE`;
    } else if (r.kind === 'ok') {
      this.set({ ...cloneControls(this.cfg), keys: r.cfg });
      this.messaggio = `${ACTION_LABEL[action]}: ${this.name(code)}`;
    } else {
      const scambio = r.scambio ? { ...cloneControls(this.cfg), keys: r.scambio } : null;
      this.conflitto = {
        testo: `${this.name(code)} E' GIA' ${this.dove(r.con.slot, r.con.action)}`,
        scambio,
      };
      this.messaggio = scambio ? 'SCAMBIA I DUE TASTI O ANNULLA' : 'LASCEREBBE UN\'AZIONE SENZA TASTI: ANNULLA';
    }
  }

  /** Un fotogramma: pad per la rimappatura e area di prova. Chiamata dal ciclo della pagina. */
  tick(raw: readonly (PadLike | null | undefined)[]): void {
    if (this.root.hidden) return;
    this.pads = assignPads(raw);
    const a = this.ascolto;
    if (a?.kind === 'pad') {
      const pad = this.pads[a.player];
      if (pad) {
        if (!a.prima) a.prima = pulsantiPremuti(pad);
        const b = nuovoPulsante(pad, a.prima);
        a.prima = pulsantiPremuti(pad);
        if (b !== null) {
          const r = assegnaPad(this.cfg.pad, a.player, a.action, a.index, b);
          if (r.kind === 'ok') {
            this.set({ ...cloneControls(this.cfg), pad: r.cfg });
            this.messaggio = `${PAD_LABEL[a.action]}: ${padButtonName(b)}`;
          } else if (r.kind === 'conflitto') {
            this.conflitto = {
              testo: `${padButtonName(b)} E' GIA' ${PAD_LABEL[r.action]}`,
              scambio: r.scambio ? { ...cloneControls(this.cfg), pad: r.scambio } : null,
            };
            this.messaggio = r.scambio ? 'SCAMBIA I DUE PULSANTI O ANNULLA' : 'LASCEREBBE UN\'AZIONE SENZA PULSANTI: ANNULLA';
          }
          this.ascolto = null;
          this.render();
          return;
        }
      }
    }
    const firmaPad = this.pads.map((p) => p.id).join('|');
    if (firmaPad !== this.padFirma) {
      this.padFirma = firmaPad;
      if (this.scheda === 'pad' || this.scheda === 'prova') this.render();
    }
    if (this.scheda === 'prova') this.aggiornaProva();
  }

  /** Azioni accese per ciascun giocatore nell'area di prova. */
  prova(): { solo: Set<string>; p1: Set<string>; p2: Set<string>; tasti: string[] } {
    const accese = (mappa: Map<string, Action>, pad: PadLike | undefined, i: 0 | 1, altro?: PadLike): Set<string> => {
      const out = new Set<string>();
      for (const c of this.premuti) {
        const az = mappa.get(c);
        if (az) out.add(az);
      }
      for (const [k, v] of Object.entries(padActions(pad, this.cfg.pad[i]))) if (v) out.add(k);
      if (altro) for (const [k, v] of Object.entries(padActions(altro, this.cfg.pad[1]))) if (v) out.add(k);
      return out;
    };
    return {
      solo: accese(keyMap(...soloSets(this.cfg)), this.pads[0], 0, this.pads[1]),
      p1: accese(keyMap(this.cfg.keys.p1), this.pads[0], 0),
      p2: accese(keyMap(this.cfg.keys.p2), this.pads[1], 1),
      tasti: [...this.premuti],
    };
  }

  private aggiornaProva(): void {
    const p = this.prova();
    const firma = JSON.stringify([[...p.solo], [...p.p1], [...p.p2], p.tasti]);
    if (firma === this.provaFirma) return;
    this.provaFirma = firma;
    for (const el of this.root.querySelectorAll<HTMLElement>('[data-prova]')) {
      const [chi, az] = (el.dataset.prova ?? '').split('.') as ['solo' | 'p1' | 'p2', string];
      el.classList.toggle('on', p[chi]?.has(az) ?? false);
    }
    const t = this.root.querySelector('.premuti');
    if (t) pixelLabel(t, p.tasti.length ? `PREMUTI: ${p.tasti.map((c) => this.name(c)).join(' ')}` : 'PREMI PIU\' TASTI INSIEME');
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

  private label(text: string, cls = 'act'): HTMLSpanElement {
    const s = this.root.ownerDocument.createElement('span');
    s.className = cls;
    pixelLabel(s, text);
    return s;
  }

  /** Chiede conferma: il primo clic avvisa, il secondo esegue. */
  private confermato(c: Conferma, testo: string): boolean {
    if (this.conferma && JSON.stringify(this.conferma) === JSON.stringify(c)) {
      this.conferma = null;
      return true;
    }
    this.conferma = c;
    this.messaggio = `${testo}: PREMI DI NUOVO PER CONFERMARE`;
    this.render();
    return false;
  }

  private grigliaTasti(slot: Slot): HTMLElement {
    const doc = this.root.ownerDocument;
    const griglia = doc.createElement('div');
    griglia.className = 'grid';
    for (const a of ACTIONS) {
      griglia.append(this.label(ACTION_LABEL[a]));
      for (let i = 0; i < MAX_KEYS; i++) {
        const code = this.cfg.keys[slot][a][i];
        const attesa = this.ascolto?.kind === 'tasto' && this.ascolto.action === a && this.ascolto.index === i && this.ascolto.slot === slot;
        const testo = attesa ? '...' : code ? this.name(code) : '-';
        const b = this.button(testo, `${ACTION_LABEL[a]}, tasto ${i + 1}: ${code ? this.name(code) : 'nessuno'}`,
          attesa ? 'key wait' : 'key', () => {
            this.ascolto = { kind: 'tasto', slot, action: a, index: i };
            this.conflitto = null;
            this.messaggio = `PREMI IL TASTO PER ${ACTION_LABEL[a]} (ESC ANNULLA)`;
            this.render();
          });
        b.dataset.action = a;
        b.dataset.index = String(i);
        griglia.append(b);
      }
    }
    return griglia;
  }

  private grigliaPad(): HTMLElement {
    const doc = this.root.ownerDocument;
    const griglia = doc.createElement('div');
    griglia.className = 'grid';
    const pl = this.padPlayer;
    for (const a of PAD_ACTIONS) {
      griglia.append(this.label(PAD_LABEL[a]));
      for (let i = 0; i < MAX_PAD_BUTTONS; i++) {
        const btn = this.cfg.pad[pl][a][i];
        const attesa = this.ascolto?.kind === 'pad' && this.ascolto.action === a && this.ascolto.index === i && this.ascolto.player === pl;
        const testo = attesa ? '...' : btn !== undefined ? padButtonName(btn) : '-';
        const b = this.button(testo, `${PAD_LABEL[a]}, pulsante ${i + 1}: ${btn !== undefined ? padButtonName(btn) : 'nessuno'}`,
          attesa ? 'key wait' : 'key', () => {
            this.ascolto = { kind: 'pad', player: pl, action: a, index: i, prima: null };
            this.conflitto = null;
            this.messaggio = `PREMI UN PULSANTE DEL PAD ${pl + 1} (ESC ANNULLA)`;
            this.render();
          });
        b.dataset.padAction = a;
        b.dataset.index = String(i);
        griglia.append(b);
      }
    }
    return griglia;
  }

  private corpo(): HTMLElement[] {
    const doc = this.root.ownerDocument;
    const s = this.scheda;
    if (isSlot(s)) {
      const out: HTMLElement[] = [];
      if (s === 'classico' || s === 'mancino') {
        const attivo = this.cfg.solo[s];
        const altro = s === 'classico' ? 'mancino' : 'classico';
        out.push(this.button(attivo ? 'DA SOLO: ATTIVO' : 'DA SOLO: SPENTO', attivo ? 'Attivo da soli' : 'Spento da soli',
          attivo ? 'cmd on toggle' : 'cmd toggle', () => {
            if (attivo && !this.cfg.solo[altro]) {
              this.messaggio = 'ALMENO UNO SCHEMA DEVE RESTARE ATTIVO';
            } else {
              const c = cloneControls(this.cfg);
              c.solo[s] = !attivo;
              this.set(c);
              this.messaggio = attivo ? `${SLOT_LABEL[s]} SPENTO` : `${SLOT_LABEL[s]} ATTIVO`;
            }
            this.render();
          }));
      }
      out.push(this.grigliaTasti(s));
      return out;
    }
    if (s === 'pad') {
      const scelta = doc.createElement('div');
      scelta.className = 'tabs';
      for (const pl of [0, 1] as const) {
        const b = this.button(`PAD ${pl + 1}`, `Pad ${pl + 1}`, pl === this.padPlayer ? 'tab on' : 'tab', () => {
          this.padPlayer = pl;
          this.ascolto = null;
          this.render();
        });
        scelta.append(b);
      }
      const pad = this.pads[this.padPlayer];
      return [
        scelta,
        this.label(pad ? `${this.padPlayer + 1}: ${padLabel(pad.id)}` : `${this.padPlayer + 1}: NON COLLEGATO, PREMI UN PULSANTE`, 'stato'),
        this.grigliaPad(),
      ];
    }
    if (s === 'touch') {
      const t = this.cfg.touch;
      const riga = doc.createElement('div');
      riga.className = 'bar';
      riga.append(
        this.button(t.mirror ? 'SPECCHIO: SI' : 'SPECCHIO: NO', t.mirror ? 'Specchio attivo' : 'Specchio spento',
          t.mirror ? 'cmd on' : 'cmd', () => {
            const c = cloneControls(this.cfg);
            c.touch.mirror = !t.mirror;
            this.set(c);
            this.render();
          }),
      );
      const dim = doc.createElement('label');
      dim.className = 'slider';
      const scritta = this.label(`DIMENSIONE ${Math.round(t.size * 100)}%`, 'act');
      const range = doc.createElement('input');
      range.type = 'range';
      range.min = String(Math.round(TOUCH_SIZE_MIN * 100));
      range.max = String(Math.round(TOUCH_SIZE_MAX * 100));
      range.step = '5';
      range.value = String(Math.round(t.size * 100));
      range.setAttribute('aria-label', 'Dimensione dei pulsanti');
      range.addEventListener('input', () => {
        const c = cloneControls(this.cfg);
        c.touch.size = Number(range.value) / 100;
        this.set(c);
        pixelLabel(scritta, `DIMENSIONE ${range.value}%`);
      });
      dim.append(scritta, range);
      const azioni = doc.createElement('div');
      azioni.className = 'bar';
      azioni.append(
        this.button('SPOSTA I PULSANTI', 'Sposta i pulsanti trascinandoli', 'cmd', () => {
          this.close();
          this.onSposta();
        }),
        this.button('RIPRISTINA', 'Ripristina la disposizione', 'cmd', () => {
          const c = cloneControls(this.cfg);
          c.touch = defaultTouch();
          this.set(c);
          this.messaggio = 'DISPOSIZIONE PREDEFINITA';
          this.render();
        }),
      );
      return [riga, dim, azioni];
    }
    // prova: le azioni si accendono mentre arrivano; più tasti insieme mostrano il ghosting
    const griglia = doc.createElement('div');
    griglia.className = 'prova';
    const chi = [['solo', 'DA SOLO'], ['p1', '1UP'], ['p2', '2UP']] as const;
    for (const [id, nome] of chi) {
      griglia.append(this.label(nome));
      for (const a of ACTIONS) {
        const c = this.label(a === 'left' ? '←' : a === 'right' ? '→' : ACTION_LABEL[a], 'chip');
        c.dataset.prova = `${id}.${a}`;
        griglia.append(c);
      }
    }
    const pads = this.label(this.pads.length ? this.pads.map((p, i) => `PAD ${i + 1}: ${padLabel(p.id)}`).join('  ') : 'NESSUN PAD', 'stato');
    const premuti = this.label('PREMI PIU\' TASTI INSIEME', 'premuti');
    this.provaFirma = '';
    return [griglia, premuti, pads];
  }

  render(): void {
    const doc = this.root.ownerDocument;
    this.root.replaceChildren();
    const pannello = doc.createElement('div');
    pannello.className = 'panel';
    const titolo = doc.createElement('h2');
    pixelLabel(titolo, 'COMANDI', 'Comandi');
    pannello.append(titolo);

    const schede = doc.createElement('div');
    schede.className = 'tabs';
    schede.setAttribute('role', 'tablist');
    for (const sc of SCHEDE) {
      const b = this.button(SCHEDA_LABEL[sc], SCHEDA_LABEL[sc], sc === this.scheda ? 'tab on' : 'tab', () => {
        this.scheda = sc;
        this.ascolto = null;
        this.conflitto = null;
        this.conferma = null;
        this.render();
      });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(sc === this.scheda));
      b.dataset.scheda = sc;
      schede.append(b);
    }
    pannello.append(schede, ...this.corpo());

    const msg = doc.createElement('p');
    msg.className = 'msg';
    msg.setAttribute('aria-live', 'polite');
    pixelLabel(msg, this.conflitto ? this.conflitto.testo : this.messaggio);
    pannello.append(msg);

    if (this.conflitto) {
      const c = this.conflitto;
      const riga = doc.createElement('div');
      riga.className = 'bar conflict';
      if (c.scambio) {
        const scambio = c.scambio;
        riga.append(this.button('SCAMBIA', 'Scambia', 'cmd', () => {
          this.set(scambio);
          this.conflitto = null;
          this.messaggio = 'SCAMBIATI';
          this.render();
        }));
      }
      riga.append(this.button('ANNULLA', 'Annulla', 'cmd', () => {
        this.conflitto = null;
        this.messaggio = 'ANNULLATO';
        this.render();
      }));
      pannello.append(riga);
    }

    // preset in un tocco (con conferma): sovrascrivono i tasti correnti
    const preset = doc.createElement('div');
    preset.className = 'bar presets';
    const ora = currentPreset(this.cfg);
    for (const p of PRESETS) {
      preset.append(this.button(PRESET_LABEL[p], `Preset ${PRESET_LABEL[p]}`, p === ora ? 'cmd on' : 'cmd', () => {
        if (!this.confermato({ kind: 'preset', preset: p }, PRESET_LABEL[p])) return;
        this.set(applyPreset(this.cfg, p));
        this.messaggio = `PRESET ${PRESET_LABEL[p]}`;
        this.render();
      }));
    }
    pannello.append(preset);

    const barra = doc.createElement('div');
    barra.className = 'bar';
    barra.append(
      this.button('PREDEFINITI QUI', 'Ripristina i predefiniti di questa scheda', 'cmd', () => {
        if (!this.confermato({ kind: 'scheda' }, `PREDEFINITI ${SCHEDA_LABEL[this.scheda]}`)) return;
        this.set(this.ripristinaScheda());
        this.messaggio = `${SCHEDA_LABEL[this.scheda]} PREDEFINITO`;
        this.render();
      }),
      this.button('TUTTO PREDEFINITO', 'Ripristina tutti i comandi', 'cmd', () => {
        if (!this.confermato({ kind: 'tutto' }, 'TUTTO PREDEFINITO')) return;
        this.set(defaultControls());
        this.messaggio = 'TUTTO PREDEFINITO';
        this.render();
      }),
      this.button('CHIUDI', 'Chiudi', 'cmd', () => this.close()),
    );
    pannello.append(barra);
    this.root.append(pannello);
  }

  /** Predefiniti per giocatore: la scheda dice di chi. */
  private ripristinaScheda(): Controls {
    const s = this.scheda;
    if (s === 'classico' || s === 'mancino') return resetPlayer(this.cfg, 'solo');
    if (s === 'p1' || s === 'p2') return resetPlayer(this.cfg, s);
    if (s === 'pad') return { ...cloneControls(this.cfg), pad: resetPad(this.cfg.pad, this.padPlayer) };
    if (s === 'touch') return { ...cloneControls(this.cfg), touch: defaultTouch() };
    return cloneControls(this.cfg);
  }
}
