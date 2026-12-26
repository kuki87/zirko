// Učitava pravu fiziku igre bez browsera i nudi automatskog igrača (beam search).
import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL('../src/' + f + '.js', import.meta.url), 'utf8');
export const { LANG, tr, CFG, LEVELS, WORLD, SOLVER, STORY } = new Function(['0_jezik', '1_cfg', '3_levels', '4_world', '8_solver', '10_prica'].map(src).join('\n') + '\nreturn { LANG, tr, CFG, LEVELS, WORLD, SOLVER, STORY };')();

export const novi = (nivo, { snaga = 0, tezina = 1, fenjer = 0, pogled = 256 } = {}) => WORLD.create(nivo, { score: 0, coins: 0, lives: 3, power: snaga, diff: tezina }, fenjer, pogled);
export const uZidu = w => w.p.st === 'play' && WORLD.hits(w.a, w.p.x, w.p.y, w.p.w, w.p.h);
export const borba = w => WORLD.fight(w.main);

const POTEZI = [{ r: 1, run: 1 }, { r: 1, run: 1, J: 12 }, { r: 1, run: 1, J: 5 }, { r: 1 }, { r: 1, J: 12 }, { r: 1, J: 3 }, {}, { l: 1 }, { J: 12 }, { l: 1, J: 12 }];
// vrijednost: što veće to bolje; cilj: kada je gotovo; kljuc: koja stanja su praktično ista
export function trazi(start, { vrijednost, cilj, kljuc, T = 12, najvise = 900, sirina = 34 }) {
  let B = [{ w: start, h: false }], greske = 0;
  for (let k = 0; k < najvise; k++) {
    const N = new Map();
    for (const s of B) for (const a of POTEZI) {
      if (a.J && !s.w.p.gr && !s.w.p.coy) continue;
      const w = structuredClone(s.w);
      for (let f = 0; f < T && !w.over; f++) {
        WORLD.step(w, { r: !!a.r, l: !!a.l, run: !!a.run, d: false, j: a.J ? f < a.J : !!(s.h && f < 8), jp: !!a.J && f === 0, fp: false }); w.ev.length = 0;
        if (uZidu(w)) greske++;
        if (cilj(w)) return { ok: true, w, sekundi: +(k * T / 60).toFixed(1), greske };
      }
      if (w.p.st === 'dead' || w.over) continue;
      const v = vrijednost(w), q = kljuc(w), o = N.get(q); if (!o || o.v < v) N.set(q, { w, v, h: a.J === 12 });
    }
    const svi = [...N.values()].sort((a, b) => b.v - a.v), ostali = svi.slice(sirina); B = svi.slice(0, sirina).concat(ostali.filter((_, i) => i % Math.max(1, Math.ceil(svi.length / 16)) === 0)); if (!B.length) break;
  }
  return { ok: false, greske };
}
export const naprijed = { vrijednost: w => w.p.x + (w.p.gr ? 6 : 0) + w.s.power * 20, kljuc: w => [w.p.x / 10 | 0, w.p.y / 12 | 0, Math.sign(w.p.vy), w.p.st].join() };
export const protivBossa = { vrijednost: w => { const b = w.main.boss; return (b.on ? 500 - b.hp * 120 - Math.abs(w.p.x - b.x - 15) * .15 : w.p.x / 16) + w.s.power * 30 - (w.p.inv > 0 ? 5 : 0); }, kljuc: w => { const b = w.main.boss; return [w.p.x / 14 | 0, w.p.y / 16 | 0, Math.sign(w.p.vy), b.hp, b.st, b.x / 24 | 0].join(); } };
