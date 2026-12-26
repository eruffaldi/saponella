/**
 * Posa della rana in ogni fotogramma (SR-RANA-ANIM): solo presentazione, funzione pura del suo stato,
 * del tempo e di quanto è ferma. La simulazione non ne sa niente.
 *
 * - Cammina: quattro tempi, le zampe si alternano e il corpo sobbalza di un pixel a ogni passo.
 * - Ferma: respira (il corpo si abbassa di un pixel e risale, le zampe restano a terra); dopo un po'
 *   gonfia la gola, ogni tanto, come le rane vere.
 * - Sempre: sbatte le palpebre ogni tanto, ogni rana col suo ritmo.
 */
import type { Player } from '../game/types';

export interface PosaRana {
  sprite: 'frog' | 'frog2';
  /** Spostamento verticale del solo corpo, in pixel (le zampe restano dove sono). */
  corpo: number;
  /** Spostamento verticale di tutta la rana, in pixel (il sobbalzo del passo). */
  tutto: number;
  occhiChiusi: boolean;
  /** Gola gonfia: 0 no, 1 un poco, 2 piena. */
  gola: 0 | 1 | 2;
}

/** Tick per ogni tempo del passo: quattro tempi fanno un passo intero. */
export const PASSO_TEMPO = 4;
/** Durata di un respiro da ferma, in tick: metà fuori, metà dentro. */
export const RESPIRO = 64;
/** Ogni quanti tick sbatte le palpebre, e per quanti tick restano chiuse. */
export const BATTITO = 200;
export const PALPEBRE = 6;
/** Da ferma da quanti tick comincia a gonfiare la gola, ogni quanto e per quanto. */
export const GOLA_DOPO = 120;
export const GOLA_OGNI = 150;
export const GOLA_DURA = 30;

/**
 * Posa della rana. `fermaDa` sono i tick da quando è ferma a terra (0 se si muove); `seme` sfasa
 * respiro e palpebre fra le due rane, così non si muovono all'unisono.
 */
export function posaRana(p: Player, tick: number, fermaDa: number, seme = 0): PosaRana {
  const occhiChiusi = (tick + seme * 71) % BATTITO < PALPEBRE;
  const posa: PosaRana = { sprite: 'frog', corpo: 0, tutto: 0, occhiChiusi, gola: 0 };
  if (!p.grounded || p.dead > 0) return posa;
  if (p.vx !== 0) {
    const tempo = Math.floor(p.anim / PASSO_TEMPO) & 3;
    if (tempo % 2 === 1) {
      posa.sprite = 'frog2';
      posa.tutto = -1;
    }
    return posa;
  }
  posa.corpo = (tick + seme * 23) % RESPIRO < RESPIRO / 2 ? 0 : 1;
  if (fermaDa >= GOLA_DOPO) {
    const f = (fermaDa - GOLA_DOPO) % GOLA_OGNI;
    if (f < GOLA_DURA) posa.gola = f < 6 || f >= GOLA_DURA - 6 ? 1 : 2;
  }
  return posa;
}
