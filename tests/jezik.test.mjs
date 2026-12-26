// Jezik: svaki tekst ima prevod, prevod stane na svoje mjesto i font ima sva slova.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { LANG, tr, CFG, LEVELS, STORY } from './igrac.mjs';

const EN = LANG.EN, dir = new URL('../src/', import.meta.url), kod = Object.fromEntries(readdirSync(dir).map(f => [f, readFileSync(new URL(f, dir), 'utf8')]));
const ima = s => assert.ok(Object.hasOwn(EN, s), 'nedostaje prevod: ' + s), svi = LEVELS.BROTHERS;
const naEngleskom = f => { LANG.set('en'); try { return f(); } finally { LANG.set('bs'); } };
const upotrijebljeni = new Set();
const uzmi = s => { ima(s); upotrijebljeni.add(s); };

test('sve što prolazi kroz tr() ima prevod', () => {
  let n = 0; for (const [f, s] of Object.entries(kod)) if (f !== '0_jezik.js') for (const m of s.matchAll(/\btr\('((?:[^'\\]|\\.)*)'/g)) { uzmi(m[1]); n++; } uzmi('Žirko: put do Velikog hrasta'); assert.ok(n > 100, String(n));
});
test('natpisi na stranici imaju prevod', () => {
  const h = kod['index.predlozak.html']; for (const m of h.matchAll(/data-t>([^<]+)</g)) uzmi(m[1]); for (const m of h.matchAll(/data-ta="([^"]+)"/g)) uzmi(m[1]);
  const bez = h.slice(h.indexOf('<body>'), h.indexOf('<script>')).replace(/<([a-z]+)[^>]*\bdata-t>[^<]*<\/\1>/g, '').replace(/<[^>]+>|&nbsp;|\/\*KOD\*\//g, ' ').split(/\s+/).filter(w => /[a-zčćžšđ]{2,}/i.test(w)); assert.deepEqual(bez.filter(w => !['Space', 'Shift', 'II'].includes(w)), []);
});
test('nivoi, braća, težine, teme i priča imaju prevod', () => {
  for (const d of LEVELS) [d.name, ...d.prica, ...d.braca].forEach(uzmi); CFG.levels.forEach(d => uzmi(d.name)); LEVELS.LABEL.forEach(uzmi); uzmi('CRTEŽ!');
  for (const s of [...STORY.intro, ...STORY.ending(3, svi), ...STORY.ending(svi, svi), ...Object.values(STORY.art)]) s.txt.filter(r => !/\d/.test(r)).forEach(uzmi);
});
test('paleta i prečice u editoru imaju prevod', () => {
  const s = kod['9_editor.js'], g = s.slice(s.indexOf('const GROUPS'), s.indexOf('const NAME')); let n = 0;
  for (const m of g.matchAll(/\['(.)', '([^']+)',/g)) { uzmi(m[2]); n++; } for (const m of g.matchAll(/\['([^']{2,})', \[/g)) uzmi(m[1]); assert.ok(n >= 35, String(n));
  const h = s.slice(s.indexOf('function help()'), s.indexOf('.forEach(([a, b])')); for (const m of h.matchAll(/\['([^']+)', '([^']+)'\]/g)) { uzmi(m[1]); uzmi(m[2]); }
});
test('u tabeli nema viška', () => assert.deepEqual(Object.keys(EN).filter(k => !upotrijebljeni.has(k)), []));
test('prevod zadržava iste brojeve i mjesta za vrijednosti', () => { for (const [a, b] of Object.entries(EN)) assert.deepEqual((b.match(/\{\d\}/g) || []).sort(), (a.match(/\{\d\}/g) || []).sort(), a); });
test('u engleskom nema naših slova osim u imenu Žirko', () => { for (const b of Object.values(EN)) assert.doesNotMatch(b.replace(/Žirko|ŽIRKO/g, ''), /[čćžšđ]/i, b); });
test('font ima sva slova prevoda', () => { for (const [a, b] of Object.entries(EN)) if (a === a.toUpperCase() && /[A-ZČĆŽŠĐ]{2}/.test(a) && !a.startsWith('Ctrl')) assert.match(b.replace(/\{\d\}/g, ''), /^[A-ZŽ0-9 .,:!?/<>-]*$/, b); });

test('tekstovi stanu na svoja mjesta na oba jezika', () => {
  const sirina = s => s.length * 6 - 1, provjeri = () => {
    const do_ = (px, ...l) => l.forEach(([s, ...a]) => assert.ok(sirina(tr(s, ...a)) <= px, tr(s, ...a) + ' je širi od ' + px));
    do_(98, ['NOVA IGRA'], ['IZBOR NIVOA'], ['EDITOR NIVOA'], ['PRIČA'], ['TEŽINA: {0}', tr('NORMALNO')], ['PODEŠAVANJA'], ['IZGLED: {0}', tr('ZLATNI')], ['IZGLED: {0}', tr('OBIČNI')], ['INSTALIRAJ'], ['TAJNI KRAJ'], ['KRAJ: ? ? ?'], ['BRAĆA: {0}', '15/15'], ['CRTEŽI: {0}', '5/5'], ['GLAVNI MENI'], ['NAZAD U EDITOR']); // meni na naslovnoj i u pauzi
    do_(46, ['MUZIKA'], ['EFEKTI']); do_(35, ['BODOVI'], ['SVIJET']); do_(47, ['NAJBOLJE']); do_(41, ['VRIJEME']); do_(24, ['NOVO']); do_(71, ...LEVELS.map(d => [d.name]));
    do_(48, ['JEZIK'], ['TRČANJE']); do_(70, ['AUTOMATSKI'], ['TIPKA B']); do_(105, ['IZAĐI IZ EKRANA'], ['CIJELI EKRAN']); do_(240, ['MEDALJE {0}  BRAĆA {1}  CRTEŽI {2}', '30/30', '15/15', '5/5'], ['ENTER: START   ESC: NAZAD'], ['< > MIJENJA    ESC: NAZAD'], ['ZVUK JE UGAŠEN TIPKOM M'], ['SVIH PETNAESTORO JE KOD KUĆE']);
    do_(118, ['STIGAO SI KUĆI!'], ['NOVI VELIKI HRAST']); do_(78, ['KRAJ IGRE']); do_(140, ['BRŽE OD {0} S', 80], ['ĆILIBAR: {0}', 60]); do_(76, ['BEZ UDARCA']); do_(82, ['BRAĆA'], ['MEDALJE'], ['FENJER'], ['CRTEŽ'], ['UKUPNO']);
    for (const d of LEVELS) d.prica.forEach(r => do_(239, [r])); for (const s of [...STORY.intro, ...STORY.ending(3, svi), ...STORY.ending(svi, svi), ...Object.values(STORY.art)]) s.txt.forEach(r => do_(239, [r])); };
  provjeri(); naEngleskom(provjeri);
});
test('petnaestoro braće ima različita imena i na engleskom', () => { const i = LEVELS.flatMap(d => d.braca).map(b => EN[b]); assert.equal(new Set(i).size, svi); });
test('jezik uređaja', () => { for (const [l, o] of [[['bs-BA'], 'bs'], [['hr'], 'bs'], [['sr-Latn-RS'], 'bs'], [['sr-ME'], 'bs'], [['en-US', 'bs'], 'bs'], [['en-US'], 'en'], [['de'], 'en'], [['srx'], 'en'], [[], 'en'], [undefined, 'en']]) assert.equal(LANG.guess(l), o, String(l)); });
test('tr zamjenjuje vrijednosti, a nepoznat tekst vraća isti', () => { assert.equal(tr('BRŽE OD {0} S', 45), 'BRŽE OD 45 S'); naEngleskom(() => { assert.equal(tr('BRŽE OD {0} S', 45), 'UNDER 45 S'); assert.equal(tr('200'), '200'); assert.equal(tr('toString'), 'toString'); }); });
