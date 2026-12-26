/**
 * Tipi e costanti della simulazione. Nessuna dipendenza da DOM, rendering o audio (SR-ARC-01).
 * Tutte le grandezze spaziali sono interi in sub-pixel: 1 px = SUB unità (SSR-DET-01).
 */
export const SUB = 16;
export const TILE_PX = 8;
export const TILE = TILE_PX * SUB;
export const COLS = 32;
export const ROWS = 26;
export const ENT_PX = 16;
export const ENT = ENT_PX * SUB;
export const FIELD_W = COLS * TILE;
export const FIELD_H = ROWS * TILE;
/** Limiti orizzontali per il bordo sinistro di un'entità (muri spessi 2 tile). */
export const WALL_L = 2 * TILE;
export const WALL_R = FIELD_W - 2 * TILE - ENT;
/** Quota minima (sotto il soffitto) per chi sale. */
export const TOP_Y = TILE;
export const CENTER_X = (FIELD_W - ENT) / 2;
export const FLY_MAX_Y = FIELD_H - TILE - ENT;

export const GRAVITY = 3;
export const MAX_FALL = 32;
export const JUMP_V = -68;
export const HOP_V = -56;
/** Nell'acqua vera (SR-ACQUA) si salta più basso: la rana e i mostri di terra sono invischiati. */
export const JUMP_V_ACQUA = -52;
export const HOP_V_ACQUA = -42;
export const BOUNCER_V = -56;
export const SEED_V = 32;
/** Tick in cui una pressione di SALTO resta "prenotata" (per terra e per le bolle). */
export const JUMP_BUFFER = 8;
export const WALK = 20;
export const WALK_FAST = 30;
/** Scudo: 18 tick ≈ 300 ms a 60 Hz. */
export const SHIELD_TICKS = 18;
export const SHIELD_START = 2;
export const SHIELD_MAX = 4;
/** Raggio d'azione dello scudo, dal centro del giocatore. */
export const SHIELD_RADIUS = 44 * SUB;
export const KNOCK_VX = 44;
export const KNOCK_VY = -40;
export const KNOCK_TICKS = 24;
export const STUN_TICKS = 120;

/** Acqua: bolle che salgono dal basso; scoppiate liberano un fiotto che scorre. */
/** Tetto ai nemici a schermo: oltre, un Chicco che scappa non si raddoppia più. */
export const MAX_ENEMIES = 14;

export const WATER_EVERY = 540;
export const WATER_MAX = 2;
export const WATER_RISE = 12;
export const WATER_DROPS = 7;
export const WATER_VX = 40;
export const WATER_LIFE = 420;
/** Spinta impressa al giocatore travolto, e tick di respiro guadagnati saltando. */
export const WATER_DRAG = 22;
export const WATER_FREE = 26;

/** I nemici accelerano col passare del livello: +10% ogni RAMP_STEP, fino a +50%. */
export const RAMP_STEP = 600;
export const RAMP_MAX = 5;
export const BUBBLE_V0 = 72;
export const BUBBLE_V0_LONG = 96;
export const BUBBLE_DECEL = 4;
export const FLOAT_V = 8;
export const STORM_V = 10;
export const MAX_BUBBLES = 24;
export const START_LIVES = 3;
export const MAX_LIVES = 9;
export const MAX_POWERUPS = 2;

export const TICKS_PER_SEC = 60;

/** Durate in tick (60 Hz). */
/** Schermata d'inizio (SR-TITOLO, SR-DEMO). */
/** Il Guardiano (SR-GUARDIANO): fulmini per imbollarlo, velocità, tempi, mostri in campo. */
export const GUARDIANO_VITA = 5;
/** Negli ultimi colpi trema. */
export const GUARDIANO_TREMA = 2;
export const GUARDIANO_V = 5;
export const GUARDIANO_SPARO = 240;
export const GUARDIANO_NASCITA = 720;
/** Fin dove scende: la sua parte bassa resta sopra la testa di una rana a terra (riga 22). */
export const GUARDIANO_Y_MIN = 2 * 128;
export const GUARDIANO_Y_MAX = 18 * 128;
/** Dopo tanto tempo imbollato ne esce, con un terzo della vita. */
export const GUARDIANO_FUGA = 600;
export const GUARDIANO_MOSTRI_MAX = 5;
export const GUARDIANO_PREMIO = 10_000;
export const LUCE_V = 14;
export const LUCE_VITA = 600;
export const LUCI_MAX = 2;
export const SAETTA_V = 96;
/** Ogni quanti tick entra dal basso una bolla fulmine, e quante al più insieme. */
export const FULMINE_OGNI = 150;
export const FULMINI_MAX = 3;
/** Fra quali righe le bolle fulmine si fermano a mezz'aria, alla quota scelta quando entrano. */
export const FULMINE_QUOTA_MIN = 9;
export const FULMINE_QUOTA_RIGHE = 12;
/** Passo della bolla fulmine che vaga, in sottopixel a tick, di lato e verso la sua quota. */
export const FULMINE_VAGA = 8;

/** Volo del mostro sconfitto (SR-SPIRITO): spinta di lato (più un poco a caso) e verso l'alto. */
export const SPIRITO_VX = 28;
export const SPIRITO_VX_CASO = 16;
export const SPIRITO_VY = -60;

export const DEMO_DURATA = 60 * 45;
export const DEMO_FINE = 90;
export const MENU_ATTESA = 60 * 30;

export const T = {
  FIRE_CD: 14,
  /** Dopo un rimbalzo le bolle non scoppiano al contatto per questi tick. */
  BOUNCE_GRACE: 10,
  SPIT_CD: 130,
  SPIT_CD_ANGRY: 70,
  SEED_LIFE: 300,
  GHOST_ON: 150,
  GHOST_OFF: 90,
  GHOST_OFF_ANGRY: 60,
  FIRE_CD_RAPID: 7,
  TRAP_TIME: 480,
  TRAP_TIME_ANGRY: 300,
  /** Il Chicco resta poco nella bolla: se non lo si scoppia in fretta, esce e si raddoppia. */
  TRAP_TIME_POPPER: 180,
  BUBBLE_LIFE: 600,
  ITEM_LIFE: 600,
  /** Il bonus appena nato non è raccoglibile: evita la raccolta nello stesso tick dello scoppio. */
  ITEM_GRACE: 24,
  DEATH: 90,
  INVULN: 150,
  INTRO: 90,
  CLEAR: 150,
  GAMEOVER: 240,
  VICTORY_LOCK: 90,
  HURRY: 1800,
  STORM: 2700,
  POPUP: 50,
  /** Le scritte dei premi di fine schema restano di più, per leggerle (SR-SERIE). */
  POPUP_PREMI: 150,
  /** Durata del passaggio da una stanza all'altra (~0,4 s): il mondo resta fermo. */
  DOOR: 24,
  /** Durata dello scorrimento fra uno schema e il successivo (SR-SCROLL). */
  SCROLL: 120,
  POWER_SPAWN: 600,
  POWER_LIFE: 600,
  FREEZE: 360,
  /** Fase d'ingresso nei primi due schemi della campagna: un secondo (SR-SETTLE, v1.28). */
  SETTLE: 60,
  /** I volanti, che non si posano, restano inerti per mezzo secondo. */
  SETTLE_VOLO: 30,
  /** Pipistrello (SR-PIPI): tick di volo calmo e piatto prima di impazzire. */
  PIPI_CALMO: 180,
  /** Guizzo (SR-GUIZZO): pausa media fra due salti fuori dall'acqua. */
  GUIZZO_SALTO: 150,
  /** Fine schema con le bolle in pannocchie: più tempo per raccoglierle (SR-RACCOLTO). */
  CLEAR_RACCOLTO: 330,
  /** Bolla del compagno che spinge (SR-SPINTA): tick di spinta dopo l'ultimo contatto. */
  SPINTA: 14,
  /** Lacrime di chi è stato spinto (SR-SPINTA). */
  PIANTO: 60,
  /** Fine schema col bastone: tempo per raccogliere le torte che piovono (SR-BASTONE). */
  CLEAR_BASTONE: 390,
  /** Bonus lampo (SR-LAMPO): schema finito entro 20 s, o entro 40 s. */
  LAMPO_1: 1200,
  LAMPO_2: 2400,
} as const;

/** Serie senza morire (SR-SERIE): premio per schema della serie, fino a SERIE_MAX schemi (solo punti, v1.33). */
export const SERIE_PREMIO = 1000;
export const SERIE_MAX = 5;
/** Vite extra dai punti (SR-VITE-PUNTI, v1.33): la prima a VITA_PRIMA, poi a ogni multiplo di VITA_PASSO. */
export const VITA_PRIMA = 50_000;
export const VITA_PASSO = 150_000;
/** Mostri sconfitti (SR-MOSTRI): notifica e power-up ogni MOSTRI_SOGLIA, bastone ogni MOSTRI_BASTONE. */
export const MOSTRI_SOGLIA = 25;
export const MOSTRI_BASTONE = 100;
/** Bonus lampo (SR-LAMPO). */
export const LAMPO_PREMIO_1 = 3000;
export const LAMPO_PREMIO_2 = 1000;
/** Torte del bastone (SR-BASTONE). */
export const TORTE = 8;
export const TORTA_VALUE = 2000;
/** Ghiaccio (SR-GHIACCIO): accelerazione e attrito a terra, in subpixel per tick per tick. */
/** Roccia friabile (SR-FRIABILE): colpi di bolla per romperla. */
export const FRIABILE_COLPI = 3;
/** Pelosetto (SR-PELOSETTO): colpi per imbollarlo, spinta all'indietro dei primi, salita della sua bolla. */
export const PELOSETTO_COLPI = 3;
export const PELOSETTO_ARRETRA = 28;
export const BOLLA_LEGGERA_V = 40;
/** Vento a raffiche (SR-VENTO): prima raffica dopo VENTO_PRIMA tick, poi raffiche di VENTO_RAFFICA ogni VENTO_CICLO; spinta in subpixel per tick. */
export const VENTO_PRIMA = 480;
export const VENTO_RAFFICA = 110;
export const VENTO_CICLO = 300;
export const VENTO_V = 44;
export const GHIACCIO_ACC = 2;
export const GHIACCIO_ATTRITO = 1;
/** Velocità della spinta della bolla del compagno (SR-SPINTA), in subpixel per tick. */
export const SPINTA_V = 40;

export const ENEMY_KINDS = ['walker', 'flier', 'hopper', 'spitter', 'bouncer', 'ghost', 'popper', 'cubo', 'guizzo', 'pipistrello', 'pelosetto'] as const;
export type EnemyKind = (typeof ENEMY_KINDS)[number];

export const ITEM_KINDS = ['mela', 'stella', 'diamante', 'pannocchia', 'torta'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

/** Power-up: i primi tre sono persistenti fino alla vita persa, gli altri immediati o a tempo. */
export const POWER_KINDS = ['scarpe', 'gittata', 'raffica', 'clessidra', 'bomba', 'cuore', 'scudo', 'bastone'] as const;
export type PowerKind = (typeof POWER_KINDS)[number];

export interface Powers {
  speed: boolean;
  range: boolean;
  rapid: boolean;
  /** Scudo potenziato: oltre a respingere, stordisce i nemici colpiti. */
  shield: boolean;
}

export const SFX_NAMES = [
  'jump', 'shoot', 'trap', 'pop', 'pickup', 'death',
  'clear', 'hurry', 'escape', 'start', 'bounce', 'powerup', 'spit', 'menu', 'shield', 'empty', 'stun',
  'water', 'splash', 'split', 'door', 'pianto', 'serie', 'crepa', 'frana', 'vento',
  // il Guardiano (SR-GUARDIANO): palla di luce sparata, saetta, colpo di spalle, sguardo che spegne
  'luce', 'saetta', 'colpo', 'sguardo',
  // jingle (SR-MUSICA): inizio partita, inizio di uno schema nuovo, arrivo della tempesta
  'partita', 'schema', 'tempesta',
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

export interface Input {
  left: boolean;
  right: boolean;
  jump: boolean;
  fire: boolean;
  shield: boolean;
}

export type Facing = 1 | -1;

export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
}

export interface Player extends Body {
  facing: Facing;
  lives: number;
  invuln: number;
  /** Tick residui dell'animazione di morte; 0 = vivo. */
  dead: number;
  fireCd: number;
  anim: number;
  powers: Powers;
  /** Pressione di SALTO prenotata (tick residui). */
  jumpBuf: number;
  /** Tick residui in cui toccare una bolla non la fa scoppiare (dopo un rimbalzo). */
  bubbleGrace: number;
  /** Cariche di scudo rimaste (poche: si ricaricano a ogni livello). */
  shields: number;
  /** Tick in cui l'acqua non trascina, guadagnati saltando. */
  waterFree: number;
  /** Tick residui di scudo attivo. */
  shieldTicks: number;
  /** Schemi superati di fila senza perdere vite (SR-SERIE). */
  serie: number;
  /** Mostri sconfitti nella partita (SR-MOSTRI). */
  mostri: number;
  /** Ha perso una vita in questo schema (interrompe la serie). */
  mortoQui: boolean;
  /** Spinta della bolla del compagno (SR-SPINTA): tick residui e velocità imposta. */
  spinta: number;
  spintaVx: number;
  /** Tick residui di pianto dopo una spinta (SR-SPINTA). */
  piange: number;
}

export interface Enemy extends Body {
  id: number;
  kind: EnemyKind;
  facing: Facing;
  angry: boolean;
  timer: number;
  /** Spettro in fase incorporea: non intrappolabile e innocuo. */
  phased: boolean;
  /** Tick residui di spinta dello scudo: l'IA è sospesa e il nemico non ferisce. */
  knock: number;
  knockVx: number;
  knockVy: number;
  /** Tick residui di stordimento (scudo potenziato): fermo e innocuo. */
  stun: number;
  /** Fase d'ingresso: scende in posizione e resta inerte, catturabile ma innocuo. */
  asleep: number;
  /** Quadrotto: sta risalendo lo schema verso l'alto (SR-CUBO). */
  sale?: boolean;
  /** Quadrotto: tick consecutivi senza spostarsi in orizzontale (incastrato). */
  fermo?: number;
  /** Quadrotto: sta saltando in avanti per scavalcare un bordino; in volo non si gira. */
  balzo?: boolean;
  /** Guizzo: quota a cui sta nuotando (sub-pixel). */
  quota?: number;
  /** Fase d'ingresso che finisce appena il mostro si posa (dal terzo schema, SR-SETTLE). */
  sveglia?: boolean;
  /** Pelosetto: bolle già prese senza essere imbollato (SR-PELOSETTO). */
  colpi?: number;
}

export interface Trapped {
  kind: EnemyKind;
  angry: boolean;
}

export interface Bubble {
  id: number;
  x: number;
  y: number;
  vx: number;
  phase: 'shot' | 'float';
  age: number;
  trapped: Trapped | null;
  /** Tick residui di schiacciamento visivo dopo un rimbalzo. */
  squash: number;
  /** Bolla leggera del Pelosetto: sale molto più veloce (SR-PELOSETTO). */
  leggera?: boolean;
  /** Chi l'ha soffiata, in cooperativa (SR-SPINTA): 1 o 2. */
  di?: 1 | 2;
  /** Bolla fulmine (SR-GUARDIANO): scoppiata, lancia una saetta orizzontale. */
  fulmine?: true;
  /** Bolla fulmine: l'altezza dove smette di salire e resta a mezz'aria (SR-GUARDIANO). */
  quota?: number;
  /** Bolla fulmine che vaga: verso in cui va di lato. */
  vaga?: 1 | -1;
}

/**
 * Il Guardiano (SR-GUARDIANO): boss di passaggio davanti al portone del castello, grande il doppio
 * (32 pixel). Posizione dell'angolo in alto a sinistra.
 */
export interface Guardiano {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Dove guarda, cioè dove va: l'occhio è da questa parte, le spalle dall'altra. */
  facing: Facing;
  /** Fulmini che mancano per imbollarlo. */
  vita: number;
  /** Tick di lampo dopo un colpo. */
  colpito: number;
  /** Tick alla prossima palla di luce e al prossimo mostro. */
  sparo: number;
  nascita: number;
  /** Tick da quando è imbollato (0: libero). */
  imbollato: number;
}

/** Palla di luce del Guardiano (SR-GUARDIANO): lenta, dritta verso dove era la rana. */
export interface Luce {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

/** Saetta di una bolla fulmine (SR-GUARDIANO): corre in orizzontale attraverso tutto. */
export interface Saetta {
  id: number;
  x: number;
  y: number;
  vx: number;
  /** Chi l'ha liberata. */
  di: 1 | 2;
}

/** Proiettile sputato da Spruzzo. */
export interface Seed {
  id: number;
  x: number;
  y: number;
  vx: number;
  age: number;
}

export interface Item extends Body {
  id: number;
  kind: ItemKind;
  value: number;
  age: number;
  /** Mostro sconfitto che vola via girando: finché c'è, il premio non è ancora atterrato (SR-SPIRITO). */
  spirito?: EnemyKind;
}

export interface PowerUp extends Body {
  id: number;
  kind: PowerKind;
  age: number;
}

export interface Popup {
  x: number;
  y: number;
  text: string;
  ttl: number;
  /** Scritta ferma (i premi di fine schema, sotto LIVELLO COMPLETATO): non sale. */
  fisso?: boolean;
}

/** Bolla d'acqua che sale dal basso: scoppiandola si libera il fiotto. */
export interface WaterBubble {
  id: number;
  x: number;
  y: number;
  age: number;
  /** +1 scende dal soffitto, -1 sale dal pavimento. */
  dir: 1 | -1;
}

/** Goccia del fiotto: scorre sui ripiani e cade dai bordi. */
export interface WaterDrop extends Body {
  id: number;
  dir: 1 | -1;
  life: number;
  /** Chi ha rotto la bolla d'acqua: i punti dei nemici travolti vanno a lui (assente = primo giocatore). */
  by?: 2;
}

export interface Storm {
  x: number;
  y: number;
}

export interface Spawn {
  col: number;
  row: number;
}

/** Sorgente delle bolle d'acqua di uno schema. */
export type WaterFrom = 'sotto' | 'sopra';

export interface ParsedLevel {
  name: string;
  theme: number;
  waterFrom: WaterFrom;
  waterAfter: number;
  /** Ogni quanti tick arriva una bolla d'acqua; 0 = mai (SR-RIVA). */
  waterEvery: number;
  /** Porte sui muri laterali verso altre stanze dello stesso schema. */
  doors: Door[];
  /** Schema di prova (palestra): non finisce mai, niente SBRIGATI, tempesta né acqua. */
  palestra: boolean;
  /** Notte: solo presentazione, la simulazione non ne tiene conto (SR-NIGHT). */
  notte: boolean;
  /** I nemici entrano cadendo dal soffitto sopra il loro posto, come nel primo quadro del genere. */
  dallAlto: boolean;
  /** Riga del pelo dell'acqua vera (SR-ACQUA): da lì al pavimento c'è acqua. null = niente acqua. */
  acqua: number | null;
  /** Vento a raffiche che spinge in alto tutte le bolle (SR-VENTO). */
  vento: boolean;
  /** Schema del Guardiano (SR-GUARDIANO). */
  guardiano: boolean;
  /** Ordine dentro la parte della discesa, se lo schema lo fissa (SR-ATTI). */
  posto: number | null;
  /** ROWS stringhe di COLS caratteri: '#' ripiano, 'B' blocco, 'R' roccia friabile, '.' vuoto. */
  grid: string[];
  player: Spawn;
  /** Dove nasce la seconda rana, se lo schema lo dice ('Q', SR-P2): altrimenti come oggi (SR-2P). */
  player2: Spawn | null;
  enemies: { kind: EnemyKind; col: number; row: number }[];
}

export type Mode = 'title' | 'intro' | 'play' | 'clear' | 'gameover' | 'victory';

/**
 * Modalità sviluppatore: spenta di default, si attiva solo esplicitamente (hash #dev o F1).
 * Serve a provare un livello preciso senza rigiocare tutto. Una partita con dev attiva non
 * aggiorna il record (DEC-20) e lo dichiara a schermo.
 */
export interface Dev {
  /** Comandi di sviluppo disponibili. */
  enabled: boolean;
  /** Pannello dei comandi visibile. */
  panel: boolean;
  /** Invulnerabilità permanente. */
  godMode: boolean;
  /** Vero se in questa partita è stato usato un comando che altera l'andamento. */
  used: boolean;
  /** Schema forzato nella modalità casuale (null = estratto come di consueto). */
  forced: { family: string; letter?: string } | null;
  /** Selettore di livello aperto (solo con i comandi attivi). */
  select: boolean;
  /** Voce evidenziata nel selettore. */
  cursor: number;
  /** Parte della discesa aperta nel selettore (SR-SEL-PARTI); null = si sceglie la parte. */
  parte: number | null;
}

/** Classica: i livelli fatti a mano. Casuale: schemi generati all'infinito. */
export const VARIANTS = ['classic', 'random'] as const;
export type Variant = (typeof VARIANTS)[number];

/** Lato del muro in cui si apre una porta. */
export type DoorSide = 'sx' | 'dx';

/**
 * Porta fra stanze (SR-ROOMS): apertura alta tre tasselli nel muro laterale, a partire dalla riga
 * `row`; ci si passa stando in piedi sul davanzale (riga row + 3) e spingendo verso il muro.
 * Porta nella stanza `to`, alla porta del lato opposto.
 */
export interface Door {
  side: DoorSide;
  row: number;
  to: number;
}

/** Contenuto di una stanza: resta congelato finché il giocatore è altrove (SR-ROOMS). */
export interface RoomState {
  level: ParsedLevel;
  enemies: Enemy[];
  bubbles: Bubble[];
  items: Item[];
  powerups: PowerUp[];
  seeds: Seed[];
  waterBubbles: WaterBubble[];
  water: WaterDrop[];
}

export interface Transit {
  /** Verso del passaggio: +1 verso destra, -1 verso sinistra. */
  dir: 1 | -1;
  t: number;
}

/**
 * Scorrimento fra uno schema e il successivo (SR-SCROLL): lo schema finito sale e quello nuovo arriva
 * dal basso, per dare il senso della discesa. Le rane scendono dalla posizione in cui erano alla
 * partenza dello schema nuovo.
 */
export interface Scroll {
  /** Lo schema (o la stanza) appena finito. */
  from: ParsedLevel;
  /** Dove erano le rane quando è finito, in sub-pixel. */
  da: { x: number; y: number }[];
  t: number;
}

export type Titolo = 'attesa' | 'menu' | 'opzioni' | 'about' | 'about2';

/** Voci dei menu del titolo (SR-TITOLO). */
export type VoceMenu = 'uno' | 'due' | 'opzioni' | 'gioco' | 'about' | 'indietro';

/** Partita dimostrativa del titolo (SR-DEMO): uno schema a caso giocato da una rana guidata dal computer. */
export interface Demo {
  s: GameState;
  /** Memoria della guida automatica: verso di marcia, tempo da fermi, salto in corso, fine. */
  verso: Facing;
  fermo: number;
  ultimaX: number;
  svolta: number;
  fine: number;
}

export interface GameState {
  mode: Mode;
  variant: Variant;
  /** Voce selezionata nel menu del titolo. */
  menu: Variant;
  /** Seme degli schemi casuali della partita in corso. */
  randSeed: number;
  modeTimer: number;
  levelIndex: number;
  /** Giro completato (0 = primo). Dal secondo giro i nemici partono arrabbiati. */
  loop: number;
  level: ParsedLevel;
  levelTick: number;
  /** Bastone raccolto in questo schema: a fine schema piovono torte (SR-BASTONE). */
  bastone: boolean;
  /** Periodo natalizio (SR-NATALE), deciso all'avvio: rende scivoloso lo schema 2 (SR-GHIACCIO). */
  natale: boolean;
  /** Colpi presi da ogni tassello di roccia friabile (indice riga·COLS+colonna), SR-FRIABILE. */
  crepe: Record<number, number>;
  hurry: boolean;
  score: number;
  hiScore: number;
  player: Player;
  /** Secondo giocatore della cooperativa (SR-2P); null in partita da soli. */
  player2: Player | null;
  /** Punti del secondo giocatore: ognuno ha i suoi, come nei cabinati. */
  score2: number;
  /**
   * Schermata d'inizio (SR-TITOLO): 'attesa' col solo logo e PREMI UN TASTO sopra la demo; 'menu' con
   * un giocatore, due giocatori e opzioni; 'opzioni' con la scelta del gioco (campagna o casuale) e
   * ABOUT; 'about' col testo su come è nato il gioco, 'about2' con come è fatto.
   */
  titolo: Titolo;
  /** Voce del menu del titolo col cursore. */
  menuVoce: number;
  /** Il Guardiano, le sue palle di luce e le saette delle bolle fulmine (SR-GUARDIANO). */
  guardiano: Guardiano | null;
  luci: Luce[];
  saette: Saetta[];
  /** Partita dimostrativa che si gioca da sola dietro il titolo (SR-DEMO); null fuori dal titolo. */
  demo: Demo | null;
  /** Quante demo sono partite: dà il seme della prossima (SR-DEMO). */
  demoConta: number;
  /** Il dispositivo ha una tastiera per due (deciso dalla pagina, non dalla simulazione). */
  allow2P: boolean;
  enemies: Enemy[];
  bubbles: Bubble[];
  items: Item[];
  seeds: Seed[];
  powerups: PowerUp[];
  waterBubbles: WaterBubble[];
  water: WaterDrop[];
  /** Stanza corrente e contenuto di tutte le stanze dello schema (quella corrente è nei campi qui sopra). */
  room: number;
  rooms: RoomState[];
  /** Passaggio in corso fra due stanze: mentre dura il mondo è fermo. */
  transit: Transit | null;
  scroll: Scroll | null;
  /** Tick residui di congelamento dei nemici (clessidra). */
  freeze: number;
  popups: Popup[];
  storm: Storm | null;
  rng: number;
  nextId: number;
  prevInput: Input;
  prevInput2: Input;
  events: SfxName[];
  tick: number;
  dev: Dev;
}
