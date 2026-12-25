// Novi protivnici i prepreke, i čuvanje napretka kad se u niz ubaci novi nivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, WORLD, novi, trazi, naprijed } from './igrac.mjs';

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

const nadji = id => LEVELS.findIndex(n => n.id === id);
test('krtica: pod zemljom je bezopasna, najavi se, iskoči i vrati se na isto tlo', () => {
  const w = novi(nadji('podzemlje2')), e = w.main.en.find(q => q.k === 'k' && q.x > 35 * 16), vidio = new Set(); w.main.en = [e]; w.main.cam = e.x - 120; Object.assign(w.p, { x: e.x, y: 194, gr: true });
  let najava = 0; for (let f = 0; f < 600; f++) { w.p.x = Math.min(48 * 16, Math.max(30 * 16, w.p.x)); if (e.st === 'out' && w.p.y > 60) w.p.y = 40; else if (e.st !== 'out') w.p.y = 194; w.p.vy = 0; korak(w); vidio.add(e.st); if (e.st === 'shake') najava++; assert.equal(w.hit, false, 'udarila je dok je pod zemljom'); assert.ok(e.y <= e.by + 14.01); }
  assert.deepEqual([...vidio].sort(), ['dig', 'out', 'shake']); assert.ok(najava >= 28);
  const x = e.x; for (let f = 0; f < 400; f++) { w.p.x = e.x + 110; w.p.y = 194; w.p.inv = 9; korak(w); } assert.ok(e.x > x && e.x < 51 * 16, 'krtica ne smije preko rupe');
});
test('pauk se spušta do podloge i vraća, i nikad nije u bloku', () => {
  const i = nadji('krosnje2'); for (const [k] of novi(i).main.en.filter(e => e.k === 'p').entries()) { const w = novi(i), e = w.main.en.filter(q => q.k === 'p')[k]; w.main.en = [e]; w.main.cam = Math.max(0, e.x - 100); let lo = 999, hi = 0; for (let f = 0; f < 420; f++) { Object.assign(w.p, { x: e.x - 90, y: 30, vy: 0, inv: 9 }); w.main.cam = Math.max(0, e.x - 100); korak(w); lo = Math.min(lo, e.y); hi = Math.max(hi, e.y); assert.ok(!WORLD.hits(w.main, e.x, e.y, e.w, e.h)); } assert.ok(lo <= e.by + 1 && hi >= e.by + e.len - 1 && e.len >= 48); }
});
test('zečeva grudva raste, može se preskočiti i razbije se', () => {
  const w = novi(nadji('zima2')), e = w.main.en.find(q => q.k === 'h' && q.x > 60 * 16), v = []; w.main.en = [e]; let n = 0;
  for (let f = 0; f < 900; f++) { Object.assign(w.p, { x: e.x - 150, y: 60, vy: 0, inv: 9 }); w.main.cam = e.x - 200; korak(w); w.main.shots.forEach(q => { v.push(q.w); assert.ok(q.w <= 25.01 && !WORLD.hits(w.main, q.x, q.y, q.w, q.h)); }); n = Math.max(n, w.main.shots.length); }
  assert.ok(Math.min(...v) < 12 && Math.max(...v) > 18); assert.ok(n >= 1 && n <= 3, 'grudvi odjednom: ' + n);
});
test('ploča izdrži pola sekunde, padne i vrati se', () => {
  const w = novi(nadji('tvrdjava2')), q = w.main.pl.find(p => p.slab), y = q.y, st = []; w.main.en = []; Object.assign(w.p, { x: q.x + 10, y: y - 20, vy: 0 }); let pao = 0;
  for (let f = 0; f < 420; f++) { korak(w); if (st.at(-1) !== q.st) st.push(q.st); if (q.st === 'fall' && !pao) pao = f; } assert.deepEqual(st, ['ok', 'shake', 'fall', 'gone', 'ok']); assert.ok(pao >= 28); assert.equal(q.y, y); assert.equal(w.over, null);
});
LEVELS.forEach((n, i) => test(`${n.name}: poslije buđenja na fenjeru ima vremena da se snađeš`, () => {
  for (let k = 0; k <= n.make().main.ck.length; k++) { const w = novi(i, { fenjer: k, tezina: 2 }); for (let f = 0; f < 75; f++) korak(w); assert.equal(w.hit, false, 'fenjer ' + k); }
}));
LEVELS.filter(n => !n.make().main.boss).forEach(n => test(`${n.name}: TEŠKO se može preći bez ijednog udarca i na vrijeme`, () => {
  const r = trazi(novi(LEVELS.indexOf(n), { tezina: 2 }), { vrijednost: w => (w.hit ? -1e6 : 0) + naprijed.vrijednost(w), kljuc: w => naprijed.kljuc(w) + w.hit, cilj: w => w.over === 'clear' && !w.hit }); assert.ok(r.ok); assert.ok(r.w.clock < n.par, r.w.clock + ' s');
}));
