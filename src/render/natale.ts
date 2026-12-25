/**
 * Tema di Natale (SR-NATALE, v1.30). Dall'8 dicembre al 6 gennaio, secondo l'orologio del giocatore,
 * il gioco si veste da solo: neve che cade, neve sui ripiani, una ghirlanda di lucine sotto l'HUD, il
 * cappello da Babbo Natale alla rana e gli auguri nel titolo. È solo grafica: la simulazione non lo
 * vede, quindi partite, test e replay restano identici.
 */

/** Il periodo natalizio: dall'8 dicembre al 6 gennaio compresi, in ora locale. */
export function periodoNatalizio(d: Date): boolean {
  const mese = d.getMonth();
  const giorno = d.getDate();
  return (mese === 11 && giorno >= 8) || (mese === 0 && giorno <= 6);
}

/**
 * Tema attivo: la data decide, ma `natale=1` / `natale=0` nell'indirizzo (query o hash) lo forzano,
 * per provarlo fuori stagione o per spegnerlo.
 */
export function temaNatale(d: Date, indirizzo: string): boolean {
  const m = /(?:^|[?#&])natale=([01])\b/.exec(indirizzo);
  if (m) return m[1] === '1';
  return periodoNatalizio(d);
}

/** Tasselli che prendono la neve: ripiani e bordini con l'aria sopra, fuori dai muri e dal soffitto. */
export function tasselliInnevati(grid: readonly string[]): { col: number; row: number }[] {
  const out: { col: number; row: number }[] = [];
  grid.forEach((riga, r) => {
    if (r === 0) return;
    for (let c = 2; c < riga.length - 2; c++) {
      const t = riga.charAt(c);
      if (t !== '#' && t !== 'B' && t !== 'R') continue;
      const sopra = grid[r - 1]?.charAt(c);
      if (sopra === '#' || sopra === 'B' || sopra === 'R') continue;
      out.push({ col: c, row: r });
    }
  });
  return out;
}

export interface Fiocco {
  x: number;
  y: number;
  r: 1 | 2;
}

/**
 * I fiocchi di neve del fotogramma `tick`, in pixel dentro un riquadro `w`×`h`: cadono lenti e
 * ondeggiano, ognuno al suo passo; dipendono solo dal tick (niente caso).
 */
export function fiocchi(tick: number, n: number, w: number, h: number): Fiocco[] {
  const out: Fiocco[] = [];
  for (let i = 0; i < n; i++) {
    const v = 0.18 + (i % 5) * 0.07;
    const y = (i * 61 + tick * v) % h;
    const x0 = (i * 97 + (i >> 2) * 13) % w;
    const x = (x0 + Math.round(Math.sin((tick + i * 37) / 40) * 3) + w) % w;
    out.push({ x: Math.floor(x), y: Math.floor(y), r: i % 7 === 0 ? 2 : 1 });
  }
  return out;
}

/** Colori delle lucine della ghirlanda, a giro. */
export const LUCINE = ['#ff4a5a', '#ffd23f', '#5ad85a', '#5ad8ff'] as const;

/** Accesa o spenta la lucina `i` al tick `tick`: lampeggiano a gruppi alterni. */
export function lucinaAccesa(i: number, tick: number): boolean {
  return ((tick >> 4) + i) % 3 !== 0;
}
