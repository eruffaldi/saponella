/**
 * Modalità notte (SR-NIGHT). Solo presentazione: la simulazione non sa che è notte. Lo schema è al
 * buio; c'è luce attorno al giocatore (costante) e attorno a ogni bolla (si spegne man mano che la
 * bolla invecchia). Le bolle con un nemico dentro si spengono man mano che si avvicina la sua fuga:
 * è anche un avviso. Dalla v1.36 le zone già illuminate dalla rana restano rischiarate (memoria di
 * quello che si è visto), finché non si cambia schema o stanza.
 */
import { COLS, ENT_PX, ROWS, SUB, T, TILE, TILE_PX, type Bubble, type GameState } from '../game/types';
import { HUD_H, SCALE, VIEW_H, VIEW_W } from './renderer';

/** Una sorgente di luce, in pixel logici dello schermo. */
export interface Light {
  x: number;
  y: number;
  r: number;
}

/** Raggio della luce del giocatore: costante, con un lieve respiro. */
export const PLAYER_LIGHT = 46;
/** Raggio della luce di una bolla appena nata. */
export const BUBBLE_LIGHT = 30;
/** Buio: opacità del velo notturno. */
export const DARKNESS = 0.94;

/** Raggio, in tasselli, della zona attorno alla rana che resta rischiarata dopo il suo passaggio. */
export const VISTO_RAGGIO = 4;
/** Quanto buio toglie una zona già vista (1 = tutto): resta un velo, la luce viva si distingue. */
export const VISTO_LUCE = 0.68;

/** Memoria di quello che si è visto nello schema corrente: un tassello per cella. */
let visto: { chiave: string; tick: number; celle: Uint8Array } | null = null;

/**
 * Celle già illuminate dalla rana nello schema notturno corrente (1 = vista), aggiornate con la sua
 * posizione di adesso. Si azzera cambiando schema, stanza o giro, e quando il tempo dello schema
 * ricomincia (partita nuova). Null fuori dalla notte. Condivisa dai due modi di disegno.
 */
export function zoneViste(s: GameState): Uint8Array | null {
  if (!s.level.notte || s.mode === 'title') return null;
  const chiave = `${s.levelIndex}:${s.room}:${s.loop}:${s.level.name}`;
  if (!visto || visto.chiave !== chiave || s.levelTick < visto.tick) {
    visto = { chiave, tick: s.levelTick, celle: new Uint8Array(COLS * ROWS) };
  }
  visto.tick = s.levelTick;
  for (const p of s.player2 ? [s.player, s.player2] : [s.player]) {
    if (p.lives <= 0 || p.dead > 0) continue;
    const cc = Math.floor((p.x + ENT_PX * SUB / 2) / TILE);
    const cr = Math.floor((p.y + ENT_PX * SUB / 2) / TILE);
    for (let dr = -VISTO_RAGGIO; dr <= VISTO_RAGGIO; dr++) {
      for (let dc = -VISTO_RAGGIO; dc <= VISTO_RAGGIO; dc++) {
        const r = cr + dr;
        const c = cc + dc;
        if (dr * dr + dc * dc > VISTO_RAGGIO * VISTO_RAGGIO || r < 0 || r >= ROWS || c < 0 || c >= COLS) continue;
        visto.celle[r * COLS + c] = 1;
      }
    }
  }
  return visto.celle;
}

/** Frazione di vita rimasta a una bolla (1 appena nata, 0 alla fine). */
export function bubbleLife(b: Bubble): number {
  const limite = b.trapped ? (b.trapped.kind === 'popper' ? T.TRAP_TIME_POPPER : b.trapped.angry ? T.TRAP_TIME_ANGRY : T.TRAP_TIME) : T.BUBBLE_LIFE;
  return Math.max(0, Math.min(1, 1 - b.age / limite));
}

/** Luci della scena. Nessuna se lo schema non è notturno o se non si sta giocando. */
export function nightLights(s: GameState): Light[] {
  if (!s.level.notte || s.mode === 'title') return [];
  const luci: Light[] = [];
  const respiro = Math.sin(s.tick / 20) * 1.5;
  // ogni rana in partita fa luce; da morta la luce si stringe ma resta: si vede dove ripartirà
  for (const p of s.player2 ? [s.player, s.player2] : [s.player]) {
    if (p.lives <= 0 && p.dead === 0) continue; // fuori partita: niente luce
    const r = p.dead > 0 ? PLAYER_LIGHT * 0.6 : PLAYER_LIGHT + respiro;
    luci.push({ x: p.x / SUB + ENT_PX / 2, y: p.y / SUB + ENT_PX / 2 + HUD_H, r });
  }
  for (const b of s.bubbles) {
    const vita = bubbleLife(b);
    const scala = b.phase === 'shot' ? 0.7 : 1;
    const rb = BUBBLE_LIGHT * vita * scala;
    if (rb > 1) luci.push({ x: b.x / SUB + ENT_PX / 2, y: b.y / SUB + ENT_PX / 2 + HUD_H, r: rb });
  }
  return luci;
}

/**
 * Disegna il buio con i fori di luce. `mask` è una tela di appoggio delle stesse dimensioni dello
 * schermo: il velo si prepara lì (sfumature sottratte), poi si posa sulla scena in un colpo solo.
 */
export function drawNight(g: CanvasRenderingContext2D, mask: HTMLCanvasElement | null, s: GameState, tinta = '0,0,8'): void {
  const luci = nightLights(s);
  if (!s.level.notte || s.mode === 'title' || !mask) return;
  const m = mask.getContext('2d');
  if (!m) return;
  m.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  m.globalCompositeOperation = 'source-over';
  m.clearRect(0, 0, VIEW_W, VIEW_H);
  m.fillStyle = `rgba(${tinta},${DARKNESS})`;
  m.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  m.globalCompositeOperation = 'destination-out';
  // le zone già viste restano rischiarate
  const viste = zoneViste(s);
  if (viste) {
    m.fillStyle = `rgba(0,0,0,${VISTO_LUCE})`;
    for (let i = 0; i < viste.length; i++) {
      if (viste[i]) m.fillRect((i % COLS) * TILE_PX, HUD_H + Math.floor(i / COLS) * TILE_PX, TILE_PX, TILE_PX);
    }
  }
  for (const l of luci) {
    const grad = m.createRadialGradient(l.x, l.y, l.r * 0.3, l.x, l.y, l.r);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = grad;
    m.beginPath();
    m.arc(l.x, l.y, l.r, 0, Math.PI * 2);
    m.fill();
  }
  m.globalCompositeOperation = 'source-over';
  g.drawImage(mask, 0, 0, VIEW_W, VIEW_H);
}
