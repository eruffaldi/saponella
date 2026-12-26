/**
 * Disegno del Guardiano (SR-GUARDIANO): il boss di passaggio davanti al portone del castello.
 *
 * Originale, ispirato all'idea del guardiano a forma d'occhio, senza gli steli con gli occhietti e la
 * bocca dentata del mostro di D&D: una sfera di pietra viola con un solo grande occhio rosso, la
 * palpebra di bronzo come un elmo, tre ciglia lunghe e, sul dorso, una cresta di piastre di bronzo che
 * fa vedere da che parte sono le spalle. A ogni fulmine si colora di rosso.
 *
 * Funzioni pure: i pixel come colori, così si provano in Node; il renderer li mette in una tela.
 */

/** Lato in pixel. */
export const G_LATO = 32;
const K = '#1a1026';
const BRONZO = '#c8a860';
const BRONZO_S = '#7a5c28';

const hex = (c: readonly [number, number, number]): string =>
  `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const mix = (a: readonly number[], b: readonly number[], t: number): [number, number, number] =>
  [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as [number, number, number];

/**
 * I pixel del Guardiano, riga per riga: un colore '#rrggbb' o '' (vuoto). `facing` è dove guarda,
 * `rosso` da 0 (intatto) a 1 (tutti i fulmini presi), `bianco` il lampo del colpo.
 */
export function pixelGuardiano(facing: 1 | -1, rosso: number, bianco = false): string[][] {
  const out: string[][] = Array.from({ length: G_LATO }, () => Array<string>(G_LATO).fill(''));
  const put = (x: number, y: number, c: string): void => {
    if (x >= 0 && x < G_LATO && y >= 0 && y < G_LATO) out[y]![x] = c;
  };
  const cx = 16;
  const cy = 15;
  const R = 12.5;
  const base = [106, 74, 140];
  const chiaro = [160, 128, 196];
  const scuro = [58, 38, 82];
  const rossoC = [200, 48, 60];
  // corpo: sfera di pietra, più chiara in alto dalla parte delle spalle, più scura in basso
  for (let y = 0; y < G_LATO; y++) {
    for (let x = 0; x < G_LATO; x++) {
      const d = Math.hypot(x - cx + 0.5, y - cy + 0.5);
      if (d <= R) {
        const t = (y - cy) / R;
        let c = t > 0 ? mix(base, scuro, t * 0.8) : mix(base, chiaro, -t * 0.6 * ((x - cx) * facing < 0 ? 1 : 0.5));
        c = mix(c, rossoC, rosso * 0.7);
        put(x, y, bianco ? '#ffffff' : hex(c));
      } else if (d <= R + 1) {
        put(x, y, K);
      }
    }
  }
  // cresta sul dorso: quattro piastre di bronzo
  for (const [ox, oy] of [[-12, -6], [-13, -1], [-12, 4], [-10, 9]] as const) {
    const bx = cx + ox * facing;
    const by = cy + oy;
    for (let k = 0; k < 3; k++) {
      const xx = bx - facing * k;
      for (let yy = by - 1 + (k === 2 ? 1 : 0); yy < by + 2 - (k === 2 ? 1 : 0); yy++) put(xx, yy, k < 2 ? BRONZO : BRONZO_S);
    }
    put(bx - facing * 3, by, K);
  }
  // l'occhio, spostato verso lo sguardo
  const ex = cx + 4 * facing;
  const ey = cy;
  const er = 7.2;
  for (let y = 0; y < G_LATO; y++) {
    for (let x = 0; x < G_LATO; x++) {
      const d = Math.hypot(x - ex + 0.5, y - ey + 0.5);
      if (d <= er) put(x, y, '#f4f0e2');
      else if (d <= er + 1 && out[y]![x] !== '') put(x, y, K);
    }
  }
  const ix = ex + 2 * facing;
  for (let y = 0; y < G_LATO; y++) {
    for (let x = 0; x < G_LATO; x++) {
      const d = Math.hypot(x - ix + 0.5, y - ey + 0.5);
      if (d <= 4.2) put(x, y, d > 2.2 ? '#d02838' : K);
      else if (d <= 5 && out[y]![x] === '#f4f0e2') put(x, y, '#961828');
    }
  }
  put(facing > 0 ? Math.trunc(ix) - 1 : Math.trunc(ix) + 1, ey - 2, '#ffffff');
  // la palpebra di bronzo, come un elmo
  for (let x = Math.trunc(ex - 8); x < Math.trunc(ex + 9); x++) {
    const yt = Math.trunc(ey - er + 1 + Math.abs(x - ex) * 0.18);
    for (const y of [yt - 1, yt]) if (out[y]?.[x]) put(x, y, y === yt ? BRONZO : BRONZO_S);
  }
  // tre ciglia lunghe, piegate in avanti
  for (const [ox, lun] of [[-3, 6], [1, 7], [5, 5]] as const) {
    const x0 = ex + ox * facing;
    const y0 = ey - er - 1;
    for (let k = 0; k < lun; k++) put(Math.round(x0 + facing * k * 0.6), Math.round(y0 - k), K);
  }
  return out;
}

/** Un rettangolo da riempire: x, y, larghezza, altezza in pixel, e il colore. */
export type Pennellata = readonly [number, number, number, number, string];

/**
 * Il portone del castello sullo sfondo (SR-GUARDIANO): arco di pietra, ante di legno con le fasce di
 * ferro, chiave di volta, maniglie, e due torce ai lati. `x0, y0` è l'angolo in alto a sinistra,
 * `l` la larghezza e `h` l'altezza, in pixel. Solo rettangoli, per disegnarlo in pixel art.
 */
export function portone(x0: number, y0: number, l: number, h: number): Pennellata[] {
  const p: Pennellata[] = [];
  const r = Math.floor(l / 2);
  const cx = x0 + r;
  const bordo = 6;
  // l'arco riga per riga: pietra fuori, legno dentro
  for (let y = 0; y < h; y++) {
    const dy = r - y;
    const mezza = y < r ? Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy))) : r;
    if (mezza <= 0) continue;
    p.push([cx - mezza, y0 + y, 2 * mezza, 1, '#767096']);
    const ri = r - bordo;
    const dyi = r - y;
    const mezzaI = y < r ? Math.floor(Math.sqrt(Math.max(0, ri * ri - dyi * dyi))) : ri;
    if (y >= bordo && mezzaI > 0) p.push([cx - mezzaI, y0 + y, 2 * mezzaI, 1, '#6e3e1e']);
  }
  // assi del legno, fascia centrale e fasce orizzontali di ferro
  const ri = r - bordo;
  for (let k = 1; k < 6; k++) p.push([cx - ri + Math.floor((2 * ri * k) / 6), y0 + r, 1, h - r, '#462410']);
  p.push([cx - 1, y0 + bordo + 4, 2, h - bordo - 4, '#28243a']);
  for (const fy of [r + 6, r + Math.floor((h - r) / 2), h - 8]) p.push([cx - ri, y0 + fy, 2 * ri, 2, '#28243a']);
  // chiave di volta e maniglie
  p.push([cx - 3, y0, 6, bordo + 1, '#aaa4c8']);
  p.push([cx - 5, y0 + r + 18, 2, 2, BRONZO], [cx + 3, y0 + r + 18, 2, 2, BRONZO]);
  // torce ai lati
  for (const tx of [x0 - 5, x0 + l + 3]) {
    const ty = y0 + r + 4;
    p.push([tx, ty, 2, 8, '#5a3c1e'], [tx - 1, ty - 4, 4, 4, '#ffaa3c'], [tx, ty - 3, 2, 2, '#fff0a0']);
  }
  return p;
}
