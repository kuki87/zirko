// Skakavac i čuvanje napretka kad se u niz ubaci novi nivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, novi } from './igrac.mjs';

const mirno = { l: false, r: false, d: false, j: false, run: false, jp: false, fp: false };
const nivo = LEVELS.findIndex(n => n.id === 'livada2');
const korak = w => { WORLD.step(w, mirno); w.ev.length = 0; w.p.vx = 0; };

test('nijedan skakavac za minut ne padne u rupu i ne zapne u zidu', () => {
  for (const [k, e] of novi(nivo).main.en.filter(e => e.k === 'g').entries()) for (const strana of [-90, 90]) {
    const w = novi(nivo), s = w.main.en.filter(q => q.k === 'g')[k]; w.main.en = [s]; w.main.pl = []; w.time = 1e9; let skokova = 0, zrak = false;
    for (let f = 0; f < 3600; f++) {
      w.p.inv = 9; w.p.x = Math.max(4, e.x + strana); w.p.y = 40; w.p.vy = 0; w.main.cam = Math.max(0, e.x - 120); korak(w);
      if (s.gr === false && !zrak) skokova++; zrak = s.gr === false;
      assert.ok(s.y < 215, `skakavac ${k + 1} je pao u rupu`); assert.ok(!WORLD.hits(w.main, s.x, s.y, s.w, s.h), `skakavac ${k + 1} je u zidu`);
    }
    assert.ok(skokova > 20, `skakavac ${k + 1} skočio je samo ${skokova} puta`); assert.equal(s.st, 'walk');
  }
});

test('ispod skakavca u najvišoj tački skoka može proći i veliki Žirko', () => {
  const w = novi(nivo), s = w.main.en.find(e => e.k === 'g' && e.x > 40 * 16); w.main.en = [s]; let vrh = 999;
  for (let f = 0; f < 200; f++) { w.p.inv = 9; w.p.x = s.x - 100; w.p.y = 194; w.main.cam = s.x - 160; korak(w); vrh = Math.min(vrh, s.y + s.h); }
  assert.ok(208 - vrh > 26 + 14, 'prostor ispod: ' + (208 - vrh));
});

test('gaženje pobjeđuje skakavca, a dodir sa strane boli', () => {
  const a = novi(nivo), s = a.main.en.find(e => e.k === 'g' && e.x > 40 * 16); a.main.en = [s]; a.main.cam = s.x - 100; Object.assign(a.p, { x: s.x + 2, y: s.y - 22, vy: 120, gr: false }); for (let f = 0; f < 12; f++) korak(a); assert.equal(s.st, 'dead'); assert.equal(a.hit, false);
  const b = novi(nivo, { snaga: 1 }), q = b.main.en.find(e => e.k === 'g' && e.x > 40 * 16); b.main.en = [q]; b.main.cam = q.x - 100; Object.assign(b.p, { x: q.x - 6, y: 208 - b.p.h }); korak(b); assert.equal(b.hit, true); assert.equal(q.st, 'walk');
});

test('stari napredak ostaje uz svoj nivo', () => {
  const staro = ['livada', 'podzemlje', 'krosnje', 'zima', 'tvrdjava'], v = LEVELS.align(staro.map(s => s + '!'), undefined);
  LEVELS.forEach((n, i) => assert.equal(v[i], staro.includes(n.id) ? n.id + '!' : undefined));
  const ids = LEVELS.map(n => n.id); assert.deepEqual(LEVELS.align(ids, ids), ids); assert.equal(new Set(ids).size, ids.length);
  assert.equal(LEVELS.at(-1).id, 'tvrdjava', 'priča se završava u tvrđavi');
});
