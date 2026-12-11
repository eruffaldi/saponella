/**
 * Font bitmap di Saponella (SR-FONT): glifi 5×7 a passo fisso di 6 pixel, solo maiuscole come nei
 * cabinati degli anni '80. Le lettere sono le stesse degli schemi a forma di lettera (generator.ts),
 * così gioco e scritte parlano la stessa lingua visiva. Disegnato per questo progetto: niente font di
 * terzi, niente dipendenze, e soprattutto nessuna sfumatura — ogni pixel del glifo è un rettangolo pieno
 * a coordinate intere, alla scala intera richiesta.
 *
 * Modulo puro: usato dal canvas (drawPixelText) e dalle etichette HTML dei pulsanti (pixelSvg).
 */
import { LETTERS } from '../game/generator';

export const GLYPH_W = 5;
export const GLYPH_H = 7;
/** Avanzamento per carattere: glifo più una colonna vuota. */
export const ADVANCE = GLYPH_W + 1;

const SEGNI: Readonly<Record<string, readonly string[]>> = {
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.....', '..#..'],
  ',': ['.....', '.....', '.....', '.....', '.....', '..#..', '.#...'],
  ':': ['.....', '.....', '..#..', '.....', '.....', '..#..', '.....'],
  ';': ['.....', '.....', '..#..', '.....', '.....', '..#..', '.#...'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '\\': ['#....', '#....', '.#...', '..#..', '...#.', '....#', '....#'],
  '`': ['.#...', '..#..', '.....', '.....', '.....', '.....', '.....'],
  '<': ['...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'],
  '[': ['.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.'],
  ']': ['.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '_': ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
  '%': ['##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'],
  '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.####'],
  '~': ['.....', '.....', '.#...', '#.#.#', '...#.', '.....', '.....'],
  '·': ['.....', '.....', '.....', '..#..', '.....', '.....', '.....'],
  '°': ['.##..', '#..#.', '.##..', '.....', '.....', '.....', '.....'],
  // V più appuntita di quella degli schemi a lettera, che a 5×7 si confonde con la U
  V: ['#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..', '..#..'],
  // simboli dei pulsanti e dell'aiuto
  '←': ['.....', '..#..', '.#...', '#####', '.#...', '..#..', '.....'],
  '→': ['.....', '..#..', '...#.', '#####', '...#.', '..#..', '.....'],
  '◀': ['....#', '...##', '..###', '.####', '..###', '...##', '....#'],
  '▶': ['#....', '##...', '###..', '####.', '###..', '##...', '#....'],
  '↻': ['.##.#', '#..##', '#.###', '#....', '#...#', '.###.', '.....'],
  '▦': ['#####', '#.#.#', '#####', '#.#.#', '#####', '.....', '.....'],
  '🔈': ['...#.', '..##.', '####.', '####.', '####.', '..##.', '...#.'],
  '♪': ['...##', '...#.', '...#.', '...#.', '.###.', '####.', '.##..'],
  '×': ['.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....'],
};

/** Tutti i glifi disponibili, indicizzati per carattere. */
export const GLYPHS: Readonly<Record<string, readonly string[]>> = { ...LETTERS, ...SEGNI };

/** Lettere accentate alla maniera delle tastiere italiane d'epoca: PIÙ diventa PIU'. */
const ACCENTI: Readonly<Record<string, string>> = {
  À: "A'", È: "E'", É: "E'", Ì: "I'", Ò: "O'", Ù: "U'",
};

/** Il testo come lo scrive il font: maiuscolo, accenti come apostrofo, caratteri ignoti come '?'. */
export function normalize(text: string): string {
  let out = '';
  for (const ch of text.toUpperCase()) {
    const a = ACCENTI[ch];
    if (a !== undefined) out += a;
    else out += ch in GLYPHS ? ch : '?';
  }
  return out;
}

/** Caratteri del testo che il font non conosce (per i test). */
export function missingGlyphs(text: string): string[] {
  const out = new Set<string>();
  for (const ch of text.toUpperCase()) if (!(ch in GLYPHS) && !(ch in ACCENTI)) out.add(ch);
  return [...out];
}

/** Larghezza in pixel logici del testo alla scala data (senza la colonna vuota finale). */
export function measure(text: string, scale: number): number {
  const n = [...normalize(text)].length;
  return n === 0 ? 0 : (n * ADVANCE - 1) * scale;
}

/**
 * Le "corse" di pixel accesi di un testo, già fuse per riga: rettangoli in unità di glifo, pronte da
 * scalare. Fondere i pixel contigui riduce i rettangoli da disegnare di circa tre volte.
 */
export function runs(text: string): { x: number; y: number; w: number }[] {
  const out: { x: number; y: number; w: number }[] = [];
  [...normalize(text)].forEach((ch, i) => {
    const g = GLYPHS[ch] ?? GLYPHS['?']!;
    g.forEach((riga, y) => {
      let inizio = -1;
      for (let x = 0; x <= GLYPH_W; x++) {
        const acceso = x < GLYPH_W && riga.charAt(x) === '#';
        if (acceso && inizio < 0) inizio = x;
        if (!acceso && inizio >= 0) {
          out.push({ x: i * ADVANCE + inizio, y, w: x - inizio });
          inizio = -1;
        }
      }
    });
  });
  return out;
}

/** La scala più grande, fino a `max`, a cui il testo sta in `width` pixel (almeno 1). */
export function bestScale(text: string, width: number, max: number): number {
  for (let k = max; k > 1; k--) if (measure(text, k) <= width) return k;
  return 1;
}

/** Il testo accorciato quanto basta per stare in `width` pixel alla scala data, con un punto finale. */
export function fitText(text: string, width: number, scale: number): string {
  if (measure(text, scale) <= width) return text;
  const ch = [...text];
  while (ch.length > 1 && measure(`${ch.join('').trimEnd()}.`, scale) > width) ch.pop();
  return `${ch.join('').trimEnd()}.`;
}

export type Align = 'left' | 'center' | 'right';

/** Riquadro occupato da un testo: utile per impaginare e per i test di sovrapposizione. */
export function textBox(text: string, x: number, y: number, scale: number, align: Align): { x: number; y: number; w: number; h: number } {
  const w = measure(text, scale);
  const left = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
  const top = Math.round(y - (GLYPH_H * scale) / 2);
  return { x: left, y: top, w, h: GLYPH_H * scale };
}

/**
 * Disegna il testo a pixel interi, con un'ombra in basso a destra di un pixel del glifo: lo stesso
 * effetto delle scritte da sala giochi, e leggibile su qualunque sfondo. `y` è il centro verticale,
 * come il vecchio textBaseline 'middle'.
 */
export function drawPixelText(
  g: CanvasRenderingContext2D, text: string, x: number, y: number, scale: number, color: string,
  align: Align = 'center', shadow: string | null = '#0b0820', contorno = false,
): void {
  const box = textBox(text, x, y, scale, align);
  const pezzi = runs(text);
  if (shadow && contorno) {
    // contorno pieno di un pixel dello schermo tutt'intorno, più l'ombra: si legge anche sull'erba e sulle bolle
    g.fillStyle = shadow;
    for (const r of pezzi) {
      g.fillRect(box.x + r.x * scale - 1, box.y + r.y * scale - 1, r.w * scale + 2, scale + 2);
      g.fillRect(box.x + (r.x + 1) * scale, box.y + (r.y + 1) * scale, r.w * scale, scale);
    }
  } else if (shadow) {
    g.fillStyle = shadow;
    for (const r of pezzi) g.fillRect(box.x + (r.x + 1) * scale, box.y + (r.y + 1) * scale, r.w * scale, scale);
  }
  g.fillStyle = color;
  for (const r of pezzi) g.fillRect(box.x + r.x * scale, box.y + r.y * scale, r.w * scale, scale);
}

/** Lo stesso testo come SVG a pixel netti, per le etichette dei pulsanti della pagina. */
export function pixelSvg(text: string, color = 'currentColor'): string {
  const pezzi = runs(text);
  const w = Math.max(1, measure(text, 1));
  const rect = pezzi.map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="1"/>`).join('');
  return `<svg class="px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${GLYPH_H}" shape-rendering="crispEdges" fill="${color}" aria-hidden="true">${rect}</svg>`;
}
