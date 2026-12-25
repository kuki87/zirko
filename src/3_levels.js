/* =====================================================================
   3. NIVOI
   Znakovi u mreži: # tlo, B cjepanice, C cjepanice sa više ćilibara,
   L cjepanice sa djetelinom, ? korpa, P korpa sa pojačanjem, U prazna,
   T šuplje deblo, - grana (jednosmjerna), ^ vrela smola, o ćilibar.
   ===================================================================== */
const LEVELS = (() => {
  function builder(th, w) {
    const g = Array.from({ length: 15 }, () => Array(w).fill(' '));
    const a = { th, w, g, en: [], pl: [], it: [], sp: [], fx: [], bump: [], multi: {}, st: [], pf: [], cam: 0, flag: null, ck: [], gold: [], shots: [], winds: [], boss: null, start: [2, 12], roof: 0 };
    const set = (x, y, c) => { if (x >= 0 && x < w && y >= 0 && y < 15) g[y][x] = c; };
    const b = {
      a,
      ground(x0, x1, y = 13) { for (let x = x0; x <= x1; x++) for (let r = y; r < 15; r++) set(x, r, '#'); return b; },
      box(x0, x1, y0, y1 = y0) { for (let x = x0; x <= x1; x++) for (let r = y0; r <= y1; r++) set(x, r, '#'); return b; },
      // led se kliže; bez donje granice je samo gornji red tla
      ice(x0, x1, y0 = 13, y1 = y0) { for (let x = x0; x <= x1; x++) for (let r = y0; r <= y1; r++) set(x, r, 'i'); return b; },
      // vjetrulja: 20 polja udesno povremeno puše ulijevo
      wind(x, y) { a.winds.push({ x, y, x0: x * 16, x1: (x + 20) * 16 }); return b; },
      roof(x1) { a.roof = x1; return b.box(0, x1, 0, 2); },
      put(x, y, s) { [...s].forEach((c, i) => c !== '.' && set(x + i, y, c)); return b; },
      stump(x, y, warp = null) { let r = y; while (r < 15 && !'#i'.includes(g[r][x])) { set(x, r, 'T'); set(x + 1, r, 'T'); r++; } a.st.push({ x, y, h: r - y, warp }); return b; },
      plat(x0, x1, y) { for (let x = x0; x <= x1; x++) set(x, y, '-'); a.pf.push({ x0, x1, y }); return b; },
      resin() { for (let x = 0; x < w; x++) if (g[14][x] === ' ') { set(x, 13, '^'); set(x, 14, '^'); } return b; },
      // w žižak, s puž, m moljac, j jež, g skakavac, k krtica, p pauk, h zec, b mjehur smole, c ledenica (visi od vrha polja)
      foe(k, ...ps) { ps.forEach(([x, y = 12]) => { if (k === 'c') { a.en.push({ k, x: x * 16 + 4, y: y * 16, w: 8, h: 15, vx: 0, vy: 0, st: 'hang', t: 0, by: y * 16, on: false }); return; } const W = k === 'm' ? 16 : 14, H = k === 'm' ? 12 : k === 'b' ? 10 : 14;
        a.en.push({ k, x: x * 16 + 1, y: (y + 1) * 16 - H, w: W, h: H, vx: k === 'w' ? -30 : k === 's' ? -24 : k === 'm' ? -26 : k === 'j' ? -22 : 0, vy: 0, st: 'walk', t: (x % 5) * .5, wt: k === 'g' ? .2 : 0, dir: -1, by: (y + 1) * 16 - H, on: false }); }); return b; },
      // pokretna daska: od, do (u poljima), period u sekundama
      mover(x, y, dx, dy, T) { a.pl.push({ x: x * 16, y: y * 16, w: 40, h: 7, bx: x * 16, by: y * 16, ax: dx * 16, ay: dy * 16, T, t: 0, dx: 0, dy: 0 }); return b; },
      // ploča koja se zatrese i padne kad junak stane na nju, pa se vrati
      slab(...ps) { ps.forEach(([x, y]) => a.pl.push({ x: x * 16, y: y * 16, w: 32, h: 7, bx: x * 16, by: y * 16, ax: 0, ay: 0, T: 1, t: 0, dx: 0, dy: 0, slab: true, st: 'ok', ft: 0, vy: 0 })); return b; },
      check(x, y = 13) { a.ck.push({ x, y, on: false }); return b; },
      // zlatni žir broj n (0, 1 ili 2)
      gold(n, x, y) { a.gold.push({ n, x: x * 16 + 1, y: y * 16, w: 14, h: 16 }); return b; },
      // skriveni crtež: jedan u nivoima koji nemaju braću
      art(x, y) { a.art = { x: x * 16 + 1, y: y * 16, w: 14, h: 15 }; return b; },
      // arena: rešetke na stupcima l i r, protivnik čeka desno (queen ili owl)
      boss(l, r, k = 'queen') { b.box(r, r, 0, 12); for (let y = 0; y < 13; y++) g[y][r] = 'G'; a.boss = { k, l, r, x: (r - 5) * 16, y: k === 'owl' ? 62 : 208 - 32, w: k === 'owl' ? 34 : 40, h: k === 'owl' ? 30 : 32, vx: 0, vy: 0, dir: -1, hp: 9, st: 'sleep', t: 0, n: 0, inv: 0, safe: 0, on: false }; return b; },
      end(x) { a.flag = { x: x * 16 + 7, top: 40, base: 208, lamp: 168, home: x * 16 + 46 }; return b; }
    };
    return b;
  }
  const room = (th, gold = true) => { const r = builder(th, 16).box(0, 15, 0, 2).box(0, 0, 3, 12).box(15, 15, 3, 12).ground(0, 15)
    .put(4, 8, 'ooooooo').put(4, 9, 'BBB?BBB').put(4, 12, 'ooooooo').put(4, 5, 'ooooooo').stump(13, 11, 'out'); return gold ? r.gold(2, 13, 7).a : r.a; };

  const defs = [
    { id: 'livada', w: 1, n: 1, name: 'LIVADA', th: 'livada', song: 'livada', par: 45, thumb: [17, 0, 150],
      prica: ['VJETAR JE ODNIO BRAĆU.', 'TRAŽI ZLATNE ŽIREVE.'], braca: ['BUCKO', 'GRICKO', 'TOŠO'], make() {
      const b = builder('livada', 208);
      b.ground(0, 26).ground(29, 48).ground(52, 70).ground(74, 96).ground(99, 122).ground(127, 150).ground(154, 207);
      b.put(8, 9, '?').put(12, 10, 'B').put(13, 9, 'P').put(15, 9, 'BB').stump(22, 11).put(26, 9, 'oooo');
      b.put(33, 9, 'B?BB').put(34, 5, '?').put(38, 6, 'ooo').ground(41, 48, 11).ground(44, 48, 9).put(44, 7, 'ooooo').put(49, 7, 'ooo');
      b.stump(56, 10, 'in').put(59, 9, 'B?').stump(66, 11).put(63, 11, 'oo').put(71, 9, 'ooo');
      b.put(78, 9, 'B?BLB').ground(88, 92, 11).ground(90, 92, 9).put(90, 6, 'ooo');
      b.check(100).box(103, 103, 11, 12).put(104, 9, '?P?').put(107, 6, 'BBCBB').stump(116, 11, 'exit').box(124, 125, 11).put(124, 9, 'oo');
      b.put(130, 9, 'BBBB?').ground(145, 150, 12).ground(147, 150, 11).ground(149, 150, 10).put(151, 7, 'ooo');
      b.put(158, 9, '?B?').box(162, 165, 11).put(162, 12, 'oooo').stump(174, 11).put(178, 11, 'oo').put(180, 10, 'oo').end(188);
      b.gold(0, 39, 5).gold(1, 109, 3).foe('j', [142]);
      b.foe('w', [18], [31], [36], [60], [62], [76], [84], [108], [110], [112], [138], [140], [166], [169]);
      b.foe('s', [39], [94], [132], [160]).foe('m', [82, 6], [120, 7], [164, 7]);
      return { main: b.a, room: room('podzemlje') }; } },
    // 1-2: skakavci. Prvi skače na stubu iznad puta, pa u polju, pa preko rupa, pa sa ostalima
    { id: 'livada2', w: 1, n: 2, name: 'BREŽULJCI', th: 'livada', song: 'livada', par: 50, thumb: [45, 0, 150],
      prica: ['OVDJE ŽIVE SKAKAVCI.', 'SAČEKAJ DA SLETE.'], braca: [], make() {
      const b = builder('livada', 214);
      b.ground(0, 30).ground(33, 58).ground(62, 67).ground(70, 75).ground(79, 108).ground(111, 133).ground(145, 168).ground(172, 213);
      b.put(7, 9, 'B?B').put(12, 11, 'ooo').plat(18, 21, 8).put(17, 11, 'oooooo').ground(27, 30, 11).put(27, 9, 'oooo').put(31, 7, 'oo');
      b.put(36, 9, '?P?').put(43, 12, 'ooo').put(48, 9, 'oooo').stump(54, 10, 'in').put(59, 9, 'ooo').put(64, 9, 'B?').put(68, 8, 'oo').put(72, 9, '?B').put(76, 8, 'ooo');
      b.check(80).stump(84, 11, 'exit').put(89, 9, 'BPBB').ground(95, 97, 11).ground(98, 102, 9).put(98, 7, 'ooooo').plat(104, 106, 7).plat(109, 111, 5).put(109, 4, 'ooo').plat(114, 116, 4).art(115, 2).put(106, 12, 'oo').put(109, 10, 'oo');
      b.put(114, 9, 'BCB').put(119, 12, 'ooooo').put(124, 9, '?L').ground(129, 133, 11).mover(134, 10, 7, 0, 5).put(136, 7, 'ooooo');
      b.check(146).put(149, 9, '?P?').box(156, 159, 11).put(156, 9, 'oooo').put(162, 12, 'ooo').ground(166, 168, 11).put(169, 8, 'ooo');
      b.put(175, 9, 'B?BB').ground(183, 186, 11).ground(185, 186, 9).put(185, 7, 'oo').put(188, 9, 'ooo').end(195);
      b.foe('g', [19, 7], [46], [64], [73], [101, 8], [122], [152], [163], [179]);
      b.foe('w', [14], [24], [39], [88], [92], [117], [160], [177]).foe('s', [51], [127], [181]).foe('j', [106]).foe('m', [60, 6], [139, 6], [170, 6]);
      return { main: b.a, room: room('podzemlje', false) }; } },
    { id: 'podzemlje', w: 2, n: 1, name: 'PODZEMLJE', th: 'podzemlje', song: 'podzemlje', par: 45, thumb: [25, 0, 150],
      prica: ['TRAG ĆILIBARA', 'VODI POD ZEMLJU.'], braca: ['KRTKO', 'MRKO', 'TIHO'], make() {
      const b = builder('podzemlje', 190);
      b.roof(168).ground(0, 20).ground(23, 44).ground(48, 66).ground(70, 92).ground(96, 118).ground(122, 140).ground(144, 189);
      b.put(6, 9, '?').put(10, 9, 'BBPB').put(20, 9, 'oooo').box(26, 30, 9).put(26, 8, 'ooooo').stump(34, 10, 'in').put(40, 9, 'B?B');
      b.ground(50, 53, 11).ground(54, 58, 9).put(54, 7, 'ooooo').put(61, 9, '?').put(67, 9, 'ooo');
      b.check(72).box(76, 77, 3, 8).put(80, 9, 'BBCBB').put(80, 5, 'ooooo').put(88, 9, '?');
      b.stump(98, 11, 'exit').box(102, 104, 9).box(107, 109, 6).put(107, 5, 'ooo').put(112, 9, '?LB').put(119, 9, 'ooo');
      b.ground(126, 128, 11).ground(131, 133, 10).box(129, 130, 3, 5).put(131, 8, 'ooo').put(141, 9, 'ooo');
      b.put(148, 9, '?P?').stump(160, 10).box(163, 167, 11).put(163, 12, 'oo.oo').gold(0, 108, 3).gold(1, 165, 12).end(173);
      b.foe('w', [15], [38], [80], [82], [84], [115], [152], [154]).foe('j', [64], [157]).foe('s', [18], [90], [106], [136], [138], [149]);
      b.foe('m', [29, 6], [45, 8], [68, 7], [111, 7], [130, 7], [142, 7]);
      return { main: b.a, room: room('podzemlje') }; } },
    // 2-2: krtice. Prva je zatvorena ispod mosta, pa se vidi kako prati korake
    { id: 'podzemlje2', w: 2, n: 2, name: 'KRTIČNJAK', th: 'podzemlje', song: 'podzemlje', par: 50, thumb: [41, 0, 150],
      prica: ['KRTICE NE VIDE SVJETLO,', 'ALI ČUJU TVOJE KORAKE.'], braca: [], make() {
      const b = builder('podzemlje', 200);
      b.roof(172).ground(0, 26).ground(29, 50).ground(54, 60).ground(63, 84).ground(88, 112).ground(117, 121).ground(124, 146).ground(150, 199);
      b.put(5, 9, '?B').ground(10, 11, 11).ground(12, 13, 10).box(14, 22, 10).put(15, 8, 'ooooooo').ground(23, 24, 10).ground(25, 26, 11).put(27, 8, 'oo');
      b.put(33, 9, '?P?').put(40, 12, 'oooo').put(46, 9, 'B?').put(51, 9, 'ooo').put(56, 9, 'BCB').put(61, 8, 'oo');
      b.box(68, 73, 3, 8).put(68, 12, 'oooooo').stump(78, 10, 'in').put(85, 9, 'ooo').check(89).stump(92, 11, 'exit');
      b.ground(97, 99, 11).ground(100, 106, 9).put(101, 7, 'ooooo').put(109, 12, 'ooo').put(113, 9, 'oooo').put(118, 9, '?P').put(122, 8, 'oo');
      b.box(128, 130, 10).put(128, 9, 'ooo').box(133, 136, 7).art(135, 6).put(133, 12, 'oooo').put(140, 9, 'B?LB').put(147, 9, 'ooo');
      b.check(151).put(155, 9, '?B?').ground(166, 168, 11).put(166, 9, 'ooo').put(172, 9, 'oo').end(181);
      b.foe('k', [18], [42], [71], [109], [131], [142], [162]).foe('w', [35], [48], [94], [126], [158]).foe('s', [58], [103, 8], [144]).foe('j', [82], [170]).foe('m', [52, 6], [86, 7], [114, 7], [148, 7]);
      return { main: b.a, room: room('podzemlje', false) }; } },
    { id: 'krosnje', w: 3, n: 1, name: 'KROŠNJE', th: 'krosnje', song: 'krosnje', par: 45, thumb: [21, 0, 92],
      prica: ['SA VRHA SE VIDI HRAST.', 'PRVI PUT NE SVIJETLI.'], braca: ['SKOČKO', 'LISTKO', 'VRCKO'], make() {
      const b = builder('krosnje', 180);
      b.ground(0, 9).plat(12, 16, 11).plat(19, 23, 9).put(20, 5, '?P?').plat(26, 29, 7).put(26, 5, 'oooo').plat(32, 35, 10).put(33, 8, 'oo');
      b.mover(37, 10, 5, 0, 4.5).put(38, 7, 'ooooo').plat(46, 51, 9).plat(54, 56, 7).put(54, 5, 'ooo').plat(59, 63, 10).put(60, 7, 'BCB');
      b.mover(65, 8, 0, 2.5, 4).plat(70, 75, 8).put(71, 6, 'oooo').plat(78, 80, 10).plat(83, 89, 11).check(85, 11).put(86, 7, '?');
      b.plat(92, 94, 9).put(92, 7, 'ooo').plat(97, 99, 7).put(97, 5, 'ooo').plat(102, 107, 9).put(103, 5, 'B?LB').mover(109, 9, 6, 0, 5).put(111, 6, 'oooo');
      b.plat(119, 122, 10).plat(125, 127, 8).plat(130, 135, 9).put(131, 5, '?P').mover(137, 8, 0, 2, 3.6).plat(142, 145, 7).put(142, 5, 'oooo').plat(148, 151, 10).plat(154, 158, 9).put(154, 7, 'ooooo');
      b.ground(161, 179).gold(0, 61, 4).gold(1, 98, 3).gold(2, 117, 6).end(168);
      b.foe('w', [15, 10], [62, 9], [134, 8]).foe('s', [49, 8], [74, 7], [132, 8], [157, 8]).foe('j', [106, 8], [88, 10]).foe('m', [30, 5], [57, 6], [81, 7], [100, 5], [123, 6], [146, 6], [152, 6]);
      return { main: b.a, room: null }; } },
    // 3-2: pauci. Prvi silazi na cjepanice iznad glave, ostali između grana
    { id: 'krosnje2', w: 3, n: 2, name: 'PAUČINA', th: 'krosnje', song: 'krosnje', par: 50, thumb: [17, 0, 92],
      prica: ['PAUCI SU ZAUZELI GRANE.', 'PROĐI KAD SE POPNU.'], braca: [], make() {
      const b = builder('krosnje', 190);
      b.ground(0, 10).put(5, 9, '?').plat(13, 19, 11).put(15, 7, 'BB').put(14, 10, 'oooo').plat(22, 25, 9).put(22, 7, 'oooo').plat(30, 33, 9).put(27, 6, 'oo').plat(36, 40, 7).put(36, 5, 'ooooo');
      b.plat(43, 46, 10).put(44, 6, '?').mover(48, 10, 5, 0, 4.6).put(49, 7, 'ooooo').plat(57, 62, 9).put(58, 5, '?P?').plat(65, 67, 7).put(65, 5, 'ooo').plat(70, 74, 10).put(71, 6, 'BCB');
      b.plat(77, 84, 11).check(79, 11).put(81, 10, 'ooo').plat(87, 89, 9).put(87, 7, 'ooo').plat(93, 95, 7).put(93, 5, 'ooo').plat(98, 104, 9).put(99, 5, 'B?LB').mover(107, 7, 0, 2.5, 4).plat(111, 114, 8).put(111, 6, 'oooo');
      b.plat(118, 120, 6).put(118, 4, 'ooo').plat(123, 125, 4).art(124, 2).plat(122, 127, 10).put(123, 9, 'oooo').mover(129, 9, 6, 0, 5).put(131, 6, 'oooo').plat(139, 144, 9).check(140, 9).put(141, 5, '?P');
      b.plat(147, 149, 7).put(147, 5, 'ooo').plat(153, 157, 9).put(153, 7, 'ooooo').plat(160, 163, 10).put(160, 8, 'oooo').ground(166, 189).put(168, 12, 'ooo').end(177);
      b.foe('p', [15, 3], [27, 3], [41, 3], [52, 3], [63, 3], [91, 3], [96, 3], [116, 3], [133, 3], [151, 3], [158, 3]).foe('w', [8], [38, 6], [72, 9], [126, 9], [161, 9]).foe('s', [60, 8], [113, 7], [142, 8]).foe('j', [103, 8], [156, 8], [170]).foe('m', [34, 5], [75, 7], [145, 5]);
      return { main: b.a, room: null }; } },
    // 4-1: zečevi. Grudve prvog upadaju u rupu prije nego što stignu do junaka
    { id: 'zima2', w: 4, n: 1, name: 'ZEČJI BRIJEG', th: 'zima', song: 'zima', par: 55, thumb: [33, 0, 150],
      prica: ['ZEČEVI BRANE SVOJ BRIJEG.', 'PRESKOČI NJIHOVE GRUDVE.'], braca: [], make() {
      const b = builder('zima', 206);
      b.ground(0, 24).ground(28, 52).ground(56, 78).ground(82, 110).ground(134, 160).ground(164, 205);
      b.put(6, 9, 'B?B').put(12, 12, 'oooo').put(18, 9, 'ooo').put(25, 8, 'ooo').put(30, 9, '?P').put(38, 12, 'ooo').ground(44, 47, 11).ground(48, 52, 9).put(44, 9, 'oooo').put(53, 7, 'ooo');
      b.check(57).ice(60, 68).put(61, 9, 'BCB').put(65, 12, 'ooo').stump(75, 10, 'in').put(79, 9, 'ooo').put(84, 9, '?B').stump(89, 11, 'exit').ice(94, 101).box(94, 102, 6).put(95, 12, 'ooooooo').put(104, 9, 'P');
      b.wind(111, 12).ice(114, 117, 11).put(114, 9, 'oooo').ice(121, 123, 10).put(121, 8, 'ooo').ice(127, 130, 11).put(127, 9, 'oooo');
      b.check(135).put(137, 9, '?B').ground(142, 144, 11).ground(145, 147, 9).ground(148, 154, 7).put(142, 9, 'ooo').put(145, 7, 'ooo').put(148, 5, 'ooo').box(157, 159, 4).art(158, 3).put(156, 12, 'oooo').put(161, 9, 'ooo');
      b.put(167, 9, '?P?').ice(171, 176).put(172, 12, 'oooo').put(181, 9, 'BL').end(189);
      b.foe('h', [34], [51, 8], [71], [107], [153, 6], [178], [184]).foe('w', [15], [21], [41], [86], [139], [169]).foe('s', [59], [105], [146, 8]).foe('j', [92], [157]).foe('m', [54, 6], [80, 7], [119, 6], [162, 6]);
      b.foe('c', [96, 7], [98, 7], [100, 7], [102, 7]);
      return { main: b.a, room: room('podzemlje', false) }; } },
    { id: 'zima', w: 4, n: 2, name: 'ZIMSKA ŠUMA', th: 'zima', song: 'zima', par: 80, thumb: [28, 0, 150],
      prica: ['BEZ SVJETLA SE ZALEDILA', 'I SOVA, ČUVARICA HRASTA.'], braca: ['ZIMKO', 'SNJEŠKO', 'PAHULJKO'], make() {
      const b = builder('zima', 220);
      b.ground(0, 17).ground(21, 42).ground(63, 92).ground(81, 86, 11).ground(87, 92, 9).ground(96, 114).ground(118, 134).ground(130, 134, 11).ground(158, 219);
      b.put(6, 9, '?B?').ice(10, 15).put(18, 9, 'ooo').ice(24, 33).box(25, 32, 5).put(26, 12, 'oooooo').put(36, 9, 'BPB');
      b.wind(42, 12).ice(46, 48, 11).put(46, 9, 'ooo').ice(52, 54, 10).put(52, 8, 'ooo').ice(58, 60, 11).put(58, 9, 'ooo');
      b.check(65).stump(69, 10, 'in').put(74, 9, '?B').put(88, 7, 'ooo').gold(0, 91, 5).put(93, 6, 'ooo');
      b.ice(99, 109).box(100, 109, 6).put(101, 12, 'ooooooo').stump(112, 11, 'exit').put(120, 9, 'BCB').gold(1, 121, 5);
      b.wind(134, 10).ice(138, 140, 10).put(138, 8, 'ooo').ice(144, 146, 9).put(144, 7, 'ooo').ice(150, 152, 10).put(150, 8, 'ooo').put(154, 9, 'oo');
      b.check(159).put(162, 9, '?B').ice(164, 169).box(171, 174, 11).put(171, 12, 'oooo').check(178).put(179, 9, 'P').boss(182, 201, 'owl').ice(188, 195).end(206);
      b.foe('w', [14], [38], [77], [104], [127], [167]).foe('s', [35], [85, 10], [132, 10]).foe('j', [31], [73], [124], [176]).foe('m', [50, 7], [95, 6], [116, 7], [148, 5]);
      b.foe('c', [26, 6], [28, 6], [30, 6], [32, 6], [101, 7], [103, 7], [105, 7], [107, 7], [109, 7]);
      return { main: b.a, room: room('podzemlje') }; } },
    // 5-1: ploče koje padaju. Prve su iznad čvrstog tla, ostale iznad smole
    { id: 'tvrdjava2', w: 5, n: 1, name: 'STARI MOST', th: 'tvrdjava', song: 'tvrdjava', par: 55, thumb: [30, 0, 136],
      prica: ['SOVA JE POKAZALA PUT.', 'PLOČE PADAJU. NE ZASTAJKUJ.'], braca: [], make() {
      const b = builder('tvrdjava', 206);
      b.ground(0, 22).ground(28, 40, 12).ground(51, 66, 11).ground(77, 92).ground(96, 112).ground(129, 145, 12).ground(160, 205);
      b.put(6, 9, '?B?').slab([13, 10], [16, 9], [19, 10]).put(13, 8, 'oo').put(16, 7, 'oo').put(19, 8, 'oo').slab([24, 12]).put(24, 10, 'oo').put(32, 8, 'BPB').put(37, 11, 'ooo');
      b.slab([42, 11], [45, 10], [48, 11]).put(42, 9, 'oo').put(45, 8, 'oo').put(48, 9, 'oo').put(55, 7, '?B?').put(61, 10, 'oooo');
      b.slab([68, 11], [71, 10], [74, 11]).put(68, 9, 'oo').put(71, 8, 'oo').put(74, 9, 'oo').check(78).stump(84, 10, 'in').put(89, 9, 'B?').slab([93, 11]).put(93, 9, 'oo').stump(98, 11, 'exit').put(103, 9, '?P?').put(107, 12, 'ooo');
      b.slab([114, 11], [117, 10], [120, 9], [123, 10], [126, 11]).put(114, 9, 'oo').put(117, 8, 'oo').put(120, 7, 'oo').put(123, 8, 'oo').put(126, 9, 'oo');
      b.check(130, 12).box(133, 134, 9).put(133, 8, 'oo').box(137, 138, 6).put(137, 5, 'oo').slab([141, 6], [144, 5]).box(147, 149, 4).art(148, 3).put(136, 11, 'oooo').put(140, 8, 'CB');
      b.slab([147, 11], [150, 10], [153, 11], [156, 10]).put(150, 8, 'oo').put(153, 9, 'oo').put(156, 8, 'oo').put(163, 9, '?P?').box(170, 173, 11).put(170, 12, 'oooo').put(179, 9, 'B?L').end(189).resin();
      b.foe('w', [10], [30, 11], [35, 11], [54, 10], [58, 10], [87], [106], [138, 11], [166], [175]).foe('s', [64, 10], [110], [177]).foe('j', [38, 11], [101], [143, 11], [182]).foe('m', [47, 6], [95, 7], [119, 5], [152, 6]).foe('b', [27], [50], [73], [116], [125], [155]);
      return { main: b.a, room: room('tvrdjava', false) }; } },
    { id: 'tvrdjava', w: 5, n: 2, name: 'TVRĐAVA', th: 'tvrdjava', song: 'tvrdjava', par: 80, thumb: [23, 0, 136],
      prica: ['KRALJICA KRIJE ZADNJI KOMAD.', 'ČUJE TE KAKO DOLAZIŠ.'], braca: ['ŽARKO', 'GARO', 'IVERKO'], make() {
      const b = builder('tvrdjava', 216);
      b.ground(0, 14).ground(18, 30, 12).box(32, 33, 10).ground(35, 48, 11).ground(56, 74).ground(79, 92, 12).box(94, 95, 11).ground(97, 104, 10);
      b.ground(112, 128).ground(133, 135, 11).ground(139, 141, 9).ground(146, 160, 12).ground(165, 215);
      b.put(6, 9, '?B?').put(15, 9, 'ooo').put(21, 8, 'B?PB').put(32, 8, 'oo').box(38, 42, 7).put(38, 6, 'ooooo').put(45, 7, '?');
      b.mover(49, 11, 4, 0, 4).put(50, 8, 'ooooo').box(59, 65, 9).put(59, 8, 'ooooooo').stump(70, 11, 'in').put(75, 9, 'oooo');
      b.check(81, 12).put(84, 8, '?B?').put(98, 7, 'BCB').mover(105, 10, 4, 0, 4.4).put(106, 7, 'ooooo').stump(114, 11, 'exit').put(118, 9, 'BLB?B');
      b.put(129, 9, 'oooo').put(133, 9, 'ooo').put(139, 7, 'ooo').put(142, 8, 'oooo').put(150, 8, '?P?').box(155, 158, 10).put(155, 11, 'oo.o').gold(0, 157, 11).gold(1, 99, 4).put(161, 9, 'oooo').put(168, 9, 'P').check(167).box(175, 176, 9).box(184, 185, 9).boss(171, 190).end(201).resin();
      b.foe('w', [11], [26, 11], [28, 11], [62], [65], [87, 11], [119], [121], [153, 11], [160, 11]).foe('j', [44, 10], [124]).foe('s', [90, 11], [102, 9], [127], [152, 11]);
      b.foe('m', [60, 6], [100, 6], [147, 7]).foe('b', [16, 13], [77, 13], [108, 13], [130, 13], [137, 13], [143, 13]);
      return { main: b.a, room: room('tvrdjava') }; } }
  ];

  /* ----- nivoi iz editora: mreža znakova pretvara se u isti oblik kao nivoi iznad -----
     Dodatni znakovi: N start, F cilj, K fenjer, T deblo, I ulaz i O izlaz tajne sobe,
     w s m j g k p h b c protivnici, H V daske, r ploča koja pada, x y z zlatni žirevi, u vjetrulja,
     Q arena kraljice, M arena ledene sove. */
  const THEMES = ['livada', 'podzemlje', 'krosnje', 'tvrdjava', 'zima'], LABEL = ['Livada', 'Podzemlje', 'Krošnje', 'Tvrđava', 'Zimska šuma'], ARENA = 20; // redoslijed ulazi u kod nivoa: novo dodaj samo na kraj
  const find = (L, c) => { for (let y = 0; y < 15; y++) { const x = L.g[y].indexOf(c); if (x >= 0) return [x, y]; } return null; };
  const arena = L => find(L, 'Q') || find(L, 'M');
  const zone = (L, x) => { const f = find(L, 'F'), q = arena(L); return f && x >= f[0] - 1 && x <= f[0] + 9 ? 'F' : q && x >= q[0] && x < q[0] + ARENA ? 'Q' : null; };
  function build(L) {
    const th = THEMES[L.th], b = builder(th, L.w), a = b.a, objs = [], f = find(L, 'F'), q = arena(L);
    for (let y = 0; y < 15; y++) for (let x = 0; x < L.w; x++) { const c = L.g[y][x]; if (c === ' ' || zone(L, x)) continue;
      if ('#iBCL?Po^'.includes(c)) a.g[y][x] = c; else if (c === '-') { if (x && a.g[y][x - 1] === '-') { a.g[y][x] = '-'; a.pf[a.pf.length - 1].x1 = x; } else b.plat(x, x, y); } else objs.push([c, x, y]); }
    if (f) { b.ground(Math.max(0, f[0] - 1), Math.min(L.w - 1, f[0] + 9)).end(f[0]); }
    if (q) { b.ground(q[0], q[0] + ARENA - 1); if (L.g[q[1]][q[0]] === 'M') b.ice(q[0] + 6, q[0] + 13).boss(q[0], q[0] + ARENA - 1, 'owl'); else b.box(q[0] + 4, q[0] + 5, 9).box(q[0] + 13, q[0] + 14, 9).boss(q[0], q[0] + ARENA - 1); }
    const pair = find(L, 'I') && find(L, 'O');
    for (const [c, x, y] of objs) { if ('wsmjgkphc'.includes(c)) b.foe(c, [x, y]); else if (c === 'r') b.slab([x, y]); else if (c === 'u') b.wind(x, y); else if (c === 'b') { b.foe('b', [x, 13]); a.g[13][x] = '^'; } else if (c === 'H') b.mover(x, y, 5, 0, 4.6); else if (c === 'V') b.mover(x, y, 0, 3, 4.2);
      else if (c === 'K') b.check(x, y + 1); else if ('xyz'.includes(c)) b.gold('xyz'.indexOf(c), x, y); else if (c === 'N') a.start = [x, y]; else if ('TIO'.includes(c)) b.stump(x, y, c === 'T' || !pair ? null : c === 'I' ? 'in' : 'exit'); }
    a.ck.sort((m, n) => m.x - n.x);
    return { main: a, room: pair ? room(th === 'tvrdjava' ? th : 'podzemlje', false) : null };
  }
  // ugrađeni nivo kao početak za vlastiti
  function toGrid(i) { const a = defs[i].make().main, g = a.g.map(r => r.map(c => c === 'T' || c === 'G' ? ' ' : c)), put = (x, y, c) => { if (y >= 0 && y < 15) g[y][x] = c; }, cell = e => [Math.floor((e.x + 2) / 16), Math.floor((e.y + e.h - 2) / 16)];
    a.st.forEach(s => put(s.x, s.y, s.warp === 'in' ? 'I' : s.warp === 'exit' ? 'O' : 'T')); a.en.forEach(e => { const [x, y] = cell(e); put(x, e.k === 'b' ? 13 : y, e.k); }); a.pl.forEach(p => put(p.bx / 16, p.by / 16, p.slab ? 'r' : p.ax ? 'H' : 'V'));
    a.ck.forEach(k => put(k.x, k.y - 1, 'K')); a.gold.forEach(k => put(Math.floor(k.x / 16), Math.floor(k.y / 16), 'xyz'[k.n])); if (a.boss) { for (let y = 0; y < 13; y++) for (let x = a.boss.l; x <= a.boss.r; x++) g[y][x] = ' '; put(a.boss.l, 12, a.boss.k === 'owl' ? 'M' : 'Q'); } a.winds.forEach(k => put(k.x, k.y, 'u'));
    put(a.start[0], a.start[1], 'N'); put(Math.floor(a.flag.x / 16), 12, 'F'); return { name: defs[i].name, th: THEMES.indexOf(defs[i].th), w: a.w, g, ok: false }; }
  // Ćilibar na najboljem putu. Tajna soba preskače dio nivoa, pa se broji ili cijeli nivo,
  // ili soba plus ono ispred ulaza i iza izlaza: što je veće. Za medalju treba 80%.
  defs.forEach(d => { const m = d.make(), sum = (a, ok) => { let n = 0; a.g.forEach(r => r.forEach((c, x) => { if (ok(x)) n += c === 'o' || c === '?' ? 1 : c === 'C' ? 8 : 0; })); return n; }, at = w => { const s = m.main.st.find(q => q.warp === w); return s && s.x; }, I = at('in'), O = at('exit');
    d.coins = sum(m.main, () => true); if (m.room) d.coins = Math.max(d.coins, sum(m.room, () => true) + sum(m.main, x => x < I + 3 || x > O - 6)); d.need = Math.ceil(d.coins * CFG.medalCoins); });
  // napredak se čuva po oznaci nivoa (id), pa novi nivo može stati bilo gdje u nizu
  const OLD = ['livada', 'podzemlje', 'krosnje', 'zima', 'tvrdjava'], align = (list, ids) => defs.map(d => { const k = (Array.isArray(ids) ? ids : OLD).indexOf(d.id); return k >= 0 && Array.isArray(list) ? list[k] : undefined; });
  const BROTHERS = defs.reduce((n, d) => n + d.braca.length, 0), ART = defs.filter(d => d.make().main.art).map(d => d.id);
  const tag = i => defs[i].w + '-' + defs[i].n, slot = (w, n) => defs.findIndex(d => d.w === w && d.n === n);
  return Object.assign(defs, { BROTHERS, ART, WORLDS: 5, align, tag, slot, THEMES, LABEL, ARENA, build, toGrid, find, zone, arena });
})();
