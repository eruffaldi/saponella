/**
 * Erba sui ripiani (SR-ERBA), solo grafica: sopra ogni superficie calpestabile degli schemi a tema
 * erba spuntano fili d'erba di 1 pixel che ondeggiano piano e si piegano al passaggio di chi ci cammina
 * sopra. Funzione pura dello schema, del tempo e delle posizioni: non tocca la simulazione e a parità
 * di stato disegna sempre la stessa cosa.
 */
import { COLS, ENT, SUB, TILE_PX } from '../game/types';

export interface Blade {
  /** Colonna del filo, in pixel del campo. */
  x: number;
  /** Quota della base (lato alto della casella su cui cresce), in pixel del campo. */
  y: number;
  /** Altezza in pixel. */
  h: number;
  /** Spostamento della punta: −1..1 per il vento, ±2 quando qualcuno ci passa sopra. */
  dx: number;
  /** Tonalità (due verdi alternati). */
  tono: 0 | 1;
}

/** Fili per casella, e loro posizione dentro la casella. */
const PASSO = 2;
/** Raggio, in pixel, entro cui un corpo piega i fili sotto di sé. */
export const PIEGA_PX = 10;

function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function pieno(grid: readonly string[], col: number, row: number): boolean {
  const ch = grid[row]?.charAt(col);
  return ch === '#' || ch === 'B';
}

/** I fili d'erba di uno schema in un dato istante. `bodies` sono i corpi che ci camminano sopra. */
export function grassBlades(grid: readonly string[], tick: number, bodies: readonly { x: number; y: number }[]): Blade[] {
  const piedi = bodies.map((b) => ({ cx: (b.x + ENT / 2) / SUB, fy: (b.y + ENT) / SUB }));
  const out: Blade[] = [];
  for (let row = 1; row < grid.length; row++) {
    // niente erba sui muri laterali: solo ripiani, bordini e pavimento
    for (let col = 2; col < COLS - 2; col++) {
      if (!pieno(grid, col, row) || pieno(grid, col, row - 1)) continue;
      const y = row * TILE_PX;
      for (let k = 0; k < TILE_PX / PASSO; k++) {
        const x = col * TILE_PX + k * PASSO + (hash(col, row + k) % 2);
        const r = hash(col * 7 + k, row);
        let h = 2 + (r % 3);
        let dx = Math.round(Math.sin((tick + (r % 97)) / 24));
        for (const p of piedi) {
          if (Math.abs(p.fy - y) <= 1 && Math.abs(x - p.cx) < PIEGA_PX) {
            dx = x < p.cx ? -2 : 2;
            h = Math.max(1, h - 1);
          }
        }
        out.push({ x, y, h, dx, tono: (r >> 3) % 2 === 0 ? 0 : 1 });
      }
    }
  }
  return out;
}
