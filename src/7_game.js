/* =====================================================================
   7. UNOS: tastatura, gamepad i dodir
   ===================================================================== */
const INPUT = (() => {
  const held = {}, fresh = new Set();
  const byCode = { ArrowLeft: ['l'], ArrowRight: ['r'], ArrowUp: ['j', 'up'], ArrowDown: ['d', 'dn'], Space: ['j', 'ok'], ShiftLeft: ['run'], ShiftRight: ['run'], Escape: ['pause', 'esc'], Enter: ['ok'], NumpadEnter: ['ok'] };
  // slova se čitaju po natpisu na tipki, pa Z radi i na QWERTZ rasporedu
  const byKey = { a: ['l'], d: ['r'], w: ['j', 'up'], s: ['d', 'dn'], z: ['j', 'ok'], x: ['run'], p: ['pause'], m: ['mute'] };
  const find = e => byCode[e.code] || byKey[(e.key || '').toLowerCase()] || (/^Key[A-Z]$/.test(e.code) && !/^[a-zčćžšđ]$/i.test(e.key) ? byKey[e.code[3].toLowerCase()] : null);
  addEventListener('keydown', e => { if (document.body.classList.contains('uredi') || e.ctrlKey || e.metaKey || e.altKey) return; const a = find(e); if (!a) return; e.preventDefault(); AUDIO.init(); if (!e.repeat) { held[e.code] = a; a.forEach(k => fresh.add(k)); } });
  addEventListener('keyup', e => { delete held[e.code]; });
  const clear = () => { Object.keys(held).forEach(k => delete held[k]); fresh.clear(); };
  addEventListener('blur', clear);
  const press = (id, acts) => { const was = held[id] || []; held[id] = acts; acts.forEach(k => { if (!was.includes(k)) fresh.add(k); }); }, release = id => { delete held[id]; };

  // Standardni raspored: A skok, X/B/RB/RT trčanje i iskra, Start pauza, Select zvuk
  const PAD = [[0, ['j', 'ok']], [1, ['run', 'esc']], [2, ['run']], [5, ['run']], [7, ['run']], [8, ['mute']], [9, ['pause', 'ok']], [12, ['up']], [13, ['d', 'dn']], [14, ['l']], [15, ['r']]];
  function pads() { let list = []; try { list = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { return; }
    list.forEach((p, n) => { if (!p || !p.connected) return; const set = (id, on, acts) => on ? held[id] || press(id, acts) : release(id);
      PAD.forEach(([i, acts]) => set('g' + n + '_' + i, p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .4), acts));
      const x = p.axes[0] || 0, y = p.axes[1] || 0; set('g' + n + 'l', x < -.4, ['l']); set('g' + n + 'r', x > .4, ['r']); set('g' + n + 'u', y < -.6, ['up']); set('g' + n + 'd', y > .6, ['d', 'dn']); }); }
  addEventListener('gamepaddisconnected', clear);

  // Dodir: prst može kliziti sa tipke na tipku, a palac između B i SKOK drži obje.
  // Isto važi za ▼: prema ivici drži i smjer, pa se može puzati jednim palcem
  function zone(el, both) { const btn = [...el.querySelectorAll('[data-k]')], live = {};
    const upd = (id, e) => { const near = btn.map(b => { const r = b.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom); return { b, d: Math.hypot(dx, dy) }; }).sort((p, q) => p.d - q.d);
        const hit = near.filter((n, i) => i === 0 ? n.d < 60 : both ? n.d < 13 : near[0].b.dataset.k === 'd' && n.d < 22).map(n => n.b); live[id] = hit; if (hit.length) press(id, hit.flatMap(b => b.dataset.k.split(' '))); else release(id); show(); };
    const show = () => btn.forEach(b => b.classList.toggle('on', Object.values(live).some(h => h.includes(b))));
    const end = e => { const id = 't' + e.pointerId; delete live[id]; release(id); show(); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* sintetički dodir */ } upd('t' + e.pointerId, e); });
    el.addEventListener('pointermove', e => { if (live['t' + e.pointerId]) upd('t' + e.pointerId, e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => el.addEventListener(k, end)); el.addEventListener('contextmenu', e => e.preventDefault()); }
  zone(document.getElementById('lijevo'), false); zone(document.getElementById('desno'), true);
  return { on: k => Object.values(held).some(a => a.includes(k)), hit: k => fresh.has(k), flush: () => fresh.clear(), clear, press, release, pads };
})();

/* =====================================================================
   8. STANJA IGRE I GLAVNA PETLJA
   ===================================================================== */
const GAME = (() => {
  const cv = document.getElementById('igra'), g = cv.getContext('2d'), $ = id => document.getElementById(id);
  const KEY = 'zirko.v1', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const G = { state: 'title', t: 0, level: 0, s: null, w: null, menu: null, touch: matchMedia('(pointer: coarse)').matches, vw: CFG.W, freeze: 0, shake: 0, held: 0, jq: false, fq: false };
  G.save = { best: 0, lv: LEVELS.map(() => 0), mute: false, vm: 8, vf: 8, lang: '', diff: 1, auto: true, gold: LEVELS.map(() => 0), skin: false, allGold: false, med: LEVELS.map(() => [0, 0, 0]), art: LEVELS.map(() => 0), intro: false, kraj: 0 }; // vm i vf: jačina muzike i efekata; kraj: 1 običan viđen, 2 tajni viđen
  G.custom = null; // nivo iz editora koji se trenutno igra
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') { G.save.allGold = !!v.allGold; if (Array.isArray(v.lv) && v.lv.length === 4) { [v.lv, v.gold, v.med].forEach((a, k) => { if (Array.isArray(a)) a.splice(3, 0, k === 2 ? [0, 0, 0] : 0); }); if (Array.isArray(v.gold) && v.gold.every((m, i) => i === 3 || m === 7)) G.save.allGold = true; } // do 2.1 igra je imala četiri nivoa, zima je umetnuta kao četvrti
    // do 3.2 muzika i zvuk su bili prekidači, pa se pretvaraju u jačinu; telefon nema tipku M
    ['lv', 'gold', 'med', 'art'].forEach(k => { v[k] = LEVELS.align(v[k], v.ids); });
    G.save.best = +v.best || 0; if (Array.isArray(v.lv)) G.save.lv = G.save.lv.map((_, i) => +v.lv[i] || 0); G.save.mute = !!v.mute; G.save.lang = v.lang === 'en' ? 'en' : 'bs'; [['vm', v.music === false], ['vf', false]].forEach(([k, off]) => { G.save[k] = Number.isInteger(v[k]) ? Math.max(0, Math.min(10, v[k])) : off ? 0 : 8; }); if (G.touch && v.mute && v.vf === undefined) { G.save.mute = false; G.save.vm = G.save.vf = 0; } G.save.auto = v.auto !== false; if (Array.isArray(v.gold)) G.save.gold = G.save.gold.map((_, i) => v.gold[i] & 7); G.save.art = G.save.art.map((_, i) => v.art[i] ? 1 : 0); G.save.skin = !!v.skin; G.save.intro = !!v.intro; G.save.kraj = v.kraj & 3; if (Array.isArray(v.med)) G.save.med = G.save.med.map((r, i) => r.map((_, k) => v.med[i] && [1, 2, 3].includes(v.med[i][k]) ? v.med[i][k] : 0)); if ([0, 1, 2].includes(v.diff)) G.save.diff = v.diff; } } catch (e) { /* bez spremanja */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...G.save, ids: LEVELS.map(d => d.id) })); } catch (e) { /* bez spremanja */ } };
  AUDIO.setMute(G.save.mute); AUDIO.setMusic(G.save.vm); AUDIO.setFx(G.save.vf);
  if (!G.save.lang) G.save.lang = LANG.guess(navigator.languages || [navigator.language]); LANG.set(G.save.lang);
  G.found = () => G.save.gold.reduce((n, m) => n + (m & 1) + (m >> 1 & 1) + (m >> 2 & 1), 0);
  G.arts = () => G.save.art.filter(Boolean).length;
  G.medals = () => G.save.med.flat().filter(Boolean).length;
  const yes = v => v ? tr('DA') : tr('NE');
  // stanje tri cilja u ovom pokušaju; smrt ne vraća sat na nulu
  G.goals = () => { const d = LEVELS[G.level], w = G.w, time = G.run.time + w.clock, hit = G.run.hit || w.hit; return [{ name: tr('BEZ UDARCA'), ok: !hit, val: yes(!hit) }, { name: tr('ĆILIBAR'), ok: w.lvCoins >= d.need, val: w.lvCoins + '/' + d.need }, { name: tr('BRZINA'), ok: time < d.par, val: Math.floor(time) + '/' + d.par + ' S' }]; };
  G.golden = () => G.save.allGold || G.found() === LEVELS.BROTHERS; // ko je ranije skupio svih 12, zadržava zlatni izgled
    const mute = () => { G.save.mute = !G.save.mute; AUDIO.setMute(G.save.mute); store(); };
  // jačina: k je vm ili vf; svaka promjena pali zvuk ako je bio ugašen tipkom M
  const vol = (k, v) => { v = Math.max(0, Math.min(10, v)); if (G.save.mute) mute(); G.save[k] = v; AUDIO[k === 'vm' ? 'setMusic' : 'setFx'](v); store(); if (k === 'vf') AUDIO.sfx('coin'); else if (G.w && !G.demo) { AUDIO.play(song()); G.demo = 3; } else if (G.w) G.demo = 3; }; // u pauzi muzika zasvira par sekundi da se čuje jačina
  const was = {}, flip = k => { if (G.save[k]) { was[k] = G.save[k]; vol(k, 0); } else vol(k, was[k] || 8); };
  const best = () => { if (!G.custom && G.s && G.s.score > G.save.best) { G.save.best = G.s.score; G.record = true; store(); } };
  const go = st => { G.state = st; document.body.classList.toggle('igram', st === 'play' || st === 'card'); };
  // meni je lista [natpis, akcija, je li postavka koju mijenjaju i lijevo/desno]
  const menu = (x, y, dy, list) => { G.menu = { sel: 0, x, y, dy, items: () => list().map(r => r[3] ? { t: r[0], v: G.save[r[3]] } : r[0]), act: i => { const r = list()[i]; r[3] ? flip(r[3]) : r[1](1); }, turn: (i, d) => { const r = list()[i]; if (r[3]) vol(r[3], G.save[r[3]] + d); else if (r[2]) { r[1](d); AUDIO.sfx('move'); } }, key: i => list()[i][3] }; };
  const slide = (t, k) => [t, null, true, k]; // red sa stubićima jačine
  const full = () => { const d = document, e = d.documentElement; if (d.fullscreenElement) { d.exitFullscreen().catch(() => {}); return; } const q = e.requestFullscreen && e.requestFullscreen(); if (q) q.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); };

  function title() { best(); go('title'); G.demo = 0; G.w = null; G.custom = null; G.sub = G.secret = false; AUDIO.play('meni'); const list = () => { const l = [[tr('NOVA IGRA'), () => G.save.intro ? fresh(0) : intro(() => fresh(0))], [tr('IZBOR NIVOA'), select], ...(G.touch ? [] : [[tr('EDITOR NIVOA'), () => EDITOR.open()]]), ...(G.save.intro ? [[tr('PRIČA'), tales]] : []), [tr('TEŽINA: {0}', tr(CFG.levels[G.save.diff].name)), d => { G.save.diff = (G.save.diff + d + 3) % 3; store(); }, true], [tr('PODEŠAVANJA'), () => options(() => { title(); G.menu.sel = at; })]], at = l.length - 1; if (G.golden()) l.push([tr('IZGLED: {0}', G.save.skin ? tr('ZLATNI') : tr('OBIČNI')), () => { G.save.skin = !G.save.skin; store(); }, true]); if (PWA.ready) l.push([tr('INSTALIRAJ'), PWA.install]); return l; }, n = list().length; menu(78, n > 6 ? 108 : 113, n > 7 ? 11 : n > 6 ? 12 : 13, list); }
  // ---------- podešavanja: redovi { t: natpis, v: jačina | o: opcije i k: izabrana, set, act }
  function options(back) { go('opts'); const list = () => { const s = G.save, pick = (t, o, k, set) => ({ t, o, k, set, act: () => set(1 - k) }), l = ['vm', 'vf'].map(k => ({ t: k === 'vm' ? tr('MUZIKA') : tr('EFEKTI'), v: s[k], set: v => vol(k, v), act: () => flip(k) }));
      l.push(pick(tr('JEZIK'), LANG.NAMES, LANG.IDS.indexOf(LANG.id), k => { s.lang = LANG.IDS[k]; LANG.set(s.lang); store(); }));
      if (G.touch) l.push(pick(tr('TRČANJE'), [tr('AUTOMATSKI'), tr('TIPKA B')], s.auto ? 0 : 1, k => { s.auto = !k; store(); }));
      if (document.fullscreenEnabled) { const on = !!document.fullscreenElement; l.push(G.touch ? { t: on ? tr('IZAĐI IZ EKRANA') : tr('CIJELI EKRAN'), act: full } : pick(tr('CIJELI EKRAN'), [tr('NE'), tr('DA')], +on, full)); }
      l.push({ t: tr('NAZAD'), act: back }); return l; };
    G.menu = { sel: G.touch ? -1 : 0, rows: list, items: list, act: i => list()[i].act(), turn: (i, d) => { const r = list()[i]; if (r.v !== undefined) r.set(r.v + d); else if (r.o) { r.act(); AUDIO.sfx('move'); } }, back }; }
  // ---------- priča: niz slika, na kraju se zove then
  function story(list, then) { go('story'); G.menu = null; G.story = { list, i: 0, t: 0, full: false, then }; AUDIO.play(list[0].song); INPUT.flush(); }
  function turn(skip) { const s = G.story; if (!skip && !STORY.ready(s)) { s.full = true; return; } AUDIO.sfx('ok'); if (skip || s.i === s.list.length - 1) { G.story = null; INPUT.flush(); s.then(); return; } s.i++; s.t = 0; s.full = false; AUDIO.play(s.list[s.i].song); }
  const intro = then => story(STORY.intro, () => { G.save.intro = true; store(); then(); });
  // ponovno gledanje; kraj se otključava kad ga igrač prvi put dostigne
  function tales() { const all = LEVELS.BROTHERS, no = () => AUDIO.sfx('nomedal'); G.sub = true; menu(78, 113, 13, () => [[tr('POČETAK'), () => intro(title)], G.save.kraj & 1 ? [tr('KRAJ'), () => story(STORY.ending(Math.min(G.found(), all), all, false), title)] : [tr('KRAJ: ? ? ?'), no], G.save.kraj & 2 ? [tr('TAJNI KRAJ'), () => story(STORY.ending(all, all, true), title)] : [tr('BRAĆA: {0}', G.found() + '/' + all), no], [tr('CRTEŽI: {0}', G.arts() + '/' + LEVELS.ART.length), G.arts() ? () => story(LEVELS.filter((d, i) => G.save.art[i]).map(d => STORY.art[d.id]), title) : no], [tr('NAZAD'), title]]); }
  function select() { go('select'); AUDIO.play('meni'); G.menu = { sel: 0, items: () => LEVELS.map(d => d.name), act: i => fresh(i) }; }
  // igranje nivoa iz editora: životi se ne troše i rekord se ne dira
  function custom(def) { document.body.classList.remove('uredi'); G.custom = def; G.s = { score: 0, coins: 0, lives: CFG.levels[G.save.diff].lives, power: 0, diff: G.save.diff, skin: G.save.skin && G.golden() }; G.record = G.won = false; level(0); G.ct = .6; G.fresh = false; fit(); }
  function back(done) { G.custom = null; G.w = null; go('editor'); AUDIO.stop(); EDITOR.back(done); }
  function fresh(i) { G.secret = false; const d = CFG.levels[G.save.diff]; G.s = { score: 0, coins: 0, lives: d.lives, power: 0, diff: G.save.diff, skin: G.save.skin && G.golden() }; G.record = false; G.won = false; level(i); }
  function level(i) { G.level = i; G.check = 0; G.gold = 0; G.art = G.newArt = false; G.run = { time: 0, hit: false }; G.fresh = true; G.at = { score: G.s.score, coins: G.s.coins }; card(); G.ct = G.custom ? 2.4 : 4.6; }
  function card() { go('card'); G.ct = 1.5; AUDIO.stop(); G.s.power = Math.max(G.s.power, CFG.levels[G.s.diff].power); G.w = WORLD.create(G.custom || G.level, G.s, G.check, G.vw); G.w.had = G.custom ? 0 : G.save.gold[G.level]; G.w.hadArt = !G.custom && !!G.save.art[G.level]; G.freeze = G.shake = 0; }
  const bossSong = () => G.w.main.boss.k === 'owl' ? 'sova' : 'boss';
  const song = () => WORLD.fight(G.w.a) ? bossSong() : (G.custom || LEVELS[G.level]).song;
  function play() { G.demo = 0; go('play'); AUDIO.play(song()); if (G.w.time <= 60) AUDIO.speed(1.3); INPUT.flush(); }
  function pause() { if (G.state !== 'play') return; AUDIO.stop(); AUDIO.sfx('pause'); G.demo = 0; paused(); }
  // telefon u pauzi ima manje redova, a sve ostalo je u podešavanjima
  function paused() { go('pause'); menu(84, G.touch ? 98 : 96, G.touch ? 17 : 13, () => { const l = [[tr('NASTAVI'), play], [tr('IZ POČETKA'), () => { best(); Object.assign(G.s, { score: G.at.score, coins: G.at.coins, power: 0 }); G.check = 0; G.gold = 0; G.run = { time: 0, hit: false }; card(); }],
    ...(G.touch ? [[tr('PODEŠAVANJA'), () => options(() => { paused(); G.menu.sel = 2; })]] : [slide(tr('MUZIKA'), 'vm'), slide(tr('EFEKTI'), 'vf')])]; l.push(G.custom ? [tr('NAZAD U EDITOR'), () => back(false)] : [tr('GLAVNI MENI'), title]); return l; }); }
  function clear() { const w = G.w, time = Math.ceil(w.time), per = w.dif.bonus; go('tally'); G.tt = 0; AUDIO.stop(); AUDIO.sfx('clear'); G.tally = { time, per, lamp: w.bonus, coins: w.lvCoins, gold: (G.gold & 1) + (G.gold >> 1 & 1) + (G.gold >> 2 & 1), art: G.w.main.art ? G.art : null, sum: 0, all: time * per + w.bonus + w.lvCoins * 100, done: false, shown: 0 };
    if (!G.custom) { const own = G.save.med[G.level], m = G.s.diff + 1; G.tally.med = G.goals().map((q, k) => { const fresh = q.ok && m > own[k]; if (fresh) own[k] = m; return { tier: q.ok ? m : 0, val: k === 1 ? String(G.w.lvCoins) : k === 2 ? q.val.split('/')[0] + ' S' : q.val, fresh, at: 0 }; }); store(); } }
  function next() { if (G.custom) return back(true); G.s.score += G.tally.all; const got = G.s.score - G.at.score; if (got > G.save.lv[G.level]) G.save.lv[G.level] = got; best(); store(); if (G.newArt) { G.newArt = false; return story([STORY.art[LEVELS[G.level].id]], onward); } onward(); }
  function onward() { if (G.level + 1 < LEVELS.length) return level(G.level + 1);
    const all = LEVELS.BROTHERS, k = G.found(); G.secret = k >= all; G.save.kraj |= G.secret ? 3 : 1; store(); story(STORY.ending(k, all), () => over(true)); }
  function died() { best(); G.run.time += G.w.clock; G.run.hit = true; G.fresh = false; G.check = Math.max(G.check, G.w.main.ck.filter(k => k.on).length); if (G.custom) { card(); G.ct = .35; return; } G.s.lives--; if (G.s.lives > 0) card(); else over(false); }
  function over(won) { go('over'); G.won = won; best(); AUDIO.stop(); AUDIO.sfx(won ? 'win' : 'over'); menu(86, 152, 14, () => [[won ? tr('IGRAJ PONOVO') : tr('POKUŠAJ PONOVO'), () => fresh(won ? 0 : G.level)], [tr('GLAVNI MENI'), title]]); }

  function nav() { const m = G.menu, n = m.items().length, old = m.sel, l = INPUT.hit('l'), r = INPUT.hit('r');
    if (G.state === 'select') { const d = LEVELS[m.sel], to = (w, s) => { const k = [LEVELS.slot(w, s), LEVELS.slot(w, 1), LEVELS.slot(w, 2)].find(q => q >= 0); if (k !== undefined) m.sel = k; }; if (l || r) to(d.w, l ? 1 : 2); if (INPUT.hit('up')) to(d.w - 1, d.n); if (INPUT.hit('dn')) to(d.w + 1, d.n); if (INPUT.hit('esc')) return title(); }
    else { if (G.sub && G.state === 'title' && INPUT.hit('esc')) return title(); if (G.state === 'opts' && (INPUT.hit('esc') || INPUT.hit('pause'))) return m.back(); if (INPUT.hit('up')) m.sel = (Math.max(m.sel, 0) + n - 1) % n; if (INPUT.hit('dn')) m.sel = (m.sel + 1) % n; if ((l || r) && m.sel >= 0) m.turn(m.sel, l ? -1 : 1); }
    if (m.sel !== old) AUDIO.sfx('move'); if (INPUT.hit('ok') && m.sel >= 0) { AUDIO.sfx('ok'); m.act(m.sel); INPUT.flush(); } }

  // osjećaj udarca: [zamrzavanje u s, podrhtavanje u px, vibracija u ms]
  const FEEL = { stomp: [.05, 1.5, 12], kick: [.035, 1.5, 12], break: [.03, 2.5, 15], hurt: [.12, 4, 45], die: [.16, 5, 90], power: [.08, 0, 20], land: [0, .8, 0], gold: [.08, 0, 25], boss: [0, 5, 60], bosshit: [.09, 4, 30], slam: [0, 4, 30], bossdie: [.25, 7, 120], open: [0, 3, 0] };
  function feel(n) { const f = FEEL[n]; if (!f) return; G.freeze = Math.max(G.freeze, f[0]); if (!calm.matches) G.shake = Math.max(G.shake, f[1]); if (!f[2]) return;
    if (G.touch && navigator.vibrate) { try { navigator.vibrate(f[2]); } catch (e) { /* nije podržano */ } }
    try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.vibrationActuator && p.vibrationActuator.playEffect) p.vibrationActuator.playEffect('dual-rumble', { duration: f[2] * 2, strongMagnitude: .5, weakMagnitude: .5 }).catch(() => {}); } catch (e) { /* nije podržano */ } }

  function tick(dt) {
    G.t += dt; if (INPUT.hit('mute')) mute(); if (G.demo > 0 && (G.demo -= dt) <= 0) { G.demo = 0; if (G.state === 'pause' || G.state === 'opts') AUDIO.stop(); } G.shake = Math.max(0, G.shake - dt * 16);
    if (G.state === 'pause') { if (INPUT.hit('pause')) { play(); return; } nav(); }
    else if (G.state === 'title' || G.state === 'opts' || G.state === 'select' || G.state === 'over') nav();
    else if (G.state === 'story') { const s = G.story; s.t += dt; if (INPUT.hit('pause') || INPUT.hit('esc')) turn(true); else if (INPUT.hit('ok') || INPUT.hit('j') || (s.t > 9 && !s.list[s.i].hold)) turn(false); }
    else if (G.state === 'card') { G.ct -= dt; if (G.ct <= 0 || INPUT.hit('ok') || (G.fresh && INPUT.hit('j'))) play(); }
    else if (G.state === 'play') {
      if (INPUT.hit('pause')) { INPUT.flush(); pause(); return; }
      G.jq = G.jq || INPUT.hit('j'); G.fq = G.fq || INPUT.hit('run'); if (G.freeze > 0) { G.freeze -= dt; return; } // pritisak tokom zamrzavanja se pamti
      const w = G.w, l = INPUT.on('l'), r = INPUT.on('r'); G.held = l !== r ? G.held + dt : 0; w.vw = G.vw;
      WORLD.step(w, { l, r, d: INPUT.on('d'), j: INPUT.on('j'), run: INPUT.on('run') || (G.touch && G.save.auto && G.held > CFG.autoRunAfter), jp: G.jq, fp: G.fq }, dt); G.jq = G.fq = false;
      w.ev.forEach(n => { if (n === 'die' || n === 'flag') AUDIO.stop(); if (n === 'hurry') AUDIO.speed(1.3); if (n === 'gold') { G.gold |= w.gold; if (!G.custom) { G.save.gold[G.level] |= w.gold; store(); } } if (n === 'crtez') { G.art = true; if (!G.custom && !G.save.art[G.level]) { G.save.art[G.level] = 1; G.newArt = true; store(); } n = 'gold'; } if (n === 'boss') { AUDIO.play(bossSong()); if (bossSong() === 'sova') n = 'hoot'; } if (n === 'bossdie') AUDIO.stop(); if (n === 'open') AUDIO.play((G.custom || LEVELS[G.level]).song); AUDIO.sfx(n); feel(n === 'hoot' ? 'boss' : n); }); w.ev.length = 0;
      if (w.over === 'died') died(); else if (w.over === 'clear') clear();
    } else if (G.state === 'tally') { const t = G.tally; G.tt += dt; if (!t.done && G.tt > .7) { t.sum = Math.min(t.all, t.sum + Math.ceil(t.all / 80)); if (Math.floor(G.tt * 60) % 4 === 0) AUDIO.sfx('tick'); if (t.sum === t.all) { t.done = true; G.tt = 1; } }
      if (t.done && t.med && t.shown < 3 && G.tt > 1.25 + t.shown * .38) { const m = t.med[t.shown++]; m.at = G.tt; AUDIO.sfx(m.tier ? 'medal' : 'nomedal'); }
      if (INPUT.hit('ok') || INPUT.hit('j')) { if (t.done) return next(); t.sum = t.all; t.done = true; G.tt = 1; } else if (t.done && G.tt > (t.med ? 6 : 4)) next(); }
  }
  function draw() { if (G.state === 'editor') return EDITOR.draw(); const st = G.state, ox = (G.vw - CFG.W) / 2; if (cv.width !== G.vw) cv.width = G.vw; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0);
    const screen = () => { g.save(); g.translate(ox, 0); RENDER.S[st](g, G, ox); g.restore(); };
    if (['title', 'select', 'over', 'card', 'story'].includes(st) || (st === 'opts' && !G.w)) return screen();
    G.w.vw = G.vw; WORLD.camera(G.w); const k = G.shake, dx = k ? Math.round((Math.random() * 2 - 1) * k) : 0, dy = k ? Math.round((Math.random() * 2 - 1) * k) : 0;
    g.save(); g.translate(dx, dy); RENDER.world(g, G.w); g.restore(); RENDER.hud(g, { vw: G.vw, score: G.s.score, best: Math.max(G.save.best, G.s.score), lives: G.s.lives, coins: G.s.coins, world: G.custom ? '+' : LEVELS.tag(G.level), art: G.w.main.art ? G.art : null, time: G.w.time, muted: G.save.mute, gold: G.gold, boss: WORLD.fight(G.w.a) ? G.w.a.boss : null }); if (st === 'pause' || st === 'tally' || st === 'opts') screen(); }

  // ---------- petlja sa fiksnim korakom
  let last = 0, acc = 0, off = false;
  function frame(now) { requestAnimationFrame(frame); if (off) return; let d = Math.min(.1, (now - last) / 1000 || 0); last = now; if (Math.abs(d - CFG.STEP) < .002) d = CFG.STEP; acc += d; let ran = false; INPUT.pads();
    while (acc >= CFG.STEP - 1e-6) { tick(CFG.STEP); INPUT.flush(); acc -= CFG.STEP; ran = true; } if (ran) draw(); AUDIO.tick(); }

  // ---------- veličina: na telefonu položenom vodoravno pogled se širi do 520 px
  function fit() { const box = $('okvir'), st = getComputedStyle(box), w = box.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight), h = box.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom), dpr = window.devicePixelRatio || 1; if (w < 1 || h < 1) return;
    G.vw = G.touch && w > h ? Math.min(520, Math.max(CFG.W, Math.floor(CFG.H * w / h / 2) * 2)) : CFG.W;
    const k = Math.min(w / G.vw, h / CFG.H) * dpr, s = (k >= 2 && dpr < 2 ? Math.floor(k) : k) / dpr; cv.style.width = G.vw * s + 'px'; cv.style.height = CFG.H * s + 'px'; }
  if (G.touch) document.body.classList.add('dodir');
  addEventListener('resize', fit); new ResizeObserver(fit).observe($('okvir')); fit();

  // ---------- miš i dodir na menijima ("click" je potreban da telefon dozvoli zvuk i cijeli ekran)
  cv.addEventListener('click', e => { AUDIO.init(); window.focus(); const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * G.vw - (G.vw - CFG.W) / 2, y = (e.clientY - b.top) / b.height * CFG.H, m = G.menu; let i = -1;
    if (G.state === 'select') { const c = Math.floor((x - 8) / 122), r = Math.floor((y - 23) / 38); if (y > 214) { AUDIO.sfx('ok'); title(); return; } if (c >= 0 && c < 2 && r >= 0) i = LEVELS.slot(r + 1, c + 1); }
    else if (G.state === 'opts') { const q = RENDER.optBoxes(G).boxes.find(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h); if (!q) return; const r = m.rows()[q.i]; if (!G.touch) m.sel = q.i; if (q.k === 'act') { AUDIO.sfx('ok'); r.act(); } else if (q.k === 'set') { if (r.k !== q.v) { r.set(q.v); AUDIO.sfx('move'); } } else r.set(q.k === 'add' ? r.v + q.v : q.v); return; }
    else if (['title', 'pause', 'over'].includes(G.state)) { i = Math.floor((y - m.y + (m.dy - 7) / 2) / m.dy); if (x < 44 || x > 212 || i < 0 || i >= m.items().length) i = -1; else if (m.key && m.key(i) && x > m.x + RENDER.BAR - 5) { m.sel = i; vol(m.key(i), Math.max(1, Math.min(10, Math.ceil((x - m.x - RENDER.BAR) / 5)))); return; } }
    else if (G.state === 'story') { turn(STORY.onSkip(CFG.W + (G.vw - CFG.W) / 2 - x, y)); return; }
    else if (G.state === 'tally' || G.state === 'card') { INPUT.press('klik', ['ok']); INPUT.release('klik'); }
    if (i >= 0) { m.sel = i; AUDIO.sfx('ok'); m.act(i); } });
  $('pauza').addEventListener('click', e => { e.preventDefault(); pause(); });
  ['pointerup', 'touchend'].forEach(k => addEventListener(k, () => AUDIO.init(), { passive: true }));
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
  const away = () => { INPUT.clear(); pause(); }; addEventListener('blur', away); document.addEventListener('visibilitychange', () => { if (document.hidden) away(); AUDIO.sleep(document.hidden); });

  title(); requestAnimationFrame(frame);
  return { G, tick, draw, halt: v => { off = v; }, title, story, select, fresh, fit, custom, editor() { G.w = null; go('editor'); AUDIO.stop(); document.body.classList.add('uredi'); } };
})();
