/**
 * Simulazione a passo fisso (60 Hz), interamente intera e deterministica dato seed + input.
 * Nessun import da render/ o audio/ (SR-ARC-01): gli effetti sonori escono come eventi.
 */
import {
  BUBBLE_DECEL, BUBBLE_V0, BUBBLE_V0_LONG, CENTER_X, COLS, ENT, FIELD_H, FLOAT_V, FLY_MAX_Y,
  GRAVITY, ROWS,
  HOP_V, HOP_V_ACQUA, JUMP_V, JUMP_V_ACQUA, MAX_BUBBLES, MAX_FALL, MAX_LIVES, MAX_POWERUPS, POWER_KINDS, BOUNCER_V, SEED_V,
  JUMP_BUFFER, KNOCK_TICKS, KNOCK_VX, KNOCK_VY, MAX_ENEMIES, SHIELD_MAX, SHIELD_RADIUS, SHIELD_START,
  RAMP_MAX, RAMP_STEP, SHIELD_TICKS, START_LIVES, STORM_V, STUN_TICKS, SUB, T, TILE, TOP_Y,
  WATER_DROPS, WATER_FREE, WATER_LIFE, WATER_MAX, WATER_RISE, WATER_VX, WATER_DRAG,
  WALK, WALK_FAST, WALL_L,
  WALL_R, SERIE_PREMIO, SERIE_MAX, VITA_PRIMA, VITA_PASSO, MOSTRI_SOGLIA, MOSTRI_BASTONE, LAMPO_PREMIO_1, LAMPO_PREMIO_2,
  TORTE, TORTA_VALUE, SPINTA_V, GHIACCIO_ACC, GHIACCIO_ATTRITO, FRIABILE_COLPI, PELOSETTO_COLPI, PELOSETTO_ARRETRA,
  BOLLA_LEGGERA_V, VENTO_PRIMA, VENTO_RAFFICA, VENTO_CICLO, VENTO_V, SPIRITO_VX, SPIRITO_VX_CASO, SPIRITO_VY,
  type Guardiano, GUARDIANO_VITA, GUARDIANO_V, GUARDIANO_SPARO, GUARDIANO_NASCITA, GUARDIANO_Y_MIN, GUARDIANO_Y_MAX, GUARDIANO_FUGA,
  GUARDIANO_MOSTRI_MAX, GUARDIANO_PREMIO, LUCE_V, LUCE_VITA, LUCI_MAX, SAETTA_V,
  FULMINE_OGNI, FULMINI_MAX, FULMINE_QUOTA_MIN, FULMINE_QUOTA_RIGHE, FULMINE_VAGA,
  type Body, type Bubble, type Enemy, type EnemyKind, type Facing, type GameState, type Input,
  type Dev, type Door, type ItemKind, type ParsedLevel, type Player, type PowerKind, type Powers, type SfxName,
  type Variant, VARIANTS, type Demo, type VoceMenu, DEMO_DURATA, DEMO_FINE, MENU_ATTESA,
} from './types';
import { pilota, schemiDemo } from './demo';
import { FAMILIES, generate, generateLevel, type Family } from './generator';
import { LEVELS, blockAt, friabileAt, parseLevel, parseRooms, solidAt, standableSpots, type LevelDef, gridMostri } from './levels';
import { PALESTRE } from './palestra';
import { CAMPAGNA, PARTI_CAMPAGNA } from './campaign';
import { randInt } from './rng';
import { bonusPoint, reachability } from './reach';

export const NO_INPUT: Readonly<Input> = { left: false, right: false, jump: false, fire: false, shield: false };

interface EnemySpec {
  speed: number;
  angrySpeed: number;
  item: ItemKind;
  value: number;
  /** Ignora la gravità (spawn valido anche senza appoggio). */
  flies: boolean;
}

/** Tabella esaustiva: un tipo nemico senza voce non compila (SSR-ENM-02). */
export const ENEMY_SPEC: Readonly<Record<EnemyKind, EnemySpec>> = {
  walker: { speed: 12, angrySpeed: 20, item: 'mela', value: 500, flies: false },
  flier: { speed: 10, angrySpeed: 18, item: 'stella', value: 700, flies: true },
  hopper: { speed: 14, angrySpeed: 22, item: 'diamante', value: 1000, flies: false },
  spitter: { speed: 8, angrySpeed: 14, item: 'mela', value: 800, flies: false },
  bouncer: { speed: 12, angrySpeed: 20, item: 'stella', value: 1200, flies: false },
  ghost: { speed: 8, angrySpeed: 14, item: 'diamante', value: 1500, flies: true },
  popper: { speed: 12, angrySpeed: 20, item: 'stella', value: 900, flies: false },
  // il Quadrotto è il mostro dell'omaggio d'apertura: lento, non salta mai (SR-CUBO)
  cubo: { speed: 10, angrySpeed: 18, item: 'mela', value: 500, flies: false },
  // nuota nell'acqua vera senza gravità e ogni tanto guizza fuori (SR-GUIZZO)
  guizzo: { speed: 14, angrySpeed: 22, item: 'diamante', value: 1000, flies: true },
  // la balena dell'originale, vestita da pipistrello: calmo e piatto, poi impazzisce (SR-PIPI)
  pipistrello: { speed: 16, angrySpeed: 22, item: 'stella', value: 1200, flies: true },
  // Pelosetto (SR-PELOSETTO): cammina come la Molla, ma ci vogliono tre bolle per imbollarlo
  pelosetto: { speed: 12, angrySpeed: 20, item: 'diamante', value: 1500, flies: false },
};

/** Valore di una pannocchia nata da una bolla a fine schema (SR-RACCOLTO). */
export const PANNOCCHIA_VALUE = 500;

/** Vero se il centro del corpo è sotto il pelo dell'acqua vera dello schema (SR-ACQUA). */
export function inAcqua(level: ParsedLevel, b: { y: number }): boolean {
  return level.acqua !== null && b.y + ENT / 2 > level.acqua * TILE;
}

/** Ogni quanti tick il Quadrotto valuta se inseguire la rana (SR-CUBO-CHASE). */
export const CUBO_CHASE_EVERY = 90;

/** Punti per ogni bolla rotta e per ogni rimbalzo su una bolla (SR-SCORE-10). */
export const BUBBLE_POINTS = 10;

/** Punti per nemico in una catena di k nemici: 1000·2^(k-1), max 64000 (SSR-BUB-04). */
export function chainValue(k: number): number {
  return Math.min(1000 * 2 ** Math.max(0, k - 1), 64000);
}

interface PowerSpec {
  /** Peso nell'estrazione casuale. */
  weight: number;
  label: string;
}

/** Tabella esaustiva dei power-up (SSR-PWR-01). */
export const POWER_SPEC: Readonly<Record<PowerKind, PowerSpec>> = {
  scarpe: { weight: 3, label: 'VELOCE!' },
  gittata: { weight: 3, label: 'GITTATA!' },
  raffica: { weight: 3, label: 'RAFFICA!' },
  clessidra: { weight: 2, label: 'STOP!' },
  bomba: { weight: 1, label: 'BOOM!' },
  cuore: { weight: 1, label: '+1 VITA!' },
  scudo: { weight: 2, label: 'SCUDO+!' },
  // raro: a fine schema piovono torte (SR-BASTONE)
  bastone: { weight: 1, label: 'BASTONE!' },
};

const NO_POWERS: Readonly<Powers> = { speed: false, range: false, rapid: false, shield: false };

/** Insieme di livelli disegnati a mano della variante (la casuale non ne ha). */
export function levelSet(variant: Variant): readonly LevelDef[] {
  return variant === 'random' ? LEVELS : CAMPAGNA;
}

function parsedLevel(variant: Variant, idx: number): ParsedLevel {
  const def = levelSet(variant)[idx];
  if (!def) throw new RangeError(`livello ${idx} inesistente`);
  return parseLevel(def);
}

function newPlayer(level: ParsedLevel): Player {
  return {
    x: level.player.col * TILE,
    y: level.player.row * TILE,
    vx: 0, vy: 0, grounded: false,
    facing: 1, lives: START_LIVES, invuln: 0, dead: 0, fireCd: 0, anim: 0,
    powers: { ...NO_POWERS },
    shields: SHIELD_START, shieldTicks: 0, jumpBuf: 0, bubbleGrace: 0, waterFree: 0,
    serie: 0, mostri: 0, mortoQui: false, spinta: 0, spintaVx: 0, piange: 0,
  };
}

export function createGame(seed: number): GameState {
  const level = parsedLevel('classic', 0);
  return {
    mode: 'title', variant: 'classic', menu: 'classic', randSeed: 0, modeTimer: 0, levelIndex: 0, loop: 0, level,
    levelTick: 0, hurry: false, score: 0, hiScore: 0, bastone: false, natale: false, crepe: {},
    player: newPlayer(level), player2: null, score2: 0, titolo: 'attesa', menuVoce: 0, demo: null, demoConta: 0, guardiano: null, luci: [], saette: [], allow2P: false,
    enemies: [], bubbles: [], items: [], seeds: [], powerups: [], waterBubbles: [], water: [],
    room: 0, rooms: [], transit: null, scroll: null,
    freeze: 0, popups: [], storm: null,
    rng: seed | 0, nextId: 1,
    prevInput: { ...NO_INPUT }, prevInput2: { ...NO_INPUT }, events: [], tick: 0,
    dev: { enabled: false, panel: false, godMode: false, used: false, forced: null, select: false, cursor: 0, parte: null },
  };
}

/** Il record non registra le partite toccate dai comandi di sviluppo (SSR-DEV-06). */
function recordScore(s: GameState): void {
  if (!s.dev.used) s.hiScore = Math.max(s.hiScore, s.score, s.score2);
}

// ---------------------------------------------------------------- due giocatori (SR-2P)

/** I giocatori della partita: il primo sempre, il secondo in cooperativa. */
export function players(s: GameState): Player[] {
  return s.player2 ? [s.player, s.player2] : [s.player];
}

/** In gioco: vivo e con vite. Chi non lo è non attira i nemici e non raccoglie nulla. */
function inGioco(p: Player): boolean {
  return p.dead === 0 && p.lives > 0;
}

/** Fuori partita: vite finite e animazione di morte conclusa. Può rientrare con una vita in prestito. */
export function isOut(p: Player): boolean {
  return p.lives <= 0 && p.dead === 0;
}

function addScore(s: GameState, p: Player, n: number): void {
  const prima = p === s.player2 ? s.score2 : s.score;
  if (p === s.player2) s.score2 += n;
  else s.score += n;
  vitaDaiPunti(s, p, prima, prima + n);
}

/** Quante soglie di vita extra ha passato un punteggio: 50.000, 150.000, 300.000, 450.000… (SR-VITE-PUNTI). */
export function soglieVita(punti: number): number {
  return punti < VITA_PRIMA ? 0 : 1 + Math.floor(punti / VITA_PASSO);
}

/** Vita extra a ogni soglia passata, fino a MAX_LIVES, con la scritta sopra la rana. Non nella palestra. */
function vitaDaiPunti(s: GameState, p: Player, prima: number, dopo: number): void {
  const nuove = soglieVita(dopo) - soglieVita(prima);
  if (nuove <= 0 || s.level.palestra || p.lives <= 0) return;
  p.lives = Math.min(MAX_LIVES, p.lives + nuove);
  popup(s, p.x - 12 * SUB, p.y - 14 * SUB, 'VITA EXTRA!', T.POPUP_PREMI);
  emit(s, 'serie');
}

/**
 * Il giocatore in gioco più vicino, a cui puntano nemici e tempesta (a pari distanza il primo).
 * Se nessuno è in gioco, il primo: chi lo usa controlla comunque se è in gioco.
 */
function bersaglio(s: GameState, at: { x: number; y: number }): Player {
  let best: Player | null = null;
  let dist = Infinity;
  for (const p of players(s)) {
    if (!inGioco(p)) continue;
    const d = Math.abs(p.x - at.x) + Math.abs(p.y - at.y);
    if (d < dist) {
      dist = d;
      best = p;
    }
  }
  return best ?? s.player;
}

function emit(s: GameState, e: SfxName): void {
  if (!s.events.includes(e)) s.events.push(e);
}

function popup(s: GameState, x: number, y: number, text: string, ttl: number = T.POPUP, fisso = false): void {
  s.popups.push({ x, y, text, ttl, ...(fisso ? { fisso } : {}) });
}

function makeEnemy(s: GameState, kind: EnemyKind, x: number, y: number, angry: boolean): Enemy {
  const spec = ENEMY_SPEC[kind];
  const spd = angry ? spec.angrySpeed : spec.speed;
  const facing: Facing = randInt(s, 2) === 0 ? 1 : -1;
  const timer = kind === 'hopper' ? 30 + randInt(s, 30)
    : kind === 'spitter' ? 60 + randInt(s, 60)
      : kind === 'ghost' ? T.GHOST_ON + randInt(s, 60)
        : kind === 'guizzo' ? T.GUIZZO_SALTO + randInt(s, 90)
          : kind === 'pipistrello' ? T.PIPI_CALMO : 0;
  return {
    id: s.nextId++, kind, x, y, facing, angry,
    vx: facing * spd, vy: kind === 'flier' ? spd : 0,
    grounded: false, timer, phased: false, knock: 0, knockVx: 0, knockVy: 0, stun: 0, asleep: 0,
  };
}

export function startGame(s: GameState, variant: Variant = 'classic', giocatori: 1 | 2 = 1): void {
  s.demo = null;
  s.titolo = 'attesa';
  s.score = 0;
  s.score2 = 0;
  s.loop = 0;
  s.dev.used = false;
  s.variant = variant;
  s.randSeed = randInt(s, 0x7fffffff);
  s.player.lives = START_LIVES;
  s.player2 = giocatori === 2 ? newPlayer(s.level) : null;
  loadLevel(s, 0);
  for (const p of players(s)) {
    p.lives = START_LIVES;
    p.powers = { ...NO_POWERS };
    p.serie = 0;
    p.mostri = 0;
  }
  emit(s, 'partita');
}

/** Nel giro 2+ della classica, o dallo schema 13 della casuale, i nemici partono arrabbiati. */
function startsAngry(s: GameState): boolean {
  return s.variant === 'random' ? s.levelIndex >= 12 : s.loop > 0;
}

export function loadLevel(s: GameState, idx: number): void {
  const forced = s.dev.enabled ? s.dev.forced : null;
  const def = s.variant !== 'random' ? levelSet(s.variant)[idx] : undefined;
  if (s.variant !== 'random' && !def) throw new RangeError(`livello ${idx} inesistente`);
  const casuale = (lv: ParsedLevel): ParsedLevel => ({ ...lv, notte: idx % 5 === 4 }); // nella casuale, notte ogni cinque schemi
  const stanze = def ? parseRooms(def)
    : [casuale(forced ? generate(s.randSeed, idx, { family: forced.family as Family, ...(forced.letter ? { letter: forced.letter } : {}) }).level
      : generateLevel(s.randSeed, idx))];
  s.levelIndex = idx;
  s.bastone = false;
  s.crepe = {};
  for (const p of players(s)) {
    p.mortoQui = false;
    p.spinta = 0;
    p.piange = 0;
  }
  startRooms(s, stanze);
  if (ghiaccio(s)) popup(s, CENTER_X, 100 * SUB, 'SI SCIVOLA!', T.POPUP_PREMI, true);
}

/** Nemici di una stanza: entrano dall'alto e si posano, inerti per la fase d'ingresso. */
function spawnEnemies(s: GameState, level: ParsedLevel): Enemy[] {
  return level.enemies.map((sp) => {
    const e = makeEnemy(s, sp.kind, sp.col * TILE, sp.row * TILE, startsAngry(s));
    // di solito si scende di tre righe; negli schemi 'dall'alto' si cade dal soffitto
    e.y = level.dallAlto ? TOP_Y : Math.max(TOP_Y, e.y - 3 * TILE);
    e.vy = 0;
    // fase d'ingresso (SR-SETTLE): un secondo nei primi due schemi, poi si parte appena posati
    if (s.levelIndex < 2 || level.palestra) e.asleep = T.SETTLE;
    else if (ENEMY_SPEC[e.kind].flies) e.asleep = T.SETTLE_VOLO;
    else {
      e.asleep = 1; // finisce appena posato
      e.sveglia = true;
    }
    return e;
  });
}

/** Carica uno schema qualsiasi, anche fuori campagna, con tutte le sue stanze (banchi di prova, test). */
export function caricaSchema(s: GameState, def: LevelDef): void {
  startRooms(s, parseRooms(def));
}

/**
 * Avvia uno schema di una o più stanze (SR-ROOMS). Ogni stanza ha il suo contenuto; i nemici delle
 * stanze non ancora visitate compiono la fase d'ingresso quando ci si arriva, perché finché il
 * giocatore è altrove la loro stanza resta ferma.
 */
function startRooms(s: GameState, stanze: ParsedLevel[]): void {
  s.rooms = stanze.map((level) => ({
    level, enemies: spawnEnemies(s, level), bubbles: [], items: [], powerups: [], seeds: [], waterBubbles: [], water: [],
  }));
  s.room = 0;
  loadRoom(s, 0);
  s.transit = null;
  s.scroll = null;
  s.freeze = 0;
  s.popups = [];
  s.storm = null;
  s.guardiano = stanze[0]?.guardiano ? nuovoGuardiano() : null;
  s.luci = [];
  s.saette = [];
  s.levelTick = 0;
  s.hurry = false;
  for (const p of players(s)) {
    if (isOut(p)) continue;
    respawn(s, p);
    p.invuln = 0;
  }
  s.mode = 'intro';
  s.modeTimer = T.INTRO;
}

/** Salva la stanza corrente: da qui in poi è congelata. */
function stashRoom(s: GameState): void {
  s.rooms[s.room] = {
    level: s.level, enemies: s.enemies, bubbles: s.bubbles, items: s.items, powerups: s.powerups,
    seeds: s.seeds, waterBubbles: s.waterBubbles, water: s.water,
  };
}

function loadRoom(s: GameState, i: number): void {
  const r = s.rooms[i];
  if (!r) throw new RangeError(`stanza ${i} inesistente`);
  s.room = i;
  s.level = r.level;
  s.enemies = r.enemies;
  s.bubbles = r.bubbles;
  s.items = r.items;
  s.powerups = r.powerups;
  s.seeds = r.seeds;
  s.waterBubbles = r.waterBubbles;
  s.water = r.water;
}

/**
 * Passa per una porta: attraversano i giocatori, il resto resta nella stanza lasciata. In due si passa
 * insieme: il compagno segue chi ha aperto la porta, così nessuno resta in una stanza congelata (SR-2P).
 */
function enterRoom(s: GameState, d: Door): void {
  const da = s.room;
  stashRoom(s);
  loadRoom(s, d.to);
  const arrivo = s.level.doors.find((x) => x.side !== d.side && x.to === da);
  if (!arrivo) throw new Error(`stanza ${d.to + 1}: manca la porta di ritorno`);
  for (const p of players(s)) {
    if (isOut(p)) continue;
    p.x = arrivo.side === 'sx' ? WALL_L : WALL_R;
    p.y = (arrivo.row + 3) * TILE - ENT;
    p.vx = 0;
    p.vy = 0;
    p.grounded = true;
    p.facing = arrivo.side === 'sx' ? 1 : -1;
  }
  s.storm = null; // la tempesta, se è ora, ricompare nella stanza nuova
  s.popups = [];
  s.transit = { dir: d.side === 'dx' ? 1 : -1, t: T.DOOR };
  emit(s, 'door');
}

/** Il giocatore in piedi sul davanzale di una porta che spinge verso il muro la attraversa. */
function doorCheck(s: GameState, p: Player, input: Input): void {
  if (p.dead > 0 || !p.grounded) return;
  for (const d of s.level.doors) {
    const spinge = d.side === 'sx' ? input.left && p.x <= WALL_L : input.right && p.x >= WALL_R;
    if (spinge && p.y + ENT === (d.row + 3) * TILE) {
      enterRoom(s, d);
      return;
    }
  }
}

/** Lo schema è finito solo quando tutte le stanze sono vuote, non solo quella corrente. */
function tuttoVuoto(s: GameState): boolean {
  if (s.enemies.length > 0 || s.bubbles.some((b) => b.trapped) || s.guardiano !== null) return false;
  return s.rooms.every((r, i) => i === s.room || (r.enemies.length === 0 && !r.bubbles.some((b) => b.trapped)));
}

/**
 * Partenza del secondo giocatore: speculare al primo, come nei cabinati, se lo schema lì è uguale;
 * altrimenti dallo stesso punto del primo, che è certo raggiungibile e sicuro.
 */
export function spawnOf(s: GameState, p: Player): { x: number; y: number } {
  const { col, row } = s.level.player;
  const base = { x: col * TILE, y: row * TILE };
  if (p !== s.player2) return base;
  // lo schema può dire dove nasce la seconda rana (SR-P2)
  if (s.level.player2) return { x: s.level.player2.col * TILE, y: s.level.player2.row * TILE };
  const mcol = COLS - 2 - col;
  for (let r = Math.max(0, row - 1); r <= Math.min(ROWS - 1, row + 2); r++) {
    const riga = s.level.grid[r] ?? '';
    for (let k = 0; k < 2; k++) if (riga.charAt(col + k) !== riga.charAt(mcol + 1 - k)) return base;
  }
  return { x: mcol * TILE, y: base.y };
}

function respawn(s: GameState, p: Player): void {
  const at = spawnOf(s, p);
  p.x = at.x;
  p.y = at.y;
  p.vx = 0;
  p.vy = 0;
  p.grounded = false;
  p.facing = p === s.player2 ? -1 : 1;
  p.dead = 0;
  p.fireCd = 0;
  p.jumpBuf = 0;
  p.bubbleGrace = 0;
  p.shieldTicks = 0;
  p.shields = Math.max(p.shields, SHIELD_START);
  p.invuln = T.INVULN;
}

// ---------------------------------------------------------------- fisica

/**
 * Atterraggio (SR-ONEWAY, regola 3): ci si posa su una pila o su un ripiano, di qualunque altezza e
 * tipo, solo se scendendo sopra c'è spazio per tutto il corpo. Serve (a) un tassello sotto almeno un
 * piede e (b) nessun tassello nelle due righe sopra, su tutte le colonne occupate dal corpo.
 * Così non ci si ferma a metà di una massa, né con mezzo corpo dentro un blocco accanto.
 */
/** Un tassello sotto almeno un piede, senza chiedere spazio sopra: per chi è già appoggiato. */
function supportAt(grid: readonly string[], x: number, row: number): boolean {
  const cl = Math.floor((x + 3 * SUB) / TILE);
  const cr = Math.floor((x + 12 * SUB) / TILE);
  return solidAt(grid, cl, row) || solidAt(grid, cr, row);
}

/**
 * Dove ci si posa scendendo sulla riga `row` (SR-ONEWAY, regola 3, v1.29): la x stessa se sopra c'è
 * spazio; altrimenti la x più vicina, entro ATTERRA_SPOSTA, in cui il corpo sta libero e un piede
 * resta sul tassello; null se non c'è (allora si attraversa, come in una massa). Sulle scale a
 * gradini che si toccano d'angolo (Zigzag) il corpo che sfiora il gradino di sopra non ci cade più
 * attraverso: atterra e viene scostato di quel tanto che basta (SSR-ONE-07).
 */
const ATTERRA_SPOSTA = 12 * SUB;

function landingX(grid: readonly string[], x: number, row: number, vx: number): number | null {
  if (!supportAt(grid, x, row)) return null;
  if (spaceAbove(grid, x, row)) return x;
  const prima = vx < 0 ? -1 : 1;
  for (let d = SUB; d <= ATTERRA_SPOSTA; d += SUB) {
    for (const verso of [prima, -prima]) {
      const nx = x + verso * d;
      if (nx < WALL_L || nx > WALL_R) continue;
      if (supportAt(grid, nx, row) && spaceAbove(grid, nx, row, SUB, SUB + 1)) return nx;
    }
  }
  return null;
}

/** Le due righe sopra la superficie sono libere su tutta la larghezza del corpo (meno i margini). */
function spaceAbove(grid: readonly string[], x: number, row: number, sx = 2 * SUB, dx = 3 * SUB): boolean {
  // margini: quelli dei piedi per chi scende dritto; chi viene scostato invece finisce del tutto fuori
  const c0 = Math.floor((x + sx) / TILE);
  const c1 = Math.floor((x + ENT - dx) / TILE);
  for (let c = c0; c <= c1; c++) {
    if (solidAt(grid, c, row - 1) || solidAt(grid, c, row - 2)) return false;
  }
  return true;
}

/**
 * Piattaforme monodirezionali: si atterra solo scendendo e attraversando il bordo superiore
 * del tile in questo tick (SSR-PHY-01..03). MAX_FALL < TILE garantisce l'assenza di tunneling.
 * Uscendo dal fondo si rientra dall'alto (SSR-PHY-04).
 */
/**
 * Aggancio dei mostri: chi è sprofondato di non più di 3 px in una superficie (lo stesso margine
 * che il movimento laterale concede ai piedi) ci viene rimesso sopra invece di attraversarla.
 * Solo per i mostri: la rana conserva la sua scala dei salti (SSR-GYM-02, RISK-76).
 */
const AGGANCIO = 3 * SUB;

function moveVertical(b: Body, grid: readonly string[], aggancio = 0): void {
  const prevBottom = b.y + ENT;
  let ny = b.y + b.vy;
  // chi era già appoggiato su questa stessa superficie ci resta: la regola dello spazio vale per
  // l'atterraggio in discesa, non per chi cammina sotto una sporgenza (SR-ONEWAY, regola 3)
  const giaAppoggiato = b.grounded;
  b.grounded = false;
  if (b.vy >= 0) {
    const newBottom = ny + ENT;
    const row = Math.floor(newBottom / TILE);
    const top = row * TILE;
    // sopra il soffitto (rientro dal fondo) non ci si posa: il corpo sarebbe fuori dallo schermo e
    // ci camminerebbe invisibile; si scende attraverso la riga del soffitto (SR-WRAP, v1.29)
    if (row > 0 && prevBottom <= top + aggancio && newBottom >= top) {
      const nx = giaAppoggiato && prevBottom === top
        ? (supportAt(grid, b.x, row) ? b.x : null)
        : landingX(grid, b.x, row, b.vx);
      if (nx !== null) {
        b.x = nx;
        ny = top - ENT;
        b.vy = 0;
        b.grounded = true;
      }
    }
  } else {
    // salendo nulla ferma la testa, blocchi compresi: nel genere si sale attraverso tutto (SR-ONEWAY);
    // solo la roccia friabile è piena anche da sotto (SR-FRIABILE)
    const rTesta = Math.floor(ny / TILE);
    if (rTesta < Math.floor(b.y / TILE) || ny % TILE === 0) {
      const c0 = Math.floor((b.x + 2 * SUB) / TILE);
      const c1 = Math.floor((b.x + ENT - 3 * SUB) / TILE);
      for (let c = c0; c <= c1; c++) {
        if (friabileAt(grid, c, rTesta)) {
          ny = (rTesta + 1) * TILE;
          b.vy = 0;
          break;
        }
      }
    }
    if (ny < TOP_Y) {
      ny = TOP_Y;
      b.vy = 0;
    }
  }
  b.y = ny;
  if (b.y >= FIELD_H) b.y -= FIELD_H + ENT;
}

/**
 * Ritorna true se l'entità ha toccato un muro laterale o un blocco pieno (SSR-PHY-05, SSR-BLK-01).
 * In aria i ripiani `#` si attraversano di lato (SR-ONEWAY, regola 2); chi è appoggiato invece non ci
 * entra col corpo: un ripiano all'altezza del corpo lo ferma come un blocco (regola 4, v1.22). Così chi
 * sta in piedi non è mai dentro un tassello, come già assume il modello di raggiungibilità; sulle
 * scale (Zigzag) si sale saltando, non sprofondando nel gradino di sopra.
 */
function moveHorizontal(b: Body, grid: readonly string[]): boolean {
  b.x += b.vx;
  if (b.x < WALL_L) {
    b.x = WALL_L;
    return true;
  }
  if (b.x > WALL_R) {
    b.x = WALL_R;
    return true;
  }
  if (b.vx === 0) return false;
  // righe occupate, con un margine sopra e sotto per non incastrarsi stando in piedi su un blocco
  const rTop = Math.floor((b.y + 2 * SUB) / TILE);
  const rBot = Math.floor((b.y + ENT - 3 * SUB) / TILE);
  const ferma = b.grounded ? solidAt : blockAt;
  if (b.vx > 0) {
    const col = Math.floor((b.x + ENT - SUB) / TILE);
    for (let r = rTop; r <= rBot; r++) {
      if (ferma(grid, col, r)) {
        b.x = col * TILE - ENT + SUB;
        return true;
      }
    }
  } else {
    const col = Math.floor(b.x / TILE);
    for (let r = rTop; r <= rBot; r++) {
      if (ferma(grid, col, r)) {
        b.x = (col + 1) * TILE;
        return true;
      }
    }
  }
  return false;
}

function moveBody(b: Body, grid: readonly string[], aggancio = 0): boolean {
  b.vy = Math.min(b.vy + GRAVITY, MAX_FALL);
  moveVertical(b, grid, aggancio);
  return moveHorizontal(b, grid);
}

function overlap(a: { x: number; y: number }, b: { x: number; y: number }, inset: number): boolean {
  const lim = ENT - 2 * inset;
  return Math.abs(a.x - b.x) < lim && Math.abs(a.y - b.y) < lim;
}

function clampX(x: number): number {
  return Math.max(WALL_L, Math.min(WALL_R, x));
}

// ---------------------------------------------------------------- giocatore

function killPlayer(s: GameState, p: Player): void {
  p.dead = T.DEATH;
  p.lives -= 1;
  // la serie senza morire si interrompe (SR-SERIE)
  p.serie = 0;
  p.mortoQui = true;
  p.spinta = 0;
  p.piange = 0;
  p.vx = 0;
  p.vy = 0;
  p.powers = { ...NO_POWERS };
  s.storm = null;
  s.seeds = [];
  s.freeze = 0;
  s.levelTick = 0;
  s.hurry = false;
  emit(s, 'death');
}

function updatePlayer(s: GameState, p: Player, input: Input, pressedJump: boolean, pressedFire: boolean): void {
  if (isOut(p)) return;
  if (p.dead > 0) {
    p.dead -= 1;
    if (p.dead === 0) {
      if (p.lives > 0) respawn(s, p);
      else if (players(s).every(isOut)) {
        // la partita finisce quando sono fuori tutti, non il primo che resta senza vite
        s.mode = 'gameover';
        s.modeTimer = T.GAMEOVER;
        recordScore(s);
      }
    }
    return;
  }
  if (p.invuln > 0) p.invuln -= 1;
  if (p.fireCd > 0) p.fireCd -= 1;
  if (p.bubbleGrace > 0) p.bubbleGrace -= 1;
  if (p.shieldTicks > 0) p.shieldTicks -= 1;
  if (pressedJump) p.jumpBuf = JUMP_BUFFER;
  else if (p.jumpBuf > 0) p.jumpBuf -= 1;
  const walk = p.powers.speed ? WALK_FAST : WALK;
  if (p.piange > 0) p.piange -= 1;
  if (p.spinta > 0) {
    // spinto dalla bolla del compagno (SR-SPINTA): per un attimo i tasti di lato non contano
    p.spinta -= 1;
    p.vx = p.spintaVx;
  } else {
    const verso = (input.right ? walk : 0) - (input.left ? walk : 0);
    if (verso > 0) p.facing = 1;
    else if (verso < 0) p.facing = -1;
    if (ghiaccio(s) && p.grounded) {
      // sul ghiaccio si prende velocità piano e si scivola a lungo (SR-GHIACCIO)
      const passo = verso !== 0 ? GHIACCIO_ACC : GHIACCIO_ATTRITO;
      p.vx = p.vx < verso ? Math.min(verso, p.vx + passo) : Math.max(verso, p.vx - passo);
    } else p.vx = verso;
  }
  if (p.jumpBuf > 0 && p.grounded) {
    p.vy = inAcqua(s.level, p) ? JUMP_V_ACQUA : JUMP_V; // nell'acqua vera si salta più basso (SR-ACQUA)
    p.jumpBuf = 0;
    emit(s, 'jump');
  }
  if (pressedFire && p.fireCd === 0 && s.bubbles.length < MAX_BUBBLES) {
    s.bubbles.push({
      id: s.nextId++,
      x: clampX(p.x + p.facing * 6 * SUB),
      y: p.y,
      vx: p.facing * (p.powers.range ? BUBBLE_V0_LONG : BUBBLE_V0),
      phase: 'shot',
      age: 0,
      trapped: null,
      squash: 0,
      ...(s.player2 ? { di: p === s.player2 ? 2 as const : 1 as const } : {}),
    });
    p.fireCd = p.powers.rapid ? T.FIRE_CD_RAPID : T.FIRE_CD;
    emit(s, 'shoot');
  }
  const xPrima = p.x;
  moveBody(p, s.level.grid);
  if (p.x === xPrima) p.vx = 0; // contro un muro la scivolata si ferma
  if (p.grounded && p.vx !== 0) p.anim += 1;
}

// ---------------------------------------------------------------- bolle

function trapLimit(b: Bubble): number {
  if (b.trapped?.kind === 'popper') return T.TRAP_TIME_POPPER;
  return b.trapped?.angry ? T.TRAP_TIME_ANGRY : T.TRAP_TIME;
}

function updateBubbles(s: GameState): void {
  if (s.level.vento && s.levelTick >= VENTO_PRIMA && (s.levelTick - VENTO_PRIMA) % VENTO_CICLO === 0) emit(s, 'vento');
  for (const b of s.bubbles) {
    b.age += 1;
    if (b.squash > 0) b.squash -= 1;
    if (b.phase === 'shot') {
      const xPrima = b.x;
      const dentro = muroPerBolla(s, xPrima, b.y);
      b.x += b.vx;
      if (b.x <= WALL_L || b.x >= WALL_R) {
        b.x = clampX(b.x);
        b.vx = 0;
      }
      b.vx = b.vx > 0 ? Math.max(0, b.vx - BUBBLE_DECEL) : Math.min(0, b.vx + BUBBLE_DECEL);
      if (b.trapped === null && bollaSullaRoccia(s, b)) continue;
      // un tassello pieno davanti ferma la bolla sparata (SR-BOLLE-MURI)
      if (!dentro && muroPerBolla(s, b.x, b.y)) {
        b.x = xPrima;
        b.vx = 0;
      }
      // si imbolla solo fuori dall'acqua: la bolla sparata nell'acqua non cattura (SR-ACQUA)
      if (b.trapped === null && !inAcqua(s.level, b)) {
        const idx = s.enemies.findIndex((e) => !e.phased && !inAcqua(s.level, e) && overlap(e, b, 2 * SUB));
        const e = s.enemies[idx];
        if (e && e.kind === 'pelosetto' && (e.colpi ?? 0) < PELOSETTO_COLPI - 1) {
          // il Pelosetto regge le prime bolle: arretra un poco e la bolla scoppia (SR-PELOSETTO)
          e.colpi = (e.colpi ?? 0) + 1;
          e.knock = 8;
          e.knockVx = (b.vx >= 0 ? 1 : -1) * PELOSETTO_ARRETRA;
          e.knockVy = 0;
          s.bubbles = s.bubbles.filter((x) => x !== b);
          emit(s, 'pop');
          continue;
        }
        if (e) {
          s.enemies.splice(idx, 1);
          b.trapped = { kind: e.kind, angry: e.angry };
          if (e.kind === 'pelosetto') b.leggera = true;
          b.x = clampX(e.x);
          b.y = Math.max(TOP_Y, e.y);
          b.vx = 0;
          b.age = 0;
          emit(s, 'trap');
        }
      }
      if (b.trapped === null && b.di !== undefined && bollaSulCompagno(s, b)) continue;
      if (Math.abs(b.vx) <= 8) b.phase = 'float';
    } else if (raffica(s)) {
      // la raffica spinge in alto tutte le bolle: escono dalle aperture del soffitto e rientrano da
      // quelle del pavimento, ma la roccia le ferma come sempre (SR-VENTO)
      bollaSale(s, b, VENTO_V, true, (b.age >> 3) & 1 ? 3 : -3);
    } else if (s.level.acqua !== null && b.y >= s.level.acqua * TILE - ENT / 2) {
      // nell'acqua la bolla risale fino al pelo e lì resta a galla, senza andare al soffitto (SR-ACQUA)
      b.y = Math.max(s.level.acqua * TILE - ENT / 2, b.y - FLOAT_V);
      b.x = clampX(b.x + ((b.age >> 4) & 1 ? 2 : -2));
    } else if (b.quota !== undefined && (b.vaga !== undefined || b.y <= b.quota)) {
      // la bolla fulmine, arrivata alla sua quota, vaga per tutto il campo (SR-GUARDIANO): va di lato,
      // a un muro o a un ripiano torna indietro e sceglie un'altra quota, verso cui sale o scende piano
      b.vaga ??= randInt(s, 2) === 0 ? 1 : -1;
      const nx = b.x + b.vaga * FULMINE_VAGA;
      if (nx !== clampX(nx) || muroPerBolla(s, nx, b.y)) {
        b.vaga = -b.vaga as 1 | -1;
        b.quota = (FULMINE_QUOTA_MIN + randInt(s, FULMINE_QUOTA_RIGHE)) * TILE;
      } else {
        b.x = nx;
      }
      if (b.y !== b.quota) {
        const ny = b.y + Math.sign(b.quota - b.y) * Math.min(FULMINE_VAGA, Math.abs(b.quota - b.y));
        if (muroPerBolla(s, b.x, ny)) b.quota = b.y;
        else b.y = ny;
      }
    } else if (b.y !== TOP_Y) {
      const sale = b.leggera ? BOLLA_LEGGERA_V : FLOAT_V;
      // la roccia friabile: le bolle vuote che ci arrivano sotto la colpiscono e scoppiano (SR-FRIABILE)
      if (b.trapped === null) {
        const prima = b.y;
        b.y -= sale;
        if (bollaSullaRoccia(s, b)) continue;
        b.y = prima;
      }
      // i tasselli pieni le fermano e le fanno scivolare verso un varco (SR-BOLLE-MURI); nella grotta
      // chi è già nell'apertura del soffitto finisce di uscire (SR-VENTO)
      bollaSale(s, b, sale, s.level.vento && b.y < TOP_Y - 2 * SUB, (b.age >> 4) & 1 ? 2 : -2);
    } else if (b.x !== CENTER_X) {
      const nx = b.x < CENTER_X ? Math.min(CENTER_X, b.x + 4) : Math.max(CENTER_X, b.x - 4);
      if (muroPerBolla(s, b.x, b.y) || !muroPerBolla(s, nx, b.y)) b.x = nx;
    }
  }
  // separazione orizzontale fra bolle fluttuanti (ordine stabile per id); le bolle fulmine che vagano
  // non si spingono: passano oltre, così non si ammucchiano (SR-GUARDIANO)
  const fl = s.bubbles.filter((b) => b.phase === 'float' && b.vaga === undefined);
  for (let i = 0; i < fl.length; i++) {
    for (let j = i + 1; j < fl.length; j++) {
      const a = fl[i];
      const c = fl[j];
      if (!a || !c) continue;
      const dx = c.x - a.x;
      if (Math.abs(dx) < 14 * SUB && Math.abs(c.y - a.y) < 14 * SUB) {
        const dir = dx > 0 || (dx === 0 && c.id > a.id) ? 1 : -1;
        // la spinta fra bolle non le infila nei tasselli pieni (SR-BOLLE-MURI)
        const ax = clampX(a.x - dir * 6);
        const cx = clampX(c.x + dir * 6);
        if (!muroPerBolla(s, ax, a.y)) a.x = ax;
        if (!muroPerBolla(s, cx, c.y)) c.x = cx;
      }
    }
  }
  // scadenze: fuga del nemico o bolla vuota che svanisce (SSR-BUB-05)
  for (let i = s.bubbles.length - 1; i >= 0; i--) {
    const b = s.bubbles[i];
    if (!b) continue;
    if (b.trapped) {
      if (b.age >= trapLimit(b)) {
        const e = makeEnemy(s, b.trapped.kind, b.x, b.y, true);
        e.facing = bersaglio(s, e).x >= e.x ? 1 : -1;
        s.enemies.push(e);
        // il Chicco che sfugge si raddoppia, finché c'è posto a schermo (SR-POPPER)
        if (b.trapped.kind === 'popper' && s.enemies.length < MAX_ENEMIES) {
          const gemello = makeEnemy(s, 'popper', clampX(b.x + (e.facing === 1 ? -1 : 1) * 10 * SUB), b.y, true);
          gemello.facing = e.facing === 1 ? -1 : 1;
          gemello.vy = JUMP_V / 2;
          s.enemies.push(gemello);
          emit(s, 'split');
        }
        s.bubbles.splice(i, 1);
        emit(s, 'escape');
      }
    } else if (b.age >= T.BUBBLE_LIFE && !b.fulmine) {
      // le bolle fulmine restano finché qualcuno non le scoppia (SR-GUARDIANO)
      s.bubbles.splice(i, 1);
    }
  }
}

/**
 * Schema ghiacciato (SR-GHIACCIO): a Natale (SR-NATALE) il secondo schema della campagna classica
 * diventa scivoloso per le rane. Non nella palestra né nei livelli casuali.
 */
export function ghiaccio(s: GameState): boolean {
  return s.natale && s.variant === 'classic' && s.levelIndex === 1 && !s.level.palestra;
}

/**
 * Tassello che ferma le bolle (SR-BOLLE-MURI, v1.39): come nel gioco originale ogni tassello pieno,
 * ripiani compresi, le ferma da ogni lato; fuori dal campo ai lati ci sono i muri.
 */
function muroBolla(grid: readonly string[], c: number, r: number): boolean {
  return solidAt(grid, c, r);
}

/** Colonne occupate da una bolla, con un piccolo margine ai lati. */
function colonneBolla(x: number): [number, number] {
  return [Math.floor((x + 3 * SUB) / TILE), Math.floor((x + ENT - 3 * SUB) / TILE)];
}

/** La bolla in (x, y) toccherebbe un tassello pieno? */
export function muroPerBolla(s: GameState, x: number, y: number): boolean {
  const [c0, c1] = colonneBolla(x);
  const r0 = Math.floor((y + 2 * SUB) / TILE);
  const r1 = Math.floor((y + ENT - 2 * SUB) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (muroBolla(s.level.grid, c, r)) return true;
  return false;
}

/**
 * Bolla che sale (SR-BOLLE-MURI, SR-VENTO): i tasselli pieni la fermano; ferma sotto un tassello
 * scivola verso il varco libero più vicino. Con `esce` (raffiche del vento) passa dalle aperture del
 * soffitto e rientra dal fondo, altrimenti si ferma sotto il soffitto. Una bolla nata dentro un
 * tassello (sparata saltando attraverso un ripiano) ne esce senza fermarsi.
 */
function bollaSale(s: GameState, b: Bubble, v: number, esce: boolean, oscilla: number): void {
  const g = s.level.grid;
  const [c0, c1] = colonneBolla(b.x);
  const prima = b.y;
  if (muroPerBolla(s, b.x, prima)) {
    b.y = esce ? prima - v : Math.max(TOP_Y, prima - v);
    if (esce && b.y + ENT < 0) b.y += FIELD_H + ENT;
    return;
  }
  let ny = prima - v;
  let ferma: number | null = null;
  for (let r = Math.floor((prima + 2 * SUB - 1) / TILE); r >= Math.floor((ny + 2 * SUB) / TILE); r--) {
    if (muroBolla(g, c0, r) || muroBolla(g, c1, r)) {
      ferma = r;
      ny = Math.min(prima, (r + 1) * TILE - 2 * SUB);
      break;
    }
  }
  if (!esce) ny = Math.max(TOP_Y, ny);
  b.y = ny;
  if (esce && b.y + ENT < 0) b.y += FIELD_H + ENT;
  let dx = oscilla;
  if (ferma !== null) {
    // cerca il varco largo due colonne più vicino nella riga, a sinistra o a destra, e ci scivola
    let verso = 0;
    for (let k = 1; k <= COLS && verso === 0; k++) {
      if (!muroBolla(g, c0 - k, ferma) && !muroBolla(g, c0 - k + 1, ferma)) verso = -1;
      else if (!muroBolla(g, c1 + k, ferma) && !muroBolla(g, c1 + k - 1, ferma)) verso = 1;
    }
    dx = verso * 12;
  }
  const nx = clampX(b.x + dx);
  if (!muroPerBolla(s, nx, b.y)) b.x = nx;
}

/** C'è una raffica ora? La prima arriva dopo un po', così all'inizio non ci si accorge del vento (SR-VENTO). */
export function raffica(s: GameState): boolean {
  if (!s.level.vento || s.levelTick < VENTO_PRIMA) return false;
  return (s.levelTick - VENTO_PRIMA) % VENTO_CICLO < VENTO_RAFFICA;
}

/** Tassello di roccia friabile toccato dalla bolla: davanti, in volo orizzontale, o sopra, salendo. */
function rocciaToccata(s: GameState, b: Bubble): number | null {
  const g = s.level.grid;
  const cy = Math.floor((b.y + ENT / 2) / TILE);
  const top = Math.floor((b.y + 2 * SUB) / TILE);
  const cx = Math.floor((b.x + ENT / 2) / TILE);
  const lato = b.vx > 0 ? Math.floor((b.x + ENT - SUB) / TILE) : Math.floor((b.x + SUB) / TILE);
  for (const [c, r] of [[lato, cy], [cx, top], [Math.floor((b.x + 3 * SUB) / TILE), top], [Math.floor((b.x + ENT - 3 * SUB) / TILE), top]] as const) {
    if (friabileAt(g, c, r)) return r * COLS + c;
  }
  return null;
}


/**
 * Bolla vuota contro la roccia friabile (SR-FRIABILE): scoppia e la crepa; al terzo colpo la roccia
 * frana e lascia il passaggio. Ritorna true se la bolla è scoppiata.
 */
function bollaSullaRoccia(s: GameState, b: Bubble): boolean {
  const k = rocciaToccata(s, b);
  if (k === null) return false;
  s.bubbles = s.bubbles.filter((x) => x !== b);
  const colpi = (s.crepe[k] ?? 0) + 1;
  if (colpi >= FRIABILE_COLPI) {
    delete s.crepe[k];
    const r = Math.floor(k / COLS);
    const c = k % COLS;
    const grid = [...s.level.grid];
    grid[r] = grid[r]!.slice(0, c) + '.' + grid[r]!.slice(c + 1);
    s.level = { ...s.level, grid };
    emit(s, 'frana');
  } else {
    s.crepe[k] = colpi;
    emit(s, 'crepa');
  }
  return true;
}

/**
 * Bolla soffiata contro il compagno (SR-SPINTA), come nell'originale: se lo prende davanti lo spinge
 * nella sua direzione e lo fa piangere un po'; se lo prende alle spalle scoppia sulla schiena (10 punti
 * a chi la rompe). Ritorna true se la bolla è scoppiata.
 */
function bollaSulCompagno(s: GameState, b: Bubble): boolean {
  if (b.vx === 0) return false;
  const verso = b.vx > 0 ? 1 : -1;
  for (const q of players(s)) {
    const n = q === s.player2 ? 2 : 1;
    if (n === b.di || !inGioco(q) || !overlap(q, b, 3 * SUB)) continue;
    if (q.facing === verso) {
      // la bolla arriva da dietro: la schiena la rompe
      s.bubbles = s.bubbles.filter((x) => x !== b);
      addScore(s, q, BUBBLE_POINTS);
      emit(s, 'pop');
      return true;
    }
    if (q.piange === 0) emit(s, 'pianto');
    q.spinta = T.SPINTA;
    q.spintaVx = verso * SPINTA_V;
    q.piange = T.PIANTO;
  }
  return false;
}

/** Scoppio a catena: ogni bolla fluttuante entro 18 px da una scoppiata scoppia a sua volta. */
function popChain(s: GameState, start: Bubble, p: Player): void {
  const chain: Bubble[] = [start];
  const inChain = new Set<number>([start.id]);
  for (let i = 0; i < chain.length; i++) {
    const cur = chain[i];
    if (!cur) continue;
    for (const b of s.bubbles) {
      if (inChain.has(b.id) || b.phase !== 'float') continue;
      if (Math.abs(b.x - cur.x) <= 18 * SUB && Math.abs(b.y - cur.y) <= 18 * SUB) {
        inChain.add(b.id);
        chain.push(b);
      }
    }
  }
  const k = chain.filter((b) => b.trapped).length;
  const each = chainValue(k);
  if (k > 0) contaMostri(s, p, k);
  for (const b of chain) {
    if (b.trapped) {
      addScore(s, p, each);
      popup(s, b.x, b.y, String(each));
      // come nell'originale il mostro sconfitto vola via lontano, girando, e dove atterra lascia il
      // premio (SR-SPIRITO): verso il lato opposto a chi l'ha scoppiato, con un po' di caso
      mostroInVolo(s, b.trapped.kind, b.x, b.y, b.x + ENT / 2 >= p.x + ENT / 2 ? 1 : -1);
    }
    // ogni bolla rotta dal giocatore vale 10 punti, vuota o con un mostro dentro (SR-SCORE-10)
    addScore(s, p, BUBBLE_POINTS);
  }
  s.bubbles = s.bubbles.filter((b) => !inChain.has(b.id));
  // le bolle fulmine liberano una saetta verso dove guarda chi le scoppia (SR-GUARDIANO)
  for (const b of chain) {
    if (!b.fulmine) continue;
    s.saette.push({ id: s.nextId++, x: b.x, y: b.y, vx: p.facing * SAETTA_V, di: p === s.player2 ? 2 : 1 });
    emit(s, 'saetta');
  }
  // le catene non regalano più power-up: uno solo per livello, al punto bonus (SR-BONUS)
  emit(s, 'pop');
}

/** Mostro sconfitto che vola via verso `via` e dove atterra diventa il suo premio (SR-SPIRITO). */
function mostroInVolo(s: GameState, kind: EnemyKind, x: number, y: number, via: 1 | -1): void {
  const spec = ENEMY_SPEC[kind];
  s.items.push({
    id: s.nextId++, kind: spec.item, value: spec.value, age: 0,
    x, y, vx: via * (SPIRITO_VX + randInt(s, SPIRITO_VX_CASO)), vy: SPIRITO_VY - randInt(s, 12), grounded: false,
    spirito: kind,
  });
}

// ---------------------------------------------------------------- il Guardiano (SR-GUARDIANO)

/** Lato del Guardiano: il doppio degli altri mostri. */
export const LATO_GUARDIANO = 2 * ENT;

export function nuovoGuardiano(): Guardiano {
  return {
    x: CENTER_X - ENT / 2, y: GUARDIANO_Y_MIN, vx: GUARDIANO_V, vy: GUARDIANO_V, facing: 1, vita: GUARDIANO_VITA, colpito: 0,
    sparo: GUARDIANO_SPARO, nascita: GUARDIANO_NASCITA, imbollato: 0,
  };
}

/** Un corpo grande ENT (rana, bolla, saetta) tocca il Guardiano, con `rientro` di tolleranza? */
function toccaGuardiano(g: Guardiano, b: { x: number; y: number }, rientro: number): boolean {
  return b.x + ENT - rientro > g.x + rientro && b.x + rientro < g.x + LATO_GUARDIANO - rientro
    && b.y + ENT - rientro > g.y + rientro && b.y + rientro < g.y + LATO_GUARDIANO - rientro;
}

/** Il giocatore 1 o 2. */
function giocatore(s: GameState, di: 1 | 2 | undefined): Player {
  return di === 2 && s.player2 ? s.player2 : s.player;
}

/**
 * Il Guardiano a ogni tick: fluttua in diagonale per tutto il campo rimbalzando ai bordi, e guarda dove
 * va, così gli si arriva alle spalle stando dietro di lui; spara palle di luce, fa nascere Quadrotti
 * e qualche pipistrello fino a GUARDIANO_MOSTRI_MAX mostri in campo. Le bolle vuote non gli fanno niente. Imbollato sale piano; una rana che lo tocca lo scoppia, se no dopo GUARDIANO_FUGA ne
 * esce con un terzo della vita. Fa entrare dal basso le bolle fulmine, che poi vagano per tutto il campo.
 */
function updateGuardiano(s: GameState): void {
  const g = s.guardiano;
  if (!g) return;
  if (s.levelTick % FULMINE_OGNI === 0 && s.bubbles.filter((b) => b.fulmine).length < FULMINI_MAX) {
    const col = 3 + randInt(s, COLS - 8);
    const quota = (FULMINE_QUOTA_MIN + randInt(s, FULMINE_QUOTA_RIGHE)) * TILE;
    s.bubbles.push({ id: s.nextId++, x: col * TILE, y: (ROWS - 3) * TILE, vx: 0, phase: 'float', age: 0, trapped: null, squash: 0, fulmine: true, quota });
  }
  if (g.imbollato > 0) {
    g.imbollato += 1;
    g.y = Math.max(TOP_Y, g.y - 2);
    const p = players(s).find((q) => inGioco(q) && toccaGuardiano(g, q, 2 * SUB));
    if (p) {
      sconfiggiGuardiano(s, p);
      return;
    }
    if (g.imbollato >= GUARDIANO_FUGA) {
      g.imbollato = 0;
      g.vita = Math.ceil(GUARDIANO_VITA / 3);
      g.vx = g.facing * GUARDIANO_V;
      g.vy = GUARDIANO_V;
      emit(s, 'escape');
    }
    return;
  }
  g.x += g.vx;
  if (g.x <= WALL_L + TILE) {
    g.x = WALL_L + TILE;
    g.vx = Math.abs(g.vx);
  } else if (g.x >= WALL_R - ENT - TILE) {
    g.x = WALL_R - ENT - TILE;
    g.vx = -Math.abs(g.vx);
  }
  g.y += g.vy;
  if (g.y <= GUARDIANO_Y_MIN) {
    g.y = GUARDIANO_Y_MIN;
    g.vy = Math.abs(g.vy);
  } else if (g.y >= GUARDIANO_Y_MAX) {
    g.y = GUARDIANO_Y_MAX;
    g.vy = -Math.abs(g.vy);
  }
  g.facing = g.vx > 0 ? 1 : -1;
  if (g.colpito > 0) g.colpito -= 1;
  const centro = { x: g.x + ENT / 2, y: g.y + ENT / 2 };
  const t = bersaglio(s, centro);
  g.sparo -= 1;
  if (g.sparo <= 0) {
    g.sparo = GUARDIANO_SPARO;
    if (s.luci.length < LUCI_MAX) {
      const ox = centro.x + g.facing * 12 * SUB;
      const dx = t.x - ox;
      const dy = t.y - centro.y;
      const l = Math.hypot(dx, dy) || 1;
      s.luci.push({ id: s.nextId++, x: ox, y: centro.y, vx: Math.round((dx / l) * LUCE_V), vy: Math.round((dy / l) * LUCE_V), age: 0 });
      emit(s, 'luce');
    }
  }
  g.nascita -= 1;
  if (g.nascita <= 0) {
    g.nascita = GUARDIANO_NASCITA;
    if (s.enemies.length < GUARDIANO_MOSTRI_MAX) {
      const kind: EnemyKind = randInt(s, 4) === 0 ? 'pipistrello' : 'cubo';
      const e = makeEnemy(s, kind, g.x + ENT / 2, g.y + ENT, startsAngry(s));
      s.enemies.push(e);
      emit(s, 'spit');
    }
  }
  // le bolle vuote gli arrivano addosso e non gli fanno niente: lo passano da parte a parte (SR-GUARDIANO)
}

/** Il Guardiano scoppiato: premio grande, e tutti i mostri che restano volano via (SR-GUARDIANO). */
function sconfiggiGuardiano(s: GameState, p: Player): void {
  const g = s.guardiano;
  if (!g) return;
  addScore(s, p, GUARDIANO_PREMIO);
  popup(s, g.x + ENT / 2, g.y + ENT / 2, String(GUARDIANO_PREMIO), T.POPUP_PREMI);
  for (const e of s.enemies) mostroInVolo(s, e.kind, e.x, e.y, e.x >= p.x ? 1 : -1);
  for (const b of s.bubbles) if (b.trapped) mostroInVolo(s, b.trapped.kind, b.x, b.y, b.x >= p.x ? 1 : -1);
  s.enemies = [];
  s.bubbles = s.bubbles.filter((b) => !b.trapped);
  s.luci = [];
  s.saette = [];
  s.guardiano = null;
  emit(s, 'pop');
}

/** Palle di luce: dritte e lente; una bolla che le prende le spegne, e chi l'ha soffiata fa punti. */
function updateLuci(s: GameState): void {
  for (let i = s.luci.length - 1; i >= 0; i--) {
    const l = s.luci[i]!;
    l.age += 1;
    l.x += l.vx;
    l.y += l.vy;
    const fuori = l.x < WALL_L - ENT || l.x > WALL_R + ENT || l.y < -ENT || l.y > FIELD_H || l.age >= LUCE_VITA;
    const b = s.bubbles.find((q) => !q.trapped && !q.fulmine && overlap(q, l, 3 * SUB));
    if (b) {
      addScore(s, giocatore(s, b.di), 100);
      popup(s, l.x, l.y, '100');
      s.bubbles = s.bubbles.filter((q) => q !== b);
      emit(s, 'pop');
    }
    if (fuori || b) s.luci.splice(i, 1);
  }
}

/**
 * Saette: corrono in orizzontale attraverso tutto. Sconfiggono i mostri che incontrano; il Guardiano
 * lo feriscono solo prendendolo di spalle (saetta che va nel verso in cui lui guarda), davanti le spegne.
 */
function updateSaette(s: GameState): void {
  for (let i = s.saette.length - 1; i >= 0; i--) {
    const z = s.saette[i]!;
    z.x += z.vx;
    const p = giocatore(s, z.di);
    for (const e of s.enemies.filter((q) => !q.phased && overlap(q, z, 2 * SUB))) {
      addScore(s, p, 1000);
      popup(s, e.x, e.y, '1000');
      mostroInVolo(s, e.kind, e.x, e.y, z.vx > 0 ? 1 : -1);
      s.enemies = s.enemies.filter((q) => q !== e);
    }
    const g = s.guardiano;
    let via = z.x < WALL_L - ENT || z.x > WALL_R + ENT;
    if (g && g.imbollato === 0 && toccaGuardiano(g, z, 2 * SUB)) {
      via = true;
      if (Math.sign(z.vx) === g.facing) {
        g.vita -= 1;
        g.colpito = 24;
        addScore(s, p, 1000);
        emit(s, 'colpo');
        if (g.vita <= 0) {
          g.vita = 0;
          g.imbollato = 1;
          emit(s, 'trap');
        }
      } else {
        emit(s, 'sguardo');
      }
    }
    if (via) s.saette.splice(i, 1);
  }
}


/**
 * Mostri sconfitti (SR-MOSTRI): a ogni soglia di MOSTRI_SOGLIA una notifica e un power-up al punto
 * bonus; a ogni MOSTRI_BASTONE il power-up è il bastone. Non nella palestra.
 */
function contaMostri(s: GameState, p: Player, k: number): void {
  const prima = p.mostri;
  p.mostri += k;
  if (s.level.palestra || Math.floor(p.mostri / MOSTRI_SOGLIA) === Math.floor(prima / MOSTRI_SOGLIA)) return;
  const soglia = Math.floor(p.mostri / MOSTRI_SOGLIA) * MOSTRI_SOGLIA;
  popup(s, p.x - 8 * SUB, p.y - 12 * SUB, `${soglia} MOSTRI!`);
  emit(s, 'serie');
  const bastone = Math.floor(p.mostri / MOSTRI_BASTONE) > Math.floor(prima / MOSTRI_BASTONE);
  spawnPowerUp(s, null, bastone ? 'bastone' : undefined);
}

/**
 * Rimbalzo (SSR-BUB-06/08/09): cadendo su una bolla con SALTO tenuto, o premuto da poco
 * (buffer), si rimbalza; la finestra è più larga di quella di scoppio. Dopo un rimbalzo le
 * bolle non scoppiano al contatto per BOUNCE_GRACE tick, così si possono scalare in catena.
 */
function playerBubbles(s: GameState, p: Player, input: Input): void {
  if (!inGioco(p)) return;
  const wantBounce = input.jump || p.jumpBuf > 0;
  if (p.vy > 0 && wantBounce) {
    for (const b of s.bubbles) {
      if (b.phase !== 'float' || p.y + 3 * SUB >= b.y || !overlap(p, b, SUB)) continue;
      p.vy = JUMP_V;
      p.jumpBuf = 0;
      p.bubbleGrace = T.BOUNCE_GRACE;
      b.squash = 10;
      b.y += 2 * SUB;
      addScore(s, p, BUBBLE_POINTS); // anche il rimbalzo su una bolla vale 10 punti (SR-SCORE-10)
      emit(s, 'bounce');
      return;
    }
  }
  if (p.bubbleGrace > 0) return;
  for (const b of s.bubbles) {
    if (b.phase !== 'float' || !overlap(p, b, 3 * SUB)) continue;
    popChain(s, b, p);
    return;
  }
}

// ---------------------------------------------------------------- acqua

/** Passi di accelerazione già maturati nel livello (0..RAMP_MAX). */
export function rampStep(s: GameState): number {
  return Math.min(RAMP_MAX, Math.floor(s.levelTick / RAMP_STEP));
}

/** Colonne dei varchi del pavimento: da lì salgono le bolle d'acqua. */
/**
 * Colonne da cui entrano le bolle d'acqua. Dal basso: i varchi del pavimento. Dall'alto: le aperture
 * del soffitto, preferendo quelle dedicate — cioè quelle che il pavimento non ha, e che quindi non
 * sono il pozzo del wrap (SSR-WAT-06).
 */
function gapCols(s: GameState): number[] {
  const dalSoffitto = s.level.waterFrom === 'sopra';
  const riga = s.level.grid[dalSoffitto ? 0 : ROWS - 1] ?? '';
  const opposta = s.level.grid[dalSoffitto ? ROWS - 1 : 0] ?? '';
  const tutte: number[] = [];
  const dedicate: number[] = [];
  for (let c = 2; c < COLS - 3; c++) {
    if (riga.charAt(c) !== '.' || riga.charAt(c + 1) !== '.') continue;
    tutte.push(c);
    if (opposta.charAt(c) === '#' && opposta.charAt(c + 1) === '#') dedicate.push(c);
  }
  return dalSoffitto && dedicate.length > 0 ? dedicate : tutte;
}

/**
 * Acqua (SR-WATER). Ogni tanto una bolla d'acqua entra da un varco del pavimento e sale. Toccandola
 * si rompe e libera un fiotto che scorre sui ripiani e cade dai bordi: travolge i nemici, che lasciano
 * un diamante, e trascina anche il giocatore — che si libera saltando.
 */
function updateWater(s: GameState, ins: readonly Turno[]): void {
  for (const { p, pressedJump } of ins) {
    if (pressedJump) p.waterFree = WATER_FREE;
    else if (p.waterFree > 0) p.waterFree -= 1;
  }
  if (s.level.palestra) return;

  // cadenza regolare, ma solo dopo l'attesa dichiarata dallo schema
  const atteso = s.levelTick - s.level.waterAfter;
  const ogni = s.level.waterEvery;
  if (ogni > 0 && atteso > 0 && atteso % ogni === 0 && s.waterBubbles.length < WATER_MAX) {
    const cols = gapCols(s);
    const col = cols[randInt(s, cols.length)];
    if (col !== undefined) {
      const dalSoffitto = s.level.waterFrom === 'sopra';
      s.waterBubbles.push({
        id: s.nextId++, x: col * TILE, y: dalSoffitto ? -ENT : FIELD_H, age: 0,
        dir: dalSoffitto ? 1 : -1,
      });
      emit(s, 'water');
    }
  }

  for (let i = s.waterBubbles.length - 1; i >= 0; i--) {
    const wb = s.waterBubbles[i];
    if (!wb) continue;
    wb.age += 1;
    wb.y += wb.dir * WATER_RISE;
    // esce dal lato opposto a quello d'ingresso senza rompersi
    if (wb.dir < 0 ? wb.y <= TOP_Y : wb.y >= FIELD_H) {
      s.waterBubbles.splice(i, 1);
      continue;
    }
    const chi = players(s).find((p) => inGioco(p) && overlap(p, wb, 3 * SUB));
    if (chi) {
      breakWater(s, wb.x, wb.y, chi === s.player2 ? 2 : 1);
      s.waterBubbles.splice(i, 1);
    }
  }

  for (let i = s.water.length - 1; i >= 0; i--) {
    const d = s.water[i];
    if (!d) continue;
    d.life -= 1;
    d.vx = d.dir * (d.grounded ? WATER_VX : WATER_VX / 2);
    if (moveBody(d, s.level.grid)) d.dir = d.dir === 1 ? -1 : 1;
    // travolge i nemici: spariscono lasciando un diamante
    for (let k = s.enemies.length - 1; k >= 0; k--) {
      const e = s.enemies[k];
      if (!e || !overlap(e, d, 4 * SUB)) continue;
      const valore = ENEMY_SPEC[e.kind].value;
      s.items.push({
        id: s.nextId++, kind: 'diamante', value: valore, age: 0,
        x: e.x, y: e.y, vx: 0, vy: -32, grounded: false,
      });
      s.enemies.splice(k, 1);
      addScore(s, d.by === 2 && s.player2 ? s.player2 : s.player, valore);
      popup(s, e.x, e.y, String(valore));
      emit(s, 'splash');
    }
    for (const p of players(s)) {
      if (inGioco(p) && p.waterFree === 0 && overlap(p, d, 4 * SUB)) p.x = clampX(p.x + d.dir * WATER_DRAG);
    }
    if (d.life <= 0 || d.y < 0) s.water.splice(i, 1);
  }
}

/** Rompe una bolla d'acqua: il fiotto parte verso il lato con più spazio. */
export function breakWater(s: GameState, x: number, y: number, chi: 1 | 2 = 1): void {
  const dir: 1 | -1 = x < CENTER_X ? 1 : -1;
  for (let k = 0; k < WATER_DROPS; k++) {
    s.water.push({
      id: s.nextId++, dir, life: WATER_LIFE,
      // distribuite all'indietro lungo il flusso: formano una scia continua che scorre
      x: clampX(x - dir * k * 7 * SUB), y: Math.max(TOP_Y, y),
      vx: dir * WATER_VX, vy: 0, grounded: false,
      ...(chi === 2 ? { by: 2 as const } : {}),
    });
  }
  emit(s, 'splash');
}

// ---------------------------------------------------------------- scudo

/**
 * Scudo (SR-SHD): poche cariche, 300 ms di attivazione. Respinge i nemici vicini e devia i semi;
 * mentre è attivo il giocatore è invulnerabile. Con lo scudo potenziato i nemici colpiti restano
 * anche storditi. Chi è respinto o stordito non ferisce: altrimenti lo scudo ucciderebbe al termine.
 */
export function activateShield(s: GameState, p: Player = s.player): void {
  if (!inGioco(p) || p.shieldTicks > 0) return;
  if (p.shields <= 0) {
    emit(s, 'empty');
    return;
  }
  p.shields -= 1;
  p.shieldTicks = SHIELD_TICKS;
  emit(s, 'shield');
  shieldSweep(s, p);
}

/** Colpisce quanto si trova nel raggio: vale all'attivazione e per chi entra mentre è attivo. */
function shieldSweep(s: GameState, p: Player): void {
  const potenziato = p.powers.shield;
  let stunned = false;
  for (const e of s.enemies) {
    if (e.knock > 0 || e.stun > 0) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    if (Math.abs(dx) > SHIELD_RADIUS || Math.abs(dy) > SHIELD_RADIUS) continue;
    const dir = dx === 0 ? (p.facing === 1 ? -1 : 1) : dx > 0 ? 1 : -1;
    e.knock = KNOCK_TICKS;
    e.knockVx = dir * KNOCK_VX;
    e.knockVy = (dy > 0 ? 1 : -1) * (KNOCK_VX / 2);
    e.vy = KNOCK_VY;
    e.facing = dir === 1 ? -1 : 1;
    e.phased = false;
    if (potenziato) {
      e.stun = STUN_TICKS;
      stunned = true;
    }
  }
  if (stunned) emit(s, 'stun');
  s.seeds = s.seeds.filter(
    (sd) => Math.abs(sd.x - p.x) > SHIELD_RADIUS || Math.abs(sd.y - p.y) > SHIELD_RADIUS,
  );
}

// ---------------------------------------------------------------- nemici

/** Distanza orizzontale entro cui il Saltarello considera il giocatore "sopra di sé". */
const SOPRA_DX = 2 * TILE;

/** Il corpo di un volante in (x,y) tocca un tassello pieno? Margine di 2 px per lato (SR-VOLO). */
function voloUrta(grid: readonly string[], x: number, y: number): boolean {
  const c0 = Math.floor((x + 2 * SUB) / TILE);
  const c1 = Math.floor((x + ENT - 2 * SUB - 1) / TILE);
  const r0 = Math.floor((y + 2 * SUB) / TILE);
  const r1 = Math.floor((y + ENT - 2 * SUB - 1) / TILE);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) if (solidAt(grid, c, r)) return true;
  }
  return false;
}

/**
 * Volo con rimbalzo (SR-VOLO): un asse alla volta, chi urta un tassello pieno, un muro o il bordo del
 * campo inverte quel verso. Chi è già dentro un tassello (nato lì o spinto dallo scudo) passa finché
 * non ne esce, così non resta mai murato.
 */
function voloRimbalzo(grid: readonly string[], e: Enemy, vx: number, vy: number): void {
  const libero = voloUrta(grid, e.x, e.y);
  const nx = e.x + e.facing * vx;
  if (nx <= WALL_L || nx >= WALL_R || (!libero && voloUrta(grid, nx, e.y))) e.facing = flip(e.facing);
  else e.x = nx;
  if (vy > 0) {
    const dir = e.vy >= 0 ? 1 : -1;
    const ny = e.y + dir * vy;
    if (ny <= TOP_Y || ny >= FLY_MAX_Y || (!libero && voloUrta(grid, e.x, ny))) e.vy = -dir * vy;
    else {
      e.y = ny;
      e.vy = dir * vy;
    }
  }
  e.vx = e.facing * vx;
  e.grounded = false;
}

function towardPlayer(p: Player, e: Enemy): Facing {
  return p.x >= e.x ? 1 : -1;
}

function flip(f: Facing): Facing {
  return f === 1 ? -1 : 1;
}

/** Vero se davanti ai piedi non c'è appoggio. */
/**
 * Riga di un ripiano raggiungibile saltando sopra il nemico (da 2 a 5 righe più su, come per il
 * giocatore), o null se sopra non c'è nulla a portata.
 */
function ripianoSopra(grid: readonly string[], e: Enemy): number | null {
  const piedi = Math.floor((e.y + ENT) / TILE);
  const c0 = Math.floor(e.x / TILE);
  for (let r = piedi - 2; r >= Math.max(1, piedi - 5); r--) {
    for (let c = c0; c <= c0 + 1; c++) if (solidAt(grid, c, r)) return r;
  }
  return null;
}

/** C'è un bordino (blocco 'B') subito davanti al corpo del nemico. */
function bordinoDavanti(grid: readonly string[], e: Enemy): boolean {
  const col = Math.floor((e.facing > 0 ? e.x + ENT : e.x - 1) / TILE);
  const r0 = Math.floor(e.y / TILE);
  const r1 = Math.floor((e.y + ENT - 1) / TILE);
  for (let r = r0; r <= r1; r++) if (blockAt(grid, col, r)) return true;
  return false;
}

function edgeAhead(grid: readonly string[], e: Enemy): boolean {
  const row = Math.floor((e.y + ENT) / TILE);
  const aheadX = e.facing > 0 ? e.x + ENT + SUB : e.x - SUB;
  return !solidAt(grid, Math.floor(aheadX / TILE), row);
}

/** Nemico spinto o stordito: l'IA resta sospesa, il moto è quello impresso dallo scudo. */
function updateKnocked(s: GameState, e: Enemy): void {
  if (e.stun > 0) {
    e.stun -= 1;
    return;
  }
  e.knock -= 1;
  if (ENEMY_SPEC[e.kind].flies) {
    e.x = clampX(e.x + e.knockVx);
    e.y = Math.max(TOP_Y, Math.min(FLY_MAX_Y, e.y + e.knockVy));
  } else {
    e.vx = e.knockVx;
    if (moveBody(e, gridMostri(s.level.grid), AGGANCIO)) {
      e.knockVx = -e.knockVx;
      e.facing = e.facing === 1 ? -1 : 1;
    }
  }
}

function updateEnemy(s: GameState, e: Enemy): void {
  if (e.asleep > 0) {
    // fase d'ingresso: scende in posizione e aspetta, senza inseguire e senza ferire (SR-SETTLE)
    // i volanti contano subito; chi cammina conta solo da posato: il secondo d'attesa dei primi due
    // schemi parte dall'arrivo sul ripiano, e dal terzo schema posarsi basta per partire
    e.vx = 0;
    if (ENEMY_SPEC[e.kind].flies) {
      e.asleep -= 1;
      e.grounded = false;
    } else {
      moveBody(e, gridMostri(s.level.grid), AGGANCIO);
      if (e.grounded) e.asleep = e.sveglia ? 0 : e.asleep - 1;
    }
    return;
  }
  if (e.stun > 0 || e.knock > 0) {
    updateKnocked(s, e);
    return;
  }
  const spec = ENEMY_SPEC[e.kind];
  // più il livello dura, più i nemici sono svelti: +10% ogni RAMP_STEP, fino a +50% (SR-RAMP)
  const base = e.angry ? spec.angrySpeed : spec.speed;
  const veloce = Math.floor((base * (10 + rampStep(s))) / 10);
  // nell'acqua vera i mostri di terra si invischiano: metà velocità, salti più bassi (SR-ACQUA)
  const bagnato = !spec.flies && inAcqua(s.level, e);
  const spd = bagnato ? Math.max(1, veloce >> 1) : veloce;
  const salto = bagnato ? JUMP_V_ACQUA : JUMP_V;
  const saltello = bagnato ? HOP_V_ACQUA : HOP_V;
  // in due, ciascun nemico punta il giocatore in gioco più vicino (SR-2P)
  const p = bersaglio(s, e);
  // i mostri non passano la tenda d'alghe (SR-TENDA)
  const grid = gridMostri(s.level.grid);
  const alive = inGioco(p);
  switch (e.kind) {
    // il Chicco cammina come la Molla: la sua particolarità è nella bolla (SR-POPPER)
    case 'walker':
    case 'popper':
    case 'pelosetto': {
      if (e.timer > 0) e.timer -= 1;
      if (e.grounded) {
        if (alive && randInt(s, 120) === 0) e.facing = towardPlayer(p, e);
        const voglia = Math.max(8, (e.angry ? 20 : 40) - rampStep(s) * 5);
        if (alive && p.y + 8 * SUB < e.y && Math.abs(p.x - e.x) < 64 * SUB && randInt(s, voglia) === 0) {
          e.vy = salto;
        } else if (e.timer === 0 && edgeAhead(grid, e)) {
          if (randInt(s, 2) === 0) e.facing = flip(e.facing);
          else e.timer = 24;
        }
      }
      e.vx = e.facing * spd;
      if (moveBody(e, grid, AGGANCIO)) e.facing = e.facing === 1 ? -1 : 1;
      break;
    }
    case 'cubo': {
      // Quadrotto (SR-CUBO), il camminatore dell'omaggio. Va avanti e indietro sul suo ripiano: un
      // bordino o un muro lo fermano e lo fanno girare, e un bordo aperto quasi sempre anche. Ogni
      // tanto, a caso, invece di girarsi scavalca il bordino con un salto in avanti, o si lascia
      // cadere dal bordo, e scende di sotto. Arrivato al pavimento si gira verso l'alto e risale
      // saltando di ripiano in ripiano; in cima ricomincia a scendere. Se resta incastrato, salta.
      // Da arrabbiato (berserk) è più veloce e scavalca, cade e salta più spesso.
      if (e.timer > 0) e.timer -= 1;
      if (e.grounded && e.vy >= 0) e.balzo = false; // atterrato (non nel tick in cui stacca)
      if (e.grounded && !e.balzo) {
        const piedi = Math.floor((e.y + ENT) / TILE);
        if (piedi >= ROWS - 1) e.sale = true; // sul pavimento: si risale
        const sopra = ripianoSopra(grid, e);
        if (e.sale && sopra === null) e.sale = false; // in cima: si riscende
        // inseguimento leggero, come il camminatore dell'originale (SR-CUBO-CHASE): ogni secondo e
        // mezzo, a volte, si volta verso la rana e sceglie se salire o scendere per raggiungerla
        if (alive && (s.levelTick + e.id * 17) % CUBO_CHASE_EVERY === 0 && randInt(s, e.angry ? 2 : 3) === 0) {
          const dy = p.y - e.y;
          if (dy < -2 * TILE && sopra !== null) e.sale = true;
          else if (dy > 2 * TILE) e.sale = false;
          if (Math.abs(p.x - e.x) > TILE) e.facing = towardPlayer(p, e);
        }
        if (e.sale && sopra !== null && randInt(s, e.angry ? 12 : 30) === 0) {
          e.vy = salto;
        } else if (e.timer === 0 && edgeAhead(grid, e)) {
          // bordo aperto: di solito si gira; scendendo, ogni tanto si lascia cadere
          if (e.sale || randInt(s, e.angry ? 2 : 4) !== 0) e.facing = flip(e.facing);
          e.timer = 12;
        }
        if ((e.fermo ?? 0) >= 20) {
          e.vy = salto; // incastrato: salta
          e.fermo = 0;
        }
      }
      const x0 = e.x;
      const g0 = e.grounded;
      e.vx = e.facing * (e.balzo ? Math.max(spd, 2 * ENEMY_SPEC.cubo.speed) : spd);
      if (moveBody(e, grid, AGGANCIO) && !e.balzo) {
        // contro un bordino: di solito si gira, a volte lo scavalca saltando in avanti; contro il muro
        // dello schema si gira e basta, perché di là non c'è nulla
        if (g0 && !e.sale && bordinoDavanti(grid, e) && randInt(s, e.angry ? 2 : 4) === 0) {
          e.vy = salto;
          e.balzo = true;
        } else {
          e.facing = flip(e.facing);
        }
      }
      e.fermo = e.x === x0 ? (e.fermo ?? 0) + 1 : 0;
      break;
    }
    case 'hopper': {
      if (e.grounded) {
        e.vx = 0;
        if (e.timer > 0) {
          e.timer -= 1;
        } else {
          if (alive) e.facing = towardPlayer(p, e);
          // col giocatore più in alto e quasi sopra di lui, ogni tanto (non sempre) tenta il salto
          // grande: nelle vasche di Torri di sapone così i pesciolini quasi non escono (SR-RIVA)
          const sopra = alive && p.y < e.y - 16 * SUB && Math.abs(p.x - e.x) <= SOPRA_DX;
          e.vy = sopra && randInt(s, e.angry ? 2 : 3) === 0 ? salto : saltello;
          e.vx = e.facing * spd;
          e.timer = e.angry ? 20 : 45;
        }
      }
      if (moveBody(e, grid, AGGANCIO)) {
        e.facing = e.facing === 1 ? -1 : 1;
        e.vx = -e.vx;
      }
      break;
    }
    case 'flier': {
      // vola in diagonale e rimbalza su muri, ripiani e blocchi: non li attraversa più (SR-VOLO)
      voloRimbalzo(grid, e, spd, spd);
      break;
    }
    case 'pipistrello': {
      // la balena dell'originale (SR-PIPI): all'inizio vola piatto e lento, poi impazzisce e corre in
      // diagonale rimbalzando ovunque; nelle sagome strette resta a sbattere avanti e indietro
      if (e.timer > 0 && !e.angry) {
        e.timer -= 1;
        if (e.timer === 0) e.vy = (alive && p.y < e.y ? -1 : 1) * spd;
        voloRimbalzo(grid, e, Math.max(4, spd >> 2), 0);
      } else {
        if (e.vy === 0) e.vy = spd;
        voloRimbalzo(grid, e, spd, spd);
      }
      break;
    }
    case 'guizzo': {
      // pesce dell'acqua vera (SR-GUIZZO): sott'acqua nuota senza gravità avanti e indietro e cambia
      // quota; ogni tanto guizza fuori con un salto e ricade. Fuori dall'acqua cade, e se resta a
      // secco saltella finché non ci torna
      const pelo = s.level.acqua !== null ? s.level.acqua * TILE : null;
      const fondo = FIELD_H - TILE - ENT;
      if (pelo !== null && inAcqua(s.level, e) && e.vy >= 0) {
        e.vy = 0;
        e.grounded = false;
        if (e.timer > 0) e.timer -= 1;
        if (e.quota === undefined || Math.abs(e.quota - e.y) < 4) {
          e.quota = pelo - ENT / 2 + 2 * SUB + randInt(s, Math.max(1, fondo - pelo + ENT / 2 - 2 * SUB));
        }
        const dy = Math.sign(e.quota - e.y) * Math.min(spd >> 1, Math.abs(e.quota - e.y));
        voloRimbalzo(grid, e, spd, 0);
        if (!voloUrta(grid, e.x, e.y + dy)) e.y += dy;
        if (e.timer === 0) {
          if (alive) e.facing = towardPlayer(p, e);
          e.vy = JUMP_V;
          e.timer = (e.angry ? T.GUIZZO_SALTO >> 1 : T.GUIZZO_SALTO) + randInt(s, 60);
        }
      } else {
        e.vx = e.facing * spd;
        if (moveBody(e, grid, AGGANCIO)) e.facing = flip(e.facing);
        if (e.grounded) e.vy = HOP_V; // a secco: saltella
      }
      break;
    }
    case 'spitter': {
      // cammina senza cadere; se il giocatore è sulla stessa riga davanti a sé, si ferma e sputa
      if (e.timer > 0) e.timer -= 1;
      const cd = e.angry ? T.SPIT_CD_ANGRY : T.SPIT_CD;
      const pausing = e.timer > cd - 24;
      if (e.grounded && !pausing) {
        if (edgeAhead(grid, e)) e.facing = flip(e.facing);
        const aligned = Math.abs(p.y - e.y) < 12 * SUB && (p.x >= e.x ? 1 : -1) === e.facing;
        if (alive && e.timer === 0 && aligned) {
          s.seeds.push({ id: s.nextId++, x: e.x + e.facing * 8 * SUB, y: e.y, vx: e.facing * SEED_V, age: 0 });
          e.timer = cd;
          emit(s, 'spit');
        } else if (alive && randInt(s, 150) === 0) {
          e.facing = towardPlayer(p, e);
        }
      }
      e.vx = pausing ? 0 : e.facing * spd;
      if (moveBody(e, grid, AGGANCIO)) e.facing = flip(e.facing);
      break;
    }
    case 'bouncer': {
      // rimbalza senza sosta come una palla di gomma
      if (e.grounded) {
        e.vy = bagnato ? saltello : e.angry ? BOUNCER_V - 6 : BOUNCER_V;
        if (alive && randInt(s, 6) === 0) e.facing = towardPlayer(p, e);
      }
      e.vx = e.facing * spd;
      if (moveBody(e, grid, AGGANCIO)) e.facing = flip(e.facing);
      break;
    }
    case 'ghost': {
      // insegue il giocatore attraverso le piattaforme; alterna fase visibile e incorporea
      e.timer -= 1;
      if (e.timer <= 0) {
        e.phased = !e.phased;
        e.timer = e.phased ? (e.angry ? T.GHOST_OFF_ANGRY : T.GHOST_OFF) : T.GHOST_ON;
      }
      if (alive) {
        e.x += Math.sign(p.x - e.x) * Math.min(spd, Math.abs(p.x - e.x));
        e.y += Math.sign(p.y - e.y) * Math.min(spd, Math.abs(p.y - e.y));
        e.facing = towardPlayer(p, e);
      }
      e.x = clampX(e.x);
      e.y = Math.max(TOP_Y, Math.min(FLY_MAX_Y, e.y));
      e.vx = e.facing * spd;
      e.grounded = false;
      break;
    }
    default: {
      const never: never = e.kind;
      throw new Error(`nemico sconosciuto ${String(never)}`);
    }
  }
}

function updateSeeds(s: GameState): void {
  for (let i = s.seeds.length - 1; i >= 0; i--) {
    const sd = s.seeds[i];
    if (!sd) continue;
    sd.age += 1;
    sd.x += sd.vx;
    const out = sd.x < WALL_L - 8 * SUB || sd.x > WALL_R + 8 * SUB || sd.age >= T.SEED_LIFE;
    const blocked = s.bubbles.some((b) => overlap(sd, b, 4 * SUB));
    if (out || blocked) s.seeds.splice(i, 1);
  }
}

function updateStorm(s: GameState): void {
  const st = s.storm;
  if (!st) return;
  const p = bersaglio(s, st);
  st.x += Math.sign(p.x - st.x) * Math.min(STORM_V, Math.abs(p.x - st.x));
  st.y += Math.sign(p.y - st.y) * Math.min(STORM_V, Math.abs(p.y - st.y));
}

function collisions(s: GameState): void {
  if (s.freeze > 0) return;
  for (const p of players(s)) {
    if (!inGioco(p) || p.invuln > 0 || s.dev.godMode || p.shieldTicks > 0) continue;
    const hit = s.enemies.some((e) => !e.phased && e.knock === 0 && e.stun === 0 && e.asleep === 0 && overlap(p, e, 4 * SUB))
      || s.seeds.some((sd) => overlap(p, sd, 5 * SUB))
      || (s.storm !== null && overlap(p, s.storm, 4 * SUB))
      || s.luci.some((l) => overlap(p, l, 5 * SUB))
      || (s.guardiano !== null && s.guardiano.imbollato === 0 && toccaGuardiano(s.guardiano, p, 4 * SUB));
    if (hit) killPlayer(s, p);
  }
}

function updateItems(s: GameState): void {
  for (let i = s.items.length - 1; i >= 0; i--) {
    const it = s.items[i];
    if (!it) continue;
    it.age += 1;
    if (it.age <= 0) continue; // non ancora comparso (SR-BASTONE)
    if (it.spirito !== undefined) {
      // il mostro in volo passa sopra a blocchi e ripiani, rimbalza solo sui muri del campo, e
      // diventa il premio quando atterra cadendo; prima non si raccoglie (SR-SPIRITO)
      it.vy = Math.min(it.vy + GRAVITY, MAX_FALL);
      moveVertical(it, s.level.grid);
      it.x += it.vx;
      if (it.x <= WALL_L || it.x >= WALL_R) {
        it.x = clampX(it.x);
        it.vx = -it.vx;
      }
      if (it.grounded) {
        delete it.spirito;
        it.vx = 0;
      }
      continue;
    }
    if (it.grounded) it.vx = 0;
    if (moveBody(it, s.level.grid)) it.vx = -it.vx;
    const p = it.age >= T.ITEM_GRACE ? players(s).find((q) => inGioco(q) && overlap(q, it, 2 * SUB)) : undefined;
    if (p) {
      addScore(s, p, it.value);
      popup(s, it.x, it.y, String(it.value));
      s.items.splice(i, 1);
      emit(s, 'pickup');
    } else if (it.age >= T.ITEM_LIFE) {
      s.items.splice(i, 1);
    }
  }
}

function updatePopups(s: GameState): void {
  for (const pu of s.popups) {
    pu.ttl -= 1;
    if (!pu.fisso) pu.y -= 6;
  }
  s.popups = s.popups.filter((pu) => pu.ttl > 0);
}

/** Il turno di un giocatore in questo tick: i suoi tasti tenuti e quelli appena premuti. */
interface Turno {
  p: Player;
  input: Input;
  pressedJump: boolean;
  pressedFire: boolean;
  pressedShield: boolean;
}

function updateWorld(s: GameState, ins: readonly Turno[]): void {
  for (const t of ins) updatePlayer(s, t.p, t.input, t.pressedJump, t.pressedFire);
  for (const t of ins) {
    doorCheck(s, t.p, t.input);
    if (s.transit) return; // appena passati per una porta: la stanza nuova parte dal prossimo tick
  }
  for (const t of ins) {
    if (t.pressedShield) activateShield(s, t.p);
    else if (t.p.shieldTicks > 0) shieldSweep(s, t.p);
  }
  updateBubbles(s);
  for (const t of ins) playerBubbles(s, t.p, t.input);
  if (s.freeze > 0) {
    s.freeze -= 1;
  } else {
    for (const e of s.enemies) updateEnemy(s, e);
    updateSeeds(s);
    updateStorm(s);
    updateGuardiano(s);
    updateLuci(s);
    updateSaette(s);
  }
  updateWater(s, ins);
  collisions(s);
  updateItems(s);
  updatePowerUps(s);
  updatePopups(s);
}

// ---------------------------------------------------------------- power-up

export { standableSpots };

function pickPower(s: GameState): PowerKind {
  const pool = POWER_KINDS.filter((k) => k !== 'cuore' || players(s).some((p) => p.lives < MAX_LIVES));
  const total = pool.reduce((n, k) => n + POWER_SPEC[k].weight, 0);
  let r = randInt(s, total);
  for (const k of pool) {
    r -= POWER_SPEC[k].weight;
    if (r < 0) return k;
  }
  return 'scarpe';
}

/**
 * Genera un power-up: in `at` (cade da lì; solo i comandi di sviluppo) o, se null, al punto bonus
 * dello schema (SR-BONUS). Il tipo è casuale, pesato (pickPower).
 */
export function spawnPowerUp(s: GameState, at: { x: number; y: number } | null, kind?: PowerKind): void {
  if (s.powerups.length >= MAX_POWERUPS) return;
  let x: number;
  let y: number;
  let vy = 0;
  if (at) {
    x = at.x;
    y = at.y;
    vy = -48;
  } else {
    const sp = bonusPoint(s.level);
    if (!sp) return;
    x = sp.col * TILE;
    y = sp.row * TILE;
  }
  s.powerups.push({ id: s.nextId++, kind: kind ?? pickPower(s), x, y, vx: 0, vy, grounded: false, age: 0 });
}

function applyPower(s: GameState, kind: PowerKind, p: Player): void {
  switch (kind) {
    case 'scarpe':
      p.powers.speed = true;
      break;
    case 'gittata':
      p.powers.range = true;
      break;
    case 'raffica':
      p.powers.rapid = true;
      break;
    case 'clessidra':
      s.freeze = T.FREEZE;
      break;
    case 'bomba':
      for (const e of s.enemies) {
        s.bubbles.push({
          id: s.nextId++, x: clampX(e.x), y: Math.max(TOP_Y, Math.min(e.y, FLY_MAX_Y)), vx: 0,
          phase: 'float', age: 0, trapped: { kind: e.kind, angry: e.angry }, squash: 0,
        });
      }
      if (s.enemies.length > 0) emit(s, 'trap');
      s.enemies = [];
      s.seeds = [];
      break;
    case 'cuore':
      p.lives = Math.min(MAX_LIVES, p.lives + 1);
      break;
    case 'scudo':
      p.powers.shield = true;
      p.shields = Math.min(SHIELD_MAX, p.shields + 1);
      break;
    case 'bastone':
      s.bastone = true;
      break;
  }
}

function updatePowerUps(s: GameState): void {
  for (let i = s.powerups.length - 1; i >= 0; i--) {
    const pu = s.powerups[i];
    if (!pu) continue;
    pu.age += 1;
    moveBody(pu, s.level.grid);
    if (pu.grounded) pu.vx = 0;
    const p = pu.age >= T.ITEM_GRACE ? players(s).find((q) => inGioco(q) && overlap(q, pu, 2 * SUB)) : undefined;
    if (p) {
      applyPower(s, pu.kind, p);
      popup(s, pu.x, pu.y, POWER_SPEC[pu.kind].label);
      addScore(s, p, 100);
      s.powerups.splice(i, 1);
      emit(s, 'powerup');
    } else if (pu.age >= T.POWER_LIFE) {
      s.powerups.splice(i, 1);
    }
  }
}

/** Vero se le decine e le centinaia del punteggio sono la stessa cifra, come 32110 (SR-RACCOLTO). */
export function decineCentinaia(score: number): boolean {
  return Math.floor(score / 10) % 10 === Math.floor(score / 100) % 10;
}

/**
 * Perché a fine schema le bolle diventano pannocchie (SR-RACCOLTO): ogni quinto schema sempre, negli
 * altri se il punteggio di un giocatore ha decine e centinaia uguali quando muore l'ultimo mostro
 * (la regola dell'originale: lo si allinea rompendo bolle da 10 punti). null = niente raccolto.
 */
export function raccoltoAttivo(s: GameState): 'quinto' | 'punti' | null {
  if ((s.levelIndex + 1) % 5 === 0) return 'quinto';
  const punti = [s.score, ...(s.player2 ? [s.score2] : [])];
  return punti.some(decineCentinaia) ? 'punti' : null;
}

/** Ogni bolla rimasta, comprese quelle a galla sull'acqua, diventa una pannocchia da raccogliere. */
function bolleInPannocchie(s: GameState): void {
  const motivo = raccoltoAttivo(s);
  for (const b of s.bubbles) {
    s.items.push({
      id: s.nextId++, kind: 'pannocchia', value: PANNOCCHIA_VALUE, age: 0,
      x: b.x, y: b.y, vx: (randInt(s, 2) === 0 ? -1 : 1) * randInt(s, 12), vy: -24, grounded: false,
    });
  }
  s.bubbles = [];
  popup(s, CENTER_X - 16 * SUB, 80 * SUB, 'RACCOLTO!');
  popup(s, CENTER_X - 28 * SUB, 92 * SUB, motivo === 'quinto' ? 'OGNI 5 SCHEMI' : 'DECINE = CENTINAIA');
}

/** Prima riga (px dello schema) della pila dei premi: subito sotto LIVELLO COMPLETATO. */
const RIGA_PREMI = 120;

/** Testo centrato a fine schema, alla riga `n` della pila dei premi; resta fermo (SR-SERIE). */
function riga(s: GameState, n: number, testo: string): void {
  popup(s, CENTER_X, (RIGA_PREMI + n * 11) * SUB, testo, T.POPUP_PREMI, true);
}

/**
 * Premi di fine schema (SR-SERIE, SR-LAMPO). Per ogni giocatore in gioco che non ha perso vite qui la
 * serie cresce: SERIE_PREMIO punti per ogni schema della serie, fino a SERIE_MAX (solo punti: le vite
 * extra vengono dai punti, SR-VITE-PUNTI); la serie si annuncia dal secondo schema. Il bonus lampo premia chi finisce presto.
 * Ritorna la prossima riga libera della pila delle scritte.
 */
function premiFineSchema(s: GameState, da: number): number {
  let n = da;
  const lampo = s.levelTick <= T.LAMPO_1 ? LAMPO_PREMIO_1 : s.levelTick <= T.LAMPO_2 ? LAMPO_PREMIO_2 : 0;
  const due = s.player2 !== null;
  for (const p of players(s)) {
    if (p.lives <= 0) continue;
    const chi = due ? (p === s.player2 ? '2UP ' : '1UP ') : '';
    if (lampo > 0) addScore(s, p, lampo);
    if (p.mortoQui) continue;
    p.serie += 1;
    if (p.serie < 2) continue;
    const premio = Math.min(p.serie, SERIE_MAX) * SERIE_PREMIO;
    addScore(s, p, premio);
    riga(s, n++, `${chi}SERIE ${p.serie} +${premio}`);
    emit(s, 'serie');
  }
  if (lampo > 0) riga(s, n++, `LAMPO +${lampo}`);
  return n;
}

/**
 * Bastone (SR-BASTONE), come la bacchetta dell'originale: a fine schema spuntano TORTE torte, una dopo
 * l'altra, su posti in piedi raggiungibili (modello di raggiungibilità), in colonne diverse, da
 * raccogliere prima che finisca il tempo. Un'età negativa è l'attesa prima di comparire. Prima ancora,
 * ogni bolla rimasta nello schema diventa una torta dov'è (v1.31), anche quando scatterebbe il raccolto.
 */
const TORTA_PASSO = 12;

function pioggiaDiTorte(s: GameState, n: number): void {
  // prima ogni bolla rimasta diventa una torta, dov'è (v1.31)
  const bolle = s.bubbles.length;
  for (const b of s.bubbles) {
    s.items.push({
      id: s.nextId++, kind: 'torta', value: TORTA_VALUE, age: 0,
      x: b.x, y: b.y, vx: (randInt(s, 2) === 0 ? -1 : 1) * randInt(s, 12), vy: -24, grounded: false,
    });
  }
  s.bubbles = [];
  const { spots, reached } = reachability(s.level);
  const buoni = spots.filter((sp) => reached.has(sp.row * COLS + sp.col));
  const usate = new Set<number>();
  for (let i = 0; i < TORTE; i++) {
    // una colonna nuova ogni volta, fra quelle ancora libere (v1.34: niente tentativi a caso)
    const liberi = buoni.filter((b) => !usate.has(b.col));
    if (liberi.length === 0) break;
    const sp = liberi[randInt(s, liberi.length)]!;
    usate.add(sp.col);
    s.items.push({
      id: s.nextId++, kind: 'torta', value: TORTA_VALUE, age: -i * TORTA_PASSO,
      x: sp.col * TILE, y: sp.row * TILE, vx: 0, vy: -24, grounded: false,
    });
  }
  riga(s, n, 'PIOGGIA DI TORTE!');
  if (bolle > 0) riga(s, n + 1, `${bolle} BOLLE IN TORTE`);
}

function makeAllAngry(s: GameState): void {
  for (const e of s.enemies) e.angry = true;
  for (const b of s.bubbles) if (b.trapped) b.trapped.angry = true;
}

function levelRules(s: GameState): void {
  s.levelTick += 1;
  // la palestra è un banco di prova: niente pressione di tempo (SR-GYM)
  if (!s.hurry && !s.level.palestra && s.levelTick >= T.HURRY) {
    s.hurry = true;
    makeAllAngry(s);
    popup(s, CENTER_X - 8 * SUB, 96 * SUB, 'SBRIGATI!');
    emit(s, 'hurry');
  }
  if (s.levelTick === T.POWER_SPAWN) spawnPowerUp(s, null);
  // col Guardiano niente tempesta: la pressione la fa lui (SR-GUARDIANO)
  if (!s.level.palestra && !s.level.guardiano && s.levelTick >= T.STORM && s.storm === null && players(s).some(inGioco)) {
    s.storm = { x: CENTER_X, y: -ENT };
    // il jingle del fulmine solo al primo arrivo, non quando ricompare cambiando stanza (SR-MUSICA)
    if (s.levelTick === T.STORM) emit(s, 'tempesta');
  }
  if (!s.level.palestra && tuttoVuoto(s)) {
    // col bastone le bolle rimaste diventano torte (SR-BASTONE), che valgono più delle pannocchie
    const raccolto = !s.bastone && raccoltoAttivo(s) !== null && s.bubbles.length > 0;
    if (raccolto) bolleInPannocchie(s);
    const righe = premiFineSchema(s, raccolto ? 2 : 0);
    if (s.bastone) pioggiaDiTorte(s, righe);
    s.mode = 'clear';
    s.modeTimer = s.bastone ? T.CLEAR_BASTONE : raccolto ? T.CLEAR_RACCOLTO : T.CLEAR;
    s.storm = null;
    s.seeds = [];
    emit(s, 'clear');
  }
}

/** Avanza la simulazione di un tick. Muta lo stato; gli eventi sonori del tick sono in s.events. */
/**
 * Rientro in cooperativa (SR-2P): chi è fuori preme BOLLA e prende in prestito una vita dal compagno,
 * purché al compagno ne resti almeno una oltre a quella in gioco.
 */
function rientro(s: GameState, ins: readonly Turno[]): void {
  if (!s.player2) return;
  for (const t of ins) {
    const altro = t.p === s.player ? s.player2 : s.player;
    if (!t.pressedFire || !isOut(t.p) || altro.lives < 2) continue;
    altro.lives -= 1;
    t.p.lives = 1;
    t.p.powers = { ...NO_POWERS };
    respawn(s, t.p);
    emit(s, 'start');
  }
}

/** Avanza la simulazione di un tick. `input2` comanda il secondo giocatore, se c'è. */
// ---------------------------------------------------------------- titolo e demo (SR-TITOLO, SR-DEMO)

/** Torna alla schermata d'inizio, sulla schermata d'attesa con la demo dietro. */
function tornaAlTitolo(s: GameState): void {
  s.mode = 'title';
  s.titolo = 'attesa';
  s.menuVoce = 0;
  s.modeTimer = 0;
}

/** Voci del menu del titolo: due giocatori solo dove c'è una tastiera per due. */
export function vociMenu(s: GameState): VoceMenu[] {
  if (s.titolo === 'opzioni') return ['gioco', 'about', 'indietro'];
  return s.allow2P ? ['uno', 'due', 'opzioni'] : ['uno', 'opzioni'];
}

/**
 * Schermata d'inizio (SR-TITOLO). In attesa qualunque tasto apre il menu. Nel menu SU (salto) e GIU'
 * (scudo) spostano il cursore, come anche sinistra e destra, in tutti i menu; BOLLA conferma, e sulla
 * voce del gioco lo cambia; ABOUT mostra in due pagine come è nato il gioco e come è fatto;
 * un tasto passa alla pagina dopo e poi chiude. Senza tasti per MENU_ATTESA si torna all'attesa. La demo va sempre avanti.
 */
function titolo(s: GameState, input: Input, pressedJump: boolean, pressedFire: boolean, pressedShield: boolean): void {
  passoDemo(s);
  const pl = input.left && !s.prevInput.left;
  const pr = input.right && !s.prevInput.right;
  const qualcosa = pressedJump || pressedFire || pressedShield || pl || pr;
  if (s.titolo === 'attesa') {
    if (qualcosa) {
      s.titolo = 'menu';
      s.menuVoce = 0;
      s.modeTimer = 0;
      emit(s, 'menu');
    }
    return;
  }
  s.modeTimer = qualcosa ? 0 : s.modeTimer + 1;
  if (s.modeTimer >= MENU_ATTESA) {
    tornaAlTitolo(s);
    return;
  }
  if (s.titolo === 'about' || s.titolo === 'about2') {
    // ogni pagina resta finché non si preme un tasto: dalla prima alla seconda, poi alle opzioni sulla voce ABOUT
    if (qualcosa && s.titolo === 'about') {
      s.titolo = 'about2';
      emit(s, 'menu');
    } else if (qualcosa) {
      s.titolo = 'opzioni';
      s.menuVoce = vociMenu(s).indexOf('about');
      emit(s, 'menu');
    }
    return;
  }
  const voci = vociMenu(s);
  const voce = voci[s.menuVoce] ?? voci[0]!;
  // stessi tasti in tutti i menu (v1.37.1): ogni freccia sposta il cursore, BOLLA conferma
  const su = pressedJump || pl;
  const giu = pressedShield || pr;
  if (su || giu) {
    s.menuVoce = (s.menuVoce + (giu ? 1 : voci.length - 1)) % voci.length;
    emit(s, 'menu');
    return;
  }
  if (!pressedFire) return;
  if (voce === 'gioco') {
    // la voce del gioco passa da campagna a casuale e viceversa
    s.menu = VARIANTS[(VARIANTS.indexOf(s.menu) + 1) % VARIANTS.length] ?? 'classic';
    emit(s, 'menu');
  } else if (voce === 'uno' || voce === 'due') {
    startGame(s, s.menu, voce === 'due' ? 2 : 1);
  } else if (voce === 'opzioni') {
    s.titolo = 'opzioni';
    s.menuVoce = 0;
    emit(s, 'menu');
  } else if (voce === 'about') {
    s.titolo = 'about';
    emit(s, 'menu');
  } else if (voce === 'indietro') {
    s.titolo = 'menu';
    s.menuVoce = vociMenu(s).indexOf('opzioni');
    emit(s, 'menu');
  }
}

/** Una demo nuova su uno schema a caso della campagna, tranne quelli bui (SR-DEMO). */
export function nuovaDemo(seme: number, natale: boolean): Demo {
  const scelti = schemiDemo(CAMPAGNA);
  const d = createGame(seme);
  d.natale = natale;
  startGame(d, 'classic');
  const idx = scelti[randInt(d, scelti.length)] ?? 0;
  if (idx > 0) loadLevel(d, idx);
  d.mode = 'play';
  // tante vite: la demo deve durare, non finire alla terza caduta
  d.player.lives = MAX_LIVES;
  d.events = [];
  return { s: d, verso: 1, fermo: 0, ultimaX: d.player.x, svolta: 0, fine: 0 };
}

/**
 * Un passo della demo del titolo (SR-DEMO). Senza suoni (i suoi eventi non arrivano alla pagina) e
 * senza toccare punti e record della partita vera. Finito lo schema, perse le vite o passato
 * DEMO_DURATA, dopo un attimo riparte su un altro schema a caso.
 */
export function passoDemo(s: GameState): void {
  const d = s.demo;
  if (!d || d.fine >= DEMO_FINE) {
    s.demoConta += 1;
    s.demo = nuovaDemo((Math.imul(s.rng ^ 0x5bd1e995, 31) + Math.imul(s.demoConta, 0x9e3779b1)) | 0, s.natale);
    return;
  }
  const finita = d.s.mode !== 'play' || d.s.levelTick >= DEMO_DURATA;
  if (finita) d.fine += 1;
  // finito lo schema si lascia vedere lo scoppio delle ultime bolle, poi si cambia
  // i suoi eventi restano nel suo stato: la pagina suona solo quelli della partita vera
  if (d.s.mode === 'play' || d.s.mode === 'clear') step(d.s, pilota(d));
}

export function step(s: GameState, input: Input, input2: Input = NO_INPUT): void {
  s.events.length = 0;
  if (s.dev.enabled && s.dev.select) {
    // col selettore aperto il gioco resta fermo: si sceglie e si conferma
    if (input.left && !s.prevInput.left) devMoveCursor(s, -1);
    if (input.right && !s.prevInput.right) devMoveCursor(s, 1);
    if (input.jump && !s.prevInput.jump) devMoveCursor(s, -4);
    if (input.shield && !s.prevInput.shield) devMoveCursor(s, 4);
    if (input.fire && !s.prevInput.fire) devConfirmSelect(s);
    s.prevInput = { ...input };
    s.tick += 1;
    return;
  }
  if (s.scroll) {
    // scorrimento verso lo schema successivo: tutto fermo finché non arriva (SR-SCROLL)
    s.scroll.t += 1;
    if (s.scroll.t >= T.SCROLL) s.scroll = null;
    s.prevInput = { ...input };
    s.prevInput2 = { ...input2 };
    s.tick += 1;
    return;
  }
  if (s.transit) {
    // passaggio fra stanze: tutto fermo, cronometro compreso, finché la transizione non finisce
    s.transit.t -= 1;
    if (s.transit.t <= 0) s.transit = null;
    s.prevInput = { ...input };
    s.tick += 1;
    return;
  }
  const pressedJump = input.jump && !s.prevInput.jump;
  const pressedFire = input.fire && !s.prevInput.fire;
  const pressedShield = input.shield && !s.prevInput.shield;
  const pressedAny = pressedJump || pressedFire;
  const ins: Turno[] = [{ p: s.player, input, pressedJump, pressedFire, pressedShield }];
  if (s.player2) {
    const prev = s.prevInput2;
    ins.push({
      p: s.player2, input: input2,
      pressedJump: input2.jump && !prev.jump, pressedFire: input2.fire && !prev.fire, pressedShield: input2.shield && !prev.shield,
    });
  }
  switch (s.mode) {
    case 'title':
      titolo(s, input, pressedJump, pressedFire, pressedShield);
      break;
    case 'intro':
      s.modeTimer -= 1;
      if (s.modeTimer <= 0) s.mode = 'play';
      break;
    case 'play':
      rientro(s, ins);
      updateWorld(s, ins);
      if (s.mode === 'play') levelRules(s);
      break;
    case 'clear':
      updateWorld(s, ins);
      if (s.mode === 'clear') {
        s.modeTimer -= 1;
        if (s.modeTimer <= 0) {
          if (s.variant === 'random' || s.levelIndex + 1 < levelSet(s.variant).length) {
            const finito = s.level;
            const da = players(s).map((p) => ({ x: p.x, y: p.y }));
            loadLevel(s, s.levelIndex + 1);
            emit(s, 'schema');
            s.scroll = { from: finito, da, t: 0 };
          } else {
            s.mode = 'victory';
            s.modeTimer = 0;
            recordScore(s);
          }
        }
      }
      break;
    case 'gameover':
      s.modeTimer -= 1;
      if (s.modeTimer <= 0 || (s.modeTimer < T.GAMEOVER - 60 && pressedAny)) tornaAlTitolo(s);
      break;
    case 'victory':
      s.modeTimer += 1;
      updatePopups(s);
      if (s.modeTimer > T.VICTORY_LOCK && pressedAny) {
        s.loop += 1;
        loadLevel(s, 0);
        emit(s, 'schema');
      }
      break;
  }
  s.prevInput = { ...input };
  s.prevInput2 = { ...input2 };
  s.tick += 1;
}

// ---------------------------------------------------------------- modalità sviluppatore

/**
 * Comandi di sviluppo (SR-DEV). Sono funzioni esplicite, non scorciatoie dentro `step`: la
 * simulazione normale resta identica quando `dev.enabled` è falso, e ogni comando che altera
 * l'andamento marca `dev.used` per escludere la partita dal record.
 */
export const DEV_MAX_LEVEL = 99;

function devTouch(s: GameState): void {
  s.dev.used = true;
}

/** Accende o spegne i comandi di sviluppo. Spegnendoli si azzera anche ciò che avevano attivato. */
export function devEnable(s: GameState, on: boolean): void {
  s.dev.enabled = on;
  if (!on) {
    s.dev.select = false;
    s.dev.panel = false;
    s.dev.godMode = false;
    s.dev.forced = null;
  }
}

/** Numero di livelli selezionabili nella variante corrente. */
export function levelCount(s: GameState): number {
  return s.variant === 'random' ? DEV_MAX_LEVEL + 1 : levelSet(s.variant).length;
}

/** Salta al livello indicato (indice 0-based), limitato all'intervallo valido. */
export function devGoToLevel(s: GameState, idx: number): void {
  if (!s.dev.enabled) return;
  const max = levelCount(s) - 1;
  const target = Math.max(0, Math.min(max, idx));
  // startGame azzera dev.used: va chiamata PRIMA di marcare la partita (SSR-DEV-10)
  if (s.mode === 'title') startGame(s, s.menu);
  devTouch(s);
  loadLevel(s, target);
}

export function devStepLevel(s: GameState, delta: number): void {
  devGoToLevel(s, s.levelIndex + delta);
}

/** Cambia variante (classica/casuale) ricominciando dal livello equivalente. */
export function devSetVariant(s: GameState, variant: Variant): void {
  if (!s.dev.enabled || s.variant === variant) return;
  devTouch(s);
  s.variant = variant;
  s.menu = variant;
  loadLevel(s, Math.min(s.levelIndex, levelCount(s) - 1));
}

/** Forza la famiglia di schema nella casuale; `null` torna all'estrazione normale. */
export function devForce(s: GameState, forced: Dev['forced']): void {
  if (!s.dev.enabled) return;
  devTouch(s);
  s.dev.forced = forced;
  if (s.variant === 'random') loadLevel(s, s.levelIndex);
}

/** Scorre le lettere A–Z come schema forzato (solo casuale). */
export function devCycleLetter(s: GameState, delta: number): void {
  if (!s.dev.enabled) return;
  const cur = s.dev.forced?.letter;
  const i = cur ? cur.charCodeAt(0) - 65 : -1;
  const next = String.fromCharCode(65 + ((i + delta + 26 * 2) % 26));
  devForce(s, { family: 'lettera', letter: next });
}

/** Scorre le famiglie di schema (l'ultimo passo torna all'estrazione normale). */
export function devCycleFamily(s: GameState): void {
  if (!s.dev.enabled) return;
  const cur = s.dev.forced?.family;
  const i = cur ? FAMILIES.indexOf(cur as Family) : -1;
  const next = FAMILIES[i + 1];
  devForce(s, next ? { family: next } : null);
}

/** Nome della voce del selettore per la palestra (SR-SEL-PARTI). */
export const PALESTRA_VOCE = 'PALESTRA';

/** Le voci di primo livello del selettore: le parti della campagna, poi la palestra. */
function vociParti(): { nome: string; n: number }[] {
  return [...PARTI_CAMPAGNA.map((p) => ({ nome: p.nome, n: p.indici.length })), { nome: PALESTRA_VOCE, n: PALESTRE.length }];
}

/** Gli schemi della parte aperta nel selettore: indici di campagna, o di palestra per l'ultima voce. */
function schemiParte(parte: number): number[] {
  return PARTI_CAMPAGNA[parte]?.indici ?? PALESTRE.map((_, i) => i);
}

function inPalestra(parte: number): boolean {
  return parte >= PARTI_CAMPAGNA.length;
}

/**
 * Apre/chiude il selettore di livello (SSR-SEL, SR-SEL-PARTI). Nella classica si sceglie prima la
 * parte della discesa, poi lo schema; il selettore si apre già sulla parte e sullo schema in corso.
 */
export function devToggleSelect(s: GameState): void {
  if (!s.dev.enabled) return;
  s.dev.select = !s.dev.select;
  if (!s.dev.select) return;
  if (s.variant === 'random') {
    s.dev.parte = null;
    s.dev.cursor = Math.min(s.levelIndex, selectCount(s) - 1);
    return;
  }
  if (s.level.palestra) {
    s.dev.parte = PARTI_CAMPAGNA.length;
    s.dev.cursor = 1 + Math.max(0, PALESTRE.findIndex((d) => d.name === s.level.name));
    return;
  }
  const parte = PARTI_CAMPAGNA.findIndex((p) => p.indici.includes(s.levelIndex));
  s.dev.parte = parte >= 0 ? parte : null;
  s.dev.cursor = parte >= 0 ? 1 + (PARTI_CAMPAGNA[parte]?.indici.indexOf(s.levelIndex) ?? 0) : 0;
}

/**
 * Quante voci mostra il selettore: nella casuale i primi 24 schemi; nella classica le parti (più la
 * palestra), oppure, a parte aperta, la voce per tornare alle parti seguita dagli schemi della parte.
 */
export function selectCount(s: GameState): number {
  if (s.variant === 'random') return 24;
  return s.dev.parte === null ? vociParti().length : 1 + schemiParte(s.dev.parte).length;
}

export function devMoveCursor(s: GameState, delta: number): void {
  if (!s.dev.enabled || !s.dev.select) return;
  const n = selectCount(s);
  s.dev.cursor = (((s.dev.cursor + delta) % n) + n) % n;
}

/** Conferma la voce evidenziata: apre la parte, torna alle parti, o carica lo schema e chiude. */
export function devConfirmSelect(s: GameState): void {
  if (!s.dev.enabled || !s.dev.select) return;
  if (s.variant === 'random') {
    s.dev.select = false;
    devGoToLevel(s, s.dev.cursor);
    return;
  }
  const parte = s.dev.parte;
  if (parte === null) {
    s.dev.parte = s.dev.cursor;
    s.dev.cursor = 1;
    return;
  }
  if (s.dev.cursor === 0) {
    s.dev.parte = null;
    s.dev.cursor = parte;
    return;
  }
  const idx = schemiParte(parte)[s.dev.cursor - 1] ?? 0;
  s.dev.select = false;
  if (inPalestra(parte)) devGoToGym(s, idx);
  else devGoToLevel(s, idx);
}

/** Titolo del selettore, per il rendering. */
export function selectTitle(s: GameState): string {
  if (s.variant === 'random') return 'SCEGLI IL LIVELLO';
  if (s.dev.parte === null) return 'SCEGLI LA PARTE';
  return `${vociParti()[s.dev.parte]?.nome ?? ''}: SCEGLI LO SCHEMA`;
}

/** Testo della voce del selettore, per il rendering. */
export function selectLabel(s: GameState, idx: number): string {
  if (s.variant === 'random') return `${idx + 1} SCHEMA ${idx + 1}`;
  if (s.dev.parte === null) {
    const v = vociParti()[idx];
    return v ? `${v.nome} (${v.n})` : '?';
  }
  if (idx === 0) return '< PARTI';
  const i = schemiParte(s.dev.parte)[idx - 1] ?? 0;
  if (inPalestra(s.dev.parte)) return PALESTRE[i]?.name ?? '?';
  return `${i + 1} ${levelSet(s.variant)[i]?.name ?? '?'}`;
}

export function devToggleGod(s: GameState): void {
  if (!s.dev.enabled) return;
  devTouch(s);
  s.dev.godMode = !s.dev.godMode;
  if (s.dev.godMode) s.player.invuln = 0;
}

export function devTogglePanel(s: GameState): void {
  if (!s.dev.enabled) return;
  s.dev.panel = !s.dev.panel;
}

/** Elimina i nemici a schermo: serve a raggiungere in fretta il livello successivo. */
export function devClearEnemies(s: GameState): void {
  if (!s.dev.enabled) return;
  devTouch(s);
  s.enemies = [];
  s.bubbles = s.bubbles.filter((b) => !b.trapped);
  s.seeds = [];
}

/** Apre uno schema della palestra (SR-GYM): prove fuori campagna, solo coi comandi di sviluppo. */
export function devGoToGym(s: GameState, i = 0): void {
  if (!s.dev.enabled) return;
  if (s.mode === 'title') startGame(s, 'classic');
  devTouch(s);
  s.dev.select = false;
  startRooms(s, parseRooms(PALESTRE[i] ?? PALESTRE[0]!));
}

/** Accende o spegne la notte sullo schema corrente, tutte le stanze (solo presentazione). */
export function devToggleNight(s: GameState): void {
  if (!s.dev.enabled) return;
  const notte = !s.level.notte;
  s.level = { ...s.level, notte };
  s.rooms = s.rooms.map((r, i) => (i === s.room ? { ...r, level: s.level } : { ...r, level: { ...r.level, notte } }));
}

/** Ricarica il livello corrente da capo. */
export function devRestart(s: GameState): void {
  if (!s.dev.enabled) return;
  devTouch(s);
  if (s.level.palestra) startRooms(s, parseRooms(PALESTRE.find((d) => d.name === s.level.name) ?? PALESTRE[0]!));
  else loadLevel(s, s.levelIndex);
}

/** Fa comparire un power-up (ciclando i tipi) sul giocatore. */
export function devGivePower(s: GameState, kind?: PowerKind): void {
  if (!s.dev.enabled) return;
  devTouch(s);
  const k = kind ?? POWER_KINDS[randInt(s, POWER_KINDS.length)] ?? 'scarpe';
  s.powerups = [];
  spawnPowerUp(s, { x: s.player.x, y: s.player.y }, k);
}

export function devAddLife(s: GameState): void {
  if (!s.dev.enabled) return;
  devTouch(s);
  s.player.lives = Math.min(MAX_LIVES, s.player.lives + 1);
}
