/**
 * Generatore di schemi casuali (modalità CASUALE). Deterministico dato (seed, n).
 * Quattro famiglie: lettera dell'alfabeto, specchio, gradinata, arcipelago.
 * Ogni schema è validato dal parser e dal modello di raggiungibilità; se fallisce si riprova.
 */
import { COLS, ENEMY_KINDS, ROWS, type EnemyKind, type ParsedLevel } from './types';
import { KIND_MARK, parseLevel, type LevelDef } from './levels';
import { reachability, unreachable } from './reach';
import { randInt } from './rng';

/** Font 5x7 per le lettere A–Z (disegnato per questo progetto). */
export const LETTERS: Readonly<Record<string, readonly string[]>> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
};
export const ALPHABET = Object.keys(LETTERS);

export const FAMILIES = ['lettera', 'specchio', 'gradinata', 'arcipelago'] as const;
export type Family = (typeof FAMILIES)[number];
const FAMILY_WEIGHT: Readonly<Record<Family, number>> = { lettera: 4, specchio: 2, gradinata: 2, arcipelago: 2 };

/** Livello (0-based) dal quale ogni tipo di nemico può comparire. */
export const UNLOCK: Readonly<Record<EnemyKind, number>> = {
  walker: 0, flier: 0, hopper: 1, spitter: 2, bouncer: 3, ghost: 4, popper: 5,
  // il Quadrotto è dell'omaggio d'apertura della campagna: nella casuale non compare
  cubo: 99,
  // il Guizzo vive nell'acqua vera, che gli schemi casuali non hanno
  guizzo: 99,
  pipistrello: 6,
  pelosetto: 99,
};

export function enemyCount(n: number): number {
  return Math.min(3 + Math.floor(n * 0.7), 9);
}

const W = 28;
const CEIL = '############....############';
type Rng = { rng: number };
type Grid = string[][];

function blank(): Grid {
  const g: Grid = [];
  for (let r = 0; r < ROWS; r++) g.push((r === 0 || r === ROWS - 1 ? CEIL : '.'.repeat(W)).split(''));
  return g;
}

function fill(g: Grid, row: number, from: number, to: number, ch = '#'): void {
  const line = g[row];
  if (!line) return;
  for (let c = Math.max(0, from); c <= Math.min(W - 1, to); c++) line[c] = ch;
}

/** Lettera: ogni pixel del font è un listello di 4 colonne; righe del font ogni 3 righe di livello. */
export function letterLayout(letter: string): Grid {
  const g = blank();
  const glyph = LETTERS[letter];
  if (!glyph) throw new RangeError(`lettera ${letter} non disponibile`);
  glyph.forEach((line, fr) => {
    const row = 4 + fr * 3;
    for (let fc = 0; fc < 5; fc++) {
      if (line.charAt(fc) !== '#') continue;
      const c0 = 4 + fc * 4;
      fill(g, row, c0, c0 + 3);
      // il decoro riempie sempre la cella (4x3): così il glifo si legge come forma piena,
      // non come listelli sparsi. Non è solido, quindi non cambia il gioco (DEC-15).
      fill(g, row + 1, c0, c0 + 3, ':');
      fill(g, row + 2, c0, c0 + 3, ':');
    }
  });
  return g;
}

function rowsFrom(r: Rng, bottom: number): number[] {
  const out: number[] = [];
  for (let row = bottom; row >= 4; row -= 3 + randInt(r, 2)) out.push(row);
  return out;
}

/** Specchio: segmenti casuali sulla metà sinistra, riflessi a destra. */
function mirrorLayout(r: Rng): Grid {
  const g = blank();
  for (const row of rowsFrom(r, 21)) {
    const segs = 1 + randInt(r, 2);
    for (let i = 0; i < segs; i++) {
      const start = randInt(r, 11);
      const end = Math.min(13, start + 2 + randInt(r, 5));
      fill(g, row, start, end);
      fill(g, row, W - 1 - end, W - 1 - start);
    }
  }
  return g;
}

/** Gradinata: due scalinate simmetriche che salgono a zig-zag. */
function stairsLayout(r: Rng): Grid {
  const g = blank();
  let x = randInt(r, 3);
  let dir = 1;
  for (let row = 21; row >= 4; row -= 3) {
    const len = 4 + randInt(r, 2);
    fill(g, row, x, x + len - 1);
    fill(g, row, W - x - len, W - 1 - x);
    x += dir * (2 + randInt(r, 2));
    if (x + len > 13 || x < 0) {
      dir = dir === 1 ? -1 : 1;
      x = Math.max(0, Math.min(13 - len, x + dir * 4));
    }
  }
  return g;
}

/** Arcipelago: isolotti sparsi, righe ogni 3. */
function islandsLayout(r: Rng): Grid {
  const g = blank();
  for (let row = 21; row >= 4; row -= 3) {
    const k = 2 + randInt(r, 3);
    for (let i = 0; i < k * 3 && k > 0; i++) {
      const len = 3 + randInt(r, 2);
      const c = randInt(r, W - len + 1);
      const line = g[row];
      if (!line) continue;
      const clear = line.slice(Math.max(0, c - 1), Math.min(W, c + len + 1)).every((ch) => ch === '.');
      if (clear) fill(g, row, c, c + len - 1);
    }
  }
  return g;
}

function pickFamily(r: Rng): Family {
  const total = FAMILIES.reduce((n, f) => n + FAMILY_WEIGHT[f], 0);
  let x = randInt(r, total);
  for (const f of FAMILIES) {
    x -= FAMILY_WEIGHT[f];
    if (x < 0) return f;
  }
  return 'lettera';
}

function build(r: Rng, family: Family): { grid: Grid; name: string } {
  switch (family) {
    case 'lettera': {
      const L = ALPHABET[randInt(r, ALPHABET.length)] ?? 'A';
      return { grid: letterLayout(L), name: `Lettera ${L}` };
    }
    case 'specchio':
      return { grid: mirrorLayout(r), name: 'Specchio' };
    case 'gradinata':
      return { grid: stairsLayout(r), name: 'Gradinata' };
    case 'arcipelago':
      return { grid: islandsLayout(r), name: 'Arcipelago' };
  }
}

/** Popola lo schema: giocatore in basso a sinistra, nemici su posizioni raggiungibili e lontane. */
function populate(r: Rng, grid: Grid, name: string, n: number): LevelDef | null {
  grid[23]![0] = 'P';
  const base: LevelDef = { name, theme: n % 4, inner: grid.map((l) => l.join('')) };
  let lv: ParsedLevel;
  try {
    lv = parseLevel(base);
  } catch {
    return null;
  }
  if (unreachable(lv).length > 0) return null;
  const pool = ENEMY_KINDS.filter((k) => UNLOCK[k] <= n);
  const { spots: all, reached } = reachability(lv);
  const spots = all.filter((sp) => reached.has(sp.row * COLS + sp.col) && (sp.row < 19 || sp.col > 12));
  const chosen: { col: number; row: number }[] = [];
  const want = enemyCount(n);
  for (let tries = 0; tries < 200 && chosen.length < want && spots.length > 0; tries++) {
    const sp = spots[randInt(r, spots.length)];
    if (!sp) continue;
    if (chosen.some((c) => Math.abs(c.col - sp.col) < 3 && Math.abs(c.row - sp.row) < 2)) continue;
    chosen.push(sp);
  }
  if (chosen.length < want) return null;
  // il primo nemico è sempre dell'ultimo tipo sbloccato, così ogni novità si vede subito
  chosen.forEach((sp, i) => {
    const kind = i === 0 ? (pool[pool.length - 1] ?? 'walker') : (pool[randInt(r, pool.length)] ?? 'walker');
    grid[sp.row]![sp.col - 2] = KIND_MARK[kind];
  });
  return { name, theme: n % 4, inner: grid.map((l) => l.join('')) };
}


export interface Generated {
  level: ParsedLevel;
  family: Family;
}

export function generate(seed: number, n: number, force?: { family: Family; letter?: string }): Generated {
  const r: Rng = { rng: (seed ^ Math.imul(n + 1, 0x9e3779b1)) | 0 };
  for (let attempt = 0; attempt < 60; attempt++) {
    const family = force?.family ?? pickFamily(r);
    const built = force?.letter ? { grid: letterLayout(force.letter), name: `Lettera ${force.letter}` } : build(r, family);
    const def = populate(r, built.grid, built.name, n);
    if (def) return { level: parseLevel(def), family };
  }
  // ripiego sicuro, verificato dai test
  const def = populate(r, letterLayout('H'), 'Lettera H', n);
  if (!def) throw new Error('generatore: ripiego fallito');
  return { level: parseLevel(def), family: 'lettera' };
}

export function generateLevel(seed: number, n: number): ParsedLevel {
  return generate(seed, n).level;
}
