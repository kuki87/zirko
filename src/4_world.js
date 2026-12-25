/* =====================================================================
   4. SVIJET: fizika, sudari, protivnici, blokovi
   Bez crtanja i bez zvuka. Zvukovi se samo upisuju u W.ev.
   ===================================================================== */
const WORLD = (() => {
  const T = CFG.TILE, E = 0.001, SOLID = '#iBCL?PUTG';
  const tile = (a, x, y) => x < 0 || x >= a.w ? '#' : y < 0 || y > 14 ? ' ' : a.g[y][x];
  const solid = (a, x, y) => SOLID.includes(tile(a, x, y));
  const ov = (p, q) => p.x < q.x + q.w && p.x + p.w > q.x && p.y < q.y + q.h && p.y + p.h > q.y;
  function hits(a, x, y, w, h) {
    for (let r = Math.floor((y + E) / T); r <= Math.floor((y + h - E) / T); r++) for (let c = Math.floor((x + E) / T); c <= Math.floor((x + w - E) / T); c++) if (solid(a, c, r)) return true;
    return false;
  }
  // Pomjeranje po osama: prvo X, pa Y. Nikad više od jednog polja po koraku.
  function moveX(a, o, d) {
    o.x += d; if (!d) return false;
    const c = Math.floor((d > 0 ? o.x + o.w - E : o.x + E) / T);
    for (let r = Math.floor((o.y + E) / T); r <= Math.floor((o.y + o.h - E) / T); r++) if (solid(a, c, r)) { o.x = d > 0 ? c * T - o.w : (c + 1) * T; return true; }
    return false;
  }
  function moveY(a, o, d, head) {
    const was = o.y + o.h; o.y += d; if (!d) return 0;
    const c0 = Math.floor((o.x + E) / T), c1 = Math.floor((o.x + o.w - E) / T);
    if (d > 0) { const r = Math.floor((o.y + o.h - E) / T);
      for (let c = c0; c <= c1; c++) if (solid(a, c, r) || (tile(a, c, r) === '-' && was <= r * T + E)) { o.y = r * T - o.h; return 1; }
      return 0; }
    const r = Math.floor((o.y + E) / T), hit = []; for (let c = c0; c <= c1; c++) if (solid(a, c, r)) hit.push(c);
    if (!hit.length) return 0;
    if (head && hit.length === 1) { const c = hit[0], L = o.x + o.w - c * T, R = (c + 1) * T - o.x; // blago klizanje oko ugla bloka
      if (L > 0 && L <= 4 && c * T - o.w >= a.cam && !hits(a, c * T - o.w, o.y, o.w, o.h)) { o.x = c * T - o.w; return 0; }
      if (R > 0 && R <= 4 && !hits(a, (c + 1) * T, o.y, o.w, o.h)) { o.x = (c + 1) * T; return 0; } }
    o.y = (r + 1) * T; if (head) { const m = o.x + o.w / 2; head(hit.reduce((p, c) => Math.abs(c * T + 8 - m) < Math.abs(p * T + 8 - m) ? c : p), r); }
    return -1;
  }

  function create(i, s, fromCheck, vw = CFG.W) {
    const d = (typeof i === 'object' ? i : LEVELS[i]).make(), a = d.main, dif = CFG.levels[s.diff === undefined ? 1 : s.diff];
    a.en.forEach(e => { e.vx *= dif.foe; });
    const ck = a.ck[(+fromCheck || 0) - 1]; if (ck) { a.ck.forEach(k => { if (k.x <= ck.x) k.on = true; }); a.start = [ck.x, ck.y - 1]; a.cam = Math.max(0, ck.x * T - vw * .4); a.en = a.en.filter(e => e.x > a.cam + 200 || e.x < a.cam); }
    const p = { x: a.start[0] * T + 3, y: (a.start[1] + 1) * T - 14, w: 10, h: 14, vx: 0, vy: 0, gr: true, coy: 0, buf: 0, face: 1, inv: 0, st: 'play', t: 0, jh: false, ride: null, combo: 0, shot: 0, anim: 0, flash: 0, duck: false, sq: 0, dust: 0 };
    return { i: typeof i === 'object' ? -1 : i, s, main: d.main, room: d.room, a: d.main, p, dif, vw, time: dif.time, ev: [], over: null, bonus: 0, lvCoins: 0, gold: 0, had: 0, art: false, hit: false, clock: 0, push: 0, gust: 0, t: 0 };
  }

  const say = (W, n) => W.ev.push(n);
  const txt = (W, x, y, v, life = .8) => W.a.fx.push({ k: 'txt', x, y, v: String(v), t: 0, life });
  function score(W, n, x, y) { W.s.score += n; if (x !== undefined) txt(W, x, y, n); }
  function life(W, x, y) { W.s.lives++; say(W, 'life'); txt(W, x, y, '+1'); }
  function coin(W) { W.s.coins++; W.lvCoins++; W.s.score += 20; say(W, 'coin'); if (W.s.coins >= CFG.coinsPerLife) { W.s.coins -= CFG.coinsPerLife; life(W, W.p.x, W.p.y - 8); } }
  const popCoin = (W, x, y) => { W.a.fx.push({ k: 'coin', x: x * T + 2, y: y * T - 14, vy: -190, t: 0, life: .5 }); coin(W); };
  function chips(W, x, y) { for (let k = 0; k < 6; k++) W.a.fx.push({ k: 'chip', x: x * T + 4 + (k % 2) * 7, y: y * T + 3 + (k >> 1) * 4, vx: (k % 2 ? 1 : -1) * (35 + k * 9), vy: -210 + (k >> 1) * 45, t: 0, life: 1.1 }); }
  function puff(W, x, y) { for (let k = 0; k < 4; k++) W.a.fx.push({ k: 'puff', x, y, vx: Math.cos(k * 1.57 + .8) * 45, vy: Math.sin(k * 1.57 + .8) * 45, t: 0, life: .25 }); }

  const dust = (W, x, y, dir) => W.a.fx.push({ k: 'dust', x, y, vx: dir * 22, vy: -14, t: 0, life: .32 });
  function knock(W, e, dir) { if (e.st === 'dead') return; e.st = 'dead'; e.flip = true; e.vy = -170; e.vx = dir * 50; e.t = 0; }
  function bump(W, x, y) {
    const a = W.a, c = tile(a, x, y), big = W.s.power > 0; if (c === '#' || c === 'T' || c === 'U' || c === 'G' || c === 'i') { say(W, 'bump'); return; }
    // sve što stoji na bloku leti u zrak
    const top = { x: x * T, y: y * T - 6, w: T, h: 7 };
    a.en.forEach(e => { if (e.k !== 'b' && e.st !== 'dead' && ov(top, e)) { knock(W, e, e.x + 7 > x * T + 8 ? 1 : -1); score(W, 100, e.x, e.y); } });
    a.it.forEach(o => { if (!o.em && ov(top, o)) o.vy = -160; });
    if (tile(a, x, y - 1) === 'o') { a.g[y - 1][x] = ' '; popCoin(W, x, y); }
    if (c === 'B' && big) { a.g[y][x] = ' '; chips(W, x, y); score(W, 50); say(W, 'break'); return; }
    a.bump.push({ x, y, t: 0 }); say(W, 'bump');
    if (c === '?') { a.g[y][x] = 'U'; popCoin(W, x, y); }
    else if (c === 'C') { const k = x + ',' + y; a.multi[k] = (a.multi[k] || 0) + 1; if (a.multi[k] >= 8) a.g[y][x] = 'U'; popCoin(W, x, y); }
    else if (c === 'P' || c === 'L') { a.g[y][x] = 'U'; const k = c === 'L' ? 'clover' : big ? 'ember' : 'drop'; say(W, 'sprout'); a.it.push({ k, x: x * T + 2, y: y * T, w: 12, h: 14, vx: k === 'ember' ? 0 : 42, vy: 0, em: .5, ty: y * T - 14 }); }
  }

  function die(W, pit) { const p = W.p; if (p.st === 'dead') return; W.hit = true; p.st = 'dead'; p.t = 0; p.vx = 0; p.vy = 0; p.ride = null; p.pit = !!pit; W.s.power = 0; say(W, 'die'); }
  function hurt(W) { const p = W.p; if (p.inv > 0 || p.st !== 'play') return; W.hit = true; if (W.s.power === 0) return die(W); W.s.power--; p.inv = W.dif.invuln; p.flash = .6; say(W, 'hurt'); }
  function stomp(W, e) { const p = W.p, pts = [100, 200, 400, 800, 1000][Math.min(p.combo++, 4)];
    p.vy = -(W.hold ? CFG.jump * .95 : 175); p.jh = W.hold; p.gr = false; if (e.y - p.h < p.y && !hits(W.a, p.x, e.y - p.h, p.w, p.h)) p.y = e.y - p.h;
    score(W, pts, e.x, e.y - 6); say(W, 'stomp'); puff(W, e.x + e.w / 2, e.y + 3);
    if (e.k === 's') { if (e.st === 'walk' || e.st === 'slide') { e.st = 'shell'; e.vx = 0; e.t = 0; e.safe = .12; } else kick(W, e); }
    else { e.st = 'dead'; e.flat = e.k === 'w'; e.flip = 'mgkph'.includes(e.k); e.vx = 0; e.vy = 0; e.t = 0; } }
  function kick(W, e) { const p = W.p; e.st = 'slide'; e.vx = (p.x + p.w / 2 < e.x + e.w / 2 ? 1 : -1) * CFG.shellSpeed; e.safe = .22; e.n = 0; say(W, 'kick'); }

  function stepPlayer(W, inp, dt) {
    const a = W.a, p = W.p, s = W.s; p.t += dt; p.inv = Math.max(0, p.inv - dt); p.flash = Math.max(0, p.flash - dt); p.shot = Math.max(0, p.shot - dt); W.hold = inp.j;
    if (p.st === 'dead') { if (p.t > .45) { if (!p.up) { p.up = true; p.vy = p.pit ? 0 : -250; } p.vy = Math.min(CFG.maxFall, p.vy + 700 * dt); p.y += p.vy * dt; } if (p.t > 2.6) W.over = 'died'; return; }
    if (p.st === 'enter') { p.y += 40 * dt; if (p.t > .75) { if (p.to === 'in') { W.a = W.room; Object.assign(p, { x: 2 * T + 3, y: 3 * T + 4, vy: 0, vx: 0, st: 'play', gr: false }); }
        else { W.a = W.main; const q = W.main.st.find(k => k.warp === 'exit'); Object.assign(p, { x: q.x * T + 11, y: q.y * T, vx: 0, vy: 0, st: 'exit', t: 0, ty: q.y * T - p.h }); W.main.cam = Math.max(W.main.cam, q.x * T - W.vw * .4); } W.ev.push('warp'); } return; }
    if (p.st === 'exit') { p.y -= 40 * dt; if (p.y <= p.ty) { p.y = p.ty; p.st = 'play'; p.gr = true; } return; }
    if (p.st === 'slide') { const f = a.flag; p.x = f.x - p.w + 2; p.y = Math.min(f.base - p.h, p.y + 110 * dt); f.lamp = Math.max(f.top + 10, f.lamp - 150 * dt); if (p.y >= f.base - p.h && f.lamp <= f.top + 10) { p.st = 'home'; p.vx = 70; p.face = 1; p.gr = true; } return; }
    if (p.st === 'home') { p.x += 70 * dt; p.anim += dt * 9; if (p.x + p.w / 2 >= a.flag.home + 36) { p.st = 'in'; W.over = 'clear'; } return; }
    if (p.st === 'in') return;

    // visina tijela: raste tek kad ima mjesta iznad glave
    p.duck = !!inp.d && s.power > 0 && (p.gr || p.duck); const want = s.power && !p.duck ? 26 : 14; if (p.h !== want) { if (want < p.h) { p.y += p.h - want; p.h = want; } else if (!hits(a, p.x, p.y + p.h - want, p.w, want)) { p.y -= want - p.h; p.h = want; } }
    if (hits(a, p.x, p.y, p.w, p.h)) { let ok = false; for (let k = 1; k <= 20 && !ok; k++) for (const [dx, dy] of [[0, -k], [-k, 0], [k, 0], [0, k]]) if (!hits(a, p.x + dx, p.y + dy, p.w, p.h)) { p.x += dx; p.y += dy; ok = true; break; } }

    // vodoravno kretanje
    // čučanj: iz trčanja se kliže, a kad uspori (ili iz mjesta) puzi u oba smjera
    const low = (s.power > 0 && p.h === 14) || !!inp.d, down = !!inp.d && p.gr && Math.abs(p.vx) > CFG.duckSpeed + 1;
    const dir = down ? 0 : (inp.r ? 1 : 0) - (inp.l ? 1 : 0), max = low && p.gr ? CFG.duckSpeed : inp.run ? CFG.run : CFG.walk, ice = p.gr && p.ice, to = (v, t, k) => v < t ? Math.min(t, v + k * dt) : Math.max(t, v - k * dt);
    if (dir) { p.face = dir; const turn = p.vx * dir < 0, fast = Math.abs(p.vx) > max && !turn; p.vx = to(p.vx, dir * max, (turn ? CFG.decel + CFG.accel * .5 : fast ? CFG.airDecel : CFG.accel) * (ice ? CFG.iceAccel : 1)); p.skid = turn && p.gr; }
    else { p.vx = to(p.vx, 0, (down ? CFG.slideDecel : p.gr ? CFG.decel : CFG.airDecel) * (ice ? CFG.iceDecel : 1)); p.skid = false; }
    p.sq = p.sq > 0 ? Math.max(0, p.sq - dt) : Math.min(0, p.sq + dt); p.dust -= dt;
    if (p.dust <= 0 && p.gr && ((p.skid && Math.abs(p.vx) > 30) || (down && Math.abs(p.vx) > 60))) { p.dust = .06; dust(W, p.x + p.w / 2, p.y + p.h - 2, -Math.sign(p.vx) * .5); }
    p.anim += Math.abs(p.vx) * dt / 9;

    // skok: pamti pritisak i oprašta kasni skok sa ivice
    p.buf = inp.jp ? CFG.buffer : Math.max(0, p.buf - dt); p.coy = p.gr ? CFG.coyote : Math.max(0, p.coy - dt);
    if (p.buf > 0 && p.coy > 0) { p.vy = -CFG.jump; p.jh = true; p.buf = p.coy = 0; p.gr = false; p.ride = null; p.sq = -.12; dust(W, p.x, p.y + p.h - 2, -1); dust(W, p.x + p.w, p.y + p.h - 2, 1); say(W, 'jump'); }
    if (!inp.j) p.jh = false;
    const g = p.vy < 0 ? (p.jh ? CFG.gHold : CFG.gRelease) : CFG.gFall, v0 = p.vy; p.vy = Math.min(CFG.maxFall, p.vy + g * dt);

    // ulaz u šuplje deblo
    if (inp.d && p.gr) { const c = p.x + p.w / 2, q = a.st.find(k => (k.warp === 'in' || k.warp === 'out') && Math.abs(k.x * T + 16 - c) < 9 && Math.abs(k.y * T - p.y - p.h) < 2); if (q) { Object.assign(p, { st: 'enter', to: q.warp, t: 0, vx: 0, x: q.x * T + 11 }); say(W, 'warp'); return; } }

    // vožnja na dasci
    if (p.ride) { const q = p.ride; if (moveX(a, p, q.dx)) p.vx = 0; const y = q.y - p.h; if (!hits(a, p.x, y, p.w, p.h)) p.y = y; else p.ride = null; }
    // vjetar: nalet traje oko 2 s, zatim 3 s zatišja; na zemlji se slabije osjeti
    const blow = (W.push - (a.winds.some(q => p.x > q.x0 && p.x < q.x1) ? CFG.wind * W.gust : 0)) * (p.gr ? .4 : 1); if (blow) moveX(a, p, blow * dt);
    if (moveX(a, p, p.vx * dt)) p.vx = 0;
    if (p.x < a.cam && !fight(a)) { if (!hits(a, a.cam, p.y, p.w, p.h)) p.x = a.cam; if (p.vx < 0) p.vx = 0; }

    const fell = p.vy, was = p.y + p.h, m = moveY(a, p, (v0 + p.vy) / 2 * dt, (x, y) => bump(W, x, y)); p.gr = false;
    if (m === 1) { p.gr = true; p.vy = 0; p.combo = 0; p.ride = null; p.ice = tile(a, Math.floor((p.x + p.w / 2) / T), Math.floor((p.y + p.h + 2) / T)) === 'i'; } else if (m === -1) p.vy = Math.max(p.vy, 20);
    if (!p.gr && p.vy >= 0) { const on = a.pl.find(q => p.x + p.w > q.x && p.x < q.x + q.w && was <= q.y - Math.min(0, q.dy) + 3 && p.y + p.h >= q.y - .5);
      if (on && !hits(a, p.x, on.y - p.h, p.w, p.h)) { p.y = on.y - p.h; p.vy = 0; p.gr = true; p.combo = 0; p.ride = on; p.ice = false; } else p.ride = null; }

    if (p.gr && fell > 190) { p.sq = .1; dust(W, p.x, p.y + p.h - 2, -1); dust(W, p.x + p.w, p.y + p.h - 2, 1); say(W, 'land'); }

    // ćilibar i smola
    for (let r = Math.floor(p.y / T); r <= Math.floor((p.y + p.h - E) / T); r++) for (let c = Math.floor(p.x / T); c <= Math.floor((p.x + p.w - E) / T); c++) { const k = tile(a, c, r);
      if (k === 'o') { a.g[r][c] = ' '; coin(W); puff(W, c * T + 8, r * T + 8); } else if (k === '^' && p.y + p.h > r * T + 9) return die(W, true); }
    if (p.y > CFG.H + 12) return die(W, true);

    if (inp.fp && s.power === 2 && a.sp.length < CFG.maxSparks) { a.sp.push({ x: p.x + (p.face > 0 ? 8 : -6), y: p.y + 8, w: 8, h: 8, vx: p.face * CFG.sparkSpeed, vy: 40, t: 0 }); p.shot = .18; say(W, 'shoot'); }
    for (const k of a.ck) if (!k.on && p.x > k.x * T) { k.on = true; say(W, 'check'); }
    for (const k of a.gold) if (!k.got && ov(p, k)) { k.got = true; W.gold |= 1 << k.n; score(W, 2000, k.x, k.y - 6); if (W.i >= 0) { const n = LEVELS[W.i].braca[k.n] + '!'; txt(W, k.x + 8 - n.length * 3, k.y - 18, n, 1.5); } puff(W, k.x + 7, k.y + 8); say(W, 'gold'); }
    if (a.art && !a.art.got && ov(p, a.art)) { a.art.got = W.art = true; score(W, 2000, a.art.x, a.art.y - 6); txt(W, a.art.x - 12, a.art.y - 18, 'CRTEŽ!', 1.5); puff(W, a.art.x + 7, a.art.y + 8); say(W, 'crtez'); }
    if (a.flag && p.x + p.w >= a.flag.x) { const h = a.flag.base - p.y - p.h; W.bonus = h > 100 ? 4000 : h > 64 ? 2000 : h > 30 ? 1000 : 500; p.st = 'slide'; p.t = 0; p.vx = p.vy = 0; p.face = 1; a.en.forEach(e => { if (e.on && e.st !== 'dead') { e.st = 'dead'; e.t = 9; puff(W, e.x + 7, e.y + 7); } }); txt(W, a.flag.x - 30, p.y - 6, W.bonus); say(W, 'flag'); }
  }

  // skakavac: čeka, spusti se, pa skoči prema junaku. U rupu ne skače: tada skoči uvis ili na drugu stranu
  function hop(W, e, dt) { const a = W.a, p = W.p, far = 58, lands = d => { const c = Math.floor((e.x + 7 + d * far) / T), r = Math.floor((e.y + e.h + 2) / T); for (let k = -2; k <= 2; k++) if ((solid(a, c, r + k) || tile(a, c, r + k) === '-') && !solid(a, c, r + k - 1)) return true; return false; };
    if (e.gr) { e.vx = 0; e.wt += dt; if (e.wt > 1.05 / W.dif.foe) { const d = p.x + 5 < e.x + 7 ? -1 : 1; e.dir = d; const go = lands(d) ? d : lands(-d) ? -d : 0; if (go) e.dir = go; e.vx = go * 66; e.vy = -282; e.gr = false; if (e.x > a.cam - 16 && e.x < a.cam + W.vw) say(W, 'hop'); } }
    if (moveX(a, e, e.vx * dt)) { e.vx = -e.vx; e.dir = -e.dir; }
    e.vy = Math.min(CFG.maxFall, e.vy + 640 * dt); const m = moveY(a, e, e.vy * dt); if (m === 1) { if (!e.gr) e.wt = 0; e.gr = true; e.vy = 0; } else { e.gr = false; if (m === -1) e.vy = 20; }
    if (tile(a, Math.floor((e.x + 7) / T), Math.floor((e.y + e.h - 4) / T)) === '^') { e.st = 'dead'; e.t = 9; puff(W, e.x + 7, e.y + 6); } }
  // krtica: humka prati junaka, zadrhti pod njegovim nogama, pa iskoči. Dok je pod zemljom ne može ništa ni ona ni on
  function dig(W, e, dt) { const a = W.a, p = W.p, low = e.by + 14, c = p.x + p.w / 2 - e.x - 7, firm = x => { const q = Math.floor(x / T), r = Math.floor((low + 2) / T); return '#i'.includes(tile(a, q, r)) && !solid(a, q, r - 1); };
    if (e.st === 'walk') { e.st = 'dig'; e.y = low; e.wt = .3; }
    if (e.st === 'dig') { e.vx = 0; e.wt = Math.max(0, e.wt - dt); if (Math.abs(c) < 150 && p.st === 'play') { const d = Math.sign(c), v = 56 * W.dif.foe * dt; if (Math.abs(c) > 3 && firm(e.x + 7 + d * 9)) { e.x += d * Math.min(v, Math.abs(c)); e.vx = d; }
        if (!e.wt && Math.abs(c) < 20 && low - p.y - p.h < 70 && low - p.y - p.h > -4) { e.st = 'shake'; e.t = 0; say(W, 'dig'); } } }
    else if (e.st === 'shake') { if (e.t > .5 / W.dif.foe) { e.st = 'out'; e.t = 0; e.vy = -245; say(W, 'pop'); chips(W, Math.floor((e.x + 7) / T), Math.floor(low / T) - 1); } }
    else { e.vy += 640 * dt; if (e.vy < 0) { if (moveY(a, e, e.vy * dt) === -1) e.vy = 20; } else e.y += e.vy * dt; if (e.vy > 0 && e.y >= low) { e.y = low; e.st = 'dig'; e.wt = 1.1 / W.dif.foe; } } }
  // pauk: silazi do prve podloge (najviše 9 polja), zastane, pa se penje
  function hang(W, e) { const a = W.a; if (e.len === undefined) { const c = Math.floor((e.x + 7) / T); let r = Math.floor(e.by / T), up = r; while (r < 15 && !solid(a, c, r + 1) && tile(a, c, r + 1) !== '-' && r - up < 9) r++; e.len = (r - up) * T; while (up > 0 && !solid(a, c, up - 1)) up--; e.top = up * T; }
    const k = Math.max(0, Math.min(1, .5 - .72 * Math.cos((e.t * W.dif.foe / 3.4 + (e.x / T % 4) * .25) * Math.PI * 2))); e.vy = k; e.y = e.by + e.len * k; }
  // zec: okrene se junaku, zamahne i pošalje grudvu koja raste dok se kotrlja
  function toss(W, e, dt) { const a = W.a, p = W.p, d = p.x < e.x ? -1 : 1, far = Math.abs(p.x - e.x); e.vx = 0; e.dir = d; e.vy = Math.min(CFG.maxFall, (e.vy || 0) + CFG.gFall * dt); if (moveY(a, e, e.vy * dt) === 1) e.vy = 0; if (p.st !== 'play' || far > 190 || far < 26) { e.wt = Math.min(e.wt, 1); return; } e.wt += dt;
    if (e.wt > 2.1 / W.dif.foe) { e.wt = 0; a.shots.push({ k: 'roll', x: e.x + 2 + d * 13, y: e.y + 2, w: 11, h: 11, vx: d * 82 * W.dif.foe, vy: 0, t: 0 }); say(W, 'toss'); } }
  function stepFoes(W, dt) {
    const a = W.a, p = W.p;
    for (const e of a.en) {
      if (!e.on) { if (e.x < a.cam + W.vw + 24) e.on = true; else continue; }
      e.t += dt; e.safe = Math.max(0, (e.safe || 0) - dt);
      if (e.st === 'dead') { if (e.flip) { e.vy += 700 * dt; e.x += e.vx * dt; e.y += e.vy * dt; } continue; }
      if (e.k === 'b') { const T0 = 2.4 / W.dif.foe, q = (e.t % T0) / 1.5; e.y = q < 1 ? e.by - Math.sin(q * Math.PI) * 88 : e.by + 10; }
      else if (e.k === 'c') { // ledenica: zadrhti kad priđeš, pa padne
        if (e.st === 'hang') { if (p.st === 'play' && p.y > e.y && Math.abs(p.x + p.w / 2 - e.x - 4) < 30) { e.st = 'shake'; e.t = 0; say(W, 'crack'); } }
        else if (e.st === 'shake') { if (e.t > .42 / W.dif.foe) e.st = 'fall'; }
        else { e.vy = Math.min(CFG.maxFall, e.vy + 760 * dt); if (moveY(a, e, e.vy * dt) === 1) { e.st = 'dead'; e.t = 9; puff(W, e.x + 1, e.y + 12); puff(W, e.x + 7, e.y + 9); say(W, 'shatter'); } } }
      else if (e.k === 'g') hop(W, e, dt); else if (e.k === 'k') dig(W, e, dt); else if (e.k === 'p') hang(W, e); else if (e.k === 'h') toss(W, e, dt);
      else if (e.k === 'm') { e.x += e.vx * dt; e.y = e.by + Math.sin(e.t * 2.6) * 20; }
      else {
        if (e.st === 'shell' && e.t > 6) { e.st = 'walk'; e.vx = (p.x < e.x ? -24 : 24) * W.dif.foe; }
        const v = e.vx; if (moveX(a, e, v * dt)) { e.vx = -v; if (e.st === 'slide' && e.x > a.cam - 8 && e.x < a.cam + W.vw + 8) say(W, 'bump'); }
        e.vy = Math.min(CFG.maxFall, e.vy + CFG.gFall * dt); e.gr = moveY(a, e, e.vy * dt) === 1; if (e.gr) { e.vy = 0;
          if ((e.k === 's' || e.k === 'j') && e.st === 'walk') { const c = Math.floor((e.vx > 0 ? e.x + e.w : e.x) / T), r = Math.floor((e.y + e.h + 2) / T); if (!solid(a, c, r) && tile(a, c, r) !== '-') { e.x -= e.vx * dt; e.vx = -e.vx; } } }
        if (tile(a, Math.floor((e.x + 7) / T), Math.floor((e.y + e.h - 4) / T)) === '^') { e.st = 'dead'; e.t = 9; puff(W, e.x + 7, e.y + 6); }
      }
      if (e.st === 'slide') for (const f of a.en) if (f !== e && f.on && f.st !== 'dead' && f.k !== 'b' && ov(e, f)) { knock(W, f, Math.sign(e.vx)); if (f.st === 'dead') { score(W, [200, 400, 800, 1000][Math.min(e.n = (e.n || 0) + 1, 4) - 1], f.x, f.y); say(W, 'kick'); } }
    }
    const walkers = a.en.filter(e => e.on && e.st === 'walk' && !'mbcgkph'.includes(e.k));
    for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) { const e = walkers[i], f = walkers[j]; if (ov(e, f)) { const l = e.x < f.x ? e : f, r = l === e ? f : e; l.vx = -Math.abs(l.vx); r.vx = Math.abs(r.vx); } }
    if (p.st === 'play') for (const e of a.en) { if (!e.on || e.st === 'dead' || !ov(p, e)) continue;
      const above = p.vy > 0 && p.y + p.h - e.y < ('gkp'.includes(e.k) ? 13 : 10);
      if (e.k === 'b') { if (ov({ x: p.x + 2, y: p.y + 2, w: p.w - 4, h: p.h - 4 }, e)) hurt(W); }
      else if (e.k === 'c') { if (ov({ x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 3 }, e)) hurt(W); }
      else if (e.k === 'j') { if (above) { p.vy = -190; p.jh = false; } hurt(W); }
      else if (above) stomp(W, e);
      else if (e.st === 'shell') { if (!e.safe) { kick(W, e); score(W, 100, e.x, e.y - 6); } }
      else if (!e.safe) hurt(W); }
    a.en = a.en.filter(e => e.x > a.cam - 80 && e.x < a.cam + (e.st === 'slide' ? W.vw + 164 : 1e9) && e.y < 270 && !(e.st === 'dead' && e.t > (e.flip ? 2 : .45)));
  }

  /* Kraljica žižaka: 9 poena snage, tri faze. Skok na leđa skida cijelu fazu, iskra jedan poen.
     Napadi: juriš (udari u zid i ošamuti se), skok sa udarnim talasima, pljuvanje smole. */
  const fight = a => !!(a.boss && a.boss.on && !a.boss.gone);
  const MOVES = [['charge'], ['leap', 'charge'], ['spit', 'leap', 'leap', 'charge']];
  function strike(W, n) { const b = W.a.boss, p = W.p; b.hp = n === 3 ? Math.ceil(b.hp / 3) * 3 - 3 : b.hp - n; b.safe = n === 3 ? .5 : 0; b.inv = n === 3 ? 1.5 : .22; score(W, n === 3 ? 1000 : 200, b.x + 10, b.y - 8); say(W, 'bosshit');
    if (b.hp <= 0) { b.st = 'dead'; b.t = 0; b.vx = 0; b.vy = -150; W.a.shots = []; say(W, 'bossdie'); }
    else if (n === 3 && b.k === 'owl') { b.st = 'rise'; b.t = 0; b.n = 0; }
    else if (n === 3) { b.st = 'tele'; b.t = 0; b.next = 'leap'; b.away = true; b.n = 0; } }
  function stepBoss(W, dt) {
    const a = W.a, b = a.boss, p = W.p; W.push = 0; if (!b || b.gone) return;
    const gate = (x, c) => { for (let y = 0; y < 13; y++) a.g[y][x] = c; };
    if (!b.on) { if (p.st === 'play' && p.x > (b.l + 1) * T + 4) { b.on = true; b.st = 'roar'; b.t = 0; gate(b.l, 'G'); a.en = a.en.filter(e => e.x > b.r * T); say(W, 'boss'); } return; }
    b.t += dt; b.inv = Math.max(0, b.inv - dt); b.safe = Math.max(0, b.safe - dt);
    if (b.st === 'dead') { b.vy += 500 * dt; if (moveY(a, b, b.vy * dt) === 1) b.vy = 0; if (Math.floor(b.t * 9) !== Math.floor((b.t - dt) * 9)) puff(W, b.x + (b.t * 97 % 1) * b.w, b.y + (b.t * 61 % 1) * b.h);
      if (b.t > 1.7) { b.gone = true; if (b.k === 'owl') a.free = { x: b.x, y: b.y, t: 0 }; gate(b.l, ' '); gate(b.r, ' '); score(W, 5000, b.x + 8, b.y); for (let k = 0; k < 3; k++) chips(W, Math.floor(b.x / T) + k, 11); say(W, 'open'); } return; }
    const ph = 3 - Math.ceil(b.hp / 3), sp = W.dif.foe * (1 + ph * .15), to = p.x + p.w / 2 < b.x + b.w / 2 ? -1 : 1, set = st => { b.st = st; b.t = 0; };
    if (b.k === 'owl') stepOwl(W, b, dt, ph, sp, set); else {
    if (b.st === 'roar') { b.vx = 0; if (b.t > 1.4) set('walk'); }
    else if (b.st === 'walk') { b.dir = to; b.vx = to * 34 * sp; if (b.t > 1.5 / sp) { const m = MOVES[ph]; b.next = m[b.n++ % m.length]; b.away = false; set('tele'); } }
    else if (b.st === 'tele') { b.vx = 0; if (!b.away) b.dir = to; if (b.t > .5) { const nx = b.next; set(nx); if (nx === 'charge') b.vx = b.dir * 150 * sp;
      if (nx === 'leap') { const mid = (b.l + b.r + 1) * T / 2, goal = b.away ? (p.x < mid ? (b.r - 3.5) * T : (b.l + 1.5) * T) : p.x - 15; b.vy = -330; b.vx = Math.max(-190, Math.min(190, (goal - b.x) / .73)); b.dir = Math.sign(b.vx) || b.dir; say(W, 'leap'); } if (nx === 'spit') b.k = 0; } }
    else if (b.st === 'stun') { b.vx = 0; if (b.t > 1.15 / sp) set('walk'); }
    else if (b.st === 'spit') { b.vx = 0; if (b.k < 3 && b.t > .12 + b.k * .34) { a.shots.push({ k: 'gob', x: b.x + (b.dir < 0 ? -4 : b.w - 4), y: b.y + 14, w: 8, h: 8, vx: b.dir * (55 + b.k * 48), vy: -210, t: 0 }); b.k++; say(W, 'shoot'); } if (b.t > 1.3) set('walk'); }
    const v = b.vx; if (moveX(a, b, v * dt)) { if (b.st === 'charge') { set('stun'); say(W, 'slam'); } b.vx = 0; }
    const air = b.st === 'leap'; b.vy = Math.min(CFG.maxFall, b.vy + CFG.gFall * dt); const m = moveY(a, b, b.vy * dt); if (m === -1) b.vy = 20;
    if (m === 1) { b.vy = 0; if (air) { say(W, 'slam'); if (!b.away) [-1, 1].forEach(d => a.shots.push({ k: 'wave', x: b.x + b.w / 2 - 5 + d * 18, y: b.y + b.h - 10, w: 10, h: 10, vx: d * 105 * sp, vy: 0, t: 0 })); b.away = false; set('walk'); } } }
    if (p.st !== 'play') return;
    const body = { x: b.x + 4, y: b.y + 2, w: b.w - 8, h: b.h - 2 };
    if (ov(p, body)) { if (p.vy > 0 && p.y + p.h - body.y < 13) { p.vy = -(W.hold ? CFG.jump * .95 : 190); p.jh = W.hold; p.gr = false; if (!b.inv) { strike(W, 3); puff(W, p.x + 5, b.y); } else say(W, 'bump'); b.safe = Math.max(b.safe, .3); } else if (!b.safe && !(b.k === 'owl' && b.st === 'stun')) hurt(W); }
  }
  /* Ledena sova: kruži van dohvata. Obrušavanje je zabije u snijeg i tada je ranjiva.
     Uz to otresa ledenice i zamasima krila gura junaka dok se kotrljaju grudve. */
  const OWL = [['dive'], ['drop', 'dive'], ['gust', 'dive', 'drop', 'dive']];
  function stepOwl(W, b, dt, ph, sp, set) {
    const a = W.a, p = W.p, lo = (b.l + 1) * T + 2, hi = b.r * T - b.w - 2, mid = (lo + hi) / 2, top = 60, clampX = x => Math.max(lo, Math.min(hi, x)), near = (y, k = 6) => { b.y += (y - b.y) * Math.min(1, dt * k); };
    b.vx = 0;
    if (b.st === 'roar') { near(top); if (b.t > 1.4) set('fly'); }
    else if (b.st === 'fly') { b.vx = b.dir * 74 * sp; b.x += b.vx * dt; if (b.x <= lo || b.x >= hi) { b.x = clampX(b.x); b.dir = b.x <= lo ? 1 : -1; } near(top + Math.sin(b.t * 4) * 8); if (b.t > 1.6 / sp) { b.next = OWL[ph][b.n++ % OWL[ph].length]; set('tele'); if (b.next === 'gust') b.side = p.x + 5 < mid ? 1 : -1; } }
    else if (b.st === 'tele') { const go = b.next === 'dive' ? p.x + 5 - b.w / 2 : b.next === 'gust' ? (b.side > 0 ? hi : lo) : b.x; b.x = clampX(b.x + Math.max(-150 * sp * dt, Math.min(150 * sp * dt, go - b.x))); near(b.next === 'dive' ? top - 12 : top);
      if (b.t > (b.next === 'drop' ? .4 : .8 / sp) && (b.next !== 'gust' || Math.abs(go - b.x) < 3)) { set(b.next); b.vy = 40; b.k2 = 0; if (b.st === 'dive') say(W, 'swoop');
        if (b.st === 'drop') { const n = 3 + ph; for (let k = 0; k < n; k++) a.shots.push({ k: 'ice', x: Math.max(lo, Math.min(b.r * T - 12, p.x + 1 + (k - (n - 1) / 2) * 40)), y: 34, w: 8, h: 14, vx: 0, vy: 0, t: 0, wait: .55 + k * .1 }); say(W, 'crack'); } } }
    else if (b.st === 'dive') { b.vy = Math.min(300, b.vy + 900 * dt); if (moveY(a, b, b.vy * dt) === 1) { b.vy = 0; set('stun'); say(W, 'slam'); if (ph) [-1, 1].forEach(d => a.shots.push({ k: 'ball', x: b.x + b.w / 2 - 5 + d * 20, y: b.y + b.h - 10, w: 10, h: 10, vx: d * 100 * sp, vy: 0, t: 0 })); } }
    else if (b.st === 'stun') { if (b.t > 1.7 / sp) set('rise'); }
    else if (b.st === 'rise') { b.y = Math.max(top, b.y - 150 * dt); if (b.y <= top) { b.dir = p.x + 5 < mid ? 1 : -1; set('fly'); } }
    else if (b.st === 'drop') { near(top); if (b.t > .9) set('fly'); }
    else if (b.st === 'gust') { near(top + 30); b.dir = -b.side; if (b.t > .2 && b.t < 2) W.push = -b.side * 58; if (b.k2 < 3 && b.t > .3 + b.k2 * .62) { a.shots.push({ k: 'ball', x: b.side > 0 ? b.r * T - 14 : (b.l + 1) * T + 4, y: 198, w: 10, h: 10, vx: -b.side * (95 + 14 * b.k2) * sp, vy: 0, t: 0 }); b.k2++; say(W, 'wind'); } if (b.t > 2.2) set('fly'); }
  }
  // pobijeđena sova se otopi, leti ispred junaka i pokazuje put do fenjera
  function stepFree(W, dt) { const o = W.a.free, p = W.p; if (!o) return; o.t += dt; if (p.st === 'play') { const tx = Math.min(p.x + 56, W.a.flag ? W.a.flag.x - 58 : 1e9); o.x += Math.max(-130 * dt, Math.min(130 * dt, tx - o.x)); o.y += (92 + Math.sin(o.t * 2.4) * 7 - o.y) * Math.min(1, dt * 2); } else { o.x += 110 * dt; o.y -= 46 * dt; } }
  function stepShots(W, dt) { const a = W.a, p = W.p;
    for (const q of a.shots) { q.t += dt; if (q.k === 'roll') { q.vy = Math.min(CFG.maxFall, q.vy + CFG.gFall * dt); if (moveY(a, q, q.vy * dt)) q.vy = 0; if (q.w < 25) { const s = Math.min(25, q.w + dt * 9) - q.w; if (!hits(a, q.x - s / 2, q.y - s, q.w + s, q.h + s)) { q.x -= s / 2; q.y -= s; q.w += s; q.h += s; } } if (moveX(a, q, q.vx * dt) || q.y > 250 || q.x < a.cam - 40 || tile(a, Math.floor((q.x + q.w / 2) / T), Math.floor((q.y + q.h - 4) / T)) === '^') { q.end = true; for (let k = 0; k < 3; k++) puff(W, q.x + q.w * k / 2, q.y + q.h / 2); if (q.y < 250) say(W, 'shatter'); } if (!q.end && p.st === 'play' && ov({ x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 2 }, { x: q.x + 2, y: q.y + 2, w: q.w - 4, h: q.h - 2 })) { q.end = true; puff(W, q.x + q.w / 2, q.y + q.h / 2); say(W, 'shatter'); hurt(W); } continue; } if (q.k === 'ice') { if (q.t < q.wait) continue; q.vy = Math.min(290, q.vy + 700 * dt); if (moveY(a, q, q.vy * dt)) { q.end = true; puff(W, q.x + 4, q.y + 10); say(W, 'shatter'); } }
      if (q.k === 'gob') q.vy += 520 * dt; if (moveX(a, q, q.vx * dt) || (q.k === 'gob' && moveY(a, q, q.vy * dt)) || q.t > 4) { q.end = true; puff(W, q.x + 4, q.y + 4); }
      if (!q.end && p.st === 'play' && ov({ x: p.x + 2, y: p.y + 2, w: p.w - 4, h: p.h - 2 }, q)) hurt(W); }
    a.shots = a.shots.filter(q => !q.end); }

  function stepThings(W, dt) {
    stepShots(W, dt);
    const a = W.a, p = W.p, s = W.s;
    for (const o of a.it) {
      if (o.em) { o.em = Math.max(0, o.em - dt); o.y = o.ty + 14 * o.em * 2; if (o.em) continue; o.y = o.ty; }
      if (o.k !== 'ember') { if (moveX(a, o, o.vx * dt)) o.vx = -o.vx; } o.vy = Math.min(CFG.maxFall, o.vy + CFG.gFall * dt); if (moveY(a, o, o.vy * dt) === 1) o.vy = 0;
      if (p.st === 'play' && ov(p, o)) { o.got = true; if (o.k === 'clover') life(W, o.x, o.y - 6); else { score(W, 1000, o.x, o.y - 6); const n = o.k === 'ember' ? 2 : Math.max(1, s.power); if (n !== s.power) p.flash = .6; s.power = n; say(W, 'power'); } }
    }
    a.it = a.it.filter(o => !o.got && o.y < 260 && o.x > a.cam - 40);
    for (const q of a.sp) { q.t += dt; q.vy = Math.min(260, q.vy + 800 * dt); if (moveX(a, q, q.vx * dt)) q.end = true; const m = moveY(a, q, q.vy * dt); if (m === 1) q.vy = -165; else if (m === -1) q.vy = 20;
      for (const e of a.en) if (!q.end && e.on && e.st !== 'dead' && e.k !== 'b' && ov(q, e)) { q.end = true; knock(W, e, Math.sign(q.vx)); score(W, 200, e.x, e.y - 6); say(W, 'kick'); }
      const b = a.boss; if (!q.end && fight(a) && b.hp > 0 && ov(q, b)) { q.end = true; if (!b.inv) strike(W, 1); else say(W, 'bump'); }
      if (q.end) puff(W, q.x + 4, q.y + 4); }
    a.sp = a.sp.filter(q => !q.end && q.y < 250 && q.x > a.cam - 12 && q.x < a.cam + W.vw + 4);
    for (const f of a.fx) { f.t += dt; if (f.k === 'txt') f.y -= 26 * dt; else { if (f.k !== 'puff' && f.k !== 'dust') f.vy += 760 * dt; f.x += (f.vx || 0) * dt; f.y += f.vy * dt; } }
    a.fx = a.fx.filter(f => f.t < f.life); a.bump.forEach(b => b.t += dt); a.bump = a.bump.filter(b => b.t < .18);
  }

  // kamera ide samo naprijed; tajna soba uža od pogleda stoji u sredini
  function camera(W) { const a = W.a, end = a.w * T - W.vw; if (end <= 0) { a.cam = end / 2; return; }
    if (fight(a)) { const L = a.boss.l * T, R = (a.boss.r + 1) * T, c = R - L <= W.vw ? (L + R - W.vw) / 2 : Math.max(L, Math.min(R - W.vw, W.p.x + 5 - W.vw / 2)); a.cam += Math.max(-4, Math.min(4, Math.min(c, end) - a.cam)); return; }
    const lim = Math.min(end, a.flag ? a.flag.x - W.vw + 98 : 1e9); a.cam = Math.min(Math.max(a.cam, Math.min(W.p.x - W.vw * .4, lim)), Math.max(0, lim)); }
  // ploča: pola sekunde drhti, pa pada; junak na njoj može skočiti i dok pada. Poslije 2,5 s je opet na mjestu
  function stepSlab(W, q, dt) { const y0 = q.y; q.dx = 0; if (q.st === 'ok') { if (W.p.ride === q) { q.st = 'shake'; q.ft = 0; say(W, 'crack'); } } else { q.ft += dt; if (q.st === 'shake') { if (q.ft > .5 / W.dif.foe) { q.st = 'fall'; q.vy = 0; q.ft = 0; say(W, 'crumble'); } }
      else if (q.st === 'fall') { q.vy = Math.min(280, q.vy + 620 * dt); q.y += q.vy * dt; if (q.y > 260) { q.st = 'gone'; q.ft = 0; q.y = 900; if (W.p.ride === q) W.p.ride = null; } } else if (q.ft > 2.5) { q.st = 'ok'; q.y = q.by; q.ft = 0; } }
    q.dy = q.st === 'fall' ? q.y - y0 : 0; }
  function step(W, inp, dt = CFG.STEP) {
    const a = W.a, p = W.p; W.t += dt; if (p.st !== 'dead' && !W.over && !['slide', 'home', 'in'].includes(p.st)) W.clock += dt;
    if (p.st === 'dead') { stepPlayer(W, inp, dt); a.fx.forEach(f => f.t += dt); return; }
    for (const q of a.pl) { q.t += dt; if (q.slab) { stepSlab(W, q, dt); continue; } const k = (1 - Math.cos(q.t / q.T * Math.PI * 2)) / 2, x = q.bx + q.ax * k, y = q.by + q.ay * k; q.dx = x - q.x; q.dy = y - q.y; q.x = x; q.y = y; }
    const c = W.t % 5.2, old = W.gust; W.gust = c < 2.2 ? Math.sin(c / 2.2 * Math.PI) : 0; if (W.gust && !old && a.winds.some(q => p.x > q.x0 - 120 && p.x < q.x1)) say(W, 'wind');
    stepPlayer(W, inp, dt); if (p.st === 'dead') return;
    if (W.a !== a) return;
    stepFoes(W, dt); stepBoss(W, dt); stepFree(W, dt); stepThings(W, dt);
    if (p.st === 'play') { const was = W.time; W.time = Math.max(0, W.time - dt * CFG.timeRate); if (was > 60 && W.time <= 60) say(W, 'hurry'); if (!W.time) die(W); }
    camera(W);
  }
  return { create, step, camera, fight, solid, hits, tile };
})();
