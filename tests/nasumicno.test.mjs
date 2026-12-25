import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, novi, uZidu } from './igrac.mjs';

test('500 nasumičnih partija: junak nikad nije u zidu i uvijek se može pomjeriti', () => {
  let s = 7; const R = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (let q = 0; q < 500; q++) {
    const i = q % LEVELS.length, w = novi(i, { snaga: q % 3, tezina: q % 3, pogled: q % 7 < 3 ? 520 : 256 }), b = w.a.boss;
    if (b && q % 3 === 0) { w.p.x = (b.l - 3) * 16 + 3; w.p.y = 150; w.a.cam = (b.l - 7) * 16; }
    else if (q % 2) { w.p.x = (R() * (w.a.w - 46) + 4 | 0) * 16 + 3; w.a.cam = Math.max(0, w.p.x - 104); for (let y = 3; y < 13; y++) if (!WORLD.hits(w.a, w.p.x, y * 16, 10, 26)) { w.p.y = y * 16; break; } }
    if (q % 7 === 0) w.p.inv = 1e9;
    let u = {}, jos = 0;
    for (let f = 0; f < 1500 && !w.over; f++) {
      if (jos-- <= 0) { jos = 3 + R() * 30 | 0; u = { r: R() < .6, l: R() < .3, run: R() < .5, j: R() < .6, d: R() < .25, fp: R() < .4 }; u.jp = u.j; }
      WORLD.step(w, u); u.jp = u.fp = false; w.ev.length = 0;
      assert.ok(!uZidu(w), `partija ${q}, kadar ${f}: junak je u zidu`); assert.ok(Number.isFinite(w.p.x + w.p.y + w.p.vx + w.p.vy));
    }
    if (!w.over && w.p.st === 'play') { const x = w.p.x, y = w.p.y; let put = 0; w.p.inv = 1e9; for (let f = 0; f < 120 && !w.over; f++) { WORLD.step(w, { r: f < 60, l: f >= 60, j: f % 40 < 20, jp: f % 40 === 0 }); put = Math.max(put, Math.abs(w.p.x - x), Math.abs(w.p.y - y)); } assert.ok(put >= 4, `partija ${q}: junak je zaglavljen`); }
  }
});
