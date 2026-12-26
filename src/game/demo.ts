/**
 * Partita dimostrativa del titolo (SR-DEMO): la guida automatica della rana.
 *
 * È volutamente semplice, come le demo dei cabinati: va a scoppiare le bolle piene vicine, si gira verso
 * il mostro più vicino e gli spara se è alla sua altezza, salta verso chi sta sopra, scende verso chi sta
 * sotto e scappa da chi le è addosso. Se resta ferma contro un muro cambia verso e salta. Usa solo gli
 * stessi comandi del giocatore, così la demo mostra il gioco vero.
 */
import { ENT, SUB, TILE, type Demo, type Input } from './types';
import type { LevelDef } from './levels';

/** Distanza oltre la quale una bolla piena non vale la deviazione. */
const BOLLA_VICINA = 7 * TILE;
/** Troppo vicino: si scappa invece di sparare. */
const ADDOSSO = 2 * TILE;
/** Tick da fermi prima di cambiare verso. */
const FERMO_MAX = 40;
const SVOLTA = 40;

/** Schemi buoni per la demo: tutti tranne quelli bui, che dietro il titolo non si apprezzano, e il Guardiano. */
export function schemiDemo(defs: readonly LevelDef[]): number[] {
  return defs.flatMap((d, i) => (d.notte || d.guardiano ? [] : [i]));
}

/** Comandi della rana della demo per questo tick. Aggiorna la memoria della guida dentro `d`. */
export function pilota(d: Demo): Input {
  const s = d.s;
  const p = s.player;
  const inp: Input = { left: false, right: false, jump: false, fire: false, shield: false };
  if (p.dead > 0) return inp;
  const va = (verso: number): void => {
    if (verso < 0) inp.left = true;
    else inp.right = true;
  };
  // ferma contro un muro: cambia verso e salta, per un poco
  d.fermo = Math.abs(p.x - d.ultimaX) < SUB ? d.fermo + 1 : 0;
  d.ultimaX = p.x;
  if (d.fermo > FERMO_MAX) {
    d.verso = d.verso === 1 ? -1 : 1;
    d.svolta = SVOLTA;
    d.fermo = 0;
  }
  if (d.svolta > 0) {
    d.svolta -= 1;
    va(d.verso);
    inp.jump = p.grounded && d.svolta % 16 === 0;
    return inp;
  }
  const centro = (o: { x: number; y: number }): { x: number; y: number } => ({ x: o.x + ENT / 2, y: o.y + ENT / 2 });
  const io = centro(p);
  const distanza = (o: { x: number; y: number }): number => {
    const c = centro(o);
    return Math.abs(c.x - io.x) + 2 * Math.abs(c.y - io.y);
  };
  // bolle piene vicine: si va a scoppiarle, saltandoci contro se stanno sopra
  const bolle = s.bubbles.filter((b) => b.trapped !== null && distanza(b) < BOLLA_VICINA);
  bolle.sort((a, b) => distanza(a) - distanza(b));
  const bolla = bolle[0];
  if (bolla) {
    const c = centro(bolla);
    const dx = c.x - io.x;
    if (Math.abs(dx) > SUB * 4) va(dx);
    inp.jump = p.grounded && c.y < io.y - TILE && Math.abs(dx) < 3 * TILE && (s.tick & 3) === 0;
    return inp;
  }
  const mostri = s.enemies.filter((e) => !e.phased);
  mostri.sort((a, b) => distanza(a) - distanza(b));
  const e = mostri[0];
  if (!e) {
    va(d.verso);
    return inp;
  }
  const c = centro(e);
  const dx = c.x - io.x;
  const dy = c.y - io.y;
  const verso = dx >= 0 ? 1 : -1;
  if (Math.abs(dx) < ADDOSSO && Math.abs(dy) < ADDOSSO) {
    // addosso: si allontana saltando
    va(-verso);
    inp.jump = p.grounded && (s.tick & 7) === 0;
    return inp;
  }
  if (Math.abs(dy) <= TILE) {
    // alla stessa altezza: girarsi e sparare
    if (p.facing !== verso) va(verso);
    inp.fire = (s.tick & 7) < 4;
    return inp;
  }
  va(verso);
  // sopra: salta quando è abbastanza vicino in orizzontale; sotto: cammina e si lascia cadere
  if (dy < 0) inp.jump = p.grounded && Math.abs(dx) < 5 * TILE && (s.tick & 3) === 0;
  return inp;
}
