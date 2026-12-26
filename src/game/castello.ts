/**
 * Castello (SR-GUARDIANO): l'inizio del palazzo, quarta parte della discesa. Dopo la cava si arriva al
 * portone del castello, sorvegliato dal Guardiano, il boss di passaggio. v1.41: deciso a voce col
 * committente il 26 dicembre 2026, dall'anteprima nella pagina degli schemi in sviluppo.
 */
import type { LevelDef } from './levels';

export const CASTELLO: readonly LevelDef[] = [
  {
    // Portone (SR-GUARDIANO): schema aperto, ripiani corti ai lati a passi di salto, tanto spazio al
    // centro per schivare le palle di luce; sullo sfondo il grande portone ad arco (solo disegno). Il
    // Guardiano fluttua in alto; due Pelosetti e un pipistrello di guardia, poi ne fa nascere lui.
    name: 'Portone',
    atto: 5,
    posto: 1,
    theme: 3,
    guardiano: true,
    inner: [
      '############################',
      '............................',
      '............................',
      '............................',
      '............................',
      '####....................####',
      '............................',
      '............................',
      '............................',
      '.........................j..',
      '#####..................#####',
      '............................',
      '............................',
      '............................',
      '............................',
      '####....................####',
      '............................',
      '............................',
      '.k........................k.',
      '............................',
      '#####..................#####',
      '............................',
      '............................',
      '..P.....................Q...',
      '............................',
      '############################',
    ],
  },
];
