import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, novi, trazi } from './igrac.mjs';

LEVELS.forEach((nivo, i) => {
  const m = nivo.make(), svi = [...m.main.gold.map(g => ['main', g]), ...(m.room ? m.room.gold.map(g => ['room', g]) : [])];
  test(`${nivo.name}: ima tri brata ili jedan crtež`, () => { assert.deepEqual(svi.filter(([, g]) => !g.crtez).map(([, g]) => g.n).sort(), nivo.braca.map((_, k) => k)); assert.equal(!!m.main.art, !nivo.braca.length); });
  test(`${nivo.name}: cilj za medalju je manji od ukupnog ćilibara`, () => assert.ok(nivo.need > 0 && nivo.need < nivo.coins));
  // crtež se traži isto kao žir, samo bez broja
  if (m.main.art) svi.push(['main', { ...m.main.art, crtez: true }]);
  for (const [gdje, g] of svi) test(`${nivo.name}: ${g.crtez ? 'crtež' : 'zlatni žir ' + (g.n + 1)} je dostupan`, () => {
    const w = novi(i); w.main.en = w.main.en.filter(e => e.k === 'b');
    if (gdje === 'room') { w.a = w.room; w.p.x = 35; w.p.y = 150; }
    else { for (let c = Math.max(2, (g.x / 16 | 0) - 14); c > 1; c--) { let y = 3; while (y < 14 && !(WORLD.solid(w.a, c, y) || WORLD.tile(w.a, c, y) === '-')) y++; if (y < 14 && y > 3 && !WORLD.hits(w.a, c * 16 + 3, y * 16 - 14, 10, 14)) { w.p.x = c * 16 + 3; w.p.y = y * 16 - 14; break; } } w.a.cam = Math.max(0, w.p.x - 104); }
    const r = trazi(w, { najvise: 160, sirina: 30, vrijednost: w => -Math.hypot(w.p.x - g.x, (w.p.y - g.y) * 1.3) + (w.p.gr ? 3 : 0), kljuc: w => [w.p.x / 8 | 0, w.p.y / 10 | 0, Math.sign(w.p.vy)].join(), cilj: w => g.crtez ? w.art : !!(w.gold >> g.n & 1) });
    assert.ok(r.ok, 'nije dostupan');
  });
});
