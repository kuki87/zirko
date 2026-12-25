import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG, LEVELS, novi, trazi, naprijed, protivBossa, borba } from './igrac.mjs';

LEVELS.forEach((nivo, i) => {
  const boss = !!nivo.make().main.boss;
  CFG.levels.forEach((t, tezina) => test(`${nivo.name}, ${t.name}: može se preći${boss ? ' do arene' : ''}`, () => {
    const r = trazi(novi(i, { tezina, snaga: t.power }), { ...naprijed, cilj: w => boss ? borba(w) : w.over === 'clear' });
    assert.ok(r.ok, 'automatski igrač nije našao put'); assert.equal(r.greske, 0, 'junak je bio u zidu');
  }));
  test(`${nivo.name}: može se preći i u širokom pogledu telefona`, () => { const r = trazi(novi(i, { pogled: 520 }), { ...naprijed, cilj: w => boss ? borba(w) : w.over === 'clear' }); assert.ok(r.ok); });
  if (boss) CFG.levels.forEach((t, tezina) => test(`${nivo.name}, ${t.name}: boss se može pobijediti i izlaz se otvara`, () => {
    const r = trazi(novi(i, { tezina, snaga: t.power, fenjer: nivo.make().main.ck.length }), { ...protivBossa, cilj: w => !!w.main.boss.gone });
    assert.ok(r.ok, 'boss nije pobijeđen'); assert.ok(trazi(r.w, { ...naprijed, cilj: w => w.over === 'clear', sirina: 12 }).ok, 'nema puta do cilja');
  }));
});
