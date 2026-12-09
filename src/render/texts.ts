/**
 * Testi a schermo condivisi dai backend grafici: un solo posto dove cambiarli, così il backend a
 * pixel e quello a caratteri non possono divergere nel contenuto (SR-GFX).
 */
import { T, type GameState } from '../game/types';
import { levelCount } from '../game/sim';

export function devPanelLines(s: GameState): string[] {
  return [
    `${s.variant === 'random' ? 'SCHEMA' : 'LIVELLO'} ${s.levelIndex + 1}/${s.variant === 'random' ? '~' : levelCount(s)}`,
    s.variant === 'random' ? `schema: ${s.dev.forced ? s.dev.forced.letter ?? s.dev.forced.family : 'estratto'}` : 'modalita: campagna',
    `god: ${s.dev.godMode ? 'ON' : 'off'}   record: ${s.dev.used ? 'escluso' : 'valido'}`,
    '',
    "[ ] livello -/+    V cambia modalita'",
    'F2 o TAB  elenco livelli',
    'L ; lettera -/+    F famiglia schema',
    'G god   K svuota   R ricarica',
    'B power   H +vita   . 1 fotogramma',
    '0 palestra (salti)   N notte',
    'F1 chiude il pannello',
  ];
}

export function menuSubtitle(s: GameState): string {
  if (s.allow2P && s.menuRow === 1) {
    return s.menuPlayers === 2 ? 'DUE RANE INSIEME, STESSA TASTIERA' : 'UNA RANA SOLA CONTRO TUTTI';
  }
  return s.menu === 'classic'
    ? `${levelCount({ ...s, variant: 'classic' })} schemi, dal più facile al più duro`
    : 'schemi infiniti, anche a forma di lettera';
}

/** Punteggio finale: in due, quello di ciascuno. */
export function finalScore(s: GameState): string {
  return s.player2 ? `1UP ${s.score}   2UP ${s.score2}` : `PUNTI ${s.score}`;
}

/** Etichetta del livello nell'HUD: palestra, oppure livello e — se ci sono più stanze — stanza. */
export function levelTag(s: GameState): string {
  if (s.level.palestra) return `GYM ${s.room + 1}/${s.rooms.length}`;
  const base = `${s.variant === 'random' ? 'R' : 'L'}${s.levelIndex + 1}`;
  return s.rooms.length > 1 ? `${base} ${s.room + 1}/${s.rooms.length}` : base;
}

/** Titolo della schermata d'ingresso allo schema. */
export function introTitle(s: GameState): string {
  if (s.level.palestra) return 'PALESTRA';
  return `${s.variant === 'random' ? 'SCHEMA' : 'LIVELLO'} ${s.levelIndex + 1}`;
}

/**
 * Sipario del passaggio fra stanze: frazione di schermo ancora coperta (1 → 0) e da che lato.
 * Si ritira nel verso del cammino, scoprendo la stanza nuova.
 */
export function curtain(s: GameState): { from: number; to: number } | null {
  if (!s.transit) return null;
  const k = Math.max(0, Math.min(1, s.transit.t / T.DOOR));
  return s.transit.dir > 0 ? { from: 1 - k, to: 1 } : { from: 0, to: k };
}
