/**
 * Modello di raggiungibilità (approssimato, conservativo) usato dal generatore e dai test.
 * Nodi: posizioni 2x2 libere e appoggiate. Archi:
 *   - camminata verso la posizione adiacente sulla stessa superficie;
 *   - caduta da un bordo (spostamento orizzontale ≤ FALL_COLS) fino al primo appoggio, anche
 *     rientrando dall'alto dal varco del pavimento;
 *   - salto verso una superficie fino a JUMP_ROWS righe più in alto, alla stessa quota o più in
 *     basso, con portata orizzontale jumpReach(dislivello) ricavata simulando la traiettoria con le
 *     costanti di fisica (1 colonna di margine). Il salto non vale se, sulla colonna d'arrivo, una
 *     superficie fra l'apice e l'obiettivo fermerebbe prima la discesa.
 * Le piattaforme sono attraversabili dal basso. I rimbalzi sulle bolle non sono considerati.
 * La portata è verificata contro la simulazione reale nei test (SSR-REACH-02).
 */
import { COLS, GRAVITY, JUMP_V, JUMP_V_ACQUA, MAX_FALL, ROWS, TILE, WALK, type ParsedLevel, type Spawn } from './types';
import { blockAt, freeBox, friabileAt, standableSpots, supported } from './levels';

/** Traiettoria del salto: altezza dei piedi (sub) a ogni tick, finché si è 8 righe sotto il via. */
function trajectory(v0: number = JUMP_V): number[] {
  const rise: number[] = [];
  let vy = v0;
  let h = 0;
  while (h > -8 * TILE) {
    vy = Math.min(vy + GRAVITY, MAX_FALL);
    h -= vy;
    rise.push(h);
  }
  return rise;
}
const TRAJ = trajectory();
const MAX_RISE = Math.max(...TRAJ);
/** Il salto più basso dall'acqua vera (SR-ACQUA): si stacca con JUMP_V_ACQUA, poi gravità normale. */
const TRAJ_ACQUA = trajectory(JUMP_V_ACQUA);
const MAX_RISE_ACQUA = Math.max(...TRAJ_ACQUA);

/** Massimo dislivello superabile (righe): i piedi devono superare strettamente il bordo. */
export const JUMP_ROWS = Math.floor((MAX_RISE - 1) / TILE);
/** Lo stesso, saltando da dentro l'acqua vera. */
export const JUMP_ROWS_ACQUA = Math.floor((MAX_RISE_ACQUA - 1) / TILE);
/** Righe sopra la partenza raggiunte dall'angolo alto dell'entità all'apice. */
const APEX_ROWS = Math.floor(MAX_RISE / TILE);
const APEX_ROWS_ACQUA = Math.floor(MAX_RISE_ACQUA / TILE);

/**
 * Colonne di portata orizzontale per atterrare dr righe più in alto (dr ≤ 0: stessa quota o sotto).
 * -1 se impossibile. Tempo di volo fino a quando, in discesa, i piedi ripassano la quota d'arrivo.
 */
export function jumpReach(dr: number, acqua = false): number {
  const traj = acqua ? TRAJ_ACQUA : TRAJ;
  const max = acqua ? MAX_RISE_ACQUA : MAX_RISE;
  if (dr > (acqua ? JUMP_ROWS_ACQUA : JUMP_ROWS)) return -1;
  const target = dr * TILE;
  let apex = false;
  for (let t = 0; t < traj.length; t++) {
    const h = traj[t] ?? 0;
    if (h === max) apex = true;
    if (apex && h <= target) return Math.min(8, Math.floor(((t + 1) * WALK) / TILE) - 1);
  }
  return -1;
}

export const REACH = { JUMP_ROWS, FALL_COLS: 5 } as const;

const key = (col: number, row: number): number => row * COLS + col;

/** Primo appoggio cadendo da (col,row) in aria; null se si cadrebbe per sempre. */
function landing(grid: readonly string[], col: number, row: number): Spawn | null {
  for (let r = row + 1; r <= ROWS - 3; r++) {
    if (supported(grid, col, r)) return freeBox(grid, col, r) ? { col, row: r } : null;
  }
  // uscita dal fondo: rientro dall'alto (y = -2 righe) solo se sotto non c'è pavimento
  if (supported(grid, col, ROWS - 2)) return null;
  for (let r = -2; r < row; r++) {
    if (r >= 0 && supported(grid, col, r)) return freeBox(grid, col, r) ? { col, row: r } : null;
  }
  return null;
}

export interface ReachResult {
  spots: Spawn[];
  reached: Set<number>;
}

/**
 * Un blocco pieno nel corridoio fra partenza e arrivo interrompe il salto (chiude RISK-45).
 * Stima prudente: il corridoio è il rettangolo che contiene entrambe le posizioni, alto quanto
 * l'entità più una riga sopra la più alta. Può scartare qualche salto che in realtà aggira il
 * blocco con l'arco: meglio un salto negato in più che un salto promesso attraverso un muro.
 */
function blockedCorridor(grid: readonly string[], c1: number, r1: number, c2: number, r2: number): boolean {
  // i blocchi fermano solo di lato (SR-ONEWAY): contano le colonne fra partenza e arrivo, non quelle
  // occupate dalle due posizioni, dove il salto passa in verticale attraverso il blocco
  const cmin = Math.min(c1, c2) + 2;
  const cmax = Math.max(c1, c2) - 1;
  const rmin = Math.min(r1, r2) - 1;
  const rmax = Math.max(r1, r2) + 1;
  for (let r = rmin; r <= rmax; r++) {
    for (let c = cmin; c <= cmax; c++) if (blockAt(grid, c, r)) return true;
  }
  return false;
}

/** Archi del grafo: per ogni posizione, quelle raggiungibili con una sola mossa. */
/**
 * La roccia friabile ferma la testa (SR-FRIABILE): un salto verso l'alto che la incontra, sulla colonna
 * di partenza o su quella d'arrivo, fra le due quote, non si fa.
 */
function rocciaSopra(grid: readonly string[], c0: number, r0: number, c1: number, r1: number): boolean {
  if (r1 >= r0) return false;
  for (const c of [c0, c0 + 1, c1, c1 + 1]) {
    for (let r = r1; r < r0; r++) if (friabileAt(grid, c, r)) return true;
  }
  return false;
}

export function graph(level: ParsedLevel): { spots: Spawn[]; edges: Map<number, number[]> } {
  const grid = level.grid;
  const spots = standableSpots(grid);
  const isSpot = new Set(spots.map((s) => key(s.col, s.row)));
  const edges = new Map<number, number[]>();
  for (const cur of spots) {
    const { col, row } = cur;
    const out: number[] = [];
    const add = (sp: Spawn): void => {
      const k = key(sp.col, sp.row);
      if (isSpot.has(k) && !out.includes(k)) out.push(k);
    };
    add({ col: col - 1, row });
    add({ col: col + 1, row });
    for (let dc = -REACH.FALL_COLS; dc <= REACH.FALL_COLS; dc++) {
      const c2 = col + dc;
      if (c2 < 2 || c2 > COLS - 4) continue;
      if (!freeBox(grid, c2, row) || supported(grid, c2, row)) continue;
      const l = landing(grid, c2, row);
      if (l) {
        add(l);
        continue;
      }
      // pozzo senza appoggi: si esce dal fondo e si rientra dall'alto, e durante la caduta ci si
      // sposta di lato. Si atterra sul primo appoggio della colonna in cui si è derivati.
      for (let dc2 = -REACH.FALL_COLS; dc2 <= REACH.FALL_COLS; dc2++) {
        const c3 = c2 + dc2;
        if (c3 < 2 || c3 > COLS - 4) continue;
        const top = landing(grid, c3, -1);
        if (top) add(top);
      }
    }
    // dall'acqua vera si salta più basso (SR-ACQUA): il centro del corpo è sotto il pelo
    const bagnato = level.acqua !== null && row + 1 > level.acqua;
    for (const t of spots) {
      if (t.col === col && t.row === row) continue;
      const dr = row - t.row;
      const reach = jumpReach(dr, bagnato);
      if (reach < 0 || Math.abs(t.col - col) > reach) continue;
      // una superficie fra l'apice e l'obiettivo, sulla colonna d'arrivo, fermerebbe prima la discesa
      let caught = false;
      for (let rr = row - (bagnato ? APEX_ROWS_ACQUA : APEX_ROWS); rr < t.row && !caught; rr++) {
        if (rr >= 0 && supported(grid, t.col, rr) && freeBox(grid, t.col, rr)) caught = true;
      }
      if (!caught && !blockedCorridor(grid, col, row, t.col, t.row) && !rocciaSopra(grid, col, row, t.col, t.row)) add(t);
    }
    edges.set(key(col, row), out);
  }
  return { spots, edges };
}

function flood(from: number[], edges: Map<number, number[]>): Set<number> {
  const seen = new Set<number>(from);
  const queue = [...from];
  for (let i = 0; i < queue.length; i++) {
    for (const n of edges.get(queue[i]!) ?? []) {
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return seen;
}

export function reachability(level: ParsedLevel): ReachResult {
  const { spots, edges } = graph(level);
  const start = key(level.player.col, level.player.row);
  const reached = spots.some((s) => key(s.col, s.row) === start) ? flood([start], edges) : new Set<number>();
  return { spots, reached };
}

/** Posizioni non raggiungibili (vuoto = livello interamente percorribile secondo il modello). */
export function unreachable(level: ParsedLevel): Spawn[] {
  const { spots, reached } = reachability(level);
  return spots.filter((s) => !reached.has(key(s.col, s.row)));
}

/**
 * Camere chiuse (SR-SCH-POCKET). Nel genere esistono zone che i soli salti non raggiungono e in cui
 * si entra con le bolle: si sale rimbalzandoci sopra, quindi con le bolle si può guadagnare quota
 * quasi ovunque. Quello che conta davvero è che non siano trappole: da una camera si deve poter
 * tornare indietro con i soli salti e cadute, altrimenti il livello resta bloccato per sempre.
 *
 * `reachable` sono le posizioni raggiungibili a salti dallo spawn; `pockets` il resto, raggruppato
 * in camere (componenti connesse); `trapped` le camere da cui non si torna: quelle sono difetti.
 */
export interface PocketReport {
  reachable: Spawn[];
  pockets: Spawn[];
  /** Camere senza via d'uscita verso la zona principale: devono essere sempre zero. */
  trapped: Spawn[];
}

export function pockets(level: ParsedLevel): PocketReport {
  const { spots, edges } = graph(level);
  const start = key(level.player.col, level.player.row);
  const reached = flood([start], edges);
  const reachable = spots.filter((s) => reached.has(key(s.col, s.row)));
  const pocketSpots = spots.filter((s) => !reached.has(key(s.col, s.row)));
  // grafo inverso: da dove si torna nella zona raggiungibile
  const back = new Map<number, number[]>();
  for (const [from, outs] of edges) {
    for (const to of outs) back.set(to, [...(back.get(to) ?? []), from]);
  }
  // si deve poter tornare allo spawn: il flood inverso parte da lì, non dall'intera zona
  const canReturn = flood([start], back);
  // trappola: posizione da cui non si torna indietro, raggiungibile o no
  const trapped = spots.filter((s) => !canReturn.has(key(s.col, s.row)));
  return { reachable, pockets: pocketSpots, trapped };
}

/** Distanza minima, in tasselli, del punto bonus dalla partenza della rana (SR-BONUS). */
export const BONUS_MIN_DIST = 8;
const puntiBonus = new WeakMap<ParsedLevel, Spawn | null>();

/**
 * Punto bonus dello schema (SR-BONUS): dove compare l'unico power-up del livello. È sempre lo stesso
 * per lo stesso schema (scelto da un'impronta della mappa, non dal caso della partita), è un punto
 * d'appoggio raggiungibile, e sta ad almeno BONUS_MIN_DIST tasselli dalla partenza della rana; se
 * nessun punto è così lontano, il più lontano. Null solo se l'unico appoggio è la partenza stessa.
 */
export function bonusPoint(level: ParsedLevel): Spawn | null {
  if (puntiBonus.has(level)) return puntiBonus.get(level) ?? null;
  const { spots, reached } = reachability(level);
  const raggiunti = spots.filter((s) => reached.has(key(s.col, s.row)));
  const base = raggiunti.length > 0 ? raggiunti : spots;
  const dist = (s: Spawn): number => Math.max(Math.abs(s.col - level.player.col), Math.abs(s.row - level.player.row));
  let pool = base.filter((s) => dist(s) >= BONUS_MIN_DIST);
  if (pool.length === 0) {
    const max = Math.max(0, ...base.map(dist));
    pool = max > 0 ? base.filter((s) => dist(s) === max) : [];
  }
  pool.sort((a, b) => a.row - b.row || a.col - b.col);
  // FNV-1a della mappa: stesso schema, stesso punto
  let h = 0x811c9dc5;
  for (const ch of level.grid.join('\n')) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  const out = pool[h % Math.max(1, pool.length)] ?? null;
  puntiBonus.set(level, out);
  return out;
}
