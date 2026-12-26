import {
  createGame, devAddLife, devClearEnemies, devCycleFamily, devCycleLetter, devEnable, devGivePower,
  devGoToLevel, devRestart, devSetVariant, devStepLevel, devToggleGod, devTogglePanel,
  devGoToGym, devToggleNight, devToggleSelect, step,
} from './game/sim';
import type { GameState } from './game/types';
import { temaNatale } from './render/natale';
import { Renderer, SCALE, VIEW_H, VIEW_W } from './render/renderer';
import { MatrixRenderer } from './render/matrix';

/** Backend grafici disponibili. */
export const BACKENDS = ['pixel', 'matrix'] as const;
export type Backend = (typeof BACKENDS)[number];
import { Sfx } from './audio/sfx';
import { InputController } from './input';
import { DEV_KEYS, RESERVED, confermaUscita, helpLine, type DevAction } from './keys';
import { CONTROLS_STORE, CONTROLS_VERSION, loadControls, saveControls, soloSets, type Controls } from './controls';
import type { PadLike } from './gamepad';
import { TouchLayoutUI } from './touchui';
import { KeysDialog, pixelLabel } from './keysui';

/** Salvataggio versionato dei comandi (SR-INPUT-CFG): una versione diversa riparte dai predefiniti. */
const KEYS_STORE = `${CONTROLS_STORE}.v${CONTROLS_VERSION}`;

function leggi(k: string): string | null {
  try {
    return window.localStorage.getItem(k);
  } catch {
    return null; // file:// o archiviazione negata: si gioca coi tasti predefiniti
  }
}

function scrivi(k: string, v: string): void {
  try {
    window.localStorage.setItem(k, v);
  } catch {
    // niente da salvare: la configurazione vale per questa sessione
  }
}

/** Etichette dei pulsanti della pagina, nel font a pixel (SR-FONT). */
const LABELS: Readonly<Record<string, string>> = {
  'btn-pause': 'II', 'btn-mute': '🔈)', 'btn-gfx': '01', 'btn-keys': 'COMANDI', 'btn-dev': 'DEV',
  'btn-shield': 'SCUDO', 'btn-jump': 'SALTO', 'btn-fire': 'BOLLA',
  'dev-select': 'SCEGLI', 'dev-prev': '◀ LIV', 'dev-next': 'LIV ▶', 'dev-variant': 'MODO', 'dev-letter': 'LETT ▶',
  'dev-god': 'GOD', 'dev-clear': 'SVUOTA', 'dev-power': 'POWER', 'dev-life': '+VITA', 'dev-restart': '↻',
  'dev-gym': 'GYM', 'dev-night': 'NOTTE', 'dev-panel': 'INFO',
};

declare global {
  interface Window {
    __SAPONELLA__?: {
      state: GameState;
      dev: (on?: boolean) => void;
      /** Backend grafico attivo; con un argomento lo cambia. */
      gfx: (b?: Backend) => Backend;
    };
  }
}

const STEP_MS = 1000 / 60;

function main(): void {
  const canvas = document.getElementById('screen');
  const stage = document.getElementById('stage');
  if (!(canvas instanceof HTMLCanvasElement) || !stage) throw new Error('shell HTML incompleta');
  canvas.width = VIEW_W * SCALE;
  canvas.height = VIEW_H * SCALE;

  const fit = (): void => {
    const k = Math.min(stage.clientWidth / VIEW_W, stage.clientHeight / VIEW_H);
    if (k > 0) {
      canvas.style.width = `${Math.floor(VIEW_W * k)}px`;
      canvas.style.height = `${Math.floor(VIEW_H * k)}px`;
    }
  };
  window.addEventListener('resize', fit);
  // anche quando cambia lo spazio attorno (aiuto che va a capo, barra DEV): il canvas non deve
  // mai debordare sopra le icone di servizio
  if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe(stage);
  fit();

  const ctx = canvas.getContext('2d');
  // tema di Natale dall'8 dicembre al 6 gennaio, o forzato con natale=1 / natale=0 (SR-NATALE)
  const pixelRenderer = new Renderer(ctx);
  pixelRenderer.natale = temaNatale(new Date(), location.search + location.hash);
  document.body.classList.toggle('natale', pixelRenderer.natale);
  /** Due backend grafici sullo stesso stato: si cambiano in partita senza toccare la simulazione. */
  const renderers: Readonly<Record<Backend, { draw: (s: GameState, paused: boolean) => void; riepilogo: string[] }>> = {
    pixel: pixelRenderer,
    matrix: new MatrixRenderer(ctx),
  };
  let backend: Backend = /(^|[#&?])matrix\b/.test(location.hash + location.search) ? 'matrix' : 'pixel';
  const setBackend = (b: Backend): void => {
    backend = b;
    document.body.classList.toggle('matrix', b === 'matrix');
    const btn = document.getElementById('btn-gfx');
    if (btn) pixelLabel(btn, b === 'matrix' ? '▦' : '01', 'Cambia grafica');
  };
  for (const [id, testo] of Object.entries(LABELS)) {
    const el = document.getElementById(id);
    if (el) pixelLabel(el, testo, el.getAttribute('aria-label') ?? el.textContent ?? testo);
  }
  setBackend(backend);
  document.querySelectorAll('#dpad span').forEach((el, i) => pixelLabel(el, i === 0 ? '◀' : '▶', i === 0 ? 'Sinistra' : 'Destra'));
  const sfx = new Sfx();
  let comandi: Controls = loadControls(leggi(KEYS_STORE));
  /** Pad connessi, letti una volta per fotogramma (la Gamepad API non va a eventi). */
  const leggiPad = (): readonly (PadLike | null)[] => {
    try {
      return typeof navigator.getGamepads === 'function' ? (navigator.getGamepads() as unknown as (PadLike | null)[]) : [];
    } catch {
      return [];
    }
  };
  const input = new InputController(window, comandi);
  const state = createGame((Date.now() % 2147483647) | 0);
  // a Natale lo schema 2 è ghiacciato (SR-GHIACCIO): la simulazione lo sa da qui, non dall'orologio
  state.natale = pixelRenderer.natale;
  // due giocatori solo dove c'è una tastiera: sul telefono i comandi touch sono per uno
  state.allow2P = typeof window.matchMedia === 'function' && window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /** Riga d'aiuto costruita dai tasti veri: cambia con la rimappatura e con la partita in due. */
  let aiuto = '';
  const help = document.getElementById('help');
  const aggiornaAiuto = (): void => {
    if (!help) return;
    const nome = (c: string): string => dialog.name(c);
    const righe: [string, string, string[]][] = input.duo
      ? [['1UP', 'who', helpLine(comandi.keys.p1, nome)], ['2UP', 'who2', helpLine(comandi.keys.p2, nome)]]
      : [['', '', helpLine(soloSets(comandi), nome)]];
    const pagina = ['P PAUSA', 'M AUDIO', 'T GRAFICA', 'O COMANDI', 'F1 SVILUPPATORE'];
    // riepilogo anche nella pausa, disegnato sullo schermo (SR-INPUT-UI)
    // due righe per giocatore, perché stiano nei 256 pixel dello schermo
    const riepilogo = [...righe.flatMap(([chi, , parti]) => [
      [chi, parti[0], parti[1]].filter(Boolean).join('  '),
      [parti[2], parti[3]].filter(Boolean).join('  '),
    ]),
    // i tasti della pagina, che prima stavano nella riga sotto lo schermo (SR-TITOLO)
    'M AUDIO  T GRAFICA  O COMANDI  F1 DEV'];
    // sul telefono non c'è tastiera: la pausa non elenca tasti che non si possono premere
    for (const r of Object.values(renderers)) r.riepilogo = state.allow2P ? riepilogo : [];
    const firma = JSON.stringify([righe, dialog.layout.size]);
    if (firma === aiuto) return;
    aiuto = firma;
    help.replaceChildren();
    const pezzo = (testo: string, cls = ''): void => {
      const el = document.createElement('span');
      if (cls) el.className = cls;
      pixelLabel(el, testo);
      help.append(el);
    };
    for (const [chi, cls, parti] of righe) {
      if (chi) pezzo(`${chi}:`, cls);
      for (const t of parti) pezzo(t);
    }
    for (const t of pagina) pezzo(t);
    help.setAttribute('aria-label', [...righe.flatMap(([chi, , parti]) => [chi, ...parti]), ...pagina].filter(Boolean).join(', '));
  };
  let pausaDaTasti = false;
  const keysRoot = document.getElementById('keys');
  const salva = (cfg: Controls): void => {
    comandi = cfg;
    input.configure(cfg);
    touchUi.apply(cfg.touch);
    scrivi(KEYS_STORE, saveControls(cfg));
    aggiornaAiuto();
  };
  const touchUi = new TouchLayoutUI(document, (t) => salva({ ...comandi, touch: t }), (on) => {
    input.touchOff = on;
    if (on && !paused && state.mode !== 'title') paused = true;
  });
  const dialog = new KeysDialog(keysRoot ?? document.createElement('div'), comandi, salva, (aperta) => {
    input.muted = aperta;
    if (aperta && !paused) {
      paused = true;
      pausaDaTasti = true;
    } else if (!aperta && pausaDaTasti) {
      paused = false;
      pausaDaTasti = false;
    }
  }, () => touchUi.edit(true));
  touchUi.apply(comandi.touch);
  // etichette reali dei tasti (tastiere AZERTY, QWERTZ...), dove il browser le sa dare
  const kb = (navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard;
  kb?.getLayoutMap?.().then((m) => {
    dialog.layout = new Map(m);
    aggiornaAiuto();
  }).catch(() => undefined);

  /**
   * La modalità sviluppatore non si attiva mai per caso: serve l'hash #dev nell'indirizzo
   * (funziona anche da file://), il tasto F1, o window.__SAPONELLA__.dev() da console.
   */
  const devFromUrl = /(^|[#&?])dev\b/.test(location.hash + location.search);
  devEnable(state, devFromUrl);
  window.__SAPONELLA__ = {
    state,
    dev: (on = true) => devEnable(state, on),
    gfx: (b?: Backend) => {
      if (b) setBackend(b);
      return backend;
    },
  };

  let paused = false;
  aggiornaAiuto();
  input.onAnyPress = () => {
    sfx.unlock();
    if (paused) paused = false;
  };
  const bind = (id: string, f: (el: HTMLElement) => void): void => {
    const el = document.getElementById(id);
    if (el) f(el);
  };
  bind('dpad', (el) => input.bindDpad(el));
  bind('btn-jump', (el) => input.bindButton(el, 'jump'));
  bind('btn-fire', (el) => input.bindButton(el, 'fire'));
  bind('btn-shield', (el) => input.bindButton(el, 'shield'));
  bind('btn-pause', (el) =>
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      paused = !paused;
    }),
  );
  const devButtons: Readonly<Record<string, (s: GameState) => void>> = {
    'dev-prev': (s) => devStepLevel(s, -1),
    'dev-next': (s) => devStepLevel(s, 1),
    'dev-variant': (s) => devSetVariant(s, s.variant === 'classic' ? 'random' : 'classic'),
    'dev-select': devToggleSelect,
    'dev-letter': (s) => devCycleLetter(s, 1),
    'dev-god': devToggleGod,
    'dev-clear': devClearEnemies,
    'dev-power': (s) => devGivePower(s),
    'dev-life': devAddLife,
    'dev-restart': devRestart,
    'dev-gym': devGoToGym,
    'dev-night': devToggleNight,
    'dev-panel': devTogglePanel,
  };
  for (const [id, fn] of Object.entries(devButtons)) {
    bind(id, (el) =>
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn(state);
      }),
    );
  }

  /** Pulsante DEV accanto a pausa e audio: unico modo touch di accendere i comandi di sviluppo. */
  bind('btn-dev', (el) =>
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const on = !state.dev.enabled;
      devEnable(state, on);
      if (on) devTogglePanel(state);
      sfx.unlock();
      sfx.play('menu');
    }),
  );

  bind('btn-gfx', (el) =>
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setBackend(backend === 'pixel' ? 'matrix' : 'pixel');
    }),
  );

  bind('btn-mute', (el) =>
    el.addEventListener('pointerdown', () => {
      sfx.muted = !sfx.muted;
      pixelLabel(el, sfx.muted ? '🔈×' : '🔈)', sfx.muted ? 'Audio spento' : 'Audio');
    }),
  );
  canvas.addEventListener('pointerdown', () => {
    sfx.unlock();
    paused = false;
  });
  /** Un fotogramma alla volta: utile per osservare una collisione al rallentatore. */
  let stepOnce = false;
  const DEV_AZIONI: Readonly<Record<Exclude<DevAction, 'passo'>, (s: GameState) => void>> = {
    'liv-': (s) => devStepLevel(s, -1),
    'liv+': (s) => devStepLevel(s, 1),
    modo: (s) => devSetVariant(s, s.variant === 'classic' ? 'random' : 'classic'),
    'lettera-': (s) => devCycleLetter(s, -1),
    'lettera+': (s) => devCycleLetter(s, 1),
    famiglia: devCycleFamily,
    god: devToggleGod,
    svuota: devClearEnemies,
    ricarica: devRestart,
    power: (s) => devGivePower(s),
    vita: devAddLife,
    notte: devToggleNight,
  };
  bind('btn-keys', (el) =>
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      dialog.open(state.player2 && state.mode !== 'title' ? 'p1' : undefined);
    }),
  );
  // Ctrl+W chiuderebbe la scheda a metà partita: il browser chiede conferma (RISK-83)
  window.addEventListener('beforeunload', (e) => {
    if (!confermaUscita(state.mode)) return;
    e.preventDefault();
    e.returnValue = '';
  });

  window.addEventListener('keydown', (e) => {
    if (dialog.isOpen) return;
    if (e.code === 'KeyO') {
      e.preventDefault();
      dialog.open(state.player2 && state.mode !== 'title' ? 'p1' : undefined);
      return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') paused = !paused;
    if (e.code === 'KeyM') sfx.muted = !sfx.muted;
    if (e.code === 'KeyT') setBackend(backend === 'pixel' ? 'matrix' : 'pixel');
    if (e.code === 'F2' || e.code === 'Tab') {
      e.preventDefault();
      if (!state.dev.enabled) devEnable(state, true);
      devToggleSelect(state);
      return;
    }
    if (e.code === 'F1') {
      e.preventDefault();
      if (!state.dev.enabled) devEnable(state, true);
      devTogglePanel(state);
      return;
    }
    // un tasto assegnato al gioco non fa anche il comando di sviluppo
    if (!state.dev.enabled || input.bound(e.code) || RESERVED.includes(e.code)) return;
    const azione = (DEV_KEYS as Readonly<Record<string, DevAction>>)[e.code];
    if (azione === 'passo') {
      paused = true;
      stepOnce = true;
      return;
    }
    // Digit1..Digit9 saltano direttamente al livello corrispondente
    if (e.code === 'Digit0') {
      devGoToGym(state);
      return;
    }
    const digit = /^Digit([1-9])$/.exec(e.code);
    if (digit?.[1]) {
      devGoToLevel(state, Number(digit[1]) - 1);
      return;
    }
    if (azione) DEV_AZIONI[azione](state);
  });
  // finestra lasciata: nessun tasto resta premuto (lo azzera l'InputController) e la partita si ferma
  input.onFocusLost = () => {
    if (state.mode !== 'title') paused = true;
  };

  let acc = 0;
  let last = performance.now();
  let devShown = false;
  const frame = (now: number): void => {
    const pads = leggiPad();
    // Start sul pad: pausa e ripresa (a finestra comandi chiusa)
    if (input.pollPads(pads) && !dialog.isOpen && !touchUi.isEditing) paused = !paused;
    dialog.tick(pads);
    let dt = now - last;
    last = now;
    if (dt > 250) dt = 250;
    if (stepOnce) {
      stepOnce = false;
      step(state, ...input.sample());
      for (const ev of state.events) sfx.play(ev);
      acc = 0;
    } else if (!paused) {
      acc += dt;
      while (acc >= STEP_MS) {
        step(state, ...input.sample());
        for (const ev of state.events) sfx.play(ev);
        acc -= STEP_MS;
      }
    }
    // in due la tastiera si divide; sul titolo si torna allo schema da soli per i menu
    const duo = state.player2 !== null && state.mode !== 'title';
    if (duo !== input.duo) {
      input.duo = duo;
      aggiornaAiuto();
    }
    if (state.dev.enabled !== devShown) {
      devShown = state.dev.enabled;
      document.body.classList.toggle('dev', devShown);
      fit();
    }
    renderers[backend].draw(state, paused);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.body.classList.add('ready');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', main);
else main();
