/**
 * Testi a schermo condivisi dai backend grafici: un solo posto dove cambiarli, così il backend a
 * pixel e quello a caratteri non possono divergere nel contenuto (SR-GFX).
 */
import { ENT, SUB, T, type GameState, type VoceMenu } from '../game/types';
import { levelCount, players } from '../game/sim';

/**
 * Pannello di sviluppo, compatto (SR-DEV-PANEL): una riga di stato e quattro di tasti. I tasti di
 * sviluppo non coincidono con nessun tasto di gioco predefinito (DEV_KEYS in keys.ts).
 */
export function devPanelLines(s: GameState): string[] {
  const casuale = s.variant === 'random';
  const dove = casuale
    ? `SCHEMA ${s.levelIndex + 1} ${s.dev.forced ? s.dev.forced.letter ?? s.dev.forced.family : 'ESTRATTO'}`
    : `LIV ${s.levelIndex + 1}/${levelCount(s)} CAMPAGNA`;
  return [
    `${dove}  GOD ${s.dev.godMode ? 'ON' : 'NO'}  REC ${s.dev.used ? 'NO' : 'OK'}`,
    '[ ] LIV  V MODO  TAB ELENCO  R RICARICA',
    'I GOD  E SVUOTA  B POWER  U VITA',
    '- + LETTERA  Y FAMIGLIA  N NOTTE',
    'Q PASSO  0 GYM  F1 CHIUDE',
  ];
}

/** Riquadro del pannello di sviluppo in pixel dello schermo. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Dove sta il pannello: in alto o in basso, dalla parte lontana dalle rane, così il personaggio
 * resta sempre visibile (SSR-DEV-12). Alto cinque righe fitte: meno di un quarto del campo.
 */
/** Interlinea del pannello di sviluppo, in pixel. */
export const DEV_LINE = 8;

export function devPanelRect(s: GameState, viewW: number, viewH: number, hudH: number): Rect {
  const h = 6 + devPanelLines(s).length * DEV_LINE;
  const campo = viewH - hudH;
  // le rane in pixel dello schermo (corpo di 16 px)
  const rane = players(s).map((p) => ({ y0: hudH + p.y / SUB, y1: hudH + (p.y + ENT) / SUB }));
  const copre = (r: Rect): boolean => rane.some((p) => p.y1 > r.y && p.y0 < r.y + r.h);
  const sopra = { x: 4, y: hudH + 2, w: viewW - 8, h };
  const sotto = { x: 4, y: hudH + campo - h - 2, w: viewW - 8, h };
  if (!copre(sopra)) return sopra;
  if (!copre(sotto)) return sotto;
  // una rana in alto e una in basso: in mezzo, dove non c'è nessuna delle due
  for (let y = sopra.y + h; y + h <= sotto.y; y += 4) {
    const r = { ...sopra, y };
    if (!copre(r)) return r;
  }
  return sopra;
}

export function menuSubtitle(s: GameState): string {
  return s.menu === 'classic'
    ? `${levelCount({ ...s, variant: 'classic' })} schemi, dal più facile al più duro`
    : 'schemi infiniti, anche a forma di lettera';
}

/** Invito della schermata d'attesa (SR-TITOLO): dove c'è una tastiera un tasto, sul telefono un pulsante. */
export function invitoTitolo(s: GameState): string {
  return s.allow2P ? 'PREMI UN TASTO' : 'TOCCA UN PULSANTE';
}

/** Etichetta di una voce del menu del titolo (SR-TITOLO). */
export function etichettaVoce(s: GameState, v: VoceMenu): string {
  switch (v) {
    case 'uno': return '1 GIOCATORE';
    case 'due': return '2 GIOCATORI';
    case 'opzioni': return 'OPZIONI';
    case 'gioco': return `GIOCO: ${s.menu === 'classic' ? 'CAMPAGNA' : 'CASUALE'}`;
    case 'about': return 'ABOUT';
    case 'indietro': return 'INDIETRO';
  }
}

/** Firma nell'angolo della schermata d'inizio (SR-TITOLO). */
export const FIRMA = 'ER';

/** Testo della voce ABOUT (SR-TITOLO): come è nato il gioco. Righe da 32 caratteri al più. */
export const ABOUT_TESTO: readonly string[] = [
  'SAPONELLA È UN OMAGGIO VOLUTO',
  'A BUBBLE BOBBLE, UNO DEI GIOCHI',
  'DELLA MIA INFANZIA.',
  '',
  'NON NE È UNA COPIA MA UNA',
  'RIVISITAZIONE, CON SCHEMI,',
  'MOSTRI E REGOLE NUOVE.',
  '',
  'È NATA PER GIOCO, PARLANDONE',
  'A VOCE CON CLAUDE: OGNI SCHEMA',
  'DISCUSSO INSIEME, POI SCRITTO',
  'E PROVATO.',
];

/**
 * Seconda pagina di ABOUT (SR-TITOLO): come è fatto il gioco. Le righe che finiscono coi due punti sono
 * titoletti, disegnati in un altro colore.
 */
export const ABOUT_COME: readonly string[] = [
  'ARCHITETTURA:',
  'UN SOLO FILE HTML, TYPESCRIPT,',
  'NESSUNA LIBRERIA, GIRA OFFLINE.',
  'ENGINE:',
  'SIMULAZIONE DETERMINISTICA A 60',
  'PASSI AL SECONDO, FISICA A INTERI.',
  'DUE RENDERING (TASTO T):',
  'PIXEL ART E MATRICE A CARATTERI,',
  'SULLO STESSO STATO DI GIOCO.',
  'VERIFICA:',
  'REQUISITI TRACCIATI, RISCHI,',
  'CENTINAIA DI TEST E MUTAZIONI.',
];

/** Pagine di ABOUT: titolo e righe. */
export function paginaAbout(s: GameState): { titolo: string; righe: readonly string[] } | null {
  if (s.titolo === 'about') return { titolo: 'SAPONELLA', righe: ABOUT_TESTO };
  if (s.titolo === 'about2') return { titolo: 'COME È FATTA', righe: ABOUT_COME };
  return null;
}

/** Una sola riga d'aiuto sotto il menu del titolo. */
export function aiutoMenu(s: GameState): string {
  if (s.titolo === 'about') return s.allow2P ? 'UN TASTO: COME È FATTA' : 'UN PULSANTE: COME È FATTA';
  if (s.titolo === 'about2') return s.allow2P ? 'UN TASTO PER TORNARE' : 'UN PULSANTE PER TORNARE';
  return s.allow2P ? "SU GIU' SCEGLI   BOLLA CONFERMA" : '< > SCEGLI   BOLLA CONFERMA';
}

/** Punteggio finale: in due, quello di ciascuno. */
export function finalScore(s: GameState): string {
  return s.player2 ? `1UP ${s.score}   2UP ${s.score2}` : `PUNTI ${s.score}`;
}

/** Mostri sconfitti nella partita, per la schermata finale (SR-MOSTRI). */
export function mostriSconfitti(s: GameState): string {
  return s.player2 ? `MOSTRI  1UP ${s.player.mostri}   2UP ${s.player2.mostri}` : `MOSTRI SCONFITTI ${s.player.mostri}`;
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

/** Avanzamento dello scorrimento fra due schemi, 0 → 1, che parte e arriva piano (SR-SCROLL). */
export function scrollProgress(t: number): number {
  const k = Math.max(0, Math.min(1, t / T.SCROLL));
  return k * k * (3 - 2 * k);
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
