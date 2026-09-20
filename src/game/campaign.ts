/**
 * Campagna: i livelli disegnati a mano — i 6 di partenza più i 15 schemi — in un unico elenco
 * ordinato per difficoltà crescente (SR-CAMP). L'ordine non è scritto a mano: viene da una metrica
 * esplicita, così aggiungere uno schema lo colloca da sé e il test verifica che l'elenco sia ordinato.
 */
import { LEVELS, parseLevel, standableSpots, type LevelDef } from './levels';
import { SCHEMI } from './schemi';
import { ENEMY_KINDS, type EnemyKind, type ParsedLevel } from './types';

/** Quanto pesa ogni tipo di nemico nella difficoltà. Tabella esaustiva. */
export const DANGER: Readonly<Record<EnemyKind, number>> = {
  walker: 1,
  hopper: 1.4,
  flier: 1.5,
  bouncer: 1.8,
  spitter: 2,
  ghost: 2.4,
};

/**
 * Difficoltà = pericolosità dei nemici presenti + quanto lo schema è stretto (meno posizioni in cui
 * stare = meno vie di fuga). Volutamente semplice e deterministica: serve a ordinare, non a predire.
 */
export function difficulty(level: ParsedLevel): number {
  const nemici = level.enemies.reduce((n, e) => n + DANGER[e.kind], 0);
  const spazio = standableSpots(level.grid).length;
  return nemici + Math.max(0, (130 - spazio) / 50);
}

export interface CampaignEntry {
  def: LevelDef;
  score: number;
}

function ordina(defs: readonly LevelDef[]): CampaignEntry[] {
  return defs
    .map((def) => ({ def, score: difficulty(parseLevel(def)) }))
    .sort((a, b) => a.score - b.score || a.def.name.localeCompare(b.def.name));
}

export const CAMPAGNA_ENTRIES: readonly CampaignEntry[] = ordina([...LEVELS, ...SCHEMI]);
export const CAMPAGNA: readonly LevelDef[] = CAMPAGNA_ENTRIES.map((e) => e.def);

export { ENEMY_KINDS };
