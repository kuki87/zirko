import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, SOLVER, novi } from './igrac.mjs';

const provjeri = L => { const it = SOLVER.search({ make: () => LEVELS.build(L) }); let r = it.next(); while (!r.done) r = it.next(); return r.value; };
const prazan = (w = 60) => { const g = Array.from({ length: 15 }, (_, y) => Array(w).fill(y > 12 ? '#' : ' ')); g[12][2] = 'N'; g[12][w - 14] = 'F'; return { th: 0, w, g }; };

LEVELS.forEach((nivo, i) => test(`${nivo.name}: kopija u editoru se može preći`, () => { const L = LEVELS.toGrid(i); assert.equal(L.g.length, 15); assert.ok(L.g.every(r => r.length === L.w)); assert.ok(provjeri(L).ok); }));
test('provjera prolaza razlikuje prohodan i zazidan nivo', () => {
  assert.ok(provjeri(prazan()).ok);
  const L = prazan(); for (let y = 0; y < 13; y++) L.g[y][25] = '#'; const r = provjeri(L); assert.equal(r.ok, false); assert.ok(r.col >= 22 && r.col <= 25, 'zapeo je kod polja ' + r.col);
});
test('svijet iz editora se može klonirati (bez funkcija)', () => assert.doesNotThrow(() => structuredClone(novi({ make: () => LEVELS.build(prazan()) }))));
