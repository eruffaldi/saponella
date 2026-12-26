/**
 * Campagna: i livelli disegnati a mano — i 6 di partenza più i 15 schemi — in un unico elenco
 * ordinato per difficoltà crescente (SR-CAMP). L'ordine non è scritto a mano: viene da una metrica
 * esplicita, così aggiungere uno schema lo colloca da sé e il test verifica che l'elenco sia ordinato.
 */
import { LEVELS, parseRooms, standableSpots, type LevelDef } from './levels';
import { SCHEMI } from './schemi';
import { CAVA, CAVA_ALTRI } from './cava';
import { CASTELLO } from './castello';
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
  /** Nell'acqua non si cattura: si aspetta che guizzi fuori. */
  guizzo: 1.3,
  /** Imprevedibile come la balena dell'originale: veloce, rimbalza ovunque. */
  pipistrello: 2,
  pelosetto: 2.2,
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
  // al buio si vede poco: la notte pesa come un nemico e mezzo in più; l'acqua vera invischia la rana
  // e non lascia imbollare chi ci sta dentro, e pesa altrettanto (SR-ACQUA)
  return difficulty({ ...prima, enemies: [...prima.enemies, ...altri] }) + (def.notte ? NIGHT_DIFFICULTY : 0)
    + (def.acqua !== undefined ? ACQUA_DIFFICULTY : 0);
}

/** Peso della notte nella difficoltà di uno schema. */
export const NIGHT_DIFFICULTY = 1.5;
/** Peso dell'acqua vera nella difficoltà di uno schema. */
export const ACQUA_DIFFICULTY = 1.5;

/**
 * Parti della discesa (SR-PARTI, v1.28): prato, acqua, cava, palazzo sotterraneo, base del mostro
 * finale. Gli atti 2 (riva e stagno) e 3 (scogli) sono entrambi acqua.
 */
export const PARTI = ['PRATO', 'ACQUA', 'CAVA', 'PALAZZO', 'BASE'] as const;
/** Gli schemi non ancora assegnati a una parte: in attesa della rassegna. */
export const DA_ASSEGNARE = 'DA ASSEGNARE';

/** Parte della discesa a cui appartiene un atto (undefined = da assegnare). */
export function parteDi(atto: number | undefined): string {
  switch (atto) {
    case 1: return 'PRATO';
    case 2:
    case 3: return 'ACQUA';
    case 4: return 'CAVA';
    case 5: return 'PALAZZO';
    case 6: return 'BASE';
    default: return DA_ASSEGNARE;
  }
}

/**
 * Posto di un atto nella discesa. Gli schemi da assegnare stanno fra la cava e il palazzo: sono quelli
 * della rassegna ancora da fare, e il palazzo (con Mais in cucina) viene dopo di loro (SR-PARTI).
 */
export function rangoAtto(atto: number | undefined): number {
  return atto === undefined ? 4.5 : atto;
}

/** Prima per parte della discesa (SR-ATTI, SR-PARTI), poi per difficoltà crescente. */
function ordina(defs: readonly LevelDef[]): CampaignEntry[] {
  return defs
    .map((def) => ({ def, score: difficultyOf(def) }))
    .sort((a, b) => rangoAtto(a.def.atto) - rangoAtto(b.def.atto)
      || (a.def.posto ?? Infinity) - (b.def.posto ?? Infinity)
      || a.score - b.score || a.def.name.localeCompare(b.def.name));
}

export interface Parte {
  nome: string;
  /** Indici degli schemi della parte nella campagna, in ordine. */
  indici: number[];
}

/** Le parti della discesa presenti in un elenco di schemi, nell'ordine della campagna (SR-SEL-PARTI). */
export function partiDi(defs: readonly LevelDef[]): Parte[] {
  const out: Parte[] = [];
  defs.forEach((d, i) => {
    const nome = parteDi(d.atto);
    const ultima = out[out.length - 1];
    if (ultima && ultima.nome === nome) ultima.indici.push(i);
    else out.push({ nome, indici: [i] });
  });
  return out;
}

export const CAMPAGNA_ENTRIES: readonly CampaignEntry[] = ordina([...LEVELS, ...SCHEMI, ...CAVA, ...CAVA_ALTRI, ...CASTELLO]);
export const CAMPAGNA: readonly LevelDef[] = CAMPAGNA_ENTRIES.map((e) => e.def);
export const PARTI_CAMPAGNA: readonly Parte[] = partiDi(CAMPAGNA);

export { ENEMY_KINDS };
