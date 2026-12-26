/**
 * Backend grafico "Matrix": lo stesso stato di gioco disegnato con caratteri, sopra una pioggia di
 * glifi verdi. Legge lo stato e non lo modifica mai (SR-GFX). Non usa Math.random: la pioggia è una
 * funzione pura di colonna, riga e tick, quindi due disegni dello stesso stato sono identici.
 */
import {
  GUARDIANO_TREMA, GUARDIANO_VITA, COLS, ENT_PX, ROWS, SHIELD_RADIUS, SHIELD_TICKS, SUB, T, TILE_PX,
  type EnemyKind, type Facing, type GameState, type ItemKind, type ParsedLevel, type PowerKind,
} from '../game/types';
import { posaRana } from './posa';
import { isOut, players, selectCount, selectLabel, selectTitle, vociMenu } from '../game/sim';
import { DEV_LINE, curtain, devPanelLines, devPanelRect, finalScore, introTitle, levelTag, menuSubtitle, scrollProgress, invitoTitolo, etichettaVoce, aiutoMenu, FIRMA, paginaAbout } from './texts';
import { drawNight } from './night';
import { HUD_H, SCALE, VIEW_H, VIEW_W } from './renderer';

/** Tavolozza fosforo: un solo tono di verde a varie intensità, rosso per il pericolo. */
export const GREEN = {
  bg: '#000a02',
  dim: '#0b3d17',
  mid: '#1f9a42',
  bright: '#5dff8a',
  head: '#e2ffe8',
  danger: '#ff4d5e',
  cold: '#7ff7ff',
  water: '#4fc3ff',
  gold: '#ffe066',
} as const;

const FONT = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", "Courier New", monospace';
/**
 * I katakana della pioggia richiedono un font giapponese: li chiedo esplicitamente (iOS, Android,
 * Windows, Linux) prima del monospazio. Dove mancano, il browser ripiega su cifre e simboli.
 */
const RAIN_FONT = `"Hiragino Sans", "Noto Sans CJK JP", "Noto Sans JP", "Yu Gothic", "MS Gothic", ${FONT}`;

/** Glifi della pioggia: katakana a mezza larghezza e cifre, come nel film. */
export const RAIN_GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:=*+<>';

/** ASCII art 2×2 (due righe da due caratteri) per ogni tipo di nemico. Tabella esaustiva. */
export const ENEMY_ART: Readonly<Record<EnemyKind, readonly [string, string]>> = {
  walker: ['[]', '/\\'],
  flier: ['}{', 'vv'],
  hopper: ['oO', 'zz'],
  spitter: ['<>', '||'],
  bouncer: ['()', '()'],
  ghost: ['°°', '~~'],
  popper: ['@@', '""'],
  cubo: ['[]', 'LL'],
  guizzo: ['><', '~~'],
  pipistrello: ['^^', 'WW'],
  pelosetto: ['%%', 'mm'],
};

export const PLAYER_ART: readonly [string, string] = ['oo', '/\\'];
export const STORM_ART: readonly [string, string] = ['##', '!!'];

export const ITEM_GLYPH: Readonly<Record<ItemKind, string>> = {
  mela: 'ó',
  stella: '*',
  diamante: '◊',
  pannocchia: '§',
  torta: 'Ü',
};

export const POWER_GLYPH: Readonly<Record<PowerKind, string>> = {
  scarpe: '»',
  gittata: '→',
  raffica: '≡',
  clessidra: 'Ξ',
  bomba: '¤',
  cuore: '♥',
  scudo: 'Ø',
  bastone: '¡',
};

/** Glifi dei tasselli dello schema. */
export const TILE_GLYPH = { platform: '=', block: '▓', decor: '·', wall: '#' } as const;

/** Mescolamento intero deterministico: stessa terna, stesso risultato. */
export function hash3(a: number, b: number, c: number): number {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return h >>> 0;
}

/** Glifo della pioggia in una cella a un dato momento: funzione pura. */
export function rainGlyph(col: number, row: number, tick: number): string {
  const i = hash3(col, row, tick >> 4) % RAIN_GLYPHS.length;
  return RAIN_GLYPHS.charAt(i);
}

type CanvasFactory = () => HTMLCanvasElement;

function px(v: number): number {
  return Math.round(v / SUB);
}

export class MatrixRenderer {
  /** Comandi in uso, una riga per giocatore: la pausa li riassume (SR-INPUT-UI). */
  riepilogo: string[] = [];
  private readonly layers = new Map<string, HTMLCanvasElement>();

  constructor(
    private readonly ctx: CanvasRenderingContext2D | null,
    private readonly makeCanvas: CanvasFactory = () => document.createElement('canvas'),
  ) {}

  // ------------------------------------------------------------ primitive

  private glyph(ch: string, cx: number, cy: number, size: number, color: string): void {
    const g = this.ctx;
    if (!g) return;
    g.font = `bold ${size}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(ch, cx, cy);
  }

  /** ASCII art 2×2 su un'area di 16×16 px con angolo in alto a sinistra in (x, y). */
  private art(a: readonly [string, string], x: number, y: number, color: string, facing: Facing | 0 = 0): void {
    const flip = (str: string): string => (facing < 0 ? [...str].reverse().join('') : str);
    const top = flip(a[0]);
    const bot = flip(a[1]);
    for (let i = 0; i < 2; i++) {
      this.glyph(top.charAt(i), x + 4 + i * 8, y + 4, 8, color);
      this.glyph(bot.charAt(i), x + 4 + i * 8, y + 12, 8, color);
    }
  }

  private text(str: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center', glow = false): void {
    const g = this.ctx;
    if (!g) return;
    g.font = `bold ${size}px ${FONT}`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    if (glow) {
      g.fillStyle = GREEN.dim;
      g.fillText(str, x + 0.6, y + 0.6);
    }
    g.fillStyle = color;
    g.fillText(str, x, y);
  }

  // ------------------------------------------------------------ strati

  /** Schema disegnato a caratteri su fondo trasparente, messo in cache per livello. */
  private levelLayer(s: GameState, level: ParsedLevel = s.level): HTMLCanvasElement {
    const key = level.grid.join('') + String(level.acqua);
    const hit = this.layers.get(key);
    if (hit) return hit;
    if (this.layers.size > 8) this.layers.clear();
    const c = this.makeCanvas();
    c.width = COLS * TILE_PX * SCALE;
    c.height = ROWS * TILE_PX * SCALE;
    const g = c.getContext('2d');
    if (g) {
      g.scale(SCALE, SCALE);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `bold ${TILE_PX}px ${FONT}`;
      if (level.guardiano) {
        // il portone sullo sfondo (SR-GUARDIANO): l'arco e le ante in glifi spenti
        g.fillStyle = GREEN.dim;
        for (let r = 9; r < ROWS - 1; r++) {
          for (let col = 10; col < 22; col++) {
            const dx = col + 0.5 - 16;
            const dy = 15 - r;
            const dentro = r >= 15 || dx * dx + dy * dy <= 36;
            if (!dentro) continue;
            const bordo = col === 10 || col === 21 || (r < 15 && dx * dx + dy * dy > 20);
            g.fillText(bordo ? '▒' : col === 15 || col === 16 ? '|' : r % 4 === 0 ? '=' : '·', col * TILE_PX + TILE_PX / 2, r * TILE_PX + TILE_PX / 2);
          }
        }
      }
      level.grid.forEach((row, r) => {
        for (let col = 0; col < row.length; col++) {
          const t = row.charAt(col);
          const cx = col * TILE_PX + TILE_PX / 2;
          const cy = r * TILE_PX + TILE_PX / 2;
          const muro = col < 2 || col >= COLS - 2;
          if (t === '#') {
            g.fillStyle = muro ? GREEN.mid : GREEN.bright;
            g.fillText(muro ? TILE_GLYPH.wall : TILE_GLYPH.platform, cx, cy);
          } else if (t === 'B') {
            g.fillStyle = GREEN.mid;
            g.fillText(TILE_GLYPH.block, cx, cy);
          } else if (t === 'R') {
            // roccia friabile (SR-FRIABILE): un segno diverso dal blocco
            g.fillStyle = GREEN.bright;
            g.fillText('%', cx, cy);
          } else if (t === ':') {
            g.fillStyle = GREEN.dim;
            g.fillText(TILE_GLYPH.decor, cx, cy);
          } else if (t === ',') {
            // rifugio: aria per la rana, un puntino fioco per riconoscerlo (SR-TENDA)
            g.fillStyle = GREEN.dim;
            g.fillText('.', cx, cy);
          } else if (t === '|') {
            // tenda d'alghe: la rana passa, i mostri no (SR-TENDA)
            g.fillStyle = GREEN.dim;
            g.fillText('|', cx, cy);
          } else if (level.acqua !== null && !muro && r >= level.acqua && r < ROWS - 1 && (r === level.acqua || (r + col) % 3 === 0)) {
            // acqua vera: il pelo pieno di onde, sotto onde rade (SR-ACQUA)
            g.fillStyle = r === level.acqua ? GREEN.mid : GREEN.dim;
            g.fillText('~', cx, cy);
          }
        }
      });
    }
    this.layers.set(key, c);
    return c;
  }

  /** Pioggia digitale: per ogni colonna una scia che scende a velocità propria. */
  private rain(tick: number): void {
    const g = this.ctx;
    if (!g) return;
    g.font = `${TILE_PX}px ${RAIN_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const scia = 10;
    for (let col = 0; col < COLS; col++) {
      const seme = hash3(col, 7, 3);
      const passo = 1 + (seme % 3);
      const testa = (((tick * passo) >> 3) + (seme % 40)) % (ROWS + scia + 6);
      for (let k = 0; k < scia; k++) {
        const row = testa - k;
        if (row < 0 || row >= ROWS) continue;
        g.globalAlpha = k === 0 ? 0.55 : 0.32 * (1 - k / scia);
        g.fillStyle = k === 0 ? GREEN.head : GREEN.mid;
        g.fillText(rainGlyph(col, row, tick + k * 16), col * TILE_PX + TILE_PX / 2, HUD_H + row * TILE_PX + TILE_PX / 2);
      }
    }
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------ entità

  private enemyColor(s: GameState, e: GameState['enemies'][number]): string {
    if (s.freeze > 0 || e.stun > 0 || e.knock > 0) return GREEN.cold;
    if (e.phased) return GREEN.dim;
    if (e.asleep > 0) return GREEN.mid;
    return e.angry ? GREEN.danger : GREEN.bright;
  }

  private entities(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    for (const it of s.items) {
      if (it.spirito !== undefined) {
        // il mostro sconfitto in volo (SR-SPIRITO): la sua sagoma fredda che si gira di continuo
        this.art(ENEMY_ART[it.spirito], px(it.x), px(it.y) + HUD_H, GREEN.cold, (it.age >> 2) & 1 ? 1 : -1);
        continue;
      }
      if (it.age > T.ITEM_LIFE - 90 && (s.tick >> 2) & 1) continue;
      this.glyph(ITEM_GLYPH[it.kind], px(it.x) + 8, px(it.y) + HUD_H + 9, 10, GREEN.gold);
    }
    for (const pu of s.powerups) {
      if (pu.age > T.POWER_LIFE - 120 && (s.tick >> 2) & 1) continue;
      const x = px(pu.x) + 8;
      const y = px(pu.y) + HUD_H + 8;
      this.glyph('[', x - 5, y, 8, GREEN.mid);
      this.glyph(']', x + 5, y, 8, GREEN.mid);
      this.glyph(POWER_GLYPH[pu.kind], x, y, 9, GREEN.head);
    }
    for (const e of s.enemies) {
      this.art(ENEMY_ART[e.kind], px(e.x), px(e.y) + HUD_H, this.enemyColor(s, e), e.facing);
    }
    for (const sd of s.seeds) this.glyph('•', px(sd.x) + 8, px(sd.y) + HUD_H + 8, 8, GREEN.danger);
    for (const wb of s.waterBubbles) {
      const x = px(wb.x) + 8;
      const y = px(wb.y) + HUD_H + 8;
      this.glyph('O', x, y, 17, GREEN.water);
      this.glyph('~', x, y, 8, GREEN.water);
    }
    for (const d of s.water) {
      const alpha = d.life < 60 ? d.life / 60 : 1;
      g.globalAlpha = alpha;
      this.glyph('≈', px(d.x) + 8, px(d.y) + HUD_H + 11, 11, GREEN.water);
      g.globalAlpha = 1;
    }
    for (const b of s.bubbles) {
      const x = px(b.x);
      const y = px(b.y) + HUD_H;
      if (!b.trapped && !b.fulmine && b.age > T.BUBBLE_LIFE - 90 && (s.tick >> 2) & 1) continue;
      if (b.trapped) {
        const limite = b.trapped.angry ? T.TRAP_TIME_ANGRY : T.TRAP_TIME;
        const avviso = b.age > limite - 120 && (s.tick >> 3) & 1;
        this.art(ENEMY_ART[b.trapped.kind], x, y, avviso ? GREEN.danger : GREEN.cold);
      }
      const r = b.phase === 'shot' ? 12 : 18;
      this.glyph('O', x + 8, y + 8, r, b.trapped ? GREEN.bright : GREEN.cold);
      if (b.fulmine) this.glyph('ϟ', x + 8, y + 8, 10, GREEN.gold);
    }
    this.guardiano(s);
    for (const p of players(s)) if (!isOut(p)) this.player(s, p, p === s.player2 ? GREEN.cold : GREEN.head);
    if (s.storm) {
      const blink = (s.tick >> 2) & 1 ? GREEN.danger : GREEN.gold;
      this.art(STORM_ART, px(s.storm.x), px(s.storm.y) + HUD_H, s.freeze > 0 ? GREEN.cold : blink);
    }
    for (const pu of s.popups) {
      this.text(pu.text, px(pu.x) + 8, px(pu.y) + HUD_H, 7, pu.text.endsWith('!') ? GREEN.danger : GREEN.head);
    }
  }

  /**
   * Il Guardiano in glifi (SR-GUARDIANO): un occhio grande "(◉)" su 4×4 caselle, con la cresta "]]"
   * sul dorso; si fa rosso coi fulmini presi e imbollato sta in una "O" grande. Le palle di luce
   * sono "*", le saette "≡>". La vita è una fila di "▮" sul soffitto.
   */
  private guardiano(s: GameState): void {
    for (const l of s.luci) this.glyph('*', px(l.x) + 8, px(l.y) + HUD_H + 8, 12, GREEN.gold);
    for (const z of s.saette) this.text(z.vx > 0 ? '≡>' : '<≡', px(z.x) + 8, px(z.y) + HUD_H + 8, 9, GREEN.head);
    const gd = s.guardiano;
    if (!gd) return;
    const x = px(gd.x);
    const y = px(gd.y) + HUD_H;
    const colpito = gd.colpito > 0 && (gd.colpito >> 2) & 1;
    const colore = colpito ? GREEN.head : gd.vita <= GUARDIANO_VITA / 2 ? GREEN.danger : GREEN.bright;
    const avanti = gd.facing > 0;
    this.glyph('(', x + 6, y + 16, 26, colore);
    this.glyph(')', x + 26, y + 16, 26, colore);
    this.glyph('◉', x + 16 + (avanti ? 3 : -3), y + 16, 16, gd.vita <= GUARDIANO_TREMA ? GREEN.danger : GREEN.head);
    this.glyph(avanti ? '[' : ']', x + (avanti ? 2 : 30), y + 16, 12, GREEN.gold);
    this.glyph('\'', x + 16, y + 3, 8, colore);
    if (gd.imbollato > 0) this.glyph('O', x + 16, y + 16, 44, GREEN.cold);
    let barra = '';
    for (let i = 0; i < GUARDIANO_VITA; i++) barra += i < gd.vita ? '▮' : '▯';
    this.text(barra, VIEW_W / 2, HUD_H + 4, 7, GREEN.danger);
  }

  private player(s: GameState, p: GameState['player'], colore: string): void {
    const g = this.ctx;
    if (!g) return;
    const x = px(p.x);
    const y = px(p.y) + HUD_H;
    if (p.dead > 0) {
      // morte: la sagoma si scompone in glifi che cadono
      const t = T.DEATH - p.dead;
      for (let i = 0; i < 4; i++) {
        this.glyph(rainGlyph(i, t, s.tick), x + 4 + (i % 2) * 8, y + 4 + Math.floor(i / 2) * 8 + t * 0.6, 8, colore);
      }
      return;
    }
    if (p.invuln > 0 && (p.invuln >> 2) & 1) return;
    // il respiro da ferma (SR-RANA-ANIM)
    const posa = posaRana(p, s.tick, 0, p === s.player2 ? 1 : 0);
    this.art(PLAYER_ART, x, y + posa.corpo, colore, p.facing);
    if (p.shieldTicks > 0) {
      // aura dello scudo: un anello di glifi che si allarga
      const k = 1 - p.shieldTicks / SHIELD_TICKS;
      const raggio = (SHIELD_RADIUS / SUB) * (0.45 + 0.55 * k);
      const col = p.powers.shield ? GREEN.gold : GREEN.cold;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        this.glyph('*', x + 8 + Math.cos(a) * raggio, y + 8 + Math.sin(a) * raggio, 7, col);
      }
    }
  }

  // ------------------------------------------------------------ interfaccia

  private hud(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = GREEN.bg;
    g.fillRect(0, 0, VIEW_W, HUD_H);
    if (s.player2) {
      // in due: punti e risorse di ciascuno ai lati, su due righe; al centro record e livello
      const p2 = s.player2;
      this.text(`1UP ${String(s.score).padStart(6, '0')}`, 4, 4, 7, GREEN.bright, 'left');
      this.text(`2UP ${String(s.score2).padStart(6, '0')}`, 252, 4, 7, GREEN.cold, 'right');
      this.text(`REC ${String(Math.max(s.hiScore, s.score, s.score2)).padStart(6, '0')}`, 128, 4, 7, GREEN.mid);
      if (s.mode === 'title') return;
      const risorse = (p: GameState['player']): string => (isOut(p) ? 'FUORI'
        : `${'Ø'.repeat(Math.max(0, p.shields))} ${'o'.repeat(Math.max(0, Math.min(5, p.lives - 1)))}`);
      this.text(risorse(s.player), 4, 12, 7, GREEN.bright, 'left');
      this.text(risorse(p2), 252, 12, 7, GREEN.cold, 'right');
      this.text(`${s.dev.enabled ? 'DEV ' : ''}${levelTag(s)}`, 128, 12, 6, GREEN.head);
      return;
    }
    this.text(`PUNTI ${String(s.score).padStart(6, '0')}`, 4, 8, 7, GREEN.bright, 'left');
    this.text(`REC ${String(Math.max(s.hiScore, s.score)).padStart(6, '0')}`, 118, 8, 7, GREEN.mid);
    if (s.mode === 'title') return;
    this.text('Ø'.repeat(Math.max(0, s.player.shields)), 158, 8, 7, s.player.powers.shield ? GREEN.gold : GREEN.cold, 'left');
    if (s.dev.enabled) this.text('DEV', 147, 8, 6, s.dev.used ? GREEN.danger : GREEN.bright);
    this.text(levelTag(s), 197, 8, 6, GREEN.head);
    this.text('o'.repeat(Math.max(0, Math.min(5, s.player.lives - 1))), 215, 8, 7, GREEN.bright, 'left');
  }

  private veil(alpha: number): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = `rgba(0,10,2,${alpha})`;
    g.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  }

  private overlay(s: GameState, paused: boolean): void {
    const blink = (s.tick >> 5) & 1;
    switch (s.mode) {
      case 'title': {
        // schermata pulita (SR-TITOLO): logo e invito sopra la demo; il menu dopo un tasto
        const menu = s.titolo !== 'attesa';
        const firma = (): void => this.text(FIRMA, VIEW_W - 5, VIEW_H - 6, 7, GREEN.mid, 'right');
        const about = paginaAbout(s);
        if (about) {
          this.veil(0.85);
          this.text(about.titolo, 128, 34, 14, GREEN.bright, 'center', true);
          about.righe.forEach((r, i) => { if (r) this.text(r, 128, 58 + i * 11, 7, r.endsWith(':') ? GREEN.gold : GREEN.head); });
          this.text(aiutoMenu(s), 128, 206, 6, GREEN.dim);
          firma();
          break;
        }
        this.veil(menu ? 0.7 : 0.45);
        this.text('SAPONELLA', 128, menu ? 58 : 82, 24, GREEN.bright, 'center', true);
        firma();
        if (!menu) {
          if (blink) this.text(invitoTitolo(s), 128, 152, 8, GREEN.head);
          break;
        }
        const voci = vociMenu(s);
        const y0 = 118 - (voci.length - 2) * 8;
        voci.forEach((v, i) => {
          const on = i === s.menuVoce;
          const label = etichettaVoce(s, v);
          this.text(on ? `> ${label} <` : label, 128, y0 + i * 18, on ? 9 : 8, on ? GREEN.head : GREEN.mid);
        });
        if (s.titolo === 'opzioni') this.text(menuSubtitle(s), 128, y0 + voci.length * 18 + 4, 6, GREEN.mid);
        this.text(aiutoMenu(s), 128, 206, 6, GREEN.dim);
        break;
      }
      case 'intro':
        this.veil(0.35);
        this.text(introTitle(s), 128, 100, 16, GREEN.bright, 'center', true);
        if (s.rooms.length > 1) this.text(`> ${s.rooms.length} stanze: cerca le porte_`, 128, 150, 7, GREEN.mid);
        if (s.level.notte) this.text('> NOTTE: luce solo da rana e bolle_', 128, 162, 7, GREEN.gold);
        this.text(`> ${s.level.name.toUpperCase()}`, 128, 120, 9, GREEN.head);
        if (s.loop > 0) this.text(`GIRO ${s.loop + 1}`, 128, 136, 8, GREEN.danger);
        break;
      case 'clear':
        this.text('LIVELLO COMPLETATO', 128, 110, 11, GREEN.head, 'center', true);
        break;
      case 'gameover':
        this.veil(0.6);
        this.text('GAME OVER', 128, 100, 20, GREEN.danger, 'center', true);
        this.text(finalScore(s), 128, 126, 9, GREEN.bright);
        break;
      case 'victory':
        this.veil(0.6);
        this.text('HAI VINTO', 128, 88, 20, GREEN.gold, 'center', true);
        this.text(finalScore(s), 128, 114, 9, GREEN.bright);
        if (s.modeTimer > T.VICTORY_LOCK && blink) this.text(`BOLLA per il giro ${s.loop + 2}`, 128, 150, 8, GREEN.head);
        break;
      case 'play':
        break;
    }
    if (paused) {
      this.veil(0.7);
      const su = Math.min(24, this.riepilogo.length * 6);
      this.text('PAUSA', 128, 98 - su, 18, GREEN.head, 'center', true);
      this.text('tocca, premi P o Start', 128, 118 - su, 8, GREEN.mid);
      this.riepilogo.forEach((r, i) => this.text(r, 128, 138 - su + i * 11, 7, GREEN.gold));
    }
  }

  private devPanel(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    const lines = devPanelLines(s);
    const r = devPanelRect(s, VIEW_W, VIEW_H, HUD_H);
    g.fillStyle = 'rgba(0,10,2,0.78)';
    g.fillRect(r.x, r.y, r.w, r.h);
    g.strokeStyle = GREEN.mid;
    g.lineWidth = 1;
    g.strokeRect(r.x, r.y, r.w, r.h);
    lines.forEach((l, i) => this.text(l, r.x + 4, r.y + 7 + i * DEV_LINE, 7, i === 0 ? GREEN.head : GREEN.mid, 'left'));
  }

  private devSelect(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = 'rgba(0,10,2,0.95)';
    g.fillRect(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    g.strokeStyle = GREEN.mid;
    g.strokeRect(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    this.text(`> ${selectTitle(s)}`, 128, HUD_H + 16, 8, GREEN.bright);
    const n = selectCount(s);
    for (let i = 0; i < n; i++) {
      const x = 12 + (i % 2) * 118;
      const y = HUD_H + 32 + Math.floor(i / 2) * 13;
      const on = i === s.dev.cursor;
      this.text(`${on ? '>' : ' '}${selectLabel(s, i)}`, x, y, 7, on ? GREEN.head : GREEN.mid, 'left');
    }
    this.text('< >  scegli    SALTO/SCUDO  salta di 4', 128, VIEW_H - 22, 7, GREEN.mid);
    this.text('BOLLA  conferma    F2  chiude', 128, VIEW_H - 12, 7, GREEN.bright);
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

  /** Sipario del passaggio fra stanze: una cortina di glifi che si ritira nel verso del cammino. */
  private curtain(s: GameState): void {
    const g = this.ctx;
    const c = curtain(s);
    if (!g || !c) return;
    const x0 = c.from * VIEW_W;
    const x1 = c.to * VIEW_W;
    g.fillStyle = GREEN.bg;
    g.fillRect(x0, HUD_H, x1 - x0, VIEW_H - HUD_H);
    const bordo = s.transit && s.transit.dir > 0 ? x0 : x1;
    for (let r = 0; r < ROWS; r++) {
      this.glyph(rainGlyph(r, 3, s.tick), bordo, HUD_H + r * TILE_PX + TILE_PX / 2, 8, r % 3 === 0 ? GREEN.head : GREEN.bright);
    }
  }

  /** Righe di scansione leggere: danno l'effetto monitor a fosfori. */
  private scanlines(): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < VIEW_H; y += 2) g.fillRect(0, y, VIEW_W, 0.6);
  }

  draw(s: GameState, paused: boolean): void {
    const g = this.ctx;
    if (!g) return;
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    g.imageSmoothingEnabled = true;
    g.fillStyle = GREEN.bg;
    g.fillRect(0, 0, VIEW_W, VIEW_H);
    this.rain(s.tick);
    g.save();
    g.beginPath();
    g.rect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
    g.clip();
    if (s.scroll) {
      // scorrimento fra schemi (SR-SCROLL): il vecchio sale, il nuovo arriva dal basso
      const campo = ROWS * TILE_PX;
      const su = Math.round(scrollProgress(s.scroll.t) * campo);
      g.drawImage(this.levelLayer(s, s.scroll.from), 0, HUD_H - su, COLS * TILE_PX, campo);
      g.drawImage(this.levelLayer(s), 0, HUD_H + campo - su, COLS * TILE_PX, campo);
      g.restore();
      this.hud(s);
      this.scanlines();
      return;
    }
    // sul titolo il campo mostra la demo (SR-DEMO); HUD e scritte restano del titolo
    const w = s.mode === 'title' && s.demo ? s.demo.s : s;
    g.drawImage(this.levelLayer(w), 0, HUD_H, COLS * TILE_PX, ROWS * TILE_PX);
    for (const d of w.level.doors) {
      if ((w.tick >> 4) & 1) continue;
      this.glyph(d.side === 'sx' ? '<' : '>', d.side === 'sx' ? 8 : VIEW_W - 8, HUD_H + (d.row + 1.5) * TILE_PX, 9, GREEN.gold);
    }
    if (w.mode !== 'title') this.entities(w);
    g.restore();
    drawNight(g, this.nightMask(), w, '0,4,1');
    this.hud(s);
    this.curtain(s);
    this.overlay(s, paused);
    if (s.dev.enabled && s.dev.panel) this.devPanel(s);
    if (s.dev.enabled && s.dev.select) this.devSelect(s);
    this.scanlines();
  }
}

/** Dimensione di un'entità in pixel logici, esportata per i test. */
export const ENTITY_PX = ENT_PX;
