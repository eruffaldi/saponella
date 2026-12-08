import {
  createGame, devAddLife, devClearEnemies, devCycleFamily, devCycleLetter, devEnable, devGivePower,
  devGoToLevel, devRestart, devSetVariant, devStepLevel, devToggleGod, devTogglePanel,
  devGoToGym, devToggleNight, devToggleSelect, step,
} from './game/sim';
import type { GameState } from './game/types';
import { Renderer, SCALE, VIEW_H, VIEW_W } from './render/renderer';
import { MatrixRenderer } from './render/matrix';

/** Backend grafici disponibili. */
export const BACKENDS = ['pixel', 'matrix'] as const;
export type Backend = (typeof BACKENDS)[number];
import { Sfx } from './audio/sfx';
import { InputController } from './input';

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
  fit();

  const ctx = canvas.getContext('2d');
  /** Due backend grafici sullo stesso stato: si cambiano in partita senza toccare la simulazione. */
  const renderers: Readonly<Record<Backend, { draw: (s: GameState, paused: boolean) => void }>> = {
    pixel: new Renderer(ctx),
    matrix: new MatrixRenderer(ctx),
  };
  let backend: Backend = /(^|[#&?])matrix\b/.test(location.hash + location.search) ? 'matrix' : 'pixel';
  const setBackend = (b: Backend): void => {
    backend = b;
    document.body.classList.toggle('matrix', b === 'matrix');
    const btn = document.getElementById('btn-gfx');
    if (btn) btn.textContent = b === 'matrix' ? '▦' : '01';
  };
  setBackend(backend);
  const sfx = new Sfx();
  const input = new InputController(window);
  const state = createGame((Date.now() % 2147483647) | 0);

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
      el.textContent = sfx.muted ? '🔇' : '🔊';
    }),
  );
  canvas.addEventListener('pointerdown', () => {
    sfx.unlock();
    paused = false;
  });
  /** Un fotogramma alla volta: utile per osservare una collisione al rallentatore. */
  let stepOnce = false;
  const DEV_KEYS: Readonly<Record<string, (s: GameState) => void>> = {
    BracketLeft: (s) => devStepLevel(s, -1),
    BracketRight: (s) => devStepLevel(s, 1),
    KeyV: (s) => devSetVariant(s, s.variant === 'classic' ? 'random' : 'classic'),
    KeyL: (s) => devCycleLetter(s, -1),
    Semicolon: (s) => devCycleLetter(s, 1),
    KeyF: devCycleFamily,
    KeyG: devToggleGod,
    KeyK: devClearEnemies,
    KeyR: devRestart,
    KeyB: (s) => devGivePower(s),
    KeyH: devAddLife,
    KeyN: devToggleNight,
  };
  window.addEventListener('keydown', (e) => {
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
    if (!state.dev.enabled) return;
    if (e.code === 'Period') {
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
    DEV_KEYS[e.code]?.(state);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.mode !== 'title') paused = true;
  });

  let acc = 0;
  let last = performance.now();
  let devShown = false;
  const frame = (now: number): void => {
    let dt = now - last;
    last = now;
    if (dt > 250) dt = 250;
    if (stepOnce) {
      stepOnce = false;
      step(state, input.read());
      for (const ev of state.events) sfx.play(ev);
      acc = 0;
    } else if (!paused) {
      acc += dt;
      while (acc >= STEP_MS) {
        step(state, input.read());
        for (const ev of state.events) sfx.play(ev);
        acc -= STEP_MS;
      }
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
