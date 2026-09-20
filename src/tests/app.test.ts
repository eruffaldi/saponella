/**
 * Suite unitaria con tracciabilità verso SPEC.md: ogni titolo inizia con l'ID del requisito.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { LEVELS, LevelError, blockAt, parseLevel, solidAt, type LevelDef } from '../game/levels';
import { SCHEMI } from '../game/schemi';
import type { ParsedLevel } from '../game/types';
import { CAMPAGNA, CAMPAGNA_ENTRIES, difficulty } from '../game/campaign';
import { pockets } from '../game/reach';
import { JUMP_ROWS, jumpReach, unreachable } from '../game/reach';
import { ALPHABET, FAMILIES, LETTERS, UNLOCK, enemyCount, generate } from '../game/generator';
import {
  devAddLife, devClearEnemies, devCycleFamily, devCycleLetter, devEnable, devForce, devGivePower,
  devGoToLevel, devRestart, devSetVariant, devStepLevel, devToggleGod, devTogglePanel,
  devToggleSelect, selectCount, selectLabel,
  NO_INPUT, POWER_SPEC, breakWater, rampStep, chainValue, createGame, loadLevel, spawnPowerUp, standableSpots, startGame, step,
} from '../game/sim';
import {
  COLS, ENT, ENEMY_KINDS, JUMP_V, KNOCK_TICKS, RAMP_MAX, RAMP_STEP, WATER_DROPS, WATER_EVERY, SEED_V, SHIELD_MAX, SHIELD_START, SHIELD_TICKS, STUN_TICKS,
  TICKS_PER_SEC, MAX_LIVES, MAX_POWERUPS, POWER_KINDS, ROWS, SFX_NAMES, SUB, T, TILE, WALL_L, WALL_R,
  type Bubble, type Enemy, type EnemyKind, type GameState, type Input, type PowerKind,
} from '../game/types';
import { POWER_LOOK, SPRITES, SPRITE_NAMES, PALETTE, expand } from '../render/sprites';
import { SFX } from '../audio/sfx';
import { ENEMY_SPEC } from '../game/sim';
import { assembleHtml, buildHtml, decodeBase64, encodeBase64 } from '../../scripts/bundle';

// ------------------------------------------------------------ helper



const inp = (p: Partial<Input> = {}): Input => ({ ...NO_INPUT, ...p });

function run(s: GameState, n: number, input: Input = NO_INPUT): void {
  for (let i = 0; i < n; i++) step(s, input);
}

/** Salta la fase d'ingresso: i nemici sono subito operativi. */
function sveglia(s: GameState): GameState {
  for (const e of s.enemies) e.asleep = 0;
  return s;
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

/** Stanza vuota: niente nemici, fisica attiva, nessun cambio livello. */
function sandbox(idx = livello('Primo tuffo')): GameState {
  const s = playing(idx);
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
        expect(row).toMatch(/^[#.:B]+$/);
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
      expect(lv.grid[0]).toContain('....');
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
    expect(s.score).toBe(chainValue(1));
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
    expect(s.score).toBe(chainValue(1) + ENEMY_SPEC.hopper.value);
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
    expect(s.score).toBe(3 * chainValue(3) + 10);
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
    run(s, T.INTRO);
    expect(s.mode).toBe('play');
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

  it('SSR-GAME-05: dal titolo, BOLLA o SALTO avviano la partita', () => {
    const s = createGame(3);
    step(s, inp({ jump: true }));
    expect(s.mode).toBe('intro');
    expect(s.player.lives).toBe(3);
    expect(s.events).toContain('start');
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

  it('SSR-PWR-02: dopo 10 s di livello compare un power-up su un punto libero e appoggiato', () => {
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
    run(s, T.CLEAR + T.INTRO);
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

  it('SSR-PWR-09: una catena di ≥2 nemici fa cadere un power-up, un nemico solo no', () => {
    const one = sandbox();
    run(one, 2);
    bubble(one, one.player.x, one.player.y, { kind: 'walker', angry: false });
    step(one, NO_INPUT);
    expect(one.powerups).toHaveLength(0);
    const two = sandbox();
    run(two, 2);
    bubble(two, two.player.x, two.player.y, { kind: 'walker', angry: false });
    bubble(two, two.player.x + 16 * SUB, two.player.y, { kind: 'hopper', angry: false });
    step(two, NO_INPUT);
    expect(two.powerups).toHaveLength(1);
    expect(two.powerups[0]!.age).toBeLessThan(T.ITEM_GRACE); // non raccolto all'istante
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
      unreachable({ name: 't', theme: 0, grid, player: { col: 2, row: 23 }, enemies: [], waterFrom: 'sotto', waterAfter: 0 })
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

  it('SSR-GAME-06: nel titolo < > cambia modalità; CASUALE genera schemi senza fine', () => {
    const s = createGame(11);
    // il menu scorre le due modalità in tondo, nei due sensi
    step(s, inp({ right: true }));
    expect(s.menu).toBe('random');
    step(s, NO_INPUT);
    step(s, inp({ left: true }));
    expect(s.menu).toBe('classic');
    step(s, NO_INPUT);
    step(s, inp({ left: true }));
    expect(s.menu).toBe('random');
    step(s, NO_INPUT);
    step(s, inp({ fire: true }));
    expect(s.variant).toBe('random');
    expect(s.mode).toBe('intro');
    const first = s.level.grid.join('');
    s.mode = 'play';
    for (let k = 1; k <= LEVELS.length + 2; k++) {
      s.enemies = [];
      s.bubbles = [];
      s.mode = 'play';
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
  it('SSR-SCH-01: diciassette schemi con nomi distinti e struttura valida', () => {
    expect(SCHEMI).toHaveLength(17);
    expect(new Set(SCHEMI.map((d) => d.name)).size).toBe(17);
    for (const def of SCHEMI) {
      const lv = parseLevel(def);
      expect(lv.grid).toHaveLength(ROWS);
      for (const row of lv.grid) {
        expect(row).toHaveLength(COLS);
        expect(row).toMatch(/^[#.:B]+$/);
      }
      for (let c = 0; c < COLS; c++) {
        if (lv.grid[ROWS - 1]!.charAt(c) === '.') expect(lv.grid[0]!.charAt(c), `${def.name} colonna ${c}`).toBe('.');
      }
      expect(lv.enemies.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('SSR-SCH-02: spawn su celle libere e appoggiate, nemici distanziati dal giocatore', () => {
    for (const def of SCHEMI) {
      const lv = parseLevel(def);
      for (const sp of [lv.player, ...lv.enemies]) {
        for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
          expect(solidAt(lv.grid, sp.col + dc, sp.row + dr), `${def.name} @${sp.col},${sp.row}`).toBe(false);
        }
        expect(solidAt(lv.grid, sp.col, sp.row + 2) || solidAt(lv.grid, sp.col + 1, sp.row + 2)).toBe(true);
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
      s.enemies = [];
      s.bubbles = [];
      step(s, NO_INPUT);
      run(s, T.CLEAR);
      expect(s.levelIndex).toBe(k);
      expect(s.level.name).toBe(CAMPAGNA[k]!.name);
    }
    s.mode = 'play';
    s.enemies = [];
    step(s, NO_INPUT);
    run(s, T.CLEAR);
    expect(s.mode).toBe('victory');
  });

  it('SSR-SCH-05: i nemici si muovono e restano nel campo in ogni schema', () => {
    for (let i = 0; i < SCHEMI.length; i++) {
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
          expect(e.x, SCHEMI[i]!.name).toBeGreaterThanOrEqual(WALL_L);
          expect(e.x, SCHEMI[i]!.name).toBeLessThanOrEqual(WALL_R);
          expect(e.y, SCHEMI[i]!.name).toBeLessThan(ROWS * TILE);
        }
      }
      mosso.forEach((m, j) => expect(m, `${SCHEMI[i]!.name} nemico ${j} non si è mai mosso`).toBe(true));
    }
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

  it('SSR-BLK-02: un camminatore rimbalza fra i blocchi e non cade mai dal ripiano', () => {
    const s = playing(livello('Scaffali'));
    sveglia(s);
    s.player.invuln = 1e9;
    const e = s.enemies.find((x) => x.kind === 'walker')!;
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

  it('SSR-BLK-04: da sotto non si attraversa (a differenza dei ripiani)', () => {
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
    // la testa si ferma sotto il blocco: non lo attraversa
    expect(minimo).toBeGreaterThanOrEqual((riga + 1) * TILE);
  });
});

// ------------------------------------------------------------ acqua

describe('Acqua', () => {
  it("SSR-WAT-01: ogni tanto una bolla d'acqua entra da un varco del pavimento e sale", () => {
    const s = playing(livello('Scaffali'));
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
    expect(CAMPAGNA).toHaveLength(LEVELS.length + SCHEMI.length);
    const nomi = CAMPAGNA.map((d) => d.name);
    expect(new Set(nomi).size).toBe(nomi.length);
    for (const d of [...LEVELS, ...SCHEMI]) expect(nomi).toContain(d.name);
  });

  it('SSR-CAMP-02: è ordinata per difficoltà crescente', () => {
    const punteggi = CAMPAGNA_ENTRIES.map((e) => e.score);
    for (let i = 1; i < punteggi.length; i++) {
      expect(punteggi[i]!, `${CAMPAGNA[i]!.name} dopo ${CAMPAGNA[i - 1]!.name}`).toBeGreaterThanOrEqual(punteggi[i - 1]!);
    }
    // e la difficoltà misura davvero qualcosa: l'ultimo è ben più duro del primo
    expect(punteggi[punteggi.length - 1]!).toBeGreaterThan(punteggi[0]! * 2);
  });

  it('SSR-CAMP-03: la metrica cresce con nemici più pericolosi e spazio minore', () => {
    const base = parseLevel(CAMPAGNA[0]!);
    const piuNemici: ParsedLevel = { ...base, enemies: [...base.enemies, { kind: 'ghost', col: 4, row: 4 }] };
    expect(difficulty(piuNemici)).toBeGreaterThan(difficulty(base));
    const soloCamminatori: ParsedLevel = { ...base, enemies: base.enemies.map((e) => ({ ...e, kind: 'walker' as const })) };
    expect(difficulty(soloCamminatori)).toBeLessThanOrEqual(difficulty(base));
    // a parità di nemici, togliendo piattaforme restano meno posti dove stare: schema più duro
    const menoAppigli: ParsedLevel = {
      ...base,
      grid: base.grid.map((r, i) => (i > 1 && i < ROWS - 2 ? `##${'.'.repeat(COLS - 4)}##` : r)),
    };
    expect(standableSpots(menoAppigli.grid).length).toBeLessThan(standableSpots(base.grid).length);
    expect(difficulty(menoAppigli)).toBeGreaterThan(difficulty(base));
  });

  it("SSR-SETTLE-01: a inizio livello i nemici scendono in posizione e restano inerti", () => {
    const s = playing(3);
    const e = s.enemies[0]!;
    expect(e.asleep).toBeGreaterThan(0);
    // entrano dall'alto rispetto al punto in cui si fermeranno
    const spawn = s.level.enemies[0]!;
    expect(e.y).toBeLessThan(spawn.row * TILE);
    // durante la fase non inseguono: niente moto orizzontale
    const x0 = e.x;
    run(s, T.SETTLE - 10);
    expect(e.x).toBe(x0);
    expect(e.grounded || e.kind === 'flier' || e.kind === 'ghost').toBe(true);
    run(s, 20);
    expect(s.enemies[0]!.asleep).toBe(0);
    run(s, 60);
    expect(s.enemies[0]!.x !== x0 || s.enemies[0]!.vy !== 0).toBe(true);
  });

  it('SSR-SETTLE-02: durante la fase non feriscono, ma si possono già imbottigliare', () => {
    const s = playing(3);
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
  it('SSR-SEL-01: si apre solo con i comandi attivi e parte dal livello in corso', () => {
    const s = playing();
    devToggleSelect(s);
    expect(s.dev.select).toBe(false);
    devEnable(s, true);
    devGoToLevel(s, 3);
    devToggleSelect(s);
    expect(s.dev.select).toBe(true);
    expect(s.dev.cursor).toBe(3);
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

  it('SSR-SEL-03: < > scorrono in tondo e BOLLA carica lo schema scelto', () => {
    const s = createGame(9);
    startGame(s, 'classic');
    devEnable(s, true);
    devToggleSelect(s);
    expect(selectCount(s)).toBe(CAMPAGNA.length);
    const tap = (i: Input): void => {
      step(s, i);
      step(s, NO_INPUT); // rilascio: serve un nuovo fronte di pressione
    };
    tap(inp({ right: true }));
    tap(inp({ left: true }));
    tap(inp({ left: true }));
    expect(s.dev.cursor).toBe(CAMPAGNA.length - 1); // scorre in tondo
    step(s, inp({ fire: true }));
    expect(s.dev.select).toBe(false);
    expect(s.levelIndex).toBe(CAMPAGNA.length - 1);
    expect(s.level.name).toBe(CAMPAGNA[CAMPAGNA.length - 1]!.name);
    expect(s.dev.used).toBe(true);
  });

  it('SSR-SEL-04: SALTO e SCUDO saltano di quattro voci', () => {
    const s = createGame(9);
    startGame(s, 'classic');
    devEnable(s, true);
    devToggleSelect(s);
    step(s, inp({ shield: true }));
    expect(s.dev.cursor).toBe(4);
    step(s, inp({ jump: true }));
    expect(s.dev.cursor).toBe(0);
  });

  it('SSR-SEL-05: le etichette descrivono le voci di ogni variante', () => {
    const s = createGame(9);
    startGame(s, 'classic');
    expect(selectLabel(s, 0)).toBe(CAMPAGNA[0]!.name);
    startGame(s, 'classic');
    expect(selectCount(s)).toBe(CAMPAGNA.length);
    expect(selectLabel(s, 1)).toBe(CAMPAGNA[1]!.name);
    startGame(s, 'random');
    expect(selectCount(s)).toBe(24);
    expect(selectLabel(s, 5)).toBe('SCHEMA 6');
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

describe('Grafica e audio', () => {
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
    const azioni = regola('.actions button');
    expect(azioni).toContain('flex:1 1 0');
    expect(azioni).toContain('min-width:0');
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
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyX', bubbles: true }));
    w.dispatchEvent(new w.KeyboardEvent('keydown', { code: 'KeyX' }));
    await new Promise((r) => setTimeout(r, 200));
    expect(game!.state.mode).not.toBe('title');
    // la modalità sviluppatore non si accende da sola né con i tasti di gioco
    expect(game!.state.dev.enabled).toBe(false);
    expect(w.document.body.classList.contains('dev')).toBe(false);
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
    // il pulsante "LIV ▶" carica davvero il livello successivo
    const before = game!.state.levelIndex;
    w.document.getElementById('dev-next')!.dispatchEvent(new w.Event('pointerdown', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    expect(game!.state.levelIndex).toBe(before + 1);
    expect(game!.state.dev.used).toBe(true);
    dom.window.close();
  });
});

