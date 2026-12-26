/**
 * Suite unitaria con tracciabilità verso SPEC.md: ogni titolo inizia con l'ID del requisito.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { LEVELS, LevelError, blockAt, gridMostri, parseLevel, parseRooms, solidAt, type LevelDef } from '../game/levels';
import { SCHEMI } from '../game/schemi';
import { CAVA, CAVA_ALTRI } from '../game/cava';
import { CASTELLO } from '../game/castello';
import { THEMES } from '../render/renderer';
import { fiocchi, LUCINE, lucinaAccesa, periodoNatalizio, tasselliInnevati, temaNatale } from '../render/natale';
import { PALESTRA, PALESTRE, SCALA_DOPPIA } from '../game/palestra';
import type { ParsedLevel } from '../game/types';
import { CAMPAGNA, CAMPAGNA_ENTRIES, DANGER, NIGHT_DIFFICULTY, ACQUA_DIFFICULTY, DA_ASSEGNARE, PARTI_CAMPAGNA, parteDi, rangoAtto, difficulty, difficultyOf } from '../game/campaign';
import { BONUS_MIN_DIST, bonusPoint, graph, pockets, reachability } from '../game/reach';
import { JUMP_ROWS, JUMP_ROWS_ACQUA, jumpReach, unreachable } from '../game/reach';
import { ALPHABET, FAMILIES, LETTERS, UNLOCK, enemyCount, generate } from '../game/generator';
import {
  devAddLife, devClearEnemies, devGoToGym, devToggleNight, devCycleFamily, devCycleLetter, devEnable, devForce, devGivePower,
  devGoToLevel, devRestart, devSetVariant, devStepLevel, devToggleGod, devTogglePanel,
  devToggleSelect, selectCount, selectLabel, activateShield, isOut, players, spawnOf,
  NO_INPUT, POWER_SPEC, vociMenu, LATO_GUARDIANO, nuovoGuardiano, muroPerBolla, nuovaDemo, PANNOCCHIA_VALUE, caricaSchema, ghiaccio, soglieVita, raffica, decineCentinaia, devConfirmSelect, devMoveCursor, inAcqua, raccoltoAttivo, selectTitle, breakWater, rampStep, chainValue, createGame, loadLevel, spawnPowerUp, standableSpots, startGame, step,
} from '../game/sim';
import {
  CENTER_X, COLS, ENT, FIELD_H, MAX_FALL, TOP_Y, GRAVITY, SERIE_PREMIO, SERIE_MAX, VITA_PRIMA, VITA_PASSO, MOSTRI_SOGLIA, MOSTRI_BASTONE,
  LAMPO_PREMIO_1, LAMPO_PREMIO_2, TORTE, TORTA_VALUE, SPINTA_V, GHIACCIO_ACC, GHIACCIO_ATTRITO, WALK,
  FRIABILE_COLPI, PELOSETTO_COLPI, BOLLA_LEGGERA_V, VENTO_PRIMA, VENTO_RAFFICA, VENTO_CICLO, HOP_V, ENEMY_KINDS, ITEM_KINDS, JUMP_V, MAX_ENEMIES, KNOCK_TICKS, RAMP_MAX, RAMP_STEP, WATER_DROPS, WATER_EVERY, SEED_V, SHIELD_MAX, SHIELD_START, SHIELD_TICKS, STUN_TICKS,
  TICKS_PER_SEC, START_LIVES, MAX_LIVES, MAX_POWERUPS, POWER_KINDS, ROWS, SFX_NAMES, SUB, T, TILE, WALL_L, WALL_R,
  type Bubble, type Enemy, type EnemyKind, type GameState, type Input, type PowerKind, type Player, DEMO_DURATA, DEMO_FINE, MENU_ATTESA, SPIRITO_VX, SPIRITO_VY,
  GUARDIANO_VITA, GUARDIANO_TREMA, GUARDIANO_V, GUARDIANO_SPARO, GUARDIANO_NASCITA, GUARDIANO_Y_MIN, GUARDIANO_Y_MAX, GUARDIANO_FUGA, GUARDIANO_MOSTRI_MAX, GUARDIANO_PREMIO,
  LUCE_V, LUCI_MAX, SAETTA_V, FULMINE_OGNI, FULMINI_MAX, FULMINE_QUOTA_MIN, FULMINE_QUOTA_RIGHE, FULMINE_VAGA, type Saetta, type Guardiano,
} from '../game/types';
import { G_LATO, pixelGuardiano, portone } from '../render/guardiano';
import { pilota, schemiDemo } from '../game/demo';
import { BODY, POWER_LOOK, SPRITES, SPRITE_NAMES, PALETTE, expand } from '../render/sprites';
import {
  ACTIONS, DEV_KEYS, RESERVED, SLOTS, assegna, confermaUscita, defaultKeys, helpLine, keyName, problems, specTable, unbind,
} from '../keys';
import {
  CONTROLS_VERSION, TOUCH_OFFSET_MAX, TOUCH_SIZE_MAX, applyPreset, clampTouch, currentPreset, defaultControls, defaultTouch,
  loadControls, resetPlayer, saveControls, soloSets, type Controls, type TouchLayout,
} from '../controls';
import {
  DEADZONE, assegnaPad, assignPads, defaultPad, defaultPadSet, nuovoPulsante, padActions, padButtonName, padLabel, padProblems,
  padSpecTable, resetPad, unbindPad, type PadLike,
} from '../gamepad';
import { KeysDialog } from '../keysui';
import { TouchLayoutUI, touchTransform } from '../touchui';
import { InputController } from '../input';
import { HUD_H, Renderer, VIEW_W, VIEW_H, type DrawnText, GROTTA, filiDelTema, TITLE_VEIL, TITLE_VEIL_MENU, TITLE_VEIL_ABOUT, ZAMPE_RIGA, BIANCO_OCCHI } from '../render/renderer';
import { BATTITO, GOLA_DOPO, GOLA_DURA, GOLA_OGNI, PALPEBRE, PASSO_TEMPO, RESPIRO, posaRana } from '../render/posa';
import { PIEGA_PX, grassBlades } from '../render/grass';
import { FORMA, SCHIZZO, cadutaTick, dripSpots, drips } from '../render/drips';
import { fasciaDi, spriteOf, temaDi } from '../render/renderer';
import {
  ADVANCE, GLYPHS, GLYPH_H, GLYPH_W, bestScale, drawPixelText, fitText, measure, missingGlyphs, normalize, pixelSvg, runs, textBox,
} from '../render/pixelfont';
import {
  ENEMY_ART, ITEM_GLYPH, MatrixRenderer, PLAYER_ART, POWER_GLYPH, STORM_ART, rainGlyph,
} from '../render/matrix';
import { BUBBLE_LIGHT, PLAYER_LIGHT, VISTO_LUCE, VISTO_RAGGIO, bubbleLife, nightLights, zoneViste } from '../render/night';
import { ABOUT_COME, ABOUT_TESTO, devPanelLines, devPanelRect, scrollProgress } from '../render/texts';
import { JINGLE_DI, SFX, Sfx } from '../audio/sfx';
import { JINGLES, SR, jingle, type JingleName } from '../audio/jingle';
import { BUBBLE_POINTS, CUBO_CHASE_EVERY, ENEMY_SPEC } from '../game/sim';
import { assembleHtml, buildHtml, decodeBase64, encodeBase64 } from '../../scripts/bundle';

// ------------------------------------------------------------ helper



/**
 * Banco di prova della fisica: il vecchio primo schema (fino alla 1.27), con pavimento a 23 righe e
 * varchi allineati. I test di fisica lo caricano direttamente: non dipendono dalla campagna.
 */
const BANCO: LevelDef = {
  name: 'Banco',
  theme: 4,
  inner: [
      '############....############', '............................', '............................',
      '........a.........a.........',
      '............................',
      '....####################....',
      '............................',
      '..a.....................a...',
      '............................',
      '######................######',
      '............................',
      '.............a..............',
      '............................',
      '....####################....',
      '............................', '............................', '............................',
      '######................######',
      '............................', '............................', '............................',
      '....####################....',
      '............................',
      '....P.......................',
      '............................',
      '############....############',
    ],
};

const inp = (p: Partial<Input> = {}): Input => ({ ...NO_INPUT, ...p });

function run(s: GameState, n: number, input: Input = NO_INPUT): void {
  for (let i = 0; i < n; i++) step(s, input);
}

/** Toglie nemici e bolle occupate da tutte le stanze dello schema. */
function svuotaTutto(s: GameState): void {
  s.enemies = [];
  s.guardiano = null; // anche il boss di passaggio (SR-GUARDIANO)
  s.bubbles = s.bubbles.filter((b) => !b.trapped);
  for (const r of s.rooms) {
    r.enemies = [];
    r.bubbles = r.bubbles.filter((b) => !b.trapped);
  }
}

/** Salta la fase d'ingresso: i nemici sono subito operativi. */
function sveglia(s: GameState): GameState {
  for (const e of s.enemies) e.asleep = 0;
  return s;
}

/** Partita in due al livello idx, in modalità 'play'. */
function coop(idx = 0, seed = 1): GameState {
  const s = createGame(seed);
  s.allow2P = true;
  startGame(s, 'classic', 2);
  if (idx > 0) loadLevel(s, idx);
  s.mode = 'play';
  for (const p of players(s)) p.invuln = 0;
  return s;
}

/** Partita in due che non finisce: modalità 'clear' a tempo infinito, fisica attiva. */
function sandboxCoop(s: GameState): void {
  s.mode = 'clear';
  s.modeTimer = 1e9;
}

/** Partita al livello idx in modalità 'play'. */
function playing(idx = 0, seed = 1): GameState {
  const s = createGame(seed);
  startGame(s);
  if (idx > 0) loadLevel(s, idx);
  s.mode = 'play';
  s.player.invuln = 0;
  return s;
}

/** Indice in campagna di uno schema per nome: i test di fisica non devono dipendere dall'ordine. */
function livello(nome: string): number {
  const i = CAMPAGNA.findIndex((d) => d.name === nome);
  expect(i, `schema '${nome}' assente dalla campagna`).toBeGreaterThanOrEqual(0);
  return i;
}

/** Partita sul banco di prova, in modalità 'play'. */
function banco(seed = 1): GameState {
  const s = playing(0, seed);
  caricaSchema(s, BANCO);
  s.mode = 'play';
  s.player.invuln = 0;
  return s;
}

/** Stanza vuota: niente nemici, fisica attiva, nessun cambio livello. */
function sandbox(idx?: number): GameState {
  const s = idx === undefined ? banco() : playing(idx);
  s.enemies = [];
  s.mode = 'clear';
  s.modeTimer = 1e9;
  return s;
}

function bubble(s: GameState, x: number, y: number, trapped: Bubble['trapped'] = null): Bubble {
  const b: Bubble = { id: s.nextId++, x, y, vx: 0, phase: 'float', age: 0, trapped, squash: 0 };
  s.bubbles.push(b);
  return b;
}

// ------------------------------------------------------------ livelli

describe('Livelli', () => {
  it('UR-02 / SR-LVL-00: sono disponibili almeno 3 livelli', () => {
    expect(LEVELS.length).toBeGreaterThanOrEqual(3);
  });

  it('SSR-LVL-01: ogni livello ha 26 righe da 32 colonne con soli caratteri validi', () => {
    for (const def of LEVELS) {
      const lv = parseLevel(def);
      expect(lv.grid).toHaveLength(ROWS);
      for (const row of lv.grid) {
        expect(row).toHaveLength(COLS);
        expect(row).toMatch(/^[#.:B|,]+$/);
        expect(row.slice(0, 2)).toBe('##');
        expect(row.slice(-2)).toBe('##');
      }
    }
  });

  it('SSR-LVL-02: i varchi di soffitto e pavimento coincidono (wrap verticale coerente)', () => {
    for (const def of LEVELS) {
      const lv = parseLevel(def);
      // ogni varco del pavimento dev'essere aperto anche nel soffitto: chi cade rientra da lì.
      // Il soffitto può averne di suoi in più (aperture da cui entra l'acqua).
      for (let c = 0; c < COLS; c++) {
        if (lv.grid[ROWS - 1]!.charAt(c) === '.') expect(lv.grid[0]!.charAt(c), `colonna ${c}`).toBe('.');
      }
      // il soffitto è aperto, salvo negli schemi chiusi sopra e sotto (Primo tuffo, SR-RIVA2)
      const chiuso = !lv.grid[ROWS - 1]!.slice(2, -2).includes('.');
      if (!chiuso) expect(lv.grid[0]).toContain('....');
    }
  });

  it('SSR-LVL-03: un solo spawn giocatore, almeno un nemico, spawn su celle 2x2 libere e appoggiate', () => {
    for (const def of LEVELS) {
      const lv = parseLevel(def);
      expect(lv.enemies.length).toBeGreaterThan(0);
      const spawns = [{ ...lv.player, kind: 'player' as const }, ...lv.enemies];
      for (const sp of spawns) {
        for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
          expect(solidAt(lv.grid, sp.col + dc, sp.row + dr), `${def.name} ${sp.kind}@${sp.col},${sp.row}`).toBe(false);
        }
        if (sp.kind === 'player' || !ENEMY_SPEC[sp.kind].flies) {
          const ground = solidAt(lv.grid, sp.col, sp.row + 2) || solidAt(lv.grid, sp.col + 1, sp.row + 2);
          expect(ground, `${def.name} ${sp.kind} senza appoggio`).toBe(true);
        }
      }
    }
  });

  it('SSR-LVL-04: il parser rifiuta livelli malformati', () => {
    const base = LEVELS[0]!;
    expect(() => parseLevel({ ...base, inner: base.inner.slice(1) })).toThrow(LevelError);
    expect(() => parseLevel({ ...base, inner: base.inner.map((r, i) => (i === 3 ? `${r}.` : r)) })).toThrow(LevelError);
    expect(() => parseLevel({ ...base, inner: base.inner.map((r) => r.replace('P', '.')) })).toThrow(LevelError);
    expect(() => parseLevel({ ...base, inner: base.inner.map((r, i) => (i === 1 ? `X${r.slice(1)}` : r)) })).toThrow(LevelError);
  });
});

// ------------------------------------------------------------ fisica

describe('Fisica', () => {
  const floorY = (21 + 2) * TILE; // spawn livello 1: riga 23

  it('SSR-PHY-01: il giocatore fermo sul pavimento non affonda né rimbalza', () => {
    const s = sandbox();
    run(s, 120);
    expect(s.player.y).toBe(floorY);
    expect(s.player.grounded).toBe(true);
  });

  it('SSR-PHY-02: senza piattaforme sopra, il salto riporta alla quota di partenza', () => {
    const s = sandbox();
    s.player.x = WALL_L;
    run(s, 2);
    step(s, inp({ jump: true }));
    expect(s.player.vy).toBeLessThan(0);
    run(s, 120);
    expect(s.player.y).toBe(floorY);
    expect(s.player.grounded).toBe(true);
  });

  it('SSR-PHY-03: si attraversa una piattaforma dal basso e ci si atterra sopra', () => {
    const s = sandbox();
    run(s, 2);
    step(s, inp({ jump: true }));
    run(s, 120);
    expect(s.player.y).toBe(21 * TILE - ENT);
    expect(s.player.grounded).toBe(true);
  });

  it('SSR-PHY-04: cadendo dal varco del pavimento si rientra dal soffitto', () => {
    const s = sandbox();
    s.player.x = 14 * TILE;
    let wrapped = false;
    for (let i = 0; i < 90; i++) {
      step(s, NO_INPUT);
      if (s.player.y < 0) wrapped = true;
    }
    expect(wrapped).toBe(true);
    expect(s.player.grounded).toBe(true);
    expect(s.player.y).toBe(5 * TILE - ENT);
  });

  it('SSR-PHY-05: i muri laterali limitano il movimento', () => {
    const s = sandbox();
    run(s, 300, inp({ left: true }));
    expect(s.player.x).toBe(WALL_L);
    run(s, 400, inp({ right: true }));
    expect(s.player.x).toBe(WALL_R);
  });
});

// ------------------------------------------------------------ bolle

describe('Bolle', () => {
  it('SSR-BUB-01: BOLLA spara una bolla nella direzione dello sguardo che poi fluttua', () => {
    const s = sandbox();
    step(s, inp({ fire: true }));
    expect(s.bubbles).toHaveLength(1);
    const b = s.bubbles[0]!;
    expect(b.vx).toBeGreaterThan(0);
    const x0 = b.x;
    run(s, 30);
    expect(b.phase).toBe('float');
    expect(b.x).toBeGreaterThan(x0 + 20 * SUB);
    // tenere premuto non spara a raffica: serve un nuovo fronte di pressione
    run(s, 30, inp({ fire: true }));
    expect(s.bubbles).toHaveLength(2);
  });

  it('SSR-BUB-02: una bolla in fase di tiro intrappola il nemico che tocca', () => {
    const s = playing();
    s.enemies = [];
    s.enemies.push({
      id: 99, kind: 'walker', x: s.player.x + 20 * SUB, y: s.player.y, vx: 0, vy: 0,
      grounded: true, facing: 1, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0,
    });
    step(s, inp({ fire: true }));
    run(s, 3);
    expect(s.enemies).toHaveLength(0);
    expect(s.bubbles.filter((b) => b.trapped?.kind === 'walker')).toHaveLength(1);
  });

  it('SSR-BUB-03: toccare una bolla con nemico la fa scoppiare: punti e bonus', () => {
    const s = sandbox();
    run(s, 2);
    bubble(s, s.player.x, s.player.y, { kind: 'hopper', angry: false });
    step(s, NO_INPUT);
    expect(s.bubbles).toHaveLength(0);
    expect(s.score).toBe(chainValue(1) + BUBBLE_POINTS); // il mostro più i 10 punti della bolla
    expect(s.items).toHaveLength(1);
    expect(s.items[0]!.kind).toBe(ENEMY_SPEC.hopper.item);
    run(s, T.ITEM_GRACE - 2);
    expect(s.items).toHaveLength(1); // non raccolto durante il periodo di grazia
    run(s, 200);
    // il bonus ricade e, prima o poi, viene raccolto camminandoci sopra
    const it = s.items[0];
    if (it) {
      s.player.x = it.x;
      s.player.y = it.y;
      step(s, NO_INPUT);
    }
    expect(s.items).toHaveLength(0);
    expect(s.score).toBe(chainValue(1) + BUBBLE_POINTS + ENEMY_SPEC.hopper.value);
  });

  it('SSR-BUB-04: scoppio a catena di bolle adiacenti con moltiplicatore', () => {
    const s = sandbox();
    run(s, 2);
    const p = s.player;
    bubble(s, p.x, p.y, { kind: 'walker', angry: false });
    bubble(s, p.x + 16 * SUB, p.y, { kind: 'walker', angry: false });
    bubble(s, p.x + 32 * SUB, p.y, { kind: 'flier', angry: false });
    bubble(s, p.x + 48 * SUB, p.y); // vuota, in catena
    bubble(s, p.x + 100 * SUB, p.y); // lontana, resta
    step(s, NO_INPUT);
    expect(s.bubbles).toHaveLength(1);
    expect(s.items).toHaveLength(3);
    expect(s.score).toBe(3 * chainValue(3) + 4 * BUBBLE_POINTS); // tre mostri e quattro bolle rotte
    expect(chainValue(3)).toBe(4000);
    expect(chainValue(10)).toBe(64000);
  });

  it('SSR-BUB-05: il nemico intrappolato fugge arrabbiato allo scadere del tempo', () => {
    const s = sandbox();
    const b = bubble(s, WALL_R, TILE, { kind: 'walker', angry: false });
    b.age = T.TRAP_TIME - 1;
    run(s, 2);
    expect(s.bubbles).toHaveLength(0);
    expect(s.enemies).toHaveLength(1);
    expect(s.enemies[0]!.angry).toBe(true);
  });

  it('SSR-BUB-06: con SALTO premuto si rimbalza su una bolla invece di romperla', () => {
    const s = sandbox();
    const p = s.player;
    p.x = WALL_L;
    p.y = 90 * SUB;
    p.vy = 16;
    p.grounded = false;
    s.prevInput = inp({ jump: true });
    bubble(s, p.x, p.y + 9 * SUB);
    step(s, inp({ jump: true }));
    expect(p.vy).toBeLessThan(0);
    expect(s.bubbles).toHaveLength(1);
  });

  it('SSR-BUB-07: le bolle vuote svaniscono dopo la loro durata', () => {
    const s = sandbox();
    const b = bubble(s, WALL_R, TILE);
    b.age = T.BUBBLE_LIFE - 1;
    step(s, NO_INPUT);
    expect(s.bubbles).toHaveLength(0);
  });
});

// ------------------------------------------------------------ nemici e regole

describe('Nemici e regole di gioco', () => {
  it('SSR-ENM-01: il contatto con un nemico toglie una vita; segue invulnerabilità', () => {
    const s = sveglia(playing());
    const p = s.player;
    const e = s.enemies[0]!;
    e.x = p.x;
    e.y = p.y;
    step(s, NO_INPUT);
    expect(p.dead).toBeGreaterThan(0);
    expect(p.lives).toBe(2);
    run(s, T.DEATH);
    expect(p.dead).toBe(0);
    expect(p.invuln).toBeGreaterThan(0);
    const e2 = s.enemies[0]!;
    e2.x = p.x;
    e2.y = p.y;
    step(s, NO_INPUT);
    expect(p.dead).toBe(0);
    expect(p.lives).toBe(2);
  });

  it('SSR-ENM-02: ogni tipo di nemico ha specifica, bonus associato e si muove', () => {
    for (const k of ENEMY_KINDS) {
      expect(ENEMY_SPEC[k].angrySpeed).toBeGreaterThan(ENEMY_SPEC[k].speed);
    }
    for (let i = 0; i < LEVELS.length; i++) {
      const s = sveglia(playing(i));
      s.player.invuln = 1e9;
      // spostamento massimo nella finestra, non netto: chi pattuglia una sporgenza può tornare al via
      const start = s.enemies.map((e) => [e.x, e.y] as const);
      const moved = s.enemies.map(() => false);
      for (let t = 0; t < 60; t++) {
        step(s, NO_INPUT);
        s.enemies.forEach((e, j) => {
          const [x0, y0] = start[j]!;
          if (e.x !== x0 || e.y !== y0) moved[j] = true;
        });
      }
      moved.forEach((m, j) => expect(m, `livello ${i + 1}, nemico ${j} (${s.enemies[j]?.kind})`).toBe(true));
    }
  });

  it('SSR-ENM-03: i nemici restano nel campo di gioco su lunghe simulazioni', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const s = playing(i, 7 + i);
      s.player.invuln = 1e9;
      for (let t = 0; t < 3000; t++) {
        step(s, NO_INPUT);
        s.levelTick = 0; // niente SBRIGATI/tempesta
        for (const e of s.enemies) {
          expect(e.x).toBeGreaterThanOrEqual(WALL_L);
          expect(e.x).toBeLessThanOrEqual(WALL_R);
          expect(e.y).toBeGreaterThanOrEqual(-ENT - 64);
          expect(e.y).toBeLessThan(ROWS * TILE);
        }
      }
    }
  });

  it('SSR-GAME-01: eliminati tutti i nemici il livello è completato e si passa al successivo', () => {
    const s = playing();
    s.enemies = [];
    step(s, NO_INPUT);
    expect(s.mode).toBe('clear');
    run(s, T.CLEAR);
    expect(s.levelIndex).toBe(1);
    expect(s.mode).toBe('intro');
    // prima lo scorrimento verso il basso, poi la presentazione (SR-SCROLL)
    expect(s.scroll).not.toBeNull();
    run(s, T.SCROLL);
    expect(s.scroll).toBeNull();
    expect(s.mode).toBe('intro');
    run(s, T.INTRO);
    expect(s.mode).toBe('play');
  });

  it('SSR-SCROLL-01: fra uno schema e il successivo lo schermo scorre verso il basso: il vecchio sale, il nuovo arriva da sotto', () => {
    const s = playing();
    const vecchio = s.level;
    const x0 = s.player.x;
    const y0 = s.player.y;
    s.enemies = [];
    step(s, NO_INPUT);
    run(s, T.CLEAR);
    const sc = s.scroll!;
    expect(sc.from).toBe(vecchio);
    expect(sc.da[0]).toEqual({ x: x0, y: y0 });
    expect(s.level).not.toBe(vecchio);
    // durante lo scorrimento tutto è fermo: niente presentazione che avanza, nemici fermi
    const intro = s.modeTimer;
    const nemici = JSON.stringify(s.enemies.map((e) => [e.x, e.y]));
    run(s, T.SCROLL - 1);
    expect([s.modeTimer, JSON.stringify(s.enemies.map((e) => [e.x, e.y]))]).toEqual([intro, nemici]);
    // avanzamento dolce, da 0 a 1
    expect(scrollProgress(0)).toBe(0);
    expect(scrollProgress(T.SCROLL)).toBe(1);
    expect(scrollProgress(T.SCROLL / 2)).toBeCloseTo(0.5);
    expect(scrollProgress(T.SCROLL / 10)).toBeLessThan(0.1);
    // il disegno: il vecchio schema sale (y negativa crescente), il nuovo arriva dal basso
    const campo = ROWS * 8;
    const strati = (q: GameState): number[] => {
      const r = registratore();
      new Renderer(r.ctx, telaFinta()).draw(q, false);
      return r.log.filter((l) => l.startsWith('drawImage(')).map((l) => Number(l.split(',')[2]));
    };
    const a = { ...s, scroll: { ...sc, t: Math.round(T.SCROLL / 4) } };
    const b = { ...s, scroll: { ...sc, t: Math.round((3 * T.SCROLL) / 4) } };
    const [va, na] = strati(a);
    const [vb, nb] = strati(b);
    expect(va).toBeLessThan(HUD_H);
    expect(vb).toBeLessThan(va!);
    expect(na).toBeGreaterThan(HUD_H);
    expect(nb).toBeLessThan(na!);
    expect(na! - va!).toBe(campo); // i due schemi sono attaccati, uno sotto l'altro
    // finito lo scorrimento si gioca il nuovo schema dalla sua partenza
    step(s, NO_INPUT);
    expect(s.scroll).toBeNull();
    // i salti di livello della modalità sviluppatore non scorrono
    const d = playing();
    devEnable(d, true);
    devStepLevel(d, 1);
    expect(d.scroll).toBeNull();
  });

  it('SSR-GAME-01b: una bolla con nemico ancora dentro impedisce il completamento', () => {
    const s = playing();
    s.enemies = [];
    bubble(s, WALL_R, TILE, { kind: 'walker', angry: false });
    step(s, NO_INPUT);
    expect(s.mode).toBe('play');
  });

  it('SSR-GAME-02: esaurite le vite si va in GAME OVER, poi al titolo con record aggiornato', () => {
    const s = sveglia(playing());
    s.player.lives = 1;
    s.score = 1234;
    const e = s.enemies[0]!;
    e.x = s.player.x;
    e.y = s.player.y;
    step(s, NO_INPUT);
    run(s, T.DEATH);
    expect(s.mode).toBe('gameover');
    expect(s.hiScore).toBe(1234);
    run(s, T.GAMEOVER);
    expect(s.mode).toBe('title');
  });

  it('SSR-GAME-03: SBRIGATI rende arrabbiati i nemici; poi arriva la tempesta', () => {
    const s = playing();
    s.levelTick = T.HURRY - 1;
    step(s, NO_INPUT);
    expect(s.hurry).toBe(true);
    expect(s.enemies.every((e) => e.angry)).toBe(true);
    expect(s.events).toContain('hurry');
    s.levelTick = T.STORM - 1;
    step(s, NO_INPUT);
    expect(s.storm).not.toBeNull();
  });

  it('SSR-GAME-04: dopo l\'ultimo livello vittoria; BOLLA avvia il giro successivo più difficile', () => {
    const s = playing(CAMPAGNA.length - 1);
    s.enemies = [];
    step(s, NO_INPUT);
    run(s, T.CLEAR);
    expect(s.mode).toBe('victory');
    run(s, T.VICTORY_LOCK + 1);
    step(s, inp({ fire: true }));
    expect(s.loop).toBe(1);
    expect(s.levelIndex).toBe(0);
    expect(s.enemies.every((e) => e.angry)).toBe(true);
  });

  it('SSR-GAME-05: dal titolo un tasto apre il menu e BOLLA su 1 GIOCATORE avvia la partita', () => {
    const s = createGame(3);
    step(s, inp({ jump: true }));
    expect([s.mode, s.titolo]).toEqual(['title', 'menu']);
    step(s, NO_INPUT);
    step(s, inp({ fire: true }));
    expect(s.mode).toBe('intro');
    expect(s.player.lives).toBe(3);
    expect(s.events).toContain('partita');
  });
});

// ------------------------------------------------------------ power-up

/** Mette un power-up già raccoglibile sul giocatore e avanza di un tick. */
function grab(s: GameState, kind: PowerKind): void {
  spawnPowerUp(s, null, kind);
  const pu = s.powerups[s.powerups.length - 1]!;
  pu.x = s.player.x;
  pu.y = s.player.y;
  pu.age = T.ITEM_GRACE;
  step(s, NO_INPUT);
}

describe('Power-up', () => {
  it('SSR-PWR-01: tabella esaustiva, pesi positivi, aspetto grafico definito per ogni tipo', () => {
    expect(Object.keys(POWER_SPEC).sort()).toEqual([...POWER_KINDS].sort());
    for (const k of POWER_KINDS) {
      expect(POWER_SPEC[k].weight).toBeGreaterThan(0);
      expect(SPRITE_NAMES).toContain(POWER_LOOK[k].sprite);
    }
  });

  it('SSR-PWR-02: dopo 10 s di livello compare un power-up, al punto bonus dello schema, libero e appoggiato', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      const s = sandbox(i);
      s.mode = 'play';
      s.enemies = [];
      bubble(s, WALL_R, TILE, { kind: 'walker', angry: false }).age = -1e6; // blocca il "livello completato"
      s.levelTick = T.POWER_SPAWN - 1;
      step(s, NO_INPUT);
      expect(s.powerups, `livello ${i + 1}`).toHaveLength(1);
      const pu = s.powerups[0]!;
      const spots = standableSpots(s.level.grid);
      expect(spots.some((sp) => sp.col * TILE === pu.x && sp.row * TILE === pu.y)).toBe(true);
      const bp = bonusPoint(s.level)!;
      expect([pu.x, pu.y]).toEqual([bp.col * TILE, bp.row * TILE]);
      run(s, 5);
      expect(pu.grounded).toBe(true);
    }
  });

  it('SSR-PWR-03: SCARPETTE aumentano la velocità di camminata', () => {
    const a = sandbox();
    const b = sandbox();
    run(a, 2);
    grab(b, 'scarpe');
    expect(b.player.powers.speed).toBe(true);
    const xa = a.player.x;
    const xb = b.player.x;
    run(a, 20, inp({ right: true }));
    run(b, 20, inp({ right: true }));
    expect(b.player.x - xb).toBe(((a.player.x - xa) * 3) / 2);
  });

  it('SSR-PWR-04: CARAMELLA ROSA allunga la gittata, CARAMELLA BLU dimezza la ricarica', () => {
    const a = sandbox();
    const b = sandbox();
    run(a, 2);
    grab(b, 'gittata');
    step(a, inp({ fire: true }));
    step(b, inp({ fire: true }));
    run(a, 40);
    run(b, 40);
    const da = a.bubbles[0]!.x - a.player.x;
    const db = b.bubbles[0]!.x - b.player.x;
    expect(db).toBeGreaterThan(da + 24 * SUB);

    const c = sandbox();
    grab(c, 'raffica');
    let shots = 0;
    for (let t = 0; t < 60; t++) {
      step(c, inp({ fire: t % 2 === 0 }));
      shots = c.bubbles.length;
    }
    expect(shots).toBeGreaterThanOrEqual(8); // 60/7 ≈ 8; senza raffica 60/14 ≈ 4
  });

  it('SSR-PWR-05: CLESSIDRA congela nemici e tempesta, che diventano innocui', () => {
    const s = playing();
    s.storm = { x: WALL_R, y: TILE };
    s.levelTick = T.STORM + 1;
    grab(s, 'clessidra');
    expect(s.freeze).toBeGreaterThan(0);
    const before = JSON.stringify(s.enemies.map((e) => [e.x, e.y]));
    const st = { ...s.storm };
    const e = s.enemies[0]!;
    run(s, 30);
    expect(JSON.stringify(s.enemies.map((x) => [x.x, x.y]))).toBe(before);
    expect(s.storm).toEqual(st);
    s.player.x = e.x;
    s.player.y = e.y;
    s.player.invuln = 0;
    step(s, NO_INPUT);
    expect(s.player.dead).toBe(0);
    s.player.x = WALL_L;
    s.player.y = 23 * TILE;
    s.player.invuln = 1e9;
    run(s, T.FREEZE);
    expect(s.freeze).toBe(0);
    expect(JSON.stringify(s.enemies.map((x) => [x.x, x.y]))).not.toBe(before);
  });

  it('SSR-PWR-06: BOMBA intrappola in bolla tutti i nemici a schermo', () => {
    const s = playing(3);
    const n = s.enemies.length;
    grab(s, 'bomba');
    expect(s.enemies).toHaveLength(0);
    expect(s.bubbles.filter((b) => b.trapped)).toHaveLength(n);
    expect(s.mode).toBe('play');
  });

  it('SSR-PWR-07: CUORE aggiunge una vita fino al massimo; a vite piene non viene estratto', () => {
    const s = sandbox();
    grab(s, 'cuore');
    expect(s.player.lives).toBe(4);
    s.player.lives = MAX_LIVES;
    grab(s, 'cuore');
    expect(s.player.lives).toBe(MAX_LIVES);
    for (let i = 0; i < 200; i++) {
      s.powerups = [];
      spawnPowerUp(s, null);
      expect(s.powerups[0]!.kind).not.toBe('cuore');
    }
  });

  it('SSR-PWR-08: i poteri persistono tra i livelli e si perdono con la vita', () => {
    const s = sveglia(playing());
    grab(s, 'scarpe');
    grab(s, 'gittata');
    grab(s, 'raffica');
    grab(s, 'scudo');
    s.enemies = [];
    s.mode = 'play';
    step(s, NO_INPUT);
    run(s, T.CLEAR + T.SCROLL + T.INTRO);
    expect(s.levelIndex).toBe(1);
    expect(s.player.powers).toEqual({ speed: true, range: true, rapid: true, shield: true });
    sveglia(s);
    s.player.invuln = 0;
    const e = s.enemies[0]!;
    e.x = s.player.x;
    e.y = s.player.y;
    step(s, NO_INPUT);
    expect(s.player.powers).toEqual({ speed: false, range: false, rapid: false, shield: false });
  });

  it('SSR-PWR-09: le catene non fanno più cadere power-up: ce n\'è uno solo per livello', () => {
    const two = playing(0);
    two.enemies = [];
    bubble(two, two.player.x, two.player.y, { kind: 'walker', angry: false });
    bubble(two, two.player.x + 16 * SUB, two.player.y, { kind: 'hopper', angry: false });
    bubble(two, two.player.x + 32 * SUB, two.player.y, { kind: 'flier', angry: false });
    step(two, NO_INPUT);
    expect(two.bubbles).toHaveLength(0);
    expect(two.powerups).toHaveLength(0);
  });

  it('SSR-PWR-10: al massimo 2 power-up a schermo; spariscono dopo 10 s', () => {
    const s = sandbox();
    for (let i = 0; i < 5; i++) spawnPowerUp(s, null);
    expect(s.powerups).toHaveLength(MAX_POWERUPS);
    s.player.x = WALL_R;
    s.player.y = TILE;
    s.player.invuln = 1e9;
    for (const pu of s.powerups) pu.age = T.POWER_LIFE - 1;
    s.player.dead = 1e9; // non raccoglie
    step(s, NO_INPUT);
    expect(s.powerups).toHaveLength(0);
  });

  it('SSR-BONUS-01: un solo power-up per livello, sempre nello stesso punto bonus, lontano dalla partenza e raggiungibile', () => {
    const tipi = new Set<string>();
    const righe = new Set<number>();
    const tutti = [...CAMPAGNA, ...LEVELS];
    for (const def of tutti) {
      const lv = parseLevel(def);
      const bp = bonusPoint(lv);
      expect(bp, def.name).not.toBeNull();
      // lontano dalla partenza: almeno BONUS_MIN_DIST se c'è un appoggio così lontano, se no il più lontano
      const dist = (sp: { col: number; row: number }): number => Math.max(Math.abs(sp.col - lv.player.col), Math.abs(sp.row - lv.player.row));
      const fuori = new Set(unreachable(lv).map((u) => `${u.col},${u.row}`));
      const raggiungibili = standableSpots(lv.grid).filter((sp) => !fuori.has(`${sp.col},${sp.row}`));
      const lontano = Math.max(...raggiungibili.map(dist));
      expect(dist(bp!), def.name).toBeGreaterThanOrEqual(Math.min(BONUS_MIN_DIST, lontano));
      righe.add(bp!.row);
      expect([bp!.col, bp!.row], def.name).not.toEqual([lv.player.col, lv.player.row]);
      // raggiungibile e d'appoggio
      expect(standableSpots(lv.grid).some((sp) => sp.col === bp!.col && sp.row === bp!.row), def.name).toBe(true);
      expect(fuori.has(`${bp!.col},${bp!.row}`), def.name).toBe(false);
      // sempre lo stesso: anche rileggendo lo schema
      expect(bonusPoint(parseLevel(def)), def.name).toEqual(bp);
    }
    // i punti cambiano da schema a schema (non sempre la stessa riga)
    expect(righe.size).toBeGreaterThan(6);
    // mai in una zona irraggiungibile: una camera chiusa lontana non viene scelta
    const E = '............................';
    const C = '############################';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    inner[3] = '....................BBBBBBBB';
    for (let r = 4; r <= 7; r++) inner[r] = '....................B.......';
    inner[8] = '....................BBBBBBBB';
    inner[23] = 'P...........................';
    const chiusa = parseLevel({ name: 'camera', theme: 0, inner });
    const bc = bonusPoint(chiusa)!;
    expect(unreachable(chiusa).length).toBeGreaterThan(0);
    expect(unreachable(chiusa).some((u) => u.col === bc.col && u.row === bc.row)).toBe(false);
    // in partita: per tutto il livello ne compare uno solo, anche con catene grandi, e il tipo è a caso
    for (let seed = 1; seed <= 12; seed++) {
      const s = createGame(seed);
      startGame(s);
      loadLevel(s, 0);
      s.mode = 'play';
      s.player.invuln = 1e9;
      const visti = new Set<number>();
      for (let t = 0; t < T.HURRY; t++) {
        s.player.invuln = 5;
        step(s, NO_INPUT);
        for (const pu of s.powerups) visti.add(pu.id);
        if (s.mode !== 'play') break;
      }
      expect(visti.size, `seme ${seed}`).toBeLessThanOrEqual(1);
      if (s.powerups[0]) tipi.add(s.powerups[0].kind);
    }
    // a parità di schema, il punto non dipende dal seme; il tipo sì
    const posti = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const s = playing(0);
      s.rng = seed * 7919;
      s.enemies = [];
      bubble(s, WALL_R, TILE, { kind: 'walker', angry: false }).age = -1e6;
      s.levelTick = T.POWER_SPAWN - 1;
      step(s, NO_INPUT);
      posti.add(`${s.powerups[0]!.x},${s.powerups[0]!.y}`);
      tipi.add(s.powerups[0]!.kind);
    }
    expect(posti.size).toBe(1);
    expect(tipi.size).toBeGreaterThan(2);
  });

  it('SSR-SCORE-10: ogni bolla rotta dal giocatore e ogni rimbalzo su una bolla valgono 10 punti', () => {
    const s = playing(0);
    s.enemies = [];
    s.levelTick = T.LAMPO_2; // schema vuoto: niente bonus lampo nel conto (SR-LAMPO)
    const p = s.player;
    bubble(s, p.x, p.y, null);
    step(s, NO_INPUT);
    expect(s.score).toBe(BUBBLE_POINTS);
    // rimbalzo: cadendo su una bolla con SALTO tenuto
    const r = playing(0);
    r.enemies = [];
    r.levelTick = T.LAMPO_2; // schema vuoto: niente bonus lampo nel conto (SR-LAMPO)
    const q = r.player;
    q.y = 10 * TILE; // in aria, lontano dai ripiani
    q.x = 14 * TILE;
    const b = bubble(r, q.x, q.y + 12 * SUB, null);
    b.phase = 'float';
    q.vy = 20;
    q.grounded = false;
    step(r, inp({ jump: true }));
    expect(q.vy).toBeLessThan(0);
    expect(r.bubbles).toHaveLength(1); // la bolla resta
    expect(r.score).toBe(BUBBLE_POINTS);
    // le bolle che scadono da sole non danno punti
    const z = playing(0);
    z.enemies = [];
    z.levelTick = T.LAMPO_2; // schema vuoto: niente bonus lampo nel conto (SR-LAMPO)
    const vuota = bubble(z, WALL_R, TILE, null);
    vuota.age = T.BUBBLE_LIFE;
    step(z, NO_INPUT);
    expect(z.score).toBe(0);
  });

  it('SSR-PWR-11: ogni punto di comparsa è libero e appoggiato in tutti i livelli', () => {
    for (const def of LEVELS) {
      const lv = parseLevel(def);
      const spots = standableSpots(lv.grid);
      expect(spots.length, def.name).toBeGreaterThan(20);
      for (const sp of spots) {
        expect(solidAt(lv.grid, sp.col, sp.row) || solidAt(lv.grid, sp.col + 1, sp.row + 1)).toBe(false);
        expect(solidAt(lv.grid, sp.col, sp.row + 2) || solidAt(lv.grid, sp.col + 1, sp.row + 2)).toBe(true);
      }
    }
  });
});

// ------------------------------------------------------------ raggiungibilità

/** Livello di prova: sporgenza di partenza che finisce alla colonna `c` e bersaglio a (dr, dc). */
function jumpLab(dr: number, dc: number): { s: GameState; targetY: number } {
  const c = 8;
  const srcRow = 13;
  const tgtRow = srcRow - dr;
  const rows = Array.from({ length: ROWS }, (_, r) => (r === 0 || r === ROWS - 1 ? '############....############' : '.'.repeat(28)).split(''));
  for (let col = 2; col <= c; col++) rows[srcRow]![col - 2] = '#';
  const first = c + dc + 1; // posizione più a sinistra appoggiata sul bersaglio = first - 1 = c + dc
  for (let col = first; col < first + 5 && col <= 29; col++) rows[tgtRow]![col - 2] = '#';
  rows[srcRow - 2]![c - 2] = 'P';
  const def: LevelDef = { name: 'lab', theme: 0, inner: rows.map((r) => r.join('')) };
  const s = createGame(1);
  startGame(s);
  s.level = parseLevel(def);
  s.enemies = [];
  s.mode = 'clear';
  s.modeTimer = 1e9;
  s.player.x = c * TILE;
  s.player.y = (srcRow - 2) * TILE;
  s.player.invuln = 1e9;
  return { s, targetY: (tgtRow - 2) * TILE };
}

/** Esiste un tempo di pressione di DESTRA (0..60 tick) con cui si atterra sul bersaglio? */
function canLand(dr: number, dc: number): boolean {
  for (let hold = 0; hold <= 60; hold++) {
    const { s, targetY } = jumpLab(dr, dc);
    run(s, 3);
    step(s, inp({ jump: true, right: hold > 0 }));
    for (let t = 1; t < 150; t++) {
      step(s, inp({ right: t < hold }));
      if (s.player.grounded && s.player.y === targetY) return true;
      if (s.player.grounded && t > 5) break;
    }
  }
  return false;
}

describe('Raggiungibilità', () => {
  it('SSR-REACH-01: tutti i livelli classici sono interamente percorribili (modello)', () => {
    for (const def of LEVELS) expect(unreachable(parseLevel(def)), def.name).toEqual([]);
  });

  it('SSR-REACH-03: il modello non conta i salti la cui discesa è intercettata da una superficie', () => {
    const put = (g: string[], row: number, c0: number, c1: number): void => {
      g[row] = g[row]!.slice(0, c0) + '#'.repeat(c1 - c0 + 1) + g[row]!.slice(c1 + 1);
    };
    const base = LEVELS[0]!.inner.map((_, r) => (r === 0 || r === ROWS - 1 ? `##############....##############` : `##${'.'.repeat(28)}##`));
    const ledge = base.slice();
    put(ledge, 24, 19, 20); // sporgenza 1 riga sopra il pavimento: in piedi a riga 22
    const roofed = ledge.slice();
    put(roofed, 21, 17, 22); // tetto 3 righe sopra: fra l'apice del salto e la sporgenza
    const blocked = (grid: string[]): boolean =>
      unreachable({ name: 't', theme: 0, grid, player: { col: 2, row: 23 }, enemies: [], waterFrom: 'sotto', waterAfter: 0, doors: [], palestra: false, notte: false, dallAlto: false, acqua: null, vento: false, guardiano: false, posto: null, player2: null, waterEvery: 540 })
        .some((sp) => sp.row === 22 && sp.col === 19);
    expect(blocked(ledge)).toBe(false); // senza tetto ci si arriva con un salto
    expect(blocked(roofed)).toBe(true); // con il tetto la discesa si fermerebbe sul tetto
  });

  it('SSR-REACH-02: la portata del modello è confermata dalla simulazione reale', () => {
    for (let dr = -3; dr <= JUMP_ROWS; dr++) {
      const dc = jumpReach(dr);
      expect(dc, `dr=${dr}`).toBeGreaterThanOrEqual(0);
      expect(canLand(dr, dc), `dr=${dr} dc=${dc}`).toBe(true);
    }
    expect(jumpReach(JUMP_ROWS + 1)).toBe(-1);
    expect(canLand(JUMP_ROWS + 1, 0)).toBe(false);
  });
});

// ------------------------------------------------------------ schemi casuali

describe('Schemi casuali', () => {
  it('SSR-GEN-01: generatore deterministico e schemi strutturalmente validi', () => {
    for (let n = 0; n < 20; n++) {
      const a = generate(123, n);
      const b = generate(123, n);
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
      expect(a.level.grid[0]).toBe(a.level.grid[ROWS - 1]);
      expect(a.level.grid.every((r) => r.length === COLS && /^[#.:]+$/.test(r))).toBe(true);
    }
    expect(JSON.stringify(generate(1, 5))).not.toBe(JSON.stringify(generate(2, 5)));
  });

  it('SSR-GEN-02: 300 schemi: interamente percorribili, nemici giusti per numero e tipo', () => {
    for (let i = 0; i < 300; i++) {
      const n = i % 15;
      const { level } = generate(i * 7919 + 17, n);
      expect(unreachable(level), `seed ${i} n ${n}`).toEqual([]);
      expect(level.enemies).toHaveLength(enemyCount(n));
      for (const e of level.enemies) expect(UNLOCK[e.kind]).toBeLessThanOrEqual(n);
      // l'ultimo tipo sbloccato è sempre presente, così ogni novità si vede subito
      const unlocked = ENEMY_KINDS.filter((k) => UNLOCK[k] <= n);
      expect(level.enemies.map((e) => e.kind)).toContain(unlocked[unlocked.length - 1]);
    }
  });

  it('SSR-GEN-03: tutte le 26 lettere danno uno schema valido che riproduce il glifo', () => {
    expect(ALPHABET).toHaveLength(26);
    for (const L of ALPHABET) {
      const { level } = generate(9, 4, { family: 'lettera', letter: L });
      expect(level.name).toBe(`Lettera ${L}`);
      expect(unreachable(level), L).toEqual([]);
      LETTERS[L]!.forEach((line, fr) => {
        for (let fc = 0; fc < 5; fc++) {
          const solid = level.grid[4 + fr * 3]!.charAt(6 + fc * 4) === '#';
          expect(solid, `${L} r${fr} c${fc}`).toBe(line.charAt(fc) === '#');
        }
      });
    }
  });

  it('SSR-GEN-04: compaiono tutte le famiglie di schemi', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) seen.add(generate(i, 2).family);
    expect([...seen].sort()).toEqual([...FAMILIES].sort());
  });

  it('SSR-GAME-06: nelle opzioni del titolo BOLLA sulla voce GIOCO cambia gioco; CASUALE genera schemi senza fine', () => {
    const s = createGame(11);
    const premi = (i: Partial<Input>): void => { step(s, inp(i)); step(s, NO_INPUT); };
    premi({ fire: true }); // dall'attesa al menu
    premi({ shield: true }); // giù: OPZIONI
    premi({ fire: true });
    expect(s.titolo).toBe('opzioni');
    // BOLLA sulla voce del gioco passa da campagna a casuale e indietro
    premi({ fire: true });
    expect(s.menu).toBe('random');
    premi({ fire: true });
    expect(s.menu).toBe('classic');
    premi({ fire: true });
    expect(s.menu).toBe('random');
    premi({ shield: true }); // ABOUT
    premi({ shield: true }); // INDIETRO
    premi({ fire: true });
    expect([s.titolo, vociMenu(s)[s.menuVoce]]).toEqual(['menu', 'opzioni']);
    premi({ jump: true }); // su: 1 GIOCATORE
    step(s, inp({ fire: true }));
    expect(s.variant).toBe('random');
    expect(s.mode).toBe('intro');
    const first = s.level.grid.join('');
    s.mode = 'play';
    for (let k = 1; k <= LEVELS.length + 2; k++) {
      s.enemies = [];
      s.bubbles = [];
      s.mode = 'play';
      s.scroll = null; // si salta lo scorrimento dello schema precedente
      step(s, NO_INPUT);
      run(s, T.CLEAR);
      expect(s.mode).toBe('intro');
      expect(s.levelIndex).toBe(k);
    }
    expect(s.level.grid.join('')).not.toBe(first);
  });
});

// ------------------------------------------------------------ nuovi mostri e rimbalzo

describe('Nuovi mostri', () => {
  function withEnemy(kind: Enemy['kind'], dx: number): { s: GameState; e: Enemy } {
    const s = sandbox();
    s.player.x = WALL_L; // pavimento continuo fino alla colonna 13 (varco 14..17)
    run(s, 2);
    const e: Enemy = {
      id: 500, kind, x: s.player.x + dx, y: s.player.y, vx: 0, vy: 0, grounded: true,
      facing: dx > 0 ? -1 : 1, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0,
    };
    s.enemies = [e];
    s.mode = 'play';
    s.player.invuln = 0;
    return { s, e };
  }

  it('SSR-ENM-04: Spruzzo sputa verso il giocatore allineato; il seme uccide', () => {
    const { s } = withEnemy('spitter', 80 * SUB);
    let spat = false;
    for (let t = 0; t < 120 && s.player.dead === 0; t++) {
      step(s, NO_INPUT);
      if (s.seeds.length > 0) spat = true;
    }
    expect(spat).toBe(true);
    expect(s.player.dead).toBeGreaterThan(0);
    expect(s.seeds).toHaveLength(0); // i semi spariscono con la morte
  });

  it('SSR-ENM-08: a livello completato i semi in volo spariscono e non uccidono', () => {
    const s = playing();
    s.enemies = [];
    const p = s.player;
    s.seeds.push({ id: 999, x: p.x + 24 * SUB, y: p.y, vx: -SEED_V, age: 0 });
    step(s, NO_INPUT);
    expect(s.mode).toBe('clear');
    run(s, 40);
    expect(p.dead).toBe(0);
    expect(s.seeds).toHaveLength(0);
  });

  it('SSR-ENM-05: una bolla assorbe i semi', () => {
    const { s } = withEnemy('spitter', 80 * SUB);
    s.player.invuln = 1e9;
    step(s, NO_INPUT);
    expect(s.seeds).toHaveLength(1);
    bubble(s, s.seeds[0]!.x - 12 * SUB, s.seeds[0]!.y);
    run(s, 3);
    expect(s.seeds).toHaveLength(0);
  });

  it('SSR-ENM-06: Gommolo rimbalza di continuo e non resta mai fermo a terra', () => {
    const { s, e } = withEnemy('bouncer', 60 * SUB);
    e.facing = 1;
    s.player.invuln = 1e9;
    let groundedStreak = 0;
    let maxStreak = 0;
    let minY = e.y;
    let maxY = e.y;
    for (let t = 0; t < 300; t++) {
      step(s, NO_INPUT);
      groundedStreak = e.grounded ? groundedStreak + 1 : 0;
      maxStreak = Math.max(maxStreak, groundedStreak);
      if (t < 45) {
        minY = Math.min(minY, e.y);
        maxY = Math.max(maxY, e.y);
      }
    }
    expect(maxStreak).toBeLessThanOrEqual(1);
    expect(maxY - minY).toBeGreaterThan(24 * SUB); // rimbalzo di ~33 px
  });

  it('SSR-ENM-07: Spettro alterna le fasi; incorporeo non si cattura e non ferisce', () => {
    const { s, e } = withEnemy('ghost', 0);
    e.phased = true;
    e.timer = 50;
    step(s, NO_INPUT);
    expect(s.player.dead).toBe(0);
    step(s, inp({ fire: true }));
    run(s, 3);
    expect(s.enemies).toHaveLength(1);
    let flips = 0;
    let last = e.phased;
    s.player.invuln = 1e9;
    for (let t = 0; t < 700; t++) {
      step(s, NO_INPUT);
      if (e.phased !== last) flips++;
      last = e.phased;
    }
    expect(flips).toBeGreaterThanOrEqual(3);
    e.phased = false;
    e.timer = 100;
    s.player.fireCd = 0;
    e.x = s.player.x + 20 * SUB;
    e.y = s.player.y;
    s.player.facing = 1;
    s.prevInput = NO_INPUT;
    step(s, inp({ fire: true }));
    run(s, 3);
    expect(s.enemies).toHaveLength(0);
    expect(s.bubbles.some((b) => b.trapped?.kind === 'ghost')).toBe(true);
  });
});

describe('Salto sulle bolle', () => {
  function airborneOver(s: GameState): Bubble {
    const p = s.player;
    p.x = WALL_L;
    p.y = 90 * SUB;
    p.vy = 16;
    p.grounded = false;
    return bubble(s, p.x, p.y + 12 * SUB);
  }

  it('SSR-BUB-08: dopo un rimbalzo con bolla molto sovrapposta, risalendo non la si scoppia', () => {
    // rimbalzo al limite della finestra (piedi ben dentro la bolla): senza grazia la sovrapposizione
    // residua nei tick successivi la farebbe scoppiare
    const s = sandbox();
    const p = s.player;
    p.x = WALL_L;
    p.y = 90 * SUB;
    p.vy = 16;
    p.grounded = false;
    s.prevInput = inp({ jump: true });
    const b = bubble(s, p.x, p.y + 5 * SUB);
    step(s, inp({ jump: true }));
    expect(p.vy).toBeLessThan(0);
    expect(s.events).toContain('bounce');
    let minGap = Infinity;
    for (let t = 0; t < 12; t++) {
      step(s, NO_INPUT);
      minGap = Math.min(minGap, Math.abs(b.y - p.y));
    }
    expect(minGap).toBeLessThan(10 * SUB); // la sovrapposizione c'è davvero (soglia di scoppio)
    expect(s.bubbles.map((x) => x.id)).toContain(b.id);
  });

  it('SSR-BUB-09: SALTO premuto poco prima del contatto (buffer) basta per rimbalzare', () => {
    const s = sandbox();
    const b = airborneOver(s);
    b.y += 10 * SUB; // contatto qualche tick dopo la pressione: conta solo il buffer
    step(s, inp({ jump: true }));
    expect(s.player.vy).toBeGreaterThan(0);
    let bounced = false;
    for (let t = 0; t < 6; t++) {
      step(s, NO_INPUT);
      if (s.player.vy < 0) bounced = true;
    }
    expect(bounced).toBe(true);
    expect(s.bubbles.map((x) => x.id)).toContain(b.id);
  });

  it('SSR-BUB-12: entrando di lato a bassa quota, il rimbalzo non scoppia subito la bolla', () => {
    const s = sandbox();
    const p = s.player;
    p.x = WALL_L;
    p.y = 90 * SUB;
    p.vy = 2;
    p.grounded = false;
    const b = bubble(s, p.x + 15 * SUB, p.y + 4 * SUB);
    s.prevInput = inp({ jump: true });
    let bounced = false;
    for (let t = 0; t < 20 && !bounced; t++) {
      step(s, inp({ jump: true, right: true }));
      if (p.vy < 0) bounced = true;
    }
    expect(bounced).toBe(true);
    run(s, 12, inp({ jump: true, right: true }));
    expect(s.bubbles.map((x) => x.id)).toContain(b.id);
  });

  it('SSR-BUB-10: senza SALTO, cadere su una bolla la fa scoppiare', () => {
    const s = sandbox();
    airborneOver(s);
    run(s, 6);
    expect(s.bubbles).toHaveLength(0);
  });

  it('SSR-BUB-11: si scala una colonna di bolle affiancata tenendo premuto SALTO', () => {
    const s = sandbox();
    const p = s.player;
    p.x = WALL_L;
    run(s, 2);
    const y0 = p.y;
    // colonna spostata di 12 px: salendo non la si tocca (scoppio < 10 px), scendendo si rimbalza (< 14 px)
    const col = [1, 2, 3].map((k) => bubble(s, p.x + 12 * SUB, y0 - k * 36 * SUB));
    const pos = col.map((b) => [b.x, b.y] as const);
    let best = p.y;
    for (let t = 0; t < 240; t++) {
      step(s, inp({ jump: true }));
      // bolle ferme (posizione ed età): si prova il giocatore, non la deriva
      col.forEach((b, i) => { [b.x, b.y] = pos[i]!; b.age = 0; });
      best = Math.min(best, p.y);
    }
    expect(s.bubbles).toHaveLength(3);
    expect(y0 - best).toBeGreaterThan(100 * SUB); // oltre il doppio di un salto normale (~46 px)
  });

  it('SSR-PHY-06: SALTO premuto poco prima di atterrare fa saltare appena si tocca terra', () => {
    // riferimento: salto senza seconda pressione, per misurare il tick d'atterraggio
    const land = (): number => {
      const s = sandbox();
      s.player.x = WALL_L;
      run(s, 2);
      step(s, inp({ jump: true }));
      for (let t = 1; t < 200; t++) {
        step(s, NO_INPUT);
        if (s.player.grounded) return t;
      }
      return -1;
    };
    const tLand = land();
    expect(tLand).toBeGreaterThan(10);
    const s = sandbox();
    s.player.x = WALL_L;
    run(s, 2);
    step(s, inp({ jump: true }));
    let jumpedAgain = -1;
    for (let t = 1; t < tLand + 10; t++) {
      // pressione breve (1 tick) 4 tick prima di toccare terra, poi rilascio
      step(s, inp({ jump: t === tLand - 4 }));
      if (t >= tLand - 4 && t < tLand) expect(s.player.grounded).toBe(false); // ancora in aria
      if (jumpedAgain < 0 && t >= tLand && s.player.vy < 0) jumpedAgain = t;
    }
    expect(jumpedAgain).toBe(tLand + 1); // grounded si aggiorna a fine movimento: salta al tick dopo il contatto
  });
});

// ------------------------------------------------------------ schemi disegnati a mano

describe('Schemi', () => {
  it('SSR-SCH-01: ventisei schemi con nomi distinti e struttura valida', () => {
    // dalla 1.28 la Scala doppia è nella palestra (SR-GYM)
    expect(SCHEMI).toHaveLength(26);
    expect(new Set(SCHEMI.map((d) => d.name)).size).toBe(26);
    for (const def of SCHEMI) {
      const lv = parseLevel(def);
      expect(lv.grid).toHaveLength(ROWS);
      for (const row of lv.grid) {
        expect(row).toHaveLength(COLS);
        expect(row).toMatch(/^[#.:B|,]+$/);
      }
      for (let c = 0; c < COLS; c++) {
        if (lv.grid[ROWS - 1]!.charAt(c) === '.') expect(lv.grid[0]!.charAt(c), `${def.name} colonna ${c}`).toBe('.');
      }
      // nemici contati su tutte le stanze dello schema
      const nemici = parseRooms(def).reduce((n, r) => n + r.enemies.length, 0);
      // almeno tre: l'omaggio d'apertura ne ha tre per scelta (DEC-81), gli altri di più
      expect(nemici, def.name).toBeGreaterThanOrEqual(3);
    }
  });

  it('SSR-SCH-02: spawn su celle libere e appoggiate, nemici distanziati dal giocatore', () => {
    for (const def of SCHEMI) {
      const lv = parseLevel(def);
      for (const sp of [lv.player, ...(lv.player2 ? [lv.player2] : []), ...lv.enemies]) {
        for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
          expect(solidAt(lv.grid, sp.col + dc, sp.row + dr), `${def.name} @${sp.col},${sp.row}`).toBe(false);
        }
        // i volanti (api, pipistrelli, Guizzi nell'acqua) non hanno bisogno di appoggio
        const vola = 'kind' in sp && ENEMY_SPEC[(sp as { kind: EnemyKind }).kind].flies;
        if (!vola) expect(solidAt(lv.grid, sp.col, sp.row + 2) || solidAt(lv.grid, sp.col + 1, sp.row + 2), `${def.name} @${sp.col},${sp.row}`).toBe(true);
      }
      for (const e of lv.enemies) {
        const d = Math.abs(e.col - lv.player.col) + Math.abs(e.row - lv.player.row) * 2;
        expect(d, `${def.name}: nemico troppo vicino allo spawn`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  it('SSR-SCH-03: nessuna camera è una trappola e gli spawn stanno nella zona raggiungibile', () => {
    // Come nel genere, una camera raggiungibile solo con le bolle è ammessa: quello che non è
    // ammesso è restarci chiusi dentro, o farci comparire il giocatore o un nemico.
    for (const def of SCHEMI) {
      const lv = parseLevel(def);
      const { reachable, pockets: camere, trapped } = pockets(lv);
      expect(trapped, `${def.name}: camera senza uscita`).toEqual([]);
      expect(camere.length, `${def.name}: troppe posizioni fuori dai salti`)
        .toBeLessThan(reachable.length / 4);
      const dentro = (sp: { col: number; row: number }): boolean =>
        camere.some((p) => p.col === sp.col && p.row === sp.row);
      expect(dentro(lv.player), `${def.name}: giocatore in camera`).toBe(false);
      for (const e of lv.enemies) expect(dentro(e), `${def.name}: ${e.kind} in camera`).toBe(false);
    }
  });

  it('SSR-CHIOC-01: Chiocciola, nell\'atto del prato: guscio a spirale chiuso di lato, aperto da sotto, tutto raggiungibile', () => {
    const def = CAMPAGNA.find((d) => d.name === 'Chiocciola')!;
    expect([def.atto, def.theme]).toEqual([1, 4]);
    expect(CAMPAGNA.filter((d) => d.atto === 1).map((d) => d.name)).toContain('Chiocciola');
    const lv = parseLevel(def);
    expect(unreachable(lv)).toEqual([]);
    expect(pockets(lv).pockets).toEqual([]);
    // guscio: pareti verticali di blocchi (ferma di lato), anelli di ripiani (si attraversano da sotto)
    const g = lv.grid;
    const colonnaB = (c: number, r0: number, r1: number): boolean => g.slice(r0, r1 + 1).every((r) => r[c] === 'B');
    expect(colonnaB(29, 3, 18), 'parete esterna destra').toBe(true);
    expect(colonnaB(14, 7, 18), 'parete esterna sinistra').toBe(true);
    expect(colonnaB(17, 10, 15), 'secondo giro').toBe(true);
    expect(g[3]!.slice(14, 29)).toMatch(/^#+$/);
    // dalla 1.28 sei Quadrotti, uno per giro della spirale e uno sul piede (PIAN-11): nel prato
    // solo Quadrotti, niente Molle
    expect(lv.enemies.map((e) => e.kind)).toEqual(Array(6).fill('cubo'));
    const righe = new Set(lv.enemies.map((e) => e.row));
    expect(righe.size, 'uno per giro, a quote diverse').toBeGreaterThanOrEqual(5);
  });

  it('SSR-REACH-04: il modello riconosce una camera senza uscita', () => {
    // piattaforma sospesa da muro a muro: chi ci finisce non può più scendere
    const E = '............................';
    const C = '############....############';
    const trappola: LevelDef = {
      name: 'trappola',
      theme: 0,
      inner: [
        C, E, E, E, E, E,
        '############################',
        E, E, E, E, E, E, E, E, E, E, E, E, E, E, E, E,
        '...P........................',
        E, C,
      ],
    };
    // ci si arriva cadendo dal varco del pavimento, ma non si scende più: è una trappola
    const r = pockets(parseLevel(trappola));
    expect(r.trapped.length).toBeGreaterThan(0);
    // togliendo un pezzo della piattaforma si riapre la via di fuga
    const aperta = parseLevel({
      ...trappola,
      inner: trappola.inner.map((r2) => (r2.startsWith('####################') ? `####################........` : r2)),
    });
    expect(pockets(aperta).trapped).toEqual([]);
  });

  it('SSR-SCH-06: almeno uno schema ha una camera raggiungibile solo con le bolle', () => {
    const conCamere = SCHEMI.filter((def) => pockets(parseLevel(def)).pockets.length > 0);
    expect(conCamere.length).toBeGreaterThanOrEqual(1);
    for (const def of conCamere) {
      const { pockets: camere } = pockets(parseLevel(def));
      // si trova sopra il resto: è quota da guadagnare rimbalzando sulle bolle
      expect(Math.min(...camere.map((p) => p.row))).toBeLessThan(ROWS - 6);
    }
  });

  it('SSR-SCH-04: la campagna gioca tutti gli schemi in fila e finisce in vittoria', () => {
    const s = createGame(21);
    startGame(s, 'classic');
    expect(s.variant).toBe('classic');
    expect(s.level.name).toBe(CAMPAGNA[0]!.name);
    for (let k = 1; k < CAMPAGNA.length; k++) {
      s.mode = 'play';
      s.scroll = null; // si salta lo scorrimento dello schema precedente
      svuotaTutto(s); // tutte le stanze: uno schema multi-stanza si chiude solo così
      s.bubbles = [];
      step(s, NO_INPUT);
      run(s, T.CLEAR);
      expect(s.levelIndex).toBe(k);
      expect(s.level.name).toBe(CAMPAGNA[k]!.name);
    }
    s.mode = 'play';
    s.scroll = null;
    svuotaTutto(s); // tutte le stanze: uno schema multi-stanza si chiude solo così
    step(s, NO_INPUT);
    run(s, T.CLEAR);
    expect(s.mode).toBe('victory');
    expect(s.scroll).toBeNull(); // dopo l'ultimo schema niente scorrimento
  });

  it('SSR-SCH-05: i nemici si muovono e restano nel campo in ogni schema', () => {
    for (let i = 0; i < CAMPAGNA.length; i++) {
      const s = createGame(30 + i);
      startGame(s, 'classic');
      loadLevel(s, i);
      s.mode = 'play';
      s.player.invuln = 1e9;
      const before = s.enemies.map((e) => `${e.x},${e.y}`);
      const mosso = s.enemies.map(() => false);
      for (let t = 0; t < 600; t++) {
        step(s, NO_INPUT);
        s.levelTick = 0;
        s.enemies.forEach((e, j) => {
          if (`${e.x},${e.y}` !== before[j]) mosso[j] = true;
        });
        for (const e of s.enemies) {
          expect(e.x, CAMPAGNA[i]!.name).toBeGreaterThanOrEqual(WALL_L);
          expect(e.x, CAMPAGNA[i]!.name).toBeLessThanOrEqual(WALL_R);
          expect(e.y, CAMPAGNA[i]!.name).toBeLessThan(ROWS * TILE);
        }
      }
      mosso.forEach((m, j) => expect(m, `${CAMPAGNA[i]!.name} nemico ${j} non si è mai mosso`).toBe(true));
    }
  });
});

// ------------------------------------------------------------ stanze e palestra

describe('Stanze', () => {
  /** Partita nello schema "Tre stanze", in gioco, nemici svegli. */
  function treStanze(): GameState {
    const s = playing(livello('Tre stanze'));
    sveglia(s);
    s.player.invuln = 1e9;
    return s;
  }

  /** Mette il giocatore sul davanzale di una porta della stanza corrente e spinge verso il muro. */
  function attraversa(s: GameState, lato: 'sx' | 'dx'): void {
    const d = s.level.doors.find((x) => x.side === lato)!;
    const p = s.player;
    p.x = lato === 'sx' ? WALL_L : WALL_R;
    p.y = (d.row + 3) * TILE - ENT;
    p.vy = 0;
    p.grounded = true;
    step(s, inp(lato === 'sx' ? { left: true } : { right: true }));
  }

  it('SSR-ROOM-01: le porte aprono il muro e devono avere la porta di ritorno', () => {
    const def = SCHEMI.find((d) => d.name === 'Tre stanze')!;
    const stanze = parseRooms(def);
    expect(stanze).toHaveLength(3);
    for (const lv of stanze) {
      for (const d of lv.doors) {
        const cols = d.side === 'sx' ? [0, 1] : [COLS - 2, COLS - 1];
        for (let r = d.row; r < d.row + 3; r++) for (const c of cols) expect(lv.grid[r]!.charAt(c), `apertura ${d.side} riga ${r}`).toBe('.');
        // sopra e sotto l'apertura il muro resta
        for (const c of cols) {
          expect(lv.grid[d.row - 1]!.charAt(c)).toBe('#');
          expect(lv.grid[d.row + 3]!.charAt(c)).toBe('#');
        }
      }
    }
    // porta senza ritorno o verso una stanza che non c'è: rifiutate
    expect(() => parseRooms({ ...def, rooms: [{ ...def.rooms![0]!, doors: [] }, def.rooms![1]!] })).toThrow(LevelError);
    expect(() => parseRooms({ ...def, doors: [{ side: 'dx', row: 10, to: 9 }] })).toThrow(LevelError);
  });

  it('SSR-ROOM-02: dal davanzale, spingendo contro il muro, si passa nella stanza accanto', () => {
    const s = treStanze();
    expect(s.room).toBe(0);
    attraversa(s, 'dx');
    expect(s.room).toBe(1);
    expect(s.transit).not.toBeNull();
    expect(s.events).toContain('door');
    // si arriva alla porta opposta, in piedi sul davanzale, rivolti verso l'interno
    const arrivo = s.level.doors.find((d) => d.side === 'sx' && d.to === 0)!;
    expect(s.player.x).toBe(WALL_L);
    expect(s.player.y).toBe((arrivo.row + 3) * TILE - ENT);
    expect(s.player.facing).toBe(1);
    // durante la transizione il mondo è fermo, cronometro compreso
    const fermo = JSON.stringify({ e: s.enemies, t: s.levelTick, p: s.player });
    run(s, T.DOOR - 1, inp({ right: true, jump: true }));
    expect(JSON.stringify({ e: s.enemies, t: s.levelTick, p: s.player })).toBe(fermo);
    run(s, 2);
    expect(s.transit).toBeNull();
    // e si torna indietro dalla stessa porta
    attraversa(s, 'sx');
    expect(s.room).toBe(0);
  });

  it('SSR-ROOM-03: solo il giocatore attraversa le porte, mostri e bolle restano nella stanza', () => {
    const s = treStanze();
    const d = s.level.doors.find((x) => x.side === 'dx')!;
    const e = s.enemies.find((x) => x.kind === 'walker')!;
    e.x = WALL_R - 8 * SUB;
    e.y = (d.row + 3) * TILE - ENT;
    e.facing = 1;
    e.grounded = true;
    run(s, 60);
    expect(s.room).toBe(0);
    expect(s.enemies).toContain(e);
    expect(e.x).toBeLessThanOrEqual(WALL_R);
    // la bolla, a parte (vicina al camminatore lo catturerebbe), si ferma al muro anche davanti alla porta
    s.enemies = [];
    const b = bubble(s, WALL_R - 4 * SUB, (d.row + 1) * TILE);
    b.phase = 'shot';
    b.vx = 72;
    run(s, 30);
    expect(s.room).toBe(0);
    expect(b.x).toBeLessThanOrEqual(WALL_R);
  });

  it('SSR-ROOM-04: la stanza lasciata resta congelata: mostri e bolle ritrovati com\'erano', () => {
    const s = treStanze();
    bubble(s, 10 * TILE, 12 * TILE, { kind: 'walker', angry: false });
    run(s, 30);
    const prima = JSON.stringify({ e: s.enemies, b: s.bubbles });
    attraversa(s, 'dx');
    run(s, 400); // tempo che passa nella stanza 2
    expect(JSON.stringify({ e: s.rooms[0]!.enemies, b: s.rooms[0]!.bubbles })).toBe(prima);
    attraversa(s, 'sx');
    expect(s.room).toBe(0);
    expect(JSON.stringify({ e: s.enemies, b: s.bubbles })).toBe(prima);
  });

  it('SSR-ROOM-05: il tempo dello schema è uno, e si finisce solo con tutte le stanze vuote', () => {
    const s = treStanze();
    s.levelTick = T.HURRY - 50;
    attraversa(s, 'dx');
    run(s, T.DOOR + 60);
    expect(s.levelTick).toBeGreaterThanOrEqual(T.HURRY);
    expect(s.hurry, 'SBRIGATI scatta anche nella stanza 2').toBe(true);
    // vuotare la stanza corrente non basta
    s.enemies = [];
    s.bubbles = [];
    step(s, NO_INPUT);
    expect(s.mode).toBe('play');
    svuotaTutto(s);
    step(s, NO_INPUT);
    expect(s.mode).toBe('clear');
  });

  it('SSR-ROOM-06: ogni stanza di ogni schema è percorribile, porte comprese, senza trappole', () => {
    for (const def of [...SCHEMI, PALESTRA].filter((d) => d.rooms?.length)) {
      parseRooms(def).forEach((lv, i) => {
        const r = pockets(lv);
        expect(r.trapped, `${def.name} stanza ${i + 1}`).toEqual([]);
        for (const d of lv.doors) {
          const davanzale = { col: d.side === 'sx' ? 2 : COLS - 4, row: d.row + 1 };
          expect(r.reachable.some((x) => x.col === davanzale.col && x.row === davanzale.row), `${def.name} stanza ${i + 1} porta ${d.side}`).toBe(true);
        }
      });
    }
  });

  it('SSR-ROOM-07: morendo in una stanza si riparte in quella stanza', () => {
    const s = treStanze();
    attraversa(s, 'dx');
    run(s, T.DOOR + 2);
    sveglia(s); // appena entrati, i nemici della stanza sono nella fase d'ingresso: innocui
    s.player.invuln = 0;
    const e = s.enemies[0]!;
    e.x = s.player.x;
    e.y = s.player.y;
    step(s, NO_INPUT);
    expect(s.player.dead).toBeGreaterThan(0);
    run(s, T.DEATH);
    expect(s.room).toBe(1);
    expect(s.player.x).toBe(s.level.player.col * TILE);
  });

  it('SSR-GYM-01: la palestra si apre solo dai comandi di sviluppo, è fuori campagna e non finisce', () => {
    const s = playing();
    devGoToGym(s);
    expect(s.level.palestra).toBe(false); // comandi spenti: nessun effetto
    devEnable(s, true);
    devGoToGym(s);
    expect(s.level.palestra).toBe(true);
    expect(s.rooms).toHaveLength(2);
    expect(CAMPAGNA.map((d) => d.name)).not.toContain('Palestra');
    expect(s.dev.used).toBe(true);
    s.mode = 'play';
    s.enemies = [];
    s.levelTick = T.STORM + 10;
    run(s, 30);
    expect(s.mode, 'senza nemici non si chiude').toBe('play');
    expect(s.hurry).toBe(false);
    expect(s.storm).toBeNull();
  });

  it('SSR-GYM-02: la scala delle altezze: dal pavimento si sale fino a 5 righe, a 6 no', () => {
    const lv = parseRooms(PALESTRA)[0]!;
    // ripiani a 2..6 righe sopra il pavimento: colonna iniziale di ciascuno
    const scala = [[2, 23, 2], [3, 22, 6], [4, 21, 10], [5, 20, 16], [6, 19, 21]] as const;
    for (const [h, riga, col] of scala) {
      const s = sandbox();
      s.level = lv;
      const p = s.player;
      p.x = (2 + col) * TILE;
      p.y = 23 * TILE;
      p.grounded = true;
      run(s, 2);
      step(s, inp({ jump: true }));
      for (let t = 0; t < 90; t++) step(s, NO_INPUT);
      const sopra = p.y === (riga - 2) * TILE;
      expect(sopra, `ripiano a ${h} righe`).toBe(h <= 5);
    }
  });
});

// ------------------------------------------------------------ Chicco

describe('Chicco', () => {
  /** Bolla con un Chicco dentro, lontana dal giocatore. */
  function chiccoInBolla(s: GameState, eta = 0): Bubble {
    // al centro, lontano dai muri: il gemello non deve rimbalzarci contro nel primo tick
    const b = bubble(s, CENTER_X, 4 * TILE, { kind: 'popper', angry: false });
    b.age = eta;
    return b;
  }

  it('SSR-POP-01: resta nella bolla molto meno degli altri nemici', () => {
    expect(T.TRAP_TIME_POPPER).toBeLessThan(T.TRAP_TIME_ANGRY);
    const s = sandbox();
    chiccoInBolla(s, T.TRAP_TIME_POPPER - 2);
    const normale = bubble(s, WALL_L, 4 * TILE, { kind: 'walker', angry: false });
    normale.age = T.TRAP_TIME_POPPER - 2;
    run(s, 3);
    expect(s.enemies.some((e) => e.kind === 'popper'), 'il Chicco è già fuori').toBe(true);
    expect(s.bubbles.some((b) => b.trapped?.kind === 'walker'), 'la Molla è ancora dentro').toBe(true);
  });

  it('SSR-POP-02: se sfugge si raddoppia: due Chicchi arrabbiati, in direzioni opposte', () => {
    const s = sandbox();
    chiccoInBolla(s, T.TRAP_TIME_POPPER - 1);
    step(s, NO_INPUT);
    const chicchi = s.enemies.filter((e) => e.kind === 'popper');
    expect(chicchi).toHaveLength(2);
    expect(chicchi.every((e) => e.angry)).toBe(true);
    expect(chicchi[0]!.facing).not.toBe(chicchi[1]!.facing);
    expect(s.events).toContain('split');
  });

  it('SSR-POP-03: scoppiato in tempo muore come gli altri, senza raddoppiarsi', () => {
    const s = sandbox();
    run(s, 2);
    bubble(s, s.player.x, s.player.y, { kind: 'popper', angry: false });
    step(s, NO_INPUT);
    expect(s.enemies.filter((e) => e.kind === 'popper')).toHaveLength(0);
    expect(s.items).toHaveLength(1);
  });

  it('SSR-POP-04: oltre il tetto a schermo, chi sfugge non si raddoppia più', () => {
    const s = sandbox();
    const base = s.level.enemies[0]!;
    s.enemies = Array.from({ length: MAX_ENEMIES - 1 }, (_, i) => ({
      id: 900 + i, kind: 'walker' as const, x: WALL_L, y: base.row * TILE, vx: 0, vy: 0, grounded: true,
      facing: 1 as const, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 1e9,
    }));
    chiccoInBolla(s, T.TRAP_TIME_POPPER - 1);
    step(s, NO_INPUT);
    expect(s.enemies.filter((e) => e.kind === 'popper')).toHaveLength(1);
    expect(s.enemies.length).toBeLessThanOrEqual(MAX_ENEMIES);
  });

  it('SSR-MAIS-02: nessun varco nel pavimento sotto la vasca, ma ci si sale da sotto come nel genere', () => {
    const lv = parseLevel(SCHEMI.find((d) => d.name === 'Mais')!);
    const chicchi = lv.enemies.filter((e) => e.kind === 'popper');
    const sx = Math.min(...chicchi.map((e) => e.col));
    const dx = Math.max(...chicchi.map((e) => e.col)) + 1;
    // il "buco" sotto i Chicchi (varco del wrap) non c'è più
    for (let c = sx; c <= dx; c++) expect(lv.grid[ROWS - 1]!.charAt(c), `pavimento colonna ${c}`).toBe('#');
    // il fondo della vasca è un ripiano: dal pavimento ci si salta dentro, attraversandolo
    const { edges } = graph(lv);
    const k = (c: number, r: number): number => r * COLS + c;
    const sotto = k(chicchi[0]!.col, chicchi[0]!.row + 4);
    expect(edges.get(sotto) ?? [], 'dal pavimento sotto la vasca').toContain(k(chicchi[0]!.col, chicchi[0]!.row));
  });

  it('SSR-MAIS-01: la parola MAIS in blocchi, la fila di pioli e la vasca piena di Chicchi', () => {
    const lv = parseLevel(SCHEMI.find((d) => d.name === 'Mais')!);
    // le lettere ricalcano il font del gioco (la A ha la controforma ridotta a fessura)
    [...'MAIS'].forEach((L, i) => {
      LETTERS[L]!.forEach((riga, dr) => [...riga].forEach((ch, dc) => {
        if (ch === '#') expect(blockAt(lv.grid, 2 + i * 7 + dc, 2 + dr), `${L} ${dc},${dr}`).toBe(true);
      }));
    });
    // fila di pioli: tasselli singoli a passo due
    const pioli = [...lv.grid[12]!.slice(2, COLS - 2)].filter((ch) => ch === '#').length;
    expect(pioli).toBeGreaterThanOrEqual(10);
    // vasca: almeno sei Chicchi, fra due pareti di blocchi
    const chicchi = lv.enemies.filter((e) => e.kind === 'popper');
    expect(chicchi.length).toBeGreaterThanOrEqual(6);
    const riga = chicchi[0]!.row;
    const sx = Math.min(...chicchi.map((e) => e.col));
    const dx = Math.max(...chicchi.map((e) => e.col));
    expect(blockAt(lv.grid, sx - 1, riga), 'parete sinistra').toBe(true);
    expect(blockAt(lv.grid, dx + 3, riga), 'parete destra').toBe(true);
    expect(pockets(lv).trapped).toEqual([]);
  });
});

// ------------------------------------------------------------ blocchi pieni

describe('Blocchi', () => {
  /** Colonne dei blocchi nella riga indicata, in coordinate di livello. */
  function colonneBlocchi(s: GameState, row: number): number[] {
    const r = s.level.grid[row] ?? '';
    return [...r].map((ch, i) => (ch === 'B' ? i : -1)).filter((i) => i >= 0);
  }

  it('SSR-BLK-01: i ripiani del primo schema hanno blocchi a entrambi gli estremi', () => {
    const s = playing(livello('Scaffali'));
    // i ripiani sono le righe con '#' all'interno: i muri laterali ci sono su ogni riga
    const ripiani = s.level.grid
      .map((r, i) => (r.slice(2, COLS - 2).includes('#') && i > 0 && i < ROWS - 1 ? i : -1))
      .filter((i) => i > 0);
    expect(ripiani.length).toBe(4);
    for (const r of ripiani) {
      const sopra = colonneBlocchi(s, r - 1);
      expect(sopra.length, `ripiano ${r}`).toBe(2);
      // uno per lato, e appoggiati sul ripiano stesso
      for (const c of sopra) {
        expect(solidAt(s.level.grid, c, r)).toBe(true);
        expect(blockAt(s.level.grid, c, r - 2), 'alti due tasselli').toBe(true);
      }
    }
  });

  it("SSR-STA-01: la Statua riproduce la silhouette dello Spettro, in blocchi pieni", () => {
    const lv = parseLevel(SCHEMI.find((d) => d.name === 'Statua')!);
    const px = expand(SPRITES.ghost);
    // ogni pixel di corpo dello sprite corrisponde a un blocco della statua
    let corpo = 0;
    let coincidono = 0;
    px.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch === '.' || ch === 'k') return;
      corpo += 1;
      if (blockAt(lv.grid, 2 + 6 + c, 3 + r)) coincidono += 1;
    }));
    expect(corpo).toBeGreaterThan(80);
    expect(coincidono).toBe(corpo);
    // occhi e bocca restano cavi, ma alti una riga sola: nessuna sacca in cui restare chiusi
    const { pockets: camere, trapped } = pockets(lv);
    expect(trapped).toEqual([]);
    expect(camere).toEqual([]);
  });

  it('SSR-BLK-05: il modello non promette salti attraverso un blocco pieno', () => {
    // muro di blocchi alto fra due ripiani alla stessa quota: il salto diretto non passa
    const E = '............................';
    const C = '############....############';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    const put = (r: number, a: number, b: number, ch: string): void => {
      const row = [...inner[r]!];
      for (let c = a; c <= b; c++) row[c] = ch;
      inner[r] = row.join('');
    };
    // ripiani entro la portata del salto (6 colonne), con un muro in mezzo
    put(12, 2, 9, '#');
    put(12, 14, 21, '#');
    for (let r = 4; r <= 11; r++) put(r, 11, 12, 'B');
    const lv = parseLevel({ name: 'muro', theme: 0, inner: [...inner.slice(0, 23), 'P' + E.slice(1), E, C] });
    const { edges } = graph(lv);
    const k = (c: number, r: number): number => r * COLS + c;
    // dal bordo destro del ripiano sinistro al bordo sinistro di quello destro: vietato dal muro
    const archi = edges.get(k(2 + 8, 10)) ?? [];
    expect(archi.length, 'la posizione di partenza esiste').toBeGreaterThan(0);
    expect(archi).not.toContain(k(2 + 14, 10));
    // senza il muro, lo stesso salto è ammesso: è davvero il blocco a impedirlo
    const senza = parseLevel({ name: 'aperto', theme: 0, inner: [...inner.slice(0, 23), 'P' + E.slice(1), E, C].map((r) => r.replace(/B/g, '.')) });
    expect(graph(senza).edges.get(k(2 + 8, 10)) ?? []).toContain(k(2 + 14, 10));
  });

  it('SSR-BLK-02: una Molla rimbalza fra i blocchi e non cade mai dal ripiano', () => {
    const s = playing(livello('Scaffali'));
    sveglia(s);
    s.player.invuln = 1e9;
    // Scaffali ora ha i Quadrotti: la Molla si mette al posto del primo
    const e = s.enemies[0]!;
    e.kind = 'walker';
    run(s, 30); // lascio che si posi sul ripiano
    const rowIniziale = Math.floor((e.y + ENT) / TILE);
    const blocchi = colonneBlocchi(s, rowIniziale - 1);
    const [sx, dx] = [Math.min(...blocchi), Math.max(...blocchi)];
    let versi = 0;
    let prima = e.facing;
    for (let t = 0; t < 900; t++) {
      step(s, NO_INPUT);
      s.levelTick = 0; // niente SBRIGATI, niente accelerazione: misuro il rimbalzo
      if (e.facing !== prima) {
        versi += 1;
        prima = e.facing;
      }
      expect(Math.floor((e.y + ENT) / TILE), 'resta sul suo ripiano').toBe(rowIniziale);
      expect(e.x).toBeGreaterThanOrEqual(sx * TILE);
      expect(e.x).toBeLessThanOrEqual(dx * TILE);
    }
    expect(versi, 'va avanti e indietro').toBeGreaterThanOrEqual(2);
  });

  it('SSR-BLK-03: il blocco ferma il giocatore di lato, ma ci si salta sopra', () => {
    const s = playing(livello('Scaffali'));
    s.enemies = [];
    s.mode = 'clear';
    s.modeTimer = 1e9;
    const p = s.player;
    const riga = s.level.grid.findIndex((r) => r.includes('B'));
    const colonna = colonneBlocchi(s, riga)[0]!;
    // sul ripiano, cammino verso il blocco di sinistra
    p.x = (colonna + 5) * TILE;
    p.y = riga * TILE;
    run(s, 5);
    run(s, 80, inp({ left: true }));
    expect(p.x, 'fermato dal blocco').toBeGreaterThanOrEqual((colonna + 1) * TILE);
    // saltandoci sopra invece ci si passa
    const bloccato = p.x;
    for (let t = 0; t < 120; t++) step(s, inp({ left: true, jump: t < 3 }));
    expect(p.x, 'scavalcato con un salto').toBeLessThan(bloccato - TILE);
  });

  it('SSR-BLK-04: come ogni tassello, anche il blocco si attraversa dal basso', () => {
    // nel genere si sale da un livello all'altro saltando attraverso i ripiani: vale per tutto
    const s = playing(livello('Scaffali'));
    s.enemies = [];
    s.mode = 'clear';
    s.modeTimer = 1e9;
    const p = s.player;
    const riga = s.level.grid.findIndex((r) => r.includes('B'));
    const colonna = colonneBlocchi(s, riga)[0]!;
    p.x = colonna * TILE;
    p.y = (riga + 3) * TILE;
    p.vy = JUMP_V;
    p.grounded = false;
    let minimo = p.y;
    for (let t = 0; t < 40; t++) {
      step(s, NO_INPUT);
      minimo = Math.min(minimo, p.y);
    }
    // la testa è salita oltre il blocco: non l'ha fermata
    expect(minimo).toBeLessThan(riga * TILE);
  });

  it('SSR-BLK-06: modello e fisica concordano: si sale attraverso un ripiano di blocchi e ci si posa sopra', () => {
    const E = '............................';
    const C = '############################';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    const put = (r: number, a: number, b: number, ch: string): void => {
      const row = [...inner[r]!];
      for (let c = a; c <= b; c++) row[c] = ch;
      inner[r] = row.join('');
    };
    put(16, 8, 17, '#'); // partenza
    put(12, 9, 13, 'B'); // ripiano di blocchi, 4 righe più su
    const lv = parseLevel({ name: 'sali', theme: 0, inner: [...inner.slice(0, 23), 'P' + E.slice(1), E, C] });
    const k = (c: number, r: number): number => r * COLS + c;
    // il modello ammette il salto verticale attraverso i blocchi
    const partenza = { col: 2 + 10, row: 14 };
    const arrivo = { col: 2 + 10, row: 10 };
    expect(graph(lv).edges.get(k(partenza.col, partenza.row)) ?? []).toContain(k(arrivo.col, arrivo.row));
    // e la fisica fa davvero quel salto
    const s = sandbox();
    s.level = lv;
    const p = s.player;
    p.x = partenza.col * TILE;
    p.y = partenza.row * TILE;
    run(s, 3);
    step(s, inp({ jump: true }));
    run(s, 80);
    expect(p.grounded).toBe(true);
    expect(p.y, 'posato sopra il ripiano di blocchi').toBe(arrivo.row * TILE);
  });

  it('SSR-ONE-02: ci si posa in cima a una pila solo se sopra c\'è spazio per tutto il corpo', () => {
    const E = '............................';
    const C = '############################';
    /** Pila alta h di tasselli ch nelle colonne interne a..a+1, con la cima alla riga 18. */
    const livelloCon = (ch: string, h: number, sopra: (rows: string[]) => void): ParsedLevel => {
      const inner = [C, ...Array.from({ length: 24 }, () => E), C];
      for (let r = 18; r < 18 + h; r++) inner[r] = `............${ch}${ch}..............`;
      sopra(inner);
      return parseLevel({ name: 'pila', theme: 0, inner: [...inner.slice(0, 23), 'P' + E.slice(1), E, C] });
    };
    /**
     * Situazione reale: un salto da sotto che si esaurisce coi piedi appena sopra la cima della pila.
     * Il corpo può stare dentro un ostacolo (da sotto si attraversa tutto); ora sta scendendo.
     * Dice se al passo successivo si posa sulla cima (riga 18 → y = 16 righe).
     */
    const siPosa = (lv: ParsedLevel, dx = 0): boolean => {
      const s = sandbox();
      s.level = lv;
      const p = s.player;
      p.x = (2 + 12 + dx) * TILE;
      p.y = 16 * TILE - 2 * SUB; // piedi 2 px sopra la cima
      p.vy = 16; // in discesa
      p.grounded = false;
      for (let t = 0; t < 4; t++) {
        step(s, NO_INPUT);
        if (p.grounded) return p.y === 16 * TILE;
      }
      return false;
    };
    for (const ch of ['#', 'B']) {
      for (const h of [2, 3]) {
        // cima libera: ci si posa
        expect(siPosa(livelloCon(ch, h, () => undefined)), `${ch} alta ${h}, con spazio`).toBe(true);
        // un tassello due righe sopra la cima: resta una riga sola, il corpo non ci sta
        const stretto = livelloCon(ch, h, (rows) => { rows[16] = `............${ch}${ch}..............`; });
        expect(siPosa(stretto), `${ch} alta ${h}, senza spazio`).toBe(false);
      }
    }
    // un piede sulla pila e l'altra colonna del corpo occupata da un blocco: non c'è posto
    const accanto = livelloCon('B', 2, (rows) => {
      rows[16] = '..............B.............';
      rows[17] = '..............B.............';
    });
    // v1.29 (SSR-ONE-07): non si attraversa più la pila; ci si posa scostati quanto basta, fuori dal blocco
    expect(siPosa(accanto, 1), 'scostato accanto al blocco').toBe(true);
    // se per uscire servirebbe più di ATTERRA_SPOSTA (12 px) il posto non c'è: si attraversa
    const coperta = livelloCon('B', 2, (rows) => {
      rows[16] = '.............BB.............';
      rows[17] = '.............BB.............';
    });
    expect(siPosa(coperta, 1), 'mezzo corpo dentro un blocco').toBe(false);
    // pila sottile (una colonna) con un tassello due righe sopra: scostandosi il piede la lascerebbe,
    // quindi niente posto, si attraversa (mai fermi in aria)
    const sottile = livelloCon('#', 2, (rows) => {
      for (let r = 18; r < 20; r++) rows[r] = '............#...............';
      rows[16] = '............#...............';
    });
    expect(siPosa(sottile, 0), 'pila sottile coperta').toBe(false);
    // stessa pila senza il blocco accanto: ci si posa
    expect(siPosa(livelloCon('B', 2, () => undefined), 1)).toBe(true);
  });

  it('SSR-ONE-03: sotto una sporgenza bassa chi è appoggiato resta sul pavimento e si ferma, senza entrarci col corpo', () => {
    // la regola dello spazio vale per l'atterraggio in discesa, non per chi cammina già su un ripiano
    const E = '............................';
    const C = '############################';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    inner[23] = '..........######............'; // sporgenza a due righe dal pavimento: sotto, spazio per metà corpo
    const lv = parseLevel({ name: 'sporgenza', theme: 0, inner: [...inner.slice(0, 23), inner[23]!.replace(/^./, 'P'), E, C] });
    const s = sandbox();
    s.level = lv;
    const p = s.player;
    p.x = WALL_L;
    p.y = 23 * TILE;
    run(s, 3);
    expect(p.grounded).toBe(true);
    const y0 = p.y;
    run(s, 150, inp({ right: true }));
    expect(p.y, 'sempre sul pavimento').toBe(y0);
    // sotto c'è spazio per metà corpo: ci si ferma al bordo della sporgenza (regola 4, v1.22)
    expect(p.x).toBe(12 * TILE - ENT + SUB);
    expect(p.grounded).toBe(true);
    // e la si scavalca saltando: da sotto si attraversa (regola 1)
    run(s, 60, inp({ right: true, jump: true }));
    expect(p.x).toBeGreaterThan(12 * TILE);
  });

  it('SSR-ONE-06: una colonna di ripiani ferma chi cammina, ma in aria si attraversa di lato', () => {
    const E = '............................';
    const C = '############################';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    for (let r = 8; r <= 24; r++) inner[r] = '..........#.................'; // colonna più alta di qualunque salto
    inner[24] = 'P.........#.................';
    const s = sandbox();
    s.level = parseLevel({ name: 'colonna', theme: 0, inner });
    const p = s.player;
    p.x = WALL_L;
    p.y = 23 * TILE;
    run(s, 3);
    run(s, 120, inp({ right: true }));
    expect(p.x, 'a terra si ferma').toBe(12 * TILE - ENT + SUB);
    run(s, 80, inp({ right: true, jump: true }));
    run(s, 40, inp({ right: true }));
    expect(p.x, 'in aria passa').toBeGreaterThan(13 * TILE);
    expect(p.grounded).toBe(true);
  });

  it('SSR-ONE-05: chi sta in piedi non è mai dentro un tassello, in nessuno schema; sulle scale di Zigzag si sale saltando', () => {
    const casi: string[] = [];
    let mossi = 0;
    CAMPAGNA.forEach((def, idx) => {
      const g = playing(idx).level.grid;
      const pieno = (c: number, r: number): boolean => '#B'.includes(g[r]?.[c] ?? '.');
      // corpo di 16×16 px meno un pixel per lato: i tasselli pieni che copre
      const dentro = (x: number, y: number): boolean => {
        for (let r = Math.floor((y + SUB) / TILE); r <= Math.floor((y + ENT - SUB - 1) / TILE); r++)
          for (let c = Math.floor((x + SUB) / TILE); c <= Math.floor((x + ENT - SUB - 1) / TILE); c++) if (pieno(c, r)) return true;
        return false;
      };
      for (let r = 4; r < ROWS - 4; r++) for (let c = 2; c < COLS - 2; c++) {
        if (!pieno(c, r) || pieno(c, r - 1)) continue;
        for (const dir of ['left', 'right'] as const) for (const salto of [-1, 0, 5]) {
          const s = playing(idx);
          s.enemies = s.enemies.slice(0, 1);
          Object.assign(s.enemies[0]!, { asleep: 1e9, x: 2 * TILE, y: 0 });
          const p = s.player;
          Object.assign(p, { x: c * TILE - 4 * SUB, y: r * TILE - ENT, vy: 0, grounded: true, invuln: 1e9 });
          if (dentro(p.x, p.y)) continue;
          const x0 = p.x;
          for (let t = 0; t < 70; t++) {
            step(s, inp({ left: dir === 'left', right: dir === 'right', jump: t === salto || t === salto + 1 }));
            if (p.grounded && dentro(p.x, p.y)) casi.push(`${def.name} (${c},${r}) ${dir} salto ${salto} tick ${t}`);
          }
          if (p.x !== x0) mossi++;
        }
      }
    });
    expect(casi.slice(0, 5)).toEqual([]);
    expect(mossi).toBeGreaterThan(5000);
    // Zigzag: camminando verso l'alto ci si ferma sotto il gradino di sopra, saltando ci si sale
    const z = playing(livello('Zigzag'));
    z.enemies = z.enemies.slice(0, 1);
    Object.assign(z.enemies[0]!, { asleep: 1e9, x: 2 * TILE, y: 0 });
    const g = z.level.grid;
    const riga = g.findIndex((rr, i) => i > 3 && rr.startsWith('##....###'));
    const p = z.player;
    Object.assign(p, { x: 8 * TILE, y: riga * TILE - ENT, vy: 0, grounded: true, invuln: 1e9 });
    run(z, 40, inp({ left: true }));
    expect([p.x, p.y + ENT]).toEqual([6 * TILE, riga * TILE]); // fermo sotto il gradino di sopra
    run(z, 40, inp({ left: true, jump: true }));
    run(z, 30);
    expect(p.grounded).toBe(true);
    expect(p.y + ENT).toBe((riga - 1) * TILE); // salito sul gradino di sopra
  });

  it('SSR-ONE-07: sulle scale a gradini d\'angolo (Zigzag) chi scende con un piede su un gradino ci si posa, non passa in mezzo', () => {
    const idx = livello('Zigzag');
    const g = playing(idx).level.grid;
    let attraversati = 0;
    let salti = 0;
    let scostamentoMax = 0;
    for (let row = 4; row < 22; row++) for (let px = 16; px <= 29 * 8 - 16; px += 3) {
      for (const dir of ['right', 'left'] as const) for (const tieni of [4, 10, 99]) {
        const s = playing(idx);
        s.enemies = [];
        s.mode = 'clear';
        s.modeTimer = 1e9;
        const p = s.player;
        Object.assign(p, { x: px * SUB, y: row * TILE - ENT, vy: 0, grounded: false, invuln: 1e9 });
        run(s, 2);
        if (!p.grounded || p.y + ENT !== row * TILE) continue;
        salti++;
        for (let t = 0; t < 70; t++) {
          const yb = p.y + ENT, vy = p.vy, xb = p.x;
          step(s, inp({ jump: t < 12, left: dir === 'left' && t < tieni, right: dir === 'right' && t < tieni }));
          const ya = p.y + ENT;
          const r = Math.floor(ya / TILE);
          if (vy >= 0 && ya > yb && yb <= r * TILE && ya >= r * TILE) {
            const cl = Math.floor((xb + 3 * SUB) / TILE), cr = Math.floor((xb + 12 * SUB) / TILE);
            if (!p.grounded && (solidAt(g, cl, r) || solidAt(g, cr, r))) attraversati++;
            if (p.grounded) scostamentoMax = Math.max(scostamentoMax, Math.abs(p.x - (xb + p.vx)));
          }
          if (p.grounded && t > 3) break;
        }
      }
    }
    expect(salti).toBeGreaterThan(600);
    expect(attraversati, 'passaggi in mezzo ai gradini').toBe(0);
    expect(scostamentoMax).toBeLessThanOrEqual(12 * SUB + 2 * SUB);
  });

  it('SSR-WRAP-01: rientrando dal fondo non ci si ferma mai sopra il soffitto, fuori dallo schermo', () => {
    // caduta che esce esattamente a FIELD_H: il tick dopo i piedi sono sul bordo della riga 0
    for (const nome of ['Zigzag', 'Scale della riva', 'Pozzo']) {
      const idx = livello(nome);
      const g = playing(idx).level.grid;
      for (let c = 2; c < COLS - 3; c++) {
        // colonne in cui un piede è sopra il soffitto e il corpo esce dal varco del pavimento
        if (!solidAt(g, c, 0) && !solidAt(g, c + 1, 0)) continue;
        const s = playing(idx);
        s.enemies = [];
        s.mode = 'clear';
        s.modeTimer = 1e9;
        const p = s.player;
        Object.assign(p, { x: c * TILE, y: FIELD_H - MAX_FALL, vy: MAX_FALL - GRAVITY, grounded: false, invuln: 1e9 });
        let sopra = 0;
        for (let t = 0; t < 30; t++) {
          step(s, NO_INPUT);
          if (p.grounded && p.y + ENT <= TILE) sopra++;
        }
        expect(sopra, `${nome} colonna ${c}`).toBe(0);
      }
    }
  });

  it('SSR-ONE-01: su un ripiano si atterra solo sulla superficie, mai a metà di una massa', () => {
    // colonna di tasselli alta 4: salendoci dentro non ci si ferma negli strati interni
    const E = '............................';
    const C = '############################';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    for (const ch of ['#', 'B']) {
      const g = inner.map((r, i) => (i >= 17 && i <= 20 ? `..........${ch.repeat(6)}............` : r));
      const lv = parseLevel({ name: 'massa', theme: 0, inner: [...g.slice(0, 23), 'P' + E.slice(1), E, C] });
      const s = sandbox();
      s.level = lv;
      const p = s.player;
      p.x = (2 + 12) * TILE;
      p.y = 23 * TILE;
      p.grounded = true;
      const quote = new Set<number>();
      step(s, inp({ jump: true }));
      for (let t = 0; t < 150; t++) {
        step(s, NO_INPUT);
        if (p.grounded) quote.add(p.y);
      }
      // ci si posa sulla cima della massa (riga 17) o si ricade sul pavimento: mai a metà
      for (const y of quote) {
        expect([17 * TILE - ENT, 25 * TILE - ENT], `${ch}: appoggio a y=${y / TILE} righe`).toContain(y);
      }
    }
  });

});

// ------------------------------------------------------------ acqua

describe('Acqua', () => {
  it("SSR-WAT-01: ogni tanto una bolla d'acqua entra da un varco del pavimento e sale", () => {
    const s = banco();
    s.player.invuln = 1e9;
    s.levelTick = WATER_EVERY - 1;
    run(s, 2); // il cronometro avanza a fine tick: la bolla arriva al passaggio successivo
    expect(s.waterBubbles).toHaveLength(1);
    const wb = s.waterBubbles[0]!;
    // entra dal basso, su una colonna di varco, e sale
    expect(wb.y).toBeGreaterThan((ROWS - 4) * TILE);
    const grid = s.level.grid[ROWS - 1]!;
    expect(grid.charAt(Math.floor(wb.x / TILE))).toBe('.');
    const y0 = wb.y;
    run(s, 10);
    expect(s.waterBubbles[0]!.y).toBeLessThan(y0);
    // se nessuno la rompe, esce dall'alto e sparisce
    run(s, 400);
    expect(s.waterBubbles).toHaveLength(0);
  });

  it('SSR-WAT-02: toccandola si rompe e libera un fiotto che scorre e cade dai bordi', () => {
    const s = sandbox();
    const p = s.player;
    s.waterBubbles.push({ id: 1, x: p.x, y: p.y, age: 0, dir: -1 });
    step(s, NO_INPUT);
    expect(s.waterBubbles).toHaveLength(0);
    expect(s.water.length).toBe(WATER_DROPS);
    expect(s.events).toContain('splash');
    const d = s.water[0]!;
    const x0 = d.x;
    let caduto = false;
    let scorso = false;
    for (let t = 0; t < 120; t++) {
      const y = d.y;
      step(s, NO_INPUT);
      if (d.y > y) caduto = true;
      if (d.grounded && d.x !== x0) scorso = true;
    }
    expect(scorso, 'scorre sul ripiano').toBe(true);
    expect(caduto, 'cade dai bordi').toBe(true);
  });

  it('SSR-WAT-03: il fiotto travolge i nemici, che lasciano un diamante', () => {
    const s = playing(livello('Scaffali'));
    const e = s.enemies[0]!;
    const n = s.enemies.length;
    const punti = s.score;
    breakWater(s, e.x, e.y);
    step(s, NO_INPUT);
    expect(s.enemies.length).toBe(n - 1);
    expect(s.items.some((it) => it.kind === 'diamante')).toBe(true);
    expect(s.score).toBeGreaterThan(punti);
  });

  it('SSR-WAT-04: trascina il giocatore, e col salto ci si libera', () => {
    const s = sandbox();
    const p = s.player;
    run(s, 3);
    p.x = 12 * TILE;
    breakWater(s, p.x, p.y);
    const x0 = p.x;
    run(s, 12);
    expect(p.x, 'trascinato dalla corrente').not.toBe(x0);
    // saltando si guadagna respiro: per un po' la corrente non fa presa
    const x1 = p.x;
    step(s, inp({ jump: true }));
    expect(p.waterFree).toBeGreaterThan(0);
    const spostamentoLibero = Math.abs(p.x - x1);
    run(s, 10);
    expect(Math.abs(p.x - x1), 'niente trascinamento mentre si è liberi')
      .toBeLessThanOrEqual(spostamentoLibero + 1);
  });

  it('SSR-WAT-05: il fiotto svanisce da solo e non resta fra un livello e l\'altro', () => {
    const s = sandbox();
    breakWater(s, s.player.x, TILE);
    const d = s.water[0]!;
    d.life = 2;
    run(s, 3);
    expect(s.water.map((w) => w.id)).not.toContain(d.id);
    breakWater(s, s.player.x, TILE);
    s.waterBubbles.push({ id: 999, x: WALL_R, y: TILE, age: 0, dir: -1 });
    loadLevel(s, 0);
    expect(s.water).toHaveLength(0);
    expect(s.waterBubbles).toHaveLength(0);
  });

  it("SSR-WAT-06: nella Piramide l'acqua scende dal soffitto, e solo dopo l'attesa", () => {
    const s = playing(livello('Piramide'));
    s.player.invuln = 1e9;
    expect(s.level.waterFrom).toBe('sopra');
    expect(s.level.waterAfter).toBeGreaterThan(0);
    // prima dell'attesa non arriva nulla, nemmeno passando la cadenza normale
    s.levelTick = WATER_EVERY - 1;
    run(s, 3);
    expect(s.waterBubbles).toHaveLength(0);
    // poi entra dal varco del soffitto e scende
    s.levelTick = s.level.waterAfter + WATER_EVERY - 1;
    run(s, 2);
    expect(s.waterBubbles).toHaveLength(1);
    const wb = s.waterBubbles[0]!;
    expect(wb.dir).toBe(1);
    expect(wb.y).toBeLessThan(TILE * 2);
    const col = Math.floor(wb.x / TILE);
    expect(s.level.grid[0]!.charAt(col), 'entra da un varco del soffitto').toBe('.');
    // le aperture dell'acqua sono del soffitto soltanto: leggere il pavimento darebbe altre colonne
    const soloSoffitto = [...s.level.grid[0]!]
      .map((ch, c) => (ch === '.' && s.level.grid[ROWS - 1]!.charAt(c) === '#' ? c : -1))
      .filter((c) => c >= 0);
    expect(soloSoffitto.length).toBeGreaterThan(0);
    expect(soloSoffitto).toContain(col);
    const y0 = wb.y;
    run(s, 10);
    expect(s.waterBubbles[0]!.y, 'scende').toBeGreaterThan(y0);
  });

  it('SSR-PIR-01: piramide con la punta in centro, gradoni bloccati agli estremi, mostri sui lati', () => {
    const lv = parseLevel(SCHEMI.find((d) => d.name === 'Piramide')!);
    // solo l'interno: i muri laterali sono '#' su ogni riga
    const gradoni = lv.grid
      .map((r, i) => {
        const dentro = r.slice(2, COLS - 2);
        return { i, a: dentro.indexOf('#') + 2, b: dentro.lastIndexOf('#') + 2 };
      })
      .filter((g) => g.i > 0 && g.i < ROWS - 1 && g.a > 1);
    expect(gradoni.length).toBe(4);
    // scendendo, ogni gradone è più largo del precedente e resta centrato: è una piramide
    for (let k = 1; k < gradoni.length; k++) {
      const su = gradoni[k - 1]!;
      const giu = gradoni[k]!;
      expect(giu.b - giu.a, 'più largo di quello sopra').toBeGreaterThan(su.b - su.a);
      const centro = (c: { a: number; b: number }): number => c.a + c.b;
      expect(Math.abs(centro(giu) - centro(su)), 'centrato').toBeLessThanOrEqual(1);
    }
    // ogni gradone sotto la punta ha un blocco per estremità
    for (const g of gradoni.slice(1)) {
      expect(blockAt(lv.grid, g.a, g.i - 1), `blocco sinistro riga ${g.i}`).toBe(true);
      expect(blockAt(lv.grid, g.b, g.i - 1), `blocco destro riga ${g.i}`).toBe(true);
    }
    // giocatore in basso a sinistra, mostri distribuiti sui due lati
    expect(lv.player.row).toBeGreaterThan(ROWS - 4);
    expect(lv.player.col).toBeLessThan(COLS / 2);
    const centro = COLS / 2;
    expect(lv.enemies.filter((e) => e.col < centro).length).toBeGreaterThanOrEqual(2);
    expect(lv.enemies.filter((e) => e.col > centro).length).toBeGreaterThanOrEqual(2);
  });

  it('SSR-RAMP-01: i nemici accelerano col passare del livello e tentano più spesso il salto', () => {
    const s = playing(livello('Scaffali'));
    sveglia(s);
    expect(rampStep(s)).toBe(0);
    const lento = s.enemies[0]!;
    lento.angry = false;
    const percorso = (tick: number): number => {
      const g = playing(livello('Scaffali'));
      sveglia(g);
      g.levelTick = tick;
      g.player.invuln = 1e9;
      // SBRIGATI è un'altra dinamica: la neutralizzo, così resta solo l'accelerazione
      g.hurry = true;
      for (const en of g.enemies) en.angry = true;
      const e = g.enemies[0]!;
      let strada = 0;
      let prev = e.x;
      for (let t = 0; t < 60; t++) {
        step(g, NO_INPUT);
        g.levelTick = tick; // congelo il cronometro per misurare a parità di condizioni
        strada += Math.abs(e.x - prev); // strada percorsa, non spostamento netto
        prev = e.x;
      }
      return strada;
    };
    expect(rampStep({ ...s, levelTick: RAMP_STEP * 3 } as GameState)).toBe(3);
    expect(rampStep({ ...s, levelTick: RAMP_STEP * 99 } as GameState)).toBe(RAMP_MAX);
    expect(percorso(RAMP_STEP * RAMP_MAX)).toBeGreaterThan(percorso(0) * 1.3);
  });
});

// ------------------------------------------------------------ campagna e fase d'ingresso

describe('Campagna', () => {
  it('SSR-CAMP-01: un solo elenco con i livelli iniziali e tutti gli schemi, senza doppioni', () => {
    expect(CAMPAGNA).toHaveLength(LEVELS.length + SCHEMI.length + CAVA.length + CAVA_ALTRI.length + CASTELLO.length);
    const nomi = CAMPAGNA.map((d) => d.name);
    expect(new Set(nomi).size).toBe(nomi.length);
    for (const d of [...LEVELS, ...SCHEMI, ...CAVA, ...CAVA_ALTRI, ...CASTELLO]) expect(nomi).toContain(d.name);
  });

  it('SSR-CAMP-02: è ordinata per atto della storia e, dentro l\'atto, per posto fissato o per difficoltà crescente', () => {
    const punteggi = CAMPAGNA_ENTRIES.map((e) => e.score);
    const atto = (i: number): number => rangoAtto(CAMPAGNA[i]!.atto);
    const posto = (i: number): number => CAMPAGNA[i]!.posto ?? Infinity;
    for (let i = 1; i < punteggi.length; i++) {
      const dove = `${CAMPAGNA[i]!.name} dopo ${CAMPAGNA[i - 1]!.name}`;
      expect(atto(i), dove).toBeGreaterThanOrEqual(atto(i - 1));
      if (atto(i) !== atto(i - 1)) continue;
      // chi ha un posto viene prima, nell'ordine del posto (v1.34, la cava segue la trama)
      expect(posto(i), dove).toBeGreaterThanOrEqual(posto(i - 1));
      if (posto(i) === Infinity && posto(i - 1) === Infinity) expect(punteggi[i]!, dove).toBeGreaterThanOrEqual(punteggi[i - 1]!);
    }
    // il prato (5) e l'acqua (5 + 5) aprono la campagna; gli schemi da assegnare vengono prima del
    // palazzo, dove Mais fa da cucina (SR-PARTI)
    expect(CAMPAGNA.slice(0, 15).map((d) => d.atto)).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3]);
    expect(CAMPAGNA[CAMPAGNA.length - 1]!.name).toBe('Mais');
    // e la difficoltà misura davvero qualcosa: l'ultimo è ben più duro del primo
    expect(punteggi[punteggi.length - 1]!).toBeGreaterThan(punteggi[0]! * 2);
  });

  it('SSR-CAMP-03: la metrica cresce con nemici più pericolosi e spazio minore', () => {
    const base = parseLevel(CAMPAGNA[0]!);
    const piuNemici: ParsedLevel = { ...base, enemies: [...base.enemies, { kind: 'ghost', col: 4, row: 4 }] };
    expect(difficulty(piuNemici)).toBeGreaterThan(difficulty(base));
    const mansueto = [...ENEMY_KINDS].sort((a, b) => DANGER[a] - DANGER[b])[0]!;
    const soloCamminatori: ParsedLevel = { ...base, enemies: base.enemies.map((e) => ({ ...e, kind: mansueto })) };
    expect(difficulty(soloCamminatori)).toBeLessThanOrEqual(difficulty(base));
    // a parità di nemici, togliendo piattaforme restano meno posti dove stare: schema più duro
    const menoAppigli: ParsedLevel = {
      ...base,
      grid: base.grid.map((r, i) => (i > 1 && i < ROWS - 2 ? `##${'.'.repeat(COLS - 4)}##` : r)),
    };
    expect(standableSpots(menoAppigli.grid).length).toBeLessThan(standableSpots(base.grid).length);
    expect(difficulty(menoAppigli)).toBeGreaterThan(difficulty(base));
  });

  it("SSR-SETTLE-01: nei primi due schemi i nemici scendono in posizione e restano inerti un secondo", () => {
    const s = playing(1);
    const e = s.enemies.find((q) => !ENEMY_SPEC[q.kind].flies)!;
    expect(e.asleep).toBe(T.SETTLE);
    // entrano dall'alto rispetto al punto in cui si fermeranno
    const spawn = s.level.enemies[s.enemies.indexOf(e)]!;
    expect(e.y).toBeLessThan(spawn.row * TILE);
    // il secondo d'attesa parte dall'arrivo sul ripiano: durante la caduta non cala
    let t0 = 0;
    while (!e.grounded && t0 < 200) {
      step(s, NO_INPUT);
      t0 += 1;
    }
    expect(e.asleep).toBe(T.SETTLE - 1); // il tick dell'arrivo conta già
    const x0 = e.x;
    run(s, T.SETTLE - 2);
    expect(e.x).toBe(x0);
    expect(e.asleep).toBe(1);
    run(s, 1);
    expect(e.asleep).toBe(0);
    run(s, 60);
    expect(e.x !== x0 || e.vy !== 0).toBe(true);
  });

  it('SSR-SETTLE-03: dal terzo schema chi cammina parte appena posato, chi vola dopo mezzo secondo', () => {
    const s = playing(livello('Fiore'));
    const camm = s.enemies.filter((q) => !ENEMY_SPEC[q.kind].flies);
    const volo = s.enemies.filter((q) => ENEMY_SPEC[q.kind].flies);
    expect(camm.length).toBeGreaterThan(0);
    expect(volo.length).toBeGreaterThan(0);
    s.player.invuln = 1e9;
    for (let t0 = 0; t0 < 40; t0++) {
      step(s, NO_INPUT);
      for (const e of camm) if (e.grounded) expect(e.asleep, 'posato: già in moto').toBe(0);
    }
    for (const e of camm) expect(e.asleep).toBe(0);
    for (const e of volo) expect(e.asleep).toBe(0);
    // già dal terzo schema, la Chiocciola
    const c = playing(2);
    expect(c.enemies.every((e) => e.sveglia === true && e.asleep === 1)).toBe(true);
    const v = playing(livello('Fiore'));
    run(v, T.SETTLE_VOLO - 1);
    for (const e of v.enemies.filter((q) => ENEMY_SPEC[q.kind].flies)) expect(e.asleep).toBe(1);
  });

  it('SSR-SETTLE-02: durante la fase non feriscono, ma si possono già imbottigliare', () => {
    const s = playing(1);
    const e = s.enemies[0]!;
    e.x = s.player.x;
    e.y = s.player.y;
    s.player.invuln = 0;
    step(s, NO_INPUT);
    expect(s.player.dead).toBe(0); // inerti: nessun danno
    // e una bolla li cattura lo stesso: è la finestra per prepararsi
    const altro = s.enemies[1]!;
    altro.x = WALL_R;
    altro.y = TILE;
    const before = s.enemies.length;
    s.bubbles.push({ id: s.nextId++, x: altro.x, y: altro.y, vx: 64, phase: 'shot', age: 0, trapped: null, squash: 0 });
    step(s, NO_INPUT);
    expect(s.enemies.length).toBe(before - 1);
    expect(s.bubbles.some((b) => b.trapped?.kind === altro.kind)).toBe(true);
  });
});

// ------------------------------------------------------------ selettore di livello (debug)

describe('Selettore di livello', () => {
  it('SSR-SEL-01: si apre solo con i comandi attivi, sulla parte e sullo schema in corso', () => {
    const s = playing();
    devToggleSelect(s);
    expect(s.dev.select).toBe(false);
    devEnable(s, true);
    devGoToLevel(s, 3);
    devToggleSelect(s);
    expect(s.dev.select).toBe(true);
    // Fiore è il quarto schema del prato: parte 0, voce 4 (la voce 0 torna alle parti)
    expect(s.dev.parte).toBe(0);
    expect(s.dev.cursor).toBe(4);
    expect(selectLabel(s, s.dev.cursor)).toBe(`4 ${CAMPAGNA[3]!.name}`);
  });

  it('SSR-SEL-02: col selettore aperto il gioco resta fermo', () => {
    const s = playing();
    devEnable(s, true);
    devToggleSelect(s);
    const snap = (): string => JSON.stringify({ ...s, dev: null, tick: 0, prevInput: null, events: null });
    const before = snap();
    run(s, 30, inp({ left: true })); // niente BOLLA: quella confermerebbe la scelta
    expect(snap()).toBe(before);
  });

  it('SSR-SEL-03: prima la parte, poi lo schema; BOLLA conferma, la prima voce torna alle parti', () => {
    const s = createGame(9);
    startGame(s, 'classic');
    devEnable(s, true);
    devToggleSelect(s);
    expect(s.dev.parte).toBe(0); // si apre sul prato, dove si è
    expect(s.dev.cursor).toBe(1); // su Omaggio
    devMoveCursor(s, -1);
    devConfirmSelect(s); // voce 0: torna alle parti
    expect(s.dev.parte).toBeNull();
    expect(selectTitle(s)).toBe('SCEGLI LA PARTE');
    expect(selectCount(s)).toBe(PARTI_CAMPAGNA.length + 1); // le parti e la palestra
    const tap = (i: Input): void => {
      step(s, i);
      step(s, NO_INPUT); // rilascio: serve un nuovo fronte di pressione
    };
    tap(inp({ right: true })); // acqua
    expect(selectLabel(s, s.dev.cursor)).toBe('ACQUA (10)');
    tap(inp({ fire: true }));
    expect(s.dev.parte).toBe(1);
    expect(s.dev.cursor).toBe(1);
    expect(selectTitle(s)).toBe('ACQUA: SCEGLI LO SCHEMA');
    tap(inp({ left: true })); // < PARTI
    tap(inp({ left: true })); // in tondo: l'ultimo schema dell'acqua
    const acqua = PARTI_CAMPAGNA[1]!.indici;
    expect(s.dev.cursor).toBe(acqua.length);
    step(s, inp({ fire: true }));
    expect(s.dev.select).toBe(false);
    expect(s.levelIndex).toBe(acqua[acqua.length - 1]);
    expect(s.dev.used).toBe(true);
  });

  it('SSR-SEL-04: SALTO e SCUDO saltano di quattro voci', () => {
    const s = createGame(9);
    startGame(s, 'random');
    devEnable(s, true);
    devToggleSelect(s);
    step(s, inp({ shield: true }));
    expect(s.dev.cursor).toBe(4);
    step(s, inp({ jump: true }));
    expect(s.dev.cursor).toBe(0);
  });

  it('SSR-SEL-05: le etichette descrivono le voci di ogni variante; la palestra è l\'ultima parte', () => {
    const s = createGame(9);
    startGame(s, 'classic');
    devEnable(s, true);
    devToggleSelect(s);
    devMoveCursor(s, -1);
    devConfirmSelect(s);
    expect(PARTI_CAMPAGNA.map((p) => selectLabel(s, PARTI_CAMPAGNA.indexOf(p)))).toEqual(
      PARTI_CAMPAGNA.map((p) => `${p.nome} (${p.indici.length})`));
    expect(selectLabel(s, PARTI_CAMPAGNA.length)).toBe(`PALESTRA (${PALESTRE.length})`);
    // la palestra: dentro, Palestra e Scala doppia; si caricano senza toccare la campagna
    devMoveCursor(s, PARTI_CAMPAGNA.length);
    devConfirmSelect(s);
    expect(selectLabel(s, 2)).toBe('Scala doppia');
    devMoveCursor(s, 1);
    devConfirmSelect(s);
    expect(s.level.name).toBe('Scala doppia');
    expect(s.level.palestra).toBe(true);
    startGame(s, 'random');
    expect(selectCount(s)).toBe(24);
    expect(selectLabel(s, 5)).toBe('6 SCHEMA 6');
  });
});

// ------------------------------------------------------------ scudo

describe('Scudo', () => {
  /** Mette un nemico del tipo indicato a `dx` px dal giocatore, alla sua stessa quota. */
  function put(s: GameState, kind: EnemyKind, dx: number, dy = 0): Enemy {
    const e = {
      id: s.nextId++, kind, x: s.player.x + dx * SUB, y: s.player.y + dy * SUB,
      vx: 0, vy: 0, grounded: true, facing: 1 as const, angry: false, timer: 999,
      phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0,
    };
    s.enemies = [e];
    return e;
  }

  it('SSR-SHD-01: 300 ms di durata, una carica per attivazione, poche cariche', () => {
    expect(SHIELD_TICKS).toBe(Math.round(0.3 * TICKS_PER_SEC));
    expect(SHIELD_START).toBeLessThanOrEqual(3);
    const s = sandbox();
    expect(s.player.shields).toBe(SHIELD_START);
    step(s, inp({ shield: true }));
    expect(s.player.shieldTicks).toBe(SHIELD_TICKS); // il decremento parte dal tick successivo
    expect(s.player.shields).toBe(SHIELD_START - 1);
    expect(s.events).toContain('shield');
    // tenere premuto non riattiva: serve un nuovo fronte di pressione
    run(s, SHIELD_TICKS + 4, inp({ shield: true }));
    expect(s.player.shieldTicks).toBe(0);
    expect(s.player.shields).toBe(SHIELD_START - 1);
  });

  it('SSR-SHD-02: finite le cariche non si attiva e lo segnala', () => {
    const s = sandbox();
    s.player.shields = 0;
    step(s, inp({ shield: true }));
    expect(s.player.shieldTicks).toBe(0);
    expect(s.events).toContain('empty');
    expect(s.events).not.toContain('shield');
  });

  it('SSR-SHD-03: respinge i nemici nel raggio, non quelli fuori', () => {
    for (const kind of ENEMY_KINDS) {
      const s = sandbox();
      const near = put(s, kind, 20);
      const far = { ...near, id: 777, x: s.player.x + 90 * SUB };
      s.enemies.push(far);
      const d0 = Math.abs(near.x - s.player.x);
      step(s, inp({ shield: true }));
      expect(near.knock, kind).toBeGreaterThan(0);
      expect(far.knock, kind).toBe(0);
      run(s, 10);
      expect(Math.abs(near.x - s.player.x), kind).toBeGreaterThan(d0);
    }
  });

  it('SSR-SHD-04: mentre è attivo il contatto non uccide, e nemmeno dopo la spinta', () => {
    const s = playing();
    const e = put(s, 'walker', 0);
    step(s, inp({ shield: true }));
    expect(s.player.dead).toBe(0);
    expect(e.knock).toBeGreaterThan(0);
    // il nemico resta innocuo finché la spinta non è esaurita
    for (let t = 0; t < KNOCK_TICKS - 2; t++) {
      e.x = s.player.x;
      e.y = s.player.y;
      step(s, NO_INPUT);
      expect(s.player.dead).toBe(0);
    }
    e.x = s.player.x;
    e.y = s.player.y;
    step(s, NO_INPUT);
    step(s, NO_INPUT);
    expect(s.player.dead).toBeGreaterThan(0); // finita la spinta, torna pericoloso
  });

  it('SSR-SHD-05: lo scudo base non stordisce; quello potenziato sì', () => {
    const base = sandbox();
    const e1 = put(base, 'walker', 20);
    step(base, inp({ shield: true }));
    expect(e1.stun).toBe(0);
    expect(base.events).not.toContain('stun');

    const pot = sandbox();
    pot.player.powers.shield = true;
    const e2 = put(pot, 'walker', 20);
    step(pot, inp({ shield: true }));
    expect(e2.stun).toBe(STUN_TICKS - 1); // un tick di stordimento è già trascorso
    expect(pot.events).toContain('stun');
    const pos = `${e2.x},${e2.y}`;
    run(pot, STUN_TICKS - 2);
    expect(`${e2.x},${e2.y}`).toBe(pos); // fermo per tutto lo stordimento
    run(pot, 20);
    expect(`${e2.x},${e2.y}`).not.toBe(pos); // poi riprende
  });

  it('SSR-SHD-06: devia i semi nel raggio e toglie lo stato incorporeo allo Spettro', () => {
    const s = sandbox();
    s.seeds.push({ id: 1, x: s.player.x + 20 * SUB, y: s.player.y, vx: -SEED_V, age: 0 });
    s.seeds.push({ id: 2, x: s.player.x + 100 * SUB, y: s.player.y, vx: -SEED_V, age: 0 });
    const ghost = put(s, 'ghost', 24);
    ghost.phased = true;
    step(s, inp({ shield: true }));
    expect(s.seeds.map((x) => x.id)).toEqual([2]);
    expect(ghost.phased).toBe(false);
    expect(ghost.knock).toBeGreaterThan(0);
  });

  it('SSR-SHD-07: il power-up SCUDO dà una carica e il potenziamento, perso con la vita', () => {
    const s = playing();
    s.player.shields = 1;
    grab(s, 'scudo');
    expect(s.player.powers.shield).toBe(true);
    expect(s.player.shields).toBe(2);
    // le cariche non superano il massimo
    s.player.shields = SHIELD_MAX;
    grab(s, 'scudo');
    expect(s.player.shields).toBe(SHIELD_MAX);
    // perdendo una vita si perde il potenziamento e le cariche tornano al minimo di partenza
    s.player.shields = 0;
    s.player.invuln = 0;
    const e = put(s, 'walker', 0);
    e.x = s.player.x;
    step(s, NO_INPUT);
    run(s, T.DEATH);
    expect(s.player.powers.shield).toBe(false);
    expect(s.player.shields).toBe(SHIELD_START);
  });

  it('SSR-SHD-08: chi entra nel raggio mentre lo scudo è attivo viene comunque respinto', () => {
    const s = sandbox();
    const e = put(s, 'walker', 90);
    step(s, inp({ shield: true }));
    expect(e.knock).toBe(0);
    e.x = s.player.x + 20 * SUB; // entra dopo l'attivazione
    step(s, inp({ shield: true }));
    expect(e.knock).toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------ modalità sviluppatore

describe('Modalità sviluppatore', () => {
  it('SSR-DEV-01: è spenta di default e i comandi non hanno effetto finché non si attiva', () => {
    const s = playing();
    expect(s.dev.enabled).toBe(false);
    const before = JSON.stringify(s);
    devGoToLevel(s, 3);
    devToggleGod(s);
    devClearEnemies(s);
    devGivePower(s, 'bomba');
    devAddLife(s);
    devRestart(s);
    devSetVariant(s, 'random');
    devCycleFamily(s);
    devCycleLetter(s, 1);
    devTogglePanel(s);
    expect(JSON.stringify(s)).toBe(before);
  });

  it('SSR-DEV-02: attiva, salta al livello scelto e lo carica davvero', () => {
    const s = playing();
    devEnable(s, true);
    devGoToLevel(s, 4);
    expect(s.levelIndex).toBe(4);
    expect(s.level.name).toBe(CAMPAGNA[4]!.name);
    expect(s.enemies.length).toBe(s.level.enemies.length);
    expect(s.mode).toBe('intro');
    // l'indice è limitato all'intervallo valido
    devGoToLevel(s, 99);
    expect(s.levelIndex).toBe(CAMPAGNA.length - 1);
    devGoToLevel(s, -5);
    expect(s.levelIndex).toBe(0);
    devStepLevel(s, 2);
    expect(s.levelIndex).toBe(2);
  });

  it('SSR-DEV-03: dal titolo il salto avvia la partita con vite piene', () => {
    const s = createGame(5);
    devEnable(s, true);
    devGoToLevel(s, 2);
    expect(s.mode).toBe('intro');
    expect(s.levelIndex).toBe(2);
    expect(s.player.lives).toBe(3);
  });

  it('SSR-DEV-04: nella casuale si forza famiglia e lettera dello schema', () => {
    const s = playing();
    devEnable(s, true);
    devSetVariant(s, 'random');
    expect(s.variant).toBe('random');
    devForce(s, { family: 'lettera', letter: 'Q' });
    expect(s.level.name).toBe('Lettera Q');
    devCycleLetter(s, 1);
    expect(s.level.name).toBe('Lettera R');
    devCycleLetter(s, -1);
    expect(s.level.name).toBe('Lettera Q');
    // lo schema forzato resta tale anche cambiando livello
    devStepLevel(s, 1);
    expect(s.level.name).toBe('Lettera Q');
    // le famiglie si scorrono e l'ultimo passo torna all'estrazione normale
    devForce(s, { family: 'arcipelago' });
    expect(s.level.name).toBe('Arcipelago');
    devCycleFamily(s);
    expect(s.dev.forced).toBeNull();
  });

  it('SSR-DEV-05: god mode rende invulnerabile; spegnendolo si torna mortali', () => {
    const s = sveglia(playing());
    devEnable(s, true);
    devToggleGod(s);
    const e = s.enemies[0]!;
    e.x = s.player.x;
    e.y = s.player.y;
    run(s, 10);
    expect(s.player.dead).toBe(0);
    expect(s.player.lives).toBe(3);
    devToggleGod(s);
    const e2 = s.enemies[0]!;
    e2.x = s.player.x;
    e2.y = s.player.y;
    s.player.invuln = 0;
    step(s, NO_INPUT);
    expect(s.player.dead).toBeGreaterThan(0);
  });

  it('SSR-DEV-06: una partita toccata dai comandi non aggiorna il record', () => {
    const s = sveglia(playing());
    devEnable(s, true);
    devGoToLevel(s, 1);
    s.mode = 'play'; // il salto passa dall'intro
    sveglia(s);
    s.score = 9999;
    s.player.lives = 1;
    const e = s.enemies[0]!;
    e.x = s.player.x;
    e.y = s.player.y;
    s.player.invuln = 0;
    step(s, NO_INPUT);
    run(s, T.DEATH);
    expect(s.mode).toBe('gameover');
    expect(s.hiScore).toBe(0);
    // una partita nuova riparte "pulita": il record torna valido
    startGame(s, 'classic');
    expect(s.dev.used).toBe(false);
    s.score = 4242;
    s.player.lives = 1;
    s.mode = 'play';
    sveglia(s);
    s.player.invuln = 0;
    const e2 = s.enemies[0]!;
    e2.x = s.player.x;
    e2.y = s.player.y;
    step(s, NO_INPUT);
    run(s, T.DEATH);
    expect(s.hiScore).toBe(4242);
  });

  it('SSR-DEV-07: svuota nemici, ricarica livello, power-up e vita extra', () => {
    const s = playing(3);
    devEnable(s, true);
    bubble(s, WALL_R, TILE, { kind: 'walker', angry: false });
    devClearEnemies(s);
    expect(s.enemies).toHaveLength(0);
    expect(s.bubbles).toHaveLength(0);
    expect(s.seeds).toHaveLength(0);
    devRestart(s);
    expect(s.enemies.length).toBe(s.level.enemies.length);
    devGivePower(s, 'clessidra');
    expect(s.powerups).toHaveLength(1);
    expect(s.powerups[0]!.kind).toBe('clessidra');
    const lives = s.player.lives;
    devAddLife(s);
    expect(s.player.lives).toBe(lives + 1);
  });

  it('SSR-DEV-08: spegnendo la modalità si azzerano god mode, schema forzato e pannello', () => {
    const s = playing();
    devEnable(s, true);
    devToggleGod(s);
    devTogglePanel(s);
    devSetVariant(s, 'random');
    devForce(s, { family: 'lettera', letter: 'A' });
    devEnable(s, false);
    expect(s.dev).toMatchObject({ enabled: false, panel: false, godMode: false, forced: null });
    const before = JSON.stringify(s.level);
    devGoToLevel(s, 1);
    expect(JSON.stringify(s.level)).toBe(before);
  });

  it('SSR-DEV-12: il pannello di sviluppo è basso, non copre mai le rane, e i suoi tasti non rubano azioni di gioco', () => {
    // tasti: nessuno è di gioco (in nessuno schema predefinito), della pagina o una cifra
    const giocati = new Set(SLOTS.flatMap((sl) => ACTIONS.flatMap((a) => defaultKeys()[sl][a])));
    for (const code of Object.keys(DEV_KEYS)) {
      expect(giocati.has(code), code).toBe(false);
      expect(RESERVED, code).not.toContain(code);
      expect(code.startsWith('Digit'), code).toBe(false);
    }
    // e il pannello li elenca tutti, scritti col font
    const testo = devPanelLines(playing(0)).join(' ');
    for (const nome of ['I GOD', 'E SVUOTA', 'B POWER', 'U VITA', 'Y FAMIGLIA', 'N NOTTE', 'Q PASSO', 'R RICARICA', 'V MODO']) expect(testo).toContain(nome);
    for (const l of devPanelLines(playing(0))) expect(missingGlyphs(l), l).toEqual([]);
    // basso: meno di un quarto del campo
    const campo = VIEW_H - HUD_H;
    // in ogni schema, all'inizio e giocando a caso, le rane restano visibili (anche in due)
    const rng = (n: number): (() => number) => () => ((n = (n * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    let controlli = 0;
    for (let idx = 0; idx < CAMPAGNA.length; idx++) {
      for (const due of [false, true]) {
        const s = due ? coop(idx) : playing(idx);
        devEnable(s, true);
        s.dev.panel = true;
        s.dev.godMode = true;
        const caso = rng(idx * 7 + (due ? 3 : 1));
        let io = NO_INPUT;
        for (let t = 0; t < 600; t++) {
          if (t % 20 === 0) io = { left: caso() < 0.3, right: caso() > 0.7, jump: caso() < 0.3, fire: caso() < 0.2, shield: false };
          step(s, io, due ? { ...io, left: io.right, right: io.left } : NO_INPUT);
          if (t % 10 !== 0) continue;
          const r = devPanelRect(s, VIEW_W, VIEW_H, HUD_H);
          expect(r.h).toBeLessThan(campo / 4);
          for (const p of players(s)) {
            const y0 = HUD_H + p.y / SUB;
            const y1 = y0 + ENT / SUB;
            const coperta = y1 > r.y && y0 < r.y + r.h && p.y >= 0 && p.y + ENT <= ROWS * TILE;
            expect(coperta, `${CAMPAGNA[idx]!.name}${due ? ' in due' : ''} tick ${t}: rana a y ${y0}, pannello ${r.y}-${r.y + r.h}`).toBe(false);
            controlli++;
          }
        }
      }
    }
    expect(controlli).toBeGreaterThan(3000);
    // il renderer disegna il pannello proprio lì
    const s = playing(livello('Omaggio'));
    devEnable(s, true);
    s.dev.panel = true;
    const r = devPanelRect(s, VIEW_W, VIEW_H, HUD_H);
    const reg = registratore();
    new Renderer(reg.ctx, telaFinta()).draw(s, false);
    expect(reg.log).toContain(`fillRect(${r.x.toFixed(2)},${r.y.toFixed(2)},${r.w.toFixed(2)},${r.h.toFixed(2)})`);
    // rana in basso: pannello in alto; rana in alto: in basso
    s.player.y = 22 * TILE;
    expect(devPanelRect(s, VIEW_W, VIEW_H, HUD_H).y).toBe(HUD_H + 2);
    s.player.y = 2 * TILE;
    expect(devPanelRect(s, VIEW_W, VIEW_H, HUD_H).y).toBeGreaterThan(HUD_H + campo / 2);
  });

  it('SSR-DEV-09: con i comandi spenti la simulazione è identica a prima', () => {
    const scripted = (): string => {
      const s = createGame(77);
      for (let t = 0; t < 1200; t++) {
        step(s, inp({ right: (t >> 5) % 2 === 0, jump: t % 37 < 2, fire: t % 13 === 0 }));
      }
      return JSON.stringify({ ...s, dev: null });
    };
    const a = scripted();
    const s = createGame(77);
    devEnable(s, true);
    devEnable(s, false);
    for (let t = 0; t < 1200; t++) {
      step(s, inp({ right: (t >> 5) % 2 === 0, jump: t % 37 < 2, fire: t % 13 === 0 }));
    }
    expect(JSON.stringify({ ...s, dev: null })).toBe(a);
  });
});

// ------------------------------------------------------------ backend grafico Matrix

/** Contesto 2D finto che registra ogni chiamata: basta a verificare cosa viene disegnato. */
function registratore(): { ctx: CanvasRenderingContext2D; testi: string[]; log: string[] } {
  const testi: string[] = [];
  const log: string[] = [];
  const stato: Record<string, unknown> = {};
  const ctx = new Proxy(stato, {
    get(t, k) {
      if (typeof k !== 'string') return undefined;
      if (k in t) return t[k];
      return (...args: unknown[]) => {
        log.push(`${k}(${args.map((a) => (typeof a === 'number' ? a.toFixed(2) : typeof a === 'string' ? a : '·')).join(',')})`);
        if (k === 'fillText' && typeof args[0] === 'string') testi.push(args[0]);
        // le sfumature sono oggetti: il browser le restituisce, il finto deve fare altrettanto
        if (k === 'createRadialGradient' || k === 'createLinearGradient') return { addColorStop: () => undefined };
        return undefined;
      };
    },
    set(t, k, v) {
      if (typeof k === 'string') {
        t[k] = v;
        log.push(`${k}=${String(v)}`);
      }
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, testi, log };
}

/** Tela finta per le cache dei livelli: il suo contesto registra nello stesso modo. */
function telaFinta(): () => HTMLCanvasElement {
  return () => ({ width: 0, height: 0, getContext: () => registratore().ctx } as unknown as HTMLCanvasElement);
}

/** Stato con almeno un'entità di ogni tipo, per vedere che il backend le disegni tutte. */
function statoCompleto(): GameState {
  const s = playing(livello('Scaffali'));
  sveglia(s);
  s.enemies = ENEMY_KINDS.map((kind, i) => ({
    id: 100 + i, kind, x: (4 + i * 3) * TILE, y: 10 * TILE, vx: 0, vy: 0, grounded: true,
    facing: 1 as const, angry: i % 2 === 0, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0,
  }));
  s.items = ITEM_KINDS.map((kind, i) => ({ id: 200 + i, kind, value: 100, age: 0, x: (4 + i * 4) * TILE, y: 15 * TILE, vx: 0, vy: 0, grounded: true }));
  s.powerups = POWER_KINDS.map((kind, i) => ({ id: 300 + i, kind, age: 0, x: (3 + i * 3) * TILE, y: 18 * TILE, vx: 0, vy: 0, grounded: true }));
  s.bubbles = [
    { id: 400, x: 6 * TILE, y: 4 * TILE, vx: 0, phase: 'float', age: 0, trapped: null, squash: 0 },
    { id: 401, x: 12 * TILE, y: 4 * TILE, vx: 0, phase: 'float', age: 0, trapped: { kind: 'ghost', angry: false }, squash: 0 },
  ];
  s.seeds = [{ id: 500, x: 20 * TILE, y: 12 * TILE, vx: 0, age: 0 }];
  s.waterBubbles = [{ id: 600, x: 22 * TILE, y: 8 * TILE, age: 0, dir: -1 }];
  s.water = [{ id: 700, dir: 1, life: 100, x: 8 * TILE, y: 20 * TILE, vx: 0, vy: 0, grounded: true }];
  s.storm = { x: 24 * TILE, y: 3 * TILE };
  s.popups = [{ x: 10 * TILE, y: 10 * TILE, text: '1000', ttl: 20 }];
  return s;
}

describe('Grafica Matrix', () => {
  it('SSR-GFX-01: tabelle esaustive e ben formate: art 2×2, un glifo per oggetto e power-up', () => {
    for (const k of ENEMY_KINDS) {
      const a = ENEMY_ART[k];
      expect(a, k).toHaveLength(2);
      for (const riga of a) expect([...riga], `${k}: ${riga}`).toHaveLength(2);
    }
    for (const a of [PLAYER_ART, STORM_ART]) for (const riga of a) expect([...riga]).toHaveLength(2);
    for (const k of ITEM_KINDS) expect([...ITEM_GLYPH[k]], k).toHaveLength(1);
    for (const k of POWER_KINDS) expect([...POWER_GLYPH[k]], k).toHaveLength(1);
    // nemici distinguibili: nessuna coppia con la stessa ASCII art
    const firme = ENEMY_KINDS.map((k) => ENEMY_ART[k].join('/'));
    expect(new Set(firme).size).toBe(firme.length);
  });

  it('SSR-GFX-02: disegna ogni entità e non modifica mai lo stato', () => {
    const s = statoCompleto();
    const prima = JSON.stringify(s);
    const { ctx, testi } = registratore();
    new MatrixRenderer(ctx, telaFinta()).draw(s, false);
    expect(JSON.stringify(s)).toBe(prima);
    const tutto = testi.join('');
    for (const k of ENEMY_KINDS) for (const riga of ENEMY_ART[k]) for (const ch of riga) expect(tutto, `${k} '${ch}'`).toContain(ch);
    for (const k of ITEM_KINDS) expect(tutto, k).toContain(ITEM_GLYPH[k]);
    for (const k of POWER_KINDS) expect(tutto, k).toContain(POWER_GLYPH[k]);
    for (const ch of [...PLAYER_ART.join(''), ...STORM_ART.join(''), '•', '≈', 'O', '~']) expect(tutto, `'${ch}'`).toContain(ch);
    expect(testi).toContain('1000'); // i popup dei punti
  });

  it('SSR-GFX-03: disegno deterministico, senza casualità propria', () => {
    const s = statoCompleto();
    const a = registratore();
    const b = registratore();
    new MatrixRenderer(a.ctx, telaFinta()).draw(s, false);
    new MatrixRenderer(b.ctx, telaFinta()).draw(s, false);
    expect(a.log).toEqual(b.log);
    // la pioggia cambia col tempo ma è una funzione pura di colonna, riga e tick
    expect(rainGlyph(3, 5, 160)).toBe(rainGlyph(3, 5, 160));
    const diversi = new Set(Array.from({ length: 40 }, (_, i) => rainGlyph(i, 2, 64)));
    expect(diversi.size).toBeGreaterThan(10);
    // nel codice, non nei commenti (l'intestazione dice proprio che non lo usa)
    const sorgente = readFileSync(resolve(__dirname, '../render/matrix.ts'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    expect(sorgente).not.toMatch(/Math\.random/);
  });

  it('SSR-GFX-04: stessi schemi — lo stato di gioco è identico con qualunque grafica', () => {
    // la simulazione non sa quale backend la disegna: due partite con gli stessi input coincidono
    const partita = (disegna: (s: GameState) => void): string => {
      const s = createGame(99);
      for (let t = 0; t < 900; t++) {
        step(s, inp({ right: (t >> 5) % 2 === 0, jump: t % 37 < 2, fire: t % 13 === 0 }));
        if (t % 30 === 0) disegna(s);
      }
      return JSON.stringify(s);
    };
    const pixel = partita(() => undefined);
    const matrix = partita((s) => new MatrixRenderer(registratore().ctx, telaFinta()).draw(s, false));
    expect(matrix).toBe(pixel);
  });
});

// ------------------------------------------------------------ notte

describe('Notte', () => {
  /** Schema di prova in gioco, con la notte accesa. */
  function notturno(): GameState {
    const s = sandbox();
    s.level = { ...s.level, notte: true };
    return s;
  }

  it('SSR-NIGHT-01: di giorno nessuna luce; di notte la rana ha luce costante e ogni bolla la sua', () => {
    const giorno = sandbox();
    bubble(giorno, 10 * TILE, 8 * TILE);
    expect(nightLights(giorno)).toEqual([]);
    const s = notturno();
    const r0 = nightLights(s)[0]!.r;
    s.tick += 5000; // la luce della rana non si consuma col tempo
    const r1 = nightLights(s)[0]!.r;
    for (const r of [r0, r1]) {
      expect(r).toBeGreaterThanOrEqual(PLAYER_LIGHT - 2);
      expect(r).toBeLessThanOrEqual(PLAYER_LIGHT + 2);
    }
    bubble(s, 10 * TILE, 8 * TILE);
    expect(nightLights(s)).toHaveLength(2);
  });

  it('SSR-NIGHT-02: la luce di una bolla si spegne man mano che la bolla invecchia', () => {
    const s = notturno();
    const b = bubble(s, 10 * TILE, 8 * TILE);
    const raggi: number[] = [];
    for (const eta of [0, 150, 300, 450, 590]) {
      b.age = eta;
      raggi.push(nightLights(s)[1]?.r ?? 0);
    }
    for (let i = 1; i < raggi.length; i++) expect(raggi[i]!, `età ${i}`).toBeLessThan(raggi[i - 1]!);
    expect(raggi[0]).toBeCloseTo(BUBBLE_LIGHT, 5);
    b.age = T.BUBBLE_LIFE;
    expect(nightLights(s)).toHaveLength(1); // spenta del tutto: resta solo la rana
    // con un nemico dentro si spegne verso la fuga: il Chicco, che scappa prima, si spegne prima
    const chicco = bubble(s, 14 * TILE, 8 * TILE, { kind: 'popper', angry: false });
    const molla = bubble(s, 18 * TILE, 8 * TILE, { kind: 'walker', angry: false });
    chicco.age = 120;
    molla.age = 120;
    expect(bubbleLife(chicco)).toBeLessThan(bubbleLife(molla));
  });

  it('SSR-NIGHT-03: la notte è solo grafica: la partita è identica di giorno e di notte', () => {
    const partita = (notte: boolean): string => {
      const s = createGame(55);
      startGame(s, 'classic');
      loadLevel(s, livello('Camere'));
      if (!notte) s.level = { ...s.level, notte: false };
      for (let t = 0; t < 900; t++) {
        step(s, inp({ right: (t >> 5) % 2 === 0, jump: t % 37 < 2, fire: t % 13 === 0 }));
        if (t % 30 === 0) new MatrixRenderer(registratore().ctx, telaFinta()).draw(s, false);
      }
      return JSON.stringify({ ...s, level: { ...s.level, notte: null }, rooms: null });
    };
    expect(partita(true)).toBe(partita(false));
  });

  it('SSR-NIGHT-04: il backend Matrix stende il buio e apre un foro per ogni luce', () => {
    const s = notturno();
    bubble(s, 10 * TILE, 8 * TILE);
    bubble(s, 16 * TILE, 8 * TILE);
    const tele: string[][] = [];
    const fabbrica = (): HTMLCanvasElement => {
      const r = registratore();
      tele.push(r.log);
      return { width: 0, height: 0, getContext: () => r.ctx } as unknown as HTMLCanvasElement;
    };
    new MatrixRenderer(registratore().ctx, fabbrica).draw(s, false);
    // la tela del buio è quella in cui si sottrae luce
    const velo = tele.find((l) => l.includes('globalCompositeOperation=destination-out'));
    expect(velo, 'tela del buio').toBeDefined();
    const dopo = velo!.slice(velo!.indexOf('globalCompositeOperation=destination-out'));
    expect(dopo.filter((c) => c.startsWith('arc(')).length).toBe(nightLights(s).length);
  });

  it('SSR-NIGHT-05: alcuni schemi della campagna sono notturni, e la notte pesa sulla difficoltà', () => {
    const notturni = SCHEMI.filter((d) => d.notte);
    expect(notturni.length).toBeGreaterThanOrEqual(3);
    for (const def of notturni) {
      expect(difficultyOf(def) - difficultyOf({ ...def, notte: false })).toBeCloseTo(NIGHT_DIFFICULTY, 5);
    }
    // nella casuale è notte uno schema ogni cinque
    const s = createGame(8);
    startGame(s, 'random');
    loadLevel(s, 4);
    expect(s.level.notte).toBe(true);
    loadLevel(s, 5);
    expect(s.level.notte).toBe(false);
  });

  it('SSR-NIGHT-06: coi comandi di sviluppo N accende e spegne la notte, in tutte le stanze', () => {
    const s = playing(livello('Tre stanze'));
    devToggleNight(s);
    expect(s.level.notte).toBe(false); // comandi spenti
    devEnable(s, true);
    devToggleNight(s);
    expect(s.level.notte).toBe(true);
    expect(s.rooms.every((r) => r.level.notte)).toBe(true);
    devToggleNight(s);
    expect(s.level.notte).toBe(false);
  });
});

// ------------------------------------------------------------ determinismo e architettura

describe('Determinismo e architettura', () => {
  function scripted(seed: number): string {
    const s = createGame(seed);
    for (let t = 0; t < 4000; t++) {
      const ph = (t >> 5) % 6;
      step(s, inp({ left: ph === 1 || ph === 4, right: ph === 2, jump: t % 47 < 3, fire: t % 11 === 0 }));
    }
    return JSON.stringify(s);
  }

  it('SSR-DET-01: stesso seed + stessi input = stesso stato, bit per bit', () => {
    expect(scripted(42)).toBe(scripted(42));
    expect(scripted(42)).not.toBe(scripted(43));
  });

  it('SSR-DET-02: le posizioni della simulazione sono sempre intere', () => {
    const s = playing(3, 5);
    s.player.invuln = 1e9;
    for (let t = 0; t < 1500; t++) {
      step(s, inp({ fire: t % 9 === 0, jump: t % 40 < 2, right: (t >> 6) % 2 === 0, left: (t >> 6) % 2 === 1 }));
      for (const b of [s.player, ...s.enemies, ...s.bubbles, ...s.items]) {
        expect(Number.isInteger(b.x) && Number.isInteger(b.y)).toBe(true);
      }
    }
  });

  it('SR-ARC-01: game/ non dipende da render/, audio/ né dal DOM', () => {
    const dir = resolve(__dirname, '../game');
    for (const f of readdirSync(dir)) {
      const src = readFileSync(resolve(dir, f), 'utf8');
      expect(src, f).not.toMatch(/from\s+['"]\.\.\/(render|audio|input)/);
      expect(src, f).not.toMatch(/\b(window|document|navigator)\./);
    }
  });
});

// ------------------------------------------------------------ asset procedurali

// ------------------------------------------------------------ font a pixel

/** Tutte le schermate che mostrano scritte, ciascuna nel caso più affollato. */
function galleria(): { nome: string; s: GameState; paused: boolean }[] {
  const out: { nome: string; s: GameState; paused: boolean }[] = [];
  const add = (nome: string, s: GameState, paused = false): void => void out.push({ nome, s, paused });
  for (const [titolo, menu] of [['attesa', 'classic'], ['menu', 'classic'], ['opzioni', 'classic'], ['opzioni', 'random']] as const) {
    const s = createGame(3);
    s.titolo = titolo;
    s.menu = menu;
    s.tick = 32; // la scritta lampeggiante è accesa
    add(`titolo ${titolo} ${menu}`, s);
  }
  const titoloDev = createGame(3);
  devEnable(titoloDev, true);
  add('titolo dev', titoloDev);
  CAMPAGNA.forEach((_, i) => {
    const s = createGame(1);
    startGame(s);
    loadLevel(s, i);
    s.loop = 3;
    add(`intro ${i + 1}`, s);
  });
  const gym = playing();
  devEnable(gym, true);
  devGoToGym(gym);
  add('intro palestra', gym);
  const affollato = playing(livello('Tre stanze'));
  devEnable(affollato, true);
  affollato.score = 999_999;
  affollato.hiScore = 999_999;
  affollato.player.lives = MAX_LIVES;
  affollato.player.shields = SHIELD_MAX;
  affollato.player.powers = { ...affollato.player.powers, speed: true, range: true, rapid: true, shield: true };
  add('hud pieno', affollato);
  const popup = playing();
  popup.popups = [
    { x: 0, y: 10 * TILE, text: '8000', ttl: 20 },
    { x: (COLS - 2) * TILE, y: 5 * TILE, text: '+1 VITA!', ttl: 20 },
  ];
  add('popup ai bordi', popup);
  const pausa = playing();
  add('pausa', pausa, true);
  for (const mode of ['clear', 'gameover', 'victory'] as const) {
    const s = playing();
    s.mode = mode;
    s.modeTimer = T.VICTORY_LOCK + 1;
    s.tick = 32;
    s.score = 999_999;
    s.loop = 8;
    add(mode, s);
  }
  // cooperativa: titolo con la riga dei giocatori, HUD pieno dei due, invito a rientrare, fine partita
  for (const titolo of ['attesa', 'menu'] as const) {
    const t = createGame(3);
    t.allow2P = true;
    t.titolo = titolo;
    t.menuVoce = 1;
    t.tick = 32;
    add(`titolo 2P ${titolo}`, t);
  }
  const due = coop(livello('Tre stanze'));
  devEnable(due, true);
  for (const p of players(due)) {
    p.lives = MAX_LIVES;
    p.shields = SHIELD_MAX;
    p.powers = { ...p.powers, speed: true, range: true, rapid: true, shield: true };
  }
  due.score = 999_999;
  due.score2 = 999_999;
  add('hud pieno 2P', due);
  const fuori = coop();
  fuori.player.lives = 0;
  fuori.player2!.lives = 4;
  fuori.tick = 32;
  add('rientro 1UP', fuori);
  const fine = coop();
  fine.mode = 'gameover';
  fine.score = 999_999;
  fine.score2 = 999_999;
  add('gameover 2P', fine);
  for (const v of ['classic', 'random'] as const) {
    const pan = playing();
    devEnable(pan, true);
    devSetVariant(pan, v);
    pan.mode = 'play';
    pan.popups = [];
    devTogglePanel(pan);
    add(`pannello ${v}`, pan);
    const sel = playing();
    devEnable(sel, true);
    devSetVariant(sel, v);
    devToggleSelect(sel);
    add(`elenco ${v}`, sel);
  }
  return out;
}

function disegnaTesti(s: GameState, paused: boolean): { testi: DrawnText[]; log: string[] } {
  const { ctx, log } = registratore();
  const r = new Renderer(ctx, telaFinta());
  r.textLog = [];
  r.draw(s, paused);
  return { testi: r.textLog, log };
}

function siToccano(a: DrawnText, b: DrawnText): boolean {
  // una cornice (riquadro senza testo fuori dall'HUD) può contenere per intero la sua scritta
  const dentro = (c: DrawnText, t: DrawnText): boolean => c.text === '' && c.zone === 'testo' && t.text !== ''
    && t.x >= c.x && t.y >= c.y && t.x + t.w <= c.x + c.w && t.y + t.h <= c.y + c.h;
  if (dentro(a, b) || dentro(b, a)) return false;
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

describe('Font a pixel', () => {
  it('SSR-FONT-01: glifi 5×7 ben formati, tutti diversi, lettere uguali agli schemi a lettera', () => {
    for (const [ch, g] of Object.entries(GLYPHS)) {
      expect(g, ch).toHaveLength(GLYPH_H);
      for (const riga of g) expect(riga, `${ch}: ${riga}`).toMatch(/^[#.]{5}$/);
      if (ch !== ' ') expect(g.join('').includes('#'), ch).toBe(true);
    }
    expect(GLYPH_W).toBe(5);
    expect(ADVANCE).toBe(6);
    // nessuna coppia di caratteri disegnata uguale: O e 0, I e 1, S e 5 si distinguono
    const firme = Object.entries(GLYPHS).map(([, g]) => g.join('/'));
    expect(new Set(firme).size).toBe(firme.length);
    // il font riusa le lettere degli schemi; fa eccezione solo la V, appuntita per non sembrare una U
    for (const ch of ALPHABET) if (ch !== 'V') expect(GLYPHS[ch], ch).toEqual(LETTERS[ch]);
    expect(GLYPHS.V).not.toEqual(GLYPHS.U);
    // la V del font si stringe già da metà altezza: le ultime quattro righe non toccano i bordi
    for (const riga of GLYPHS.V!.slice(3)) expect(riga[0] === '.' && riga[4] === '.', riga).toBe(true);
    for (const ch of '0123456789!?.,:;-+/<>()\'"=%*◀▶↻▦♪×') expect(GLYPHS[ch], ch).toBeDefined();
  });

  it('SSR-FONT-02: maiuscolo, accenti all\'italiana d\'epoca, ignoti come ?, misure e corse esatte', () => {
    expect(normalize('più già')).toBe("PIU' GIA'");
    expect(normalize('a€b')).toBe('A?B');
    expect(missingGlyphs('ciao € ü')).toEqual(['€', 'Ü']);
    expect(missingGlyphs("Modalità: più 1/2!")).toEqual([]);
    expect(measure('', 3)).toBe(0);
    expect(measure('A', 1)).toBe(5);
    expect(measure('AB', 2)).toBe(22);
    expect(measure('più', 1)).toBe(measure("PIU'", 1));
    // le corse coprono esattamente i pixel accesi dei glifi, senza uscire dalla loro cella
    for (const t of ['SAPONELLA', '0123456789', "PIU'!?", '◀ ▶ ↻']) {
      const r = runs(t);
      const accesi = [...normalize(t)].reduce((n, ch) => n + (GLYPHS[ch] ?? []).join('').split('#').length - 1, 0);
      expect(r.reduce((n, x) => n + x.w, 0), t).toBe(accesi);
      for (const x of r) {
        expect(x.w).toBeGreaterThan(0);
        expect(Math.floor(x.x / ADVANCE)).toBe(Math.floor((x.x + x.w - 1) / ADVANCE));
        expect(x.x % ADVANCE + x.w).toBeLessThanOrEqual(GLYPH_W);
      }
    }
    expect(bestScale('SAPONELLA', 256, 4)).toBe(4);
    expect(bestScale('SAPONELLA', 100, 4)).toBe(1);
    expect(bestScale('SAPONELLA', 106, 4)).toBe(2);
    expect(measure(fitText('NOTTE DEGLI SPETTRI', 60, 1), 1)).toBeLessThanOrEqual(60);
    expect(fitText('NOTTE DEGLI SPETTRI', 60, 1)).toBe('NOTTE DEG.');
    expect(fitText('CORTO', 60, 1)).toBe('CORTO');
  });

  it('SSR-FONT-03: solo rettangoli pieni a coordinate intere, con ombra; mai il font del sistema', () => {
    for (const [x, align] of [[128, 'center'], [7, 'left'], [250, 'right'], [100.5, 'center']] as const) {
      for (const scale of [1, 2, 3]) {
        const { ctx, log } = registratore();
        drawPixelText(ctx, 'Ab9!', x, 50.5, scale, '#fff', align);
        const rect = log.filter((l) => l.startsWith('fillRect('));
        expect(rect.length).toBe(runs('Ab9!').length * 2); // glifo + ombra
        for (const l of rect) expect(l, l).toMatch(/^fillRect\((-?\d+\.00,){3}-?\d+\.00\)$/);
        expect(log.some((l) => /Text|font=/.test(l))).toBe(false);
        // l'ombra sta un pixel del glifo in basso a destra e si disegna prima del testo
        expect(log.indexOf('fillStyle=#0b0820')).toBeLessThan(log.indexOf('fillStyle=#fff'));
        const n = runs('Ab9!').length;
        const num = (l: string): number[] => l.slice(9, -1).split(',').map(Number);
        for (let i = 0; i < n; i++) {
          const [ox, oy, ow, oh] = num(rect[i]!);
          const [gx, gy, gw, gh] = num(rect[n + i]!);
          expect([ox! - gx!, oy! - gy!, ow, oh]).toEqual([scale, scale, gw, gh]);
        }
      }
    }
    const b = textBox('AB', 128, 50, 2, 'center');
    expect(b).toEqual({ x: 117, y: 43, w: 22, h: 14 });
    expect(textBox('AB', 10, 50, 1, 'right').x).toBe(-1);
    // il renderer a pixel non usa più testo vettoriale in nessuna schermata
    for (const { nome, s, paused } of galleria()) {
      const { log } = disegnaTesti(s, paused);
      expect(log.filter((l) => /^(fill|stroke)Text\(|^font=/.test(l)), nome).toEqual([]);
    }
  });

  it('SSR-FONT-04: ogni scritta di ogni schermata sta nello schermo, ha i suoi glifi e non ne copre altre', () => {
    let quante = 0;
    for (const { nome, s, paused } of galleria()) {
      const { testi } = disegnaTesti(s, paused);
      expect(testi.length, nome).toBeGreaterThan(0);
      for (const t of testi) {
        quante++;
        const dove = `${nome}: '${t.text}' @${t.x},${t.y} ${t.w}×${t.h}`;
        expect(missingGlyphs(t.text), dove).toEqual([]);
        expect(t.x, dove).toBeGreaterThanOrEqual(0);
        expect(t.x + t.w, dove).toBeLessThanOrEqual(VIEW_W);
        expect(t.y, dove).toBeGreaterThanOrEqual(0);
        expect(t.y + t.h, dove).toBeLessThanOrEqual(VIEW_H);
        if (t.zone === 'hud') expect(t.y + t.h, dove).toBeLessThanOrEqual(HUD_H);
        else expect(t.y, dove).toBeGreaterThanOrEqual(HUD_H);
      }
      const fissi = testi.filter((t) => t.zone !== 'popup');
      for (let i = 0; i < fissi.length; i++) {
        for (let j = i + 1; j < fissi.length; j++) {
          const a = fissi[i]!;
          const b = fissi[j]!;
          expect(siToccano(a, b), `${nome}: '${a.text}' @${a.x},${a.y} copre '${b.text}' @${b.x},${b.y}`).toBe(false);
        }
      }
    }
    expect(quante).toBeGreaterThan(200);
  });

  it('SSR-FONT-05: HUD da sala giochi su due righe, con i valori più larghi possibili', () => {
    const s = galleria().find((g) => g.nome === 'hud pieno')!.s;
    const hud = disegnaTesti(s, false).testi.filter((t) => t.zone === 'hud');
    const testi = hud.map((t) => t.text).filter(Boolean);
    expect(testi).toEqual(expect.arrayContaining(['1UP', '999999', 'DEV']));
    // etichette sulla prima riga, numeri sulla seconda
    for (const t of hud.filter((h) => /^\d{6}$/.test(h.text))) expect(t.y).toBe(9);
    for (const t of hud.filter((h) => h.text === '1UP')) expect(t.y).toBe(1);
    // vite (max 5 mostrate), scudi e poteri: tutte le icone ci sono
    const icone = hud.filter((h) => h.text === '');
    expect(icone).toHaveLength(5 + SHIELD_MAX + 3);
  });

  it('SSR-FONT-06: etichette dei pulsanti come SVG a pixel netti, accessibili', () => {
    const svg = pixelSvg('◀ LIV');
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).toContain(`viewBox="0 0 ${measure('◀ LIV', 1)} 7"`);
    expect(svg).toContain('aria-hidden="true"');
    expect((svg.match(/<rect /g) ?? []).length).toBe(runs('◀ LIV').length);
  });
});

// ------------------------------------------------------------ tasti

describe('Comandi', () => {
  const padFinto = (index: number, premuti: number[] = [], x = 0, id = `Pad ${index} (STANDARD GAMEPAD Vendor: 045e)`): PadLike => ({
    index, id, connected: true, axes: [x, 0, 0, 0],
    buttons: Array.from({ length: 17 }, (_, b) => ({ pressed: premuti.includes(b), value: premuti.includes(b) ? 1 : 0 })),
  });

  it('SSR-INPUT-01: le tabelle predefinite sono dati, identici a quelli della SPEC; da soli i due schemi sono attivi insieme', () => {
    const spec = readFileSync(resolve(__dirname, '../../SPEC.md'), 'utf8');
    const blocco = (nome: string): string => {
      const m = new RegExp(`<!-- ${nome} -->\\n([\\s\\S]*?)\\n<!-- /${nome} -->`).exec(spec);
      return m?.[1] ?? '';
    };
    expect(blocco('tabella-tasti')).toBe(specTable());
    expect(blocco('tabella-pad')).toBe(padSpecTable());
    const k = defaultKeys();
    expect(problems(k)).toEqual([]);
    expect(padProblems(defaultPad())).toEqual([]);
    // mai modificatori: sono scorciatoie del browser (Ctrl+W chiude la scheda)
    for (const sl of SLOTS) for (const a of ACTIONS) for (const c of k[sl][a]) expect(RESERVED, `${sl}.${a}`).not.toContain(c);
    for (const m of ['ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight']) expect(RESERVED).toContain(m);
    // classico: frecce + Z/X; mancino: A/D + K/L; ↑ e W saltano anche
    expect([k.classico.left, k.classico.right, k.classico.jump, k.classico.fire]).toEqual([['ArrowLeft'], ['ArrowRight'], ['KeyZ', 'ArrowUp'], ['KeyX']]);
    expect([k.mancino.left, k.mancino.right, k.mancino.jump, k.mancino.fire]).toEqual([['KeyA'], ['KeyD'], ['KeyK', 'KeyW'], ['KeyL']]);
    // in due le mani restano lontane: 1UP A D F G, 2UP frecce . e "-" (Slash)
    expect([k.p1.left, k.p1.right, k.p1.jump, k.p1.fire]).toEqual([['KeyA'], ['KeyD'], ['KeyF', 'KeyW'], ['KeyG']]);
    expect([k.p2.left, k.p2.right, k.p2.jump, k.p2.fire]).toEqual([['ArrowLeft'], ['ArrowRight'], ['Period', 'ArrowUp'], ['Slash']]);
    expect(defaultControls().solo).toEqual({ classico: true, mancino: true });
    // nessun tastierino numerico nei predefiniti: molti portatili non ce l'hanno
    for (const sl of SLOTS) for (const a of ACTIONS) for (const c of k[sl][a]) expect(c.startsWith('Numpad')).toBe(false);
    // pad: croce o levetta, A salta, X o B bolla, Start pausa
    const p = defaultPad()[0];
    expect([p.left, p.right, p.jump, p.fire, p.pause]).toEqual([[14], [15], [0], [2, 1], [9]]);
  });

  it('SSR-INPUT-02: un tasto libero si assegna; uno già usato è un conflitto che si risolve scambiando o annullando', () => {
    const k = defaultKeys();
    const libero = assegna(k, 'classico', 'fire', 1, 'KeyV');
    expect(libero.kind === 'ok' && libero.cfg.classico.fire).toEqual(['KeyX', 'KeyV']);
    expect(k.classico.fire).toEqual(['KeyX']); // l'originale non cambia
    // dentro la stessa azione si scambiano di posto, senza conflitto
    const stesso = assegna(k, 'classico', 'jump', 0, 'ArrowUp');
    expect(stesso.kind === 'ok' && stesso.cfg.classico.jump).toEqual(['ArrowUp', 'KeyZ']);
    // conflitto con l'altro schema dello stesso gruppo: lo scambio dà a ciascuno il tasto dell'altro
    const c = assegna(k, 'classico', 'jump', 0, 'KeyK');
    expect(c.kind).toBe('conflitto');
    if (c.kind !== 'conflitto') return;
    expect(c.con).toEqual({ slot: 'mancino', action: 'jump', index: 0 });
    expect(c.scambio!.classico.jump).toEqual(['KeyK', 'ArrowUp']);
    expect(c.scambio!.mancino.jump).toEqual(['KeyZ', 'KeyW']);
    expect(problems(c.scambio!)).toEqual([]);
    // fra 1UP e 2UP vale lo stesso
    const d = assegna(k, 'p1', 'fire', 0, 'Slash');
    expect(d.kind === 'conflitto' && d.scambio!.p2.fire).toEqual(['KeyG']);
    // aggiunto come secondo a chi ne ha uno solo: l'altro resterebbe muto, niente scambio possibile
    const muto = assegna(k, 'classico', 'fire', 1, 'KeyL');
    expect(muto.kind === 'conflitto' && muto.scambio).toBeNull();
    // schemi di gruppi diversi possono condividere tasti (da soli e in due non giocano insieme)
    expect(assegna(k, 'p1', 'fire', 1, 'KeyX').kind).toBe('ok');
    // riservati, modificatori e posti inesistenti: rifiutati
    for (const r of RESERVED) expect(assegna(k, 'classico', 'jump', 0, r).kind, r).toBe('rifiutato');
    expect(assegna(k, 'classico', 'jump', 2, 'KeyQ').kind).toBe('rifiutato');
    expect(assegna(k, 'classico', 'fire', 2, 'KeyQ').kind).toBe('rifiutato');
    // il secondo tasto si toglie, il primo no
    expect(unbind(k, 'classico', 'jump', 1).classico.jump).toEqual(['KeyZ']);
    expect(unbind(unbind(k, 'classico', 'jump', 1), 'classico', 'jump', 0).classico.jump).toEqual(['KeyZ']);
  });

  it('SSR-INPUT-03: si salva tutto (tasti, schemi attivi, pad, touch) con una versione; altra versione o dati rovinati: predefiniti', () => {
    const d = defaultControls();
    const r = assegna(d.keys, 'mancino', 'fire', 0, 'KeyU');
    const mia: Controls = { ...d, keys: r.kind === 'ok' ? r.cfg : d.keys, solo: { classico: false, mancino: true } };
    mia.touch = { mirror: true, size: 1.2, offsets: { ...d.touch.offsets, jump: { x: 0.1, y: -0.2 } } };
    expect(loadControls(saveControls(mia))).toEqual(mia);
    expect(JSON.parse(saveControls(mia)).version).toBe(CONTROLS_VERSION);
    expect(loadControls(null)).toEqual(d);
    expect(loadControls('{non json')).toEqual(d);
    // la v1 (con Ctrl alla bolla) non si migra: riparte dai predefiniti
    expect(loadControls(JSON.stringify({ solo: { left: ['ArrowLeft'] } }))).toEqual(d);
    expect(loadControls(JSON.stringify({ ...JSON.parse(saveControls(mia)), version: 1 }))).toEqual(d);
    // una parte rovinata torna predefinita, le altre restano
    const rotto = JSON.parse(saveControls(mia)) as Controls & { version: number };
    rotto.keys.classico.fire = ['ControlLeft'];
    const letto = loadControls(JSON.stringify(rotto));
    expect(letto.keys).toEqual(d.keys);
    expect(letto.touch).toEqual(mia.touch);
    expect(loadControls(JSON.stringify({ ...rotto, keys: mia.keys, solo: { classico: false, mancino: false } })).solo).toEqual(d.solo);
    expect(loadControls(JSON.stringify({ ...rotto, keys: mia.keys, pad: [{ ...defaultPadSet(), jump: [] }, defaultPadSet()] })).pad).toEqual(d.pad);
    // il touch si riporta nei limiti
    const fuori = { ...JSON.parse(saveControls(mia)), touch: { mirror: true, size: 9, offsets: { ...d.touch.offsets, fire: { x: 3, y: 0 } } } };
    expect([loadControls(JSON.stringify(fuori)).touch.size, loadControls(JSON.stringify(fuori)).touch.offsets.fire.x]).toEqual([TOUCH_SIZE_MAX, TOUCH_OFFSET_MAX]);
    const t = clampTouch({ mirror: true, size: 9, offsets: { ...d.touch.offsets, fire: { x: 3, y: Number.NaN } } });
    expect([t.size, t.offsets.fire]).toEqual([TOUCH_SIZE_MAX, { x: TOUCH_OFFSET_MAX, y: 0 }]);
  });

  it('SSR-INPUT-04: nomi dei tasti col layout dell\'utente (il "-" italiano), scrivibili col font; aiuto con tutti gli schemi attivi', () => {
    expect(keyName('ArrowLeft')).toBe('←');
    expect(keyName('KeyA')).toBe('A');
    expect(keyName('KeyQ', 'a')).toBe('A'); // AZERTY
    expect(keyName('Slash')).toBe('/');
    expect(keyName('Slash', '-')).toBe('-'); // tastiera italiana
    expect(keyName('Semicolon', 'ò')).not.toBe('');
    expect(keyName('Semicolon', '§')).toBe(';'); // etichetta che il font non sa scrivere: nome fisso
    const codici = ['Backquote', 'Backslash', 'BracketLeft', 'Quote', 'NumpadAdd', 'NumpadEnter', 'F9', 'ContextMenu', 'AltRight', 'MetaLeft',
      ...SLOTS.flatMap((sl) => ACTIONS.flatMap((a) => defaultKeys()[sl][a]))];
    for (const c of codici) expect(missingGlyphs(keyName(c)), c).toEqual([]);
    for (let b = 0; b < 20; b++) expect(missingGlyphs(padButtonName(b)), String(b)).toEqual([]);
    expect(missingGlyphs(padLabel('Xbox 360 Controller (XInput STANDARD GAMEPAD)'))).toEqual([]);
    expect(padLabel('Xbox 360 Controller (XInput STANDARD GAMEPAD)')).toBe('XBOX 360 CONTROLLER');
    const k = defaultKeys();
    expect(helpLine([k.classico, k.mancino])).toEqual(['← → / A D MUOVI', 'Z / K SALTO', 'X / L BOLLA', 'GIU\' / S SCUDO']);
    expect(helpLine(k.p2)).toEqual(['← → MUOVI', '. SALTO', '/ BOLLA', 'GIU\' SCUDO']);
    expect(helpLine(soloSets({ ...defaultControls(), solo: { classico: false, mancino: true } }))[1]).toBe('K SALTO');
  });

  it('SSR-INPUT-05: da soli i due schemi insieme; in due ognuno il suo; tasti di gioco senza effetti del browser; fuori fuoco nulla resta premuto', () => {
    const dom = new JSDOM('');
    const w = dom.window as unknown as Window;
    const io = new InputController(w, defaultControls());
    const giu = (code: string): KeyboardEvent => {
      const e = new dom.window.KeyboardEvent('keydown', { code, cancelable: true });
      w.dispatchEvent(e);
      return e as unknown as KeyboardEvent;
    };
    const su = (code: string): void => void w.dispatchEvent(new dom.window.KeyboardEvent('keyup', { code }));
    // destra e sinistra, senza scegliere
    for (const [c, a] of [['ArrowLeft', 'left'], ['KeyA', 'left'], ['KeyZ', 'jump'], ['KeyK', 'jump'], ['KeyX', 'fire'], ['KeyL', 'fire']] as const) {
      expect(giu(c).defaultPrevented, c).toBe(true);
      expect(io.read()[a], c).toBe(true);
      su(c);
      io.sample();
    }
    expect(io.read2().left).toBe(false);
    expect(giu('KeyQ').defaultPrevented).toBe(false); // tasti non assegnati restano al browser
    // tocco più breve di un tick: visto una volta, poi consumato
    giu('KeyX');
    su('KeyX');
    expect(io.sample()[0].fire).toBe(true);
    expect(io.sample()[0].fire).toBe(false);
    // uno schema spento da soli non comanda più
    io.configure({ ...defaultControls(), solo: { classico: true, mancino: false } });
    expect(giu('KeyK').defaultPrevented).toBe(false);
    expect(io.read().jump).toBe(false);
    io.configure(defaultControls());
    // in due: frecce, punto e "-" al secondo giocatore, A D F G al primo; "/" non apre la ricerca
    io.duo = true;
    giu('ArrowLeft');
    giu('KeyD');
    expect(giu('Slash').defaultPrevented).toBe(true);
    const [a, b] = io.sample();
    expect([a.left, a.right, b.left, b.right, b.fire]).toEqual([false, true, true, false, true]);
    // finestra persa (cambio di scheda): niente resta premuto, e la pagina mette in pausa
    let perso = 0;
    io.onFocusLost = () => perso++;
    w.dispatchEvent(new dom.window.Event('blur'));
    expect(io.sample()).toEqual([NO_INPUT, NO_INPUT]);
    expect(perso).toBe(1);
    giu('KeyD');
    Object.defineProperty(dom.window.document, 'hidden', { configurable: true, get: () => true });
    dom.window.document.dispatchEvent(new dom.window.Event('visibilitychange'));
    expect(io.read().right).toBe(false);
    expect(perso).toBe(2);
    // finestra comandi aperta: la tastiera non arriva al gioco
    io.muted = true;
    giu('KeyA');
    expect(io.read().left).toBe(false);
    dom.window.close();
    // sinistra e destra insieme: la rana resta ferma (regola deterministica della simulazione)
    const s = playing(livello('Scaffali'));
    sveglia(s);
    s.enemies = [];
    const x = s.player.x;
    run(s, 30, inp({ left: true, right: true }));
    expect(s.player.x).toBe(x);
  });

  it('SSR-INPUT-06: preset in un tocco e ripristini per giocatore e globali', () => {
    const d = defaultControls();
    const r = assegna(d.keys, 'classico', 'fire', 0, 'KeyV');
    const r2 = assegna(r.kind === 'ok' ? r.cfg : d.keys, 'p2', 'fire', 0, 'KeyN');
    const c: Controls = { ...d, keys: r2.kind === 'ok' ? r2.cfg : d.keys, pad: [{ ...defaultPadSet(), jump: [3] , shield: [5] }, defaultPadSet()] };
    expect(currentPreset(c)).toBeNull();
    const cl = applyPreset(c, 'classico');
    expect([cl.solo, cl.keys.classico, currentPreset(cl)]).toEqual([{ classico: true, mancino: false }, d.keys.classico, 'classico']);
    expect(cl.keys.p2.fire).toEqual(['KeyN']); // il preset da soli non tocca i due giocatori
    const mc = applyPreset(c, 'mancino');
    expect([mc.solo, currentPreset(mc)]).toEqual([{ classico: false, mancino: true }, 'mancino']);
    expect(currentPreset(applyPreset(mc, 'entrambi'))).toBe('entrambi');
    const due = applyPreset(c, 'due');
    expect([due.keys.p2, due.keys.classico.fire]).toEqual([d.keys.p2, ['KeyV']]);
    // per giocatore
    expect(resetPlayer(c, 'solo').keys.classico).toEqual(d.keys.classico);
    expect(resetPlayer(c, 'solo').pad[0]).toEqual(defaultPadSet());
    expect(resetPlayer(c, 'p2').keys.p2).toEqual(d.keys.p2);
    expect(resetPlayer(c, 'p2').keys.classico.fire).toEqual(['KeyV']);
    expect(resetPlayer(c, 'p1').pad[0]).toEqual(defaultPadSet());
    expect(resetPad(c.pad, 0)[0]).toEqual(defaultPadSet());
    expect(currentPreset(d)).toBe('entrambi');
  });

  it('SSR-INPUT-07: gamepad a polling, ai giocatori in ordine di connessione; croce o levetta con zona morta; Start mette in pausa', () => {
    const set = defaultPadSet();
    expect(padActions(padFinto(0, [14]), set).left).toBe(true);
    expect(padActions(padFinto(0, [], -0.2), set).left).toBe(false); // dentro la zona morta
    expect(padActions(padFinto(0, [], -(DEADZONE + 0.1)), set).left).toBe(true);
    expect(padActions(padFinto(0, [], DEADZONE + 0.1), set).right).toBe(true);
    expect(padActions(padFinto(0, [0, 2]), set)).toMatchObject({ jump: true, fire: true, shield: false });
    expect(padActions(padFinto(0, [1]), set).fire).toBe(true);
    expect(padActions(undefined, set).jump).toBe(false);
    // ordine di connessione: per indice, senza i buchi e i pad scollegati
    const a = padFinto(2);
    const b = padFinto(0);
    expect(assignPads([null, a, b, { ...padFinto(1), connected: false }]).map((p) => p.index)).toEqual([0, 2]);
    // nella partita: da soli tutti i pad comandano la rana; in due il primo e il secondo
    const dom = new JSDOM('');
    const io = new InputController(dom.window as unknown as Window, defaultControls());
    expect(io.pollPads([padFinto(0), padFinto(1, [0])])).toBe(false);
    expect(io.read().jump).toBe(true);
    io.duo = true;
    io.pollPads([padFinto(0, [15]), padFinto(1, [0])]);
    expect([io.read().right, io.read().jump, io.read2().jump, io.read2().right]).toEqual([true, false, true, false]);
    // tastiera più un pad in due: il pad è del primo giocatore, la tastiera 2UP del secondo
    io.pollPads([padFinto(0, [2])]);
    dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { code: 'ArrowLeft', cancelable: true }));
    const [p1, p2] = io.sample();
    expect([p1.fire, p2.left, p2.fire]).toEqual([true, true, false]);
    // Start: pausa una volta sola per pressione
    expect(io.pollPads([padFinto(0, [9])])).toBe(true);
    expect(io.pollPads([padFinto(0, [9])])).toBe(false);
    expect(io.pollPads([padFinto(0)])).toBe(false);
    expect(io.pollPads([padFinto(0, [9])])).toBe(true);
    dom.window.close();
    // rimappatura: conflitto, scambio, rifiuto
    const p = defaultPad();
    const ok = assegnaPad(p, 0, 'jump', 1, 7);
    expect(ok.kind === 'ok' && ok.cfg[0].jump).toEqual([0, 7]);
    const cf = assegnaPad(p, 0, 'jump', 0, 2);
    expect(cf.kind).toBe('conflitto');
    expect(cf.kind === 'conflitto' && [cf.action, cf.scambio![0].jump, cf.scambio![0].fire]).toEqual(['fire', [2], [0, 1]]);
    expect(assegnaPad(p, 0, 'jump', 0, 9).kind === 'conflitto' && (assegnaPad(p, 0, 'jump', 0, 9) as { scambio: unknown }).scambio).not.toBeNull();
    expect(assegnaPad(p, 0, 'pause', 1, 0).kind === 'conflitto' && (assegnaPad(p, 0, 'pause', 1, 0) as { scambio: unknown }).scambio).toBeNull();
    expect(assegnaPad(p, 1, 'jump', 3, 4).kind).toBe('rifiutato');
    expect(unbindPad(p, 0, 'fire', 1)[0].fire).toEqual([2]);
    expect(nuovoPulsante(padFinto(0, [0, 3]), new Set([0]))).toBe(3);
    expect(nuovoPulsante(padFinto(0, [0]), new Set([0]))).toBeNull();
  });

  it('SSR-INPUT-08: comandi touch: specchio, dimensione e posizione per pulsante, nei limiti; mentre si spostano non giocano', () => {
    const t = defaultTouch();
    expect(touchTransform(t, 'jump', 300, 120)).toBe('translate(0px, 0px) scale(1)');
    const m = clampTouch({ ...t, size: 1.2, offsets: { ...t.offsets, jump: { x: 0.1, y: -0.25 } } });
    expect(touchTransform(m, 'jump', 300, 120)).toBe('translate(30px, -30px) scale(1.2)');
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
    const dom = new JSDOM(html);
    const doc = dom.window.document;
    const pad = doc.getElementById('pad')!;
    pad.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 120, right: 300, bottom: 120, x: 0, y: 0, toJSON: () => '' });
    let salvato: TouchLayout | null = null;
    let modifica: boolean | null = null;
    const ui = new TouchLayoutUI(doc as unknown as Document, (l) => (salvato = l), (on) => (modifica = on));
    ui.apply({ ...m, mirror: true });
    expect(pad.classList.contains('mirror')).toBe(true);
    expect(doc.getElementById('btn-jump')!.style.transform).toBe('translate(30px, -30px) scale(1.2)');
    // modalità SPOSTA: si trascina la BOLLA di 60 px a destra (un quinto della fascia)
    ui.edit(true);
    expect([modifica, doc.body.classList.contains('sposta'), doc.getElementById('sposta')!.hidden]).toEqual([true, true, false]);
    const fire = doc.getElementById('btn-fire')!;
    const ev = (tipo: string, x: number): void => {
      const e = new dom.window.MouseEvent(tipo, { bubbles: true, cancelable: true, clientX: x, clientY: 10 }) as unknown as PointerEvent;
      Object.defineProperty(e, 'pointerId', { value: 7 });
      fire.dispatchEvent(e);
    };
    ev('pointerdown', 100);
    ev('pointermove', 160);
    ev('pointerup', 160);
    expect(salvato!.offsets.fire.x).toBeCloseTo(0.2);
    // trascinato oltre il limite: resta dentro
    ev('pointerdown', 0);
    ev('pointermove', 3000);
    ev('pointerup', 3000);
    expect(salvato!.offsets.fire.x).toBe(TOUCH_OFFSET_MAX);
    doc.getElementById('sposta-fine')!.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect([modifica, ui.isEditing]).toEqual([false, false]);
    // l'InputController ignora le dita mentre si sposta
    const io = new InputController(dom.window as unknown as Window, defaultControls());
    io.bindButton(doc.getElementById('btn-jump')!, 'jump');
    io.touchOff = true;
    const tocco = new dom.window.MouseEvent('pointerdown', { bubbles: true, cancelable: true }) as unknown as PointerEvent;
    Object.defineProperty(tocco, 'pointerId', { value: 3 });
    doc.getElementById('btn-jump')!.dispatchEvent(tocco);
    expect(io.read().jump).toBe(false);
    io.touchOff = false;
    const tocco2 = new dom.window.MouseEvent('pointerdown', { bubbles: true, cancelable: true }) as unknown as PointerEvent;
    Object.defineProperty(tocco2, 'pointerId', { value: 4 });
    doc.getElementById('btn-jump')!.dispatchEvent(tocco2);
    expect(io.read().jump).toBe(true);
    dom.window.close();
  });

  it('SSR-INPUT-09: finestra COMANDI: conflitti mostrati e risolti, preset con conferma, pad rimappato, area di prova accesa', () => {
    const dom = new JSDOM('<div id="keys" hidden></div>');
    const doc = dom.window.document;
    const root = doc.getElementById('keys')!;
    let cfg = defaultControls();
    let aperta = false;
    const dlg = new KeysDialog(root, cfg, (c) => (cfg = c), (o) => (aperta = o));
    const premi = (code: string): void => void dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { code, cancelable: true }));
    const lascia = (code: string): void => void dom.window.dispatchEvent(new dom.window.KeyboardEvent('keyup', { code }));
    const btn = (aria: string): HTMLButtonElement => [...root.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === aria)!;
    const msg = (): string => root.querySelector('.msg')!.getAttribute('aria-label') ?? '';
    dlg.open();
    expect(aperta).toBe(true);
    expect([...root.querySelectorAll('[data-scheda]')].map((b) => (b as HTMLElement).dataset.scheda)).toEqual(['classico', 'mancino', 'p1', 'p2', 'pad', 'touch', 'prova']);
    // conflitto: K è già il salto del mancino
    root.querySelector<HTMLButtonElement>('.key[data-action="jump"][data-index="0"]')!.click();
    premi('KeyK');
    expect(msg()).toBe('K E\' GIA\' SALTO DI MANCINO');
    expect(cfg.keys.classico.jump[0]).toBe('KeyZ'); // niente cambia finché non si sceglie
    btn('Annulla').click();
    expect(cfg.keys.classico.jump[0]).toBe('KeyZ');
    root.querySelector<HTMLButtonElement>('.key[data-action="jump"][data-index="0"]')!.click();
    premi('KeyK');
    btn('Scambia').click();
    expect([cfg.keys.classico.jump[0], cfg.keys.mancino.jump[0]]).toEqual(['KeyK', 'KeyZ']);
    // un modificatore non si assegna
    root.querySelector<HTMLButtonElement>('.key[data-action="fire"][data-index="0"]')!.click();
    premi('ControlLeft');
    expect(cfg.keys.classico.fire[0]).toBe('KeyX');
    // preset: il primo tocco chiede conferma, il secondo applica
    btn('Preset CLASSICO').click();
    expect(cfg.solo.mancino).toBe(true);
    expect(msg()).toContain('CONFERMARE');
    btn('Preset CLASSICO').click();
    expect([cfg.solo, cfg.keys.classico.jump[0]]).toEqual([{ classico: true, mancino: false }, 'KeyZ']);
    // tutto predefinito, con conferma
    btn('Ripristina tutti i comandi').click();
    btn('Ripristina tutti i comandi').click();
    expect(cfg).toEqual(defaultControls());
    // pad: si sceglie il posto e si preme un pulsante
    btn('PAD').click();
    root.querySelector<HTMLButtonElement>('.key[data-pad-action="jump"][data-index="1"]')!.click();
    dlg.tick([padFinto(0, [0])]); // A era già premuto quando è iniziato l'ascolto: non conta
    expect(cfg.pad[0].jump).toEqual([0]);
    dlg.tick([padFinto(0, [0, 6])]);
    expect(cfg.pad[0].jump).toEqual([0, 6]);
    // area di prova: le azioni si accendono per giocatore
    btn('PROVA').click();
    premi('KeyA');
    premi('Period');
    dlg.tick([padFinto(0, [2])]);
    const acceso = (id: string): boolean => root.querySelector(`[data-prova="${id}"]`)!.classList.contains('on');
    expect([acceso('solo.left'), acceso('p1.left'), acceso('p2.jump'), acceso('solo.fire'), acceso('p1.fire'), acceso('p2.left')]).toEqual([true, true, true, true, true, false]);
    expect(root.querySelector('.premuti')!.getAttribute('aria-label')).toBe('PREMUTI: A .');
    lascia('KeyA');
    dlg.tick([]);
    expect(acceso('solo.left')).toBe(false);
    // touch: specchio
    btn('TOUCH').click();
    btn('Specchio spento').click();
    expect(cfg.touch.mirror).toBe(true);
    premi('Escape');
    expect(aperta).toBe(false);
    dom.window.close();
  });

  it('SSR-INPUT-10: a partita in corso la pagina chiede conferma prima di chiudersi, altrove no', () => {
    for (const m of ['intro', 'play', 'clear'] as const) expect(confermaUscita(m), m).toBe(true);
    for (const m of ['title', 'gameover', 'victory'] as const) expect(confermaUscita(m), m).toBe(false);
  });
});

// ------------------------------------------------------------ due giocatori

describe('Due giocatori', () => {
  it('SSR-2P-01: si sceglie dal titolo, solo dove c\'è una tastiera per due; ognuno ha vite e punti suoi', () => {
    const s = createGame(5);
    step(s, inp({ fire: true }));
    // senza tastiera per due la voce non c'è
    expect(vociMenu(s)).toEqual(['uno', 'opzioni']);
    const t = createGame(5);
    t.allow2P = true;
    step(t, inp({ fire: true }));
    expect(vociMenu(t)).toEqual(['uno', 'due', 'opzioni']);
    step(t, inp());
    step(t, inp({ shield: true }));
    expect(vociMenu(t)[t.menuVoce]).toBe('due');
    expect(t.menu).toBe('classic');
    step(t, inp());
    step(t, inp({ fire: true }));
    expect(t.player2).not.toBeNull();
    expect(t.player.lives).toBe(START_LIVES);
    expect(t.player2!.lives).toBe(START_LIVES);
    expect([t.score, t.score2]).toEqual([0, 0]);
    expect(createGame(1).player2).toBeNull();
    const solo = playing();
    expect(players(solo)).toEqual([solo.player]);
  });

  it('SSR-2P-02: il secondo parte speculare al primo se lo schema lì è uguale, altrimenti dallo stesso punto', () => {
    const s = coop();
    const { col, row } = s.level.player;
    const a = spawnOf(s, s.player);
    const b = spawnOf(s, s.player2!);
    expect(a).toEqual({ x: col * TILE, y: row * TILE });
    expect(b.y).toBe(a.y);
    expect(b.x === (COLS - 2 - col) * TILE || b.x === a.x).toBe(true);
    // schema simmetrico attorno allo spawn: speculare
    const g = [...s.level.grid];
    for (let r = Math.max(0, row - 1); r <= Math.min(ROWS - 1, row + 2); r++) {
      const riga = g[r]!;
      g[r] = riga.slice(0, COLS / 2) + [...riga.slice(0, COLS / 2)].reverse().join('');
    }
    s.level = { ...s.level, grid: g };
    expect(spawnOf(s, s.player2!).x).toBe((COLS - 2 - col) * TILE);
    expect(s.player2!.facing).toBe(-1);
    // asimmetrico: un blocco nello specchio dello spawn
    const h = [...g];
    const mcol = COLS - 2 - col;
    h[row] = h[row]!.slice(0, mcol) + 'B' + h[row]!.slice(mcol + 1);
    s.level = { ...s.level, grid: h };
    expect(spawnOf(s, s.player2!)).toEqual(a);
  });

  it('SSR-2P-03: ciascuno coi suoi tasti: muove, salta e spara solo la propria rana', () => {
    const s = coop();
    s.enemies = [];
    run(s, 40);
    const x1 = s.player.x;
    const x2 = s.player2!.x;
    for (let i = 0; i < 20; i++) step(s, inp(), inp({ left: true }));
    expect(s.player.x).toBe(x1);
    expect(s.player2!.x).toBeLessThan(x2);
    step(s, inp(), inp({ fire: true }));
    expect(s.bubbles).toHaveLength(1);
    expect(Math.abs(s.bubbles[0]!.x - s.player2!.x)).toBeLessThan(Math.abs(s.bubbles[0]!.x - s.player.x));
    // tenere premuto non spara a raffica: conta la pressione, come per il primo
    for (let i = 0; i < 40; i++) step(s, inp(), inp({ fire: true }));
    expect(s.bubbles).toHaveLength(1);
    step(s, inp(), inp());
    step(s, inp({ fire: true }), inp());
    expect(s.bubbles).toHaveLength(2);
    // lo scudo è di chi lo usa
    const c2 = s.player2!.shields;
    activateShield(s, s.player2!);
    expect(s.player2!.shields).toBe(c2 - 1);
    expect(s.player.shieldTicks).toBe(0);
  });

  it('SSR-2P-04: i punti vanno a chi li fa: bolle, oggetti e acqua', () => {
    const s = coop();
    s.enemies = [];
    sandboxCoop(s);
    const p2 = s.player2!;
    bubble(s, p2.x, p2.y, { kind: 'walker', angry: false });
    step(s, inp(), inp());
    expect(s.score).toBe(0);
    expect(s.score2).toBe(chainValue(1) + BUBBLE_POINTS);
    // l'oggetto lasciato dalla bolla lo raccoglie chi ci passa sopra
    const it = s.items[0]!;
    // il mostro in volo è già atterrato ed è diventato il premio (SR-SPIRITO)
    expect(it.spirito).toBe('walker');
    delete it.spirito;
    it.age = T.ITEM_GRACE;
    it.x = s.player.x;
    it.y = s.player.y;
    it.vy = 0;
    const prima = s.score;
    step(s, inp(), inp());
    expect(s.score).toBe(prima + it.value);
    // fiotto rotto dal secondo: i nemici travolti sono suoi
    const p = s.player2!;
    s.score2 = 0;
    // la bolla d'acqua toccata dal secondo libera un fiotto suo
    s.waterBubbles = [{ id: 960, x: p.x, y: p.y, age: 0, dir: -1 }];
    step(s, inp(), inp());
    expect(s.water.length).toBeGreaterThan(0);
    expect(s.water.every((d) => d.by === 2)).toBe(true);
    s.water = [];
    breakWater(s, p.x, p.y, 2);
    expect(s.water.every((d) => d.by === 2)).toBe(true);
    const d = s.water[0]!;
    s.enemies = [{ id: 999, kind: 'walker', x: d.x, y: d.y, vx: 0, vy: 0, grounded: true, facing: 1, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0 }];
    const s1 = s.score;
    step(s, inp(), inp());
    expect(s.score).toBe(s1);
    expect(s.score2).toBe(ENEMY_SPEC.walker.value);
  });

  it('SSR-2P-05: i nemici puntano la rana in gioco più vicina', () => {
    const s = coop();
    sveglia(s);
    for (const p of players(s)) p.invuln = 1e9;
    s.enemies = [{ id: 900, kind: 'ghost', x: 20 * TILE, y: 10 * TILE, vx: 0, vy: 0, grounded: false, facing: 1, angry: false, timer: 9999, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0 }];
    s.player.x = 4 * TILE;
    s.player.y = 10 * TILE;
    s.player2!.x = 26 * TILE;
    s.player2!.y = 10 * TILE;
    const x0 = s.enemies[0]!.x;
    s.levelTick = 0;
    for (let i = 0; i < 10; i++) step(s, inp(), inp());
    expect(s.enemies[0]!.x).toBeGreaterThan(x0); // il secondo è più vicino
    // a posti scambiati, il fantasma torna verso il primo
    s.player.x = 22 * TILE;
    s.player2!.x = 4 * TILE;
    const xm = s.enemies[0]!.x;
    for (let i = 0; i < 10; i++) step(s, inp(), inp());
    expect(s.enemies[0]!.x).toBeGreaterThan(xm);
    s.player.x = 4 * TILE;
    s.player2!.x = 26 * TILE;
    // se il più vicino è morto, si punta l'altro
    s.player2!.dead = 100;
    const x1 = s.enemies[0]!.x;
    for (let i = 0; i < 10; i++) step(s, inp(), inp());
    expect(s.enemies[0]!.x).toBeLessThan(x1);
  });

  it('SSR-2P-11: ognuno muore per conto suo e raccoglie per sé oggetti e power-up', () => {
    const s = coop();
    sveglia(s);
    sandboxCoop(s);
    s.player.invuln = 1e9;
    const p2 = s.player2!;
    p2.invuln = 0;
    s.enemies = [{ id: 901, kind: 'walker', x: p2.x, y: p2.y, vx: 0, vy: 0, grounded: true, facing: 1, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0 }];
    const vite = p2.lives;
    step(s, inp(), inp());
    expect(p2.dead).toBeGreaterThan(0);
    expect(p2.lives).toBe(vite - 1);
    expect(s.player.dead).toBe(0);
    const t = coop();
    t.enemies = [];
    sandboxCoop(t);
    const q = t.player2!;
    run(t, 30);
    t.items.push({ id: 950, kind: 'mela', value: 500, age: T.ITEM_GRACE, x: q.x, y: q.y, vx: 0, vy: 0, grounded: true });
    t.powerups.push({ id: 951, kind: 'scarpe', age: T.ITEM_GRACE, x: q.x, y: q.y, vx: 0, vy: 0, grounded: true });
    step(t, inp(), inp());
    expect(t.score).toBe(0);
    expect(t.score2).toBe(600);
    expect(q.powers.speed).toBe(true);
    expect(t.player.powers.speed).toBe(false);
  });

  it('SSR-2P-06: la partita finisce solo quando sono fuori entrambi; il record guarda tutti e due', () => {
    const s = coop();
    s.enemies = [];
    sandboxCoop(s);
    s.player.lives = 1;
    s.player.dead = 1;
    s.player.lives = 0;
    step(s, inp(), inp());
    expect(isOut(s.player)).toBe(true);
    expect(s.mode).not.toBe('gameover');
    // chi è fuori non raccoglie, non si muove e non è bersaglio
    const x = s.player.x;
    run(s, 20, inp({ right: true }));
    expect(s.player.x).toBe(x);
    s.score2 = 4321;
    s.player2!.lives = 0;
    s.player2!.dead = 1;
    s.mode = 'play';
    step(s, inp(), inp());
    expect(s.mode).toBe('gameover');
    expect(s.hiScore).toBe(4321);
  });

  it('SSR-2P-07: chi è fuori rientra premendo BOLLA, con una vita in prestito dal compagno', () => {
    const s = coop();
    s.enemies = [];
    s.player.lives = 0;
    s.player2!.lives = 2;
    step(s, inp({ fire: true }), inp());
    expect(s.player.lives).toBe(1);
    expect(s.player2!.lives).toBe(1);
    expect(isOut(s.player)).toBe(false);
    expect(s.player.invuln).toBeGreaterThan(0);
    // al compagno deve restare almeno la vita in gioco
    const t = coop();
    t.enemies = [];
    t.player2!.lives = 0;
    t.player.lives = 1;
    step(t, inp(), inp({ fire: true }));
    expect(t.player2!.lives).toBe(0);
    expect(t.player.lives).toBe(1);
  });

  it('SSR-2P-08: dalla porta si passa insieme: il compagno segue nella stanza nuova', () => {
    const s = coop(livello('Tre stanze'));
    for (const p of players(s)) p.invuln = 1e9;
    const d = s.level.doors.find((x) => x.side === 'dx')!;
    const p = s.player;
    p.x = WALL_R;
    p.y = (d.row + 3) * TILE - ENT;
    p.vy = 0;
    p.grounded = true;
    step(s, inp({ right: true }), inp());
    expect(s.room).toBe(1);
    expect(s.player2!.x).toBe(s.player.x);
    expect(s.player2!.y).toBe(s.player.y);
  });

  it('SSR-2P-09: da soli il secondo ingresso è ignorato e la partita è identica', () => {
    const partita = (rumore: boolean): string => {
      const s = createGame(42);
      for (let t = 0; t < 900; t++) {
        step(s, inp({ right: (t >> 5) % 2 === 0, jump: t % 37 < 2, fire: t % 13 === 0 }),
          rumore ? inp({ left: t % 3 === 0, fire: t % 5 === 0, jump: true }) : NO_INPUT);
      }
      const { prevInput2: _ignora, ...resto } = s;
      return JSON.stringify(resto);
    };
    expect(partita(true)).toBe(partita(false));
  });

  it('SSR-2P-10: la seconda rana si vede in entrambe le grafiche, HUD compreso', () => {
    const s = coop();
    const { ctx, log } = registratore();
    const r = new Renderer(ctx, telaFinta());
    r.textLog = [];
    r.draw(s, false);
    const hud = r.textLog.filter((t) => t.zone === 'hud').map((t) => t.text);
    expect(hud).toEqual(expect.arrayContaining(['1UP', '2UP']));
    expect(log.filter((l) => l.startsWith('drawImage')).length).toBeGreaterThan(0);
    const m = registratore();
    new MatrixRenderer(m.ctx, telaFinta()).draw(s, false);
    expect(m.testi.some((t) => t.startsWith('2UP'))).toBe(true);
    expect(m.testi.some((t) => t.startsWith('1UP'))).toBe(true);
    // chi è fuori, se il compagno può prestare una vita, è invitato a rientrare
    const f = coop();
    f.player2!.lives = 0;
    f.player.lives = 3;
    f.tick = 32;
    const rf = new Renderer(registratore().ctx, telaFinta());
    rf.textLog = [];
    rf.draw(f, false);
    expect(rf.textLog.map((t) => t.text)).toContain('2UP: BOLLA PER RIENTRARE');
    // nell'HUD di chi è fuori restano etichetta e punti, senza vite, scudi né poteri
    expect(rf.textLog.filter((t) => t.zone === 'hud' && t.text === '' && t.x > VIEW_W / 2)).toEqual([]);
    expect(rf.textLog.filter((t) => t.zone === 'hud' && t.text === '' && t.x < VIEW_W / 2).length).toBeGreaterThan(0);
    f.player.lives = 1;
    rf.textLog = [];
    rf.draw(f, false);
    expect(rf.textLog.map((t) => t.text)).not.toContain('2UP: BOLLA PER RIENTRARE');
    // fuori partita non si disegna e non fa luce di notte
    s.player2!.lives = 0;
    s.level = { ...s.level, notte: true };
    expect(nightLights(s).filter((l) => l.r >= PLAYER_LIGHT * 0.6)).toHaveLength(1);
  });
});

// ------------------------------------------------------------ Quadrotto

/** Riga d'appoggio (riga del ripiano sotto i piedi) di un nemico. */
function appoggio(e: { y: number }): number {
  return Math.floor((e.y + ENT) / TILE);
}

describe('Quadrotto', () => {
  it('SSR-CUBO-01: in Omaggio entra cadendo dal soffitto e si posa sul ripiano più alto, catturabile', () => {
    const s = createGame(5);
    startGame(s, 'classic');
    expect(s.level.name).toBe('Omaggio'); // primo della campagna: il più facile
    expect(s.level.dallAlto).toBe(true);
    expect(s.enemies.map((e) => e.kind)).toEqual(['cubo', 'cubo', 'cubo']);
    for (const e of s.enemies) expect(e.y).toBe(TOP_Y);
    s.mode = 'play';
    s.player.invuln = 1e9;
    run(s, 60);
    const alto = Math.min(...s.enemies.map(appoggio));
    for (const e of s.enemies) expect(appoggio(e)).toBe(alto);
    expect(s.enemies.every((e) => e.asleep > 0)).toBe(true); // ancora inerti...
    const t = createGame(5);
    startGame(t, 'classic');
    t.mode = 'play';
    run(t, 2);
    const e = t.enemies[0]!;
    bubble(t, e.x, e.y).phase = 'shot'; // ...e già catturabili mentre cadono
    step(t, NO_INPUT);
    expect(t.bubbles.some((b) => b.trapped?.kind === 'cubo')).toBe(true);
    // negli schemi normali si scende di tre righe soltanto
    const n = playing(livello('Chiocciola'));
    expect(n.level.dallAlto).toBe(false);
  });

  it('SSR-CUBO-02: in Omaggio gira tutto lo schema: scende fino al pavimento e risale saltando', () => {
    const s = playing(livello('Omaggio'));
    sveglia(s);
    const visti = s.enemies.map(() => new Set<number>());
    let saltiInSalita = 0;
    for (let t = 0; t < 60 * 60; t++) {
      s.player.invuln = 2;
      const prima = s.enemies.map((e) => ({ g: e.grounded, sale: e.sale }));
      step(s, NO_INPUT);
      s.enemies.forEach((e, i) => {
        if (e.grounded) visti[i]!.add(appoggio(e));
        if (prima[i]!.g && prima[i]!.sale && e.vy < 0) saltiInSalita++;
      });
    }
    const ripiani = [10, 15, 20, ROWS - 1];
    for (const v of visti) for (const r of ripiani) expect(v.has(r), `ripiano ${r}`).toBe(true);
    expect(saltiInSalita).toBeGreaterThan(3);
  });

  it('SSR-CUBO-03: fra i bordini va avanti e indietro per un po\', poi a caso li scavalca saltando', () => {
    const s = playing(livello('Scaffali'));
    sveglia(s);
    s.player.invuln = 1e9;
    const e = s.enemies[0]!;
    run(s, 30);
    const riga = appoggio(e);
    let giri = 0;
    let prima = e.facing;
    let uscito = -1;
    for (let t = 0; t < 60 * 60 && uscito < 0; t++) {
      step(s, NO_INPUT);
      s.player.invuln = 2;
      if (e.facing !== prima) {
        giri++;
        prima = e.facing;
      }
      if (e.grounded && appoggio(e) !== riga) uscito = t;
    }
    expect(uscito, 'prima o poi esce dal suo ripiano').toBeGreaterThan(0);
    expect(giri, 'prima avanti e indietro').toBeGreaterThanOrEqual(1);
    // statistica su molti semi: di solito si gira, solo a volte scavalca; e lo scavalco riesce
    let scavalchi = 0;
    let girate = 0;
    let riusciti = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const q = playing(livello('Scaffali'), seed);
      sveglia(q);
      q.player.invuln = 1e9;
      const partenza = new Map<number, number>();
      for (let t = 0; t < 600; t++) {
        const prima2 = q.enemies.map((x) => [x.facing, x.balzo === true, appoggio(x)] as const);
        step(q, NO_INPUT);
        q.levelTick = 0;
        q.enemies.forEach((x, i) => {
          if (!prima2[i]![1] && x.balzo) {
            scavalchi++;
            partenza.set(x.id, prima2[i]![2]);
          } else if (x.grounded && x.facing !== prima2[i]![0]) girate++;
          const da = partenza.get(x.id);
          if (da !== undefined && x.grounded && !x.balzo) {
            if (appoggio(x) !== da) riusciti++;
            partenza.delete(x.id);
          }
        });
      }
    }
    expect(scavalchi).toBeGreaterThan(0);
    expect(girate).toBeGreaterThan(scavalchi);
    expect(riusciti, 'chi scavalca finisce di là dal bordino, più in basso').toBeGreaterThanOrEqual(scavalchi * 0.8);
  });

  it('SSR-CUBO-07: insegue la rana, ma leggero: a volte si volta verso di lei e sale o scende per raggiungerla', () => {
    // un lungo ripiano: Quadrotto a sinistra che va a destra, rana in fondo a sinistra sullo stesso ripiano
    const E = '............................';
    const C = '############################';
    const inner = [C, ...Array.from({ length: 24 }, () => E), C];
    inner[20] = '.##########################.';
    inner[23] = 'P...........................';
    let voltati = 0;
    let saliti = 0;
    const PROVE = 60;
    for (let seed = 1; seed <= PROVE; seed++) {
      const s = playing(livello('Omaggio'));
      s.rng = seed * 7919;
      s.level = parseLevel({ name: 'ripiano', theme: 4, inner });
      const e = s.enemies[0]!;
      s.enemies = [e];
      Object.assign(e, { asleep: 0, angry: false, x: 8 * TILE, y: 18 * TILE, vy: 0, grounded: true, facing: 1, sale: false, timer: 0, fermo: 0, balzo: false });
      Object.assign(s.player, { x: 3 * TILE, y: 18 * TILE, vy: 0, invuln: 1e9 });
      let voltato = false;
      for (let t = 0; t < CUBO_CHASE_EVERY; t++) {
        s.player.x = 3 * TILE;
        s.player.y = 18 * TILE;
        step(s, NO_INPUT);
        if (e.facing === -1) voltato = true;
      }
      if (voltato) voltati++;
      // rana in alto, Quadrotto sul pavimento in discesa: a volte decide di risalire
      const f = playing(livello('Omaggio'));
      f.rng = seed * 104729;
      f.level = parseLevel({ name: 'ripiano', theme: 4, inner });
      const q = f.enemies[0]!;
      f.enemies = [q];
      Object.assign(q, { asleep: 0, angry: false, x: 14 * TILE, y: 23 * TILE, vy: 0, grounded: true, facing: 1, sale: false, timer: 0, fermo: 0, balzo: false });
      let salito = false;
      for (let t = 0; t < CUBO_CHASE_EVERY; t++) {
        Object.assign(f.player, { x: 14 * TILE, y: 2 * TILE, vy: 0, invuln: 1e9 });
        step(f, NO_INPUT);
        if (q.sale) salito = true;
      }
      if (salito) saliti++;
    }
    // leggero: circa una volta su tre, mai sempre, mai quasi mai
    expect(voltati).toBeGreaterThan(PROVE * 0.15);
    expect(voltati).toBeLessThan(PROVE * 0.6);
    expect(saliti).toBeGreaterThan(PROVE * 0.15);
  });

  it('SSR-CUBO-06: al bordo aperto di un ripiano di solito si gira, a volte si lascia cadere', () => {
    let cadute = 0;
    let girate = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const q = playing(livello('Omaggio'), seed);
      sveglia(q);
      for (let t = 0; t < 900; t++) {
        q.player.invuln = 2;
        const prima = q.enemies.map((x) => [x.grounded, x.facing, x.sale === true] as const);
        step(q, NO_INPUT);
        q.levelTick = 0;
        q.enemies.forEach((x, i) => {
          const [g, f, sale] = prima[i]!;
          if (!g || sale) return;
          if (!x.grounded && x.vy >= 0) cadute++;
          else if (x.grounded && x.facing !== f) girate++;
        });
      }
    }
    expect(cadute).toBeGreaterThan(0);
    expect(girate).toBeGreaterThan(cadute);
  });

  it('SSR-CUBO-04: il Quadrotto non salta mai di sua iniziativa scendendo: solo per scavalcare, risalire o se incastrato', () => {
    const s = playing(livello('Omaggio'));
    sveglia(s);
    for (let t = 0; t < 60 * 40; t++) {
      s.player.invuln = 2;
      const prima = s.enemies.map((e) => ({ g: e.grounded, sale: e.sale === true, fermo: e.fermo ?? 0, x: e.x }));
      step(s, NO_INPUT);
      s.enemies.forEach((e, i) => {
        const p = prima[i]!;
        // vale anche se ha appena toccato il pavimento: lì comincia subito a risalire
        if (p.g && e.vy < 0 && !e.balzo) expect(p.sale || e.sale === true || p.fermo >= 19, `salto senza motivo al tick ${t}`).toBe(true);
        expect(e.balzo === true, 'in Omaggio non ci sono bordini da scavalcare, e il muro non si scavalca').toBe(false);
      });
    }
    // incastrato (fermo da 20 tick): salta
    const q = playing(livello('Omaggio'));
    sveglia(q);
    q.player.invuln = 1e9;
    run(q, 200);
    const e = q.enemies.find((x) => x.grounded)!;
    e.fermo = 20;
    e.sale = false;
    step(q, NO_INPUT);
    expect(e.vy).toBeLessThan(0);
  });

  it('SSR-CUBO-05: arrabbiato scavalca e risale più spesso; è il mostro più mansueto', () => {
    // frazione degli urti contro un bordino che finisce in uno scavalco (non dipende dalla velocità)
    const conta = (arrabbiati: boolean): number => {
      let balzi = 0;
      let girate = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const q = playing(livello('Scaffali'), seed);
        sveglia(q);
        q.player.invuln = 1e9;
        for (const x of q.enemies) x.angry = arrabbiati;
        for (let t = 0; t < 600; t++) {
          const prima = q.enemies.map((x) => [x.balzo === true, x.facing, x.grounded] as const);
          step(q, NO_INPUT);
          q.enemies.forEach((x, i) => {
            if (!prima[i]![0] && x.balzo) balzi++;
            else if (prima[i]![2] && x.grounded && x.facing !== prima[i]![1]) girate++;
          });
        }
      }
      return balzi / Math.max(1, balzi + girate);
    };
    const [furia, calma] = [conta(true), conta(false)];
    expect(furia, `arrabbiato ${furia.toFixed(2)} contro calmo ${calma.toFixed(2)}`).toBeGreaterThan(calma * 1.4);
    expect(Math.min(...ENEMY_KINDS.map((k) => DANGER[k]))).toBe(DANGER.cubo);
    expect(ENEMY_SPEC.cubo.angrySpeed).toBeGreaterThan(ENEMY_SPEC.cubo.speed);
    expect(UNLOCK.cubo).toBeGreaterThan(100 - 2); // nella casuale non compare
  });
});

// ------------------------------------------------------------ erba

describe('Erba', () => {
  const pieno = (g: readonly string[], c: number, r: number): boolean => ['#', 'B'].includes(g[r]?.charAt(c) ?? '');

  it('SSR-ERBA-01: i primi sei schemi (atto del prato) sono a tema erba; i fili crescono solo sulle superfici calpestabili', () => {
    // il prato ha cinque schemi (SR-PARTI): erba, il Fiore (tema proprio) e la riva con l'acqua vera
    expect(CAMPAGNA.slice(0, 5).map((d) => [d.name, d.atto, d.theme])).toEqual([
      ['Omaggio', 1, 4], ['Scaffali', 1, 4], ['Chiocciola', 1, 4], ['Fiore', 1, 8], ['Primo tuffo', 1, 9]]);
    // Scaffali: i bordini sono alti due caselle, e su quella di sotto l'erba non cresce
    const lv = parseLevel(CAMPAGNA.find((d) => d.name === 'Scaffali')!);
    const fili = grassBlades(lv.grid, 0, []);
    const superfici = new Set<string>();
    for (let r = 1; r < ROWS; r++) {
      for (let c = 2; c < COLS - 2; c++) if (pieno(lv.grid, c, r) && !pieno(lv.grid, c, r - 1)) superfici.add(`${c},${r}`);
    }
    expect(fili.length).toBe(superfici.size * 4);
    for (const f of fili) {
      const c = Math.floor(f.x / 8);
      const r = f.y / 8;
      expect(superfici.has(`${c},${r}`), `${c},${r}`).toBe(true);
      expect(f.h).toBeGreaterThanOrEqual(1);
      expect(f.h).toBeLessThanOrEqual(4);
    }
    expect(fili.some((f) => lv.grid[f.y / 8 - 1]?.charAt(Math.floor(f.x / 8)) === 'B' && lv.grid[f.y / 8]?.charAt(Math.floor(f.x / 8)) === 'B')).toBe(false);
    // mai sui muri laterali, neanche sulla soglia di una porta
    const porte = parseLevel(CAMPAGNA.find((d) => (d.doors ?? []).length > 0)!);
    expect(grassBlades(porte.grid, 0, []).every((f) => f.x >= 16 && f.x < (COLS - 2) * 8)).toBe(true);
  });

  it('SSR-ERBA-02: ondeggiano col tempo e si piegano lontano da chi ci passa sopra', () => {
    const lv = parseLevel(CAMPAGNA[0]!);
    const a = grassBlades(lv.grid, 0, []);
    expect(grassBlades(lv.grid, 0, [])).toEqual(a); // deterministico
    expect(a.every((f) => Math.abs(f.dx) <= 1)).toBe(true);
    expect(JSON.stringify(grassBlades(lv.grid, 60, []))).not.toBe(JSON.stringify(a));
    // un corpo fermo sul pavimento, a metà schermo
    const corpo = { x: 14 * TILE, y: (ROWS - 1) * TILE - ENT };
    const cx = (corpo.x + ENT / 2) / SUB;
    const fili = grassBlades(lv.grid, 0, [corpo]);
    let piegati = 0;
    for (const f of fili) {
      const sotto = f.y === (ROWS - 1) * 8 && Math.abs(f.x - cx) < PIEGA_PX;
      if (sotto) {
        piegati++;
        expect(f.dx, `filo a ${f.x}`).toBe(f.x < cx ? -2 : 2);
      } else {
        expect(Math.abs(f.dx)).toBeLessThanOrEqual(1);
      }
    }
    expect(piegati).toBeGreaterThan(4);
  });

  it('SSR-ERBA-03: il renderer disegna l\'erba solo negli schemi a tema erba, ed è solo grafica', () => {
    const verdi = (s: GameState): number => {
      const { ctx, log } = registratore();
      new Renderer(ctx, telaFinta()).draw(s, false);
      return log.filter((l) => l === 'fillStyle=#7fdc4a' || l === 'fillStyle=#4fae3a').length;
    };
    const erba = playing(livello('Omaggio'));
    expect(verdi(erba)).toBe(2);
    const altro = playing(livello('Cattedrale'));
    expect(verdi(altro)).toBe(0);
    // la simulazione non guarda il tema: stessa partita con o senza erba
    const partita = (tema: number): string => {
      const s = playing(livello('Omaggio'), 9);
      s.level = { ...s.level, theme: tema };
      for (let i = 0; i < 600; i++) step(s, inp({ right: i % 90 < 45, left: i % 90 >= 45, fire: i % 30 === 0 }));
      return JSON.stringify({ ...s, level: null, rooms: null });
    };
    expect(partita(4)).toBe(partita(0));
  });
});

// ------------------------------------------------------------ riva bagnata

describe('Riva', () => {
  const pieno = (g: readonly string[], c: number, r: number): boolean => ['#', 'B'].includes(g[r]?.charAt(c) ?? '');
  const atto2 = (): LevelDef[] => CAMPAGNA.filter((d) => d.atto === 2);

  it('SSR-RIVA-01: il secondo atto entra in acqua: si comincia dalla riva, poi lo stagno', () => {
    const a = atto2();
    expect(a).toHaveLength(5);
    expect(a[0]!.name).toBe('Scale della riva');
    expect(a[0]!.theme).toBe(5);
    for (const d of a.slice(1)) expect(d.theme, d.name).toBe(6);
    // primo schema: niente bolle d'acqua; dal secondo arrivano il doppio più spesso
    expect(a[0]!.waterEvery).toBe(0);
    for (const d of a.slice(1)) expect(d.waterEvery, d.name).toBe(WATER_EVERY / 2);
    const s = playing(livello('Scale della riva'));
    sveglia(s);
    for (let t = 0; t < 60 * 60; t++) {
      s.player.invuln = 2;
      step(s, NO_INPUT);
      expect(s.waterBubbles, `tick ${t}`).toHaveLength(0);
    }
    const z = playing(livello('Zigzag'));
    sveglia(z);
    let bolle = 0;
    for (let t = 0; t < 60 * 30; t++) {
      z.player.invuln = 2;
      const n = z.waterBubbles.length;
      step(z, NO_INPUT);
      if (z.waterBubbles.length > n) bolle++;
    }
    expect(bolle).toBeGreaterThanOrEqual(5);
  });

  it('SSR-RIVA-02: nella riva i ripiani passano dall\'erba in alto alla pietra bagnata in basso', () => {
    const lv = parseLevel(livelloDef('Scale della riva'));
    const ripiani = [...new Set(lv.grid.flatMap((r, i) => (i > 0 && i < ROWS - 1 && r.slice(2, COLS - 2).includes('#') ? [i] : [])))];
    const alto = fasciaDiTema(5, ripiani[0]!);
    const basso = fasciaDiTema(5, ripiani[ripiani.length - 1]!);
    expect(alto.erba).toBeDefined();
    expect(alto.bagnato ?? false).toBe(false);
    expect(basso.bagnato).toBe(true);
    expect(basso.erba).toBeUndefined();
    // in mezzo il muschio: un po' d'erba e già bagnato
    const mezzo = ripiani.map((r) => fasciaDiTema(5, r)).find((f) => f.erba && f.bagnato);
    expect(mezzo).toBeDefined();
    // il tema dello stagno è bagnato ovunque, senz'erba
    expect(fasciaDiTema(6, 3).bagnato).toBe(true);
    expect(fasciaDiTema(6, 3).erba).toBeUndefined();
    // e l'erba si disegna solo sulle fasce che ne hanno: niente fili sulla pietra bagnata
    const fili = grassBlades(lv.grid, 0, []);
    const visti = filiDelTema(temaDi(5), fili, 0);
    expect(visti.length).toBeGreaterThan(0);
    expect(visti.length).toBeLessThan(fili.length);
    for (const f of visti) expect(fasciaDiTema(5, f.y / 8).erba, `riga ${f.y / 8}`).toBeDefined();
  });

  it('SSR-RIVA-03: le gocce si staccano dal bordo inferiore di un ripiano, cadono e schizzano sul primo appoggio', () => {
    // Zigzag ha gradini sottili; Scaffali ha bordini alti due caselle: dentro un blocco non si gocciola
    for (const nome of ['Zigzag', 'Scaffali']) {
    const lv = parseLevel(livelloDef(nome));
    const punti = dripSpots(lv.grid);
    expect(punti.length).toBeGreaterThan(5);
    for (const p of punti) {
      const col = Math.floor(p.x / 8);
      const r0 = p.from / 8 - 1;
      expect(pieno(lv.grid, col, r0) && !pieno(lv.grid, col, r0 + 1), `sotto un ripiano @${col},${r0}`).toBe(true);
      const r1 = p.to / 8;
      expect(pieno(lv.grid, col, r1)).toBe(true);
      for (let r = r0 + 1; r < r1; r++) expect(pieno(lv.grid, col, r)).toBe(false);
      expect(col).toBeGreaterThanOrEqual(2);
      expect(col).toBeLessThan(COLS - 2);
    }
    // ogni ciclo completo: si forma, cade sempre più in basso senza attraversare l'appoggio, schizza
    for (const p of punti) {
    const fasi: string[] = [];
    let yPrima = -1;
    for (let t = 0; t < p.period; t++) {
      const d = drips([p], t - p.phase + p.period * 10)[0];
      if (!d) continue;
      if (fasi[fasi.length - 1] !== d.phase) fasi.push(d.phase);
      if (d.phase === 'cade') {
        expect(d.y).toBeGreaterThanOrEqual(yPrima);
        expect(d.y).toBeLessThan(p.to);
        yPrima = d.y;
      }
      if (d.phase === 'schizzo') expect(d.y).toBe(p.to);
    }
    expect(fasi.join(' ')).toContain('forma cade schizzo');
    expect(p.period).toBeGreaterThanOrEqual(FORMA + cadutaTick(p.to - p.from) + SCHIZZO);
    }
    expect(drips(punti, 77)).toEqual(drips(punti, 77)); // deterministiche
    }
  });

  it('SSR-RIVA-05: nell\'atto dell\'acqua niente Gommolo né Spettro; lo Spruzzo debutta nell\'ultimo schema', () => {
    const a = atto2();
    for (const d of a) {
      const tipi = parseRooms(d).flatMap((lv) => lv.enemies.map((e) => e.kind));
      expect(tipi, d.name).not.toContain('bouncer');
      expect(tipi, d.name).not.toContain('ghost');
    }
    const primo = CAMPAGNA.findIndex((d) => parseRooms(d).some((lv) => lv.enemies.some((e) => e.kind === 'spitter')));
    expect(CAMPAGNA[primo]!.name).toBe(a[a.length - 1]!.name);
    expect(a[a.length - 1]!.name).toBe('Torri di sapone');
  });

  it('SSR-RIVA-06: nelle vasche i pesciolini restano chiusi, ma escono se la rana sta più in alto', () => {
    // dentro la vasca: tra i bordini, sopra il fondo
    const lv = parseLevel(livelloDef('Torri di sapone'));
    const dentro = (e: { x: number; y: number }): boolean => {
      const c = Math.floor((e.x + ENT / 2) / TILE);
      const r = Math.floor((e.y + ENT - 1) / TILE);
      if (r < 12 || r > 18) return false;
      let sx = c;
      while (sx > 0 && lv.grid[r]?.charAt(sx) !== 'B') sx--;
      let dx = c;
      while (dx < COLS - 1 && lv.grid[r]?.charAt(dx) !== 'B') dx++;
      return lv.grid[r]?.charAt(sx) === 'B' && lv.grid[r]?.charAt(dx) === 'B' && dx - sx <= 6;
    };
    const fuori = (inAlto: boolean): number => {
      let usciti = 0;
      for (let seed = 1; seed <= 6; seed++) {
        const s = playing(livello('Torri di sapone'), seed);
        sveglia(s);
        s.enemies = s.enemies.filter((e) => e.kind === 'hopper');
        expect(s.enemies.every(dentro)).toBe(true);
        for (let t = 0; t < 60 * 20; t++) {
          // la rana ferma: in basso sul pavimento, oppure in cima sopra le vasche
          s.player.x = 14 * TILE;
          s.player.y = inAlto ? 5 * TILE : (ROWS - 3) * TILE;
          s.player.vy = 0;
          s.player.invuln = 2;
          s.levelTick = 0;
          step(s, NO_INPUT);
        }
        usciti += s.enemies.filter((e) => !dentro(e)).length;
      }
      return usciti;
    };
    expect(fuori(false)).toBe(0);
    // dall'alto ne esce qualcuno, ma non la maggior parte: "quasi" non riescono
    const n = fuori(true);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThan(6 * 4 / 2);
  });

  it('SSR-RIVA-07: il Saltarello tenta il salto grande solo con la rana quasi sopra, e non sempre', () => {
    const salti = (dx: number): { grandi: number; piccoli: number } => {
      let grandi = 0;
      let piccoli = 0;
      for (let seed = 1; seed <= 30; seed++) {
        const s = playing(livello('Torri di sapone'), seed);
        sveglia(s);
        const e = s.enemies.find((x) => x.kind === 'hopper')!;
        s.enemies = [e];
        for (let t = 0; t < 200; t++) {
          s.player.x = e.x + dx;
          s.player.y = e.y - 5 * TILE;
          s.player.vy = 0;
          s.player.invuln = 2;
          s.levelTick = 0;
          const g = e.grounded;
          step(s, NO_INPUT);
          if (g && e.vy === JUMP_V + GRAVITY) grandi++;
          else if (g && e.vy === HOP_V + GRAVITY) piccoli++;
        }
      }
      return { grandi, piccoli };
    };
    const sopra = salti(0);
    expect(sopra.grandi).toBeGreaterThan(0);
    expect(sopra.piccoli).toBeGreaterThan(sopra.grandi); // non sempre
    expect(salti(4 * TILE).grandi).toBe(0); // più in alto ma di lato: saltello normale
  });

  it('SSR-RIVA-04: nei temi d\'acqua i mostri cambiano veste, non comportamento; è solo grafica', () => {
    expect(spriteOf('hopper', 5)[0]).toBe('pesce');
    expect(spriteOf('flier', 6)).toEqual(['libellula', 'libellula2']);
    expect(spriteOf('hopper', 4)[0]).toBe('hopper');
    expect(spriteOf('walker', 6)[0]).toBe('walker');
    const s = playing(livello('Zigzag'));
    const { ctx, log } = registratore();
    new Renderer(ctx, telaFinta()).draw(s, false);
    expect(log.some((l) => l.includes('fillStyle=#9fe8ff') || l.includes('fillStyle=#7fd0e0'))).toBe(true);
    // stessa partita con o senza acqua dipinta
    const partita = (tema: number): string => {
      const q = playing(livello('Zigzag'), 4);
      q.level = { ...q.level, theme: tema };
      for (let i = 0; i < 600; i++) step(q, inp({ right: i % 80 < 40, left: i % 80 >= 40, fire: i % 25 === 0 }));
      return JSON.stringify({ ...q, level: null, rooms: null });
    };
    expect(partita(6)).toBe(partita(1));
  });
});

/** Definizione di uno schema della campagna per nome. */
function livelloDef(nome: string): LevelDef {
  return CAMPAGNA.find((d) => d.name === nome)!;
}

/** Aspetto di una riga in un tema, per indice di tema. */
function fasciaDiTema(tema: number, riga: number): ReturnType<typeof fasciaDi> {
  return fasciaDi(temaDi(tema), riga);
}

// ------------------------------------------------------------ scogli e tenda d'alghe

describe('Scogli', () => {
  const atto3 = (): LevelDef[] => CAMPAGNA.filter((d) => d.atto === 3);
  const tipi = (d: LevelDef): string[] => parseRooms(d).flatMap((lv) => lv.enemies.map((e) => e.kind));
  const debutto = (k: string): number => CAMPAGNA.findIndex((d) => tipi(d).includes(k));

  it('SSR-SCOGLI-01: il terzo atto è sott\'acqua fra gli scogli; debuttano il Gommolo e il Chicco, l\'imbuto chiude', () => {
    const a = atto3();
    expect(a.map((d) => d.name)).toEqual(['Scogliera', 'Arco di corallo', 'Faraglioni', 'Secche', 'Imbuto']);
    for (const d of a) expect(temaDi(d.theme).sottacqua, d.name).toBe(true);
    const primo = CAMPAGNA.indexOf(a[0]!);
    expect(debutto('bouncer')).toBe(primo);
    expect(CAMPAGNA[debutto('popper')]!.atto).toBe(3);
    for (const d of a) expect(tipi(d), d.name).not.toContain('ghost');
  });

  it('SSR-TENDA-01: la tenda d\'alghe è aria per la rana e per le bolle, un muro per i mostri', () => {
    const lv = parseLevel(livelloDef('Imbuto'));
    const g = gridMostri(lv.grid);
    expect(lv.grid.some((r) => r.includes('|'))).toBe(true);
    lv.grid.forEach((r, i) => {
      for (let c = 0; c < r.length; c++) {
        if (r.charAt(c) === '|' || r.charAt(c) === ',') {
          expect(solidAt(lv.grid, c, i)).toBe(false);
          expect(blockAt(g, c, i)).toBe(true);
        } else {
          expect(g[i]!.charAt(c)).toBe(r.charAt(c));
        }
      }
    });
    const senza = parseLevel(livelloDef('Omaggio')).grid;
    expect(gridMostri(senza)).toBe(senza); // senza tende la griglia è la stessa
    expect(() => parseLevel({ name: 'x', theme: 0, inner: [...livelloDef('Imbuto').inner.slice(0, 25), '.|'.padEnd(28, '.')] })).not.toThrow();
  });

  it('SSR-TENDA-02: in Imbuto nessun mostro entra nel rifugio; la rana esce e rientra, e ci spara attraverso', () => {
    const lv = parseLevel(livelloDef('Imbuto'));
    // il rifugio: a sinistra della tenda, sotto il suo tetto
    const tenda = lv.grid.findIndex((r) => r.includes('|'));
    const colTenda = lv.grid[tenda]!.indexOf('|');
    const nelRifugio = (b: { x: number; y: number }): boolean => b.x + ENT <= colTenda * TILE && b.y >= tenda * TILE;
    for (let seed = 1; seed <= 8; seed++) {
      const s = playing(livello('Imbuto'), seed);
      sveglia(s);
      for (let t = 0; t < 60 * 40; t++) {
        s.player.invuln = 2;
        step(s, NO_INPUT);
        for (const e of s.enemies) expect(nelRifugio(e), `seme ${seed}, tick ${t}: ${e.kind} nel rifugio`).toBe(false);
      }
    }
    const s = playing(livello('Imbuto'));
    // mostri addormentati in cima: innocui, e lo schema non si chiude
    for (const e of s.enemies) {
      e.asleep = 1e9;
      e.y = TOP_Y;
    }
    s.player.invuln = 1e9;
    run(s, 30, inp({ right: true })); // fuori, prima della buca centrale del fondo
    expect(s.player.x, 'la rana esce').toBeGreaterThan(colTenda * TILE);
    run(s, 50, inp({ left: true }));
    expect(nelRifugio(s.player), `e rientra: ${s.player.x / TILE},${s.player.y / TILE}`).toBe(true);
    // vicino alla tenda, dentro: si affaccia e spara
    s.player.x = (colTenda - 2) * TILE;
    s.player.facing = 1;
    step(s, inp({ fire: true }));
    run(s, 30);
    expect(s.bubbles.some((b) => b.x > colTenda * TILE), 'la bolla attraversa la tenda').toBe(true);
    // neanche un mostro spinto via (scudo) ci finisce dentro
    const k = playing(livello('Imbuto'));
    k.enemies = k.enemies.slice(0, 1);
    const e = k.enemies[0]!;
    Object.assign(e, { kind: 'hopper', asleep: 0, x: (colTenda + 4) * TILE, y: 23 * TILE, vy: 0, knock: 40, knockVx: -48 });
    k.player.x = 20 * TILE;
    k.player.invuln = 1e9;
    let minX = e.x;
    for (let t = 0; t < 40; t++) {
      step(k, NO_INPUT);
      minX = Math.min(minX, e.x);
      expect(nelRifugio(e), `spinto, tick ${t}`).toBe(false);
    }
    expect(minX, 'spinto fino alla tenda, e lì rimbalza').toBe((colTenda + 1) * TILE);
  });

  it('SSR-SCOGLI-02: sott\'acqua le alghe sono rade e salgono bollicine; è solo grafica', () => {
    const s = playing(livello('Scogliera'));
    const { ctx, log } = registratore();
    new Renderer(ctx, telaFinta()).draw(s, false);
    expect(log.some((l) => l.startsWith('fillStyle=rgba(200,240,255'))).toBe(true);
    const partita = (tema: number): string => {
      const q = playing(livello('Scogliera'), 6);
      q.level = { ...q.level, theme: tema };
      for (let i = 0; i < 600; i++) step(q, inp({ right: i % 70 < 35, left: i % 70 >= 35, fire: i % 20 === 0, jump: i % 50 === 0 }));
      return JSON.stringify({ ...q, level: null, rooms: null });
    };
    expect(partita(7)).toBe(partita(0));
    // il rifugio dell'Imbuto si vede: una grotta in ombra
    // (lo strato fisso dello schema si disegna su una tela a parte: qui si registra anche quella)
    const grotte = (q: GameState): number => {
      const r = registratore();
      const tela = (): HTMLCanvasElement => ({ width: 0, height: 0, getContext: () => r.ctx } as unknown as HTMLCanvasElement);
      new Renderer(r.ctx, tela).draw(q, false);
      return r.log.filter((l) => l === `fillStyle=${GROTTA}`).length;
    };
    const im = playing(livello('Imbuto'));
    const caselle = im.level.grid.join('').split(',').length - 1;
    expect(caselle).toBeGreaterThan(0);
    expect(grotte(im)).toBe(caselle);
    expect(grotte(s)).toBe(0);
    // la tenda si disegna dove c'è, e le bollicine che salgono solo sott'acqua
    const colori = (q: GameState): string[] => {
      const r = registratore();
      new Renderer(r.ctx, telaFinta()).draw(q, false);
      return r.log;
    };
    expect(colori(im)).toContain('fillStyle=#3fcf8f');
    expect(colori(s)).not.toContain('fillStyle=#3fcf8f');
    // alghe rade: una colonna di tasselli su tre, più alte dell'erba del prato
    const fili = grassBlades(s.level.grid, 0, []);
    const alghe = filiDelTema(temaDi(7), fili, 0);
    const prato = filiDelTema({ ...temaDi(7), sottacqua: false }, fili, 0);
    expect(alghe.length).toBeGreaterThan(0);
    expect(alghe.length).toBeLessThan(prato.length / 2);
    for (const f of alghe) expect((f.x >> 3) % 3).toBe(0);
    expect(new Renderer(registratore().ctx, telaFinta()).filiVisibili(s)).toEqual(filiDelTema(temaDi(7), grassBlades(s.level.grid, s.tick, [...s.enemies, s.player]), s.tick));
    expect(Math.min(...alghe.map((f) => f.h))).toBeGreaterThan(Math.min(...prato.map((f) => f.h)));
    const asciutto = playing(livello('Omaggio'));
    expect(colori(asciutto).some((l) => l.startsWith('fillStyle=rgba(200,240,255'))).toBe(false);
  });
});

describe('Grafica e audio', () => {
  it('SSR-TITOLO-01: le scritte del titolo e della presentazione hanno il contorno pieno e un velo scuro dietro', () => {
    // il contorno: un rettangolo scuro attorno a ogni tratto, oltre all'ombra
    const conta = (contorno: boolean): string[] => {
      const r = registratore();
      drawPixelText(r.ctx, 'BOLLA', 50, 50, 1, '#ffffff', 'center', '#0b0820', contorno);
      return r.log.filter((l) => l.startsWith('fillRect('));
    };
    const semplice = conta(false);
    const pieno = conta(true);
    expect(pieno.length).toBe(semplice.length / 2 * 3);
    expect(pieno.some((l) => !semplice.includes(l))).toBe(true);
    const disegna = (mode: GameState['mode']): string[] => {
      const s = playing(livello('Omaggio'));
      s.mode = mode;
      const r = registratore();
      new Renderer(r.ctx, telaFinta()).draw(s, false);
      return r.log;
    };
    const titolo = disegna('title');
    // nell'attesa il velo è leggero, perché la demo si veda; col menu aperto più scuro (SR-TITOLO)
    expect(TITLE_VEIL).toBeLessThan(TITLE_VEIL_MENU);
    expect(TITLE_VEIL_MENU).toBeGreaterThanOrEqual(0.6);
    expect(titolo).toContain(`fillStyle=rgba(8,6,24,${TITLE_VEIL})`);
    // e il logo è disegnato proprio col contorno
    const atteso = registratore();
    drawPixelText(atteso.ctx, 'SAPONELLA', 128, 82, 4, '#8fe8ff', 'center', '#0b0820', true);
    for (const l of atteso.log.filter((x) => x.startsWith('fillRect('))) expect(titolo).toContain(l);
    // in gioco le scritte restano con la sola ombra: il contorno non si porta dietro dal titolo
    const s = playing(livello('Omaggio'));
    const fresco = registratore();
    new Renderer(fresco.ctx, telaFinta()).draw(s, false);
    const r = registratore();
    const stesso = new Renderer(r.ctx, telaFinta());
    stesso.draw({ ...s, mode: 'title' }, false);
    r.log.length = 0;
    stesso.draw(s, false);
    expect(r.log).toEqual(fresco.log);
  });

  it('SSR-SPR-01: ogni sprite è 16x16 e usa solo colori della palette', () => {
    for (const n of SPRITE_NAMES) {
      const full = expand(SPRITES[n]);
      expect(full, n).toHaveLength(16);
      for (const row of full) {
        expect(row, n).toHaveLength(16);
        for (const ch of row) expect(ch === '.' || ch in PALETTE, `${n}: '${ch}'`).toBe(true);
      }
    }
  });

  it('SSR-AUD-01: ogni evento sonoro ha una definizione valida', () => {
    expect(Object.keys(SFX).sort()).toEqual([...SFX_NAMES].sort());
    for (const n of SFX_NAMES) {
      const d = SFX[n];
      expect(d.seq.length).toBeGreaterThan(0);
      expect(d.noteDur).toBeGreaterThan(0);
      expect(d.slide).toBeGreaterThan(0);
      expect(d.vol).toBeGreaterThan(0);
      expect(d.vol).toBeLessThanOrEqual(0.3);
    }
  });
});

// ------------------------------------------------------------ packaging

describe('Packaging single-file', () => {
  it('SSR-PKG-01: codifica Base64 reversibile anche con testo UTF-8', () => {
    const txt = 'Livello «Tempesta» — città, perché ✓ 🫧';
    expect(decodeBase64(encodeBase64(txt))).toBe(txt);
    expect(encodeBase64(txt)).toMatch(/^[A-Za-z0-9+/=]+$/);
  });

  it('SSR-PKG-02: il payload è in un contenitore non eseguibile e l\'HTML non ha risorse esterne', async () => {
    const html = await buildHtml();
    expect(html).toContain('<script id="app-payload" type="text/plain">');
    expect(html).not.toMatch(/<script[^>]+src=/i);
    expect(html).not.toMatch(/<link[^>]+href=/i);
    expect(html).not.toMatch(/https?:\/\//i);
    expect(() => assembleHtml('<html></html>', 'x')).toThrow();
    // "$&" nel codice non deve essere interpretato come pattern di sostituzione
    expect(assembleHtml('<!--PAYLOAD--><!--BOOT-->', '"$&"')).toContain(encodeBase64('"$&"'));
  });

  it('SSR-DEV-11: il pulsante DEV accende e spegne i comandi, e fa comparire la barra con SCEGLI', async () => {
    const html = await buildHtml();
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true });
    const w = dom.window as unknown as Window & typeof globalThis;
    await new Promise((r) => setTimeout(r, 250));
    const game = w.__SAPONELLA__!;
    const doc = w.document;
    expect(game.state.dev.enabled).toBe(false);
    expect(doc.body.classList.contains('dev')).toBe(false);
    // il pulsante sta fra le icone di servizio, non fra i comandi di gioco
    expect(doc.querySelector('#utils #btn-dev')).not.toBeNull();
    expect(doc.querySelector('#pad #btn-dev')).toBeNull();
    const tocca = (id: string): void => {
      doc.getElementById(id)!.dispatchEvent(new w.Event('pointerdown', { bubbles: true }));
    };
    tocca('btn-dev');
    await new Promise((r) => setTimeout(r, 120));
    expect(game.state.dev.enabled).toBe(true);
    expect(game.state.dev.panel).toBe(true);
    expect(doc.body.classList.contains('dev')).toBe(true);
    expect(doc.getElementById('dev-select')).not.toBeNull();
    // e la scelta del livello funziona davvero dalla barra
    const prima = game.state.levelIndex;
    tocca('dev-next');
    await new Promise((r) => setTimeout(r, 120));
    expect(game.state.levelIndex).toBe(prima + 1);
    // secondo tocco: si spegne e la barra sparisce
    tocca('btn-dev');
    await new Promise((r) => setTimeout(r, 120));
    expect(game.state.dev.enabled).toBe(false);
    expect(doc.body.classList.contains('dev')).toBe(false);
    dom.window.close();
  }, 20000);

  it('SSR-GFX-05: nel file impacchettato T e il pulsante cambiano grafica, #matrix parte già così', async () => {
    const html = await buildHtml();
    const avvia = async (url: string): Promise<{ w: Window & typeof globalThis; close: () => void }> => {
      const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url });
      await new Promise((r) => setTimeout(r, 250));
      return { w: dom.window as unknown as Window & typeof globalThis, close: () => dom.window.close() };
    };
    const a = await avvia('https://esempio.invalid/saponella.html');
    const game = a.w.__SAPONELLA__!;
    expect(game.gfx()).toBe('pixel');
    expect(a.w.document.body.classList.contains('matrix')).toBe(false);
    a.w.dispatchEvent(new a.w.KeyboardEvent('keydown', { code: 'KeyT' }));
    expect(game.gfx()).toBe('matrix');
    expect(a.w.document.body.classList.contains('matrix')).toBe(true);
    // il pulsante fa lo stesso, e lo stato di gioco non se ne accorge
    const tick = game.state.tick;
    a.w.document.getElementById('btn-gfx')!.dispatchEvent(new a.w.Event('pointerdown', { bubbles: true }));
    expect(game.gfx()).toBe('pixel');
    await new Promise((r) => setTimeout(r, 120));
    expect(game.state.tick).toBeGreaterThan(tick); // il gioco continua a girare
    a.close();
    const b = await avvia('https://esempio.invalid/saponella.html#matrix');
    expect(b.w.__SAPONELLA__!.gfx()).toBe('matrix');
    b.close();
  }, 20000);

  it('SSR-UI-01: i comandi non possono traboccare e audio/pausa stanno fuori dalla fila', async () => {
    const html = await buildHtml();
    const dom = new JSDOM(html);
    const doc = dom.window.document;
    const pad = doc.getElementById('pad')!;
    // i tre comandi di gioco stanno nella fila; audio e pausa no (hanno priorità minore)
    for (const id of ['dpad', 'btn-shield', 'btn-jump', 'btn-fire']) {
      expect(pad.querySelector(`#${id}`), id).not.toBeNull();
    }
    for (const id of ['btn-mute', 'btn-pause']) {
      expect(pad.querySelector(`#${id}`), id).toBeNull();
      expect(doc.querySelector(`#utils #${id}`), id).not.toBeNull();
    }
    const css = doc.querySelector('style')!.textContent ?? '';
    const regola = (sel: string): string => new RegExp(`\\${sel}\\s*\\{([^}]*)\\}`).exec(css.replace(/\n\s*/g, ''))?.[1] ?? '';
    // colonne che possono restringersi e pulsanti a frazione: la somma non può superare lo schermo
    expect(regola('#pad')).toContain('minmax(0,');
    // azioni a triangolo: griglia a due colonne frazionarie, SCUDO sopra, SALTO e BOLLA sotto
    const griglia = regola('.actions');
    expect(griglia).toContain('grid-template-columns:repeat(2,minmax(0,1fr))');
    expect(griglia).toMatch(/grid-template-areas:\s*"scudo scudo"\s*"salto bolla"/);
    expect(regola('#btn-shield')).toContain('grid-area:scudo');
    expect(regola('#btn-jump')).toContain('grid-area:salto');
    expect(regola('#btn-fire')).toContain('grid-area:bolla');
    const azioni = regola('.actions button');
    expect(azioni, 'larghezza relativa alla colonna').toContain('width:100%');
    expect(azioni).toContain('min-width:0');
    // frecce della croce più grandi
    const croce = regola('#dpad');
    const dimensione = /font-size:clamp\((\d+)px/.exec(croce);
    expect(Number(dimensione?.[1] ?? 0)).toBeGreaterThanOrEqual(30);
    // nessuna larghezza fissa in vw nella fila: era la causa del pulsante BOLLA fuori schermo
    for (const sel of ['#pad', '.actions', '.actions button', '#btn-shield', '#btn-jump', '#btn-fire']) {
      expect(regola(sel), sel).not.toMatch(/(^|[^-])width:\s*min\([^)]*vw/);
    }
    dom.window.close();
  });

  it('SSR-PKG-03: smoke test in jsdom: il file si avvia, gira e risponde alla tastiera', async () => {
    const html = await buildHtml();
    const errors: string[] = [];
    const vc = new VirtualConsole();
    vc.on('jsdomError', (e: Error) => {
      if (!/Not implemented/i.test(e.message)) errors.push(e.message);
    });
    vc.on('error', (m: unknown) => errors.push(String(m)));
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
    const w = dom.window as unknown as Window & typeof globalThis;
    await new Promise((r) => setTimeout(r, 300));
    const game = w.__SAPONELLA__;
    expect(errors).toEqual([]);
    expect(game).toBeDefined();
    expect(w.document.body.classList.contains('ready')).toBe(true);
    const canvas = w.document.getElementById('screen') as HTMLCanvasElement;
    expect(canvas.width).toBe(768);
    expect(game!.state.tick).toBeGreaterThan(0);
    expect(game!.state.mode).toBe('title');
    // un tasto apre il menu, BOLLA su 1 GIOCATORE fa partire
    for (let k = 0; k < 2; k++) {
      w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyX' }));
      await new Promise((r) => setTimeout(r, 120));
      w.dispatchEvent(new w.KeyboardEvent('keyup', { code: 'KeyX' }));
      await new Promise((r) => setTimeout(r, 120));
    }
    expect(game!.state.mode).not.toBe('title');
    // la modalità sviluppatore non si accende da sola né con i tasti di gioco
    expect(game!.state.dev.enabled).toBe(false);
    expect(w.document.body.classList.contains('dev')).toBe(false);
    dom.window.close();
  });

  it('SSR-FONT-07: nella pagina ogni pulsante e l\'aiuto sono scritti col font a pixel, con il testo per i lettori', async () => {
    const html = await buildHtml();
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://esempio.invalid/saponella.html' });
    const w = dom.window as unknown as Window & typeof globalThis;
    await new Promise((r) => setTimeout(r, 300));
    const doc = w.document;
    const pulsanti = [...doc.querySelectorAll('#utils button, .actions button, #devbar button, #dpad span')];
    expect(pulsanti.length).toBeGreaterThan(20);
    for (const b of pulsanti) {
      expect(b.querySelector('svg.px'), b.id).not.toBeNull();
      expect(b.getAttribute('aria-label'), b.id).toBeTruthy();
      expect((b.textContent ?? '').trim(), b.id).toBe(''); // nessun testo nel font del sistema
    }
    // l'aiuto nasce dai tasti veri
    const aiuto = doc.getElementById('help')!;
    expect(aiuto.querySelectorAll('svg.px').length).toBeGreaterThan(5);
    expect(aiuto.getAttribute('aria-label')).toContain('Z / K SALTO');
    // il CSS dà altezze multiple di 7 px alle scritte: pixel interi
    const css = doc.querySelector('style')!.textContent ?? '';
    expect(css).toMatch(/svg\.px\{[^}]*height:14px/);
    dom.window.close();
  });

  it('SSR-INPUT-11: nel file impacchettato con O si aprono i comandi; si rimappa, si salva e l\'aiuto cambia; Esc chiude', async () => {
    const html = await buildHtml();
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://esempio.invalid/saponella.html' });
    const w = dom.window as unknown as Window & typeof globalThis;
    await new Promise((r) => setTimeout(r, 300));
    const doc = w.document;
    const premi = (code: string): void => void w.dispatchEvent(new w.KeyboardEvent('keydown', { code, cancelable: true }));
    const finestra = doc.getElementById('keys')!;
    expect(finestra.hidden).toBe(true);
    premi('KeyO');
    expect(finestra.hidden).toBe(false);
    const tick = w.__SAPONELLA__!.state.tick;
    await new Promise((r) => setTimeout(r, 120));
    expect(w.__SAPONELLA__!.state.tick).toBe(tick); // gioco in pausa mentre si scelgono i tasti
    const salto = finestra.querySelector<HTMLButtonElement>('.key[data-action="jump"][data-index="0"]')!;
    salto.click();
    premi('KeyV');
    const salvato = JSON.parse(w.localStorage.getItem('saponella.comandi.v2')!) as Controls & { version: number };
    expect([salvato.version, salvato.keys.classico.jump[0]]).toEqual([2, 'KeyV']);
    expect(doc.getElementById('help')!.getAttribute('aria-label')).toContain('V / K SALTO');
    // un tasto riservato non si assegna
    finestra.querySelector<HTMLButtonElement>('.key[data-action="fire"][data-index="0"]')!.click();
    premi('KeyP');
    expect((JSON.parse(w.localStorage.getItem('saponella.comandi.v2')!) as Controls).keys.classico.fire[0]).toBe('KeyX');
    premi('Escape');
    expect(finestra.hidden).toBe(true);
    await new Promise((r) => setTimeout(r, 120));
    expect(w.__SAPONELLA__!.state.tick).toBeGreaterThan(tick); // e riparte
    // Start sul pad mette in pausa, e una seconda pressione riprende
    let start = false;
    const pad = (): unknown => ({
      index: 0, id: 'Pad', connected: true, axes: [0, 0],
      buttons: Array.from({ length: 17 }, (_, b) => ({ pressed: start && b === 9, value: 0 })),
    });
    Object.defineProperty(w.navigator, 'getGamepads', { configurable: true, value: () => [pad()] });
    start = true;
    await new Promise((r) => setTimeout(r, 80));
    start = false;
    await new Promise((r) => setTimeout(r, 80));
    const fermo = w.__SAPONELLA__!.state.tick;
    await new Promise((r) => setTimeout(r, 120));
    expect(w.__SAPONELLA__!.state.tick, 'in pausa dal pad').toBe(fermo);
    start = true;
    await new Promise((r) => setTimeout(r, 80));
    start = false;
    await new Promise((r) => setTimeout(r, 120));
    expect(w.__SAPONELLA__!.state.tick, 'ripresa dal pad').toBeGreaterThan(fermo);
    dom.window.close();
  });

  it('SSR-DEV-10: nel file impacchettato, #dev accende la modalità e mostra la barra comandi', async () => {
    const html = await buildHtml();
    const errors: string[] = [];
    const vc = new VirtualConsole();
    vc.on('jsdomError', (e: Error) => {
      if (!/Not implemented/i.test(e.message)) errors.push(e.message);
    });
    vc.on('error', (m: unknown) => errors.push(String(m)));
    const dom = new JSDOM(html, {
      runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
      url: 'https://esempio.invalid/saponella.html#dev',
    });
    const w = dom.window as unknown as Window & typeof globalThis;
    await new Promise((r) => setTimeout(r, 300));
    const game = w.__SAPONELLA__;
    expect(errors).toEqual([]);
    expect(game!.state.dev.enabled).toBe(true);
    expect(w.document.body.classList.contains('dev')).toBe(true);
    // nel titolo la pagina si chiude senza domande (SSR-INPUT-10)
    const esci = (): boolean => !w.dispatchEvent(new w.Event('beforeunload', { cancelable: true }));
    expect(game!.state.mode).toBe('title');
    expect(esci()).toBe(false);
    // il pulsante "LIV ▶" carica davvero il livello successivo
    const before = game!.state.levelIndex;
    w.document.getElementById('dev-next')!.dispatchEvent(new w.Event('pointerdown', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    expect(game!.state.levelIndex).toBe(before + 1);
    expect(game!.state.dev.used).toBe(true);
    // a partita avviata chiede conferma (Ctrl+W per sbaglio)
    expect(['intro', 'play']).toContain(game!.state.mode);
    expect(esci()).toBe(true);
    // i tasti di sviluppo funzionano anche da soli, dove K e L sono di gioco: I accende il god mode,
    // E svuota, mentre L spara una bolla e non cambia lettera (SSR-DEV-12)
    const tasto = (code: string): void => void w.dispatchEvent(new w.KeyboardEvent('keydown', { code, cancelable: true }));
    expect(game!.state.dev.godMode).toBe(false);
    tasto('KeyI');
    expect(game!.state.dev.godMode).toBe(true);
    tasto('KeyI');
    expect(game!.state.dev.godMode).toBe(false);
    game!.state.mode = 'play';
    tasto('KeyE');
    expect(game!.state.enemies).toEqual([]);
    dom.window.close();
  });
});


// ------------------------------------------------------------ novità 1.28

/** Il corpo 16x16 (con 2 px di margine) tocca un tassello pieno, come lo vedono i mostri? */
function nelMuro(s: GameState, e: { x: number; y: number }): boolean {
  const g = gridMostri(s.level.grid);
  const c0 = Math.floor((e.x + 2 * SUB) / TILE);
  const c1 = Math.floor((e.x + ENT - 2 * SUB - 1) / TILE);
  const r0 = Math.floor((e.y + 2 * SUB) / TILE);
  const r1 = Math.floor((e.y + ENT - 2 * SUB - 1) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (solidAt(g, c, r)) return true;
  return false;
}

/** Primo tuffo senza mostri, in una partita che non finisce. */
function riva(): GameState {
  const s = playing(livello('Primo tuffo'));
  s.enemies = [];
  s.mode = 'clear';
  s.modeTimer = 1e9;
  return s;
}

function nemico(s: GameState, kind: EnemyKind, x: number, y: number): Enemy {
  const e: Enemy = {
    id: s.nextId++, kind, x, y, vx: 0, vy: 0, grounded: false, facing: 1, angry: false, timer: 0,
    phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0,
  };
  s.enemies.push(e);
  return e;
}

describe('Acqua vera (SR-ACQUA)', () => {
  it('SSR-ACQUA-01: dentro l\'acqua la rana salta più basso; il modello di raggiungibilità ne tiene conto', () => {
    const s = riva();
    const pelo = s.level.acqua! * TILE;
    s.player.x = 5 * TILE;
    s.player.y = 23 * TILE;
    run(s, 10);
    expect(s.player.grounded).toBe(true);
    expect(inAcqua(s.level, s.player)).toBe(true);
    const y0 = s.player.y;
    let minAcqua = y0;
    step(s, inp({ jump: true }));
    for (let t0 = 0; t0 < 60; t0++) {
      step(s, NO_INPUT);
      minAcqua = Math.min(minAcqua, s.player.y);
    }
    const b = sandbox();
    const y1 = b.player.y;
    let minAsciutto = y1;
    step(b, inp({ jump: true }));
    for (let t0 = 0; t0 < 60; t0++) {
      step(b, NO_INPUT);
      minAsciutto = Math.min(minAsciutto, b.player.y);
    }
    expect(y0 - minAcqua).toBeLessThan(y1 - minAsciutto);
    expect(y0 - minAcqua).toBeGreaterThan(JUMP_ROWS_ACQUA * TILE);
    expect(y0 - minAcqua).toBeLessThan((JUMP_ROWS_ACQUA + 1) * TILE);
    expect(JUMP_ROWS_ACQUA).toBeLessThan(JUMP_ROWS);
    expect(pelo).toBeGreaterThan(0);
    // la portata del salto dall'acqua è più corta anche di lato
    for (let dr = 0; dr <= JUMP_ROWS_ACQUA; dr++) expect(jumpReach(dr, true)).toBeLessThanOrEqual(jumpReach(dr));
    expect(jumpReach(JUMP_ROWS_ACQUA + 1, true)).toBe(-1);
  });

  it('SSR-ACQUA-02: nell\'acqua i mostri di terra vanno a metà velocità; i volanti e il Guizzo no', () => {
    const s = riva();
    const dentro = nemico(s, 'cubo', 5 * TILE, 23 * TILE);
    const fuori = nemico(s, 'cubo', 5 * TILE, 2 * TILE);
    s.mode = 'play';
    s.player.invuln = 1e9;
    run(s, 6);
    const passo = (e: Enemy): number => {
      const x0 = e.x;
      step(s, NO_INPUT);
      return Math.abs(e.x - x0);
    };
    expect(inAcqua(s.level, dentro)).toBe(true);
    expect(passo(dentro)).toBe(ENEMY_SPEC.cubo.speed >> 1);
    expect(inAcqua(s.level, fuori)).toBe(false);
    expect(passo(fuori)).toBe(ENEMY_SPEC.cubo.speed);
    // il Guizzo nuota a velocità piena
    s.enemies = [];
    const g = nemico(s, 'guizzo', 12 * TILE, 23 * TILE);
    g.timer = 999;
    g.quota = g.y;
    expect(passo(g)).toBe(ENEMY_SPEC.guizzo.speed);
  });

  it('SSR-ACQUA-03: si imbolla solo fuori dall\'acqua; la bolla nell\'acqua sale e resta a galla sul pelo', () => {
    const s = riva();
    const pelo = s.level.acqua! * TILE;
    const e = nemico(s, 'cubo', 5 * TILE, 23 * TILE);
    e.timer = 999;
    s.bubbles.push({ id: s.nextId++, x: e.x, y: e.y, vx: 0, phase: 'shot', age: 0, trapped: null, squash: 0 });
    step(s, NO_INPUT);
    expect(s.bubbles[0]!.trapped).toBeNull();
    expect(s.enemies).toContain(e);
    s.enemies = [];
    run(s, 300);
    const b = s.bubbles[0]!;
    expect(b.y).toBe(pelo - ENT / 2); // a galla, mezza fuori
    run(s, 100);
    expect(b.y).toBe(pelo - ENT / 2); // e non va al soffitto
    // basta che uno dei due sia nell'acqua: mostro appena sopra il pelo e bolla appena sotto, o il
    // contrario, e non si cattura
    s.bubbles = [];
    s.enemies = [];
    const sopra = nemico(s, 'cubo', 14 * TILE, pelo - ENT / 2 - SUB);
    sopra.timer = 999;
    s.bubbles.push({ id: s.nextId++, x: sopra.x, y: pelo - ENT / 2 + 2 * SUB, vx: 0, phase: 'shot', age: 0, trapped: null, squash: 0 });
    expect(inAcqua(s.level, sopra)).toBe(false);
    expect(inAcqua(s.level, s.bubbles[0]!)).toBe(true);
    step(s, NO_INPUT);
    expect(s.bubbles[0]!.trapped).toBeNull();
    s.bubbles = [];
    s.enemies = [];
    const sotto = nemico(s, 'cubo', 14 * TILE, pelo - ENT / 2 + 2 * SUB);
    sotto.timer = 999;
    sotto.grounded = true;
    s.bubbles.push({ id: s.nextId++, x: sotto.x, y: pelo - ENT / 2 - SUB, vx: 0, phase: 'shot', age: 0, trapped: null, squash: 0 });
    expect(inAcqua(s.level, sotto)).toBe(true);
    expect(inAcqua(s.level, s.bubbles[0]!)).toBe(false);
    step(s, NO_INPUT);
    expect(s.bubbles[0]!.trapped).toBeNull();
    s.bubbles = [];
    s.enemies = [];
    // fuori dall'acqua la bolla cattura come sempre
    const f = nemico(s, 'cubo', 5 * TILE, 2 * TILE);
    s.bubbles.push({ id: s.nextId++, x: f.x, y: f.y, vx: 0, phase: 'shot', age: 0, trapped: null, squash: 0 });
    step(s, NO_INPUT);
    expect(s.bubbles.some((q) => q.trapped?.kind === 'cubo')).toBe(true);
  });

  it('SSR-ACQUA-04: il parser rifiuta un pelo fuori quota; l\'acqua pesa nella difficoltà', () => {
    expect(() => parseLevel({ ...BANCO, acqua: 2 })).toThrow(LevelError);
    expect(() => parseLevel({ ...BANCO, acqua: ROWS - 1 })).toThrow(LevelError);
    expect(parseLevel({ ...BANCO, acqua: 20 }).acqua).toBe(20);
    expect(parseLevel(BANCO).acqua).toBeNull();
    expect(difficultyOf({ ...BANCO, acqua: 20 }) - difficultyOf(BANCO)).toBeCloseTo(ACQUA_DIFFICULTY);
    // il modello di raggiungibilità: un ripiano 5 righe sopra il pavimento si raggiunge all'asciutto,
    // non dall'acqua
    const E = '............................';
    const prova: LevelDef = {
      name: 'prova', theme: 0,
      inner: ['#'.repeat(28), ...Array<string>(19).fill(E), '##########..........########', E, E, 'P' + E.slice(1), E, '#'.repeat(28)],
    };
    expect(unreachable(parseLevel(prova))).toEqual([]);
    expect(unreachable(parseLevel({ ...prova, acqua: 22 })).length).toBeGreaterThan(0);
  });
});

describe('Mostri nuovi (SR-GUIZZO, SR-PIPI, SR-VOLO)', () => {
  it('SSR-GUIZZO-01: nuota nell\'acqua senza gravità, guizza fuori e ricade', () => {
    const s = riva();
    const pelo = s.level.acqua! * TILE;
    const g = nemico(s, 'guizzo', 6 * TILE, 23 * TILE);
    g.timer = 120;
    s.mode = 'play';
    s.player.invuln = 1e9;
    let fuori = false;
    let rientrato = false;
    for (let t0 = 0; t0 < 600; t0++) {
      step(s, NO_INPUT);
      if (!s.enemies.includes(g)) break;
      // nuotando non entra nei tasselli (in aria, come tutti, passa i ripiani da sotto)
      if (inAcqua(s.level, g) && g.vy === 0) expect(nelMuro(s, g), `tick ${t0}`).toBe(false);
      if (g.y + ENT < pelo) fuori = true;
      if (fuori && inAcqua(s.level, g)) rientrato = true;
      if (inAcqua(s.level, g) && g.vy === 0) expect(g.y).toBeGreaterThanOrEqual(pelo - ENT / 2);
    }
    expect(fuori, 'è saltato fuori dall\'acqua').toBe(true);
    expect(rientrato, 'è ricaduto in acqua').toBe(true);
  });

  it('SSR-GUIZZO-02: nell\'acqua non si cattura; fuori, mentre guizza, sì', () => {
    const s = riva();
    const g = nemico(s, 'guizzo', 6 * TILE, 23 * TILE);
    g.timer = 999;
    s.bubbles.push({ id: s.nextId++, x: g.x, y: g.y, vx: 0, phase: 'shot', age: 0, trapped: null, squash: 0 });
    step(s, NO_INPUT);
    expect(s.enemies).toContain(g);
    s.bubbles = [];
    g.y = 10 * TILE;
    g.vy = -20;
    s.bubbles.push({ id: s.nextId++, x: g.x, y: g.y, vx: 0, phase: 'shot', age: 0, trapped: null, squash: 0 });
    step(s, NO_INPUT);
    expect(s.bubbles.some((q) => q.trapped?.kind === 'guizzo')).toBe(true);
  });

  it('SSR-PIPI-01: il pipistrello vola piatto e lento, poi impazzisce in diagonale; non entra nei tasselli', () => {
    const s = playing(livello('Mais'));
    svuotaTutto(s);
    const p = nemico(s, 'pipistrello', 10 * TILE, 10 * TILE);
    p.timer = T.PIPI_CALMO;
    s.player.invuln = 1e9;
    for (let t0 = 0; t0 < T.PIPI_CALMO - 1; t0++) {
      const x0 = p.x;
      step(s, NO_INPUT);
      expect(p.vy).toBe(0);
      expect(Math.abs(p.x - x0)).toBeLessThanOrEqual(Math.max(4, ENEMY_SPEC.pipistrello.speed >> 2) + 1);
    }
    run(s, 2);
    expect(p.vy).not.toBe(0);
    const ys = new Set<number>();
    for (let t0 = 0; t0 < 900; t0++) {
      step(s, NO_INPUT);
      expect(nelMuro(s, p), `tick ${t0}`).toBe(false);
      ys.add(p.y);
    }
    expect(ys.size).toBeGreaterThan(20); // si muove anche in verticale
    // a fine calma parte verso la rana: se la rana è sopra, sale
    const q = nemico(s, 'pipistrello', 10 * TILE, 10 * TILE);
    q.timer = 3;
    s.player.y = 3 * TILE;
    s.player.dead = 0;
    s.enemies = [q];
    run(s, 3);
    expect(q.vy).toBeLessThan(0);
  });

  it('SSR-VOLO-01: lo Svolazzo vola in diagonale ma non attraversa ripiani né blocchi', () => {
    for (const nome of ['Fiore', 'Pozzo']) {
      const s = playing(livello(nome));
      sveglia(s);
      s.player.invuln = 1e9;
      const volanti = s.enemies.filter((e) => e.kind === 'flier');
      expect(volanti.length, nome).toBeGreaterThan(0);
      const pos = new Set<string>();
      for (let t0 = 0; t0 < 1200; t0++) {
        s.player.invuln = 5;
        step(s, NO_INPUT);
        for (const e of volanti) {
          if (!s.enemies.includes(e)) continue;
          expect(nelMuro(s, e), `${nome} tick ${t0}`).toBe(false);
          pos.add(`${e.x},${e.y}`);
        }
      }
      expect(pos.size, nome).toBeGreaterThan(100);
    }
  });
});

describe('Raccolto a fine schema (SR-RACCOLTO)', () => {
  it('SSR-RACCOLTO-01: decine e centinaia uguali, oppure ogni quinto schema', () => {
    expect(decineCentinaia(32110)).toBe(true);
    expect(decineCentinaia(106770)).toBe(true);
    expect(decineCentinaia(32120)).toBe(false);
    expect(decineCentinaia(990)).toBe(true);
    const s = playing(4);
    expect(raccoltoAttivo(s)).toBe('quinto');
    const t = playing(1);
    t.score = 32120;
    expect(raccoltoAttivo(t)).toBeNull();
    t.score = 32110;
    expect(raccoltoAttivo(t)).toBe('punti');
  });

  it('SSR-RACCOLTO-02: con la regola attiva ogni bolla rimasta diventa una pannocchia, con più tempo per prenderle', () => {
    const s = playing(1);
    s.score = 32110;
    svuotaTutto(s);
    for (let i = 0; i < 4; i++) bubble(s, (6 + i * 3) * TILE, 4 * TILE);
    s.player.invuln = 1e9;
    step(s, NO_INPUT);
    expect(s.mode).toBe('clear');
    expect(s.modeTimer).toBe(T.CLEAR_RACCOLTO);
    expect(s.bubbles).toEqual([]);
    expect(s.items.filter((it) => it.kind === 'pannocchia')).toHaveLength(4);
    expect(s.items.every((it) => it.value === PANNOCCHIA_VALUE)).toBe(true);
    expect(s.popups.map((p) => p.text)).toEqual(expect.arrayContaining(['RACCOLTO!', 'DECINE = CENTINAIA']));
    // senza la regola le bolle restano bolle
    const t = playing(1);
    t.score = 32120;
    svuotaTutto(t);
    bubble(t, 6 * TILE, 4 * TILE);
    step(t, NO_INPUT);
    expect(t.mode).toBe('clear');
    expect(t.modeTimer).toBe(T.CLEAR);
    expect(t.items).toEqual([]);
    expect(t.bubbles).toHaveLength(1);
  });
});

describe('Prato e parti della discesa (SR-PARTI, SR-FIORE, SR-RIVA2)', () => {
  it('SSR-PARTI-01: la campagna va per parti; gli schemi da assegnare precedono il palazzo', () => {
    expect([1, 2, 3, 4, 5, 6, undefined].map(parteDi)).toEqual(['PRATO', 'ACQUA', 'ACQUA', 'CAVA', 'PALAZZO', 'BASE', DA_ASSEGNARE]);
    expect(rangoAtto(undefined)).toBeGreaterThan(rangoAtto(4));
    expect(rangoAtto(undefined)).toBeLessThan(rangoAtto(5));
    // dalla 1.29 c'è la cava, dopo l'acqua (SR-CAVA)
    expect(PARTI_CAMPAGNA.map((p) => p.nome)).toEqual(['PRATO', 'ACQUA', 'CAVA', DA_ASSEGNARE, 'PALAZZO']);
    expect(PARTI_CAMPAGNA[0]!.indici).toHaveLength(5);
    expect(PARTI_CAMPAGNA[1]!.indici).toHaveLength(10);
    expect(PARTI_CAMPAGNA[2]!.indici).toHaveLength(6);
    expect(PARTI_CAMPAGNA[4]!.indici.map((i) => CAMPAGNA[i]!.name)).toEqual(['Portone', 'Mais']);
    // ogni schema in una sola parte, in ordine
    expect(PARTI_CAMPAGNA.flatMap((p) => p.indici)).toEqual(CAMPAGNA.map((_, i) => i));
  });

  it('SSR-PRATO-01: nel prato solo Quadrotti, salvo le api del Fiore; la Molla debutta nella Torre', () => {
    for (const def of CAMPAGNA.filter((d) => d.atto === 1)) {
      const tipi = new Set(parseLevel(def).enemies.map((e) => e.kind));
      if (def.name === 'Fiore') expect([...tipi].sort()).toEqual(['cubo', 'flier']);
      else if (def.name === 'Primo tuffo') expect([...tipi].sort()).toEqual(['cubo', 'guizzo']);
      else expect([...tipi]).toEqual(['cubo']);
    }
    const primaMolla = CAMPAGNA.find((d) => parseLevel(d).enemies.some((e) => e.kind === 'walker'));
    expect(primaMolla?.name).toBe('Torre');
    expect(CAMPAGNA.some((d) => d.name === 'Scala doppia')).toBe(false);
  });

  it('SSR-FIORE-01: un grande fiore di petali corti a tante altezze, con lo stelo di blocchi; lo Svolazzo veste da ape', () => {
    const def = CAMPAGNA.find((d) => d.name === 'Fiore')!;
    const lv = parseLevel(def);
    const petali = new Set<number>();
    lv.grid.forEach((r, i) => {
      if (i > 0 && i < ROWS - 1 && /[^#]###[^#]|[^#]####[^#]/.test(r.slice(2, -2).padStart(29, '.').padEnd(30, '.'))) petali.add(i);
    });
    expect(petali.size).toBeGreaterThanOrEqual(5);
    const stelo = lv.grid.slice(13, 21).every((r) => r[15] === 'B' && r[16] === 'B');
    expect(stelo).toBe(true);
    const tipi = lv.enemies.map((e) => e.kind);
    expect(tipi.filter((k) => k === 'flier')).toHaveLength(2);
    expect(tipi.filter((k) => k === 'cubo').length).toBeGreaterThanOrEqual(6);
    expect(unreachable(lv)).toEqual([]);
    expect(pockets(lv).trapped).toEqual([]);
    expect(spriteOf('flier', def.theme)).toEqual(['ape', 'ape2']);
    expect(spriteOf('flier', 4)).toEqual(['flier', 'flier2']);
  });

  it('SSR-RIVA2-01: Primo tuffo chiude il prato: la rana parte in alto, acqua vera sul fondo con ninfee e Guizzi', () => {
    const prato = CAMPAGNA.filter((d) => d.atto === 1);
    const def = prato[prato.length - 1]!;
    expect(def.name).toBe('Primo tuffo');
    const lv = parseLevel(def);
    expect(lv.acqua).not.toBeNull();
    expect(lv.player.row).toBeLessThanOrEqual(4);
    expect(lv.grid[0]).toBe('#'.repeat(COLS));
    expect(lv.grid[ROWS - 1]).toBe('#'.repeat(COLS));
    expect(lv.waterEvery).toBe(0);
    // le ninfee stanno sul pelo dell'acqua
    expect(lv.grid[lv.acqua!]!.slice(2, -2)).toMatch(/#/);
    const guizzi = lv.enemies.filter((e) => e.kind === 'guizzo');
    expect(guizzi).toHaveLength(2);
    for (const gz of guizzi) expect(gz.row + 1).toBeGreaterThan(lv.acqua!);
    expect(unreachable(lv)).toEqual([]);
    expect(pockets(lv).trapped).toEqual([]);
  });

  it('SSR-GYM-03: la Scala doppia è uno schema della palestra', () => {
    expect(PALESTRE.map((d) => d.name)).toEqual(['Palestra', 'Scala doppia']);
    expect(SCALA_DOPPIA.palestra).toBe(true);
    const s = playing();
    devEnable(s, true);
    devGoToGym(s, 1);
    expect(s.level.name).toBe('Scala doppia');
    expect(s.level.palestra).toBe(true);
    devRestart(s);
    expect(s.level.name).toBe('Scala doppia');
  });

  it('SSR-MAIS-01: Mais è la cucina del palazzo, con i pipistrelli fra le lettere', () => {
    const def = CAMPAGNA.find((d) => d.name === 'Mais')!;
    expect(parteDi(def.atto)).toBe('PALAZZO');
    expect(parseLevel(def).enemies.filter((e) => e.kind === 'pipistrello')).toHaveLength(2);
  });
});

// ------------------------------------------------------------ v1.29: premi, serie, mostri, spinta

describe('Premi e conflitto (v1.29)', () => {
  /** Schema 1 (Scaffali) senza nemici, pronto a finire al prossimo tick. */
  const finale = (s: GameState, tick: number): void => {
    svuotaTutto(s);
    s.levelTick = tick;
    for (const p of players(s)) p.invuln = 1e9;
  };

  it('SSR-SERIE-01: chi finisce gli schemi senza perdere vite fa serie, annunciata dal secondo schema, con premio crescente', () => {
    const s = playing(1);
    finale(s, T.LAMPO_2);
    step(s, NO_INPUT);
    expect(s.player.serie).toBe(1);
    expect(s.popups.some((p) => p.text.startsWith('SERIE'))).toBe(false);
    loadLevel(s, 2);
    s.mode = 'play';
    finale(s, T.LAMPO_2);
    const prima = s.score;
    step(s, NO_INPUT);
    expect(s.player.serie).toBe(2);
    expect(s.score - prima).toBe(2 * SERIE_PREMIO);
    expect(s.popups.map((p) => p.text)).toContain(`SERIE 2 +${2 * SERIE_PREMIO}`);
    expect(s.events).toContain('serie');
    expect(s.player.lives).toBe(START_LIVES); // la serie dà solo punti (v1.33)
    // le scritte dei premi restano ferme sotto LIVELLO COMPLETATO, e durano di più
    const scritta = s.popups.find((p) => p.text.startsWith('SERIE'))!;
    const y0 = scritta.y;
    step(s, NO_INPUT);
    expect(scritta.y).toBe(y0);
    expect(scritta.ttl).toBe(T.POPUP_PREMI - 1);
    // il premio si ferma a SERIE_MAX schemi
    s.player.serie = SERIE_MAX + 3;
    loadLevel(s, 3);
    s.mode = 'play';
    finale(s, T.LAMPO_2);
    const p2 = s.score;
    step(s, NO_INPUT);
    expect(s.score - p2).toBe(SERIE_MAX * SERIE_PREMIO);
  });

  it('SSR-SERIE-02: perdere una vita azzera la serie e lo schema non la fa crescere; la serie non dà vite', () => {
    const s = playing(1);
    s.player.serie = 4;
    s.player.lives = 2;
    finale(s, T.LAMPO_2);
    step(s, NO_INPUT);
    expect(s.player.serie).toBe(5);
    expect(s.score).toBe(SERIE_MAX * SERIE_PREMIO);
    expect(s.player.lives).toBe(2);
    expect(s.popups.some((p) => p.text.includes('VITA'))).toBe(false);
    const t = playing(1);
    t.player.serie = 3;
    t.player.invuln = 0;
    t.enemies = t.enemies.slice(0, 1);
    Object.assign(t.enemies[0]!, { x: t.player.x, y: t.player.y, asleep: 0, knock: 0, stun: 0, phased: false });
    step(t, NO_INPUT);
    expect(t.player.dead).toBeGreaterThan(0);
    expect(t.player.serie).toBe(0);
    expect(t.player.mortoQui).toBe(true);
    run(t, T.DEATH + 2);
    finale(t, T.LAMPO_2);
    step(t, NO_INPUT);
    expect(t.mode).toBe('clear');
    expect(t.player.serie).toBe(0);
    // nello schema dopo si riparte: finito senza morire, la serie torna a crescere
    loadLevel(t, 2);
    t.mode = 'play';
    finale(t, T.LAMPO_2);
    step(t, NO_INPUT);
    expect(t.player.serie).toBe(1);
    // la palestra non dà premi
    const g = playing(0);
    devEnable(g, true);
    devGoToGym(g, 0);
    expect(g.level.palestra).toBe(true);
  });

  it('SSR-VITE-01: vite extra dai punti a 50.000, 150.000 e poi ogni 150.000, per ciascun giocatore, fino al massimo', () => {
    expect([0, 49_999, 50_000, 149_999, 150_000, 299_999, 300_000, 450_000].map(soglieVita)).toEqual([0, 0, 1, 1, 2, 2, 3, 4]);
    const s = playing(1);
    s.player.invuln = 1e9;
    s.score = VITA_PRIMA - 500;
    const vite = s.player.lives;
    bubble(s, s.player.x, s.player.y, { kind: 'walker', angry: false });
    step(s, NO_INPUT);
    expect(s.player.lives).toBe(vite + 1);
    expect(s.popups.map((p) => p.text)).toContain('VITA EXTRA!');
    expect(s.events).toContain('serie');
    // anche i premi di fine schema contano (qui il lampo passa 150.000); un premio solo non passa mai
    // due soglie: il più grande (64.000) è sotto lo scarto minimo fra due soglie (100.000)
    expect(chainValue(99)).toBeLessThan(VITA_PASSO - VITA_PRIMA);
    const d = playing(1);
    d.player.invuln = 1e9;
    d.score = VITA_PASSO - 100;
    d.player.lives = 1;
    d.player.mostri = 0;
    finale(d, 0);
    step(d, NO_INPUT);
    expect(d.player.lives).toBe(2);
    // in due ognuno coi suoi punti
    const c = coop(1);
    for (const p of players(c)) p.invuln = 1e9;
    c.score2 = VITA_PRIMA - 1000;
    finale(c, 0);
    const [v1, v2] = [c.player.lives, c.player2!.lives];
    step(c, NO_INPUT, NO_INPUT);
    expect([c.player.lives, c.player2!.lives]).toEqual([v1, v2 + 1]);
    // non oltre il massimo
    const m = playing(1);
    m.player.lives = MAX_LIVES;
    m.score = VITA_PRIMA - 100;
    finale(m, 0);
    step(m, NO_INPUT);
    expect(m.player.lives).toBe(MAX_LIVES);
    // nella palestra niente vite dai punti
    const g = playing(0);
    devEnable(g, true);
    devGoToGym(g, 0);
    g.mode = 'play';
    g.player.invuln = 1e9;
    g.player.bubbleGrace = 0;
    g.score = VITA_PRIMA - 500;
    const vg = g.player.lives;
    bubble(g, g.player.x, g.player.y, { kind: 'walker', angry: false });
    step(g, NO_INPUT);
    expect(g.score).toBeGreaterThanOrEqual(VITA_PRIMA);
    expect(g.player.lives).toBe(vg);
    // 2·150.000 passati con un solo premio da 3.000 partendo da 298.000: una vita sola
    const u = playing(1);
    u.score = 2 * VITA_PASSO - 2000;
    u.player.lives = 3;
    finale(u, 0);
    step(u, NO_INPUT);
    expect(u.player.lives).toBe(4);
  });

  it('SSR-LAMPO-01: finire presto dà il bonus lampo: entro 20 s 3000, entro 40 s 1000, dopo niente', () => {
    for (const [tick, atteso] of [[T.LAMPO_1 - 1, LAMPO_PREMIO_1], [T.LAMPO_2 - 1, LAMPO_PREMIO_2], [T.LAMPO_2, 0]] as const) {
      const s = playing(1);
      finale(s, tick);
      step(s, NO_INPUT);
      expect(s.mode).toBe('clear');
      expect(s.score, `tick ${tick}`).toBe(atteso);
      expect(s.popups.some((p) => p.text === `LAMPO +${atteso}`)).toBe(atteso > 0);
    }
    // in cooperativa lo prendono entrambi
    const c = coop(1);
    finale(c, 0);
    step(c, NO_INPUT, NO_INPUT);
    expect([c.score, c.score2]).toEqual([LAMPO_PREMIO_1, LAMPO_PREMIO_1]);
  });

  it('SSR-MOSTRI-01: i mostri sconfitti si contano per giocatore; a ogni 25 una notifica e un power-up al punto bonus', () => {
    const s = playing(1);
    s.player.invuln = 1e9;
    s.player.mostri = MOSTRI_SOGLIA - 2;
    s.powerups = [];
    const p = s.player;
    bubble(s, p.x, p.y, { kind: 'walker', angry: false });
    bubble(s, p.x + 4 * SUB, p.y, { kind: 'walker', angry: false });
    step(s, NO_INPUT);
    expect(p.mostri).toBe(MOSTRI_SOGLIA);
    expect(s.popups.map((q) => q.text)).toContain(`${MOSTRI_SOGLIA} MOSTRI!`);
    expect(s.powerups).toHaveLength(1);
    expect(s.powerups[0]!.kind).not.toBe('bastone');
    // sotto la soglia niente
    const t = playing(1);
    t.player.invuln = 1e9;
    t.powerups = [];
    bubble(t, t.player.x, t.player.y, { kind: 'walker', angry: false });
    step(t, NO_INPUT);
    expect(t.player.mostri).toBe(1);
    expect(t.powerups).toHaveLength(0);
    // le bolle vuote non contano
    const v = playing(1);
    v.player.invuln = 1e9;
    bubble(v, v.player.x, v.player.y, null);
    step(v, NO_INPUT);
    expect(v.player.mostri).toBe(0);
  });

  it('SSR-MOSTRI-02: a ogni 100 mostri il power-up è il bastone; il secondo giocatore ha il suo conto', () => {
    const s = coop(1);
    for (const p of players(s)) p.invuln = 1e9;
    s.powerups = [];
    s.player2!.mostri = MOSTRI_BASTONE - 1;
    s.player.mostri = 7;
    const q = s.player2!;
    q.x = 20 * TILE;
    q.y = 10 * TILE;
    bubble(s, q.x, q.y, { kind: 'hopper', angry: false });
    step(s, NO_INPUT, NO_INPUT);
    expect(q.mostri).toBe(MOSTRI_BASTONE);
    expect(s.player.mostri).toBe(7);
    expect(s.powerups.map((p) => p.kind)).toEqual(['bastone']);
  });

  it('SSR-BASTONE-01: col bastone, a fine schema spuntano torte una dopo l\'altra su posti raggiungibili, con più tempo', () => {
    const s = playing(1);
    s.powerups = [];
    spawnPowerUp(s, { x: s.player.x, y: s.player.y }, 'bastone');
    s.powerups[0]!.age = T.ITEM_GRACE;
    s.powerups[0]!.vy = 0;
    s.player.invuln = 1e9;
    step(s, NO_INPUT);
    expect(s.bastone).toBe(true);
    finale(s, T.LAMPO_2);
    step(s, NO_INPUT);
    expect(s.mode).toBe('clear');
    expect(s.modeTimer).toBe(T.CLEAR_BASTONE);
    const torte = s.items.filter((it) => it.kind === 'torta');
    expect(torte).toHaveLength(TORTE);
    expect(new Set(torte.map((t) => t.x)).size).toBe(TORTE);
    expect(torte.every((t) => t.value === TORTA_VALUE)).toBe(true);
    const { reached } = reachability(s.level);
    for (const t of torte) expect(reached.has((t.y / TILE) * COLS + t.x / TILE)).toBe(true);
    // compaiono scaglionate: all'inizio solo la prima è visibile
    expect(torte.filter((t) => t.age > 0)).toHaveLength(0);
    step(s, NO_INPUT);
    expect(torte.filter((t) => t.age > 0)).toHaveLength(1);
    expect(s.popups.map((p) => p.text)).toContain('PIOGGIA DI TORTE!');
    // finché non spunta, una torta non cade e non si raccoglie
    const ultima = torte[TORTE - 1]!;
    const yu = ultima.y;
    Object.assign(s.player, { x: ultima.x, y: ultima.y });
    step(s, NO_INPUT);
    expect(ultima.y).toBe(yu);
    expect(s.items).toContain(ultima);
    // il bastone vale per uno schema solo
    loadLevel(s, 2);
    expect(s.bastone).toBe(false);
  });

  it('SSR-BASTONE-03: col bastone ogni bolla rimasta diventa una torta dov\'è, anche quando scatterebbe il raccolto', () => {
    const s = playing(4); // quinto schema: il raccolto scatterebbe
    expect(raccoltoAttivo(s)).toBe('quinto');
    s.bastone = true;
    finale(s, T.LAMPO_2);
    const bolle = [0, 1, 2, 3, 4].map((i) => bubble(s, (6 + i * 4) * TILE, 6 * TILE, null));
    step(s, NO_INPUT);
    expect(s.mode).toBe('clear');
    expect(s.bubbles).toHaveLength(0);
    expect(s.items.some((it) => it.kind === 'pannocchia')).toBe(false);
    const torte = s.items.filter((it) => it.kind === 'torta');
    expect(torte).toHaveLength(TORTE + 5);
    // una torta dove c'era ogni bolla, già visibile (età 0, non in attesa)
    for (const b of bolle) expect(torte.some((t) => t.x === b.x && t.y === b.y && t.age === 0), `${b.x},${b.y}`).toBe(true);
    expect(torte.filter((t) => t.age < 0)).toHaveLength(TORTE - 1);
    expect(s.popups.map((p) => p.text)).toContain('5 BOLLE IN TORTE');
    // senza bastone resta il raccolto
    const r = playing(4);
    finale(r, T.LAMPO_2);
    bubble(r, 6 * TILE, 6 * TILE, null);
    step(r, NO_INPUT);
    expect(r.items.map((it) => it.kind)).toEqual(['pannocchia']);
  });

  it('SSR-BASTONE-02: le torte stanno sempre in colonne diverse e mai nelle camere fuori dai salti, con ogni seme', () => {
    // lo schema della campagna con più posti raggiungibili solo con le bolle
    let idx = 0;
    let piu = -1;
    CAMPAGNA.forEach((d, i) => {
      const n = pockets(parseLevel(d)).pockets.length;
      if (n > piu) [idx, piu] = [i, n];
    });
    expect(piu).toBeGreaterThan(5);
    for (let seme = 1; seme <= 12; seme++) {
      const s = playing(idx, seme);
      s.bastone = true;
      finale(s, T.LAMPO_2);
      step(s, NO_INPUT);
      const torte = s.items.filter((it) => it.kind === 'torta');
      expect(torte).toHaveLength(TORTE);
      expect(new Set(torte.map((t) => t.x)).size, `seme ${seme}`).toBe(TORTE);
      const { reached } = reachability(s.level);
      for (const t of torte) expect(reached.has((t.y / TILE) * COLS + t.x / TILE), `seme ${seme}`).toBe(true);
    }
  });

  it('SSR-SPINTA-01: in due, la bolla soffiata contro il compagno davanti lo spinge e lo fa piangere', () => {
    const s = coop(1);
    sandboxCoop(s);
    s.enemies = [];
    const [a, b] = [s.player, s.player2!];
    Object.assign(a, { x: 10 * TILE, y: 23 * TILE, facing: 1, invuln: 1e9, fireCd: 0 });
    Object.assign(b, { x: 13 * TILE, y: 23 * TILE, facing: -1, invuln: 1e9 });
    run(s, 2);
    const x0 = b.x;
    step(s, inp({ fire: true }), NO_INPUT);
    expect(s.bubbles[0]!.di).toBe(1);
    for (let i = 0; i < 20; i++) step(s, NO_INPUT, NO_INPUT);
    expect(b.x).toBeGreaterThan(x0 + 8 * SUB);
    expect(b.piange).toBeGreaterThan(0);
    expect(b.facing).toBe(-1); // spinto all'indietro, non si gira
    // mentre è spinto i tasti di lato non contano
    const c = coop(1);
    sandboxCoop(c);
    c.enemies = [];
    const q = c.player2!;
    Object.assign(q, { x: 12 * TILE, y: 23 * TILE, facing: -1, spinta: 5, spintaVx: SPINTA_V });
    run(c, 2);
    const xq = q.x;
    step(c, NO_INPUT, inp({ left: true }));
    expect(q.x).toBe(xq + SPINTA_V);
  });

  it('SSR-SPINTA-02: la bolla che prende il compagno alle spalle scoppia sulla schiena; la propria bolla non spinge', () => {
    const s = coop(1);
    sandboxCoop(s);
    s.enemies = [];
    const [a, b] = [s.player, s.player2!];
    Object.assign(a, { x: 10 * TILE, y: 23 * TILE, facing: 1, invuln: 1e9, fireCd: 0 });
    Object.assign(b, { x: 13 * TILE, y: 23 * TILE, facing: 1, invuln: 1e9 });
    run(s, 2);
    const x0 = b.x;
    step(s, inp({ fire: true }), NO_INPUT);
    for (let i = 0; i < 20; i++) step(s, NO_INPUT, NO_INPUT);
    expect(s.bubbles).toHaveLength(0);
    expect(b.x).toBe(x0);
    expect(b.piange).toBe(0);
    expect(s.score2).toBe(BUBBLE_POINTS);
    // da soli la bolla non ha padrone e non spinge nessuno
    const u = playing(1);
    sandboxCoop(u);
    u.player.fireCd = 0;
    step(u, inp({ fire: true }));
    expect(u.bubbles[0]!.di).toBeUndefined();
    // le bolle con un mostro dentro non spingono
    const t = coop(1);
    sandboxCoop(t);
    t.enemies = [];
    const tb = t.player2!;
    Object.assign(tb, { x: 13 * TILE, y: 23 * TILE, facing: -1, invuln: 1e9 });
    run(t, 2);
    const bb = bubble(t, tb.x - 10 * SUB, tb.y, { kind: 'walker', angry: false });
    Object.assign(bb, { phase: 'shot', vx: 60, di: 1 });
    const xt = tb.x;
    step(t, NO_INPUT, NO_INPUT);
    expect(tb.spinta).toBe(0);
    expect(tb.x).toBe(xt);
    expect(t.bubbles).toContain(bb);
    // la propria bolla non spinge e non scoppia sulla propria schiena, nemmeno raggiungendola
    const o = coop(1);
    sandboxCoop(o);
    o.enemies = [];
    const oa = o.player;
    Object.assign(oa, { x: 13 * TILE, y: 23 * TILE, facing: 1, invuln: 1e9 });
    run(o, 2);
    const ob = bubble(o, oa.x - 4 * SUB, oa.y, null);
    Object.assign(ob, { phase: 'shot', vx: 60, di: 1 });
    step(o, NO_INPUT, NO_INPUT);
    expect(o.bubbles).toContain(ob);
    expect(oa.spinta).toBe(0);
  });
});

describe('Cava (v1.29)', () => {
  it('SSR-CAVA-01: sei schemi dell\'atto 4 col tema della roccia, subito dopo l\'acqua, con la Tana buia in fondo', () => {
    // v1.34: i primi quattro disegnati col committente, in ordine di trama (posto), non di difficoltà
    const ordine = ['Imbocco della tana', 'Celle', 'Grotta del Vento', 'Miniera', 'Stalattiti', 'Tana'];
    expect(CAVA.map((d) => d.name)).toEqual(ordine);
    for (const d of CAVA) expect([d.atto, d.theme], d.name).toEqual([4, 10]);
    const parte = PARTI_CAMPAGNA.find((p) => p.nome === 'CAVA')!;
    const nomi = parte.indici.map((i) => CAMPAGNA[i]!.name);
    expect(nomi).toEqual(ordine);
    // Gallerie e Radici restano in campagna, fra gli schemi da assegnare
    for (const d of CAVA_ALTRI) expect(parteDi(d.atto), d.name).toBe(DA_ASSEGNARE);
    expect(parte.indici[0]).toBe(15);
    expect(CAVA.find((d) => d.name === 'Tana')!.notte).toBe(true);
    // pipistrelli nella cava (le radici e le stalattiti sono casa loro)
    const pip = CAVA.filter((d) => parseLevel(d).enemies.some((e) => e.kind === 'pipistrello')).map((d) => d.name);
    expect(pip).toEqual(['Grotta del Vento', 'Stalattiti']);
    expect(CAVA.find((d) => d.name === 'Grotta del Vento')!.vento).toBe(true);
    // i Pelosetti all'imbocco: quattro, con due Molle in fondo
    const imb = parseLevel(CAVA[0]!).enemies.map((e) => e.kind).sort();
    expect(imb).toEqual(['pelosetto', 'pelosetto', 'pelosetto', 'pelosetto', 'walker', 'walker']);
    // le celle: un Saltarello per cella, cinque in tutto
    expect(parseLevel(CAVA[1]!).enemies.map((e) => e.kind)).toEqual(Array(5).fill('hopper'));
  });

  it('SSR-CAVA-02: ogni schema della cava è ben formato, aperto e senza trappole, coi posti di partenza raggiungibili', () => {
    for (const def of CAVA) {
      const lv = parseLevel(def);
      // la roccia friabile si rompe: le verifiche di percorso si fanno con tutte le pareti rotte (SR-FRIABILE)
      const rotto: ParsedLevel = { ...lv, grid: lv.grid.map((r) => r.replaceAll('R', '.')) };
      for (let c = 0; c < COLS; c++) {
        if (lv.grid[ROWS - 1]!.charAt(c) === '.') expect(lv.grid[0]!.charAt(c), `${def.name} colonna ${c}`).toBe('.');
      }
      expect(lv.enemies.length, def.name).toBeGreaterThanOrEqual(5);
      for (const sp of [lv.player, ...(lv.player2 ? [lv.player2] : []), ...lv.enemies]) {
        for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
          expect(solidAt(lv.grid, sp.col + dc, sp.row + dr), `${def.name} @${sp.col},${sp.row}`).toBe(false);
        }
        const vola = 'kind' in sp && ENEMY_SPEC[(sp as { kind: EnemyKind }).kind].flies;
        if (!vola) expect(solidAt(lv.grid, sp.col, sp.row + 2) || solidAt(lv.grid, sp.col + 1, sp.row + 2), `${def.name} @${sp.col},${sp.row}`).toBe(true);
      }
      for (const e of lv.enemies) {
        expect(Math.abs(e.col - lv.player.col) + Math.abs(e.row - lv.player.row) * 2, def.name).toBeGreaterThanOrEqual(6);
      }
      const { reachable, pockets: camere, trapped } = pockets(rotto);
      expect(trapped, `${def.name}: camera senza uscita`).toEqual([]);
      expect(camere.length, def.name).toBeLessThan(reachable.length / 10);
      const dentro = (sp: { col: number; row: number }): boolean => camere.some((p) => p.col === sp.col && p.row === sp.row);
      for (const sp of [lv.player, ...lv.enemies]) expect(dentro(sp), `${def.name} ${sp.col},${sp.row}`).toBe(false);
      expect(bonusPoint(lv), def.name).not.toBeNull();
    }
  });
});

describe('Tema di Natale (v1.30)', () => {
  const data = (m: number, g: number): Date => new Date(2026, m, g, 12, 0, 0);

  it('SSR-NATALE-01: il tema si accende da solo dall\'8 dicembre al 6 gennaio compresi', () => {
    expect(periodoNatalizio(data(11, 7))).toBe(false);
    expect(periodoNatalizio(data(11, 8))).toBe(true);
    expect(periodoNatalizio(data(11, 25))).toBe(true);
    expect(periodoNatalizio(data(11, 31))).toBe(true);
    expect(periodoNatalizio(data(0, 1))).toBe(true);
    expect(periodoNatalizio(data(0, 6))).toBe(true);
    expect(periodoNatalizio(data(0, 7))).toBe(false);
    expect(periodoNatalizio(data(6, 15))).toBe(false);
    expect(periodoNatalizio(data(10, 8))).toBe(false);
  });

  it('SSR-NATALE-02: natale=1 o natale=0 nell\'indirizzo forzano il tema, in query o in hash', () => {
    expect(temaNatale(data(6, 15), '?natale=1')).toBe(true);
    expect(temaNatale(data(6, 15), '#natale=1')).toBe(true);
    expect(temaNatale(data(11, 25), '?x=2&natale=0')).toBe(false);
    expect(temaNatale(data(11, 25), '')).toBe(true);
    expect(temaNatale(data(6, 15), '?nonatale=1')).toBe(false);
    expect(temaNatale(data(6, 15), '?natale=10')).toBe(false);
  });

  it('SSR-NATALE-03: la neve si posa solo sui tasselli con l\'aria sopra, fuori da muri e soffitto; i fiocchi stanno nel riquadro e non dipendono dal caso', () => {
    // la Miniera ha pareti di roccia impilate: la neve va solo in cima
    const lv = parseLevel(CAMPAGNA[livello('Miniera')]!);
    const neve = tasselliInnevati(lv.grid);
    expect(neve.length).toBeGreaterThan(20);
    for (const { col, row } of neve) {
      expect(row).toBeGreaterThan(0);
      expect(col).toBeGreaterThanOrEqual(2);
      expect(col).toBeLessThan(COLS - 2);
      expect(solidAt(lv.grid, col, row)).toBe(true);
      expect(solidAt(lv.grid, col, row - 1)).toBe(false);
    }
    // ogni superficie in vista ha la sua neve
    const attese = lv.grid.flatMap((r, row) => [...r].map((t, col) => ({ t, col, row })))
      .filter(({ t, col, row }) => row > 0 && col >= 2 && col < COLS - 2 && (t === '#' || t === 'B' || t === 'R') && !solidAt(lv.grid, col, row - 1));
    expect(neve).toHaveLength(attese.length);
    const a = fiocchi(123, 50, VIEW_W, VIEW_H - HUD_H);
    expect(a).toEqual(fiocchi(123, 50, VIEW_W, VIEW_H - HUD_H));
    expect(a).toHaveLength(50);
    for (const f of a) {
      expect(f.x).toBeGreaterThanOrEqual(0);
      expect(f.x).toBeLessThan(VIEW_W);
      expect(f.y).toBeGreaterThanOrEqual(0);
      expect(f.y).toBeLessThan(VIEW_H - HUD_H);
    }
    // cadono: col passare dei tick scendono
    const b = fiocchi(124, 50, VIEW_W, VIEW_H - HUD_H);
    expect(b.filter((f, i) => f.y >= a[i]!.y || a[i]!.y > VIEW_H - HUD_H - 2).length).toBe(50);
    expect(LUCINE.length).toBe(4);
    expect([0, 1, 2].filter((i) => lucinaAccesa(i, 0))).toHaveLength(2);
  });

  it('SSR-NATALE-04: col tema, titolo pulito con la ghirlanda e la rana della demo col cappello; in partita cappello e neve; senza tema niente', () => {
    const disegna = (s: GameState, natale: boolean): { testi: DrawnText[]; log: string[] } => {
      const { ctx, log } = registratore();
      const r = new Renderer(ctx, telaFinta());
      r.natale = natale;
      r.textLog = [];
      r.draw(s, false);
      return { testi: r.textLog, log };
    };
    const t = createGame(1);
    t.natale = true;
    step(t, NO_INPUT); // parte la demo
    const con = disegna(t, true);
    const testi = con.testi.map((x) => x.text);
    // dalla 1.35 il titolo ha solo il logo e l'invito: niente auguri scritti (SR-TITOLO)
    expect(testi).not.toContain('BUONE');
    const fissi = con.testi.filter((x) => x.zone !== 'popup');
    for (let i = 0; i < fissi.length; i++) for (let j = i + 1; j < fissi.length; j++) {
      expect(siToccano(fissi[i]!, fissi[j]!), `'${fissi[i]!.text}' / '${fissi[j]!.text}'`).toBe(false);
    }
    expect(con.log).toContain('fillStyle=#e23040'); // cappello
    expect(con.log).toContain('fillStyle=#1f5a2a'); // il filo della ghirlanda
    expect(con.log.filter((l) => l === 'fillStyle=#2a2440').length).toBeGreaterThan(3); // lucine spente
    const senza = disegna(t, false);
    expect(senza.log).not.toContain('fillStyle=#e23040');
    expect(senza.log).not.toContain('fillStyle=#1f5a2a');
    // in partita: cappello sulla rana e fiocchi; sott'acqua niente neve che cade
    const p = playing(livello('Scaffali'));
    const g = disegna(p, true);
    expect(g.log).toContain('fillStyle=#e23040');
    expect(g.log).toContain('fillStyle=rgba(255,255,255,0.85)');
    const mare = CAMPAGNA.findIndex((d) => THEMES[(d.theme ?? 0) % THEMES.length]?.sottacqua);
    expect(mare).toBeGreaterThanOrEqual(0);
    const m = playing(mare);
    expect(disegna(m, true).log).not.toContain('fillStyle=rgba(255,255,255,0.85)');
    // la simulazione non vede il tema: stesse partite col tema acceso o spento
    const a1 = playing(3, 9);
    const a2 = playing(3, 9);
    const ra = new Renderer(null);
    ra.natale = true;
    for (let i = 0; i < 120; i++) {
      step(a1, inp({ right: i % 40 < 20, jump: i % 30 === 0 }));
      step(a2, inp({ right: i % 40 < 20, jump: i % 30 === 0 }));
      ra.draw(a1, false);
    }
    expect(JSON.stringify(a1)).toBe(JSON.stringify(a2));
  });
});

describe('Ghiaccio di Natale (v1.32)', () => {
  /** Rana ferma a terra sul pavimento dello schema `idx`, senza mostri attorno. */
  const pronta = (idx: number, natale: boolean): GameState => {
    const s = createGame(1);
    s.natale = natale;
    startGame(s);
    loadLevel(s, idx);
    s.mode = 'play';
    s.enemies = s.enemies.slice(0, 1);
    Object.assign(s.enemies[0]!, { asleep: 1e9, x: 3 * TILE, y: 2 * TILE });
    Object.assign(s.player, { x: 6 * TILE, y: 23 * TILE, vx: 0, vy: 0, invuln: 1e9 });
    run(s, 3);
    return s;
  };

  it('SSR-GHIACCIO-01: a Natale nello schema 2 si prende velocità piano e si scivola; contro il muro ci si ferma', () => {
    const s = pronta(1, true);
    expect(ghiaccio(s)).toBe(true);
    expect(s.player.grounded).toBe(true);
    step(s, inp({ right: true }));
    expect(s.player.vx).toBe(GHIACCIO_ACC);
    for (let i = 0; i < 20; i++) step(s, inp({ right: true }));
    expect(s.player.vx).toBe(WALK);
    const x0 = s.player.x;
    step(s, NO_INPUT);
    expect(s.player.vx).toBe(WALK - GHIACCIO_ATTRITO);
    run(s, 40);
    expect(s.player.vx).toBe(0);
    // scivolata: (WALK-1) + ... + 1 subpixel dopo aver mollato
    expect(s.player.x - x0).toBe(((WALK - 1) * WALK) / 2);
    // contro il muro la scivolata si ferma
    Object.assign(s.player, { x: WALL_L + 2 * SUB, vx: -WALK });
    step(s, inp({ left: true }));
    run(s, 3);
    expect(s.player.x).toBe(WALL_L);
    expect(s.player.vx).toBe(0);
    // girarsi è immediato anche se si scivola ancora
    const t = pronta(1, true);
    t.player.vx = WALK;
    step(t, inp({ left: true }));
    expect(t.player.facing).toBe(-1);
    expect(t.player.vx).toBe(WALK - GHIACCIO_ACC);
    expect(t.popups.map((p) => p.text)).toContain('SI SCIVOLA!');
  });

  it('SSR-GHIACCIO-02: niente ghiaccio fuori dal Natale, negli altri schemi, in aria e nei livelli casuali', () => {
    const fuori = pronta(1, false);
    step(fuori, inp({ right: true }));
    expect(fuori.player.vx).toBe(WALK);
    expect(fuori.popups.map((p) => p.text)).not.toContain('SI SCIVOLA!');
    const altro = pronta(2, true);
    expect(ghiaccio(altro)).toBe(false);
    step(altro, inp({ right: true }));
    expect(altro.player.vx).toBe(WALK);
    const aria = pronta(1, true);
    Object.assign(aria.player, { y: 12 * TILE, grounded: false, vy: 0 });
    step(aria, inp({ right: true }));
    expect(aria.player.vx).toBe(WALK);
    const caso = createGame(1);
    caso.natale = true;
    startGame(caso, 'random');
    loadLevel(caso, 1);
    expect(ghiaccio(caso)).toBe(false);
  });

  it('SSR-GHIACCIO-03: lo schema ghiacciato ha la lastra azzurra sui ripiani invece della neve', () => {
    const disegna = (s: GameState, natale: boolean): string[] => {
      const { ctx, log } = registratore();
      const canvases: string[][] = [];
      const r = new Renderer(ctx, () => {
        const reg = registratore();
        canvases.push(reg.log);
        return { width: 0, height: 0, getContext: () => reg.ctx } as unknown as HTMLCanvasElement;
      });
      r.natale = natale;
      r.draw(s, false);
      return [...log, ...canvases.flat()];
    };
    const gelo = disegna(pronta(1, true), true);
    expect(gelo).toContain('fillStyle=#9fe0f5');
    expect(gelo).not.toContain('fillStyle=#f4fbff');
    const neve = disegna(pronta(2, true), true);
    expect(neve).toContain('fillStyle=#f4fbff');
    expect(neve).not.toContain('fillStyle=#9fe0f5');
  });
});

describe('Cava a dungeon (v1.34)', () => {
  /** Stanza vuota col pavimento in fondo, più le righe date (indice → riga interna di 28 caratteri). */
  const stanza = (righe: Record<number, string>, extra: Partial<LevelDef> = {}): GameState => {
    const inner = Array.from({ length: ROWS }, (_, r) => (r === 0 || r === ROWS - 1 ? '#'.repeat(28) : '.'.repeat(28)));
    for (const [r, t] of Object.entries(righe)) inner[Number(r)] = t;
    if (!inner.some((r) => r.includes('P'))) inner[23] = '.P' + inner[23]!.slice(2);
    const s = playing(1);
    caricaSchema(s, { name: 'prova', theme: 10, inner, ...extra });
    s.enemies = [];
    s.mode = 'clear';
    s.modeTimer = 1e9;
    s.player.invuln = 1e9;
    return s;
  };

  it('SSR-FRIABILE-01: la roccia friabile si crepa a ogni bolla e frana al terzo colpo; lo schema dopo riparte intatto', () => {
    const s = stanza({ 22: '..........R.................', 23: '.P........R.................', 24: '..........R.................' });
    // la bolla nasce all'altezza della rana: il suo centro tocca il tassello della riga 24
    const k = 24 * COLS + 12;
    expect(s.level.grid[24]!.charAt(12)).toBe('R');
    for (let colpo = 1; colpo <= FRIABILE_COLPI; colpo++) {
      step(s, NO_INPUT); // il tiro parte sul fronte del tasto
      Object.assign(s.player, { x: 9 * TILE, y: 23 * TILE, facing: 1, fireCd: 0 });
      step(s, inp({ fire: true }));
      for (let t = 0; t < 30 && s.bubbles.length > 0; t++) step(s, NO_INPUT);
      expect(s.bubbles, `colpo ${colpo}`).toHaveLength(0);
      if (colpo < FRIABILE_COLPI) {
        expect(s.crepe[k]).toBe(colpo);
        expect(s.level.grid[24]!.charAt(12)).toBe('R');
      }
    }
    expect(s.level.grid[24]!.charAt(12)).toBe('.');
    expect(s.crepe[k]).toBeUndefined();
    expect(s.events).toContain('frana');
    // gli altri tasselli della parete restano
    expect(s.level.grid[23]!.charAt(12)).toBe('R');
    expect(s.level.grid[22]!.charAt(12)).toBe('R');
    // una crepa a metà resta nello stato finché si cambia schema
    step(s, NO_INPUT);
    Object.assign(s.player, { x: 9 * TILE, y: 22 * TILE, facing: 1, fireCd: 0 });
    s.crepe[23 * COLS + 12] = 1;
    loadLevel(s, 2);
    expect(s.crepe).toEqual({});
  });

  it('SSR-FRIABILE-02: le bolle vuote che salgono colpiscono la roccia di sopra; quelle coi mostri ci si fermano sotto', () => {
    const s = stanza({ 10: '..........RRRR..............' });
    const b = bubble(s, 12 * TILE, 16 * TILE, null);
    b.phase = 'float';
    for (let t = 0; t < 200 && s.bubbles.includes(b); t++) step(s, NO_INPUT);
    expect(s.bubbles).not.toContain(b);
    expect(Object.values(s.crepe).reduce((a, c) => a + c, 0)).toBe(1);
    const t = stanza({ 10: '..........RRRR..............' });
    const piena = bubble(t, 12 * TILE, 16 * TILE, { kind: 'walker', angry: false });
    piena.phase = 'float';
    piena.age = 0;
    // la piena non entra mai nella roccia: ci si ferma sotto e poi la aggira di lato (SR-BOLLE-MURI)
    let sotto = false;
    for (let i = 0; i < 120; i++) {
      step(t, NO_INPUT);
      const r0 = Math.floor((piena.y + 2 * SUB) / TILE);
      const c0 = Math.floor((piena.x + 3 * SUB) / TILE);
      const c1 = Math.floor((piena.x + ENT - 3 * SUB) / TILE);
      for (let c = c0; c <= c1; c++) expect(t.level.grid[r0]![c], `passo ${i}`).not.toBe('R');
      if (piena.y === 11 * TILE - 2 * SUB) sotto = true;
    }
    expect(t.bubbles).toContain(piena);
    expect(sotto).toBe(true);
    expect(t.crepe).toEqual({});
  });

  it('SSR-FRIABILE-03: la roccia friabile ferma la testa e il passo, di rane e mostri; il modello non salta attraverso', () => {
    const s = stanza({ 20: '..RRRRRR....................' });
    Object.assign(s.player, { x: 3 * TILE, y: 23 * TILE });
    run(s, 3);
    step(s, inp({ jump: true }));
    let minY = s.player.y;
    for (let t = 0; t < 40; t++) { step(s, NO_INPUT); minY = Math.min(minY, s.player.y); }
    expect(minY).toBeGreaterThanOrEqual(21 * TILE);
    // un ripiano normale, invece, si attraversa saltando
    const r = stanza({ 20: '..######....................' });
    Object.assign(r.player, { x: 3 * TILE, y: 23 * TILE });
    run(r, 3);
    step(r, inp({ jump: true }));
    let minR = r.player.y;
    for (let t = 0; t < 40; t++) { step(r, NO_INPUT); minR = Math.min(minR, r.player.y); }
    expect(minR).toBeLessThan(20 * TILE);
    // di lato ferma come un blocco
    const m = stanza({ 22: '.........R..................', 23: '.P.......R..................', 24: '.........R..................' });
    Object.assign(m.player, { x: 6 * TILE, y: 23 * TILE });
    for (let t = 0; t < 40; t++) step(m, inp({ right: true }));
    expect(m.player.x).toBeLessThanOrEqual(9 * TILE + 2 * SUB);
    // nel modello di raggiungibilità non si salta attraverso la roccia friabile
    const lastra = stanza({ 20: '..RRRRRR....................' }).level;
    const sopra = pockets(lastra).reachable.some((p) => p.row === 18 && p.col >= 4 && p.col <= 8);
    expect(sopra).toBe(false);
    const ripiano = stanza({ 20: '..######....................' }).level;
    expect(pockets(ripiano).reachable.some((p) => p.row === 18 && p.col >= 4 && p.col <= 8)).toBe(true);
    // nel modello di raggiungibilità le stanzette chiuse della Miniera non si raggiungono
    const mn = parseLevel(CAVA.find((d) => d.name === 'Miniera')!);
    const raggiunti = new Set(pockets(mn).reachable.map((p) => `${p.col},${p.row}`));
    const dentro = mn.enemies.filter((e) => raggiunti.has(`${e.col},${e.row}`));
    expect(dentro).toEqual([]);
  });

  it('SSR-PELOSETTO-01: il Pelosetto regge due bolle arretrando un poco; alla terza si imbolla e la bolla scatta in alto', () => {
    const s = stanza({});
    const p = s.player;
    Object.assign(p, { x: 4 * TILE, y: 23 * TILE, facing: 1 });
    const e = nemico(s, 'pelosetto', 8 * TILE, 23 * TILE);
    run(s, 2);
    const xs: number[] = [];
    for (let colpo = 1; colpo <= 2; colpo++) {
      e.x = 8 * TILE;
      e.facing = -1; // cammina verso la rana: se arretra, è la bolla
      p.fireCd = 0;
      const x0 = e.x;
      step(s, inp({ fire: true }));
      for (let t = 0; t < 14; t++) step(s, NO_INPUT);
      expect(e.colpi, `colpo ${colpo}`).toBe(colpo);
      expect(s.enemies).toContain(e);
      expect(s.bubbles.some((b) => b.trapped)).toBe(false);
      xs.push(e.x - x0);
    }
    for (const dx of xs) expect(dx).toBeGreaterThan(4 * SUB);
    e.x = 8 * TILE;
    p.fireCd = 0;
    step(s, inp({ fire: true }));
    for (let t = 0; t < 14 && s.enemies.includes(e); t++) step(s, NO_INPUT);
    expect(s.enemies).not.toContain(e);
    const bolla = s.bubbles.find((b) => b.trapped?.kind === 'pelosetto')!;
    expect(bolla.leggera).toBe(true);
    // la bolla leggera sale molto più veloce di una normale
    const normale = bubble(s, 20 * TILE, bolla.y, { kind: 'walker', angry: false });
    normale.phase = 'float';
    bolla.phase = 'float';
    const [y1, y2] = [bolla.y, normale.y];
    step(s, NO_INPUT);
    expect(y1 - bolla.y).toBe(BOLLA_LEGGERA_V);
    expect(y2 - normale.y).toBeLessThan(BOLLA_LEGGERA_V / 2);
    expect(PELOSETTO_COLPI).toBe(3);
  });

  it('SSR-VENTO-01: nella Grotta del Vento le raffiche arrivano dopo un po\', a intervalli, e portano le bolle dal soffitto al pavimento; le rane no', () => {
    const s = playing(livello('Grotta del Vento'));
    expect(s.level.vento).toBe(true);
    s.enemies = [];
    s.mode = 'clear';
    s.modeTimer = 1e9;
    s.levelTick = 0;
    expect(raffica(s)).toBe(false);
    s.levelTick = VENTO_PRIMA - 1;
    expect(raffica(s)).toBe(false);
    s.levelTick = VENTO_PRIMA;
    expect(raffica(s)).toBe(true);
    s.levelTick = VENTO_PRIMA + VENTO_RAFFICA;
    expect(raffica(s)).toBe(false);
    s.levelTick = VENTO_PRIMA + VENTO_CICLO;
    expect(raffica(s)).toBe(true);
    // durante la raffica una bolla in alto esce dal soffitto e rientra dal pavimento
    const p = s.player;
    Object.assign(p, { x: 2 * TILE, y: 23 * TILE, invuln: 1e9 });
    run(s, 2);
    // nella sandbox il tempo dello schema è fermo: lo si mette all'inizio della prima raffica
    s.levelTick = VENTO_PRIMA;
    // sotto un'apertura del soffitto (colonne interne 5-8)
    const b = bubble(s, 8 * TILE, TOP_Y, { kind: 'walker', angry: false });
    b.phase = 'float';
    b.age = 0;
    const yRana = p.y;
    const eventi: string[] = [];
    for (let t = 0; t < 3; t++) { step(s, NO_INPUT); eventi.push(...s.events); }
    expect(eventi).toContain('vento');
    let rientrata = false;
    for (let t = 0; t < 20; t++) { step(s, NO_INPUT); if (b.y > FIELD_H / 2) rientrata = true; }
    expect(rientrata).toBe(true);
    expect(p.y).toBe(yRana);
    // negli altri schemi niente vento
    const altro = playing(1);
    altro.levelTick = VENTO_PRIMA;
    expect(raffica(altro)).toBe(false);
  });

  it('SSR-VENTO-02: nella grotta la roccia ferma le bolle anche durante le raffiche; ferme sotto la roccia scivolano verso il varco', () => {
    const s = playing(livello('Grotta del Vento'));
    s.enemies = [];
    s.mode = 'clear';
    s.modeTimer = 1e9;
    Object.assign(s.player, { x: 2 * TILE, y: 23 * TILE, invuln: 1e9 });
    const g = s.level.grid;
    const nellaRoccia = (b: Bubble): boolean => {
      for (let r = Math.floor((b.y + 2 * SUB) / TILE); r <= Math.floor((b.y + ENT - 2 * SUB) / TILE); r++) {
        for (let c = Math.floor((b.x + 3 * SUB) / TILE); c <= Math.floor((b.x + ENT - 3 * SUB) / TILE); c++) {
          if (g[r]?.[c] === 'B' || ((r === 0 || r === 25) && g[r]?.[c] === '#')) return true;
        }
      }
      return false;
    };
    s.levelTick = VENTO_PRIMA;
    // sotto il soffitto chiuso (colonne interne 0-4): non esce
    const chiuso = bubble(s, 3 * TILE, 4 * TILE, { kind: 'walker', angry: false });
    // sotto la punta della stalattite (colonne interne 13-14, roccia fino alla riga 9)
    const punta = bubble(s, 15 * TILE, 14 * TILE, { kind: 'walker', angry: false });
    for (const b of [chiuso, punta]) { b.phase = 'float'; b.age = 0; }
    const x0 = punta.x;
    let minChiuso = Infinity;
    for (let t = 0; t < 40; t++) {
      step(s, NO_INPUT);
      minChiuso = Math.min(minChiuso, chiuso.y);
      expect(nellaRoccia(chiuso), `soffitto, passo ${t}`).toBe(false);
      expect(nellaRoccia(punta), `stalattite, passo ${t}`).toBe(false);
    }
    expect(minChiuso).toBeGreaterThanOrEqual(TILE - 2 * SUB);
    expect(chiuso.y).toBeLessThan(FIELD_H / 2);
    // ferma sotto la punta, ne è scivolata fuori di lato ed è salita oltre
    expect(Math.abs(punta.x - x0)).toBeGreaterThan(TILE);
    expect(punta.y).toBeLessThan(10 * TILE - 2 * SUB);
    // fra le raffiche una bolla sale fin sotto la roccia, non attraverso
    s.levelTick = VENTO_PRIMA + VENTO_RAFFICA;
    const calma = bubble(s, 15 * TILE, 14 * TILE, null);
    calma.phase = 'float';
    calma.age = 0;
    // e quella ferma sotto il soffitto, andando verso il centro, non entra nella roccia
    expect(chiuso.y).toBe(TOP_Y - 2 * SUB);
    const xChiuso = chiuso.x;
    chiuso.age = 0;
    calma.age = 0;
    // abbastanza a lungo da arrivare alla roccia in alto (colonne interne 9-18)
    for (let t = 0; t < 400; t++) {
      step(s, NO_INPUT);
      expect(nellaRoccia(calma), `calma, passo ${t}`).toBe(false);
      expect(nellaRoccia(chiuso), `verso il centro, passo ${t}`).toBe(false);
    }
    // non è uscita dal soffitto: è scesa appena sotto e si è spostata verso il centro
    expect(chiuso.y).toBe(TOP_Y);
    expect(chiuso.x).toBeGreaterThan(xChiuso);
    // due bolle vicine si allontanano, ma quella accanto alla roccia non ci entra, chiunque sia la prima
    for (const primaVicina of [true, false]) {
      s.bubbles = [];
      const xs = primaVicina ? [1580, 1480] : [1480, 1580];
      const coppia = xs.map((x) => bubble(s, x, 18 * TILE, null));
      for (const b of coppia) { b.phase = 'float'; b.age = 0; }
      step(s, NO_INPUT);
      for (const b of coppia) expect(nellaRoccia(b), `spinta fra bolle, ${primaVicina}`).toBe(false);
    }
  });

  it('SSR-CAVA-03: nell\'Imbocco il fondo del pozzo è chiuso e da ogni punto delle camere alte si esce camminando', () => {
    const def = livelloDef('Imbocco della tana');
    expect(def.inner[25]).toBe('#'.repeat(28));
    const idx = livello('Imbocco della tana');
    for (const [c, r] of [[6, 3], [1, 5], [3, 5], [1, 8], [3, 8], [22, 3], [26, 5], [24, 5], [26, 8]] as const) {
      const s = playing(idx);
      // un solo mostro, addormentato in fondo: lo schema non deve finire durante la prova
      s.enemies = s.enemies.slice(0, 1);
      Object.assign(s.enemies[0]!, { asleep: 1e9, x: 22 * TILE, y: 23 * TILE });
      Object.assign(s.player, { x: (c + 2) * TILE, y: r * TILE, vy: 0, invuln: 1e9 });
      let uscita = false;
      for (const dir of [{ left: true }, { right: true }, { left: true }, { right: true }]) {
        for (let t = 0; t < 80; t++) { step(s, { ...NO_INPUT, ...dir }); if (s.player.y >= 11 * TILE) uscita = true; }
      }
      expect(uscita, `da ${c},${r}`).toBe(true);
    }
  });

  it('SSR-P2-01: dove lo schema lo dice (Q), la seconda rana nasce lì; altrimenti come prima', () => {
    for (const nome of ['Miniera', 'Imbocco della tana']) {
      const c = coop(livello(nome));
      const lv = c.level;
      expect(lv.player2, nome).not.toBeNull();
      expect(spawnOf(c, c.player2!), nome).toEqual({ x: lv.player2!.col * TILE, y: lv.player2!.row * TILE });
      expect(spawnOf(c, c.player2!)).not.toEqual(spawnOf(c, c.player));
    }
    const o = coop(livello('Celle'));
    expect(o.level.player2).toBeNull();
    expect(spawnOf(o, o.player2!).x).toBe((COLS - 2 - o.level.player.col) * TILE);
    expect(() => parseLevel({ name: 'qq', theme: 0, inner: Array.from({ length: ROWS }, (_, r) => r === 23 ? '.P..Q...Q...................' : r === 25 || r === 0 ? '#'.repeat(28) : '.'.repeat(28)) })).toThrow(/più di un 'Q'/);
  });

  it('SSR-FRIABILE-04: la roccia friabile si disegna chiara e crepata, con più crepe a ogni colpo; le raffiche si vedono', () => {
    const disegna = (s: GameState): string[] => {
      const { ctx, log } = registratore();
      const tele: string[][] = [];
      const r = new Renderer(ctx, () => {
        const reg = registratore();
        tele.push(reg.log);
        return { width: 0, height: 0, getContext: () => reg.ctx } as unknown as HTMLCanvasElement;
      });
      r.draw(s, false);
      return [...log, ...tele.flat()];
    };
    const s = playing(livello('Miniera'));
    const intatta = disegna(s).filter((l) => l === 'fillStyle=#2a1a0c').length;
    expect(intatta).toBeGreaterThan(0);
    const k = Object.keys(s.level.grid).length;
    expect(k).toBe(ROWS);
    const idx = s.level.grid.findIndex((r) => r.includes('R'));
    const col = s.level.grid[idx]!.indexOf('R');
    s.crepe = { [idx * COLS + col]: 2 };
    expect(disegna(s)).toContain('fillStyle=#4a3420');
    const g = playing(livello('Grotta del Vento'));
    g.levelTick = 0;
    expect(disegna(g)).not.toContain('fillStyle=rgba(210,240,255,0.35)');
    g.levelTick = VENTO_PRIMA;
    expect(disegna(g)).toContain('fillStyle=rgba(210,240,255,0.35)');
  });
});

describe('Schermata d\'inizio e demo (v1.35)', () => {
  const testiTitolo = (s: GameState): string[] => {
    const { ctx } = registratore();
    const r = new Renderer(ctx, telaFinta());
    r.textLog = [];
    r.draw(s, false);
    // solo le scritte del titolo: fuori l'HUD in alto e le scritte dei punti della demo
    return r.textLog.filter((t) => t.zone !== 'popup' && t.text !== '' && t.y > HUD_H).map((t) => t.text);
  };

  it('SSR-TITOLO-02: nell\'attesa solo il logo e l\'invito lampeggiante; il menu ha le sue voci e una riga d\'aiuto', () => {
    const s = createGame(4);
    step(s, NO_INPUT);
    s.tick = 32; // invito acceso
    // la firma ER sta nell'angolo in basso a destra, su ogni schermata del titolo
    expect(testiTitolo(s)).toEqual(['SAPONELLA', 'ER', 'TOCCA UN PULSANTE']);
    s.tick = 0; // invito spento: restano il logo e la firma
    expect(testiTitolo(s)).toEqual(['SAPONELLA', 'ER']);
    s.allow2P = true;
    s.tick = 32;
    expect(testiTitolo(s)).toEqual(['SAPONELLA', 'ER', 'PREMI UN TASTO']);
    s.titolo = 'menu';
    expect(testiTitolo(s)).toEqual(['SAPONELLA', 'ER', '1 GIOCATORE', '2 GIOCATORI', 'OPZIONI', "SU GIU' SCEGLI   BOLLA CONFERMA"]);
    s.allow2P = false;
    expect(testiTitolo(s)).toEqual(['SAPONELLA', 'ER', '1 GIOCATORE', 'OPZIONI', '< > SCEGLI   BOLLA CONFERMA']);
    s.titolo = 'opzioni';
    expect(testiTitolo(s)).toEqual(['SAPONELLA', 'ER', 'GIOCO: CAMPAGNA', 'ABOUT', 'INDIETRO', '41 schemi, dal più facile al più duro', '< > SCEGLI   BOLLA CONFERMA']);
    // la firma è nell'angolo in basso a destra
    {
      const { ctx } = registratore();
      const r = new Renderer(ctx, telaFinta());
      r.textLog = [];
      r.draw(s, false);
      const er = r.textLog.find((t) => t.text === 'ER')!;
      expect(er.x + er.w).toBeGreaterThan(VIEW_W - 8);
      expect(er.y + er.h).toBeGreaterThan(VIEW_H - 10);
    }
    s.menu = 'random';
    expect(testiTitolo(s)).toContain('GIOCO: CASUALE');
    // la riga dei comandi sotto lo schermo non si mostra più: i tasti sono nella pausa e in COMANDI
    const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
    expect(html).toMatch(/#help\{flex:none;[^}]*display:none/);
  });

  it('SSR-TITOLO-03: in tutti i menu il cursore gira in tondo con SU, GIU\', sinistra e destra e BOLLA conferma; da fermi si torna all\'attesa', () => {
    const s = createGame(4);
    s.allow2P = true;
    const premi = (i: Partial<Input>): void => { step(s, inp(i)); step(s, NO_INPUT); };
    premi({ right: true }); // anche un tasto di direzione apre il menu
    expect([s.titolo, s.menuVoce]).toEqual(['menu', 0]);
    premi({ jump: true }); // su dalla prima: l'ultima
    expect(vociMenu(s)[s.menuVoce]).toBe('opzioni');
    premi({ shield: true }); // giù dall'ultima: la prima
    expect(s.menuVoce).toBe(0);
    premi({ right: true });
    expect(s.menuVoce).toBe(1);
    premi({ left: true });
    expect(s.menuVoce).toBe(0);
    // nelle opzioni gli stessi tasti: le frecce spostano il cursore e non cambiano il gioco
    premi({ jump: true });
    premi({ fire: true });
    expect(s.titolo).toBe('opzioni');
    for (const [dir, voce] of [['right', 'about'], ['right', 'indietro'], ['right', 'gioco'], ['left', 'indietro'], ['shield', 'gioco'], ['jump', 'indietro'], ['left', 'about'], ['jump', 'gioco']] as const) {
      premi({ [dir]: true });
      expect([vociMenu(s)[s.menuVoce], s.menu], `${dir}`).toEqual([voce, 'classic']);
    }
    premi({ fire: true }); // BOLLA sulla voce del gioco lo cambia
    expect(s.menu).toBe('random');
    // fermi per quasi MENU_ATTESA: resta; un tasto azzera l'attesa
    run(s, MENU_ATTESA - 10);
    expect(s.titolo).toBe('opzioni');
    premi({ shield: true });
    run(s, MENU_ATTESA - 10);
    expect(s.titolo).toBe('opzioni');
    run(s, 20);
    expect([s.titolo, s.menuVoce]).toEqual(['attesa', 0]);
    expect(s.mode).toBe('title');
  });

  it('SSR-DEMO-01: dietro il titolo si gioca da sola una demo su uno schema a caso della campagna, mai buio', () => {
    const scelti = schemiDemo(CAMPAGNA);
    expect(scelti.length).toBeGreaterThan(30);
    for (let i = 0; i < CAMPAGNA.length; i++) expect(scelti.includes(i), CAMPAGNA[i]!.name).toBe(!CAMPAGNA[i]!.notte && !CAMPAGNA[i]!.guardiano);
    const s = createGame(7);
    expect(s.demo).toBeNull();
    step(s, NO_INPUT);
    expect(s.demo).not.toBeNull();
    const d = s.demo!;
    expect(d.s.mode).toBe('play');
    expect(d.s.level.notte).toBe(false);
    expect(d.s.player.lives).toBe(MAX_LIVES);
    // a ogni giro uno schema nuovo, scelto a caso: tanti schemi diversi, nessuno buio
    const visti = new Set<string>();
    for (let k = 0; k < 80; k++) {
      s.demo!.fine = DEMO_FINE;
      step(s, NO_INPUT);
      expect(s.demo!.s.level.notte, s.demo!.s.level.name).toBe(false);
      visti.add(s.demo!.s.level.name);
    }
    expect(visti.size).toBeGreaterThanOrEqual(15);
    // la demo gira davvero: i suoi tick avanzano con quelli del titolo
    const t0 = s.demo!.s.tick;
    run(s, 30);
    expect(s.demo!.s.tick).toBe(t0 + 30);
    // e prende il tema di Natale dalla partita vera
    const n = nuovaDemo(5, true);
    expect(n.s.natale).toBe(true);
  });

  it('SSR-DEMO-02: la demo non suona e non tocca punti, record e schema della partita vera', () => {
    const s = createGame(8);
    s.hiScore = 1234;
    const griglia = s.level.grid.join('');
    const eventi: string[] = [];
    for (let k = 0; k < 1200; k++) { step(s, NO_INPUT); eventi.push(...s.events); }
    expect(eventi).toEqual([]);
    expect([s.score, s.score2, s.hiScore]).toEqual([0, 0, 1234]);
    expect(s.level.grid.join('')).toBe(griglia);
    expect(s.enemies).toEqual([]);
    // la partita vera spegne la demo
    s.titolo = 'menu';
    step(s, inp({ fire: true }));
    expect(s.mode).toBe('intro');
    expect(s.demo).toBeNull();
    // e tornando al titolo dalla fine della partita si riparte dall'attesa, con una demo nuova
    s.mode = 'gameover';
    s.modeTimer = 1;
    s.titolo = 'opzioni';
    step(s, NO_INPUT);
    expect([s.mode, s.titolo]).toEqual(['title', 'attesa']);
    step(s, NO_INPUT);
    expect(s.demo).not.toBeNull();
  });

  it('SSR-DEMO-03: finito lo schema, perse le vite o passato il tempo, dopo un attimo la demo cambia schema', () => {
    for (const fine of ['clear', 'gameover', 'tempo'] as const) {
      const s = createGame(9);
      step(s, NO_INPUT);
      const prima = s.demo!;
      const conta = s.demoConta;
      if (fine === 'tempo') prima.s.levelTick = DEMO_DURATA;
      else { prima.s.mode = fine; prima.s.modeTimer = 1e6; }
      run(s, DEMO_FINE);
      expect(s.demo, fine).toBe(prima);
      step(s, NO_INPUT);
      expect(s.demo, fine).not.toBe(prima);
      expect(s.demoConta).toBe(conta + 1);
    }
    // finché si gioca la demo resta la stessa
    const s = createGame(9);
    step(s, NO_INPUT);
    const d = s.demo!;
    run(s, 200);
    expect(s.demo).toBe(d);
    expect(d.fine).toBe(0);
  });

  it('SSR-DEMO-04: la rana della demo gioca davvero, coi soli comandi del giocatore', () => {
    let catture = 0;
    let scoppi = 0;
    for (let k = 0; k < 8; k++) {
      const d = nuovaDemo(100 + k * 37, false);
      const x0 = d.s.player.x;
      let mossa = false;
      for (let t = 0; t < 1500 && d.s.mode === 'play'; t++) {
        const i = pilota(d);
        expect(i.shield).toBe(false);
        expect(i.left && i.right).toBe(false);
        step(d.s, i);
        catture += d.s.events.filter((e) => e === 'trap').length;
        scoppi += d.s.events.filter((e) => e === 'pop').length;
        if (d.s.player.x !== x0) mossa = true;
      }
      expect(mossa, d.s.level.name).toBe(true);
    }
    expect(catture).toBeGreaterThanOrEqual(20);
    expect(scoppi).toBeGreaterThanOrEqual(15);
    // una bolla piena vicina, alla stessa altezza: ci va contro prima di cercare i mostri
    for (const lato of [1, -1] as const) {
      const b = nuovaDemo(3, false);
      const p = b.s.player;
      bubble(b.s, p.x + lato * 4 * TILE, p.y, { kind: 'walker', angry: false });
      b.s.bubbles[b.s.bubbles.length - 1]!.phase = 'float';
      const i = pilota(b);
      expect([i.left, i.right], `lato ${lato}`).toEqual([lato < 0, lato > 0]);
      expect(i.fire).toBe(false);
    }
    // ferma contro un muro, dopo un poco cambia verso
    const d = nuovaDemo(3, false);
    d.s.enemies = [];
    d.s.bubbles = [];
    d.verso = -1;
    d.ultimaX = d.s.player.x;
    for (let t = 0; t <= 40; t++) pilota(d);
    // al tick in cui cambia verso fa già il primo passo della svolta
    expect([d.verso, d.svolta]).toEqual([1, 39]);
  });

  it('SSR-DEMO-05: sul titolo lo schermo disegna la demo, non lo schema della partita', () => {
    const s = createGame(10);
    step(s, NO_INPUT);
    run(s, 120);
    const disegna = (t: GameState): string[] => {
      const { ctx, log } = registratore();
      new Renderer(ctx, telaFinta()).draw(t, false);
      return log;
    };
    const conDemo = disegna(s);
    const senza = disegna({ ...s, demo: null });
    const soloDemo = disegna(s.demo!.s);
    expect(conDemo).not.toEqual(senza);
    // col menu aperto il velo è più scuro
    expect(conDemo).toContain(`fillStyle=rgba(8,6,24,${TITLE_VEIL})`);
    const menu = disegna({ ...s, titolo: 'menu' });
    expect(menu).toContain(`fillStyle=rgba(8,6,24,${TITLE_VEIL_MENU})`);
    expect(menu).not.toContain(`fillStyle=rgba(8,6,24,${TITLE_VEIL})`);
    // le prime operazioni (il campo) sono quelle della demo
    expect(conDemo.slice(0, 40)).toEqual(soloDemo.slice(0, 40));
    // anche col disegno a caratteri
    const m = (t: GameState): string[] => {
      const { ctx, log } = registratore();
      new MatrixRenderer(ctx, telaFinta()).draw(t, false);
      return log;
    };
    expect(m(s)).not.toEqual(m({ ...s, demo: null }));
  });
});

describe('Luce che resta, ABOUT e firma (v1.36)', () => {
  it('SSR-TITOLO-04: nelle opzioni ABOUT mostra in due pagine come è nato il gioco e come è fatto, sopra la demo; un tasto va avanti e poi torna alle opzioni', () => {
    const s = createGame(12);
    const premi = (i: Partial<Input>): void => { step(s, inp(i)); step(s, NO_INPUT); };
    premi({ fire: true });
    premi({ shield: true }); // OPZIONI
    premi({ fire: true });
    expect(vociMenu(s)).toEqual(['gioco', 'about', 'indietro']);
    premi({ shield: true });
    premi({ fire: true });
    expect(s.titolo).toBe('about');
    expect(s.demo).not.toBeNull();
    // il testo: omaggio voluto a Bubble Bobble, gioco dell'infanzia, rivisitazione, nato con Claude
    const testo = ABOUT_TESTO.join(' ');
    for (const parola of ['OMAGGIO', 'BUBBLE BOBBLE', 'INFANZIA', 'RIVISITAZIONE', 'CLAUDE']) expect(testo).toContain(parola);
    for (const r of ABOUT_TESTO) {
      expect(missingGlyphs(r), r).toEqual([]);
      expect(measure(r, 1), r).toBeLessThanOrEqual(VIEW_W - 16);
    }
    const { ctx, log } = registratore();
    const r = new Renderer(ctx, telaFinta());
    r.textLog = [];
    r.draw(s, false);
    const scritte = r.textLog.filter((t) => t.text !== '' && t.zone !== 'popup' && t.y > HUD_H);
    expect(scritte.map((t) => t.text)).toEqual(['SAPONELLA', ...ABOUT_TESTO.filter(Boolean), 'UN PULSANTE: COME È FATTA', 'ER']);
    for (let i = 0; i < scritte.length; i++) for (let j = i + 1; j < scritte.length; j++) {
      expect(siToccano(scritte[i]!, scritte[j]!), `'${scritte[i]!.text}' / '${scritte[j]!.text}'`).toBe(false);
    }
    expect(log).toContain(`fillStyle=rgba(8,6,24,${TITLE_VEIL_ABOUT})`);
    // ogni pagina resta finché non si preme qualcosa; poi la seconda, poi le opzioni sulla voce ABOUT
    run(s, 600);
    expect(s.titolo).toBe('about');
    premi({ left: true });
    expect(s.titolo).toBe('about2');
    run(s, 600);
    expect(s.titolo).toBe('about2');
    // la seconda pagina: architettura, engine, due rendering, verifica
    const come = ABOUT_COME.join(' ');
    for (const parola of ['ARCHITETTURA:', 'ENGINE:', 'DUE RENDERING', 'VERIFICA:', 'TYPESCRIPT', 'DETERMINISTICA', 'PIXEL ART', 'MATRICE', 'TEST']) expect(come).toContain(parola);
    for (const r of ABOUT_COME) {
      expect(missingGlyphs(r), r).toEqual([]);
      expect(measure(r, 1), r).toBeLessThanOrEqual(VIEW_W - 16);
    }
    {
      const reg = registratore();
      const rr = new Renderer(reg.ctx, telaFinta());
      rr.textLog = [];
      rr.draw(s, false);
      const sc = rr.textLog.filter((t) => t.text !== '' && t.zone !== 'popup' && t.y > HUD_H);
      expect(sc.map((t) => t.text)).toEqual(['COME È FATTA', ...ABOUT_COME, 'UN PULSANTE PER TORNARE', 'ER']);
      for (let i = 0; i < sc.length; i++) for (let j = i + 1; j < sc.length; j++) {
        expect(siToccano(sc[i]!, sc[j]!), `'${sc[i]!.text}' / '${sc[j]!.text}'`).toBe(false);
      }
      // i titoletti in giallo: il disegno del primo titoletto compare tale e quale, col suo colore
      const atteso = registratore();
      drawPixelText(atteso.ctx, 'ARCHITETTURA:', 128, 58, 1, '#ffd23f', 'center', '#0b0820', true);
      const seq = atteso.log.join('\n');
      expect(reg.log.join('\n')).toContain(seq);
    }
    premi({ fire: true });
    expect([s.titolo, vociMenu(s)[s.menuVoce]]).toEqual(['opzioni', 'about']);
    // anche il disegno a caratteri lo mostra
    s.titolo = 'about';
    const m = registratore();
    new MatrixRenderer(m.ctx, telaFinta()).draw(s, false);
    expect(m.log.join('\n')).toContain('BUBBLE BOBBLE');
    s.titolo = 'about2';
    const m2 = registratore();
    new MatrixRenderer(m2.ctx, telaFinta()).draw(s, false);
    expect(m2.log.join('\n')).toContain('ARCHITETTURA:');
  });

  it('SSR-NIGHT-07: di notte le zone già illuminate dalla rana restano rischiarate, fino al cambio di schema', () => {
    const tana = livello('Tana');
    const s = playing(tana);
    expect(s.level.notte).toBe(true);
    const cella = (x: number, y: number): number => Math.floor((y + ENT / 2) / TILE) * COLS + Math.floor((x + ENT / 2) / TILE);
    const prima = { x: s.player.x, y: s.player.y };
    const v1 = zoneViste(s)!;
    expect(v1[cella(prima.x, prima.y)]).toBe(1);
    const accese = v1.reduce((a, b) => a + b, 0);
    // un cerchio di raggio VISTO_RAGGIO tasselli attorno alla rana (meno quel che esce dal campo)
    expect(accese).toBeGreaterThan(20);
    // un cerchio, non un quadrato: con raggio 4 sono 49 celle al più
    expect(VISTO_RAGGIO).toBe(4);
    expect(accese).toBeLessThanOrEqual(49);
    // la rana si sposta lontano: la zona di prima resta vista, la nuova si aggiunge
    s.player.x = prima.x > CENTER_X ? WALL_L : WALL_R - ENT;
    s.levelTick += 10;
    const v2 = zoneViste(s)!;
    expect(v2[cella(prima.x, prima.y)]).toBe(1);
    expect(v2[cella(s.player.x, s.player.y)]).toBe(1);
    expect(v2.reduce((a, b) => a + b, 0)).toBeGreaterThan(accese);
    // nella maschera del buio le zone viste tolgono buio, con un velo leggero
    const tele: string[][] = [];
    const fabbrica = (): HTMLCanvasElement => {
      const r = registratore();
      tele.push(r.log);
      return { width: 0, height: 0, getContext: () => r.ctx } as unknown as HTMLCanvasElement;
    };
    new Renderer(registratore().ctx, fabbrica).draw(s, false);
    const velo = tele.find((l) => l.includes('globalCompositeOperation=destination-out'))!;
    const dopo = velo.slice(velo.indexOf('globalCompositeOperation=destination-out'));
    expect(dopo).toContain(`fillStyle=rgba(0,0,0,${VISTO_LUCE})`);
    expect(dopo.filter((c) => c.startsWith('fillRect(')).length).toBe(v2.reduce((a, b) => a + b, 0));
    // da morta la rana non rischiara di nuovo, ma il visto resta
    s.player.dead = 10;
    const dove = { x: s.player.x, y: s.player.y };
    s.player.y = dove.y > FIELD_H / 2 ? 3 * TILE : 20 * TILE;
    const v3 = zoneViste(s)!;
    expect(v3[cella(prima.x, prima.y)]).toBe(1);
    expect(v3[cella(s.player.x, s.player.y)]).toBe(0);
    // schema nuovo, o partita nuova sullo stesso schema: si riparte dal buio
    const altro = playing(tana);
    altro.player.x = prima.x > CENTER_X ? WALL_L : WALL_R - ENT;
    const v4 = zoneViste(altro)!;
    expect(v4[cella(prima.x, prima.y)]).toBe(0);
    // di giorno niente
    expect(zoneViste(playing(1))).toBeNull();
  });
});

describe('Musiche (v1.38)', () => {
  // valori presi dai WAV di riferimento di saponella-music (lunghezza in campioni a 44,1 kHz, RMS)
  const RIFERIMENTO: Record<JingleName, { n: number; rms: number }> = {
    partita: { n: 255193, rms: 0.2313 },
    schema: { n: 78885, rms: 0.2819 },
    morte: { n: 120391, rms: 0.3054 },
    sbrigati: { n: 118405, rms: 0.2632 },
    potere: { n: 118907, rms: 0.1801 },
    fulmine: { n: 125022, rms: 0.1724 },
  };

  it('SSR-MUSICA-01: i sei jingle nascono nel gioco uguali ai WAV di riferimento', () => {
    for (const n of JINGLES) {
      const x = jingle(n);
      const rif = RIFERIMENTO[n];
      // stessa lunghezza al campione e stessa normalizzazione
      expect(x.length, n).toBe(rif.n);
      let max = 0;
      let somma = 0;
      for (const v of x) { max = Math.max(max, Math.abs(v)); somma += v * v; }
      expect(max, n).toBeCloseTo(0.89, 3);
      // stesso volume medio: esatto dove non ci sono rumori, vicino dove la batteria o il tuono sono casuali
      const rms = Math.sqrt(somma / x.length);
      expect(Math.abs(rms - rif.rms) / rif.rms, n).toBeLessThan(n === 'fulmine' ? 0.05 : 0.01);
      // sempre gli stessi campioni
      expect(jingle(n)).toEqual(x);
    }
    // senza i rumori casuali la parte musicale è sempre la stessa: impronta (RMS e somma pesata)
    const IMPRONTA: Record<JingleName, [number, number]> = {
      partita: [0.23045, 9.0578], schema: [0.28192, 11.0925], morte: [0.30202, 11.8181],
      sbrigati: [0.26155, 11.0295], potere: [0.17941, 6.8931], fulmine: [0.22982, 9.1279],
    };
    for (const n of JINGLES) {
      const x = jingle(n, { rumore: false });
      let q = 0;
      let a = 0;
      for (let i = 0; i < x.length; i++) { q += x[i]! * x[i]!; a += Math.abs(x[i]!) * ((i % 97) + 1); }
      expect(Math.sqrt(q / x.length), n).toBeCloseTo(IMPRONTA[n][0], 4);
      expect(a / x.length, n).toBeCloseTo(IMPRONTA[n][1], 3);
    }
    // e dopo una prova senza rumori il rumore torna acceso
    expect(jingle('morte')).toEqual(jingle('morte'));
    expect(jingle('morte')).not.toEqual(jingle('morte', { rumore: false }));
    expect(jingle('schema', { rumore: false })).toEqual(jingle('schema'));
    // l'inizio schema non ha parti casuali: campione per campione come il WAV (16 bit)
    const s = jingle('schema');
    const wav: [number, number][] = [[1000, -10516], [5000, -5732], [20000, 13113], [40000, -12513], [60000, -8333], [75000, 324]];
    for (const [i, v] of wav) expect(Math.abs(Math.round(s[i]! * 32767) - v), `campione ${i}`).toBeLessThanOrEqual(2);
  });

  it('SSR-MUSICA-02: la partita, lo schema nuovo, la morte, SBRIGATI, il power-up e la tempesta suonano il loro jingle', () => {
    expect(JINGLE_DI).toEqual({ partita: 'partita', schema: 'schema', death: 'morte', hurry: 'sbrigati', powerup: 'potere', tempesta: 'fulmine' });
    for (const ev of Object.keys(JINGLE_DI)) expect(SFX_NAMES as readonly string[]).toContain(ev);
    // inizio partita: 'partita', non più 'start' (che resta per chi rientra in cooperativa)
    const s = createGame(2);
    startGame(s);
    expect(s.events).toContain('partita');
    expect(s.events).not.toContain('start');
    // schema nuovo dopo uno completato
    s.mode = 'clear';
    s.modeTimer = 1;
    step(s, NO_INPUT);
    expect(s.levelIndex).toBe(1);
    expect(s.events).toContain('schema');
    // la tempesta: il jingle al suo primo arrivo, non quando ricompare cambiando stanza
    const t = playing(livello('Scaffali'));
    t.levelTick = T.STORM - 1;
    step(t, NO_INPUT);
    expect(t.storm).not.toBeNull();
    expect(t.events).toContain('tempesta');
    t.storm = null;
    step(t, NO_INPUT);
    expect(t.storm).not.toBeNull();
    expect(t.events).not.toContain('tempesta');
    // giro nuovo dopo la vittoria: schema
    const v = playing();
    v.mode = 'victory';
    v.modeTimer = T.VICTORY_LOCK + 1;
    step(v, inp({ fire: true }));
    expect(v.events).toContain('schema');
  });

  it('SSR-MUSICA-03: il motore audio suona i jingle una volta sola e li ferma quando si spegne l\'audio', () => {
    const log: string[] = [];
    const sorgenti: { fermata: boolean }[] = [];
    class FintoNodo { connect(): void {} }
    class FintoContesto {
      state = 'running';
      currentTime = 0;
      destination = {};
      createGain() { return Object.assign(new FintoNodo(), { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} } }); }
      createOscillator() { log.push('oscillatore'); return Object.assign(new FintoNodo(), { type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, start() {}, stop() {} }); }
      createBuffer(_c: number, n: number, sr: number) { log.push(`buffer ${n} ${sr}`); const d = new Float32Array(n); return { getChannelData: () => d, length: n }; }
      createBufferSource() {
        const src = Object.assign(new FintoNodo(), { buffer: null as unknown, onended: null as unknown, fermata: false, loop: false, start() { log.push('jingle'); }, stop() { this.fermata = true; } });
        sorgenti.push(src);
        return src;
      }
      resume() { return Promise.resolve(); }
    }
    const w = globalThis as unknown as { window?: unknown; setTimeout: typeof setTimeout };
    const prima = w.window;
    w.window = { AudioContext: FintoContesto };
    try {
      const sfx = new Sfx();
      sfx.unlock();
      sfx.play('death');
      expect(log).toEqual([`buffer ${RIFERIMENTO.morte.n} ${SR}`, 'jingle']);
      // un'altra morte usa lo stesso buffer, senza rigenerarlo
      sfx.play('death');
      expect(log.filter((l) => l.startsWith('buffer'))).toHaveLength(1);
      // i suoni brevi restano oscillatori
      sfx.play('jump');
      expect(log).toContain('oscillatore');
      // nessun jingle in loop
      expect(sorgenti.every((x) => !(x as unknown as { loop: boolean }).loop)).toBe(true);
      // spegnendo l'audio i jingle si fermano, e i nuovi non partono
      sfx.muted = true;
      expect(sorgenti.every((x) => x.fermata)).toBe(true);
      const quanti = log.length;
      sfx.play('hurry');
      expect(log).toHaveLength(quanti);
      sfx.muted = false;
      sfx.play('hurry');
      expect(log.at(-1)).toBe('jingle');
    } finally {
      w.window = prima;
    }
  });
});

describe('Bolle, mostri in volo e aculei (v1.39)', () => {
  const stanza = (righe: Record<number, string>): GameState => {
    const inner = Array.from({ length: ROWS }, (_, r) => (r === 0 || r === ROWS - 1 ? '#'.repeat(28) : '.'.repeat(28)));
    for (const [r, t] of Object.entries(righe)) inner[Number(r)] = t;
    if (!inner.some((r) => r.includes('P'))) inner[23] = '.P' + inner[23]!.slice(2);
    const s = playing(1);
    caricaSchema(s, { name: 'prova', theme: 4, inner });
    s.enemies = [];
    s.mode = 'clear';
    s.modeTimer = 1e9;
    s.player.invuln = 1e9;
    return s;
  };
  const nelMuro = (s: GameState, b: Bubble): boolean => {
    for (let r = Math.floor((b.y + 2 * SUB) / TILE); r <= Math.floor((b.y + ENT - 2 * SUB) / TILE); r++) {
      for (let c = Math.floor((b.x + 3 * SUB) / TILE); c <= Math.floor((b.x + ENT - 3 * SUB) / TILE); c++) {
        if (solidAt(s.level.grid, c, r)) return true;
      }
    }
    return false;
  };

  it('SSR-BOLLE-MURI-01: come nell\'originale i tasselli pieni, ripiani compresi, fermano le bolle che salgono; ferme sotto scivolano verso il varco', () => {
    // un ripiano largo con un varco a destra: la bolla ci arriva sotto, scivola e sale dal varco
    const s = stanza({ 12: '######################......' });
    const b = bubble(s, 8 * TILE, 18 * TILE, null);
    b.phase = 'float';
    let sotto = false;
    for (let t = 0; t < 700 && b.y > TOP_Y; t++) {
      step(s, NO_INPUT);
      expect(nelMuro(s, b), `passo ${t}`).toBe(false);
      if (b.y === 13 * TILE - 2 * SUB) sotto = true;
    }
    expect(sotto).toBe(true);
    expect(b.y).toBe(TOP_Y);
    expect(b.x).toBeGreaterThan(22 * TILE);
    // anche una bolla piena: si ferma sotto e non attraversa
    const t2 = stanza({ 12: '############################' });
    const p = bubble(t2, 8 * TILE, 18 * TILE, { kind: 'walker', angry: false });
    p.phase = 'float';
    p.age = 0;
    for (let t = 0; t < 120; t++) { step(t2, NO_INPUT); expect(nelMuro(t2, p)).toBe(false); }
    expect(p.y).toBe(13 * TILE - 2 * SUB);
  });

  it('SSR-BOLLE-MURI-02: la bolla sparata si ferma davanti a un tassello pieno; quella nata dentro un ripiano ne esce', () => {
    const s = stanza({ 22: '........B...................', 23: '.P......B...................' });
    s.player.facing = 1;
    run(s, 3);
    step(s, inp({ fire: true }));
    const b = s.bubbles[s.bubbles.length - 1]!;
    for (let t = 0; t < 20; t++) { step(s, NO_INPUT); expect(nelMuro(s, b), `passo ${t}`).toBe(false); }
    // la colonna di blocchi è alla colonna interna 8 (10 col muro): la bolla resta prima
    expect(b.x + ENT - 3 * SUB).toBeLessThan(10 * TILE);
    // nata dentro un ripiano (la rana lo stava attraversando saltando): sale fuori senza fermarsi
    const t2 = stanza({ 15: '############################' });
    const d = bubble(t2, 8 * TILE, 15 * TILE, null);
    d.phase = 'float';
    expect(nelMuro(t2, d)).toBe(true);
    for (let t = 0; t < 40; t++) step(t2, NO_INPUT);
    expect(nelMuro(t2, d)).toBe(false);
    expect(d.y).toBeLessThan(14 * TILE);
    // sotto il soffitto, andando verso il centro, non entra nei blocchi
    const t3 = stanza({ 1: '..........BBBBBBBB..........' });
    const e = bubble(t3, 8 * TILE, TOP_Y + 8 * SUB, null);
    e.phase = 'float';
    for (let t = 0; t < 200; t++) { step(t3, NO_INPUT); expect(nelMuro(t3, e), `passo ${t}`).toBe(false); }
    expect(e.y).toBe(TOP_Y);
    expect(e.x).toBeGreaterThan(9 * TILE);
  });

  it('SSR-SPIRITO-01: il mostro scoppiato vola via lontano girando, sopra i blocchi, e il premio nasce dove atterra', () => {
    const s = playing(livello('Scaffali'));
    s.enemies = [{ id: 999, kind: 'walker', x: 20 * TILE, y: 2 * TILE, vx: 0, vy: 0, grounded: false, facing: 1, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 1e9 }];
    s.player.invuln = 1e9;
    const x0 = s.player.x;
    bubble(s, x0 + 20, s.player.y - 4, { kind: 'walker', angry: false });
    step(s, NO_INPUT);
    const it = s.items[0]!;
    expect(it.spirito).toBe('walker');
    // via dalla rana che l'ha scoppiato
    expect(it.vx).toBeGreaterThanOrEqual(SPIRITO_VX);
    expect(it.vy).toBeLessThanOrEqual(SPIRITO_VY + 3);
    // in volo non si raccoglie, nemmeno se passa sulla rana
    const prima = s.score;
    let atterra = -1;
    for (let t = 0; t < 120 && atterra < 0; t++) {
      step(s, NO_INPUT);
      if (it.spirito === undefined) atterra = t;
    }
    expect(atterra).toBeGreaterThan(5);
    expect(s.score).toBe(prima);
    expect(it.grounded).toBe(true);
    expect(it.vx).toBe(0);
    // ha volato lontano: più di sei tasselli (sopra il palo del primo scaffale, che non l'ha fermato)
    expect(it.x - x0).toBeGreaterThan(6 * TILE);
    // scoppiato con la bolla a sinistra della rana, vola a sinistra
    const sx = playing(livello('Scaffali'));
    sx.enemies = [{ id: 999, kind: 'walker', x: 20 * TILE, y: 2 * TILE, vx: 0, vy: 0, grounded: false, facing: 1, angry: false, timer: 0, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 1e9 }];
    sx.player.invuln = 1e9;
    sx.player.x = 14 * TILE;
    bubble(sx, sx.player.x - 20, sx.player.y - 4, { kind: 'walker', angry: false });
    step(sx, NO_INPUT);
    expect(sx.items[0]!.vx).toBeLessThanOrEqual(-SPIRITO_VX);
    // e rimbalza sui muri del campo
    const w = playing(livello('Scaffali'));
    w.enemies = [];
    w.items = [{ id: 1, kind: 'mela', value: 500, age: 0, x: WALL_R - 4, y: 4 * TILE, vx: 40, vy: -10, grounded: false, spirito: 'walker' }];
    step(w, NO_INPUT);
    expect(w.items[0]!.vx).toBe(-40);
    expect(w.items[0]!.x).toBeLessThanOrEqual(WALL_R);
    // il disegno: la sagoma chiara che gira, con l'alone; senza volo nessuna rotazione
    const disegna = (t: GameState): string[] => { const { ctx, log } = registratore(); new Renderer(ctx, telaFinta()).draw(t, false); return log; };
    const v = playing(livello('Scaffali'));
    v.enemies = [];
    v.items = [{ id: 1, kind: 'mela', value: 500, age: 5, x: 10 * TILE, y: 10 * TILE, vx: 30, vy: 0, grounded: false, spirito: 'walker' }];
    const log = disegna(v);
    // la sagoma e le due della scia, ognuna girata
    expect(log.filter((l) => l.startsWith('rotate('))).toHaveLength(3);
    expect(log).toContain('fillStyle=rgba(255,255,255,0.22)');
    delete v.items[0]!.spirito;
    expect(disegna(v).some((l) => l.startsWith('rotate('))).toBe(false);
    // anche a caratteri: la sagoma del mostro al posto del premio
    v.items[0]!.spirito = 'walker';
    const m = registratore();
    new MatrixRenderer(m.ctx, telaFinta()).draw(v, false);
    expect(m.log.length).toBeGreaterThan(0);
  });
});

describe('Rana animata (v1.40)', () => {
  const rana = (over: Partial<Player> = {}): Player => ({ ...createGame(1).player, grounded: true, vx: 0, dead: 0, anim: 0, ...over });

  it('SSR-RANA-ANIM-01: camminando si alternano solo le zampe, il corpo resta alla stessa altezza; ferma respira e dopo un po\' si gonfia; sbatte le palpebre', () => {
    // cammina: quattro tempi di PASSO_TEMPO tick, nei tempi dispari le zampe dell'altro passo; nessun sobbalzo
    const passi = [0, 1, 2, 3].map((k) => posaRana(rana({ vx: 20, anim: k * PASSO_TEMPO }), 10 + k * 17, 0));
    expect(passi.map((q) => q.sprite)).toEqual(['frog', 'frog2', 'frog', 'frog2']);
    expect(passi.map((q) => q.corpo)).toEqual([0, 0, 0, 0]);
    expect(Object.keys(passi[0]!).sort()).toEqual(['corpo', 'gola', 'occhiChiusi', 'sprite']);
    expect(passi.every((q) => q.corpo === 0 && q.gola === 0)).toBe(true);
    // ferma: il corpo si abbassa di un pixel per metà respiro, le zampe no
    const ferma = rana();
    expect(posaRana(ferma, 10, 10).corpo).toBe(0);
    expect(posaRana(ferma, 10 + RESPIRO / 2, 10).corpo).toBe(1);
    // la gola: non prima di GOLA_DOPO, poi ogni GOLA_OGNI per GOLA_DURA tick, piena nel mezzo
    expect(posaRana(ferma, 10, GOLA_DOPO - 1).gola).toBe(0);
    expect(posaRana(ferma, 10, GOLA_DOPO).gola).toBe(1);
    expect(posaRana(ferma, 10, GOLA_DOPO + 10).gola).toBe(2);
    expect(posaRana(ferma, 10, GOLA_DOPO + GOLA_DURA - 1).gola).toBe(1);
    expect(posaRana(ferma, 10, GOLA_DOPO + GOLA_DURA).gola).toBe(0);
    expect(posaRana(ferma, 10, GOLA_DOPO + GOLA_OGNI + 10).gola).toBe(2);
    // palpebre: chiuse per PALPEBRE tick ogni BATTITO, sfasate fra le due rane
    const chiusi = (seme: number): number => Array.from({ length: BATTITO }, (_, t) => posaRana(ferma, t, 0, seme).occhiChiusi).filter(Boolean).length;
    expect(chiusi(0)).toBe(PALPEBRE);
    expect(posaRana(ferma, 0, 0, 0).occhiChiusi).not.toBe(posaRana(ferma, 0, 0, 1).occhiChiusi);
    // in aria e da morta nessuna posa
    expect(posaRana(rana({ grounded: false, vx: 20, anim: 4 }), 40, 0)).toMatchObject({ sprite: 'frog', corpo: 0, gola: 0 });
    expect(posaRana(rana({ dead: 5 }), 40, 500)).toMatchObject({ corpo: 0, gola: 0 });
  });

  it('SSR-RANA-ANIM-02: il disegno tiene le zampe a terra, chiude gli occhi e gonfia la pancia; la gola aspetta che la rana stia ferma', () => {
    const s = playing();
    s.enemies = [];
    Object.assign(s.player, { x: 12 * TILE, invuln: 0, grounded: true, vx: 0 });
    const x = 12 * 8;
    const r = registratore();
    const rr = new Renderer(r.ctx, telaFinta());
    const disegna = (tick: number): string[] => { s.tick = tick; r.log.length = 0; rr.draw(s, false); return [...r.log]; };
    const y0 = s.player.y / SUB + HUD_H;
    // al respiro basso: zampe a y+13, corpo un pixel più giù
    const tBasso = RESPIRO / 2 + 1;
    expect(posaRana(s.player, tBasso, 0).occhiChiusi).toBe(false);
    disegna(0);
    const log = disegna(tBasso);
    expect(log).toContain(`drawImage(·,0.00,${ZAMPE_RIGA.toFixed(2)},16.00,3.00,${x.toFixed(2)},${(y0 + ZAMPE_RIGA).toFixed(2)},16.00,3.00)`);
    expect(log).toContain(`drawImage(·,0.00,0.00,16.00,${ZAMPE_RIGA.toFixed(2)},${x.toFixed(2)},${(y0 + 1).toFixed(2)},16.00,${ZAMPE_RIGA.toFixed(2)})`);
    // palpebre chiuse: un pixel del colore della rana su ogni bianco degli occhi
    const chiusi = disegna(BATTITO);
    expect(BIANCO_OCCHI.length).toBeGreaterThan(8);
    const i = chiusi.indexOf(`fillStyle=${BODY.frog}`);
    expect(i).toBeGreaterThan(-1);
    expect(chiusi.slice(i + 1, i + 1 + BIANCO_OCCHI.length).every((l) => l.startsWith('fillRect('))).toBe(true);
    // la pancia si gonfia solo dopo che è rimasta ferma GOLA_DOPO tick: allargata di un pixel per lato
    const gonfia = `,${(x - 2).toFixed(2)},`;
    expect(disegna(GOLA_DOPO - 1).some((l) => l.startsWith('drawImage(') && l.includes(gonfia))).toBe(false);
    expect(disegna(GOLA_DOPO + 10).some((l) => l.startsWith('drawImage(') && l.includes(gonfia))).toBe(true);
    // la rana si muove: il conto riparte (senza, a questo tick sarebbe gonfia del tutto)
    s.player.vx = 20;
    disegna(GOLA_DOPO + 5);
    s.player.vx = 0;
    expect(disegna(GOLA_DOPO + 10).some((l) => l.startsWith('drawImage(') && l.includes(gonfia))).toBe(false);
    expect(disegna(GOLA_DOPO + 5 + GOLA_DOPO + 10).some((l) => l.startsWith('drawImage(') && l.includes(gonfia))).toBe(true);
    // anche a caratteri la rana respira
    const m = (tick: number): string[] => { s.tick = tick; const q = registratore(); new MatrixRenderer(q.ctx, telaFinta()).draw(s, false); return q.log; };
    const sx = 12 * 8;
    const occhi = (log: string[], dy: number): boolean => log.some((l) => l.startsWith('fillText(') && l.endsWith(`,${(sx + 4).toFixed(2)},${(y0 + 4 + dy).toFixed(2)})`));
    expect(occhi(m(1), 0)).toBe(true);
    expect(occhi(m(1 + RESPIRO / 2), 1)).toBe(true);
    expect(occhi(m(1 + RESPIRO / 2), 0)).toBe(false);
    // camminando, nel tempo con le zampe dell'altro passo, il corpo resta all'altezza delle zampe
    s.player.vx = 20;
    s.player.anim = PASSO_TEMPO;
    const passo = disegna(10_000 + RESPIRO / 2 + 1);
    expect(passo).toContain(`drawImage(·,0.00,0.00,16.00,${ZAMPE_RIGA.toFixed(2)},${x.toFixed(2)},${y0.toFixed(2)},16.00,${ZAMPE_RIGA.toFixed(2)})`);
    expect(passo).toContain(`drawImage(·,0.00,${ZAMPE_RIGA.toFixed(2)},16.00,3.00,${x.toFixed(2)},${(y0 + ZAMPE_RIGA).toFixed(2)},16.00,3.00)`);

  });
});


// ---------------------------------------------------------------- il Guardiano (v1.41)

/** Lo schema del Guardiano senza i mostri d'inizio, con la rana che non muore: si prova il boss da solo. */
function guardiano(): GameState {
  const s = playing(livello('Portone'));
  s.enemies = [];
  s.bubbles = [];
  s.dev.godMode = true;
  return s;
}

/** Gli eventi sonori di n tick. */
function eventiDi(s: GameState, n: number): string[] {
  const visti: string[] = [];
  for (let i = 0; i < n; i++) {
    step(s, NO_INPUT);
    visti.push(...s.events);
  }
  return visti;
}

/** Guardiano quasi fermo (un sottopixel a tick), che guarda nel verso dato: per provare lo sguardo e i colpi. */
function fermo(g: Guardiano, facing: 1 | -1): void {
  g.vx = facing;
  g.vy = 0;
}

function saetta(s: GameState, x: number, y: number, vx: number, di: 1 | 2 = 1): Saetta {
  const z: Saetta = { id: s.nextId++, x, y, vx, di };
  s.saette.push(z);
  return z;
}

/** Saetta che arriva sul Guardiano da dietro, cioè correndo nel verso in cui guarda. */
function diSpalle(s: GameState): Saetta {
  const g = s.guardiano!;
  return saetta(s, g.facing > 0 ? g.x - ENT : g.x + LATO_GUARDIANO, g.y + ENT / 2, g.facing * SAETTA_V);
}

describe('Il Guardiano del portone (v1.41)', () => {
  it('SSR-GUARDIANO-01: il primo schema del palazzo è il Portone, col Guardiano grande il doppio in alto, a vita piena, due Quadrotti e un pipistrello; finché c\'è lui lo schema non finisce e la tempesta non arriva', () => {
    expect(PARTI_CAMPAGNA[4]!.indici.map((i) => CAMPAGNA[i]!.name)[0]).toBe('Portone');
    const s = guardiano();
    const g = s.guardiano!;
    expect(g).toEqual(nuovoGuardiano());
    expect(LATO_GUARDIANO).toBe(2 * ENT);
    expect(g.vita).toBe(GUARDIANO_VITA);
    expect(GUARDIANO_VITA).toBe(5); // cinque fulmini, deciso dopo averlo giocato (DEC-160)
    expect(g.y).toBeLessThan(4 * TILE);
    expect(s.luci).toEqual([]);
    expect(s.saette).toEqual([]);
    run(s, T.STORM + 60);
    expect(s.mode).toBe('play');
    expect(s.storm).toBeNull();
    expect(s.guardiano).not.toBeNull();
    // negli altri schemi non c'è
    expect(playing(livello('Mais')).guardiano).toBeNull();
    expect(unreachable(parseLevel(CASTELLO[0]!))).toEqual([]);
    // di guardia all'inizio: due Quadrotti, i camminatori del primo schema, e un pipistrello; niente Pelosetti
    expect(parseLevel(CASTELLO[0]!).enemies.map((e) => e.kind).sort()).toEqual(['cubo', 'cubo', 'pipistrello']);
  });

  it('SSR-GUARDIANO-02: fluttua in diagonale per tutto il campo, di GUARDIANO_V a tick per verso, e rimbalza ai bordi: in alto fino a GUARDIANO_Y_MIN, in basso fino a GUARDIANO_Y_MAX, sopra la testa della rana a terra', () => {
    const s = guardiano();
    const g = s.guardiano!;
    const x0 = g.x;
    const y0 = g.y;
    run(s, 1);
    expect(Math.abs(g.x - x0)).toBe(GUARDIANO_V);
    expect(Math.abs(g.y - y0)).toBe(GUARDIANO_V);
    let [xmin, xmax, ymin, ymax] = [Infinity, -Infinity, Infinity, -Infinity];
    for (let i = 0; i < 3000; i++) {
      run(s, 1);
      xmin = Math.min(xmin, g.x);
      xmax = Math.max(xmax, g.x);
      ymin = Math.min(ymin, g.y);
      ymax = Math.max(ymax, g.y);
    }
    expect([xmin, xmax]).toEqual([WALL_L + TILE, WALL_R - ENT - TILE]);
    expect([ymin, ymax]).toEqual([GUARDIANO_Y_MIN, GUARDIANO_Y_MAX]);
    // e continua ad andare su e giù: in alto rimbalza, non resta incollato
    let giri = 0;
    let verso = Math.sign(g.vy);
    for (let i = 0; i < 2000; i++) {
      run(s, 1);
      if (Math.sign(g.vy) !== verso) { giri++; verso = Math.sign(g.vy); }
    }
    expect(giri).toBeGreaterThanOrEqual(4);
    // il fondo del Guardiano più in basso lascia libere le due righe della rana sul pavimento
    expect(GUARDIANO_Y_MAX + LATO_GUARDIANO).toBeLessThanOrEqual((ROWS - 3) * TILE);
  });

  it('SSR-GUARDIANO-03: guarda dove va: gira lo sguardo quando rimbalza di lato, non verso la rana; così gli si arriva alle spalle stando dietro di lui', () => {
    const s = guardiano();
    const g = s.guardiano!;
    g.x = WALL_R - ENT - TILE - 2 * GUARDIANO_V;
    g.vx = GUARDIANO_V;
    s.player.x = WALL_L; // la rana è dietro: non si gira verso di lei
    run(s, 1);
    expect(g.facing).toBe(1);
    run(s, 2); // tocca il muro e torna indietro
    expect(g.vx).toBe(-GUARDIANO_V);
    expect(g.facing).toBe(-1);
    s.player.x = WALL_R;
    run(s, 30);
    expect(g.facing).toBe(-1);
  });

  it('SSR-GUARDIANO-04: le bolle vuote gli arrivano addosso e non gli fanno niente: restano, lui non perde vita e non si ferma', () => {
    const s = guardiano();
    const g = s.guardiano!;
    fermo(g, 1);
    run(s, 1);
    s.bubbles = [];
    const davanti = bubble(s, g.x + LATO_GUARDIANO + ENT / 2, g.y + ENT / 2);
    const addosso = bubble(s, g.x + ENT / 2, g.y + ENT / 2);
    for (const b of [davanti, addosso]) b.phase = 'float';
    // una bolla soffiata che lo attraversa
    const soffiata = bubble(s, g.x - ENT, g.y + ENT / 2);
    soffiata.phase = 'shot';
    soffiata.vx = 64;
    const x = g.x;
    const visti = eventiDi(s, 6);
    for (const b of [davanti, addosso, soffiata]) expect(s.bubbles).toContain(b);
    expect(soffiata.x).toBeGreaterThan(g.x - ENT);
    expect(g.vita).toBe(GUARDIANO_VITA);
    expect(g.imbollato).toBe(0);
    expect(g.x).toBe(x + 6);
    expect(visti).not.toContain('sguardo');
    expect(visti).not.toContain('pop');
  });

  it('SSR-GUARDIANO-05: una saetta lo ferisce solo di spalle: un colpo, 1000 punti e il lampo; di fronte si spegne senza fargli niente', () => {
    const s = guardiano();
    const g = s.guardiano!;
    fermo(g, 1);
    run(s, 1);
    const davanti = saetta(s, g.x + LATO_GUARDIANO + ENT, g.y + ENT / 2, -SAETTA_V);
    const visti = eventiDi(s, 5);
    expect(s.saette).not.toContain(davanti);
    expect(g.vita).toBe(GUARDIANO_VITA);
    expect(visti).toContain('sguardo');
    const punti = s.score;
    const z = diSpalle(s);
    const colpi = eventiDi(s, 5);
    expect(s.saette).not.toContain(z);
    expect(g.vita).toBe(GUARDIANO_VITA - 1);
    expect(g.colpito).toBeGreaterThan(0);
    expect(colpi).toContain('colpo');
    expect(s.score - punti).toBe(1000);
  });

  it('SSR-GUARDIANO-06: al dodicesimo colpo resta imbollato e fermo; la rana che lo tocca lo scoppia: premio grande, i mostri volano via, e lo schema finisce', () => {
    const s = guardiano();
    const g = s.guardiano!;
    fermo(g, 1);
    run(s, 1);
    const visti: string[] = [];
    for (let k = 0; k < GUARDIANO_VITA; k++) {
      expect(g.imbollato).toBe(0);
      diSpalle(s);
      visti.push(...eventiDi(s, 5));
    }
    expect(g.vita).toBe(0);
    expect(g.imbollato).toBeGreaterThan(0);
    expect(visti.filter((e) => e === 'colpo')).toHaveLength(GUARDIANO_VITA);
    expect(visti).toContain('trap');
    // imbollato non uccide e non si muove di lato
    s.dev.godMode = false;
    s.player.invuln = 0;
    const x = g.x;
    run(s, 10);
    expect(g.x).toBe(x);
    expect(s.player.dead).toBe(0);
    s.enemies = [nemico(s, 'cubo', 6 * TILE, 23 * TILE)];
    const punti = s.score;
    s.player.x = g.x;
    s.player.y = g.y;
    run(s, 1);
    expect(s.guardiano).toBeNull();
    expect(s.score - punti).toBeGreaterThanOrEqual(GUARDIANO_PREMIO);
    expect(s.enemies).toEqual([]);
    expect(s.items.some((it) => it.spirito === 'cubo')).toBe(true);
    expect(s.luci).toEqual([]);
    run(s, 300);
    expect(s.mode).not.toBe('play');
  });

  it('SSR-GUARDIANO-07: se nessuno lo scoppia, dopo GUARDIANO_FUGA tick esce dalla bolla con un terzo della vita', () => {
    const s = guardiano();
    const g = s.guardiano!;
    g.vita = 0;
    g.imbollato = 1;
    g.vx = 0;
    g.vy = -GUARDIANO_V;
    g.facing = -1;
    s.player.x = WALL_L;
    s.player.y = 23 * TILE;
    run(s, GUARDIANO_FUGA - 2);
    expect(g.imbollato).toBeGreaterThan(0);
    const visti = eventiDi(s, 1);
    expect(g.imbollato).toBe(0);
    expect(g.vita).toBe(Math.ceil(GUARDIANO_VITA / 3));
    // riparte nel verso in cui guardava, scendendo: nella bolla era salito
    expect(g.vx).toBe(-GUARDIANO_V);
    expect(g.vy).toBe(GUARDIANO_V);
    expect(visti).toContain('escape');
  });

  it('SSR-GUARDIANO-08: spara una palla di luce verso la rana ogni GUARDIANO_SPARO tick, al più LUCI_MAX; una bolla la spegne e chi l\'ha soffiata fa 100 punti; se tocca la rana la uccide', () => {
    const s = guardiano();
    const g = s.guardiano!;
    g.vx = 0;
    run(s, GUARDIANO_SPARO - 1);
    expect(s.luci).toEqual([]);
    expect(eventiDi(s, 1)).toContain('luce');
    expect(s.luci).toHaveLength(1);
    const l = s.luci[0]!;
    expect(Math.hypot(l.vx, l.vy)).toBeGreaterThan(LUCE_V - 2);
    expect(Math.hypot(l.vx, l.vy)).toBeLessThan(LUCE_V + 2);
    expect(l.vy).toBeGreaterThan(0); // la rana è in basso
    // luci ferme a mezz'aria: si accumulano fino a LUCI_MAX, non oltre
    for (let i = 0; i < GUARDIANO_SPARO * (LUCI_MAX + 2); i++) {
      run(s, 1);
      for (const q of s.luci) { q.vx = 0; q.vy = 0; q.age = 0; }
    }
    expect(s.luci).toHaveLength(LUCI_MAX);
    // una bolla del secondo giocatore la spegne
    const c = coop(livello('Portone'));
    c.enemies = [];
    c.dev.godMode = true;
    const luce = { id: c.nextId++, x: 14 * TILE, y: 12 * TILE, vx: 0, vy: 0, age: 0 };
    c.luci = [luce];
    const b = bubble(c, luce.x, luce.y);
    b.di = 2;
    const p2 = c.score2;
    const p1 = c.score;
    run(c, 1);
    expect(c.luci).not.toContain(luce);
    expect(c.bubbles).not.toContain(b);
    expect(c.score2 - p2).toBe(100);
    expect(c.score).toBe(p1);
    // sulla rana: la uccide
    const m = guardiano();
    m.dev.godMode = false;
    m.player.invuln = 0;
    m.luci = [{ id: m.nextId++, x: m.player.x, y: m.player.y, vx: 0, vy: 0, age: 0 }];
    run(m, 1);
    expect(m.player.dead).toBeGreaterThan(0);
  });

  it('SSR-GUARDIANO-09: fa nascere Quadrotti e a volte pipistrelli ogni GUARDIANO_NASCITA tick, ma mai oltre GUARDIANO_MOSTRI_MAX in campo', () => {
    const s = guardiano();
    const visti = new Set<EnemyKind>();
    let max = 0;
    for (let i = 0; i < GUARDIANO_NASCITA * 40; i++) {
      run(s, 1);
      for (const e of s.enemies) visti.add(e.kind);
      max = Math.max(max, s.enemies.length);
    }
    expect(GUARDIANO_MOSTRI_MAX).toBe(5);
    expect(max).toBe(GUARDIANO_MOSTRI_MAX);
    expect([...visti].sort()).toEqual(['cubo', 'pipistrello']);
    // cadenza: il primo nasce dopo GUARDIANO_NASCITA tick
    const t = guardiano();
    run(t, GUARDIANO_NASCITA - 1);
    expect(t.enemies).toHaveLength(0);
    expect(eventiDi(t, 1)).toContain('spit');
    expect(t.enemies).toHaveLength(1);
  });

  it('SSR-GUARDIANO-10: dal fondo salgono bolle fulmine, ogni FULMINE_OGNI tick, al più FULMINI_MAX; scoppiata, una manda una saetta dove guarda chi la scoppia, e la saetta sconfigge i mostri', () => {
    const s = guardiano();
    s.player.x = WALL_L; // lontano dal centro, dove salgono
    let piu = 0;
    for (let i = 0; i < FULMINE_OGNI * (FULMINI_MAX + 6); i++) {
      run(s, 1);
      s.player.y = TOP_Y; // in alto a sinistra: non le scoppia
      const n = s.bubbles.filter((b) => b.fulmine).length;
      expect(n).toBeLessThanOrEqual(FULMINI_MAX);
      piu = Math.max(piu, n);
    }
    expect(piu).toBe(FULMINI_MAX);
    // non scadono come le altre bolle: restano finché qualcuno non le scoppia
    expect(s.bubbles.filter((b) => b.fulmine && b.age > T.BUBBLE_LIFE)).not.toHaveLength(0);
    expect(s.bubbles.filter((b) => b.fulmine)).toHaveLength(FULMINI_MAX);
    // arrivate alla quota vagano: di lato di FULMINE_VAGA a tick, sempre fra le righe delle quote, e
    // girano tutto il campo, non restano al centro
    const vaganti = s.bubbles.filter((q) => q.fulmine && q.vaga !== undefined);
    expect(vaganti.length).toBeGreaterThan(0);
    const b0 = vaganti[0]!;
    let [xmin, xmax] = [Infinity, -Infinity];
    let passi = 0;
    const sueQuote = new Set<number>();
    for (let i = 0; i < 3000; i++) {
      const x = b0.x;
      run(s, 1);
      s.player.y = TOP_Y;
      // sempre il suo passo (o fermo al rimbalzo), mai dentro un ripiano; a ogni rimbalzo un'altra quota
      expect([0, FULMINE_VAGA]).toContain(Math.abs(b0.x - x));
      expect(muroPerBolla(s, b0.x, b0.y)).toBe(false);
      sueQuote.add(b0.quota!);
      if (Math.abs(b0.x - x) === FULMINE_VAGA) passi++;
      xmin = Math.min(xmin, b0.x);
      xmax = Math.max(xmax, b0.x);
      expect(b0.y).toBeGreaterThanOrEqual(FULMINE_QUOTA_MIN * TILE - FULMINE_VAGA);
      expect(b0.y).toBeLessThanOrEqual((FULMINE_QUOTA_MIN + FULMINE_QUOTA_RIGHE) * TILE);
      expect(b0.quota).toBeGreaterThanOrEqual(FULMINE_QUOTA_MIN * TILE);
      expect(b0.quota).toBeLessThan((FULMINE_QUOTA_MIN + FULMINE_QUOTA_RIGHE) * TILE);
    }
    expect(passi).toBeGreaterThan(2400); // fermi solo ai rimbalzi
    expect(sueQuote.size).toBeGreaterThanOrEqual(3);
    expect(xmin).toBeLessThan(WALL_L + 4 * TILE);
    expect(xmax).toBeGreaterThan(WALL_R - 4 * TILE);
    const quote = new Set<number>();
    for (let i = 0; i < 4000; i++) {
      run(s, 1);
      s.player.y = TOP_Y;
      for (const b of s.bubbles) if (b.quota !== undefined) quote.add(b.quota);
      s.bubbles = s.bubbles.filter((b) => !b.fulmine); // come se le scoppiasse: ne entrano altre, ognuna con la sua quota
    }
    expect(quote.size).toBeGreaterThan(4);
    const t = guardiano();
    const comparse: number[] = [];
    let nuova: { y: number } | undefined;
    for (let i = 1; i <= 2 * FULMINE_OGNI + 1; i++) {
      const prima = new Set(t.bubbles.map((b) => b.id));
      run(t, 1);
      const qui = t.bubbles.find((b) => b.fulmine && !prima.has(b.id));
      if (qui) { comparse.push(t.levelTick); nuova ??= { y: qui.y }; }
    }
    // la prima subito, poi una ogni FULMINE_OGNI tick
    expect(comparse).toEqual([1, 1 + FULMINE_OGNI, 1 + 2 * FULMINE_OGNI]);
    expect(nuova).toBeDefined();
    if (!nuova) return;
    expect(nuova.y).toBeGreaterThan((ROWS - 4) * TILE);
    expect(nuova.y).toBeLessThanOrEqual((ROWS - 3) * TILE);
    // scoppio con la rana girata a sinistra
    const c = coop(livello('Portone'));
    c.enemies = [];
    c.bubbles = [];
    c.dev.godMode = true;
    const p2 = c.player2!;
    p2.facing = -1;
    p2.x = 16 * TILE;
    p2.y = 18 * TILE;
    const b = bubble(c, p2.x, p2.y);
    b.fulmine = true;
    const visti = eventiDi(c, 1);
    expect(c.bubbles).not.toContain(b);
    expect(c.saette).toHaveLength(1);
    expect(c.saette[0]!.vx).toBe(-SAETTA_V);
    expect(c.saette[0]!.di).toBe(2);
    expect(visti).toContain('saetta');
    const e = nemico(c, 'pelosetto', c.saette[0]!.x - 2 * SAETTA_V, c.saette[0]!.y);
    e.asleep = 0;
    c.enemies = [e];
    const punti = c.score2;
    run(c, 4);
    expect(c.enemies).not.toContain(e);
    expect(c.score2 - punti).toBeGreaterThanOrEqual(1000);
    expect(c.items.some((it) => it.spirito === 'pelosetto')).toBe(true);
  });

  it('SSR-GUARDIANO-11: toccarlo libero uccide la rana', () => {
    const s = guardiano();
    s.dev.godMode = false;
    s.player.invuln = 0;
    const g = s.guardiano!;
    g.vx = 0;
    s.player.x = g.x + ENT / 2;
    s.player.y = g.y + ENT / 2;
    run(s, 1);
    expect(s.player.dead).toBeGreaterThan(0);
  });

  it('SSR-GUARDIANO-12: in due giocatori la saetta del secondo dà i punti al secondo', () => {
    const c = coop(livello('Portone'));
    c.enemies = [];
    c.dev.godMode = true;
    const g = c.guardiano!;
    fermo(g, 1);
    c.player.x = WALL_L;
    c.player.y = 23 * TILE;
    run(c, 1);
    expect(g.facing).toBe(1);
    const p1 = c.score;
    const p2 = c.score2;
    const z = diSpalle(c);
    z.di = 2;
    run(c, 2);
    expect(g.vita).toBe(GUARDIANO_VITA - 1);
    expect(c.score2 - p2).toBe(1000);
    expect(c.score).toBe(p1);
  });

  it('SSR-GUARDIANO-13: il disegno: arrossisce coi colpi, la cresta sta sul dorso, la barra della vita ha un segmento acceso per colpo che manca', () => {
    const rossoMedio = (px: string[][]): number => {
      let r = 0;
      let n = 0;
      for (const riga of px) for (const c of riga) if (c && c !== '#ffffff') { r += parseInt(c.slice(1, 3), 16) - parseInt(c.slice(5, 7), 16); n++; }
      return r / n;
    };
    expect(pixelGuardiano(1, 1).length).toBe(G_LATO);
    expect(rossoMedio(pixelGuardiano(1, 1))).toBeGreaterThan(rossoMedio(pixelGuardiano(1, 0)) + 20);
    // la cresta sta nella metà bassa; la palpebra, anch'essa di bronzo, in alto
    const bronzo = (px: string[][], sinistra: boolean): number =>
      px.slice(17).flatMap((riga) => riga.filter((c, x) => c === '#c8a860' && (x < 16) === sinistra)).length;
    // guarda a destra: la cresta è a sinistra, e viceversa
    expect(bronzo(pixelGuardiano(1, 0), true)).toBeGreaterThan(4);
    expect(bronzo(pixelGuardiano(1, 0), false)).toBe(0);
    expect(bronzo(pixelGuardiano(-1, 0), true)).toBe(0);
    expect(pixelGuardiano(1, 0, true).flat().filter((c) => c === '#ffffff').length).toBeGreaterThan(200);
    const s = guardiano();
    s.guardiano!.vita = 3;
    const reg = registratore();
    new Renderer(reg.ctx, telaFinta()).draw(s, false);
    expect(reg.log.filter((l) => l === 'fillStyle=#e63042')).toHaveLength(3);
    expect(reg.log.filter((l) => l === 'fillStyle=#502e46')).toHaveLength(GUARDIANO_VITA - 3);
    const m = registratore();
    new MatrixRenderer(m.ctx, telaFinta()).draw(s, false);
    expect(m.testi).toContain('▮▮▮▯▯');
    // trema solo negli ultimi GUARDIANO_TREMA colpi: fra due tick vicini cambia la posizione del disegno
    const differenze = (vita: number): number => {
      const q = guardiano();
      q.guardiano!.vita = vita;
      const disegni = [0, 2].map((t) => {
        q.tick = t;
        const r = registratore();
        new Renderer(r.ctx, telaFinta()).draw(q, false);
        return r.log.filter((l) => l.startsWith('drawImage('));
      });
      return disegni[0]!.filter((l) => !disegni[1]!.includes(l)).length;
    };
    expect(differenze(GUARDIANO_TREMA)).toBeGreaterThan(differenze(GUARDIANO_TREMA + 1));
    // la barra resta lunga circa 70 pixel: segmenti larghi quando i colpi sono pochi
    const seg = Math.floor(72 / GUARDIANO_VITA) - 1;
    const segmenti = reg.log.filter((l) => /^fillRect\([^,]+,[^,]+,([^,]+),4\.00\)$/.test(l)).map((l) => Number(l.split(',')[2]));
    expect(segmenti).toHaveLength(GUARDIANO_VITA);
    for (const w of segmenti) expect(w).toBe(seg);
    // a caratteri, l'occhio diventa rosso negli ultimi colpi
    const occhio = (vita: number): string => {
      const q = guardiano();
      q.guardiano!.vita = vita;
      const r = registratore();
      new MatrixRenderer(r.ctx, telaFinta()).draw(q, false);
      const i = r.log.findIndex((l) => l.startsWith('fillText(◉'));
      return r.log.slice(0, i).reverse().find((l) => l.startsWith('fillStyle='))!;
    };
    expect(occhio(GUARDIANO_TREMA)).toBe('fillStyle=#ff4d5e');
    expect(occhio(GUARDIANO_TREMA + 1)).not.toBe('fillStyle=#ff4d5e');
    expect(m.testi).toContain('◉');
    // la bolla fulmine vecchia non lampeggia come quelle che stanno per sparire (non scade)
    const archi = (eta: number, fulmine: boolean): number => {
      const q = guardiano();
      q.tick = 4; // fase in cui le bolle in scadenza non si disegnano
      const b = bubble(q, 14 * TILE, 12 * TILE);
      b.age = eta;
      if (fulmine) b.fulmine = true;
      const r = registratore();
      new Renderer(r.ctx, telaFinta()).draw(q, false);
      return r.log.filter((l) => l.startsWith('arc(')).length;
    };
    expect(archi(T.BUBBLE_LIFE - 10, true)).toBe(archi(0, true));
    expect(archi(T.BUBBLE_LIFE - 10, false)).toBeLessThan(archi(0, false));
  });

  it('SSR-GUARDIANO-14: il portone sta sullo sfondo dello schema del Guardiano e solo lì; ha la forma di un arco', () => {
    const strati = (s: GameState): string[] => {
      const log: string[] = [];
      const tela = (): HTMLCanvasElement => {
        const r = registratore();
        return { width: 0, height: 0, getContext: () => { const c = r.ctx; queueMicrotask(() => undefined); return new Proxy(c as object, { get: (t, k) => { const v = (t as Record<string | symbol, unknown>)[k]; return v; } }) as CanvasRenderingContext2D; }, get log() { return r.log; } } as unknown as HTMLCanvasElement;
      };
      const tele: { log: string[] }[] = [];
      new Renderer(registratore().ctx, () => { const t = tela(); tele.push(t as unknown as { log: string[] }); return t; }).draw(s, false);
      for (const t of tele) log.push(...t.log);
      return log;
    };
    const legno = (s: GameState): number => strati(s).filter((l) => l === 'fillStyle=#6e3e1e').length;
    expect(legno(guardiano())).toBeGreaterThan(50);
    expect(legno(playing(livello('Mais')))).toBe(0);
    const p = portone(0, 0, 96, 128);
    const larghezza = (y: number): number => Math.max(0, ...p.filter((q) => q[1] === y && q[4] === '#767096').map((q) => q[2]));
    expect(larghezza(2)).toBeLessThan(larghezza(40));
    expect(larghezza(100)).toBe(96);
  });
});
