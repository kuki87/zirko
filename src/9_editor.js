/* =====================================================================
   10. EDITOR NIVOA (samo na računaru)
   ===================================================================== */
const EDITOR = (() => {
  const A = ART, T = CFG.TILE, KEY = 'zirko.nivoi', MIN = 48, MAX = 300, $ = id => document.getElementById(id);
  const ONE = 'NFQMIOxyz', FIXED = 'NF', AREA = '#iBCL?Po^- ';           // jedinstveni, nebrisivi i oni koji se crtaju povlačenjem
  const ALL = ' #iBCL?Po^-TIOwsmjgkphbcurHVKNFQMxyz';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

  // ---------- paleta
  const icon = fn => { const c = A.cv(24, 24), g = c.getContext('2d'); g.imageSmoothingEnabled = false; fn(g, A.tools(g)); return c; };
  const spr = s => icon(g => { const k = Math.min(1, 24 / Math.max(s.width, s.height)), w = Math.round(s.width * k), h = Math.round(s.height * k); g.drawImage(s, (24 - w) >> 1, (24 - h) >> 1, w, h); });
  const GROUPS = [
    ['Teren', [['#', 'Tlo', t => A.ground(t, true)], ['i', 'Led, kliže se', () => A.ice()], ['-', 'Grana, kroz nju se skače odozdo', () => icon((g, p) => { p.r(1, 8, 22, 8, A.INK); p.r(2, 9, 20, 3, '#d08c34'); p.r(2, 12, 20, 3, '#8b5542'); [4, 10, 17].forEach(x => p.r(x, 12, 2, 6, '#7f9a3e')); })], ['^', 'Vrela smola', () => icon((g, p) => { p.r(2, 8, 20, 12, '#ef7a1e'); p.r(2, 8, 20, 6, '#ffb52e'); p.r(2, 8, 20, 2, '#fff0b0'); })], ['T', 'Šuplje deblo', () => { const c = A.cv(34, 34); A.D.stump(c.getContext('2d'), 0, 0, 34); return c; }], ['H', 'Daska, vozi desno 5 polja', () => icon((g, p) => { p.r(2, 9, 20, 5, A.INK); p.r(3, 10, 18, 3, '#ffdc98'); p.r(6, 18, 12, 1, '#fff4dc'); p.r(16, 16, 1, 5, '#fff4dc'); })], ['r', 'Ploča koja pada, 2 polja', () => A.slab()], ['V', 'Daska, vozi dole 3 polja', () => icon((g, p) => { p.r(2, 5, 20, 5, A.INK); p.r(3, 6, 18, 3, '#ffdc98'); p.r(12, 12, 1, 9, '#fff4dc'); p.r(10, 18, 5, 1, '#fff4dc'); })], ['u', 'Vjetrulja, 20 polja udesno puše vjetar', () => icon((g, p) => { p.r(17, 2, 3, 21, A.INK); p.r(18, 3, 1, 20, '#b87842'); [[12, 7, '#d9622b'], [8, 6, '#fff4dc'], [4, 5, '#d9622b'], [1, 4, '#fff4dc']].forEach(([x, h, c]) => { p.r(x, 3, 5, h, c); }); })]]],
    ['Blokovi', [['?', 'Korpa sa ćilibarom', () => A.basket()], ['P', 'Korpa sa pojačanjem', () => icon(g => { g.drawImage(A.basket(), 4, 4); g.drawImage(A.drop(), 6, 3, 12, 14); })], ['B', 'Cjepanice', t => A.logs(t === 'podzemlje')], ['C', 'Cjepanice, 8 ćilibara', t => icon(g => { g.drawImage(A.logs(t === 'podzemlje'), 4, 4); g.drawImage(A.amber(), 6, 5); })], ['L', 'Cjepanice, dodatni život', t => icon(g => { g.drawImage(A.logs(t === 'podzemlje'), 4, 4); g.drawImage(A.clover(), 4, 3); })]]],
    ['Skupljanje', [['o', 'Ćilibar', () => A.amber()], ['x', 'Zlatni žir 1', () => A.gold()], ['y', 'Zlatni žir 2', () => A.gold()], ['z', 'Zlatni žir 3', () => A.gold()]]],
    ['Protivnici', [['w', 'Žižak', () => A.weevil()], ['s', 'Puž', () => A.snail()], ['j', 'Jež', () => A.hedgehog()], ['g', 'Skakavac', () => A.hopper()], ['k', 'Krtica, stavi je na tlo', () => A.mole()], ['p', 'Pauk, silazi sa polja na kom stoji', () => A.spider()], ['h', 'Zec, kotrlja grudve', () => A.hare()], ['m', 'Moljac', () => A.moth()], ['b', 'Mjehur smole', () => icon((g, p) => { p.e(12, 12, 7, 7, '#a02a1e'); p.e(12, 12, 6, 6, '#ff7a2a'); p.e(11, 11, 3, 3, '#fff3a8'); })], ['c', 'Ledenica, pada kad joj priđeš', () => A.icicle()], ['Q', 'Arena kraljice, 20 polja', () => A.queen()], ['M', 'Arena ledene sove, 20 polja', () => A.owl(0)]]],
    ['Tok nivoa', [['N', 'Start', () => A.small()], ['K', 'Kontrolni fenjer', () => icon((g, p) => { p.r(10, 12, 4, 11, A.INK); p.r(11, 12, 2, 11, '#b87842'); p.r(7, 2, 11, 12, A.INK); p.r(8, 4, 9, 8, '#ffb52e'); p.r(10, 5, 5, 6, '#fff3a8'); })], ['I', 'Ulaz u tajnu sobu', () => icon((g, p) => { const c = A.cv(34, 34); A.D.stump(c.getContext('2d'), 0, 0, 34); g.drawImage(c, 2, 7, 18, 17); p.r(10, 0, 2, 5, '#ffb52e'); p.r(8, 4, 6, 2, '#ffb52e'); })], ['O', 'Izlaz iz tajne sobe', () => icon((g, p) => { const c = A.cv(34, 34); A.D.stump(c.getContext('2d'), 0, 0, 34); g.drawImage(c, 2, 7, 18, 17); p.r(10, 1, 2, 5, '#63c7bd'); p.r(8, 1, 6, 2, '#63c7bd'); })], ['F', 'Cilj: fenjer i hrast', () => icon(g => g.drawImage(RENDER.home, 0, 0, 22, 24))]]]
  ];
  const NAME = {}; GROUPS.forEach(([, l]) => l.forEach(([c, n]) => { NAME[c] = n; }));

  // ---------- stanje
  let L = null, id = null, lib = [], W = null, cam = 0, vw = 512, scale = 2, brush = '#', erase = false, grid = true, arc = false, hover = null, drag = null, path = null, job = null, undo = [], redo = [], ready = false, note = '', bad = false, t0 = 0, from = null, saveT = 0, noteT = 0;
  const cv = $('platno'), g = cv.getContext('2d'), mini = $('mapa'), mg = mini.getContext('2d');
  const snap = () => JSON.stringify([L.name, L.th, L.w, L.g.map(r => r.join(''))]);
  const restore = s => { const [name, th, w, rows] = JSON.parse(s); L = { name, th, w, g: rows.map(r => [...r]), ok: false }; };
  const clean = s => String(s).toUpperCase().replace(/[^A-Z0-9ČĆŽŠĐ .:!+\-]/g, '').replace(/\s+/g, ' ').slice(0, 20);
  const blank = () => { const l = { name: tr('NOVI NIVO'), th: 0, w: 96, g: Array.from({ length: 15 }, (_, y) => Array(96).fill(y > 12 ? '#' : ' ')), ok: false }; l.g[12][2] = 'N'; l.g[12][80] = 'F'; return l; };

  // ---------- kod za dijeljenje
  const sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36).padStart(7, '0').slice(-7); };
  function encode(l) { let s = '', last = '', n = 0; const out = () => { if (n) s += last + (n > 1 ? n : ''); }; for (let x = 0; x < l.w; x++) for (let y = 0; y < 15; y++) { const c = l.g[y][x] === ' ' ? '.' : l.g[y][x]; if (c === last) n++; else { out(); last = c; n = 1; } } out();
    const raw = JSON.stringify([l.name, l.th, l.w, s]), b = btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return 'ZIRKO-' + sum(b) + '-' + b; }
  function decode(code) { const m = /^ZIRKO-([0-9a-z]{7})-([\w-]+)$/.exec(String(code).replace(/\s+/g, '')); if (!m) throw Error(tr('Ovo nije kod za Žirkov nivo.')); if (sum(m[2]) !== m[1]) throw Error(tr('Kod je oštećen ili nije cijeli. Kopiraj ga ponovo.'));
    let d; try { d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch (e) { throw Error(tr('Kod se ne može pročitati.')); }
    return check({ name: d[0], th: d[1], w: d[2], s: d[3] }); }
  function check(d) { const fail = () => { throw Error(tr('Nivo u kodu nije ispravan.')); }; if (!Number.isInteger(d.th) || d.th < 0 || d.th >= LEVELS.THEMES.length || !Number.isInteger(d.w) || d.w < MIN || d.w > MAX || typeof d.s !== 'string') fail();
    const flat = []; for (const m of d.s.matchAll(/(\D)(\d*)/g)) { const c = m[1] === '.' ? ' ' : m[1], n = +(m[2] || 1); if (!ALL.includes(c) || flat.length + n > d.w * 15) fail(); for (let i = 0; i < n; i++) flat.push(c); } if (flat.length !== d.w * 15) fail();
    const l = { name: clean(d.name) || tr('NIVO'), th: d.th, w: d.w, g: Array.from({ length: 15 }, (_, y) => Array.from({ length: d.w }, (_, x) => flat[x * 15 + y])), ok: false }; for (const c of ONE) { const n = flat.filter(q => q === c).length; if (n > 1 || (FIXED.includes(c) && n !== 1)) fail(); } if (LEVELS.find(l, 'F')[0] > l.w - 11) fail(); const q = LEVELS.arena(l); if ((flat.includes('Q') && flat.includes('M')) || q && q[0] + LEVELS.ARENA > l.w) fail(); return l; }

  // ---------- spremanje
  function load() { lib = []; try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) for (const r of v.slice(0, 60)) { try { const l = decode(r.code); l.ok = !!r.ok; lib.push({ id: String(r.id), l }); } catch (e) { /* preskoči oštećen zapis */ } } } catch (e) { /* bez spremanja */ } }
  function store() { clearTimeout(saveT); saveT = 0; const r = lib.find(q => q.id === id); if (r) r.l = L; else if (L) lib.unshift({ id, l: L }); try { localStorage.setItem(KEY, JSON.stringify(lib.map(q => ({ id: q.id, ok: q.l.ok, code: encode(q.l) })))); return true; } catch (e) { tell(tr('Browser ne dozvoljava spremanje. Kopiraj kod nivoa da ga ne izgubiš.'), true); return false; } }
  const later = () => { clearTimeout(saveT); saveT = setTimeout(store, 500); };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function use(l, i) { if (saveT) store(); stop(); L = l; id = i || newId(); undo = []; redo = []; cam = 0; path = null; note = ''; rebuild(); sync(); store(); fit(); }

  // ---------- izmjene
  function rebuild() { const d = LEVELS.build(L), a = d.main; W = WORLD.create({ make: () => d }, { score: 0, coins: 0, lives: 3, power: 0, diff: 1 }, 0, vw); a.en.forEach(e => { e.on = true; }); if (a.boss) { a.boss.dir = -1; } map(); warn(); }
  function changed() { L.ok = false; path = null; stop(); rebuild(); later(); buttons(); }
  function begin() { undo.push(snap()); if (undo.length > 150) undo.shift(); redo = []; }
  function step(a, b) { if (!a.length) return; b.push(snap()); restore(a.pop()); cam = Math.min(cam, L.w * T); sync(); changed(); fit(); }
  const locked = x => LEVELS.zone(L, x);
  function put(x, y, c) {
    if (x < 0 || x >= L.w || y < 0 || y > 14) return false;
    if (c === 'F') { x = Math.max(6, Math.min(L.w - 11, x)); y = 12; } if (c === 'Q' || c === 'M') { x = Math.max(4, Math.min(L.w - LEVELS.ARENA, x)); y = 12; } if (c === 'b') y = 13;
    const z = locked(x); if (c === ' ' && z === 'Q') { const q = LEVELS.arena(L); L.g[q[1]][q[0]] = ' '; return true; }
    if (!'FQM'.includes(c) && z) { tell(z === 'F' ? tr('Prostor oko cilja je rezervisan. Pomjeri cilj ako ti treba.') : tr('Unutar arene se ne crta. Obriši je desnim klikom.'), true); return false; }
    if ('FQM'.includes(c)) { const f = c === 'F' ? x : LEVELS.find(L, 'F')[0], q = c !== 'F' ? [x] : LEVELS.arena(L), n = LEVELS.find(L, 'N')[0]; if (q && q[0] + LEVELS.ARENA > f - 1) { tell(tr('Arena mora cijela stati lijevo od cilja.'), true); return false; } if (n >= f - 1 || (q && n >= q[0])) { tell(c !== 'F' ? tr('Start mora biti lijevo od arene.') : tr('Start mora biti lijevo od cilja.'), true); return false; } }
    if (c === ' ' && L.g[y][x] === ' ') { for (const q of [x, x - 1]) for (let r = y; r >= 0 && q >= 0; r--) { const k = L.g[r][q]; if ('TIO'.includes(k) && k !== ' ') { L.g[r][q] = ' '; return true; } if (k === '#' || k === 'i') break; } return false; }
    if (FIXED.includes(L.g[y][x]) && c !== L.g[y][x]) { if (c === ' ' || AREA.includes(c)) return false; tell(tr('Tu je start. Prvo ga premjesti.'), true); return false; }
    if (L.g[y][x] === c) return false; if (ONE.includes(c)) { const o = 'QM'.includes(c) ? LEVELS.arena(L) : LEVELS.find(L, c); if (o) L.g[o[1]][o[0]] = ' '; }
    if ('wsmjbc'.includes(c) && W.main.en.length >= 160) { tell(tr('Dosta je protivnika za jedan nivo (160).'), true); return false; }
    L.g[y][x] = c; return true; }
  function resize(w) { w = Math.max(MIN, Math.min(MAX, Math.round(w) || L.w)); if (w === L.w) return; begin(); const f = LEVELS.find(L, 'F'), q = LEVELS.arena(L), kind = q && L.g[q[1]][q[0]], n = LEVELS.find(L, 'N'); L.g[f[1]][f[0]] = ' '; L.g[n[1]][n[0]] = ' '; if (q) L.g[q[1]][q[0]] = ' ';
    const old = L.w; L.g = L.g.map((r, y) => w > old ? r.concat(Array(w - old).fill(y > 12 ? '#' : ' ')) : r.slice(0, w)); L.w = w; const fx = Math.min(f[0], w - 11); L.g[12][fx] = 'F'; if (q && q[0] + LEVELS.ARENA <= fx - 1) L.g[12][q[0]] = kind; const nx = Math.min(n[0], fx - 3); L.g[n[1]][nx] = 'N'; changed(); fit(); }

  // ---------- poruke i upozorenja
  function tell(s, err) { note = s; bad = !!err; clearTimeout(noteT); noteT = setTimeout(() => { note = ''; warn(); }, err ? 4500 : 7000); $('poruka').textContent = s; $('poruka').className = err ? 'lose' : 'dobro'; }
  function warn() { if (note) return; const w = [], f = c => LEVELS.find(L, c), n = f('N'), i = f('I'), o = f('O'), a = W.main;
    if (WORLD.hits(a, W.p.x, W.p.y, 10, 14)) w.push(tr('Start je u zidu.')); else { let y = n[1] + 1; while (y < 15 && !WORLD.solid(a, n[0], y) && a.g[y][n[0]] !== '-') y++; if (y > 14) w.push(tr('Ispod starta nema tla.')); }
    if (!!i !== !!o) w.push(i ? tr('Tajna soba treba i izlaz (desno od ulaza).') : tr('Izlaz iz tajne sobe nema ulaz.')); else if (i && o[0] <= i[0]) w.push(tr('Izlaz iz tajne sobe mora biti desno od ulaza.'));
    $('poruka').textContent = w[0] || (L.ok ? tr('Prešao si ovaj nivo. Spreman je za dijeljenje.') : tr('Lijevi klik crta, desni briše. Shift i povlačenje puni pravougaonik. Točkić pomjera.')); $('poruka').className = w.length ? 'lose' : L.ok ? 'dobro' : ''; }

  // ---------- prikaz
  function fit() { if (!L || !document.body.classList.contains('uredi')) return; const b = $('scena'), dpr = window.devicePixelRatio || 1; if (b.clientWidth < 10) return; scale = Math.max(1, Math.floor(b.clientHeight / 240 * dpr * 2) / 2) / dpr; vw = Math.min(L.w * T, Math.floor(b.clientWidth / scale)); cv.width = vw; cv.height = 240; cv.style.width = vw * scale + 'px'; cv.style.height = 240 * scale + 'px'; W.vw = vw; move(0); }
  function move(d) { cam = Math.max(0, Math.min(L.w * T - vw, cam + d)); }
  const COL = { '#': '#8b5542', i: '#8fd0ea', c: '#ff5a7a', u: '#fff4dc', '-': '#d08c34', '^': '#ff7a2a', B: '#f0c07c', C: '#f0c07c', L: '#f0c07c', '?': '#2b8f92', P: '#63c7bd', o: '#ffb52e', w: '#ff5a7a', s: '#ff5a7a', m: '#ff5a7a', j: '#ff5a7a', g: '#ff5a7a', k: '#ff5a7a', p: '#ff5a7a', h: '#ff5a7a', r: '#c79ab0', b: '#ff5a7a', N: '#fff4dc', K: '#fff3a8', x: '#ffe08a', y: '#ffe08a', z: '#ffe08a', T: '#9d6448', I: '#9d6448', O: '#9d6448', H: '#ffdc98', V: '#ffdc98' };
  function map() { mini.width = L.w; mini.height = 15; mg.fillStyle = '#241a2c'; mg.fillRect(0, 0, L.w, 15); const a = W.main; for (let y = 0; y < 15; y++) for (let x = 0; x < L.w; x++) { const z = locked(x), c = z ? a.g[y][x] : L.g[y][x], k = c === 'G' ? '#c79ab0' : COL[c]; if (k) { mg.fillStyle = k; mg.fillRect(x, y, 1, 1); } } const f = LEVELS.find(L, 'F'); mg.fillStyle = '#79ad45'; mg.fillRect(f[0], 3, 1, 10); mg.fillStyle = '#d9622b'; mg.fillRect(f[0] + 3, 6, 5, 7); const q = LEVELS.arena(L); if (q) { mg.fillStyle = '#c25f86'; mg.fillRect(q[0] + 12, 10, 4, 3); } }
  const view = $('pogled');
  // luk najvišeg skoka u trku, iz iste fizike koju koristi igra
  const ARC = (() => { const o = []; let x = 0, y = 0, v = -CFG.jump; while (y < 160 && o.length < 200) { const u = v; v = Math.min(CFG.maxFall, v + (v < 0 ? CFG.gHold : CFG.gFall) / 60); y += (u + v) / 120; x += CFG.run / 60; o.push([x, y]); } return o; })();
  function draw() {
    if (!L || !W) return; t0 += 1 / 60; const keys = held.r - held.l; if (keys) move(keys * 9); if (drag && drag.edge) { move(drag.edge * 5); paint(drag.last); } W.t = t0; W.a.cam = Math.round(cam); W.vw = vw; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; RENDER.world(g, W); const c = Math.round(cam), P = A.tools(g);
    P.r(0, 0, vw, 28, 'rgba(42,26,46,.55)'); if (vw > 200) A.text(g, tr('OVDJE JE TRAKA SA BODOVIMA'), 8, 10, 'rgba(255,244,220,.55)');
    if (grid) { g.fillStyle = 'rgba(255,255,255,.10)'; for (let x = -(c % T); x < vw; x += T) g.fillRect(x, 0, 1, 240); for (let y = T; y < 240; y += T) g.fillRect(0, y, vw, 1); g.fillStyle = 'rgba(255,244,220,.5)'; for (let x = Math.ceil(c / 160) * 10; x * T < c + vw; x += 10) A.text(g, String(x), x * T - c + 2, 20, 'rgba(255,244,220,.6)'); }
    for (const q of W.main.pl) { g.fillStyle = 'rgba(255,244,220,.55)'; const n = q.ax ? q.ax + 40 : q.ay; for (let k = 0; k < n; k += 4) g.fillRect(q.bx - c + (q.ax ? k : 20), q.by + (q.ax ? 3 : k), 2, 1); }
    const s = LEVELS.find(L, 'N'), sx = s[0] * T - c; A.ctext(g, tr('START'), sx + 8, s[1] * T - 11, '#fff4dc', 1, A.INK);
    if (path) { for (let i = 0; i < path.length; i++) { const x = path[i][0] - c; if (x > -2 && x < vw) { P.r(Math.round(x) - 2, Math.round(path[i][1]) - 2, 4, 4, A.INK); P.r(Math.round(x) - 1, Math.round(path[i][1]) - 1, 2, 2, (i - t0 * 40) % 24 < 0 && Math.floor(i - t0 * 40) % 24 > -5 ? '#fff' : '#ffb52e'); } } }
    if (hover && !drag?.pan) { const [x, y] = hover; if (x >= 0 && x < L.w && y >= 0 && y < 15) { const del = erase || drag?.del, lock = locked(x) && !'FQM'.includes(brush); let r = [x, y, x, y]; if (drag?.rect) r = [Math.min(x, drag.at[0]), Math.min(y, drag.at[1]), Math.max(x, drag.at[0]), Math.max(y, drag.at[1])]; else if (!del) { if ('TIO'.includes(brush)) r[2]++; if ('QM'.includes(brush)) r = [x, 0, x + LEVELS.ARENA - 1, 14]; if (brush === 'F') r = [x - 1, 2, x + 9, 14]; }
        g.strokeStyle = del ? '#ff5a4a' : lock ? '#ff5a4a' : '#fff4dc'; g.lineWidth = 1; g.strokeRect(r[0] * T - c + .5, r[1] * T + .5, (r[2] - r[0] + 1) * T - 1, (r[3] - r[1] + 1) * T - 1); if (!del && !lock) { g.fillStyle = 'rgba(255,244,220,.18)'; g.fillRect(r[0] * T - c, r[1] * T, (r[2] - r[0] + 1) * T, (r[3] - r[1] + 1) * T); }
        if (arc) for (const [dx, dy] of ARC) for (const d of [1, -1]) { const X = x * T + 8 + dx * d - c, Y = y * T + 8 + dy; if (X > 0 && X < vw && Math.round(dx) % 8 < 3) P.r(Math.round(X) - 1, Math.round(Y) - 1, 2, 2, d > 0 ? '#d8402a' : 'rgba(216,64,42,.4)'); } } }
    view.style.left = cam / (L.w * T) * 100 + '%'; view.style.width = vw / (L.w * T) * 100 + '%';
    if (job) work();
  }

  // ---------- miš
  const cell = e => { const b = cv.getBoundingClientRect(); return [Math.floor(((e.clientX - b.left) / scale + Math.round(cam)) / T), Math.floor((e.clientY - b.top) / scale / T)]; };
  function paint(p) { const c = drag.del ? ' ' : brush; let ch = false; const [x0, y0] = drag.prev || p, n = Math.max(Math.abs(p[0] - x0), Math.abs(p[1] - y0), 1); for (let i = 0; i <= n; i++) ch = put(Math.round(x0 + (p[0] - x0) * i / n), Math.round(y0 + (p[1] - y0) * i / n), c) || ch; drag.prev = p; if (ch) changed(); }
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* sintetički događaj */ } const p = hover = cell(e);
    if (e.button === 1) { drag = { pan: true, x: e.clientX }; return; }
    if (e.altKey) { const c = p[0] >= 0 && p[0] < L.w && p[1] >= 0 && p[1] < 15 ? L.g[p[1]][p[0]] : ' '; if (c !== ' ') pick(c); return; }
    const del = e.button === 2 || erase; begin(); drag = { del, at: p, last: p, was: undo[undo.length - 1] }; if (e.shiftKey && (del || AREA.includes(brush))) drag.rect = true; else paint(p); });
  cv.addEventListener('pointermove', e => { hover = cell(e); $('mjesto').textContent = hover[0] >= 0 && hover[0] < L.w ? tr('Polje {0}, red {1}', hover[0], hover[1]) : ''; if (!drag) return; if (drag.pan) { move((drag.x - e.clientX) / scale); drag.x = e.clientX; return; }
    const b = $('scena').getBoundingClientRect(); drag.edge = e.clientX > b.right - 24 ? 1 : e.clientX < b.left + 24 ? -1 : 0; if (drag.rect) return; if (!drag.del && !AREA.includes(brush)) return; drag.last = hover; paint(hover); });
  const up = () => { if (!drag) return; const d = drag; drag = null; if (d.pan) return; if (d.rect && hover) { let ch = false; const c = d.del ? ' ' : brush; for (let x = Math.max(0, Math.min(d.at[0], hover[0])); x <= Math.min(L.w - 1, Math.max(d.at[0], hover[0])); x++) for (let y = Math.max(0, Math.min(d.at[1], hover[1])); y <= Math.min(14, Math.max(d.at[1], hover[1])); y++) if (!locked(x)) ch = put(x, y, c) || ch; if (ch) changed(); } if (d.was === snap()) undo.pop(); buttons(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!drag) hover = null; });
  $('scena').addEventListener('wheel', e => { e.preventDefault(); move((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 24 : .8) / scale * 1.6); }, { passive: false });
  const jump = e => { const b = mini.getBoundingClientRect(); cam = (e.clientX - b.left) / b.width * L.w * T - vw / 2; move(0); }; $('karta').addEventListener('pointerdown', e => { e.preventDefault(); $('karta').setPointerCapture(e.pointerId); jump(e); }); $('karta').addEventListener('pointermove', e => { if (e.buttons) jump(e); });

  // ---------- tastatura
  const held = { l: 0, r: 0 }, open = () => $('prozor').open;
  addEventListener('keydown', e => { if (!document.body.classList.contains('uredi') || open()) return; const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName), k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !typing) { if (k === 'z') { e.preventDefault(); e.shiftKey ? step(redo, undo) : step(undo, redo); } else if (k === 'y') { e.preventDefault(); step(redo, undo); } return; }
    if (typing) { if (e.key === 'Enter') e.target.blur(); return; } if (e.altKey) return;
    if (k === 'arrowleft' || k === 'a') { held.l = 1; e.preventDefault(); } else if (k === 'arrowright' || k === 'd') { held.r = 1; e.preventDefault(); } else if (k === 'home') { cam = 0; e.preventDefault(); } else if (k === 'end') { cam = 1e9; move(0); e.preventDefault(); }
    else if (k === 'e') { erase = !erase; buttons(); } else if (k === 'g') { grid = !grid; buttons(); } else if (k === 'j') { arc = !arc; buttons(); } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play(e.shiftKey); } });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') held.l = 0; if (k === 'arrowright' || k === 'd') held.r = 0; }); addEventListener('blur', () => { held.l = held.r = 0; });

  // ---------- igranje i provjera
  function play(here) { stop(); if (saveT) store(); AUDIO.init(); from = null; if (here) { const a = W.main; for (let x = Math.floor(cam / T) + 3; x < Math.min(L.w, (cam + vw) / T) && !from; x++) { if (locked(x)) continue; for (let y = 3; y < 14; y++) if ((WORLD.solid(a, x, y + 1) || a.g[y + 1][x] === '-') && !WORLD.hits(a, x * T + 3, y * T - 14, 10, 30)) { from = [x, y]; break; } } if (!from) return tell(tr('Na ovom dijelu nema mjesta za start.'), true); }
    const l = L, at = from, th = LEVELS.THEMES[l.th]; GAME.custom({ name: l.name, song: th, th, make() { const d = LEVELS.build(l); if (at) d.main.start = at; return d; } }); }
  function back(done) { document.body.classList.add('uredi'); held.l = held.r = 0; fit(); if (done && !from) { L.ok = true; store(); note = ''; tell(tr('Bravo, prešao si cijeli nivo. Spreman je za dijeljenje.')); } else if (done) tell(tr('Stigao si do cilja sa sredine nivoa. Pređi ga i od starta.')); buttons(); }
  function stop() { if (!job) return; job = null; $('provjeri').textContent = tr('Provjeri prolaz'); $('traka').style.width = 0; }
  function verify() { if (job) { stop(); return tell(tr('Provjera je prekinuta.')); } path = null; const l = L; job = { it: SOLVER.search({ make: () => LEVELS.build(l) }), p: 0 }; $('provjeri').textContent = tr('Prekini provjeru'); tell(tr('Automatski igrač traži put do cilja...')); }
  function work() { const end = performance.now() + 34; while (job && performance.now() < end) { let r; try { r = job.it.next(); } catch (e) { stop(); return tell(tr('Provjera nije uspjela. Isprobaj nivo ručno.'), true); } if (!r.done) { job.p = r.value; continue; } const v = r.value; stop(); path = v.path; if (v.ok) tell(tr('Nivo je prohodan. Automatski igrač stiže do cilja za {0} s. Put je iscrtan.', v.time)); else { cam = v.col * T - vw / 2; move(0); tell(tr('Nisam našao put. Automatski igrač je zapeo kod polja {0}. Pogledaj taj dio, ili ga sam isprobaj.', v.col), true); } return; } if (job) $('traka').style.width = job.p * 100 + '%'; }

  // ---------- prozori
  const dlg = $('prozor'), row = (...k) => { const d = el('div', 'red'); d.append(...k); return d; }, btn = (txt, fn, cls) => { const b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; };
  function show(title, ...body) { dlg.replaceChildren(); const h = el('header'); h.append(el('h2', '', title), btn(tr('Zatvori'), () => dlg.close(), 'tiho')); dlg.append(h, ...body); if (!dlg.open) dlg.showModal(); }
  function mine() { if (saveT) store(); const list = el('div', 'lista'); for (const r of lib) { const d = el('div', 'nivo' + (r.id === id ? ' ovaj' : '')), i = el('div'); i.append(el('strong', '', r.l.name), el('span', '', r.l.ok ? tr('{0}, {1} polja, pređen', tr(LEVELS.LABEL[r.l.th]), r.l.w) : tr('{0}, {1} polja', tr(LEVELS.LABEL[r.l.th]), r.l.w)));
      let sure = false; const del = btn(tr('Obriši'), () => { if (!sure) { sure = true; del.textContent = tr('Sigurno?'); return; } lib = lib.filter(q => q !== r); if (r.id === id) { clearTimeout(saveT); saveT = 0; if (lib.length) { L = null; use(lib[0].l, lib[0].id); } else use(blank()); } else store(); mine(); }, 'tiho');
      d.append(i, btn(tr('Otvori'), () => { use(r.l, r.id); dlg.close(); }), btn(tr('Kopija'), () => { const c = decode(encode(r.l)); c.name = clean(c.name.slice(0, 18) + ' 2'); use(c); dlg.close(); }, 'tiho'), del); list.append(d); }
    const base = el('div', 'red'); base.append(btn(tr('Prazan'), () => { use(blank()); dlg.close(); })); LEVELS.forEach((d, i) => base.append(btn(tr(d.name)[0] + tr(d.name).slice(1).toLowerCase(), () => { const l = LEVELS.toGrid(i); const n = tr(d.name); l.name = clean(d.id === 'zima' ? tr('MOJA ŠUMA') : ['podzemlje', 'krosnje'].includes(d.id) ? tr('MOJE {0}', n) : d.id === 'livada2' ? tr('MOJI {0}', n) : ['podzemlje2', 'zima2', 'tvrdjava2'].includes(d.id) ? tr('MOJ {0}', n) : tr('MOJA {0}', n)); use(l); dlg.close(); }, 'tiho')));
    show(tr('Moji nivoi'), el('h3', '', tr('Novi nivo: prazan ili kopija postojećeg')), base, el('h3', '', tr('Sačuvani u ovom browseru')), list); }
  function share() { const c = el('textarea'); c.readOnly = true; c.rows = 5; c.value = encode(L); c.setAttribute('aria-label', tr('Kod nivoa')); c.addEventListener('focus', () => c.select()); const m = el('p', 'mali'), copy = btn(tr('Kopiraj kod'), async () => { c.select(); let ok = false; try { await navigator.clipboard.writeText(c.value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (x) { /* ručno */ } } m.textContent = ok ? tr('Kod je kopiran. Pošalji ga kome želiš.') : tr('Kod je označen. Pritisni Ctrl+C.'); });
    const p = el('textarea'); p.rows = 4; p.placeholder = tr('Ovdje zalijepi kod koji počinje sa ZIRKO-'); p.setAttribute('aria-label', tr('Kod za učitavanje')); const pm = el('p', 'mali'), get = btn(tr('Učitaj nivo'), () => { try { const l = decode(p.value); use(l); dlg.close(); tell(tr('Nivo "{0}" je učitan.', l.name)); } catch (e) { pm.textContent = e.message; pm.classList.add('lose'); } });
    show(tr('Podijeli ili učitaj'), el('h3', '', tr('Kod nivoa {0}', L.name)), c, row(copy, m), el('h3', '', tr('Učitaj tuđi nivo')), p, row(get, pm)); }
  function help() { const l = el('dl'); [['Lijevi klik', 'crta izabrano, povuci za više polja'], ['Desni klik ili E', 'briše'], ['Shift i povlačenje', 'puni ili briše pravougaonik'], ['Alt i klik', 'uzima ono što je pod mišem'], ['Točkić, A i D, strelice', 'pomjeraju pogled'], ['Ctrl+Z, Ctrl+Y', 'poništi, ponovi'], ['Enter', 'igraj od starta'], ['Shift+Enter', 'igraj od dijela koji gledaš'], ['G, J', 'mreža, domet skoka u trku'], ['P ili Esc u igri', 'pauza i povratak u editor']].forEach(([a, b]) => l.append(el('dt', '', tr(a)), el('dd', '', tr(b))));
    show(tr('Prečice'), l, el('p', 'mali', tr('Junak skače oko 4 polja uvis. Za ugodan nivo drži stepenike na najviše 3 polja, a rupe na 4 polja.'))); }

  // ---------- dugmad i paleta
  function pick(c) { brush = c; erase = false; buttons(); }
  function buttons() { document.querySelectorAll('#paleta button[data-c]').forEach(b => b.setAttribute('aria-pressed', !erase && b.dataset.c === brush)); $('gumica').setAttribute('aria-pressed', erase); $('mreza').setAttribute('aria-pressed', grid); $('domet').setAttribute('aria-pressed', arc); $('ponisti').disabled = !undo.length; $('ponovi').disabled = !redo.length; $('izabrano').textContent = erase ? tr('Gumica') : tr(NAME[brush]); }
  function palette() { const box = $('elementi'); box.replaceChildren(); const th = LEVELS.THEMES[L.th]; for (const [n, l] of GROUPS) { const d = el('div', 'grupa'); l.forEach(([c, key, f]) => { const name = tr(key), b = el('button'); b.type = 'button'; b.dataset.c = c; b.title = name; b.setAttribute('aria-label', name); let s = f(th); if (s.width !== 24 || s.height !== 24) s = spr(s); b.append(s); if ('xyz'.includes(c)) b.append(el('i', '', 'xyz'.indexOf(c) + 1)); b.addEventListener('click', () => pick(c)); d.append(b); }); box.append(el('h3', '', tr(n)), d); } buttons(); }
  function sync() { $('ime').value = L.name; $('tema').value = L.th; $('duzina').value = L.w; palette(); }
  $('ime').addEventListener('change', () => { const n = clean($('ime').value) || tr('NIVO'); if (n !== L.name) { const ok = L.ok; begin(); L.name = n; later(); L.ok = ok; } $('ime').value = n; buttons(); });
  $('tema').addEventListener('change', () => { const ok = L.ok; begin(); L.th = +$('tema').value; changed(); L.ok = ok; warn(); palette(); });
  $('duzina').addEventListener('change', () => { resize(+$('duzina').value); $('duzina').value = L.w; });
  [['nivoi', mine], ['dijeli', share], ['pomoc2', help], ['provjeri', verify], ['igraj', () => play(false)], ['odavde', () => play(true)], ['ponisti', () => step(undo, redo)], ['ponovi', () => step(redo, undo)], ['gumica', () => { erase = !erase; buttons(); }], ['mreza', () => { grid = !grid; buttons(); }], ['domet', () => { arc = !arc; buttons(); }], ['izadji', () => { stop(); if (saveT) store(); document.body.classList.remove('uredi'); GAME.fit(); GAME.title(); }]].forEach(([i, f]) => $(i).addEventListener('click', e => { e.currentTarget.blur(); f(); }));
  const themes = () => $('tema').replaceChildren(...LEVELS.LABEL.map((n, i) => { const o = el('option', '', tr(n)); o.value = i; return o; })); themes();
  LANG.on(() => { themes(); note = ''; if (L) { sync(); warn(); } }); // jezik se mijenja u glavnom meniju
  new ResizeObserver(fit).observe($('scena')); addEventListener('pagehide', () => { if (saveT) store(); });

  return { open() { if (GAME.G.touch) return; if (!ready) { load(); ready = true; } GAME.editor(); if (!L) { if (lib.length) use(lib[0].l, lib[0].id); else { const l = blank(); L = l; use(l); } } fit(); buttons(); }, draw, back, encode, decode, get level() { return L; }, use, put, changed, verify, get busy() { return !!job; }, get path() { return path; }, get note() { return $('poruka').textContent; } };
})();
