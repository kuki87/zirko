// Priča: tekst mora stati na ekran, font mora imati sva slova, a tajni kraj traži svu braću.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, STORY, WORLD, novi } from './igrac.mjs';

const SLOVA = /^[A-ZČĆŽŠĐ0-9 .,:!?/-]+$/, svi = LEVELS.BROTHERS;
const slike = [...STORY.intro, ...STORY.ending(0, svi), ...STORY.ending(svi, svi), ...Object.values(STORY.art)];

test('svaki red priče stane na ekran i ima slova u fontu', () => {
  for (const s of slike) { assert.ok(s.txt.length <= 2); for (const r of s.txt) { assert.ok(r.length <= 40, r); assert.match(r, SLOVA); } }
  for (const n of LEVELS) { assert.equal(n.prica.length, 2); for (const r of n.prica) { assert.ok(r.length <= 40, r); assert.match(r, SLOVA); } }
});

test('petnaestoro braće ima petnaest različitih imena', () => {
  const imena = LEVELS.flatMap(n => n.braca); assert.equal(imena.length, 15); assert.equal(new Set(imena).size, svi); imena.forEach(i => assert.match(i, SLOVA));
});

test('tajni kraj se otvara samo kad su svi nađeni', () => {
  const tajni = k => STORY.ending(k, svi).at(-1).txt.join(' ').includes('NOVI VELIKI HRAST');
  for (let k = 0; k < svi; k++) assert.equal(tajni(k), false, String(k));
  assert.equal(tajni(svi), true);
});

test('pobijeđena sova oživi i odleti prema fenjeru', () => {
  const w = novi(LEVELS.findIndex(n => n.id === 'zima')), b = w.main.boss, korak = () => { WORLD.step(w, { l: false, r: false, d: false, j: false, run: false, jp: false, fp: false }); w.ev.length = 0; };
  w.p.x = (b.l + 2) * 16 + 8; w.p.y = 194; w.main.cam = b.l * 16; w.p.inv = 99; for (let i = 0; i < 100; i++) korak();
  b.hp = 1; b.st = 'stun'; b.t = 0; b.inv = 0; b.y = 178; w.main.sp.push({ x: b.x + 10, y: b.y + 6, w: 8, h: 8, vx: 0, vy: 0, t: 0 });
  for (let i = 0; i < 130; i++) korak();
  assert.ok(b.gone); assert.ok(w.main.free); w.p.x = w.main.flag.x - 90; for (let i = 0; i < 200; i++) korak();
  assert.ok(Math.abs(w.main.free.x - (w.main.flag.x - 58)) < 60);
});
