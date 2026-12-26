import { COLS, ROWS, type Door, type EnemyKind, type ParsedLevel, type Spawn, type WaterFrom, WATER_EVERY } from './types';

/**
 * Livelli in ASCII. Ogni riga descrive le 28 colonne interne; i muri laterali (2 tile per lato)
 * vengono aggiunti dal parser. Legenda:
 *   '#' blocco (piattaforma attraversabile dal basso)   '.' vuoto
 *   'P' spawn giocatore (angolo alto-sinistro, entità 2x2 tile)
 *   ':' decoro (non solido, disegnato attenuato: completa le forme delle lettere)
 *   '|' tenda d'alghe: la rana, le bolle e gli oggetti ci passano, i mostri no (SR-TENDA)
 *   ',' rifugio: aria per la rana, roccia piena per i mostri, che così non ci possono stare (SR-TENDA)
 *   'a' Molla (camminatore)   'b' Svolazzo (volante)   'c' Saltarello (saltatore)
 *   'd' Spruzzo (sputa semi)  'e' Gommolo (rimbalza)   'f' Spettro (a tratti incorporeo)
 *   'g' Chicco (si raddoppia) 'h' Quadrotto (cammina e basta, non salta)
 *   'i' Guizzo (pesce dell'acqua vera) 'j' Pipistrello (calmo, poi impazzisce in diagonale)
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
  /** Ogni quanti tick arriva una bolla d'acqua (difetto WATER_EVERY; 0 = mai). */
  readonly waterEvery?: number;
  /** Atto della storia (SR-ATTI): la campagna va per atti, e dentro l'atto per difficoltà. */
  readonly atto?: number;
  /** Porte della prima stanza (SR-ROOMS). */
  readonly doors?: readonly Door[];
  /** Stanze successive dello stesso schema, ciascuna con il suo punto di ripartenza 'P'. */
  readonly rooms?: readonly RoomDef[];
  /** Schema di prova: non finisce, niente SBRIGATI, tempesta né acqua. */
  readonly palestra?: boolean;
  /** Schema notturno: buio, con luce attorno al giocatore e alle bolle (SR-NIGHT). */
  readonly notte?: boolean;
  /** I nemici entrano cadendo dal soffitto sopra il loro posto (SR-CUBO). */
  readonly dallAlto?: boolean;
  /** Acqua vera (SR-ACQUA): riga del pelo dell'acqua; da lì al pavimento c'è acqua. */
  readonly acqua?: number;
  /** Vento a raffiche che spinge in alto le bolle, fuori dal soffitto e dentro dal pavimento (SR-VENTO). */
  readonly vento?: boolean;
  /** Schema del Guardiano (SR-GUARDIANO): il boss davanti al portone, con le bolle fulmine. */
  readonly guardiano?: boolean;
  /** Posto fisso dentro la parte della discesa, per seguire la trama invece della difficoltà (SR-ATTI). */
  readonly posto?: number;
}

/** Stanza aggiuntiva di uno schema multi-stanza. */
export interface RoomDef {
  readonly inner: readonly string[];
  readonly doors: readonly Door[];
}

const E = '............................';
const CEIL = '############....############';

export const LEVELS: readonly LevelDef[] = [
  {
    // Primo tuffo (SR-RIVA2, v1.28): la riva dello stagno, ultimo schema del prato. La rana parte dal
    // trampolino in alto e scende; sotto c'è l'acqua vera con le ninfee sul pelo. Quadrotti sulle
    // ninfee e sulle rive, due Guizzi nell'acqua. Schema chiuso sopra e sotto.
    name: 'Primo tuffo',
    atto: 1,
    theme: 9,
    acqua: 22,
    waterEvery: 0,
    inner: [
      '############################',
      '............................',
      '.P..........................',
      '............................',
      '########....................',
      '.........................h..',
      '..........###...............',
      '###..............###....####',
      '.....................h......',
      '............................',
      '....###.............###.....',
      '............................',
      '............................',
      '##..........###.........####',
      '.....h......................',
      '............................',
      '.....###............###.....',
      '............................',
      '............................',
      '##.......##......##.......##',
      '.h.......h.......h......h...',
      '............................',
      '.###....####....####....###.',
      '.....i...............i......',
      '............................',
      '############################',
    ],
  },
  {
    // Primo schema dell'acqua (SR-RIVA): scale che scendono verso il basso dall'erba alla pietra
    // bagnata; debutta il pesciolino (il Saltarello vestito d'acqua). Ancora niente bolle d'acqua.
    name: 'Scale della riva',
    atto: 2,
    theme: 5,
    waterEvery: 0,
    inner: [
      '##########........##########',
      '............................',
      '............................',
      'h.....c...................h.',
      '............................',
      '#######..............#######',
      '............................',
      '............................',
      '............................',
      '............................',
      '...######..........######...',
      '............................',
      '............................',
      '.....c...............c......',
      '............................',
      '......######....######......',
      '............................',
      '............................',
      '............................',
      '............................',
      '.........##########.........',
      '............................',
      '............................',
      '.P..........................',
      '............................',
      '##########........##########',
    ],
  },
  {
    // Ultimo schema dell'atto dell'acqua: tre vasche di bordini con dentro i pesciolini, che
    // saltellano e quasi non escono; si colpiscono dal bordo quando spuntano. In cima debutta lo
    // Spruzzo, che qui sputa gocce.
    name: 'Torri di sapone',
    atto: 2,
    theme: 6,
    waterEvery: 270,
    inner: [
      '############....############',
      '............................',
      '............................',
      '............................',
      '............................',
      '.............d..............',
      '............................',
      '......################......',
      '............................',
      '............................',
      '............................',
      '............................',
      '##B....B###B....B###B....B##',
      '..B....BBBBB....BBBBB....B..',
      '..B....BBBBB....BBBBB....B..',
      '..Bc.c.BBBBBc.c.BBBBBc.c.B..',
      '..B....BBBBB....BBBBB....B..',
      '..########################..',
      '............................',
      '............................',
      '............................',
      '####....................####',
      '............................',
      '.....P......................',
      '............................',
      '############....############',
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
  walker: 'a', flier: 'b', hopper: 'c', spitter: 'd', bouncer: 'e', ghost: 'f', popper: 'g', cubo: 'h', pelosetto: 'k',
  guizzo: 'i', pipistrello: 'j',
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
  let player2: { col: number; row: number } | null = null;
  def.inner.forEach((line, row) => {
    const full = `##${line}##`;
    if (full.length !== COLS) {
      throw new LevelError(`${def.name}: riga ${row} lunga ${line.length} invece di ${COLS - 4}`);
    }
    let clean = '';
    for (let col = 0; col < COLS; col++) {
      const ch = full.charAt(col);
      if (ch === '#' || ch === '.' || ch === ':' || ch === 'B' || ch === '|' || ch === ',' || ch === 'R') {
        clean += ch;
        continue;
      }
      clean += '.';
      if (ch === 'P') {
        if (player) throw new LevelError(`${def.name}: più di un 'P'`);
        player = { col, row };
      } else if (ch === 'Q') {
        if (player2) throw new LevelError(`${def.name}: più di un 'Q'`);
        player2 = { col, row };
      } else {
        const kind = MARKS[ch];
        if (!kind) throw new LevelError(`${def.name}: carattere '${ch}' non valido a ${col},${row}`);
        enemies.push({ kind, col, row });
      }
    }
    grid.push(clean);
  });
  if (!player) throw new LevelError(`${def.name}: manca 'P'`);
  if (def.acqua !== undefined && (def.acqua < 4 || def.acqua > ROWS - 2)) {
    throw new LevelError(`${def.name}: pelo dell'acqua fuori quota (riga ${def.acqua})`);
  }
  // porte: aprono il muro laterale per tre righe a partire da door.row (SR-ROOMS)
  const doors = (def.doors ?? []).map((d) => ({ ...d }));
  for (const d of doors) {
    if (d.row < 1 || d.row + 3 > ROWS - 2) throw new LevelError(`${def.name}: porta fuori quota (riga ${d.row})`);
    const cols = d.side === 'sx' ? [0, 1] : [COLS - 2, COLS - 1];
    for (let r = d.row; r < d.row + 3; r++) {
      const row = [...grid[r]!];
      for (const c of cols) row[c] = '.';
      grid[r] = row.join('');
    }
  }
  return {
    name: def.name, theme: def.theme, grid, player, enemies,
    waterFrom: def.waterFrom ?? 'sotto',
    waterAfter: def.waterAfter ?? 0,
    waterEvery: def.waterEvery ?? WATER_EVERY,
    doors,
    palestra: def.palestra ?? false,
    notte: def.notte ?? false,
    dallAlto: def.dallAlto ?? false,
    acqua: def.acqua ?? null,
    vento: def.vento ?? false,
    guardiano: def.guardiano ?? false,
    posto: def.posto ?? null,
    player2,
  };
}

/** Tutte le stanze di uno schema: la prima è lo schema stesso, poi quelle in `rooms`. */
export function parseRooms(def: LevelDef): ParsedLevel[] {
  const prima = parseLevel(def);
  const altre = (def.rooms ?? []).map((r, i) =>
    parseLevel({ name: `${def.name} ${i + 2}`, theme: def.theme, inner: r.inner, doors: r.doors, palestra: def.palestra ?? false, notte: def.notte ?? false }),
  );
  const tutte = [prima, ...altre];
  // ogni porta deve portare a una stanza esistente, che abbia una porta sul lato opposto verso di qui
  tutte.forEach((lv, i) => {
    for (const d of lv.doors) {
      const dest = tutte[d.to];
      if (!dest) throw new LevelError(`${def.name}: porta verso la stanza ${d.to} inesistente`);
      const opposto = d.side === 'sx' ? 'dx' : 'sx';
      if (!dest.doors.some((x) => x.side === opposto && x.to === i)) {
        throw new LevelError(`${def.name}: la stanza ${d.to + 1} non ha la porta di ritorno verso la ${i + 1}`);
      }
    }
  });
  return tutte;
}

/**
 * Appoggio: ci si atterra sopra. Vale per i ripiani '#', attraversabili di lato e dal basso,
 * e per i blocchi 'B', solidi in tutte le direzioni.
 */
export function solidAt(grid: readonly string[], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS) return false;
  if (col < 0 || col >= COLS) return true;
  const ch = grid[row]?.charAt(col);
  return ch === '#' || ch === 'B' || ch === 'R';
}

/** Blocco pieno: ferma anche il movimento laterale e quello verso l'alto (SR-BLOCK). */
const PER_MOSTRI = new WeakMap<readonly string[], readonly string[]>();

/**
 * La griglia come la vedono i mostri (SR-TENDA): la tenda d'alghe '|' e il rifugio ',' per loro
 * sono roccia piena, per tutti gli altri sono aria. Calcolata una volta per griglia. Con tutto il
 * rifugio pieno, e non solo la tenda, nessun margine del movimento li può far scivolare dentro.
 */
export function gridMostri(grid: readonly string[]): readonly string[] {
  let g = PER_MOSTRI.get(grid);
  if (!g) {
    g = grid.some((r) => /[|,]/.test(r)) ? grid.map((r) => r.replace(/[|,]/g, 'B')) : grid;
    PER_MOSTRI.set(grid, g);
  }
  return g;
}

export function blockAt(grid: readonly string[], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
  const ch = grid[row]?.charAt(col);
  return ch === 'B' || ch === 'R';
}

/** Roccia friabile (SR-FRIABILE): piena da ogni lato, anche dal basso, finché le bolle non la rompono. */
export function friabileAt(grid: readonly string[], col: number, row: number): boolean {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;
  return grid[row]?.charAt(col) === 'R';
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
