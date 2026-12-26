/* =====================================================================
   10. PRIČA: uvod, kraj i tajni kraj
   Svaka slika ima do dva reda teksta (najviše 40 znakova) i funkciju koja je crta.
   Tekstovi između svjetova i imena braće su u 3_levels.js (prica i braca).
   ===================================================================== */
const STORY = (() => {
  const W = CFG.W, H = CFG.H, UP = 24, BOX = 190, SPEED = 34; // UP: koliko je scena podignuta zbog teksta
  const R = Math.round, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), cache = {};
  const memo = (k, f) => cache[k] || (cache[k] = f());
  const K = () => RENDER.kit, INK = '#2a1a2e';

  // ---------- pozornica: c = { g, p, t, ox, G }
  const glow = () => memo('sjaj', () => K().make(220, 200, (g, p) => [[100, 90, .10], [78, 70, .14], [56, 50, .18]].forEach(([a, b, o]) => p.e(110, 100, a, b, 'rgba(255,214,110,' + o + ')'))));
  const halo = (c, x, y) => c.g.drawImage(memo('oreol', () => K().make(44, 44, (g, p) => [[21, .12], [15, .16], [9, .2]].forEach(([a, o]) => p.e(22, 22, a, a, 'rgba(255,214,110,' + o + ')')))), R(x) - 22, R(y) - 22);
  const night = c => { const { D, make } = K(), { g, p, t, ox } = c, s = memo('noc', () => make(W, 208, q => D.sky(q, ['#1a1430', '#2c1f48', '#4a2c5a', '#7a3f5e'], 0, 208))); for (let x = ox ? -W : 0; x < W + ox; x += W) g.drawImage(s, x, 0);
    for (let k = 0; k < 26; k++) if (Math.floor(t * 2 + k) % 5) p.r((k * 71) % (W + ox * 2) - ox, 28 + (k * 37) % 84, 1, 1, '#fff4dc');
    const h = memo('brda', () => make(520, 208, q => { [[60, 100, 50], [330, 90, 48], [470, 100, 40], [200, 90, 38]].forEach(([x, w, y]) => D.hill(q, x, 208, w, y, '#2f2244', '#392a50')); })); g.drawImage(h, -132, 0); };
  const floor = (c, th = 'livada', dim = .5) => { K().ground(c.g, th, c.ox); if (dim) c.p.r(-c.ox, 208, W + c.ox * 2, 32, `rgba(26,20,48,${dim})`); };
  const day = (c, th = 'livada', cam = 60) => { c.g.save(); c.g.translate(-c.ox, 0); K().backdrop(c.g, th, cam, W + c.ox * 2); c.g.restore(); };
  const veil = (c, col) => c.p.r(-c.ox, 0, W + c.ox * 2, H, col);
  // hrast: lit 0 ugašen, 1 upaljen
  const oak = (c, x, lit) => { const { home, homeDark } = K(), g = c.g; if (lit > 0) { g.globalAlpha = lit * (.8 + .2 * Math.sin(c.t * 2.4)); g.drawImage(glow(), x - 55, 26); g.globalAlpha = 1; } g.drawImage(homeDark, x, 86); if (lit > 0) { g.globalAlpha = cl(lit); g.drawImage(home, x, 86); g.globalAlpha = 1; }
    if (lit > .6) for (let k = 0; k < 9; k++) if (Math.floor(c.t * 3 + k * 1.7) % 4) c.p.r(x + 16 + (k * 37) % 80, 98 + (k * 23) % 44, 2, 2, '#fff3a8'); };
  const scarf = (p, x, y, w) => { p.r(x - 2, y - 1, w + 4, 8, INK); p.r(x - 1, y, w + 2, 6, '#1fa5a0'); p.r(x - 1, y + 4, w + 2, 2, '#167d7a'); p.r(x + 19, y + 6, 8, 11, INK); p.r(x + 20, y + 6, 6, 10, '#1fa5a0'); p.r(x + 20, y + 13, 6, 1, '#167d7a'); };
  const newOak = (c, x) => { const { homeL } = K(); c.g.globalAlpha = .8 + .2 * Math.sin(c.t * 2.4 + 1); c.g.drawImage(glow(), x - 55, 26); c.g.globalAlpha = 1; c.g.drawImage(homeL, x, 86); scarf(c.p, x + 35, 154, 46); for (let k = 0; k < 9; k++) if (Math.floor(c.t * 3 + k * 1.3) % 4) c.p.r(x + 14 + (k * 41) % 80, 98 + (k * 19) % 44, 2, 2, '#fff3a8'); };
  const hero = (c, x, y, pose = 'idle', dir = 'r') => c.g.drawImage(K().hero[(c.G.s && c.G.s.skin ? 'sg' : 'sn') + pose][dir], R(x), R(y));
  const walk = (c, x) => hero(c, x, 191, Math.floor(c.t * 7) % 2 ? 'run' : 'idle');
  const bro = (c, i, x, hop = 1) => c.g.drawImage(K().goldC, R(x), R(191 - Math.abs(Math.sin(c.t * 4 + i * 1.3)) * 5 * hop));
  const crowd = (c, n, l, r) => { for (let i = 0; i < n; i++) bro(c, i, i % 2 ? r + (i >> 1) * 9 : l - (i >> 1) * 9); };
  const leaves = (c, n, wind = 14) => { for (let k = 0; k < n; k++) { const w = W + c.ox * 2 + 20, x = (((k * 83 + c.t * wind * (1 + k % 3 * .3) + Math.sin(c.t * 2 + k) * 8) % w) + w) % w - c.ox - 10, y = 30 + (k * 47 + c.t * (18 + k % 4 * 5)) % 176; c.p.r(R(x), R(y), 3, 2, ['#d08c34', '#b0522c', '#e8b04a'][k % 3]); } };
  const owl = (c, x, y) => c.g.drawImage(K().OWLW[Math.floor(c.t * 5) % 2 ? 'down' : 'up'], R(x), R(y + Math.sin(c.t * 2) * 4));

  const intro = [
    { song: 'meni', txt: ['VELIKI HRAST JE SVIJETLIO', 'CIJELOJ ŠUMI.'], draw(c) { night(c); floor(c); oak(c, 73, 1); crowd(c, 15, 62, 176); hero(c, 119, 191 - Math.abs(Math.sin(c.t * 4)) * 4); } },
    { song: 'boss', txt: ['ONDA JE DOŠLA', 'KRALJICA ŽIŽAKA.'], draw(c) { night(c); veil(c, 'rgba(90,16,40,.35)'); floor(c, 'livada', .6); oak(c, 132, Math.floor(c.t * 9) % 7 ? .55 : .15);
      const { QUEEN, SPR } = K(), x = -56 - c.ox + cl(c.t / 2.2) * (70 + c.ox), go = c.t < 2.2, f = Math.floor(c.t * 6) % 2; c.g.drawImage(QUEEN[go && f ? 'b' : 'a'].r, R(x) + (go ? 0 : Math.floor(c.t * 20) % 2), 165); [0, 1, 2].forEach(k => c.g.drawImage(SPR.w[f].r, R(x - 26 - k * 22 + (go ? 0 : Math.min(150, (c.t - 2.2) * 40))), 191)); } },
    { song: 'boss', txt: ['SVJETLO SE RAZBILO,', 'A ŽIREVE JE ODNIO VJETAR.'], draw(c) { const { g, t, ox } = c, { goldC, amber } = K(); night(c); floor(c, 'livada', .6); oak(c, 73, cl(.9 - t * 1.6)); if (t < .5) veil(c, `rgba(255,243,168,${(.8 * (1 - t / .5)).toFixed(2)})`);
      for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + .2, d = 14 + (1 - Math.exp(-t * 1.6)) * (90 + k % 4 * 26); const y = 120 + Math.sin(a) * d * .7 + t * t * 9; if (y < 200) g.drawImage(amber, R(122 + Math.cos(a) * d), R(y)); }
      const w = W + ox * 2 + 60; for (let k = 0; k < 15; k++) { const x = (k * 41 + t * (95 + k % 3 * 22)) % w - 40 - ox, y = 62 + (k * 53) % 118 + Math.sin(t * 3 + k) * 8; g.save(); g.translate(R(x) + 8, R(y) + 9); g.rotate(Math.floor(t * 6 + k) % 4 * Math.PI / 2); g.drawImage(goldC, -8, -9); g.restore(); }
      for (let k = 0; k < 12; k++) c.p.r(R((k * 67 + t * 300) % w - 40 - ox), 40 + (k * 31) % 160, 14 + k % 4 * 6, 1, 'rgba(255,244,220,.35)'); leaves(c, 12, 150); } },
    { song: 'zima', txt: ['OSTAO JE SAMO JEDAN.', 'NAJMANJI.'], draw(c) { day(c); veil(c, 'rgba(60,52,92,.45)'); floor(c, 'livada', .28); c.g.drawImage(K().bush, 24, 195); c.g.drawImage(K().bush, 190, 195); leaves(c, 5, 10);
      const x = 119 + Math.max(0, c.t - 3.4) * 34; if (c.t < 3.4) hero(c, 119, 191, 'idle', c.t > 1 && c.t < 2 ? 'l' : 'r'); else walk(c, x); if (x < 160) c.g.drawImage(K().amber, 168, 193 + R(Math.sin(c.t * 3))); } }
  ];

  // skriveni crteži iz nivoa, na pergamentu; ključ je oznaka nivoa
  const paper = c => { const { p, ox } = c; p.r(-ox, 0, W + ox * 2, H, '#3b2c3a'); p.r(8, 32, 240, 176, INK); p.r(9, 33, 238, 174, '#e3c78e'); p.r(13, 37, 230, 166, '#f1dcae'); for (let k = 0; k < 60; k++) p.r(14 + (k * 67) % 226, 38 + (k * 41) % 162, 2 + k % 3, 1, k % 2 ? '#e6cd98' : '#e9d3a2'); };
  const art = {
    livada2: { song: 'meni', hold: true, txt: ['BRAĆA SU MU ISPLELA ŠAL,', 'DA SE NAJMANJI NE IZGUBI.'], draw(c) { const { p, g, t } = c; paper(c); p.r(24, 176, 208, 2, '#8b5542'); for (let k = 0; k < 20; k++) p.r(26 + k * 10, 174 - k % 3, 1, 2 + k % 3, '#6fae3e');
      const n = 9, len = cl(t / 3.5) * 168; for (let x = 0; x < len; x += 4) { const y = 148 + R(Math.sin(x / 13 + t * 2) * 3), q = Math.floor(x / 12) % 2; p.r(34 + x, y - 1, 4, 11, INK); p.r(34 + x, y, 4, 9, q ? '#1fa5a0' : '#26b5ae'); p.r(34 + x, y + 7, 4, 2, '#167d7a'); }
      for (let i = 0; i < n; i++) { const x = 32 + i * 17, up = Math.floor(t * 6 + i) % 2; g.drawImage(K().goldC, x, 158 - up); p.r(x + 3, 150 - up, 1, 9, INK); p.r(x + 12, 151 + up, 1, 8, INK); }
      hero(c, 204, 159, 'idle', 'l'); p.e(56, 66, 12, 12, '#ffb52e'); for (let k = 0; k < 8; k++) { const a = k * .785; p.r(R(56 + Math.cos(a) * 18), R(66 + Math.sin(a) * 18), 2, 2, '#ffb52e'); }
      p.r(180, 84, 10, 40, '#8b5542'); p.e(185, 74, 28, 20, '#d08c34'); p.e(178, 68, 13, 9, '#e8b04a'); } },
    podzemlje2: { song: 'meni', hold: true, txt: ['KORIJENJE HRASTA JE DUBOKO.', 'KRTICE KAŽU DA JE JOŠ TOPLO.'], draw(c) { const { p, g, t } = c; paper(c); p.r(14, 96, 228, 106, '#d3b27c'); p.r(14, 96, 228, 2, '#8b5542'); p.r(120, 62, 16, 36, '#8b5542'); p.e(128, 56, 34, 18, '#d08c34'); p.e(120, 51, 16, 8, '#e8b04a');
      const root = (x, y, dx, dy, n, w) => { for (let k = 0; k < n; k++) { const s = k / n, q = R(x + dx * s + Math.sin(s * 9 + x) * 4), z = R(y + dy * s), on = (t * .5 + 9 - s) % 1 < .14; p.r(q, z, Math.max(2, R(w * (1 - s * .7))), 3, on ? '#ffb52e' : '#8b5542'); } }; root(122, 98, -84, 62, 60, 7); root(126, 98, -26, 86, 60, 7); root(130, 98, 34, 82, 60, 7); root(132, 98, 88, 54, 60, 7);
      [[46, 176, 0], [94, 186, 1], [178, 184, 0], [214, 166, 1]].forEach(([x, y, k]) => g.drawImage(K().SPR.k[Math.floor(t * 2 + k) % 2].l, x - 10, y - 18)); } },
    krosnje2: { song: 'meni', hold: true, txt: ['SOVA JE SVAKE NOĆI BROJALA ŽIREVE.', 'UVIJEK IH JE BILO ŠESNAEST.'], draw(c) { const { p, g, t } = c; paper(c); p.r(13, 37, 230, 166, 'rgba(60,60,110,.22)'); p.e(210, 66, 14, 14, '#fff4dc'); p.e(215, 62, 11, 11, '#cdb99a'); p.r(24, 118, 208, 5, '#8b5542'); p.r(24, 168, 208, 5, '#8b5542'); g.drawImage(K().OWLW.up, 94, 42 + R(Math.sin(t * 2) * 3));
      const seen = Math.floor(t * 4); for (let i = 0; i < 16; i++) { const x = 32 + (i % 8) * 24, y = i < 8 ? 100 : 150; if (i <= seen) p.e(x + 8, y + 9, 11, 11, 'rgba(255,214,110,.5)'); if (i < 15) g.drawImage(K().goldC, x, y); else hero(c, x, y + 1); } } },
    zima2: { song: 'zima', hold: true, txt: ['KAD SE SVJETLO UGASILO,', 'SOVA JE OSTALA DA ČUVA ŠUMU.'], draw(c) { const { p, g, t } = c; paper(c); p.r(13, 37, 230, 166, 'rgba(120,150,200,.35)'); p.r(14, 176, 228, 26, '#eaf3fa'); [[40, 176], [74, 172], [196, 174], [224, 178]].forEach(([x, y]) => { for (let k = 0; k < 4; k++) p.r(x - 4 - k * 4, y - 44 + k * 11, 8 + k * 8, 11, k % 2 ? '#5f7fa6' : '#6f90b6'); p.r(x - 2, y, 4, 5, '#8b5542'); });
      g.drawImage(K().OWLW.up, 96, 122); const a = cl((t - 1) / 3.5); g.globalAlpha = a; g.drawImage(K().OWLS.up, 96, 122); g.globalAlpha = 1; [[62, 178], [168, 178]].forEach(([x, y], k) => g.drawImage(K().SPR.h[0][k ? 'l' : 'r'], x, y - 12)); for (let k = 0; k < 50; k++) p.r(14 + (k * 67 + R(Math.sin(t + k) * 5) + 226) % 226, 38 + (k * 41 + t * 22) % 160, 1 + k % 2, 1 + k % 2, '#fff'); } },
    tvrdjava2: { song: 'zima', hold: true, txt: ['KRALJICA SE BOJI MRAKA.', 'ZATO JE UZELA SVO SVJETLO.'], draw(c) { const { p, g, t } = c; paper(c); p.r(13, 37, 230, 166, 'rgba(50,24,50,.62)'); [54, 128, 202].forEach(x => { p.r(x - 9, 62, 18, 34, '#3b2439'); p.e(x, 62, 9, 9, '#3b2439'); p.r(x - 1, 54, 2, 42, '#6d4a68'); p.r(x - 9, 74, 18, 2, '#6d4a68'); }); p.r(14, 180, 228, 4, '#6d4a68');
      const s = .75 + .25 * Math.sin(t * 3); g.globalAlpha = s; g.drawImage(glow(), 18, 62); g.globalAlpha = 1; for (let k = 0; k < 16; k++) g.drawImage(K().amber, 84 + (k * 13) % 88, 168 - Math.floor(k / 6) * 9 + (k % 2)); g.drawImage(K().QUEEN.a.l, 102 + (Math.floor(t * 9) % 2 ? 1 : 0), 120); } }
  };

  // k: koliko je braće nađeno od n; tajni kraj je samo za svih n
  function ending(k, n, secret = k >= n) {
    const out = [
      { song: 'meni', txt: ['ŽIRKO JE DONIO SVJETLO KUĆI.'], draw(c) { night(c); floor(c); oak(c, 110, c.t > 3 ? cl((c.t - 3) / 1.5) : 0); const x = -20 - c.ox + cl(c.t / 2.8) * (118 + c.ox); if (c.t < 2.8) walk(c, x); else hero(c, x, 191); if (c.t < 3) { halo(c, x + 9, 181); c.g.drawImage(K().amber, R(x) + 3, 174 + R(Math.sin(c.t * 5))); } } },
      { song: 'meni', txt: ['VELIKI HRAST OPET SVIJETLI.', tr('KUĆI SE VRATILO BRAĆE: {0}/{1}', k, n)], draw(c) { day(c); floor(c, 'livada', 0); oak(c, 73, 1); crowd(c, k, 62, 176); hero(c, 119, 191 - Math.abs(Math.sin(c.t * 5)) * 7, 'jump'); owl(c, 4, 40); } }];
    if (!secret) { out.push({ song: 'meni', txt: ['NEKO JOŠ ČEKA U ŠUMI.', 'POTRAŽI PREOSTALU BRAĆU.'], draw(c) { night(c); floor(c); [8, 96, 190].forEach(x => c.g.drawImage(K().bush, x, 195)); veil(c, 'rgba(20,14,40,.3)');
      [[34, 2.1], [122, 3.3], [214, 2.7]].slice(0, Math.min(3, n - k)).forEach(([x, s], i) => { const y = 190 - Math.max(0, Math.sin(c.t * s + i)) * 9; halo(c, x + 8, y + 9); c.g.drawImage(K().goldC, x, R(y)); }); } }); return out; }
    return out.concat([
      { song: 'zima', txt: ['ALI HRAST JE STAR. ŠAPNUO JE:', 'SVJETLU TREBA NOVI DOM.'], draw(c) { night(c); floor(c); oak(c, 104, .55 + .25 * Math.sin(c.t * 1.4)); leaves(c, 18, 12); hero(c, 84, 191); } },
      { song: 'zima', txt: ['ŽIRKO JE IZABRAO MJESTO', 'ODMAH PORED NJEGA.'], draw(c) { const { p, t } = c; night(c); floor(c); oak(c, 10, .7); leaves(c, 8, 10); const x = 120 + cl(t / 1.8) * 60, dig = cl((t - 2.4) / 1.4); if (t < 1.8) walk(c, x); else { c.g.save(); c.g.beginPath(); c.g.rect(-c.ox, 0, W + c.ox * 2, 208); c.g.clip(); hero(c, 180, 191 + dig * 12, 'idle', 'l'); c.g.restore(); } if (dig > 0) { p.e(189, 208, 13 * dig, 5 * dig, '#6b3d38', (a, b) => b < 208); p.e(188, 207, 9 * dig, 3 * dig, '#8b5542', (a, b) => b < 207); } } },
      { song: 'krosnje', txt: ['PROLAZILE SU ZIME', 'I LJETA.'], draw(c) { const { p, t } = c, i = Math.floor(t / 1.3), cold = i % 2, s = cl(t / 6.5); day(c, cold ? 'zima' : 'livada', 60); floor(c, cold ? 'zima' : 'livada', 0); oak(c, 10, .6);
        const h = 8 + s * 74, w = 2 + s * 16, x = 189, y = 208 - h, cr = cold ? ['#c3d3ea', '#eaf3fa'] : s > .5 ? ['#b0522c', '#d08c34'] : ['#3f7d44', '#6fae3e']; p.r(R(x - w / 2) - 1, R(y), R(w) + 2, R(h), INK); p.r(R(x - w / 2), R(y), R(w), R(h), '#8b5542'); p.r(R(x - w / 2), R(y), Math.max(1, R(w / 4)), R(h), '#ab7253');
        [[0, 0, 1], [-.8, .25, .7], [.8, .25, .7]].forEach(([a, b, k]) => { const q = (4 + s * 26) * k; p.e(x + a * q, y + b * q, q + 1, q * .8 + 1, INK); }); [[0, 0, 1], [-.8, .25, .7], [.8, .25, .7]].forEach(([a, b, k]) => { const q = (4 + s * 26) * k; p.e(x + a * q, y + b * q, q, q * .8, cr[0]); p.e(x + a * q - q * .2, y + b * q - q * .2, q * .55, q * .4, cr[1]); });
        const m = Math.max(4, R(w)), sy = R(208 - h * .42); p.r(R(x - m / 2) - 1, sy, m + 2, s > .4 ? 4 : 2, '#1fa5a0'); p.r(R(x - m / 2) - 1, sy + 2, 3, 3 + R(s * 6), '#1fa5a0');
        if (cold) for (let k = 0; k < 40; k++) p.r(R((k * 97 + Math.sin(t + k) * 6) % (W + c.ox * 2)) - c.ox, 28 + (k * 53 + t * 40) % 176, 1 + k % 2, 1 + k % 2, '#fff'); } },
      { song: 'meni', hold: true, txt: ['NAJMANJI ŽIR POSTAO JE', 'NOVI VELIKI HRAST.'], draw(c) { night(c); floor(c, 'livada', .35); oak(c, 10, .75); newOak(c, 134); for (let i = 0; i < n; i++) bro(c, i, 4 + i * 16.3); owl(c, 94, 34); } }]);
  }

  const lines = sc => sc.txt.map(l => tr(l)), size = sc => lines(sc).join('').length, typed = s => s.full ? 1e9 : Math.floor((s.t - .35) * SPEED), ready = s => typed(s) >= size(s.list[s.i]);
  function draw(g, G, ox) { const { A, spark } = K(), s = G.story, sc = s.list[s.i], p = A.tools(g), c = { g, p, t: s.t, ox, G };
    p.r(-ox, 0, W + ox * 2, H, INK); g.save(); g.beginPath(); g.rect(-ox, 0, W + ox * 2, BOX); g.clip(); g.translate(0, -UP); sc.draw(c); g.restore();
    if (s.t < .35) p.r(-ox, 0, W + ox * 2, BOX, `rgba(42,26,46,${(1 - s.t / .35).toFixed(2)})`);
    p.r(-ox, BOX, W + ox * 2, H - BOX, INK); p.r(-ox, BOX, W + ox * 2, 1, '#ffb52e');
    let n = Math.max(0, typed(s)); const y = sc.txt.length > 1 ? 199 : 205; lines(sc).forEach((l, i) => { A.text(g, l.slice(0, n), R(128 - A.tw(l) / 2), y + i * 13); n = Math.max(0, n - l.length); });
    if (ready(s)) g.drawImage(spark, 123, 226 + Math.floor(s.t * 3) % 2);
    s.list.forEach((_, i) => p.r(8 - ox + i * 7, 230, 4, 4, i === s.i ? '#ffb52e' : '#6a5560'));
    const skip = G.touch ? tr('PRESKOČI >') : tr('ESC: PRESKOČI'), x = W + ox - 6 - A.tw(skip); p.r(x - 5, 5, A.tw(skip) + 10, 15, 'rgba(42,26,46,.72)'); A.text(g, skip, x, 10, '#e3a98a'); }
  // dodir u gornjem desnom uglu preskače priču (x od desne ivice pogleda)
  const onSkip = (right, y) => right < 96 && y < 34;
  return { intro, ending, art, draw, ready, onSkip, scarf };
})();
