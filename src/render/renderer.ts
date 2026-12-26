/** Rendering Canvas 2D. Legge lo stato di gioco, non lo modifica mai. */
import {
  COLS, ENT_PX, GUARDIANO_FUGA, GUARDIANO_TREMA, GUARDIANO_VITA, ROWS, SHIELD_RADIUS, SHIELD_TICKS, SUB, T, TILE_PX,
  type Bubble, type EnemyKind, type Facing, type GameState, type ParsedLevel,
} from '../game/types';
import { ANGRY_BODY, BODY, EYES, FROG2_BODY, FROZEN_BODY, PALETTE, POWER_LOOK, SPRITES, expand, type SpriteName } from './sprites';
import { ghiaccio, isOut, raffica, players, selectCount, selectLabel, selectTitle, vociMenu } from '../game/sim';
import { DEV_LINE, curtain, devPanelLines, devPanelRect, scrollProgress, finalScore, introTitle, levelTag, menuSubtitle, mostriSconfitti, invitoTitolo, etichettaVoce, aiutoMenu, FIRMA, paginaAbout } from './texts';
import { fiocchi, LUCINE, lucinaAccesa, tasselliInnevati } from './natale';
import { drawNight } from './night';
import { grassBlades, type Blade } from './grass';
import { dripSpots, drips, type DripSpot } from './drips';
import { bestScale, drawPixelText, fitText, measure, textBox, type Align } from './pixelfont';
import { posaRana, type PosaRana } from './posa';
import { G_LATO, pixelGuardiano, portone } from './guardiano';

export const VIEW_W = 256;
export const VIEW_H = 224;
export const HUD_H = 16;
export const SCALE = 3;

export interface Theme {
  bg1: string;
  bg2: string;
  block: string;
  hi: string;
  lo: string;
  /** Tema erba (SR-ERBA): i ripiani sono zolle di terra con i fili d'erba sopra, di questi due verdi. */
  erba?: readonly [string, string];
  /** Riva (SR-RIVA): pietra bagnata, con velo d'acqua sopra e gocce che cadono dal bordo inferiore. */
  bagnato?: boolean;
  /** Fasce orizzontali (righe fino a `fino` compresa) con un aspetto diverso: la discesa nell'acqua. */
  fasce?: readonly Fascia[];
  /** Mostri vestiti d'acqua: pesciolino, libellula, gocce al posto dei semi. */
  acquatico?: boolean;
  /** Sott'acqua (SR-SCOGLI): alghe rade sugli scogli e bollicine che salgono dal fondo. */
  sottacqua?: boolean;
  /** Vesti proprie del tema: stesso mostro, altro aspetto (l'ape del Fiore, SR-FIORE). */
  vesti?: Partial<Record<EnemyKind, readonly [SpriteName, SpriteName]>>;
}

interface Fascia {
  fino: number;
  block: string;
  hi: string;
  lo: string;
  erba?: readonly [string, string];
  bagnato?: boolean;
}

/** L'aspetto dei ripiani a una data riga dello schema. */
export function fasciaDi(theme: Theme, row: number): Fascia {
  const f = theme.fasce?.find((x) => row <= x.fino);
  if (f) return f;
  return {
    fino: Infinity, block: theme.block, hi: theme.hi, lo: theme.lo,
    ...(theme.erba ? { erba: theme.erba } : {}), ...(theme.bagnato ? { bagnato: true } : {}),
  };
}

const SUOLO = { block: '#8a5a32', hi: '#c08850', lo: '#4e3018' } as const;
const MUSCHIO = { block: '#6f8a6a', hi: '#a7c49a', lo: '#3a5042' } as const;
const PIETRA = { block: '#5f8494', hi: '#a8d0dc', lo: '#2e4a58' } as const;
const ERBA: readonly [string, string] = ['#7fdc4a', '#4fae3a'];
/** Velo d'acqua e gocce. */
const ACQUA = { velo: '#7fd0e0', luce: '#e0fbff', goccia: '#9fe8ff' } as const;
export const THEMES: readonly Theme[] = [
  { bg1: '#10183a', bg2: '#2a1046', block: '#ff7ab6', hi: '#ffc2de', lo: '#a3326e' },
  { bg1: '#07262a', bg2: '#0a1636', block: '#5fe0c0', hi: '#c0fff0', lo: '#1f8a74' },
  { bg1: '#2a180a', bg2: '#1a0c28', block: '#ffb347', hi: '#ffe0a8', lo: '#b0621a' },
  { bg1: '#12122a', bg2: '#2a0e1e', block: '#9aa4ff', hi: '#dde0ff', lo: '#4a52b0' },
  // 4: erba, il primo tratto della discesa nell'acquitrino: prato verde, zolle di terra, niente rosa
  { bg1: '#2c5a36', bg2: '#163a26', ...SUOLO, erba: ERBA },
  // 5: la riva, primo schema dell'acqua: dall'erba in alto alla pietra bagnata in basso (SR-RIVA)
  {
    bg1: '#2c5a36', bg2: '#0d3a4a', ...PIETRA, bagnato: true, acquatico: true,
    fasce: [
      { fino: 8, ...SUOLO, erba: ERBA },
      { fino: 13, ...MUSCHIO, erba: ['#5fae4a', '#3f8a3a'], bagnato: true },
      { fino: 99, ...PIETRA, bagnato: true },
    ],
  },
  // 6: lo stagno basso, il resto del gruppo dell'acqua: pietra bagnata ovunque
  { bg1: '#0f4a52', bg2: '#08243a', ...PIETRA, bagnato: true, acquatico: true },
  // 7: gli scogli, terzo atto: sott'acqua, roccia scura con alghe rade e bollicine (SR-SCOGLI)
  {
    bg1: '#0a3050', bg2: '#04101f', block: '#4c5466', hi: '#8590a6', lo: '#232838',
    erba: ['#2fbf8a', '#1f8a66'], acquatico: true, sottacqua: true,
  },
  // 8: il Fiore (SR-FIORE): prato in fiore, petali rosa e cuore giallo; lo Svolazzo veste da ape
  {
    bg1: '#3a6a3a', bg2: '#1c3a2a', block: '#ff8fc8', hi: '#ffd0e8', lo: '#b04a86',
    vesti: { flier: ['ape', 'ape2'] },
    // dalla riga 17 in giù lo stelo e le foglie sono verdi
    fasce: [
      { fino: 16, block: '#ff8fc8', hi: '#ffd0e8', lo: '#b04a86' },
      { fino: 99, block: '#4fae3a', hi: '#9fe07a', lo: '#2a6a24' },
    ],
  },
  // 9: la riva dello stagno (SR-RIVA2): erba in alto, ninfee sull'acqua vera in basso
  {
    bg1: '#2c5a36', bg2: '#0d3a4a', ...SUOLO, erba: ERBA,
    fasce: [
      { fino: 15, ...SUOLO, erba: ERBA },
      { fino: 99, block: '#3fa35a', hi: '#8fe07a', lo: '#1f6a3a' },
    ],
  },
  // 10: la cava (SR-CAVA): roccia bruna, terra scura in fondo; i pipistrelli sono a casa
  { bg1: '#24180f', bg2: '#0c0806', block: '#7a6048', hi: '#b8987a', lo: '#3e2e20' },
];

/** Colori dell'acqua vera (SR-ACQUA). */
export const ACQUA_VERA = { velo: 'rgba(40,130,215,0.42)', pelo: '#d8f6ff', riflesso: '#7fcff2' } as const;

/** Tenda d'alghe (SR-TENDA). */
const TENDA = ['#3fcf8f', '#2a9a6a'] as const;
/** Opacità del velo dietro il titolo (SR-TITOLO). */
/** Velo sopra la demo nell'attesa: la demo si vede bene, il logo resta leggibile (SR-TITOLO). */
/** Colore della sagoma del mostro sconfitto in volo, e quanto gira a ogni tick (SR-SPIRITO). */
export const SPIRITO_BODY = '#e8f4ff';
/** Rana animata (SR-RANA-ANIM): prima riga delle zampe nello sprite, pixel bianchi degli occhi, palpebre, gola. */
export const ZAMPE_RIGA = 13;
/** Il portone del castello sullo sfondo dello schema del Guardiano (SR-GUARDIANO), già in pennellate. */
export const PORTONE = portone(10 * TILE_PX, 9 * TILE_PX, 12 * TILE_PX, 16 * TILE_PX);
const OCCHI_FROG = expand(SPRITES.frog);
export const BIANCO_OCCHI: readonly (readonly [number, number])[] = OCCHI_FROG.slice(0, 6)
  .flatMap((riga, r) => [...riga].flatMap((ch, c) => (ch === 'w' ? [[c, r] as const] : [])));
export const PALPEBRA_RIGA = 3;
export const PALPEBRA: readonly (readonly [number, number])[] = [[3, 6], [9, 12]];
export const GOLA_RIGA = 8;
export const SPIRITO_GIRO = 0.45;
export const TITLE_VEIL = 0.35;
/** Velo più scuro col menu aperto, perché le voci si leggano. */
export const TITLE_VEIL_MENU = 0.6;
/** Velo ancora più scuro sotto il testo di ABOUT, che è lungo. */
export const TITLE_VEIL_ABOUT = 0.8;
/** Ombra del rifugio dietro la tenda (SR-TENDA). */
export const GROTTA = 'rgba(4,10,24,0.45)';

/** Sprite dei mostri: nei temi d'acqua alcuni cambiano veste, non comportamento (SR-RIVA). */
const SPRITE_ACQUA: Partial<Record<EnemyKind, readonly [SpriteName, SpriteName]>> = {
  hopper: ['pesce', 'pesce'],
  flier: ['libellula', 'libellula2'],
};

/** Il tema di indice dato (gli indici oltre la lista ricominciano da capo). */
export function temaDi(i: number): Theme {
  return THEMES[i % THEMES.length] ?? THEMES[0]!;
}

export function spriteOf(kind: EnemyKind, themeIndex: number): readonly [SpriteName, SpriteName] {
  const t = THEMES[themeIndex % THEMES.length];
  return t?.vesti?.[kind] ?? (t?.acquatico ? SPRITE_ACQUA[kind] : undefined) ?? SPRITE_OF[kind];
}

const SPRITE_OF: Readonly<Record<EnemyKind, readonly [SpriteName, SpriteName]>> = {
  walker: ['walker', 'walker2'],
  flier: ['flier', 'flier2'],
  hopper: ['hopper', 'hopper'],
  spitter: ['spitter', 'spitter'],
  bouncer: ['bouncer', 'bouncer'],
  ghost: ['ghost', 'ghost'],
  popper: ['popper', 'popper'],
  cubo: ['cubo', 'cubo2'],
  guizzo: ['guizzo', 'guizzo'],
  pipistrello: ['pipistrello', 'pipistrello2'],
  pelosetto: ['pelosetto', 'pelosetto'],
};

const BUBBLE_TINT: Readonly<Record<EnemyKind, string>> = {
  walker: '255,170,90',
  flier: '200,150,255',
  hopper: '120,190,255',
  spitter: '160,230,90',
  bouncer: '255,120,220',
  ghost: '230,240,255',
  popper: '255,240,170',
  cubo: '127,200,255',
  guizzo: '110,190,255',
  pipistrello: '180,130,230',
  pelosetto: '236,230,218',
};

/** Un testo disegnato: riquadro occupato, per i test di impaginazione (SSR-FONT). */
export interface DrawnText {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  /** hud = barra in alto; testo = scritte delle schermate; popup = punti che volano sul campo. */
  zone: 'hud' | 'testo' | 'popup';
}

/** Centri verticali delle due righe dell'HUD: glifi alle righe 1–7 e 9–15. */
const HUD_ROW1 = 4.5;
const HUD_ROW2 = 12.5;
const HUD_MARGIN = 4;
const HUD_DEV_X = 162;

/** Icone minuscole dell'HUD: 'x' = colore dato, 'w' bianco, 'k' nero. */
const LIFE_ICON = ['wk.wk', 'xxxxx', 'xxxxx', 'xxxxx', '.xxx.'] as const;
const SHIELD_ICON = ['.x.', 'xxx', '.x.'] as const;

function pixelIcon(g: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number, color: string): void {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const c = r.charAt(i);
      if (c === '.') continue;
      g.fillStyle = c === 'w' ? '#ffffff' : c === 'k' ? '#0b0820' : color;
      g.fillRect(x + i, y + j, 1, 1);
    }
  });
}

interface HudPlayer {
  label: string;
  color: string;
  body: string;
  score: number;
  player: GameState['player'];
}

/** I giocatori come li mostra l'HUD. */
function hudPlayers(s: GameState): HudPlayer[] {
  const out: HudPlayer[] = [{ label: '1UP', color: '#8ad63a', body: BODY.frog, score: s.score, player: s.player }];
  if (s.player2) out.push({ label: '2UP', color: FROG2_BODY, body: FROG2_BODY, score: s.score2, player: s.player2 });
  return out;
}

/** Colore del corpo di un giocatore. */
function bodyOf(s: GameState, p: GameState['player']): string {
  return p === s.player2 ? FROG2_BODY : BODY.frog;
}

function hudScores(s: GameState): number[] {
  return hudPlayers(s).map((h) => h.score);
}

function px(v: number): number {
  return Math.round(v / SUB);
}

/**
 * I fili d'erba che un tema mostra: solo nelle fasce d'erba; sott'acqua alghe a ciuffi radi (una colonna
 * di tasselli su tre), più alte e più mosse (SR-ERBA, SR-SCOGLI). Pura: solo grafica.
 */
export function filiDelTema(theme: Theme, fili: readonly Blade[], tick: number): Blade[] {
  return fili
    .filter((f) => fasciaDi(theme, f.y / TILE_PX).erba)
    .filter((f) => !theme.sottacqua || (f.x >> 3) % 3 === 0)
    .map((f) => (theme.sottacqua ? { ...f, h: f.h + 2, dx: f.dx === 0 ? Math.round(Math.sin((tick + f.x * 7) / 30)) : f.dx } : f));
}

export class Renderer {
  /** Tema di Natale (SR-NATALE): lo decide chi crea il renderer (data e indirizzo), la simulazione non lo vede. */
  natale = false;
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private readonly levels = new Map<string, HTMLCanvasElement>();

  constructor(
    private readonly ctx: CanvasRenderingContext2D | null,
    private readonly makeCanvas: () => HTMLCanvasElement = () => document.createElement('canvas'),
  ) {}

  private sprite(name: SpriteName, body: string): HTMLCanvasElement {
    const key = `${name}|${body}`;
    const hit = this.sprites.get(key);
    if (hit) return hit;
    const c = this.makeCanvas();
    c.width = 16;
    c.height = 16;
    const g = c.getContext('2d');
    if (g) {
      expand(SPRITES[name]).forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const ch = row.charAt(x);
          if (ch === '.') continue;
          g.fillStyle = ch === 'g' ? body : (PALETTE[ch] ?? '#f0f');
          g.fillRect(x, y, 1, 1);
        }
      });
    }
    this.sprites.set(key, c);
    return c;
  }

  private levelLayer(s: GameState, level: ParsedLevel = s.level): HTMLCanvasElement {
    const gelo = ghiaccio(s);
    const crepe = level === s.level ? JSON.stringify(s.crepe) : '';
    const key = `${s.variant}|${level.name}|${level.grid.join('')}|${this.natale ? 'neve' : ''}|${gelo ? 'gelo' : ''}|${crepe}`;
    const hit = this.levels.get(key);
    if (hit) return hit;
    if (this.levels.size > 8) this.levels.clear();
    const theme = THEMES[level.theme % THEMES.length] ?? THEMES[0]!;
    const c = this.makeCanvas();
    c.width = COLS * TILE_PX * SCALE;
    c.height = ROWS * TILE_PX * SCALE;
    const g = c.getContext('2d');
    if (g) {
      g.scale(SCALE, SCALE);
      const grad = g.createLinearGradient(0, 0, 0, ROWS * TILE_PX);
      grad.addColorStop(0, theme.bg1);
      grad.addColorStop(1, theme.bg2);
      g.fillStyle = grad;
      g.fillRect(0, 0, COLS * TILE_PX, ROWS * TILE_PX);
      // bollicine decorative di sfondo, fisse
      g.fillStyle = 'rgba(255,255,255,0.05)';
      for (let i = 0; i < 40; i++) {
        const x = (i * 97) % (COLS * TILE_PX);
        const y = (i * 53 + level.name.length * 31) % (ROWS * TILE_PX);
        g.beginPath();
        g.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
        g.fill();
      }
      // il portone del castello sullo sfondo, dietro alle piattaforme (SR-GUARDIANO)
      if (level.guardiano) for (const [x, y, l, h, col] of PORTONE) { g.fillStyle = col; g.fillRect(x, y, l, h); }
      level.grid.forEach((row, r) => {
        for (let col = 0; col < row.length; col++) {
          if (row.charAt(col) === ':') {
            g.globalAlpha = 0.42;
            g.fillStyle = theme.block;
            g.fillRect(col * TILE_PX, r * TILE_PX, TILE_PX, TILE_PX);
            g.globalAlpha = 1;
            continue;
          }
          const tile = row.charAt(col);
          if (tile === ',') {
            // il rifugio: una grotta in ombra, più scura del mare aperto (SR-TENDA)
            g.fillStyle = GROTTA;
            g.fillRect(col * TILE_PX, r * TILE_PX, TILE_PX, TILE_PX);
            continue;
          }
          if (tile === 'R') {
            this.rocciaFriabile(g, col, r, level === s.level ? s.crepe[r * COLS + col] ?? 0 : 0);
            continue;
          }
          if (tile !== '#' && tile !== 'B') continue;
          const x = col * TILE_PX;
          const y = r * TILE_PX;
          // i bordini ('B') hanno lo stesso aspetto dei ripiani: lo schema si legge uniforme, come nel
          // genere; la differenza (il bordino ferma di lato) si scopre giocando (DEC-83)
          const f = fasciaDi(theme, r);
          g.fillStyle = f.lo;
          g.fillRect(x, y, TILE_PX, TILE_PX);
          g.fillStyle = f.hi;
          g.fillRect(x, y, TILE_PX - 1, TILE_PX - 1);
          g.fillStyle = f.block;
          g.fillRect(x + 1, y + 1, TILE_PX - 2, TILE_PX - 2);
          g.fillStyle = f.hi;
          g.fillRect(x + 2, y + 2, 2, 1);
          // pietra bagnata: velo d'acqua sul lato in vista (fuori dai muri laterali)
          const sopra = level.grid[r - 1]?.charAt(col);
          if (f.bagnato && !f.erba && r > 0 && col >= 2 && col < COLS - 2 && sopra !== '#' && sopra !== 'B') {
            g.fillStyle = ACQUA.velo;
            g.fillRect(x, y, TILE_PX, 1);
          }
        }
      });
      if (gelo) this.ghiaccioSuiRipiani(g, level);
      else if (this.natale && !theme.sottacqua) this.neveSuiRipiani(g, level);
    }
    this.levels.set(key, c);
    return c;
  }

  /** Neve sui ripiani (SR-NATALE): uno strato bianco sul bordo in vista, con qualche goccia che pende. */
  private neveSuiRipiani(g: CanvasRenderingContext2D, level: ParsedLevel): void {
    for (const { col, row } of tasselliInnevati(level.grid)) {
      const x = col * TILE_PX;
      const y = row * TILE_PX;
      g.fillStyle = '#bcd6ea';
      g.fillRect(x, y + 1, TILE_PX, 1);
      g.fillStyle = '#f4fbff';
      g.fillRect(x, y - 1, TILE_PX, 2);
      const goccia = (col * 5 + row * 3) % 7;
      if (goccia < TILE_PX - 1) g.fillRect(x + goccia, y + 1, 1, 1 + ((col + row) % 2));
      if ((col + row) % 3 === 0) g.fillRect(x + 2, y - 2, 3, 1);
    }
  }

  /**
   * Roccia friabile (SR-FRIABILE): pietra chiara con una crepa, che si allarga a ogni colpo di bolla,
   * così si distingue dalla roccia piena e si vede quanto manca a romperla.
   */
  private rocciaFriabile(g: CanvasRenderingContext2D, col: number, row: number, colpi: number): void {
    const x = col * TILE_PX;
    const y = row * TILE_PX;
    g.fillStyle = '#6a4c2c';
    g.fillRect(x, y, TILE_PX, TILE_PX);
    g.fillStyle = '#d4b384';
    g.fillRect(x, y, TILE_PX - 1, TILE_PX - 1);
    g.fillStyle = '#a8865a';
    g.fillRect(x + 1, y + 1, TILE_PX - 2, TILE_PX - 2);
    g.fillStyle = '#2a1a0c';
    const k = (col * 3 + row * 7) % 3;
    const crepa: Array<[number, number]> = k === 0 ? [[2, 1], [3, 2], [3, 3], [4, 4], [4, 5], [5, 6]]
      : k === 1 ? [[5, 1], [4, 2], [4, 3], [5, 4], [3, 5], [3, 6]] : [[1, 3], [2, 3], [3, 4], [4, 4], [5, 3], [6, 4]];
    for (const [cx, cy] of crepa) g.fillRect(x + cx, y + cy, 1, 1);
    // ogni colpo apre un ramo in più
    if (colpi >= 1) for (const [cx, cy] of [[1, 5], [2, 5], [6, 2], [6, 1]] as const) g.fillRect(x + cx, y + cy, 1, 1);
    if (colpi >= 2) {
      for (const [cx, cy] of [[1, 1], [2, 2], [5, 5], [6, 6], [1, 6]] as const) g.fillRect(x + cx, y + cy, 1, 1);
      g.fillStyle = '#4a3420';
      g.fillRect(x + 3, y + 3, 2, 2);
    }
  }

  /** Raffica della Grotta del Vento (SR-VENTO): righe chiare che salgono veloci per tutto lo schema. */
  private raffiche(s: GameState): void {
    const g = this.ctx;
    if (!g || !raffica(s)) return;
    g.fillStyle = 'rgba(210,240,255,0.35)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 53 + 17) % VIEW_W;
      const y = ((i * 89) - s.tick * 9) % (VIEW_H - HUD_H);
      const yy = (y + (VIEW_H - HUD_H)) % (VIEW_H - HUD_H);
      g.fillRect(x, yy + HUD_H, 1, 6 + (i % 3) * 3);
    }
  }

  /** Ghiaccio sui ripiani dello schema scivoloso (SR-GHIACCIO): lastra azzurra lucida con un riflesso. */
  private ghiaccioSuiRipiani(g: CanvasRenderingContext2D, level: ParsedLevel): void {
    for (const { col, row } of tasselliInnevati(level.grid)) {
      const x = col * TILE_PX;
      const y = row * TILE_PX;
      g.fillStyle = '#9fe0f5';
      g.fillRect(x, y - 1, TILE_PX, 3);
      g.fillStyle = '#e8fbff';
      g.fillRect(x + ((col * 3) % 5), y - 1, 2, 1);
      g.fillStyle = '#5aa8c8';
      g.fillRect(x, y + 2, TILE_PX, 1);
    }
  }

  /** Neve che cade (SR-NATALE), dietro a mostri e rane; non negli schemi sott'acqua (gli scogli). */
  private neveCheCade(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    const tema = THEMES[s.level.theme % THEMES.length];
    if (s.mode !== 'title' && tema?.sottacqua) return;
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const f of fiocchi(s.tick, 56, VIEW_W, VIEW_H - HUD_H)) {
      if (f.r === 2) {
        g.fillRect(f.x - 1, f.y + HUD_H, 3, 1);
        g.fillRect(f.x, f.y + HUD_H - 1, 1, 3);
      } else g.fillRect(f.x, f.y + HUD_H, 1, 1);
    }
  }

  /** Ghirlanda di lucine appesa sotto l'HUD (SR-NATALE): un filo che fa le campate, lucine che lampeggiano. */
  private ghirlanda(tick: number): void {
    const g = this.ctx;
    if (!g) return;
    const campata = 32;
    const sag = (x: number): number => Math.round(Math.sin(((x % campata) / campata) * Math.PI) * 3);
    g.fillStyle = '#1f5a2a';
    for (let x = 0; x < VIEW_W; x++) g.fillRect(x, HUD_H + sag(x), 1, 1);
    for (let i = 0, x = 4; x < VIEW_W; i++, x += 8) {
      const y = HUD_H + sag(x) + 1;
      const c = LUCINE[i % LUCINE.length]!;
      g.fillStyle = lucinaAccesa(i, tick) ? c : '#2a2440';
      g.fillRect(x - 1, y, 3, 2);
      g.fillRect(x, y + 2, 1, 1);
    }
  }

  /** Cappello da Babbo Natale sulla rana (SR-NATALE): la punta pende all'indietro. */
  private cappello(x: number, y: number, facing: Facing | 0): void {
    const g = this.ctx;
    if (!g) return;
    const dx = (a: number, b: number): [number, number] => (facing < 0 ? [15 - b, 15 - a] : [a, b]);
    const riga = (dy: number, a: number, b: number, colore: string): void => {
      const [p, q] = dx(a, b);
      g.fillStyle = colore;
      g.fillRect(x + p, y + dy, q - p + 1, 1);
    };
    for (const [dy, a, b] of [[-2, 4, 11], [-3, 5, 10], [-4, 4, 8], [-5, 3, 6], [-6, 2, 4]] as const) riga(dy, a, b, '#e23040');
    riga(-3, 9, 10, '#a81828');
    riga(-1, 3, 12, '#f4f4f4');
    riga(0, 3, 12, '#d8dde6');
    riga(-7, 0, 1, '#ffffff');
    riga(-6, 0, 1, '#ffffff');
  }

  private drawSprite(name: SpriteName, body: string, x: number, y: number, facing: Facing | 0): void {
    const g = this.ctx;
    if (!g) return;
    g.drawImage(this.sprite(name, body), x, y);
    const eyes = EYES[name];
    if (eyes && facing !== 0) {
      g.fillStyle = PALETTE.k ?? '#000';
      const xs = facing > 0 ? eyes.right : eyes.left;
      g.fillRect(x + xs[0], y + eyes.y, eyes.w, eyes.h);
      g.fillRect(x + xs[1], y + eyes.y, eyes.w, eyes.h);
    }
  }

  /** Registro dei testi del fotogramma, solo se qualcuno lo chiede (i test). */
  textLog: DrawnText[] | null = null;
  /** Comandi in uso, una riga per giocatore: la pausa li riassume (SR-INPUT-UI). */
  riepilogo: string[] = [];
  private zone: DrawnText['zone'] = 'testo';

  /**
   * Ogni scritta passa da qui: font bitmap a pixel interi, mai il font del sistema (SR-FONT).
   * `scale` è il lato in pixel di un pixel del glifo; `y` è il centro verticale.
   */
  /** Le scritte sopra lo schema (titolo, presentazione) hanno il contorno pieno: si leggono su ogni sfondo. */
  private contorno = false;

  private text(str: string, x: number, y: number, scale: number, color: string, align: Align = 'center'): void {
    const g = this.ctx;
    if (!g) return;
    drawPixelText(g, str, x, y, scale, color, align, '#0b0820', this.contorno);
    if (this.textLog) this.textLog.push({ text: str, ...textBox(str, x, y, scale, align), scale, zone: this.zone });
  }

  private bubble(b: Bubble, tick: number): void {
    const g = this.ctx;
    if (!g) return;
    const x = px(b.x);
    const y = px(b.y) + HUD_H;
    const cx = x + ENT_PX / 2;
    const cy = y + ENT_PX / 2;
    let tint = '140,235,255';
    let alpha = 0.18;
    if (b.trapped) {
      const t = b.trapped;
      const sp = spriteOf(t.kind, this.tema)[(tick >> 4) & 1] ?? 'walker';
      this.drawSprite(sp, t.angry ? ANGRY_BODY : BODY[sp], x, y, 0);
      tint = BUBBLE_TINT[t.kind];
      alpha = 0.32;
      const limit = t.angry ? T.TRAP_TIME_ANGRY : T.TRAP_TIME;
      if (b.age > limit - 120 && (tick >> 3) & 1) tint = '255,70,90';
    } else if (!b.fulmine && b.age > T.BUBBLE_LIFE - 90 && (tick >> 2) & 1) {
      return;
    }
    const r = b.phase === 'shot' ? 4 + Math.min(b.age, 8) * 0.45 : 7.5 + Math.sin((tick + b.id * 7) / 9) * 0.35;
    const sq = b.squash * 0.035;
    g.beginPath();
    g.ellipse(cx, cy + sq * 5, r * (1 + sq), r * (1 - sq), 0, 0, Math.PI * 2);
    g.fillStyle = `rgba(${tint},${alpha})`;
    g.fill();
    g.lineWidth = 1;
    g.strokeStyle = `rgba(${tint},0.95)`;
    g.stroke();
    g.beginPath();
    g.arc(cx - r * 0.35, cy - r * 0.35, r * 0.28, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fill();
  }

  /**
   * HUD da sala giochi su due righe (SR-FONT): etichette sopra, numeri sotto. A sinistra il primo
   * giocatore, a destra il secondo, al centro livello e record. Tutto a pixel interi.
   */
  private hud(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = '#0b0820';
    g.fillRect(0, 0, VIEW_W, HUD_H);
    this.zone = 'hud';
    const centro = s.mode === 'title' ? 'RECORD' : levelTag(s);
    const coloreLiv = s.mode === 'title' || (s.variant === 'classic' && !s.level.palestra) ? '#ffffff' : '#ffd23f';
    this.text(centro, VIEW_W / 2, HUD_ROW1, 1, coloreLiv);
    this.text(String(Math.max(s.hiScore, ...hudScores(s))).padStart(6, '0'), VIEW_W / 2, HUD_ROW2, 1, '#8fe8ff');
    if (s.dev.enabled) this.text('DEV', HUD_DEV_X, HUD_ROW1, 1, s.dev.used ? '#ff5a7a' : '#8ad63a', 'left');
    hudPlayers(s).forEach((h, lato) => this.hudPlayer(s, h, lato === 0 ? 'left' : 'right'));
    this.zone = 'testo';
  }

  /** Fili d'erba sui ripiani negli schemi a tema erba (SR-ERBA): ondeggiano e si piegano al passaggio. */
  /** I fili d'erba o le alghe che si vedono in questo fotogramma (SR-ERBA, SR-SCOGLI). */
  filiVisibili(s: GameState): Blade[] {
    const theme = THEMES[s.level.theme % THEMES.length];
    if (!theme) return [];
    const corpi = [...players(s).filter((p) => !isOut(p) && p.dead === 0), ...s.enemies];
    return filiDelTema(theme, grassBlades(s.level.grid, s.tick, corpi), s.tick);
  }

  private grass(s: GameState): void {
    const g = this.ctx;
    const theme = THEMES[s.level.theme % THEMES.length];
    if (!g || !theme || !(theme.erba || theme.fasce?.some((f) => f.erba))) return;
    if (ghiaccio(s)) return; // sotto il ghiaccio l'erba non spunta (SR-GHIACCIO)
    const fili = this.filiVisibili(s);
    for (const tono of [0, 1] as const) {
      let colore = '';
      for (const f of fili) {
        if (f.tono !== tono) continue;
        const c = fasciaDi(theme, f.y / TILE_PX).erba?.[tono] ?? ERBA[tono];
        if (c !== colore) g.fillStyle = colore = c;
        const base = HUD_H + f.y;
        // fusto dritto, poi la punta spostata dal vento o dal passaggio
        if (f.h > 1) g.fillRect(f.x, base - f.h + 1, 1, f.h - 1);
        if (Math.abs(f.dx) === 2 && f.h > 1) g.fillRect(f.x + f.dx / 2, base - f.h + 1, 1, 1);
        g.fillRect(f.x + f.dx, base - f.h, 1, 1);
      }
    }
  }

  /** Gocce dai bordi inferiori dei ripiani bagnati e luccichio sul velo d'acqua (SR-RIVA). */
  private wet(s: GameState): void {
    const g = this.ctx;
    const theme = THEMES[s.level.theme % THEMES.length];
    if (!g || !theme?.bagnato) return;
    const key = s.level.grid.join('');
    if (this.dripKey !== key) {
      this.dripKey = key;
      // le gocce cadono solo dai ripiani delle fasce bagnate
      this.dripCache = dripSpots(s.level.grid).filter((d) => fasciaDi(theme, d.from / TILE_PX - 1).bagnato);
    }
    g.fillStyle = ACQUA.goccia;
    for (const d of drips(this.dripCache, s.tick)) {
      const y = HUD_H + d.y;
      if (d.phase === 'forma') g.fillRect(d.x, y, 1, d.size);
      else if (d.phase === 'cade') g.fillRect(d.x, y - 1, 1, 2);
      else {
        g.fillRect(d.x - d.size, y - d.size, 1, 1);
        g.fillRect(d.x + d.size, y - d.size, 1, 1);
      }
    }
    // un riflesso che scorre lento sul velo dei ripiani bagnati
    g.fillStyle = ACQUA.luce;
    const grid = s.level.grid;
    for (let r = 1; r < grid.length; r++) {
      const f = fasciaDi(theme, r);
      if (!f.bagnato || f.erba) continue;
      const riga = grid[r] ?? '';
      for (let col = 2; col < COLS - 2; col++) {
        const c = riga.charAt(col);
        const su = grid[r - 1]?.charAt(col);
        if ((c !== '#' && c !== 'B') || su === '#' || su === 'B') continue;
        const k = (s.tick >> 2) + col * 5 + r * 11;
        if (k % 24 < 2) g.fillRect(col * TILE_PX + (k % 8), HUD_H + r * TILE_PX, 2, 1);
      }
    }
  }

  /** Tenda d'alghe e bollicine che salgono (SR-TENDA, SR-SCOGLI). */
  private sea(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    const grid = s.level.grid;
    for (let r = 0; r < grid.length; r++) {
      const riga = grid[r] ?? '';
      for (let col = 0; col < riga.length; col++) {
        if (riga.charAt(col) !== '|') continue;
        // tre fili d'alga per casella, che ondeggiano piano
        for (let k = 0; k < 3; k++) {
          const ox = col * TILE_PX + 1 + k * 3;
          const dx = Math.round(Math.sin((s.tick + col * 13 + r * 7 + k * 20) / 25));
          g.fillStyle = TENDA[k % 2]!;
          g.fillRect(ox + (r % 2 === 0 ? dx : 0), HUD_H + r * TILE_PX, 1, TILE_PX);
        }
      }
    }
    if (!THEMES[s.level.theme % THEMES.length]?.sottacqua) return;
    g.fillStyle = 'rgba(200,240,255,0.55)';
    for (let i = 0; i < 14; i++) {
      const x = 20 + ((i * 97 + 13) % (COLS * TILE_PX - 40)) + Math.round(Math.sin((s.tick + i * 40) / 20) * 2);
      const y = ROWS * TILE_PX - ((s.tick * (2 + (i % 3)) / 4 + i * 61) % (ROWS * TILE_PX));
      g.fillRect(x, HUD_H + Math.floor(y), i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }
  }

  private dripKey = '';
  private dripCache: DripSpot[] = [];

  /** Un pannello opaco nasconde le scritte che ha sotto: nel registro non contano più. */
  private cover(x: number, y: number, w: number, h: number): void {
    if (!this.textLog) return;
    this.textLog = this.textLog.filter((t) => t.x >= x + w || t.x + t.w <= x || t.y >= y + h || t.y + t.h <= y);
  }

  /** Registra l'ingombro di un'icona dell'HUD, per i test di sovrapposizione. */
  private mark(x: number, y: number, rows: readonly string[]): void {
    this.textLog?.push({ text: '', x, y, w: rows[0]?.length ?? 0, h: rows.length, scale: 1, zone: 'hud' });
  }

  private hudPlayer(s: GameState, h: HudPlayer, lato: 'left' | 'right'): void {
    const g = this.ctx;
    if (!g) return;
    const x0 = lato === 'left' ? HUD_MARGIN : VIEW_W - HUD_MARGIN;
    const v = lato === 'left' ? 1 : -1;
    this.text(h.label, x0, HUD_ROW1, 1, h.color, lato);
    this.text(String(h.score).padStart(6, '0'), x0, HUD_ROW2, 1, '#ffd23f', lato);
    if (s.mode === 'title') return;
    const p = h.player;
    if (isOut(p)) return; // fuori partita: restano etichetta e punti
    // vite di scorta: testine di rana a pixel accanto all'etichetta
    const spare = Math.min(Math.max(0, p.lives - 1), 5);
    for (let i = 0; i < spare; i++) {
      const x = lato === 'left' ? x0 + 22 + i * 7 : x0 - 27 - i * 7;
      pixelIcon(g, LIFE_ICON, x, 1, h.body);
      this.mark(x, 1, LIFE_ICON);
    }
    // cariche di scudo (rombi) e poteri attivi, sotto, dopo il punteggio
    let x = lato === 'left' ? x0 + 38 : x0 - 38;
    for (let i = 0; i < p.shields; i++) {
      pixelIcon(g, SHIELD_ICON, lato === 'left' ? x : x - 3, 10, p.powers.shield ? '#ffd23f' : '#8fe8ff');
      this.mark(lato === 'left' ? x : x - 3, 10, SHIELD_ICON);
      x += v * 5;
    }
    const pw = p.powers;
    const icons = ([['scarpe', pw.speed], ['gittata', pw.range], ['raffica', pw.rapid]] as const).filter(([, on]) => on);
    x += v * 2;
    for (const [k] of icons) {
      const look = POWER_LOOK[k];
      g.drawImage(this.sprite(look.sprite, look.body), lato === 'left' ? x : x - 8, 8, 8, 8);
      this.textLog?.push({ text: '', x: lato === 'left' ? x : x - 8, y: 8, w: 8, h: 8, scale: 1, zone: 'hud' });
      x += v * 8;
    }
  }

  /** Tema dello schema in corso, per le vesti dei mostri nelle bolle. */
  private tema = 0;

  draw(s: GameState, paused: boolean): void {
    // sul titolo il campo mostra la demo che si gioca da sola (SR-DEMO); HUD e scritte restano del titolo
    const w = s.mode === 'title' && s.demo ? s.demo.s : s;
    this.tema = w.level.theme;
    const g = this.ctx;
    if (!g) return;
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, VIEW_W, VIEW_H);
    if (s.scroll) {
      this.scroll(s, s.scroll);
      return;
    }
    g.drawImage(this.levelLayer(w), 0, HUD_H, COLS * TILE_PX, ROWS * TILE_PX);
    this.grass(w);
    this.wet(w);
    this.sea(w);
    this.doors(w);

    g.save();
    g.beginPath();
    g.rect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
    g.clip();

    if (this.natale) this.neveCheCade(w);
    if (w.mode !== 'title') this.raffiche(w);
    if (w.mode === 'title') {
      this.titleBubbles(w.tick);
    } else {
      for (const it of w.items) {
        if (it.age <= 0) continue; // torta non ancora spuntata (SR-BASTONE)
        if (it.spirito !== undefined) {
          this.spirito(it.spirito, w.level.theme, px(it.x), px(it.y) + HUD_H, it.age, it.vx);
          continue;
        }
        if (it.age > T.ITEM_LIFE - 90 && (w.tick >> 2) & 1) continue;
        this.drawSprite(it.kind, BODY[it.kind], px(it.x), px(it.y) + HUD_H, 0);
      }
      for (const pu of w.powerups) {
        if (pu.age > T.POWER_LIFE - 120 && (w.tick >> 2) & 1) continue;
        const look = POWER_LOOK[pu.kind];
        const bob = pu.grounded ? Math.round(Math.sin((w.tick + pu.id * 13) / 8)) : 0;
        g.fillStyle = `rgba(255,255,255,${0.12 + 0.08 * Math.sin(w.tick / 5)})`;
        g.beginPath();
        g.arc(px(pu.x) + 8, px(pu.y) + HUD_H + 8 + bob, 9, 0, Math.PI * 2);
        g.fill();
        this.drawSprite(look.sprite, look.body, px(pu.x), px(pu.y) + HUD_H + bob, 0);
      }
      const frozen = w.freeze > 0;
      for (const e of w.enemies) {
        const moving = !frozen && (e.kind === 'flier' || !e.grounded || e.vx !== 0);
        const sp = spriteOf(e.kind, w.level.theme)[moving ? (w.tick >> 3) & 1 : 0] ?? 'walker';
        const thaw = frozen && w.freeze < 90 && (w.tick >> 3) & 1;
        const dazed = e.stun > 0 || e.knock > 0;
        const body = (frozen && !thaw) || dazed ? FROZEN_BODY : e.angry ? ANGRY_BODY : BODY[sp];
        if (e.phased) g.globalAlpha = 0.22 + 0.1 * ((w.tick >> 2) & 1);
        this.drawSprite(sp, body, px(e.x), px(e.y) + HUD_H, e.facing);
        g.globalAlpha = 1;
      }
      for (const sd of w.seeds) {
        const acqua = THEMES[w.level.theme % THEMES.length]?.acquatico === true;
        this.drawSprite(acqua ? 'goccia' : 'seme', acqua ? BODY.goccia : BODY.seme, px(sd.x), px(sd.y) + HUD_H + Math.round(Math.sin(sd.age / 3)), 0);
      }
      this.water(w);
      for (const b of w.bubbles) {
        this.bubble(b, w.tick);
        if (b.fulmine) this.saettina(px(b.x), px(b.y) + HUD_H);
      }
      this.guardianoELuci(w);
      for (const p of players(w)) {
        if (isOut(p)) continue;
        this.player(p, bodyOf(w, p), w.tick, p === w.player2 ? 1 : 0);
        this.shieldAura(p);
      }
      this.acquaVera(w.level, w.tick, HUD_H);
      if (w.storm) {
        const wob = Math.round(Math.sin(w.tick / 6));
        this.drawSprite('storm', frozen ? FROZEN_BODY : BODY.storm, px(w.storm.x) + (frozen ? 0 : wob), px(w.storm.y) + HUD_H, 0);
      }
      this.zone = 'popup';
      for (const pu of w.popups) {
        this.text(pu.text, Math.max(measure(pu.text, 1) / 2 + 1, Math.min(VIEW_W - measure(pu.text, 1) / 2 - 1, px(pu.x) + 8)), px(pu.y) + HUD_H, 1, pu.text.endsWith('!') ? '#ff5a7a' : '#ffffff');
      }
      this.zone = 'testo';
    }
    g.restore();
    drawNight(g, this.nightMask(), w);
    this.hud(s);
    if (this.natale) this.ghirlanda(s.tick);
    this.rientro(s);
    this.curtain(s);
    this.overlay(s, paused);
    if (s.dev.enabled && s.dev.panel) this.devPanel(s);
    if (s.dev.enabled && s.dev.select) this.devSelect(s);
  }

  /** Da quale tick ogni rana è ferma a terra (SR-RANA-ANIM): serve alla gola che si gonfia. */
  private readonly fermaDal = new WeakMap<GameState['player'], number>();

  private player(p: GameState['player'], body: string, tick = 0, seme = 0): void {
    const g = this.ctx;
    if (!g) return;
    const x = px(p.x);
    const y0 = px(p.y) + HUD_H;
    if (p.dead > 0) {
      const y = y0;
      g.save();
      g.translate(x + 8, y + 8);
      g.rotate((T.DEATH - p.dead) * 0.35);
      g.globalAlpha = Math.max(0.2, p.dead / T.DEATH);
      this.drawSprite('frog', body, -8, -8, p.facing);
      g.restore();
      return;
    }
    // da quanto è ferma a terra
    const ferma = p.grounded && p.vx === 0;
    const dal = this.fermaDal.get(p);
    if (!ferma || dal === undefined || dal > tick) this.fermaDal.set(p, tick);
    const posa = posaRana(p, tick, ferma ? tick - (this.fermaDal.get(p) ?? tick) : 0, seme);
    if (p.invuln > 0 && (p.invuln >> 2) & 1) return;
    const y = y0 + posa.corpo;
    this.rana(posa, body, x, y0, p.facing);
    if (this.natale) this.cappello(x, y, p.facing);
    if (p.fireCd > T.FIRE_CD - 5) {
      // guance gonfie mentre soffia
      g.fillStyle = '#ff8fb0';
      g.fillRect(x + (p.facing > 0 ? 13 : 1), y + 7, 2, 2);
    }
    if (p.piange > 0) this.lacrime(p, x, y);
  }

  /**
   * La rana nella sua posa (SR-RANA-ANIM): zampe ferme a terra e corpo che respira o sobbalza,
   * occhi aperti o palpebre chiuse, gola gonfia.
   */
  private rana(posa: PosaRana, body: string, x: number, y: number, facing: Facing): void {
    const g = this.ctx;
    if (!g) return;
    const img = this.sprite(posa.sprite, body);
    // zampe (ultime tre righe) al loro posto, il corpo sopra, spostato del respiro
    g.drawImage(img, 0, ZAMPE_RIGA, 16, 16 - ZAMPE_RIGA, x, y + ZAMPE_RIGA, 16, 16 - ZAMPE_RIGA);
    const yc = y + posa.corpo;
    g.drawImage(img, 0, 0, 16, ZAMPE_RIGA, x, yc, 16, ZAMPE_RIGA);
    if (posa.occhiChiusi) {
      // palpebre: il bianco degli occhi si copre del colore della rana, con una riga scura
      g.fillStyle = body;
      for (const [c, r] of BIANCO_OCCHI) g.fillRect(x + c, yc + r, 1, 1);
      g.fillStyle = PALETTE.k ?? '#000';
      for (const [c0, c1] of PALPEBRA) g.fillRect(x + c0, yc + PALPEBRA_RIGA, c1 - c0 + 1, 1);
    } else {
      const eyes = EYES.frog;
      if (eyes) {
        g.fillStyle = PALETTE.k ?? '#000';
        const xs = facing > 0 ? eyes.right : eyes.left;
        g.fillRect(x + xs[0], yc + eyes.y, eyes.w, eyes.h);
        g.fillRect(x + xs[1], yc + eyes.y, eyes.w, eyes.h);
      }
    }
    if (posa.gola > 0) {
      // la rana si gonfia: la pancia (dalla riga GOLA_RIGA in giù) si allarga di uno o due pixel per lato
      const h = ZAMPE_RIGA - GOLA_RIGA;
      g.drawImage(img, 0, GOLA_RIGA, 16, h, x - posa.gola, yc + GOLA_RIGA, 16 + 2 * posa.gola, h);
    }
  }

  /** La saetta gialla dentro una bolla fulmine (SR-GUARDIANO). */
  private saettina(x: number, y: number): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = '#ffe23c';
    for (const [dx, dy, l] of [[9, 3, 2], [8, 4, 2], [7, 5, 2], [6, 6, 4], [8, 7, 2], [7, 8, 2], [6, 9, 2], [5, 10, 2]] as const) g.fillRect(x + dx, y + dy, l, 1);
  }

  /**
   * Il Guardiano, le palle di luce e le saette (SR-GUARDIANO). Il Guardiano arrossisce a ogni fulmine,
   * lampeggia di bianco quando è colpito, trema negli ultimi tre colpi; imbollato sta in una bolla
   * grande. La sua vita è una barra a segmenti sul soffitto.
   */
  private guardianoELuci(w: GameState): void {
    const g = this.ctx;
    if (!g) return;
    for (const l of w.luci) {
      const x = px(l.x) + 8;
      const y = px(l.y) + HUD_H + 8;
      g.fillStyle = 'rgba(255,200,80,0.35)';
      g.beginPath();
      g.arc(x, y, 6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffe678';
      g.fillRect(x - 3, y - 3, 6, 6);
      g.fillStyle = '#fffff0';
      g.fillRect(x - 2, y - 2, 4, 4);
    }
    for (const z of w.saette) {
      const x = px(z.x);
      const y = px(z.y) + HUD_H + 8;
      g.fillStyle = '#fff6a0';
      for (let k = 0; k < 24; k += 2) g.fillRect(x - (z.vx > 0 ? k : -k) + 8, y + (((k >> 1) + w.tick) % 3) - 1, 2, 1);
      g.fillStyle = '#ffffff';
      g.fillRect(x + 6, y - 1, 4, 2);
    }
    const gd = w.guardiano;
    if (!gd) return;
    const rosso = 1 - gd.vita / GUARDIANO_VITA;
    const trema = gd.imbollato === 0 && gd.vita <= GUARDIANO_TREMA ? ((w.tick >> 1) & 1 ? 1 : -1) : 0;
    const x = px(gd.x) + trema;
    const y = px(gd.y) + HUD_H + (gd.imbollato === 0 ? Math.round(Math.sin(w.tick / 10)) : 0);
    g.drawImage(this.guardianoImg(gd.facing, Math.round(rosso * GUARDIANO_VITA), gd.colpito > 0 && (gd.colpito >> 2) & 1 ? 1 : 0), x, y);
    if (gd.imbollato > 0) {
      // imbollato: una bolla grande che lo avvolge, e lampeggia quando sta per uscirne
      const fine = gd.imbollato > GUARDIANO_FUGA - 120 && (w.tick >> 3) & 1;
      g.strokeStyle = fine ? '#ff8aa0' : '#bfefff';
      g.lineWidth = 1;
      g.beginPath();
      g.arc(x + 16, y + 16, 20, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(160,220,255,0.18)';
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(x + 4, y + 2, 3, 2);
    }
    // la barra della vita sul soffitto, a segmenti
    // segmenti larghi quanto basta perché la barra resti lunga circa 70 pixel, quanti che siano i colpi
    const seg = Math.max(5, Math.floor(72 / GUARDIANO_VITA) - 1);
    const tot = GUARDIANO_VITA * (seg + 1) - 1;
    const bx = Math.round((VIEW_W - tot) / 2);
    g.fillStyle = '#140c1e';
    g.fillRect(bx - 2, HUD_H, tot + 4, 6);
    for (let i = 0; i < GUARDIANO_VITA; i++) {
      g.fillStyle = i < gd.vita ? '#e63042' : '#502e46';
      g.fillRect(bx + i * (seg + 1), HUD_H + 1, seg, 4);
    }
  }

  /** Le immagini del Guardiano, una per verso, rossore e lampo (SR-GUARDIANO). */
  private readonly guardiani = new Map<string, HTMLCanvasElement>();
  private guardianoImg(facing: 1 | -1, colpi: number, bianco: 0 | 1): HTMLCanvasElement {
    const chiave = `${facing},${colpi},${bianco}`;
    const fatto = this.guardiani.get(chiave);
    if (fatto) return fatto;
    const c = this.makeCanvas();
    c.width = G_LATO;
    c.height = G_LATO;
    const g = c.getContext('2d');
    if (g) {
      pixelGuardiano(facing, colpi / GUARDIANO_VITA, bianco === 1).forEach((riga, y) => riga.forEach((col, x) => {
        if (!col) return;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }));
    }
    this.guardiani.set(chiave, c);
    return c;
  }

  /**
   * Mostro sconfitto in volo (SR-SPIRITO): la sua sagoma chiara, con un alone, che gira su se stessa
   * nel verso in cui vola e lascia dietro una scia; dove atterra diventa il premio.
   */
  private spirito(kind: EnemyKind, tema: number, x: number, y: number, eta: number, vx: number): void {
    const g = this.ctx;
    if (!g) return;
    const sp = spriteOf(kind, tema)[0] ?? 'walker';
    const verso = vx >= 0 ? 1 : -1;
    // scia: due sagome più tenui dietro, dove è appena passato
    for (const [k, a] of [[2, 0.18], [1, 0.32]] as const) {
      g.save();
      g.globalAlpha = a;
      g.translate(x + 8 - verso * k * 5, y + 8 + k * 2);
      g.rotate(verso * (eta - k * 2) * SPIRITO_GIRO);
      g.drawImage(this.sprite(sp, SPIRITO_BODY), -8, -8);
      g.restore();
    }
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.beginPath();
    g.arc(x + 8, y + 8, 11, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.85;
    g.translate(x + 8, y + 8);
    g.rotate(verso * eta * SPIRITO_GIRO);
    g.drawImage(this.sprite(sp, SPIRITO_BODY), -8, -8);
    g.restore();
  }

  /** Lacrime di chi è stato spinto dalla bolla del compagno (SR-SPINTA): due gocce che cadono dagli occhi. */
  private lacrime(p: GameState['player'], x: number, y: number): void {
    const g = this.ctx;
    if (!g) return;
    const occhi = p.facing > 0 ? [5, 11] : [3, 9];
    const t = (T.PIANTO - p.piange) % 16;
    for (const ox of occhi) {
      // rigagnolo bianco sotto l'occhio e goccia azzurra che scende e cade (anche sulla rana azzurra)
      g.fillStyle = '#ffffff';
      g.fillRect(x + ox, y + 4, 1, 3 + Math.min(4, t >> 1));
      g.fillStyle = '#1a1026';
      g.fillRect(x + ox - 1, y + 6 + (t >> 1), 1, 2);
      g.fillStyle = '#6fd0ff';
      g.fillRect(x + ox, y + 7 + (t >> 1), 2, 2);
    }
    // bocca all'ingiù
    g.fillStyle = '#1a1026';
    g.fillRect(x + 6, y + 10, 4, 1);
    g.fillRect(x + 5, y + 11, 1, 1);
    g.fillRect(x + 10, y + 11, 1, 1);
  }

  /** Aura dello scudo: anello che si espande e svanisce nei 300 ms di attivazione. */
  private shieldAura(p: GameState['player']): void {
    const g = this.ctx;
    if (!g || p.shieldTicks <= 0) return;
    const t = 1 - p.shieldTicks / SHIELD_TICKS;
    const r = (SHIELD_RADIUS / SUB) * (0.45 + 0.55 * t);
    const cx = px(p.x) + ENT_PX / 2;
    const cy = px(p.y) + ENT_PX / 2 + HUD_H;
    const potenziato = p.powers.shield;
    g.save();
    g.globalAlpha = 1 - t * 0.75;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = potenziato ? 'rgba(255,220,90,0.16)' : 'rgba(110,220,255,0.14)';
    g.fill();
    g.lineWidth = potenziato ? 2 : 1;
    g.strokeStyle = potenziato ? '#ffd23f' : '#8fe8ff';
    g.stroke();
    g.restore();
  }

  /**
   * Acqua vera (SR-ACQUA): velo azzurro dal pelo dell'acqua al pavimento, sopra a tutto quello che c'è
   * dentro, così chi è immerso si vede sotto la superficie; il pelo ondeggia.
   */
  private acquaVera(level: ParsedLevel, tick: number, top: number): void {
    const g = this.ctx;
    if (!g || level.acqua === null) return;
    const x0 = 2 * TILE_PX;
    const x1 = (COLS - 2) * TILE_PX;
    // il pelo si disegna 2 px sotto il bordo della riga, così le ninfee sul pelo restano a galla
    const y0 = top + level.acqua * TILE_PX + 2;
    const y1 = top + (ROWS - 1) * TILE_PX;
    g.fillStyle = ACQUA_VERA.velo;
    g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let x = x0; x < x1; x++) {
      const o = Math.round(Math.sin((x + tick * 0.6) / 5) * 1.2);
      g.fillStyle = ACQUA_VERA.pelo;
      g.fillRect(x, y0 + o - 1, 1, 1);
      g.fillStyle = ACQUA_VERA.riflesso;
      g.fillRect(x, y0 + o, 1, 1);
    }
  }

  /** Bolle d'acqua che salgono e fiotto che scorre. */
  private water(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    for (const wb of s.waterBubbles) {
      const cx = px(wb.x) + ENT_PX / 2;
      const cy = px(wb.y) + ENT_PX / 2 + HUD_H;
      g.beginPath();
      g.arc(cx, cy, 7.5, 0, Math.PI * 2);
      g.fillStyle = 'rgba(70,170,255,0.38)';
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = '#8fd8ff';
      g.stroke();
      // goccia dentro la bolla
      g.beginPath();
      g.moveTo(cx, cy - 4);
      g.quadraticCurveTo(cx + 3.5, cy + 1, cx, cy + 4);
      g.quadraticCurveTo(cx - 3.5, cy + 1, cx, cy - 4);
      g.fillStyle = '#bfeaff';
      g.fill();
      g.beginPath();
      g.arc(cx - 2.5, cy - 2.5, 1.6, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.fill();
    }
    for (const d of s.water) {
      const x = px(d.x);
      const y = px(d.y) + HUD_H;
      const alpha = d.life < 60 ? 0.25 + (d.life / 60) * 0.35 : 0.6;
      g.beginPath();
      g.ellipse(x + 8, y + 10, 8.5, 6, 0, 0, Math.PI * 2);
      g.fillStyle = `rgba(60,150,255,${alpha})`;
      g.fill();
      g.beginPath();
      g.ellipse(x + 8, y + 7, 7, 2.6, 0, 0, Math.PI * 2);
      g.fillStyle = `rgba(160,225,255,${alpha})`;
      g.fill();
      g.beginPath();
      g.arc(x + 5 + ((s.tick >> 2) % 5), y + 9, 1.3, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.fill();
    }
  }

  private mask: HTMLCanvasElement | null = null;

  /** Tela di appoggio per il buio della notte, creata al primo uso. */
  private nightMask(): HTMLCanvasElement | null {
    if (!this.mask) {
      this.mask = this.makeCanvas();
      this.mask.width = VIEW_W * SCALE;
      this.mask.height = VIEW_H * SCALE;
    }
    return this.mask;
  }

  /** Porte: una freccia lampeggiante nell'apertura del muro, verso la stanza accanto. */
  private doors(s: GameState): void {
    for (const d of s.level.doors) {
      if ((s.tick >> 4) & 1) continue;
      const x = d.side === 'sx' ? 8 : VIEW_W - 8;
      const y = HUD_H + (d.row + 1.5) * TILE_PX;
      const g = this.ctx;
      if (!g) return;
      const v = d.side === 'sx' ? -1 : 1;
      g.beginPath();
      g.moveTo(x + v * 4, y);
      g.lineTo(x - v * 3, y - 5);
      g.lineTo(x - v * 3, y + 5);
      g.closePath();
      g.fillStyle = '#ffd23f';
      g.fill();
    }
  }

  /**
   * Scorrimento fra due schemi (SR-SCROLL): lo schema finito sale e quello nuovo arriva dal basso,
   * come una discesa; le rane, ciascuna nella sua bolla, scendono dal punto in cui erano alla partenza.
   */
  private scroll(s: GameState, sc: NonNullable<GameState['scroll']>): void {
    const g = this.ctx;
    if (!g) return;
    const campo = ROWS * TILE_PX;
    const k = scrollProgress(sc.t);
    const su = Math.round(k * campo);
    g.save();
    g.beginPath();
    g.rect(0, HUD_H, VIEW_W, campo);
    g.clip();
    g.drawImage(this.levelLayer(s, sc.from), 0, HUD_H - su, COLS * TILE_PX, campo);
    g.drawImage(this.levelLayer(s), 0, HUD_H + campo - su, COLS * TILE_PX, campo);
    // le decorazioni (erba, gocce, alghe) viaggiano con il loro schema
    const prima: GameState = { ...s, level: sc.from, enemies: [] };
    g.translate(0, -su);
    this.grass(prima);
    this.wet(prima);
    this.sea(prima);
    this.acquaVera(sc.from, s.tick, HUD_H);
    g.translate(0, campo);
    this.grass(s);
    this.wet(s);
    this.sea(s);
    this.acquaVera(s.level, s.tick, HUD_H);
    g.translate(0, su - campo);
    players(s).forEach((p, i) => {
      if (isOut(p)) return;
      const da = sc.da[i] ?? { x: p.x, y: p.y };
      // dal punto di prima (che sale con il vecchio schema) alla partenza nuova (che sale col nuovo)
      const x = px(da.x + (p.x - da.x) * k);
      const y0 = px(da.y) - su;
      const y1 = px(p.y) + campo - su;
      const y = y0 + (y1 - y0) * k;
      this.drawSprite('frog', bodyOf(s, p), x, y + HUD_H, 1);
      g.beginPath();
      g.arc(x + 8, y + HUD_H + 8, 10, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(140,235,255,0.85)';
      g.lineWidth = 1;
      g.stroke();
      g.fillStyle = 'rgba(140,235,255,0.15)';
      g.fill();
    });
    g.restore();
    this.hud(s);
    if (s.dev.enabled && s.dev.panel) this.devPanel(s);
  }

  /** Sipario del passaggio fra stanze: si ritira nel verso del cammino (SR-ROOMS). */
  private curtain(s: GameState): void {
    const g = this.ctx;
    const c = curtain(s);
    if (!g || !c) return;
    const x0 = c.from * VIEW_W;
    const x1 = c.to * VIEW_W;
    g.fillStyle = '#0b0820';
    g.fillRect(x0, HUD_H, x1 - x0, VIEW_H - HUD_H);
    g.fillStyle = '#8fe8ff';
    const bordo = s.transit && s.transit.dir > 0 ? x0 : x1;
    g.fillRect(bordo - 1, HUD_H, 2, VIEW_H - HUD_H);
  }

  private titleBubbles(tick: number): void {
    const g = this.ctx;
    if (!g) return;
    for (let i = 0; i < 14; i++) {
      const x = 20 + ((i * 53) % 216);
      const y = HUD_H + 208 - (((tick * (0.4 + (i % 4) * 0.15)) + i * 37) % 230);
      const r = 4 + (i % 4) * 2;
      g.beginPath();
      g.arc(x + Math.sin((tick + i * 20) / 30) * 4, y, r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(140,235,255,0.15)';
      g.fill();
      g.strokeStyle = 'rgba(140,235,255,0.8)';
      g.lineWidth = 1;
      g.stroke();
    }
  }

  /** Voce del menu: scelta = riquadro; nella riga col cursore il riquadro è acceso. */
  private menuItem(label: string, on: boolean, attiva: boolean, x: number, y: number, larga = 72): void {
    const g = this.ctx;
    if (!g) return;
    const m = larga / 2;
    if (on) {
      g.fillStyle = attiva ? 'rgba(143,232,255,0.18)' : 'rgba(143,232,255,0.06)';
      g.fillRect(x - m, y - 7, larga, 14);
      g.strokeStyle = attiva ? '#8fe8ff' : '#3a4a7a';
      g.lineWidth = 1;
      g.strokeRect(x - m + 0.5, y - 6.5, larga - 1, 13);
      this.textLog?.push({ text: '', x: x - m, y: y - 7, w: larga, h: 14, scale: 1, zone: 'testo' });
    }
    this.text(label, x, y, 1, on ? (attiva ? '#ffffff' : '#a8b4e0') : '#9496c4');
  }

  /** Invito a rientrare per chi è fuori in cooperativa, se il compagno può prestare una vita. */
  private rientro(s: GameState): void {
    if (!s.player2 || s.mode !== 'play' || !((s.tick >> 5) & 1)) return;
    const coppie = [[s.player, s.player2, '1UP'], [s.player2, s.player, '2UP']] as const;
    for (const [p, altro, label] of coppie) {
      if (!isOut(p) || altro.lives < 2) continue;
      const g = this.ctx;
      if (g) {
        g.fillStyle = 'rgba(8,6,24,0.8)';
        g.fillRect(0, VIEW_H - 12, VIEW_W, 10);
      }
      this.text(`${label}: BOLLA PER RIENTRARE`, 128, VIEW_H - 7, 1, bodyOf(s, p));
    }
  }

  /** Selettore di livello: elenco a griglia con la voce evidenziata (SSR-SEL). */
  private devSelect(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = 'rgba(6,8,20,0.94)';
    g.fillRect(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    this.cover(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    g.strokeStyle = '#8ad63a';
    g.lineWidth = 1;
    g.strokeRect(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    this.text(selectTitle(s), 128, HUD_H + 14, 1, '#8ad63a');
    const n = selectCount(s);
    const cols = 2;
    for (let i = 0; i < n; i++) {
      const x = 12 + (i % cols) * 118;
      // righe fitte quanto serve per stare sopra la didascalia, al massimo 12 px
      const passo = Math.min(12, Math.floor(150 / Math.ceil(n / cols)));
      const y = HUD_H + 30 + Math.floor(i / cols) * passo;
      const on = i === s.dev.cursor;
      if (on) {
        g.fillStyle = 'rgba(138,214,58,0.25)';
        g.fillRect(x - 3, y - 5, 114, Math.min(11, passo - 1));
      }
      this.text(fitText(selectLabel(s, i), 110, 1), x, y, 1, on ? '#ffd23f' : '#cfe0ff', 'left');
    }
    this.text('< > SCEGLI   SALTO/SCUDO SALTA DI 4', 128, VIEW_H - 22, 1, '#cfe0ff');
    this.text('BOLLA CONFERMA   F2 CHIUDE', 128, VIEW_H - 12, 1, '#8ad63a');
  }

  /** Pannello dei comandi di sviluppo: sempre sopra tutto, mai in una build di gioco normale. */
  private devPanel(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    const lines = devPanelLines(s);
    const r = devPanelRect(s, VIEW_W, VIEW_H, HUD_H);
    // semitrasparente e basso: si continua a vedere il gioco (SR-DEV-PANEL)
    g.fillStyle = 'rgba(6,8,20,0.72)';
    g.fillRect(r.x, r.y, r.w, r.h);
    this.cover(r.x, r.y, r.w, r.h);
    g.strokeStyle = '#8ad63a';
    g.lineWidth = 1;
    g.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
    lines.forEach((l, i) => this.text(fitText(l, r.w - 8, 1), r.x + 4, r.y + 7 + i * DEV_LINE, 1, i === 0 ? '#ffd23f' : '#cfe0ff', 'left'));
  }

  private veil(alpha: number): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = `rgba(8,6,24,${alpha})`;
    g.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  }

  private overlay(s: GameState, paused: boolean): void {
    this.contorno = s.mode === 'title' || s.mode === 'intro';
    try {
      this.overlayTesti(s, paused);
    } finally {
      this.contorno = false;
    }
  }

  private overlayTesti(s: GameState, paused: boolean): void {
    const blink = (s.tick >> 5) & 1;
    switch (s.mode) {
      case 'title': {
        // schermata pulita come nei cabinati (SR-TITOLO): logo e invito sopra la demo; il menu dopo un tasto
        const menu = s.titolo !== 'attesa';
        // firma nell'angolo in basso a destra, su tutte le schermate del titolo
        const firma = (): void => this.text(FIRMA, VIEW_W - 5, VIEW_H - 6, 1, '#8fe8ff', 'right');
        const about = paginaAbout(s);
        if (about) {
          this.veil(TITLE_VEIL_ABOUT);
          this.text(about.titolo, 128, 34, 2, '#8fe8ff');
          about.righe.forEach((r, i) => { if (r) this.text(r, 128, 58 + i * 11, 1, r.endsWith(':') ? '#ffd23f' : '#ffffff'); });
          this.text(aiutoMenu(s), 128, 206, 1, '#6f7cb0');
          firma();
          break;
        }
        this.veil(menu ? TITLE_VEIL_MENU : TITLE_VEIL);
        this.text('SAPONELLA', 128, menu ? 58 : 82, 4, '#8fe8ff');
        firma();
        if (!menu) {
          if (blink) this.text(invitoTitolo(s), 128, 152, 1, '#ffd23f');
          break;
        }
        const voci = vociMenu(s);
        const y0 = 118 - (voci.length - 2) * 8;
        voci.forEach((v, i) => this.menuItem(etichettaVoce(s, v), i === s.menuVoce, true, 128, y0 + i * 18, 104));
        if (s.titolo === 'opzioni') this.text(menuSubtitle(s), 128, y0 + voci.length * 18 + 4, 1, '#8fe8ff');
        this.text(aiutoMenu(s), 128, 206, 1, '#6f7cb0');
        break;
      }
      case 'intro':
        this.veil(0.45);
        this.text(introTitle(s), 128, 96, 3, '#ffd23f');
        this.text(s.level.name, 128, 120, bestScale(s.level.name, VIEW_W - 16, 2), '#ffffff');
        if (s.loop > 0) this.text(`GIRO ${s.loop + 1}`, 128, 136, 1, '#ff5a7a');
        if (s.levelIndex === 0 && !s.level.palestra) this.text('TIENI SALTO SU UNA BOLLA: RIMBALZI', 128, 150, 1, '#8fe8ff');
        if (s.rooms.length > 1) this.text(`${s.rooms.length} STANZE: CERCA LE PORTE NEI MURI`, 128, 164, 1, '#8fe8ff');
        if (s.level.notte) this.text('NOTTE: FANNO LUCE SOLO RANA E BOLLE', 128, 178, 1, '#ffd23f');
        break;
      case 'clear':
        this.text('LIVELLO COMPLETATO!', 128, 110, 2, '#8fe8ff');
        break;
      case 'gameover':
        this.veil(0.55);
        this.text('GAME OVER', 128, 98, 3, '#ff5a7a');
        this.text(finalScore(s), 128, 126, 1, '#ffffff');
        this.text(mostriSconfitti(s), 128, 140, 1, '#ffd23f');
        break;
      case 'victory':
        this.veil(0.55);
        this.text('HAI VINTO!', 128, 86, 3, '#ffd23f');
        this.text(finalScore(s), 128, 114, 1, '#ffffff');
        this.text(mostriSconfitti(s), 128, 128, 1, '#ffd23f');
        if (s.modeTimer > T.VICTORY_LOCK && blink) this.text(`BOLLA PER IL GIRO ${s.loop + 2}`, 128, 150, 1, '#ff7ab6');
        break;
      case 'play':
        break;
    }
    if (paused) {
      this.veil(0.6);
      const su = Math.min(24, this.riepilogo.length * 6);
      this.text('PAUSA', 128, 96 - su, 3, '#ffffff');
      this.text('TOCCA, PREMI P O START', 128, 118 - su, 1, '#8fe8ff');
      this.riepilogo.forEach((r, i) => this.text(fitText(r, VIEW_W - 8, 1), 128, 138 - su + i * 11, 1, '#ffd23f'));
    }
  }
}
