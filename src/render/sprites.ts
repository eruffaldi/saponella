/**
 * Sprite originali 16x16 descritti come metà sinistra (8 colonne) specchiata: sono simmetrici
 * per costruzione; le pupille, che indicano la direzione, sono disegnate a parte.
 * Modulo puro (niente DOM) per poterlo verificare nei test (SSR-SPR-01).
 */
import type { PowerKind } from '../game/types';

export const SPRITE_NAMES = [
  'frog', 'frog2', 'walker', 'walker2', 'flier', 'flier2', 'hopper', 'storm',
  'spitter', 'bouncer', 'ghost', 'seme', 'popper', 'cubo', 'cubo2', 'pesce', 'libellula', 'libellula2', 'goccia',
  'guizzo', 'pipistrello', 'pipistrello2', 'ape', 'ape2', 'pelosetto',
  'mela', 'stella', 'diamante', 'pannocchia', 'torta',
  'scarpe', 'caramella', 'clessidra', 'bomba', 'cuore', 'scudo', 'bastone',
] as const;
export type SpriteName = (typeof SPRITE_NAMES)[number];

/** Colori; 'g' è il colore del corpo, sostituibile per variante. */
export const PALETTE: Readonly<Record<string, string>> = {
  k: '#1a1026',
  w: '#ffffff',
  g: '#3fbf4f',
  l: '#e6f7b0',
  y: '#ffd23f',
  s: '#c0ccd6',
  r: '#ff4060',
  d: '#454a6e',
  c: '#6fe6ff',
};

const B = '........';

const FROG_TOP = [
  B, '...kkkk.', '..kwwwwk', '..kwwwwk', '..kkwwkg', '.kggkkgg', 'kggggggg', 'kggrgggg',
  'kgggkkkk', '.kggglll', '.kggllll', '.kglllll', '..kgllll',
] as const;

const WALKER_TOP = [
  '.......s', '......ss', '.......s', '..kkkkkk', '.kyyyyyy', '.kgggggg', '.kgwwwgg', '.kgwwwgg',
  '.kgggggg', '.kgkkkkk', '.kgggggg', '..kkkkkk',
] as const;

/** Quadrotto: scatola a molla con la chiave sul dorso, occhi grandi e bocca larga. */
const CUBO_TOP = [
  '...kk...', '..kssk.k', '...kk..k', '.kkkkkkk', '.kgggggg', '.kgggggg', '.kgwwwgg', '.kgwwwgg',
  '.kgwwwgg', '.kgggggg', '.kgggrrr', '.kgggggg', '.kkkkkkk',
] as const;

const FLIER_BOTTOM = ['...kgggg', '....kggg', '.....kgk', '......k.', B, B] as const;

const POWER_SPRITES = {
  scarpe: [
    B, B, B, B, B, '.kkk....', '.krrk...', '.krrrk..', '.krwrrk.', 'kkrrrrrk', 'kwwwwwwk', '.kkkkkk.',
    B, B, B, B,
  ],
  caramella: [
    B, B, B, B, 'k.......', 'kk...kkk', 'kgk.kggg', 'kggkgwgg', 'kggkgggg', 'kgk.kggg', 'kk...kkk',
    'k.......', B, B, B, B,
  ],
  clessidra: [
    B, '..kkkkkk', '...kcccc', '...kyyyy', '....kyyy', '.....kyy', '......ky', '......ky', '.....kcc',
    '....kccc', '...kccyy', '...kyyyy', '..kkkkkk', B, B, B,
  ],
  bomba: [
    '.......y', '.......k', '.......k', '.....kkk', '...kkggg', '..kggggg', '.kgwgggg', '.kgggggg',
    '.kgggggg', '.kgggggg', '..kggggg', '...kkggg', '.....kkk', B, B, B,
  ],
  scudo: [
    B, B, '....kkkk', '..kkgggg', '.kggwggg', '.kgggggg', '.kgggggg', '.kgkkkgg', '.kgkkkgg',
    '.kgggggg', '.kgggggg', '..kggggg', '...kgggg', '....kkgg', '......kk', B,
  ],
  // bastone (SR-BASTONE): asta a strisce con la sfera magica in cima
  bastone: [
    B, '.....kkk', '....kwgg', '...kwggg', '...kgggg', '....kggg', '.....kkk', '......kr', '......kw',
    '......kr', '......kw', '......kr', '......kw', '......kr', '......kk', B,
  ],
  cuore: [
    B, B, B, '..kkkk..', '.krrrrk.', 'krwrrrrk', 'krrrrrrr', 'krrrrrrr', '.krrrrrr', '..krrrrr',
    '...krrrr', '....krrr', '.....krr', '......kk', B, B,
  ],
} as const;

const NEW_MONSTERS = {
  spitter: [
    B, '..k..k..', '...kkkkk', '..kggggg', '.kgwwggg', '.kgwwggg', '.kgggggg', '.kggggkk',
    '.kgggkrr', '.kggggkk', '.kgggggg', '..kggggg', '...kkkkk', '...kk...', B, B,
  ],
  bouncer: [
    B, B, '.....kkk', '...kkggg', '..kggggg', '.kggwwgg', '.kggwwgg', 'kggggggg', 'kyyyyyyy',
    'kggggggg', 'kyyyyyyy', '.kgggggg', '..kggggg', '...kkggg', '.....kkk', B,
  ],
  popper: [
    B, '...kk.kk', '..kggkgg', '.kgwgggg', 'kgggkggg', 'kgggwwgg', 'kgggwwgg', 'kggggggg',
    '.kggggkk', '.kgggggg', '..kggggg', '...kyyyy', '....kyyy', '.....kkk', B, B,
  ],
  ghost: [
    B, '.....kkk', '...kkggg', '..kggggg', '.kgggggg', '.kggkkgg', '.kggkkgg', '.kgggggg',
    '.kgggggk', '.kgggggg', '.kgggggg', '.kgggggg', '.kggkggk', '.kk.kk.k', B, B,
  ],
  seme: [B, B, B, B, B, '......kk', '.....kgg', '....kggw', '....kggg', '.....kgg', '......kk', B, B, B, B, B],
} as const;

export const SPRITES: Readonly<Record<SpriteName, readonly string[]>> = {
  ...NEW_MONSTERS,
  frog: [...FROG_TOP, '..kggk..', '.kgggk..', '.kkkkk..'],
  frog2: [...FROG_TOP, '..kgk...', '..kggk..', '..kkkk..'],
  walker: [...WALKER_TOP, '...k.k..', '..kk.kk.', B, B],
  walker2: [...WALKER_TOP, '....k.k.', '...kk.kk', B, B],
  cubo: [...CUBO_TOP, '...k.k..', '..kk.kk.', B],
  // vesti d'acqua della riva (SR-RIVA): stessi mostri, altro aspetto
  pesce: [
    B, '......ky', '.....kyy', '....kkgg', '...kgggg', '..kgwwgg', '.kygwwgg', 'kyyggggg',
    'kyygggkk', '.kyggkrr', '..kgggkk', '...kgggg', '....kkgg', '.....kyy', '....kyyy', '....kkkk',
  ],
  libellula: [
    B, '.....kkk', '....kggg', '....kwwg', 'kkkk.kgg', 'kcccckgg', 'kcccckgg', '.kkkkkgg',
    'kcccckgg', '.kkkk.kg', '......kg', '......kg', '......kg', '......kg', '......kk', B,
  ],
  libellula2: [
    B, '.....kkk', '....kggg', '....kwwg', '.....kgg', 'kkkk.kgg', 'kcccckgg', 'kcccckgg',
    '.kkkkkgg', 'kcccckgg', '.kkkk.kg', '......kg', '......kg', '......kg', '......kk', B,
  ],
  goccia: [B, B, B, B, B, '.......k', '......kc', '.....kcw', '.....kcc', '.....kcc', '......kk', B, B, B, B, B],
  // Guizzo (SR-GUIZZO): pesce tondo visto di fronte, pinne azzurre ai lati e coda
  guizzo: [
    B, '......kk', '....kkgg', '...kgggg', 'k.kgwwgg', 'kkkgwwgg', 'kckggggg', 'kckggggg',
    'kkkgggrr', 'k.kggggg', '...kgggg', '....kkgg', '.....kcc', '....kccc', '....kkkk', B,
  ],
  // Pipistrello (SR-PIPI): ali scure spiegate, occhi rossi, due dentini
  pipistrello: [
    B, '.....k..', '.....kk.', '.....kgg', 'k...kggg', 'kk..kgrg', 'kdk.kggg', 'kddkkggg',
    'kdddkggw', 'kddddkgg', '.kdddkgg', '..kddkkg', '...kdk.k', '....k...', B, B,
  ],
  pipistrello2: [
    B, '.....k..', '.....kk.', 'k....kgg', 'kdk.kggg', 'kddkkgrg', 'kdddkggg', 'kddddggg',
    '.kdddkgw', '..kddkgg', '...kdkgg', '....kkkg', '......kk', B, B, B,
  ],
  // Pelosetto (SR-PELOSETTO): batuffolo di lana biancastro, a ciuffi, che spicca sulla roccia scura
  pelosetto: [
    B, '...kkk.k', '..kgggkg', '.kgwgggg', 'kggggggg', 'kgwggggg', 'kggggggg', 'kggggggg',
    '.kgggwgg', 'kggggggg', 'kgwggggg', '.kgggggg', '..kggkgg', '...kk.kk', '...kk...', B,
  ],
  // ape del Fiore (SR-FIORE): lo Svolazzo in veste d'ape, a righe, con le ali
  ape: [
    B, '......kk', '.....kgg', 'kkk.kggg', 'kwwkkgwg', 'kwwwkggg', '.kkkkkkk', '....kggg',
    '....kkkk', '....kggg', '....kkkk', '.....kgg', '......kk', '.......k', B, B,
  ],
  ape2: [
    B, '......kk', '.....kgg', '....kggg', 'kkk.kgwg', 'kwwkkggg', 'kwwkkkkk', '.kk.kggg',
    '....kkkk', '....kggg', '....kkkk', '.....kgg', '......kk', '.......k', B, B,
  ],
  cubo2: [...CUBO_TOP, '....k.k.', '...kk.kk', B],
  flier: [
    B, '......kk', 'k....kgg', 'kk..kggg', 'kwwkgggg', 'kwwkgwwg', 'kwwkgwwg', '.kwkgggg',
    '..kkgggg', '...kgggg', ...FLIER_BOTTOM,
  ],
  flier2: [
    B, '......kk', '.....kgg', '....kggg', '...kgggg', '..kkgwwg', 'kwwkgwwg', 'kwwkgggg',
    'kwkkgggg', 'k..kgggg', ...FLIER_BOTTOM,
  ],
  hopper: [
    B, B, B, '....kkkk', '...kgggg', '..kggggg', '.kgwwggg', '.kgwwggg', '.kgggggg', '.kgggggk',
    '.kgggggg', '..kggggg', '...kkkkk', '......ss', '......s.', '.....sss',
  ],
  storm: [
    B, '....kkkk', '..kkdddd', '.kdddddd', 'kddddddd', 'kdwwdddd', 'kddwdddd', 'kddddddd',
    '.kdddddd', '..kkkkkk', '.....y..', '....y...', '.....y..', '....y...', B, B,
  ],
  mela: [
    B, B, B, '.......k', '.......k', '...kkk.k', '..krrrkk', '.krwrrrr', '.krrrrrr', '.krrrrrr',
    '.krrrrrr', '..krrrrr', '...krrrr', '....kkkk', B, B,
  ],
  stella: [
    B, B, '.......k', '......ky', '......ky', '.....kyy', 'kkkkkkyy', '.kyyyyyy', '..kyyyyy',
    '...kyyyy', '...kyyyy', '..kyyykk', '..kykk..', '..kk....', B, B,
  ],
  ...POWER_SPRITES,
  // pannocchia (SR-RACCOLTO): nasce dalle bolle a fine schema
  pannocchia: [
    B, B, '......kk', '.....kyy', '....kywy', '....kyyy', '...kgkyy', '...kgkyw', '...kgkyy',
    '..kggkyy', '..kgggky', '...kggkk', '....kkg.', '.....kk.', B, B,
  ],
  // torta (SR-BASTONE): spunta a fine schema dopo il bastone
  torta: [
    B, B, '.......y', '.......r', '.......r', '..kkkkkk', '.kwwwwww', 'kwwgwwgw', 'kggggggg', 'kgwwwwww',
    'kggggggg', 'kggggggg', '.kkkkkkk', B, B, B,
  ],
  diamante: [
    B, B, B, '...kkkkk', '..kcwccc', '.kcccccc', 'kkkkkkkk', '.kcccccc', '..kccccc', '...kcccc',
    '....kccc', '.....kcc', '......kc', '.......k', B, B,
  ],
};

/** Corpo della seconda rana in cooperativa: azzurra, come il compagno di Bub nei cabinati (SR-2P). */
export const FROG2_BODY = '#4fa8ff';

/** Colore del corpo di default per ogni sprite. */
export const BODY: Readonly<Record<SpriteName, string>> = {
  frog: '#3fbf4f', frog2: '#3fbf4f',
  walker: '#ff8c2b', walker2: '#ff8c2b',
  cubo: '#7fc8ff', cubo2: '#7fc8ff',
  pesce: '#ff8f3a', libellula: '#2fd0b0', libellula2: '#2fd0b0', goccia: '#6fe6ff',
  guizzo: '#4f8cff', pipistrello: '#9a6ad0', pipistrello2: '#9a6ad0', ape: '#ffd23f', ape2: '#ffd23f', pelosetto: '#ece6da',
  pannocchia: '#5fbf3a', torta: '#ff7ab6', bastone: '#b67cff',
  flier: '#b67cff', flier2: '#b67cff',
  hopper: '#3fa7ff',
  storm: '#454a6e',
  spitter: '#8ad63a', bouncer: '#ff5ad0', ghost: '#e8f0ff', seme: '#d8ff6a', popper: '#fff0b0',
  mela: '#ff4060', stella: '#ffd23f', diamante: '#6fe6ff', scudo: '#5ad8ff',
  scarpe: '#ff4060', caramella: '#ff8fd0', clessidra: '#ffd23f', bomba: '#ff7ab6', cuore: '#ff4060',
};

/** Aspetto di ogni power-up: sprite + colore del corpo (le due caramelle condividono lo sprite). */
export const POWER_LOOK: Readonly<Record<PowerKind, { sprite: SpriteName; body: string }>> = {
  scarpe: { sprite: 'scarpe', body: '#ff4060' },
  gittata: { sprite: 'caramella', body: '#ff8fd0' },
  raffica: { sprite: 'caramella', body: '#5aa8ff' },
  clessidra: { sprite: 'clessidra', body: '#ffd23f' },
  bomba: { sprite: 'bomba', body: '#ff7ab6' },
  cuore: { sprite: 'cuore', body: '#ff4060' },
  scudo: { sprite: 'scudo', body: '#5ad8ff' },
  bastone: { sprite: 'bastone', body: '#b67cff' },
};

export const FROZEN_BODY = '#bfefff';

export const ANGRY_BODY = '#ff3050';

/** Pupille (x per sguardo a destra / a sinistra, y, dimensioni) per gli sprite con occhi. */
export interface Eyes {
  y: number;
  w: number;
  h: number;
  right: readonly [number, number];
  left: readonly [number, number];
}
export const EYES: Readonly<Partial<Record<SpriteName, Eyes>>> = {
  frog: { y: 2, w: 2, h: 2, right: [5, 11], left: [3, 9] },
  frog2: { y: 2, w: 2, h: 2, right: [5, 11], left: [3, 9] },
  walker: { y: 6, w: 1, h: 2, right: [5, 12], left: [3, 10] },
  walker2: { y: 6, w: 1, h: 2, right: [5, 12], left: [3, 10] },
  cubo: { y: 7, w: 2, h: 2, right: [4, 11], left: [3, 10] },
  pelosetto: { y: 6, w: 2, h: 2, right: [5, 10], left: [4, 9] },
  pesce: { y: 5, w: 1, h: 2, right: [6, 10], left: [5, 9] },
  libellula: { y: 3, w: 1, h: 1, right: [6, 10], left: [5, 9] },
  libellula2: { y: 3, w: 1, h: 1, right: [6, 10], left: [5, 9] },
  cubo2: { y: 7, w: 2, h: 2, right: [4, 11], left: [3, 10] },
  flier: { y: 5, w: 1, h: 2, right: [6, 10], left: [5, 9] },
  flier2: { y: 5, w: 1, h: 2, right: [6, 10], left: [5, 9] },
  hopper: { y: 6, w: 1, h: 2, right: [4, 12], left: [3, 11] },
  spitter: { y: 4, w: 1, h: 2, right: [4, 12], left: [3, 11] },
  bouncer: { y: 5, w: 1, h: 2, right: [5, 11], left: [4, 10] },
  popper: { y: 5, w: 1, h: 2, right: [5, 11], left: [4, 10] },
  guizzo: { y: 4, w: 1, h: 2, right: [5, 11], left: [4, 10] },
};

/** Espande la metà sinistra in righe complete da 16 caratteri. */
export function expand(half: readonly string[]): string[] {
  return half.map((row) => row + [...row].reverse().join(''));
}
