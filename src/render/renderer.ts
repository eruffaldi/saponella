/** Rendering Canvas 2D. Legge lo stato di gioco, non lo modifica mai. */
import {
  COLS, ENT_PX, ROWS, SHIELD_RADIUS, SHIELD_TICKS, SUB, T, TILE_PX,
  type Bubble, type EnemyKind, type Facing, type GameState,
} from '../game/types';
import { ANGRY_BODY, BODY, EYES, FROZEN_BODY, PALETTE, POWER_LOOK, SPRITES, expand, type SpriteName } from './sprites';
import { levelCount, selectCount, selectLabel } from '../game/sim';
import { curtain, devPanelLines, introTitle, levelTag } from './texts';
import { drawNight } from './night';

export const VIEW_W = 256;
export const VIEW_H = 224;
export const HUD_H = 16;
export const SCALE = 3;

interface Theme {
  bg1: string;
  bg2: string;
  block: string;
  hi: string;
  lo: string;
}
const THEMES: readonly Theme[] = [
  { bg1: '#10183a', bg2: '#2a1046', block: '#ff7ab6', hi: '#ffc2de', lo: '#a3326e' },
  { bg1: '#07262a', bg2: '#0a1636', block: '#5fe0c0', hi: '#c0fff0', lo: '#1f8a74' },
  { bg1: '#2a180a', bg2: '#1a0c28', block: '#ffb347', hi: '#ffe0a8', lo: '#b0621a' },
  { bg1: '#12122a', bg2: '#2a0e1e', block: '#9aa4ff', hi: '#dde0ff', lo: '#4a52b0' },
];

const SPRITE_OF: Readonly<Record<EnemyKind, readonly [SpriteName, SpriteName]>> = {
  walker: ['walker', 'walker2'],
  flier: ['flier', 'flier2'],
  hopper: ['hopper', 'hopper'],
  spitter: ['spitter', 'spitter'],
  bouncer: ['bouncer', 'bouncer'],
  ghost: ['ghost', 'ghost'],
  popper: ['popper', 'popper'],
};

const BUBBLE_TINT: Readonly<Record<EnemyKind, string>> = {
  walker: '255,170,90',
  flier: '200,150,255',
  hopper: '120,190,255',
  spitter: '160,230,90',
  bouncer: '255,120,220',
  ghost: '230,240,255',
  popper: '255,240,170',
};

const FONT = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, "Courier New", monospace';

function px(v: number): number {
  return Math.round(v / SUB);
}

export class Renderer {
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private readonly levels = new Map<string, HTMLCanvasElement>();

  constructor(private readonly ctx: CanvasRenderingContext2D | null) {}

  private sprite(name: SpriteName, body: string): HTMLCanvasElement {
    const key = `${name}|${body}`;
    const hit = this.sprites.get(key);
    if (hit) return hit;
    const c = document.createElement('canvas');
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

  private levelLayer(s: GameState): HTMLCanvasElement {
    const key = `${s.variant}|${s.levelIndex}|${s.level.name}|${s.level.grid.join('')}`;
    const hit = this.levels.get(key);
    if (hit) return hit;
    if (this.levels.size > 8) this.levels.clear();
    const theme = THEMES[s.level.theme % THEMES.length] ?? THEMES[0]!;
    const c = document.createElement('canvas');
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
        const y = (i * 53 + s.levelIndex * 31) % (ROWS * TILE_PX);
        g.beginPath();
        g.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
        g.fill();
      }
      s.level.grid.forEach((row, r) => {
        for (let col = 0; col < row.length; col++) {
          if (row.charAt(col) === ':') {
            g.globalAlpha = 0.42;
            g.fillStyle = theme.block;
            g.fillRect(col * TILE_PX, r * TILE_PX, TILE_PX, TILE_PX);
            g.globalAlpha = 1;
            continue;
          }
          const tile = row.charAt(col);
          if (tile !== '#' && tile !== 'B') continue;
          const x = col * TILE_PX;
          const y = r * TILE_PX;
          if (tile === 'B') {
            // blocco pieno: si distingue a colpo d'occhio dai ripiani attraversabili
            g.fillStyle = theme.lo;
            g.fillRect(x, y, TILE_PX, TILE_PX);
            g.fillStyle = theme.block;
            g.fillRect(x + 1, y + 1, TILE_PX - 2, TILE_PX - 2);
            g.fillStyle = theme.lo;
            g.fillRect(x + 2, y + 2, TILE_PX - 4, TILE_PX - 4);
            g.fillStyle = theme.hi;
            g.fillRect(x + 3, y + 3, 2, 2);
            continue;
          }
          g.fillStyle = theme.lo;
          g.fillRect(x, y, TILE_PX, TILE_PX);
          g.fillStyle = theme.hi;
          g.fillRect(x, y, TILE_PX - 1, TILE_PX - 1);
          g.fillStyle = theme.block;
          g.fillRect(x + 1, y + 1, TILE_PX - 2, TILE_PX - 2);
          g.fillStyle = theme.hi;
          g.fillRect(x + 2, y + 2, 2, 1);
        }
      });
    }
    this.levels.set(key, c);
    return c;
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

  private text(str: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center'): void {
    const g = this.ctx;
    if (!g) return;
    g.font = `bold ${size}px ${FONT}`;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(1.5, size / 4);
    g.strokeStyle = '#0b0820';
    g.strokeText(str, x, y);
    g.fillStyle = color;
    g.fillText(str, x, y);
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
      const sp = SPRITE_OF[t.kind][(tick >> 4) & 1] ?? 'walker';
      this.drawSprite(sp, t.angry ? ANGRY_BODY : BODY[sp], x, y, 0);
      tint = BUBBLE_TINT[t.kind];
      alpha = 0.32;
      const limit = t.angry ? T.TRAP_TIME_ANGRY : T.TRAP_TIME;
      if (b.age > limit - 120 && (tick >> 3) & 1) tint = '255,70,90';
    } else if (b.age > T.BUBBLE_LIFE - 90 && (tick >> 2) & 1) {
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

  private hud(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = '#0b0820';
    g.fillRect(0, 0, VIEW_W, HUD_H);
    this.text(`PUNTI ${String(s.score).padStart(6, '0')}`, 4, 8, 7, '#ffd23f', 'left');
    this.text(`REC ${String(Math.max(s.hiScore, s.score)).padStart(6, '0')}`, 118, 8, 7, '#8fe8ff');
    if (s.dev.enabled) this.text('DEV', 147, 8, 6, s.dev.used ? '#ff5a7a' : '#8ad63a');
    if (s.mode !== 'title') {
      this.text(levelTag(s), 197, 8, 6, s.variant === 'classic' && !s.level.palestra ? '#ffffff' : '#ffd23f');
      for (let i = 0; i < s.player.shields; i++) {
        const x = 160 + i * 6;
        g.beginPath();
        g.arc(x, 8, 2.5, 0, Math.PI * 2);
        g.fillStyle = s.player.powers.shield ? '#ffd23f' : '#8fe8ff';
        g.fill();
      }
      const pw = s.player.powers;
      const icons = ([['scarpe', pw.speed], ['gittata', pw.range], ['raffica', pw.rapid]] as const)
        .filter(([, on]) => on);
      icons.forEach(([k], i) => {
        const look = POWER_LOOK[k];
        g.drawImage(this.sprite(look.sprite, look.body), 166 + i * 8, 4, 8, 8);
      });
      const spare = Math.max(0, s.player.lives - 1);
      for (let i = 0; i < Math.min(spare, 5); i++) {
        g.fillStyle = BODY.frog;
        g.beginPath();
        g.arc(219 + i * 8, 8, 3, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#fff';
        g.fillRect(217 + i * 8, 5, 1, 1);
        g.fillRect(220 + i * 8, 5, 1, 1);
      }
    }
  }

  draw(s: GameState, paused: boolean): void {
    const g = this.ctx;
    if (!g) return;
    g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, VIEW_W, VIEW_H);
    g.drawImage(this.levelLayer(s), 0, HUD_H, COLS * TILE_PX, ROWS * TILE_PX);
    this.doors(s);

    g.save();
    g.beginPath();
    g.rect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
    g.clip();

    if (s.mode === 'title') {
      this.titleBubbles(s.tick);
    } else {
      for (const it of s.items) {
        if (it.age > T.ITEM_LIFE - 90 && (s.tick >> 2) & 1) continue;
        this.drawSprite(it.kind, BODY[it.kind], px(it.x), px(it.y) + HUD_H, 0);
      }
      for (const pu of s.powerups) {
        if (pu.age > T.POWER_LIFE - 120 && (s.tick >> 2) & 1) continue;
        const look = POWER_LOOK[pu.kind];
        const bob = pu.grounded ? Math.round(Math.sin((s.tick + pu.id * 13) / 8)) : 0;
        g.fillStyle = `rgba(255,255,255,${0.12 + 0.08 * Math.sin(s.tick / 5)})`;
        g.beginPath();
        g.arc(px(pu.x) + 8, px(pu.y) + HUD_H + 8 + bob, 9, 0, Math.PI * 2);
        g.fill();
        this.drawSprite(look.sprite, look.body, px(pu.x), px(pu.y) + HUD_H + bob, 0);
      }
      const frozen = s.freeze > 0;
      for (const e of s.enemies) {
        const moving = !frozen && (e.kind === 'flier' || !e.grounded || e.vx !== 0);
        const sp = SPRITE_OF[e.kind][moving ? (s.tick >> 3) & 1 : 0] ?? 'walker';
        const thaw = frozen && s.freeze < 90 && (s.tick >> 3) & 1;
        const dazed = e.stun > 0 || e.knock > 0;
        const body = (frozen && !thaw) || dazed ? FROZEN_BODY : e.angry ? ANGRY_BODY : BODY[sp];
        if (e.phased) g.globalAlpha = 0.22 + 0.1 * ((s.tick >> 2) & 1);
        this.drawSprite(sp, body, px(e.x), px(e.y) + HUD_H, e.facing);
        g.globalAlpha = 1;
      }
      for (const sd of s.seeds) {
        this.drawSprite('seme', BODY.seme, px(sd.x), px(sd.y) + HUD_H + Math.round(Math.sin(sd.age / 3)), 0);
      }
      this.water(s);
      for (const b of s.bubbles) this.bubble(b, s.tick);
      this.player(s);
      this.shieldAura(s);
      if (s.storm) {
        const wob = Math.round(Math.sin(s.tick / 6));
        this.drawSprite('storm', frozen ? FROZEN_BODY : BODY.storm, px(s.storm.x) + (frozen ? 0 : wob), px(s.storm.y) + HUD_H, 0);
      }
      for (const pu of s.popups) {
        this.text(pu.text, px(pu.x) + 8, px(pu.y) + HUD_H, 7, pu.text.endsWith('!') ? '#ff5a7a' : '#ffffff');
      }
    }
    g.restore();
    drawNight(g, this.nightMask(), s);
    this.hud(s);
    this.curtain(s);
    this.overlay(s, paused);
    if (s.dev.enabled && s.dev.panel) this.devPanel(s);
    if (s.dev.enabled && s.dev.select) this.devSelect(s);
  }

  private player(s: GameState): void {
    const g = this.ctx;
    const p = s.player;
    if (!g) return;
    const x = px(p.x);
    const y = px(p.y) + HUD_H;
    if (p.dead > 0) {
      g.save();
      g.translate(x + 8, y + 8);
      g.rotate((T.DEATH - p.dead) * 0.35);
      g.globalAlpha = Math.max(0.2, p.dead / T.DEATH);
      this.drawSprite('frog', BODY.frog, -8, -8, p.facing);
      g.restore();
      return;
    }
    if (p.invuln > 0 && (p.invuln >> 2) & 1) return;
    const sp: SpriteName = p.grounded && p.vx !== 0 && (p.anim >> 3) & 1 ? 'frog2' : 'frog';
    this.drawSprite(sp, BODY.frog, x, y, p.facing);
    if (p.fireCd > T.FIRE_CD - 5) {
      // guance gonfie mentre soffia
      g.fillStyle = '#ff8fb0';
      g.fillRect(x + (p.facing > 0 ? 13 : 1), y + 7, 2, 2);
    }
  }

  /** Aura dello scudo: anello che si espande e svanisce nei 300 ms di attivazione. */
  private shieldAura(s: GameState): void {
    const g = this.ctx;
    const p = s.player;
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
      this.mask = document.createElement('canvas');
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

  private menuItem(label: string, v: GameState['menu'], x: number, s: GameState): void {
    const on = s.menu === v;
    const g = this.ctx;
    if (!g) return;
    if (on) {
      g.fillStyle = 'rgba(143,232,255,0.18)';
      g.fillRect(x - 36, 158, 72, 16);
      g.strokeStyle = '#8fe8ff';
      g.lineWidth = 1;
      g.strokeRect(x - 36, 158, 72, 16);
    }
    this.text(label, x, 166, 9, on ? '#ffffff' : '#6b6a9a');
  }

  /** Selettore di livello: elenco a griglia con la voce evidenziata (SSR-SEL). */
  private devSelect(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = 'rgba(6,8,20,0.94)';
    g.fillRect(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    g.strokeStyle = '#8ad63a';
    g.lineWidth = 1;
    g.strokeRect(4, HUD_H + 4, VIEW_W - 8, VIEW_H - HUD_H - 8);
    this.text('SCEGLI IL LIVELLO', 128, HUD_H + 16, 8, '#8ad63a');
    const n = selectCount(s);
    const cols = 2;
    for (let i = 0; i < n; i++) {
      const x = 12 + (i % cols) * 118;
      const y = HUD_H + 32 + Math.floor(i / cols) * 13;
      const on = i === s.dev.cursor;
      if (on) {
        g.fillStyle = 'rgba(138,214,58,0.25)';
        g.fillRect(x - 3, y - 6, 114, 12);
      }
      this.text(`${String(i + 1).padStart(2, ' ')} ${selectLabel(s, i)}`, x, y, 7, on ? '#ffd23f' : '#cfe0ff', 'left');
    }
    this.text('< >  scegli    SALTO/SCUDO  salta di 4', 128, VIEW_H - 22, 7, '#cfe0ff');
    this.text('BOLLA  conferma    F2  chiude', 128, VIEW_H - 12, 7, '#8ad63a');
  }

  /** Pannello dei comandi di sviluppo: sempre sopra tutto, mai in una build di gioco normale. */
  private devPanel(s: GameState): void {
    const g = this.ctx;
    if (!g) return;
    const lines = devPanelLines(s);
    const h = 30 + lines.length * 9;
    g.fillStyle = 'rgba(6,8,20,0.88)';
    g.fillRect(6, HUD_H + 6, VIEW_W - 12, h);
    g.strokeStyle = '#8ad63a';
    g.lineWidth = 1;
    g.strokeRect(6, HUD_H + 6, VIEW_W - 12, h);
    this.text('MODALITA SVILUPPATORE', 12, HUD_H + 16, 7, '#8ad63a', 'left');
    lines.forEach((l, i) => {
      if (l) this.text(l, 12, HUD_H + 28 + i * 9, 7, i < 3 ? '#ffd23f' : '#cfe0ff', 'left');
    });
  }

  private veil(alpha: number): void {
    const g = this.ctx;
    if (!g) return;
    g.fillStyle = `rgba(8,6,24,${alpha})`;
    g.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  }

  private overlay(s: GameState, paused: boolean): void {
    const blink = (s.tick >> 5) & 1;
    switch (s.mode) {
      case 'title':
        this.veil(0.35);
        this.text('SAPONELLA', 128, 70, 24, '#8fe8ff');
        this.text('una rana, mille bolle', 128, 92, 8, '#ffd23f');
        this.drawSprite('frog', BODY.frog, 120, 108, (s.tick >> 6) & 1 ? 1 : -1);
        this.text('Intrappola i nemici nelle bolle e scoppiale', 128, 136, 7, '#ffffff');
        this.text('Tieni SALTO per rimbalzare sulle bolle', 128, 147, 7, '#ffffff');
        this.menuItem('CAMPAGNA', 'classic', 78, s);
        this.menuItem('CASUALE', 'random', 178, s);
        const sub = s.menu === 'classic'
          ? `${levelCount(s)} schemi, dal più facile al più duro`
          : 'schemi infiniti, anche a forma di lettera';
        this.text(sub, 128, 184, 7, '#8fe8ff');
        if (blink) this.text('< > scegli   BOLLA inizia', 128, 198, 7, '#ff7ab6');
        this.text(s.dev.enabled ? 'comandi sviluppatore attivi' : 'F1 o pulsante DEV: sviluppatore', 128, 210, 6, '#8ad63a');
        break;
      case 'intro':
        this.veil(0.25);
        this.text(introTitle(s), 128, 100, 16, '#ffd23f');
        this.text(s.level.name.toUpperCase(), 128, 120, 9, '#ffffff');
        if (s.loop > 0) this.text(`GIRO ${s.loop + 1}`, 128, 136, 8, '#ff5a7a');
        if (s.levelIndex === 0 && !s.level.palestra) this.text('Tieni SALTO cadendo su una bolla per rimbalzare', 128, 150, 7, '#8fe8ff');
        if (s.rooms.length > 1) this.text(`${s.rooms.length} stanze: cerca le porte nei muri`, 128, 164, 7, '#8fe8ff');
        if (s.level.notte) this.text('NOTTE: fanno luce solo la rana e le bolle', 128, 178, 7, '#ffd23f');
        break;
      case 'clear':
        this.text('LIVELLO COMPLETATO!', 128, 110, 11, '#8fe8ff');
        break;
      case 'gameover':
        this.veil(0.55);
        this.text('GAME OVER', 128, 100, 20, '#ff5a7a');
        this.text(`PUNTI ${s.score}`, 128, 126, 9, '#ffffff');
        break;
      case 'victory':
        this.veil(0.55);
        this.text('HAI VINTO!', 128, 88, 20, '#ffd23f');
        this.text(`PUNTI ${s.score}`, 128, 114, 9, '#ffffff');
        if (s.modeTimer > T.VICTORY_LOCK && blink) this.text(`BOLLA per il giro ${s.loop + 2}`, 128, 150, 8, '#ff7ab6');
        break;
      case 'play':
        break;
    }
    if (paused) {
      this.veil(0.6);
      this.text('PAUSA', 128, 108, 18, '#ffffff');
      this.text('tocca o premi P', 128, 128, 8, '#8fe8ff');
    }
  }
}
