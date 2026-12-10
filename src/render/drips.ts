/**
 * Riva bagnata (SR-RIVA), solo grafica: dai bordi inferiori dei ripiani si formano gocce che si
 * staccano, cadono e schizzano sulla prima superficie sotto. Sopra i ripiani un velo d'acqua luccica.
 * Funzione pura dello schema e del tempo: non tocca la simulazione e a parità di tick disegna sempre
 * la stessa cosa.
 */
import { COLS, TILE_PX } from '../game/types';

export type DripPhase = 'forma' | 'cade' | 'schizzo';

export interface Drip {
  /** Colonna in pixel del campo. */
  x: number;
  /** Quota in pixel del campo: punta della goccia, o la superficie per lo schizzo. */
  y: number;
  phase: DripPhase;
  /** Dimensione: 1–2 px mentre si forma, 1 mentre cade, 1–2 il raggio dello schizzo. */
  size: number;
}

/** Un punto di gocciolamento: sotto quale casella, da dove a dove cade, con che ritmo. */
export interface DripSpot {
  x: number;
  /** Quota del bordo inferiore del ripiano. */
  from: number;
  /** Quota della superficie su cui atterra. */
  to: number;
  period: number;
  phase: number;
}

/** Tempi del ciclo, in tick: formazione, poi caduta (calcolata), poi schizzo. */
export const FORMA = 50;
export const SCHIZZO = 8;
/** Accelerazione della goccia, in pixel per tick al quadrato. */
export const G_GOCCIA = 0.12;

function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function pieno(grid: readonly string[], col: number, row: number): boolean {
  const ch = grid[row]?.charAt(col);
  return ch === '#' || ch === 'B';
}

export function cadutaTick(dist: number): number {
  return Math.ceil(Math.sqrt((2 * dist) / G_GOCCIA));
}

/**
 * Punti di gocciolamento: sotto una casella piena con il vuoto sotto (lato inferiore di un ripiano),
 * circa uno ogni tre caselle di bordo, scelti in modo fisso dallo schema. Niente gocce dal soffitto
 * né dai muri: solo dai ripiani.
 */
export function dripSpots(grid: readonly string[]): DripSpot[] {
  const out: DripSpot[] = [];
  for (let row = 1; row < grid.length - 1; row++) {
    for (let col = 2; col < COLS - 2; col++) {
      if (!pieno(grid, col, row) || pieno(grid, col, row + 1)) continue;
      const r = hash(col, row);
      if (r % 3 !== 0) continue;
      let sotto = row + 1;
      while (sotto < grid.length && !pieno(grid, col, sotto)) sotto++;
      if (sotto >= grid.length) continue; // cadrebbe fuori dallo schema (varco): niente goccia
      const from = (row + 1) * TILE_PX;
      const to = sotto * TILE_PX;
      const ciclo = FORMA + cadutaTick(to - from) + SCHIZZO;
      out.push({ x: col * TILE_PX + 2 + (r % 4), from, to, period: ciclo + 40 + (r % 90), phase: r % 997 });
    }
  }
  return out;
}

/** Le gocce visibili all'istante `tick`. */
export function drips(spots: readonly DripSpot[], tick: number): Drip[] {
  const out: Drip[] = [];
  for (const p of spots) {
    const t = (tick + p.phase) % p.period;
    const caduta = cadutaTick(p.to - p.from);
    if (t < FORMA) {
      out.push({ x: p.x, y: p.from, phase: 'forma', size: t < FORMA / 2 ? 1 : 2 });
    } else if (t < FORMA + caduta) {
      const k = t - FORMA;
      out.push({ x: p.x, y: Math.min(p.to - 1, p.from + Math.floor((G_GOCCIA * k * k) / 2) + 1), phase: 'cade', size: 1 });
    } else if (t < FORMA + caduta + SCHIZZO) {
      out.push({ x: p.x, y: p.to, phase: 'schizzo', size: t - FORMA - caduta < SCHIZZO / 2 ? 1 : 2 });
    }
  }
  return out;
}
