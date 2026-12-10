/**
 * Campagna: i livelli disegnati a mano — i 6 di partenza più i 15 schemi — in un unico elenco
 * ordinato per difficoltà crescente (SR-CAMP). L'ordine non è scritto a mano: viene da una metrica
 * esplicita, così aggiungere uno schema lo colloca da sé e il test verifica che l'elenco sia ordinato.
 */
import { LEVELS, parseRooms, standableSpots, type LevelDef } from './levels';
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
  /** Poco pericoloso da solo, ma se sfugge si raddoppia. */
  popper: 1.7,
  /** Il più mansueto: non salta e non insegue sui ripiani più alti. */
  cubo: 0.8,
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

/**
 * Difficoltà di uno schema, stanze comprese: i nemici di tutte le stanze pesano, lo spazio è quello
 * della prima stanza (quella da cui si parte).
 */
export function difficultyOf(def: LevelDef): number {
  const stanze = parseRooms(def);
  const prima = stanze[0]!;
  const altri = stanze.slice(1).flatMap((lv) => lv.enemies);
  // al buio si vede poco: la notte pesa come un nemico e mezzo in più
  return difficulty({ ...prima, enemies: [...prima.enemies, ...altri] }) + (def.notte ? NIGHT_DIFFICULTY : 0);
}

/** Peso della notte nella difficoltà di uno schema. */
export const NIGHT_DIFFICULTY = 1.5;

/** Atto degli schemi non ancora assegnati alla storia: vengono dopo tutti gli atti. */
export const SENZA_ATTO = 99;

/** Prima per atto della storia (SR-ATTI), poi per difficoltà crescente dentro l'atto. */
function ordina(defs: readonly LevelDef[]): CampaignEntry[] {
  return defs
    .map((def) => ({ def, score: difficultyOf(def) }))
    .sort((a, b) => (a.def.atto ?? SENZA_ATTO) - (b.def.atto ?? SENZA_ATTO)
      || a.score - b.score || a.def.name.localeCompare(b.def.name));
}

export const CAMPAGNA_ENTRIES: readonly CampaignEntry[] = ordina([...LEVELS, ...SCHEMI]);
export const CAMPAGNA: readonly LevelDef[] = CAMPAGNA_ENTRIES.map((e) => e.def);

export { ENEMY_KINDS };
