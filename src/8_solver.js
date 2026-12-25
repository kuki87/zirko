/* =====================================================================
   9. AUTOMATSKI IGRAČ: traži prolaz do cilja (beam search nad pravom fizikom)
   Generator, pa se radi u komadićima i stranica ostaje živa.
   ===================================================================== */
const SOLVER = (() => {
  const ACT = [{ r: 1, run: 1 }, { r: 1, run: 1, J: 12 }, { r: 1, run: 1, J: 5 }, { r: 1 }, { r: 1, J: 12 }, { r: 1, J: 3 }, {}, { l: 1 }, { J: 12 }, { l: 1, J: 12 }], F = 12;
  function* search(def) {
    const w0 = WORLD.create(def, { score: 0, coins: 0, lives: 3, power: 0, diff: 1 }); let beam = [{ w: w0, h: false, t: null }], best = 0, far = null;
    for (let k = 0; k < 900; k++) { const next = new Map();
      for (const s of beam) { for (const a of ACT) { if (a.J && !s.w.p.gr && !s.w.p.coy) continue; const w = structuredClone(s.w), pts = [];
          for (let f = 0; f < F && !w.over; f++) { WORLD.step(w, { r: !!a.r, l: !!a.l, run: !!a.run, d: false, j: a.J ? f < a.J : s.h && f < 8, jp: !!a.J && f === 0, fp: false }); w.ev.length = 0; if (f % 4 === 3) pts.push([w.p.x + 5, w.p.y + w.p.h / 2]); }
          const t = { up: s.t, pts }; if (w.over === 'clear') return { ok: true, time: Math.round(k * F / 60), path: trail(t) }; if (w.over || w.p.st === 'dead') continue;
          const p = w.p, b = w.main.boss, war = WORLD.fight(w.main), v = war ? b.l * 16 + 2000 - b.hp * 120 - Math.abs(p.x - b.x - 15) * .15 + w.s.power * 30 : p.x + (b && b.gone ? 4000 : 0) + (p.gr ? 6 : 0) + w.s.power * 20;
          const key = Math.floor(p.x / (war ? 14 : 10)) + ',' + Math.floor(p.y / 12) + ',' + Math.sign(p.vy) + p.st + (war ? b.hp + b.st + Math.floor(b.x / 24) : ''); if (p.x > best) { best = p.x; far = t; }
          const o = next.get(key); if (!o || o.v < v) next.set(key, { w, v, h: a.J === 12, t }); }
        yield Math.min(1, best / (w0.main.flag ? w0.main.flag.x : 1)); }
      const all = [...next.values()].sort((m, n) => n.v - m.v), top = all.slice(0, 24), rest = all.slice(24); beam = top.concat(rest.filter((_, i) => i % Math.max(1, Math.ceil(rest.length / 14)) === 0)); if (!beam.length) break; }
    return { ok: false, col: Math.floor(best / 16), path: trail(far) };
  }
  const trail = t => { const o = []; for (; t; t = t.up) o.unshift(...t.pts); return o; };
  return { search };
})();
