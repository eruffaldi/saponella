import { COLS, ROWS, type EnemyKind, type ParsedLevel, type Spawn, type WaterFrom } from './types';

/**
 * Livelli in ASCII. Ogni riga descrive le 28 colonne interne; i muri laterali (2 tile per lato)
 * vengono aggiunti dal parser. Legenda:
 *   '#' blocco (piattaforma attraversabile dal basso)   '.' vuoto
 *   'P' spawn giocatore (angolo alto-sinistro, entità 2x2 tile)
 *   ':' decoro (non solido, disegnato attenuato: completa le forme delle lettere)
 *   'a' Molla (camminatore)   'b' Svolazzo (volante)   'c' Saltarello (saltatore)
 *   'd' Spruzzo (sputa semi)  'e' Gommolo (rimbalza)   'f' Spettro (a tratti incorporeo)
 * Vincoli verificati dai test (SSR-LVL-01..03): 26 righe, 28 caratteri, varchi di soffitto e
 * pavimento allineati per il wrap verticale, un solo 'P', spawn su celle libere.
 */
export interface LevelDef {
  readonly name: string;
  readonly theme: number;
  readonly inner: readonly string[];
  /** Da dove entrano le bolle d'acqua: dal pavimento (difetto) o dal soffitto. */
  readonly waterFrom?: WaterFrom;
  /** Tick di livello prima che arrivi la prima bolla d'acqua (difetto: 0). */
  readonly waterAfter?: number;
}

const E = '............................';
const CEIL = '############....############';

export const LEVELS: readonly LevelDef[] = [
  {
    name: 'Primo tuffo',
    theme: 0,
    inner: [
      CEIL, E, E,
      '........a.........a.........',
      E,
      '....####################....',
      E,
      '..a.....................a...',
      E,
      '######................######',
      E,
      '.............a..............',
      E,
      '....####################....',
      E, E, E,
      '######................######',
      E, E, E,
      '....####################....',
      E,
      '....P.......................',
      E,
      CEIL,
    ],
  },
  {
    name: 'Scale di vetro',
    theme: 1,
    inner: [
      CEIL, E, E,
      '..a....................a....',
      E,
      '##########........##########',
      E,
      '............b...............',
      E,
      '....######........######....',
      E,
      '......b.....................',
      E,
      '##########........##########',
      E,
      '......a...........a.........',
      E,
      '....######........######....',
      E, E, E,
      '##########........##########',
      E,
      '...P........................',
      E,
      CEIL,
    ],
  },
  {
    name: 'Torri di sapone',
    theme: 2,
    inner: [
      CEIL, E, E,
      '....c...............c.......',
      E,
      '..########........########..',
      E,
      '..........a.................',
      E,
      '........############........',
      E,
      'c...............a...........',
      E,
      '####....####....####....####',
      E,
      '..........b.................',
      E,
      '........############........',
      E, E, E,
      '####....................####',
      E,
      '......P.....................',
      E,
      CEIL,
    ],
  },
  {
    name: 'Tempesta',
    theme: 3,
    inner: [
      CEIL, E,
      '........c.......c...........',
      E,
      '......################......',
      E,
      '..a.....................a...',
      E,
      '######................######',
      E,
      '.............a..............',
      E,
      '..........########..........',
      '...b....................b...',
      E, E,
      '####.......######.......####',
      E,
      '........a.........c.........',
      E,
      '......################......',
      E, E,
      '...P........................',
      E,
      CEIL,
    ],
  },
  {
    name: 'Spruzzi e rimbalzi',
    theme: 1,
    inner: [
      CEIL, E, E,
      '......d.............d.......',
      E,
      '....#########..#########....',
      E,
      '..e.....................e...',
      E,
      '######................######',
      E,
      '.............f..............',
      E,
      '....####################....',
      E,
      '..a...................d.....',
      E,
      '######................######',
      E, E, E,
      '....#########..#########....',
      E,
      '.P..........................',
      E,
      CEIL,
    ],
  },
  {
    name: 'Notte degli spettri',
    theme: 3,
    inner: [
      CEIL, E,
      '...f....................f...',
      E,
      '......################......',
      E,
      '........e.........e.........',
      E,
      '####....############....####',
      E,
      '..d.......................d.',
      E,
      '######................######',
      E,
      '.............f..............',
      E,
      '....####################....',
      E,
      '....c.............e.........',
      E,
      '..########........########..',
      E, E,
      'P...........................',
      E,
      CEIL,
    ],
  },
];

/** Carattere di spawn per ogni tipo di nemico (esaustivo). */
export const KIND_MARK: Readonly<Record<EnemyKind, string>> = {
  walker: 'a', flier: 'b', hopper: 'c', spitter: 'd', bouncer: 'e', ghost: 'f',
};
const MARKS: Readonly<Record<string, EnemyKind>> = Object.fromEntries(
  Object.entries(KIND_MARK).map(([k, m]) => [m, k as EnemyKind]),
);

export class LevelError extends Error {}

/** Converte una LevelDef in griglia completa + spawn. Lancia LevelError se malformata. */
export function parseLevel(def: LevelDef): ParsedLevel {
  if (def.inner.length !== ROWS) {
    throw new LevelError(`${def.name}: ${def.inner.length} righe invece di ${ROWS}`);
  }
  const grid: string[] = [];
  const enemies: ParsedLevel['enemies'] = [];
  let player: { col: number; row: number } | null = null;
  def.inner.forEach((line, row) => {
    const full = `##${line}##`;
    if (full.length !== COLS) {
      throw new LevelError(`${def.name}: riga ${row} lunga ${line.length} invece di ${COLS - 4}`);
    }
    let clean = '';
    for (let col = 0; col < COLS; col++) {
      const ch = full.charAt(col);
      if (ch === '#' || ch === '.' || ch === ':' || ch === 'B') {
        clean += ch;
        continue;
      }
      clean += '.';
      if (ch === 'P') {
        if (player) throw new LevelError(`${def.name}: più di un 'P'`);
        player = { col, row };
      } else {
        const kind = MARKS[ch];
        if (!kind) throw new LevelError(`${def.name}: carattere '${ch}' non valido a ${col},${row}`);
        enemies.push({ kind, col, row });
      }
    }
    grid.push(clean);
  });
  if (!player) throw new LevelError(`${def.name}: manca 'P'`);
  return {
    name: def.name, theme: def.theme, grid, player, enemies,
    waterFrom: def.waterFrom ?? 'sotto',
    waterAfter: def.waterAfter ?? 0,
  };
}

/**
 * Appoggio: ci si atterra sopra. Vale per i ripiani '#', attraversabili di lato e dal basso,
 * e per i blocchi 'B', solidi in tutte le direzioni.
 */
export function solidAt(grid: readonly string[], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS) return false;
  if (col < 0 || col >= COLS) return true;
  const ch = grid[row]?.charAt(col);
  return ch === '#' || ch === 'B';
}

/** Blocco pieno: ferma anche il movimento laterale e quello verso l'alto (SR-BLOCK). */
export function blockAt(grid: readonly string[], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
  return grid[row]?.charAt(col) === 'B';
}

/** Vero se un'entità 2x2 con angolo in (col,row) non si sovrappone a blocchi. */
export function freeBox(grid: readonly string[], col: number, row: number): boolean {
  return !solidAt(grid, col, row) && !solidAt(grid, col + 1, row)
    && !solidAt(grid, col, row + 1) && !solidAt(grid, col + 1, row + 1);
}

/** Vero se un'entità in (col,row) ha un blocco sotto almeno un piede. */
export function supported(grid: readonly string[], col: number, row: number): boolean {
  return solidAt(grid, col, row + 2) || solidAt(grid, col + 1, row + 2);
}

/** Posizioni 2x2 libere e appoggiate su un blocco, in ordine di scansione (deterministico). */
export function standableSpots(grid: readonly string[]): Spawn[] {
  const out: Spawn[] = [];
  for (let row = 1; row < ROWS - 2; row++) {
    for (let col = 2; col < COLS - 3; col++) {
      if (freeBox(grid, col, row) && supported(grid, col, row)) out.push({ col, row });
    }
  }
  return out;
}
