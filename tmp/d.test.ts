import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { nuovaDemo, step } from '../src/game/sim';
import { pilota } from '../src/game/demo';
it('d', () => {
  const L: string[] = [];
  let tot = { trap: 0, pop: 0, die: 0, clear: 0 };
  for (let k = 0; k < 24; k++) {
    const d = nuovaDemo(1000 + k * 7919, false);
    const c: Record<string, number> = {};
    let t = 0;
    for (; t < 2700 && d.s.mode === 'play'; t++) {
      step(d.s, pilota(d));
      for (const e of d.s.events) c[e] = (c[e] ?? 0) + 1;
    }
    const n0 = d.s.level.enemies.length;
    L.push(`${d.s.level.name.padEnd(22)} t=${t} mode=${d.s.mode} nemici ${n0}->${d.s.enemies.length} vite=${d.s.player.lives} ${JSON.stringify(c)}`);
    tot.clear += d.s.mode === 'clear' ? 1 : 0;
  }
  L.push(JSON.stringify(tot));
  writeFileSync('/tmp/d.txt', L.join('\n'));
});
