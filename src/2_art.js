/* =====================================================================
   2. GRAFIKA: svi spriteovi, pločice i font crtaju se kodom
   ===================================================================== */
const ART = (() => {
  const INK = '#2a1a2e';
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const tools = g => ({
    r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); },
    e(cx, cy, rx, ry, c, f) { g.fillStyle = c;
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b <= 1 && (!f || f(x, y))) g.fillRect(x, y, 1, 1); } }
  });
  function mk(w, h, fn, outline = INK) {
    const c = cv(w, h), g = c.getContext('2d'); fn(tools(g));
    if (outline) { const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
      g.fillStyle = outline;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1); }
    return c;
  }
  // ---------- font 5x7 sa našim slovima
  const F = {}; `A0E11111F111111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101711110E H1111111F111111 I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11191513111111 O0E11111111110E P1E11111E101010 Q0E11111115120D R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V11111111110A04 W11111115151B11 X11110A040A1111 Y11110A04040404 Z1F01020408101F 00E11131519110E 1040C040404040E 20E11010608101F 31E01010E01011E 402060A121F0202 51F101E0101110E 60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C -0000001F000000 .0000000000000C :000C0C000C0C00 !04040404040004 /01010204081010 ×0000110A040A11 +0004041F040400 ,00000000000408 >1008040204081 Đ0E09091D09090E`
    .split(' ').forEach(t => { const h = t.slice(1).padEnd(14, '0'); F[t[0]] = h.match(/../g).map(x => parseInt(x, 16)); });
  F['?'] = [14, 17, 1, 2, 4, 0, 4]; F['>'] = [16, 8, 4, 2, 4, 8, 16]; F['<'] = [1, 2, 4, 8, 4, 2, 1];
  const DIA = { Č: ['C', 10, 4], Š: ['S', 10, 4], Ž: ['Z', 10, 4], Ć: ['C', 2, 4] };
  function text(g, s, x, y, c = '#fff4dc', k = 1, sh) {
    if (sh) text(g, s, x + k, y + k, sh, k);
    g.fillStyle = c;
    for (const ch of s) { const d = DIA[ch], b = F[d ? d[0] : ch];
      const row = (v, ry) => { for (let i = 0; i < 5; i++) if (v >> (4 - i) & 1) g.fillRect(x + i * k, y + ry * k, k, k); };
      if (b) b.forEach(row); if (d) { row(d[1], -3); row(d[2], -2); } x += 6 * k; }
  }
  const tw = (s, k = 1) => (s.length * 6 - 1) * k;
  const ctext = (g, s, cx, y, c, k, sh) => text(g, s, Math.round(cx - tw(s, k || 1) / 2), y, c, k, sh);

  // ---------- junak: žir sa maramom
  const HP = { g: { cap: '#c9762a', capL: '#ffe08a', b: '#ffc93a', bL: '#fff6c8', bD: '#e08a1e', sc: '#8a2f6a', leaf: '#ffe08a', leafD: '#d9962a' },  n: { cap: '#8a5230', capL: '#b87842', b: '#e8b466', bL: '#ffdc98', bD: '#c08a44', sc: '#1fa5a0', leaf: '#6fae3e', leafD: '#3f7d34' },
    f: { cap: '#c43a2a', capL: '#ff7a3a', b: '#ffd98a', bL: '#fff3c4', bD: '#e39a4a', sc: '#5b2a86', leaf: '#ffb52e', leafD: '#f0702a' } };
  function legs(p, y, pose) { const c = '#5a3040';
    if (pose === 'run') { p.r(3, y, 3, 1, c); p.r(2, y - 1, 2, 1, c); p.r(10, y - 1, 3, 2, c); }
    else if (pose === 'jump') { p.r(3, y - 1, 3, 2, c); p.r(11, y - 2, 3, 2, c); }
    else { p.r(4, y, 3, 1, c); p.r(9, y, 4, 1, c); p.r(4, y - 1, 2, 1, c); p.r(10, y - 1, 2, 1, c); } }
  const small = (pose = 'idle', P = HP.n) => mk(18, 18, p => {
    legs(p, 16, pose);
    p.e(8.5, 10, 5, 5.6, P.b); p.e(7.5, 9, 3, 4, P.bL, (x, y) => y > 6 && x < 7); p.r(11, 13, 2, 1, P.bD); p.r(7, 15, 4, 1, P.bD);
    p.e(8.5, 6.5, 6.4, 4.6, P.cap, (x, y) => y < 7); for (let y = 3; y < 7; y++) for (let x = 3; x < 13; x++) if ((x + y * 2) % 4 === 0) p.r(x, y, 1, 1, P.capL);
    p.r(8, 1, 2, 2, P.cap);
    p.r(8, 8, 2, 3, '#fff'); p.r(11, 8, 2, 3, '#fff'); p.r(9, 9, 1, 2, INK); p.r(12, 9, 1, 2, INK);
    p.r(4, 12, 9, 1, P.sc); if (pose === 'idle') p.r(3, 13, 2, 2, P.sc); else { p.r(1, 11, 4, 1, P.sc); p.r(1, 12, 2, 1, P.sc); }
  });
  const big = (pose = 'idle', P = HP.n) => mk(18, 32, p => {
    legs(p, 30, pose); p.r(5, 26, 2, 3, '#5a3040'); p.r(10, 26, 2, 3, '#5a3040');
    p.e(8.5, 20, 5.6, 8, P.b); p.e(7, 19, 3, 6, P.bL, x => x < 7); p.r(6, 26, 6, 1, P.bD); p.r(12, 21, 1, 4, P.bD);
    p.e(8.5, 13.5, 7, 6, P.cap, (x, y) => y < 14); for (let y = 9; y < 14; y++) for (let x = 2; x < 15; x++) if ((x + y * 2) % 4 === 0) p.r(x, y, 1, 1, P.capL);
    p.r(8, 4, 1, 5, P.leafD); p.e(5, 4.5, 3.4, 2.2, P.leaf); p.e(12, 3.5, 3.6, 2.4, P.leaf); p.r(3, 4, 5, 1, P.leafD); p.r(9, 4, 5, 1, P.leafD);
    p.r(8, 15, 2, 4, '#fff'); p.r(11, 15, 2, 4, '#fff'); p.r(9, 16, 1, 3, INK); p.r(12, 16, 1, 3, INK);
    p.r(3, 20, 11, 2, P.sc); if (pose === 'idle') p.r(3, 22, 2, 4, P.sc); else { p.r(1, 19, 3, 2, P.sc); p.r(1, 21, 1, 1, P.sc); }
    p.r(pose === 'idle' ? 13 : 14, pose === 'jump' ? 17 : 23, 2, 2, P.b);
  });
  const duck = (P = HP.n) => mk(18, 20, p => { // čučanj
    p.r(2, 18, 5, 1, '#5a3040'); p.r(10, 18, 5, 1, '#5a3040'); p.e(8.5, 14, 6.6, 4.4, P.b); p.r(3, 13, 3, 3, P.bL); p.r(5, 17, 7, 1, P.bD);
    p.e(8.5, 10.5, 7.4, 4.6, P.cap, (x, y) => y < 11); for (let y = 7; y < 11; y++) for (let x = 2; x < 15; x++) if ((x + y * 2) % 4 === 0) p.r(x, y, 1, 1, P.capL);
    p.r(8, 4, 1, 3, P.leafD); p.e(4.5, 4, 3.6, 1.8, P.leaf); p.e(12.5, 3.6, 3.6, 1.8, P.leaf); p.r(8, 12, 2, 3, '#fff'); p.r(11, 12, 2, 3, '#fff'); p.r(9, 13, 1, 2, INK); p.r(12, 13, 1, 2, INK); p.r(3, 16, 11, 1, P.sc); p.r(1, 15, 2, 2, P.sc); });
  // ---------- protivnici
  const weevil = (f = 0) => mk(18, 18, p => { // žižak
    p.e(10.5, 10, 5.6, 5.4, '#8c3a5e'); p.e(9, 8, 3, 2.4, '#c25f86'); p.r(11, 5, 1, 9, '#5e2344'); p.r(13, 8, 1, 2, '#e88aa8'); p.r(9, 11, 1, 2, '#e88aa8');
    p.e(5, 11, 2.8, 2.8, '#5e2344'); p.r(1, 13, 3, 1, '#5e2344'); p.r(1, 14, 1, 2, '#5e2344');
    p.r(4, 9, 2, 2, '#fff'); p.r(4, 10, 1, 1, INK); p.r(4, 7, 1, 2, '#5e2344'); p.r(3, 6, 1, 1, '#ffb52e');
    [[6, 0], [10, 1], [14, 0]].forEach(([x, k]) => p.r(x - (k ^ f), 15, 2, 2, '#5a3040')); });
  const spiral = (p, x, y) => { p.e(x, y, 5.6, 5.2, '#e07a3a'); p.e(x - .6, y - .6, 4.2, 3.8, '#ffb35a'); p.e(x, y, 3, 2.8, '#b34f28'); p.e(x + .3, y + .2, 1.6, 1.5, '#ffdc98'); };
  const snail = (f = 0) => mk(20, 18, p => { p.r(3, 14, 14 + f, 2, '#9fc9b0'); p.r(2, 9, 4, 6, '#9fc9b0'); p.r(2, 5 + f, 1, 4, '#9fc9b0'); p.r(5, 5, 1, 4, '#9fc9b0'); p.r(1, 4 + f, 2, 2, '#fff'); p.r(5, 4, 2, 2, '#fff'); p.r(1, 5 + f, 1, 1, INK); p.r(5, 5, 1, 1, INK); p.r(2, 13, 3, 1, '#6d9c85'); spiral(p, 12, 9.5); });
  const shell = () => mk(16, 14, p => { spiral(p, 8, 6.5); p.r(4, 11, 8, 1, '#7a3420'); });
  const moth = (f = 0) => mk(20, 16, p => { const y = f ? 9 : 5; p.e(5, y, 4, 3.6, '#7f8fd6'); p.e(15, y, 4, 3.6, '#7f8fd6'); p.e(5, y, 1.8, 1.6, '#ffdc98'); p.e(15, y, 1.8, 1.6, '#ffdc98'); p.e(10, 8, 2.6, 5, '#d9d0ea'); p.r(8, 5, 2, 2, '#fff'); p.r(11, 5, 2, 2, '#fff'); p.r(8, 6, 1, 1, INK); p.r(11, 6, 1, 1, INK); p.r(8, 1, 1, 2, '#d9d0ea'); p.r(12, 1, 1, 2, '#d9d0ea'); });
  const hedgehog = (f = 0) => mk(20, 17, p => { // jež: bodlje gore, ne gazi se
    p.e(11.5, 10, 6.6, 5.6, '#6b5a4a'); for (let k = 0; k < 7; k++) { const x = 5 + k * 2, y = 5 - Math.round(Math.sin((k + .6) / 7 * Math.PI) * 3); p.r(x, y, 1, 5, '#f4e6c8'); p.r(x + 1, y + 2, 1, 4, '#3b2f33'); }
    for (let k = 0; k < 6; k++) p.r(8 + k * 1.6 | 0, 9 + k % 2 * 2, 1, 2, '#d9c39a'); p.e(5, 11.5, 3.6, 3, '#e8c79a'); p.r(1, 11, 2, 2, INK); p.r(4, 10, 1, 2, INK); p.r(6, 9, 2, 2, '#c08a6a'); [[5, 0], [9, 1], [13, 0], [16, 1]].forEach(([x, k]) => p.r(x - (k ^ f), 15, 2, 1, '#5a3040')); });
  const hopper = (f = 0) => mk(22, 19, p => { // skakavac: 0 sjedi, 1 se sprema, 2 u skoku
    const y = f === 1 ? 2 : 0, leg = (pts, c) => { for (let k = 0; k < pts.length - 1; k++) { const [a, b] = pts[k], [x, z] = pts[k + 1], n = Math.max(Math.abs(x - a), Math.abs(z - b)); for (let q = 0; q <= n; q++) p.r(Math.round(a + (x - a) * q / n), Math.round(b + (z - b) * q / n), 2, 2, c); } };
    p.e(11, 10 + y, 6.4, 3.4, '#6fae3e'); p.e(10, 11.6 + y, 5, 1.8, '#cfe08a'); p.r(9, 7 + y, 9, 2, '#3f7d44'); p.r(11, 6 + y, 6, 1, '#3f7d44');
    p.e(4.6, 8.6 + y, 3.1, 3, '#8cc84e'); p.r(3, 7 + y, 3, 3, '#fff'); p.r(3, 8 + y, 1, 2, INK); p.r(2, 11 + y, 3, 1, '#3f7d44'); p.r(4, 3 + y, 1, 3, '#3f7d44'); p.r(2, 2 + y, 2, 1, '#3f7d44'); p.r(6, 4 + y, 1, 2, '#3f7d44');
    if (f === 2) { leg([[13, 10], [18, 13], [19, 16]], '#4f9440'); p.r(7, 13, 1, 3, '#3f7d44'); p.r(10, 13, 1, 3, '#3f7d44'); } else { leg([[13, 11 + y], [16, 4 + y * 2], [17, 15]], '#4f9440'); p.r(16, 16, 4, 1, '#3f7d44'); p.r(6, 13 + (y >> 1), 1, 4 - (y >> 1), '#3f7d44'); p.r(10, 13 + (y >> 1), 1, 4 - (y >> 1), '#3f7d44'); } });
  const mole = (f = 0) => mk(20, 20, p => { // krtica: 0 gleda, 1 u skoku sa raširenim šapama
    p.e(10, 11, 6.4, 7, '#7a5564'); p.e(9, 13, 4.2, 4.6, '#b98f86'); p.e(8, 6, 2, 1.6, '#96707e'); p.r(6, 8, 2, 1, INK); p.r(11, 8, 2, 1, INK); p.e(9.5, 10.5, 2.2, 1.8, '#ff9aa2'); p.r(8, 13, 2, 2, '#fff'); p.r(10, 13, 1, 2, '#fff');
    const y = f ? 4 : 11; [[1, 0], [15, 1]].forEach(([x, k]) => { p.r(x, y, 4, 4, '#ffc2b0'); [0, 2].forEach(q => p.r(x + q + k, f ? y - 1 : y + 4, 1, 2, '#fff4dc')); }); });
  const spider = (f = 0) => mk(22, 18, p => { // pauk: visi na niti
    [[3, 5], [2, 9], [3, 13]].forEach(([x, y], k) => { const q = (k + f) % 2; p.r(x + 1, y - q, 5, 1, '#3a2148'); p.r(x, y - q, 1, 3, '#3a2148'); p.r(16, y - q, 5, 1, '#3a2148'); p.r(20, y - q, 1, 3, '#3a2148'); });
    p.e(11, 7, 5.6, 5, '#6a3f86'); p.e(9.6, 5.4, 2.6, 1.8, '#9a6ab6'); p.r(9, 8, 4, 1, '#ffb52e'); p.r(10, 9, 2, 1, '#ffb52e'); p.e(11, 13, 3.8, 3, '#4d2a63'); p.r(8, 12, 2, 2, '#fff'); p.r(12, 12, 2, 2, '#fff'); p.r(9, 13, 1, 1, INK); p.r(12, 13, 1, 1, INK); });
  const hare = (f = 0) => mk(20, 25, p => { // zec: 0 stoji, 1 zamahuje šapom
    const d = f ? 1 : 0; p.r(8, 1 + d, 3, 9, '#e6eef8'); p.r(13, 2 + d, 3, 8, '#e6eef8'); p.r(9, 3 + d, 1, 6, '#ff9aa2'); p.r(14, 4 + d, 1, 5, '#ff9aa2'); p.e(11.5, 18, 5.4, 5.4, '#e6eef8'); p.e(12, 20, 3.2, 3, '#ffffff'); p.e(10, 11.5 + d, 4.6, 4, '#f7fbff'); p.r(7, 10 + d, 2, 3, INK); p.r(5, 12 + d, 2, 1, '#ff9aa2'); p.r(7, 15 + d, 9, 2, '#d9622b'); p.r(14, 17, 2, 4, '#d9622b');
    if (f) { p.r(2, 16, 5, 3, '#f7fbff'); } else p.r(6, 18, 3, 3, '#f7fbff'); p.r(6, 23, 5, 1, '#c3d3ea'); p.r(12, 23, 5, 1, '#c3d3ea'); p.e(17, 20, 1.8, 1.8, '#ffffff'); });
  const slab = () => mk(34, 11, p => { p.r(1, 1, 32, 8, '#9a6f8c'); p.r(1, 1, 32, 2, '#c79ab0'); p.r(1, 7, 32, 2, '#6d4a68'); [[7, 3, 1, 3], [8, 5, 3, 1], [19, 2, 1, 3], [20, 4, 1, 3], [27, 4, 3, 1]].forEach(([x, y, w, h]) => p.r(x, y, w, h, INK)); });
  // skriveni crtež: smotan pergament, i mali znak za traku i izbor nivoa
  const scroll = () => mk(18, 18, p => { p.r(3, 3, 12, 12, '#f1dcae'); p.r(2, 2, 14, 3, '#d9b77a'); p.r(2, 13, 14, 3, '#d9b77a'); p.r(2, 4, 14, 1, '#a9824c'); p.r(2, 13, 14, 1, '#a9824c'); p.r(6, 7, 2, 2, '#d9622b'); p.r(10, 6, 2, 4, '#1fa5a0'); p.r(5, 10, 8, 1, '#8b5542'); });
  const miniS = (on = true) => mk(10, 11, p => { const [a, b] = on ? ['#f1dcae', '#d9b77a'] : ['#54384f', '#6a5560']; p.r(2, 2, 6, 7, a); p.r(1, 1, 8, 2, b); p.r(1, 8, 8, 2, b); if (on) { p.r(3, 4, 1, 2, '#d9622b'); p.r(5, 4, 2, 2, '#1fa5a0'); } });
  const queen = (f = 0, look = 'ok') => mk(52, 44, p => { // kraljica žižaka
    [[14, 0], [22, 1], [31, 0], [40, 1]].forEach(([x, k]) => { p.r(x, 35, 4, 5 - (k ^ f) * 2, '#3d1833'); p.r(x - 2, 39 - (k ^ f) * 2, 5, 3, '#3d1833'); });
    p.e(31, 24, 18, 14, '#6d2450'); p.e(28, 19, 11, 7, '#a8446f'); p.e(25, 16, 5, 3, '#e08aa8'); p.r(32, 10, 2, 27, '#3d1833'); [[24, 28], [38, 17], [41, 27], [29, 33]].forEach(([x, y]) => { p.e(x, y, 2.6, 2.4, '#ffb52e'); p.r(x - 1, y - 1, 1, 1, '#fff0b0'); });
    p.e(14, 25, 8, 8, '#4d1c3d'); p.r(3, 28, 7, 4, '#4d1c3d'); p.r(2, 30, 4, 6, '#4d1c3d'); p.r(1, 35, 5, 2, '#d9622b'); p.r(9, 31, 6, 2, '#7a3560');
    if (look === 'stun') { p.r(9, 21, 1, 1, '#fff'); [[9, 21], [11, 23], [11, 21], [9, 23], [10, 22], [15, 21], [17, 23], [17, 21], [15, 23], [16, 22]].forEach(([x, y]) => p.r(x, y, 1, 1, '#fff4dc')); }
    else { p.r(9, 21, 4, 4, '#fff'); p.r(15, 21, 4, 4, '#fff'); p.r(9, 23, 2, 2, INK); p.r(15, 23, 2, 2, INK); p.r(8, 19, 5, 2, '#3d1833'); p.r(15, 20, 5, 1, '#3d1833'); }
    p.r(8, 14, 13, 4, '#ffb52e'); p.r(8, 10, 2, 4, '#ffb52e'); p.r(13, 8, 3, 6, '#ffb52e'); p.r(19, 10, 2, 4, '#ffb52e'); p.r(8, 17, 13, 1, '#b85a14'); p.r(13, 14, 3, 2, '#1fa5a0'); });
  // ---------- predmeti
  const gold = () => mk(16, 18, p => { p.e(8, 10, 4.6, 5.6, '#ffc93a'); p.e(6.6, 9.4, 2, 3.6, '#fff6c8'); p.r(10, 12, 2, 2, '#ef8a1e'); p.r(7, 15, 3, 1, '#ef8a1e'); p.e(8, 6.5, 6, 4, '#d9622b', (x, y) => y < 7); for (let x = 3; x < 13; x += 3) p.r(x, 5, 1, 1, '#ffb52e'); p.r(7, 1, 2, 2, '#d9622b'); p.r(6, 9, 1, 2, INK); p.r(9, 9, 1, 2, INK); });
  // medalje: vrsta 0 štit (bez udarca), 1 ćilibar, 2 sat; metal 0 prazna, 1 bronza, 2 srebro, 3 zlato
  const METAL = [['#54384f', '#6a5560', '#3b2439'], ['#c9743a', '#f5b27a', '#7a3a1e'], ['#aebccb', '#f4f8ff', '#5d6b80'], ['#ffc93a', '#fff6c8', '#a8621a']];
  const sign = (p, k, x, y, c) => { if (k === 0) { p.r(x, y, 5, 3, c); p.r(x + 1, y + 3, 3, 1, c); p.r(x + 2, y + 4, 1, 1, c); } else if (k === 1) { p.r(x + 2, y, 1, 5, c); p.r(x + 1, y + 1, 3, 3, c); p.r(x, y + 2, 5, 1, c); } else { p.r(x + 2, y, 1, 3, c); p.r(x + 2, y + 2, 3, 1, c); } };
  const medal = (k, m) => mk(20, 24, p => { const [a, l, d] = METAL[m]; if (m) { p.r(5, 1, 4, 7, '#1fa5a0'); p.r(11, 1, 4, 7, '#d9622b'); p.r(8, 5, 4, 3, '#a03c2c'); } p.e(10, 14, 8, 8, a); p.e(9, 12.5, 6, 5.6, l); p.e(10, 14, 6, 6, a);
    if (k === 0) { p.r(6, 10, 8, 5, d); p.r(7, 15, 6, 2, d); p.r(9, 17, 2, 1, d); p.r(7, 11, 3, 3, l); } else if (k === 1) { for (let i = 0; i < 4; i++) { p.r(9 - i, 10 + i, 2 + i * 2, 1, d); p.r(9 - i, 17 - i, 2 + i * 2, 1, d); } p.r(8, 12, 2, 2, l); } else { p.e(10, 14, 4.4, 4.4, d); p.e(10, 14, 3.4, 3.4, l); p.r(10, 11, 1, 4, d); p.r(10, 14, 3, 1, d); } });
  const medalS = (k, m) => mk(11, 11, p => { const [a, l, d] = METAL[m]; p.e(5.5, 5.5, 4.5, 4.5, a); if (m) p.r(3, 1, 3, 1, l); sign(p, k, 3, 3, m ? d : '#3b2439'); });
  const mini = (on = true) => mk(10, 11, p => { const c = on ? '#d9622b' : '#6a5560', b = on ? '#ffc93a' : '#54384f'; p.r(4, 1, 2, 1, c); p.r(2, 2, 6, 1, c); p.r(1, 3, 8, 1, c); p.r(2, 4, 6, 3, b); p.r(3, 7, 4, 1, b); p.r(4, 8, 2, 1, b); if (on) p.r(3, 4, 1, 3, '#fff6c8'); });
  const amber = () => mk(12, 14, p => { for (let y = 1; y < 13; y++) { const w = y < 4 ? y + 1 : y > 9 ? 14 - y : 5; p.r(6 - w, y, w * 2, 1, y < 7 ? '#ffb52e' : '#ef8a1e'); } p.r(3, 4, 2, 4, '#fff0b0'); p.r(7, 8, 2, 2, '#b85a14'); });
  const drop = () => mk(16, 18, p => { p.r(7, 1, 2, 2, '#8fe3ea'); p.r(6, 3, 4, 2, '#5cc9da'); p.e(8, 10, 5.6, 5.8, '#3aa9cc'); p.e(7, 9, 3, 3.6, '#8fe3ea'); p.r(5, 7, 2, 3, '#fff'); p.r(7, 11, 1, 2, INK); p.r(10, 11, 1, 2, INK); });
  const ember = () => mk(16, 18, p => { p.e(8, 11, 5.4, 5, '#d8402a'); p.r(6, 3, 3, 5, '#d8402a'); p.r(7, 1, 1, 3, '#d8402a'); p.r(11, 5, 2, 4, '#d8402a'); p.e(8, 12, 3.6, 3.6, '#ff9a2e'); p.r(7, 6, 2, 4, '#ff9a2e'); p.e(8, 13, 2, 2, '#fff3a8'); });
  const clover = () => mk(16, 18, p => { [[5, 5], [11, 5], [5, 10], [11, 10]].forEach(([x, y]) => { p.e(x, y, 3, 2.8, '#4fae5a'); p.r(x - 1, y - 1, 1, 1, '#b8eea0'); }); p.r(8, 11, 1, 5, '#2f7a44'); });
  const spark = () => mk(10, 10, p => { p.e(5, 5, 3.4, 3.4, '#ff7a2a'); p.e(5, 5, 1.8, 1.8, '#fff3a8'); }, '#a02a1e');
  // ---------- pločice 16x16
  const T = {
    livada: { top: '#79ad45', topL: '#b4d566', a: '#8b5542', b: '#6b3d38', c: '#ab7253' },
    krosnje: { top: '#d9622b', topL: '#ffab45', a: '#a03c2c', b: '#7a2a2c', c: '#c4502c' },
    podzemlje: { top: '#5b8f9c', topL: '#97d2cd', a: '#403a6b', b: '#2c2750', c: '#5a5390' },
    zima: { top: '#e3eef7', topL: '#ffffff', a: '#5d6a94', b: '#454f78', c: '#7f8dba' },
    tvrdjava: { top: '#8d6a86', topL: '#c79ab0', a: '#54384f', b: '#3b2439', c: '#6e4c67' } };
  const ground = (th, top) => mk(16, 16, p => { const c = T[th]; p.r(0, 0, 16, 16, c.a);
    if (th === 'tvrdjava' || th === 'podzemlje') { p.r(0, 7, 16, 1, c.b); p.r(0, 15, 16, 1, c.b); p.r(10, 0, 1, 7, c.b); p.r(4, 8, 1, 7, c.b); p.r(0, 0, 10, 1, c.c); p.r(5, 8, 11, 1, c.c); }
    else { [[2, 7], [10, 9], [6, 12], [13, 13], [1, 14]].forEach(([x, y]) => { p.r(x, y, 3, 2, c.b); p.r(x, y, 2, 1, c.c); }); }
    if (top) { p.r(0, 0, 16, 4, c.top); p.r(0, 0, 16, 1, c.topL); for (let x = 0; x < 16; x += 4) { p.r(x, 4, 3, 1, c.top); p.r(x + 1, 5, 1, 1, c.top); p.r(x + 2, 1, 1, 1, c.topL); } } }, null);
  const ice = () => mk(16, 16, p => { p.r(0, 0, 16, 16, '#3f7fae'); p.r(0, 0, 16, 15, '#8fd0ea'); p.r(0, 0, 16, 2, '#f2fdff'); p.r(0, 2, 1, 13, '#c4ecf8'); p.r(15, 2, 1, 14, '#5aa5cc'); for (let k = 0; k < 5; k++) { p.r(3 + k, 9 - k, 2, 1, '#e2f8ff'); p.r(8 + k, 12 - k, 2, 1, '#c4ecf8'); } }, null);
  const icicle = () => mk(12, 18, p => { for (let k = 0; k < 15; k++) { const w = Math.max(1, Math.round(8 - k * .5)); p.r(6 - (w >> 1), 1 + k, w, 1, '#a9def2'); p.r(6 - (w >> 1), 1 + k, Math.max(1, w >> 2), 1, '#f2fdff'); } p.r(2, 1, 8, 2, '#f2fdff'); }, '#2f5f8f');
  const snowball = () => mk(12, 12, p => { p.e(6, 6, 4.6, 4.6, '#c9dced'); p.e(5.4, 5.2, 3.4, 3.2, '#ffffff'); p.r(7, 8, 2, 1, '#94aecb'); });
  // ledena sova: okrenuta licem; krila gore, dolje, sklopljena ili raširena po snijegu
  // warm: otopljena sova, čuvarica hrasta
  const owl = (f = 0, look = 'fly', warm = false) => mk(68, 46, p => { const [wing, w2, body, belly, face] = warm ? ['#b07a48', '#7a4e34', '#e6c08a', '#f6dcaa', '#fff0cf'] : ['#cbdced', '#8ea8c9', '#f3f8fd', '#dce8f4', '#c4d6ea'];
    const L = look === 'dive' ? [[21, 14, 5, 12]] : look === 'stun' ? [[13, 37, 12, 4]] : f ? [[13, 29, 12, 7], [7, 34, 6, 5]] : [[13, 14, 12, 7], [7, 9, 6, 5]];
    L.forEach(([x, y, a, b]) => { p.e(x, y, a, b, wing); p.e(68 - x, y, a, b, wing); p.e(x - 1, y + b * .45, a * .8, b * .4, w2); p.e(69 - x, y + b * .45, a * .8, b * .4, w2); });
    p.e(34, 26, 14, 16, body); p.e(34, 34, 9, 7, belly); for (let y = 0; y < 3; y++) for (let x = 0; x < 4 - y % 2; x++) { p.r(26 + x * 5 + y % 2 * 2, 29 + y * 4, 2, 1, w2); p.r(27 + x * 5 + y % 2 * 2, 30 + y * 4, 1, 1, w2); }
    for (let k = 0; k < 6; k++) { p.r(22 + k, 6 + k, 3, 2, body); p.r(43 - k, 6 + k, 3, 2, body); } p.e(27.5, 18, 7, 6.6, face); p.e(40.5, 18, 7, 6.6, face);
    if (!warm) [[31, 3, 5], [34, 1, 7], [37, 3, 5]].forEach(([x, y, h]) => { p.r(x - 1, y + 2, 3, h, '#5cc9da'); p.r(x, y, 1, 3, '#c8fff0'); });
    if (look === 'stun') [[24, 15], [37, 15]].forEach(([x, y]) => { for (let k = 0; k < 6; k++) { p.r(x + k, y + k, 1, 1, INK); p.r(x + 5 - k, y + k, 1, 1, INK); } });
    else { p.e(28, 18, 4.6, 4.6, '#ffb52e'); p.e(40, 18, 4.6, 4.6, '#ffb52e'); p.r(27, look === 'dive' ? 18 : 16, 3, 4, INK); p.r(39, look === 'dive' ? 18 : 16, 3, 4, INK); p.r(22, 13, 5, 2, w2); p.r(27, 14, 4, 2, w2); p.r(41, 13, 5, 2, w2); p.r(37, 14, 4, 2, w2); }
    p.r(33, 20, 3, 3, '#d9622b'); p.r(34, 23, 1, 2, '#d9622b'); if (look !== 'fly' || f) { p.r(27, 42, 4, 2, '#d9622b'); p.r(37, 42, 4, 2, '#d9622b'); } });
  const gate = () => mk(16, 16, p => { p.r(0, 0, 16, 16, '#241326'); [1, 7, 13].forEach(x => { p.r(x - 1, 0, 4, 16, INK); p.r(x, 0, 2, 16, '#c79ab0'); p.r(x + 1, 0, 1, 16, '#8d6a86'); }); p.r(0, 6, 16, 4, INK); p.r(0, 7, 16, 2, '#8d6a86'); }, null);
  const basket = used => mk(16, 16, p => { // korpa iznenađenja
    const a = used ? '#6a5560' : '#2b8f92', b = used ? '#574450' : '#1b6670', l = used ? '#806a75' : '#63c7bd'; p.r(0, 0, 16, 16, INK); p.r(1, 1, 14, 14, a);
    for (let y = 1; y < 15; y += 3) for (let x = 1; x < 15; x++) if (((x >> 1) + (y / 3 | 0)) % 2) { p.r(x, y, 1, 2, b); }
    p.r(1, 1, 14, 2, l); p.r(1, 13, 14, 2, b);
    if (!used) { for (let i = 0; i < 5; i++) { p.r(8 - i - 1, 3 + i, i * 2 + 2, 1, '#ffb52e'); p.r(8 - i - 1, 12 - i, i * 2 + 2, 1, '#ef8a1e'); } p.r(6, 6, 2, 2, '#fff0b0'); } }, null);
  const logs = cold => mk(16, 16, p => { const a = cold ? '#6a659c' : '#b0703e', r1 = cold ? '#a7a3d6' : '#f0c07c', r2 = cold ? '#7f7ab4' : '#cf9150'; p.r(0, 0, 16, 16, INK);
    [[4, 4], [12, 4], [4, 12], [12, 12]].forEach(([x, y]) => { p.e(x, y, 4, 4, a); p.e(x, y, 3, 3, r1); p.e(x, y, 2, 2, r2); p.r(x - 1, y - 1, 1, 1, r1); }); }, null);
  // ---------- crtanje na platno
  const D = {
    stump(g, x, y, h, c = ['#7b4a3c', '#9d6448', '#54303a', '#f0c07c', '#cf9150']) { const p = tools(g); // šuplje deblo
      p.r(x + 1, y + 8, 30, h - 8, INK); p.r(x + 2, y + 8, 28, h - 8, c[0]); for (let i = 0; i < 28; i += 5) { p.r(x + 3 + i, y + 9, 2, h - 9, c[1]); p.r(x + 5 + i, y + 12 + i % 4 * 2, 1, Math.max(2, h - 18), c[2]); }
      p.e(x + 16, y + 6, 16, 6, INK); p.e(x + 16, y + 6, 15, 5, c[3]); p.e(x + 16, y + 6, 12, 3.6, c[4]); p.e(x + 16, y + 6.4, 10, 2.8, INK);
      p.e(x + 29, y + 17, 4, 2.4, '#6fae3e'); },
    cloud(g, x, y, a, b) { const p = tools(g); p.e(x + 10, y + 8, 9, 5, b); p.e(x + 24, y + 7, 12, 7, b); p.e(x + 38, y + 9, 9, 4, b); p.e(x + 10, y + 7, 8, 4, a); p.e(x + 23, y + 5.5, 11, 5.5, a); p.e(x + 38, y + 8, 8, 3, a); },
    hill(g, cx, base, w, h, c, l) { const p = tools(g); p.e(cx, base, w, h, c, (x, y) => y < base); p.e(cx - w * .25, base, w * .6, h * .88, l, (x, y) => y < base && (x + y) % 2 === 0); },
    bush(g, x, y) { const p = tools(g); [[8, 8, 8, 7], [20, 6, 10, 9], [32, 9, 8, 6]].forEach(([a, b, c, d]) => p.e(x + a, y + b, c, d, '#3f7d44', (q, r) => r < y + 13)); [[7, 7, 5, 4], [19, 4, 7, 5], [31, 8, 5, 3]].forEach(([a, b, c, d]) => p.e(x + a, y + b, c, d, '#6fae3e', (q, r) => r < y + 13)); [[12, 7], [24, 8], [30, 6]].forEach(([a, b]) => p.r(x + a, y + b, 2, 2, '#d8402a')); },
    tree(g, x, base, h, c1, c2) { const p = tools(g); p.r(x - 2, base - h, 5, h, '#6b4a55'); p.e(x, base - h, 14, 13, c1); p.e(x - 3, base - h - 3, 8, 7, c2); },
    sky(g, cs, y0 = 0, y1 = 240) { const n = cs.length, H = (y1 - y0) / n; cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, y0 + i * H, 256, H + 1); if (i) for (let k = 0; k < 4; k++) for (let x = (k % 2) * 2; x < 256; x += k < 2 ? 4 : 2) if (k < 3) g.fillRect(x + (k === 2 ? 1 : 0), Math.round(y0 + i * H) - (4 - k) * 2 + 1, 1, 1); }); },
    post(g, x, top, base, lamp) { const p = tools(g); // stub sa fenjerom
      p.r(x - 1, top, 4, base - top, INK); p.r(x, top, 2, base - top, '#b87842'); for (let y = top + 6; y < base; y += 12) p.r(x - 1, y, 4, 2, '#ffdc98');
      p.r(x - 2, top - 2, 22, 3, INK); p.r(x - 1, top - 1, 20, 1, '#b87842'); p.r(x + 16, top + 1, 1, lamp - top, '#d9b58a');
      p.e(x + 16.5, lamp + 7, 14, 14, 'rgba(255,214,110,.28)'); p.r(x + 11, lamp, 12, 15, INK); p.r(x + 12, lamp + 3, 10, 9, '#ffb52e'); p.r(x + 14, lamp + 4, 6, 7, '#fff3a8'); p.r(x + 14, lamp + 1, 6, 1, '#c43a2a'); },
    home(g, x, base) { const p = tools(g); // kuća u hrastu
      p.r(x + 12, base - 60, 48, 60, INK); p.r(x + 13, base - 60, 46, 60, '#8b5542'); for (let i = 0; i < 46; i += 7) p.r(x + 15 + i, base - 54, 2, 54, i % 14 ? '#6b3d38' : '#ab7253');
      p.r(x + 4, base - 6, 64, 6, '#6b3d38');
      [[14, -52, -14, 3], [54, -56, 16, 3]].forEach(([q, b, dx, th]) => { for (let k = 0; k < 16; k++) p.r(x + q + Math.round(dx * k / 16), base + b - k, th + 2, 3, '#6b3d38'); });
      const L = [[38, -84, 32, 18], [2, -78, 13, 11], [16, -66, 14, 10], [20, -92, 16, 12], [38, -72, 15, 10], [42, -104, 17, 11], [58, -66, 13, 9], [62, -90, 16, 12], [76, -76, 11, 10]];
      L.forEach(([q, b, c, d]) => p.e(x + q, base + b, c + 1, d + 1, INK)); L.forEach(([q, b, c, d]) => p.e(x + q, base + b, c, d, '#b0522c'));
      L.forEach(([q, b, c, d], n) => { p.e(x + q - 1, base + b - 2, c - 3, d - 3, n % 2 ? '#c9782e' : '#d08c34'); for (let k = 0; k < c * 6; k += 3) { const z = k * 2.4; p.r(x + q + Math.round(Math.cos(z) * c * .92), base + b + Math.round(Math.sin(z) * d * .92), 2, 2, k % 2 ? '#c9782e' : '#d08c34'); } for (let k = 0; k < 14; k++) { const u = (k * 7 + n * 5) % (c * 2 - 6) - c + 3, v = (k * 5 + n * 3) % (d * 2 - 6) - d + 3; p.r(x + q + u, base + b + v, 3, 1, k % 3 ? '#8f3f28' : '#e8b04a'); p.r(x + q + u + 1, base + b + v + 1, 1, 1, k % 3 ? '#8f3f28' : '#e8b04a'); } });
      p.e(x + 36, base - 14, 10, 15, INK, (a, b) => b < base); p.e(x + 36, base - 13, 8, 13, '#ffcf6a', (a, b) => b < base); p.r(x + 36, base - 25, 1, 25, INK);
      [[20, -44], [44, -44]].forEach(([a, b]) => { p.e(x + a + 4, base + b + 4, 6, 6, INK); p.e(x + a + 4, base + b + 4, 4.6, 4.6, '#ffe08a'); p.r(x + a + 4, base + b, 1, 9, INK); }); }
  };
  return { INK, T, HP, cv, tools, mk, text, ctext, tw, small, big, duck, weevil, snail, shell, moth, hedgehog, hopper, mole, spider, hare, slab, scroll, miniS, queen, gold, mini, medal, medalS, amber, drop, ember, clover, spark, ground, ice, icicle, snowball, owl, gate, basket, logs, D };
})();
