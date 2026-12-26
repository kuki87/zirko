/* =====================================================================
   5. ZVUK: efekti i originalna muzika kroz Web Audio
   Melodija: nota po koraku, "-" produžava, "." pauza.
   ===================================================================== */
const AUDIO = (() => {
  let ac, out, mus, efx, noise, song = null, pos = 0, next = 0, fast = 1, muted = false, vm = 8, vf = 8; // jačina 0 do 10; 8 je omjer iz ranijih verzija
  const vol = v => (v / 8) ** 1.5;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const seq = s => { const o = []; let last = null; s.trim().split(/[\s|]+/).forEach((t, i) => { if (t === '-') { if (last) last.n++; } else if (t === '.') last = null; else { last = { f: hz(t), n: 1 }; o[i] = last; } o.length = i + 1; }); return o; };
  const S = (step, lead, harm, bass, hat, w = 'square') => ({ step, w, lead: seq(lead), harm: seq(harm), bass: seq(bass), hat });
  const SONGS = {
    livada: S(.165,
      `D5 - A4 B4 D5 - F#5 E5 | E5 - B4 D5 A4 - - . | G4 - B4 D5 E5 - D5 B4 | A4 B4 D5 F#4 A4 - - . |
       B4 - D5 F#5 A5 - F#5 D5 | G5 - F#5 D5 E5 - - . | G4 B4 E5 - D5 - B4 A4 | F#4 - A4 - D5 - - .`,
      `F#4 - - - A4 - - - | G4 - - - F#4 - - - | D4 - - - G4 - - - | F#4 - - - E4 - - - | F#4 - - - D5 - - - | B4 - - - G4 - - - | E4 - - - G4 - - - | D4 - - - F#4 - - -`,
      `D3 . A3 . D3 . A3 . | E3 . B3 . D3 . A3 . | G2 . D3 . G2 . D3 . | A2 . E3 . A2 . E3 . | B2 . F#3 . B2 . F#3 . | G2 . D3 . E3 . B2 . | E3 . B2 . G2 . D3 . | A2 . E3 . D3 . A2 .`, 'x.o.x.oo'),
    podzemlje: S(.21,
      `A4 - - E5 - - D5 - | - . C5 - B4 - - . | F4 - - C5 - - B4 - | - . G#4 - A4 - - . | A4 - - E5 - - F5 - | - . E5 - C5 - - . | D5 - - A4 - - B4 - | - . . . . . . .`,
      `. . C4 . . . C4 . | . . E4 . . . D4 . | . . A3 . . . A3 . | . . B3 . . . C4 . | . . C4 . . . D4 . | . . C4 . . . E4 . | . . F4 . . . D4 . | . . E4 . . . G#4 .`,
      `A2 - - - - - - . | E2 - - - - - - . | F2 - - - - - - . | E2 - - - A2 - - . | A2 - - - D3 - - . | C3 - - - A2 - - . | D3 - - - F2 - - . | E2 - - - E3 - - .`, 'x.....o.', 'triangle'),
    krosnje: S(.18,
      `A4 - C5 F5 - E5 | C5 - A4 G4 - - | A4 - B4 D5 - B4 | G4 - B4 C5 - - | F5 - E5 C5 - A4 | D5 - C5 A4 - G4 | A4 C5 D5 E5 - C5 | F4 - - F5 - .`,
      `. F4 A4 . F4 A4 | . E4 A4 . E4 G4 | . D4 G4 . D4 G4 | . E4 G4 . E4 G4 | . F4 A4 . F4 A4 | . D4 A4 . D4 A4 | . C4 G4 . C4 G4 | . A3 F4 . A3 C4`,
      `F2 - - F3 - - | A2 - - E3 - - | G2 - - D3 - - | C3 - - G2 - - | F2 - - C3 - - | D3 - - A2 - - | C3 - - G2 - - | F2 - - C3 - -`, 'x.ox.o'),
    tvrdjava: S(.135,
      `E4 . E4 F4 - . G4 . | F4 - E4 . B3 - - . | E4 . G4 A4 - . Bb4 . | A4 - G4 . E4 - - . | B4 . B4 C5 - . B4 . | A4 - F4 . A4 - - . | G4 . F4 E4 - . F4 . | D#4 - F#4 . E4 - - .`,
      `B3 . . . C4 . . . | A3 . . . G3 . . . | B3 . . . E4 . . . | D4 . . . B3 . . . | G4 . . . G4 . . . | F4 . . . C4 . . . | E4 . . . C4 . . . | B3 . . . B3 . . .`,
      `E2 E2 . E2 F2 . E2 . | F2 F2 . F2 E2 . B2 . | E2 E2 . E2 G2 . E2 . | D3 D3 . D3 E2 . B2 . | E2 E2 . E2 G2 . E2 . | F2 F2 . F2 A2 . F2 . | C3 C3 . C3 A2 . A2 . | B2 B2 . B2 E2 . E2 .`, 'x.oxx.o.'),
    zima: S(.2,
      `E5 - B4 - G4 - B4 - | A4 - C5 - E5 - - . | D5 - A4 - F#4 - A4 - | G4 - B4 - D5 - - . | E5 - G5 - F#5 - E5 - | C5 - E5 - D5 - B4 - | A4 - B4 C5 B4 - A4 - | F#4 - D#5 - E5 - - .`,
      `. G4 . E4 . G4 . E4 | . E4 . C4 . E4 . A4 | . F#4 . D4 . F#4 . D4 | . D4 . B3 . G4 . B3 | . G4 . B4 . G4 . B4 | . E4 . G4 . F#4 . D4 | . C4 . E4 . E4 . C4 | . A3 . F#4 . G4 . B3`,
      `E3 - - - B2 - - . | A2 - - - E3 - - . | D3 - - - A2 - - . | G2 - - - D3 - - . | E3 - - - B2 - - . | C3 - - - G2 - - . | A2 - - - E2 - - . | B2 - - - E2 - - .`, 'o...o.o.', 'triangle'),
    sova: S(.14,
      `B4 . - F5 - . E5 . | D5 - C5 . B4 - - . | B4 . D5 . G#5 - F5 . | E5 - D5 . F5 - - . | A5 - G#5 . F5 . D5 . | E5 - C5 . B4 - - . | C5 . B4 . Bb4 . A4 . | G#4 - B4 . E5 - - .`,
      `E4 . . . E4 . . . | F4 . . . F4 . . . | E4 . . . E4 . . . | A4 . . . G#4 . . . | D4 . . . D4 . . . | E4 . . . E4 . . . | F4 . . . F4 . . . | E4 . . . G#4 . . .`,
      `E2 . E3 E2 . B2 . E2 | F2 . F3 F2 . C3 . F2 | E2 . E3 E2 . B2 . E2 | A2 . A3 A2 . E3 . A2 | D3 . D3 D3 . A2 . D3 | E2 . E3 E2 . B2 . E2 | F2 . F3 F2 . C3 . F2 | E2 . E3 E2 . G#2 . B2`, 'x.o.xxo.'),
    boss: S(.125,
      `D4 . F4 . Ab4 - G4 . | F4 . D4 . C#4 - - . | D4 . F4 . B4 - Bb4 . | A4 - Ab4 . F4 - - . | D5 - C5 . Ab4 . F4 . | G4 - F4 . D4 - - . | Bb4 . A4 . Ab4 . G4 . | F#4 - C#4 . D4 - - .`,
      `A3 . . A3 . . A3 . | Ab3 . . Ab3 . . Ab3 . | A3 . . A3 . . A3 . | F3 . . F3 . . F3 . | F4 . . F4 . . F4 . | D4 . . D4 . . B3 . | G3 . . G3 . . G3 . | A3 . . A3 . . A3 .`,
      `D2 D2 D3 D2 . D2 F2 . | Ab2 Ab2 . Ab2 C#3 . A2 . | D2 D2 D3 D2 . D2 G2 . | F2 F2 . F2 C#3 . A2 . | Bb2 Bb2 . Bb2 F2 . F2 . | G2 G2 . G2 D2 . D2 . | Eb2 Eb2 . Eb2 G2 . G2 . | A2 A2 . A2 D2 . D2 .`, 'x.xox.xo', 'sawtooth'),
    meni: S(.23,
      `F#4 - A4 - D5 - - - | C#5 - A4 - E4 - - - | G4 - B4 - E5 - D5 - | A4 - - - . . . . | B4 - D5 - F#5 - E5 - | D5 - B4 - G4 - - - | A4 - G4 - E4 - F#4 - | D4 - - - . . . .`,
      `. D4 . F#4 . D4 . F#4 | . C#4 . E4 . C#4 . E4 | . B3 . E4 . B3 . E4 | . C#4 . E4 . G4 . E4 | . D4 . F#4 . D4 . F#4 | . B3 . D4 . B3 . D4 | . C#4 . E4 . C#4 . E4 | . A3 . D4 . F#4 . A4`,
      `D3 - - - - - - . | A2 - - - - - - . | E3 - - - - - - . | A2 - - - - - - . | B2 - - - - - - . | G2 - - - - - - . | A2 - - - - - - . | D3 - - - - - - .`, '........', 'triangle')
  };
  function init() { if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ac = new C(); } catch (e) { return; }
    out = ac.createGain(); out.gain.value = muted ? 0 : .5; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5 * vol(vm); mus.connect(out); efx = ac.createGain(); efx.gain.value = vol(vf); efx.connect(out);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { if (i % 3 === 0) v = Math.random() * 2 - 1; d[i] = v; } next = ac.currentTime + .1; }
  function tone(type, f0, f1, t, len, vol, dest = efx) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + len * .55); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(dest); o.start(t); o.stop(t + len + .02); }
  function hiss(t, len, vol, freq, dest = efx) { const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = freq > 3000 ? 'highpass' : 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, t + len); s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * .5, len + .02); }
  const run = (notes, d, type = 'square', v = .16) => t => notes.split(' ').forEach((n, i) => n !== '.' && tone(type, hz(n), hz(n), t + i * d, d * 1.15, v));
  const FX = {
    dig: t => { hiss(t, .4, .16, 420); tone('triangle', 70, 90, t, .4, .22); }, pop: t => { tone('square', 180, 560, t, .1, .13); hiss(t, .1, .2, 900); }, toss: t => { tone('triangle', 300, 520, t, .12, .22); hiss(t + .04, .12, .1, 2600); }, crumble: t => { hiss(t, .35, .28, 600); tone('triangle', 120, 40, t, .35, .3); }, hop: t => { tone('square', 620, 980, t, .05, .06); tone('square', 520, 860, t + .05, .05, .05); }, jump: t => tone('square', 210, 520, t, .16, .13), stomp: t => { tone('triangle', 420, 90, t, .13, .4); hiss(t, .05, .12, 2000); }, kick: t => tone('square', 160, 640, t, .08, .16),
    coin: t => { tone('triangle', 1174, 1174, t, .05, .3); tone('triangle', 1480, 1480, t + .045, .05, .3); tone('triangle', 1760, 1760, t + .09, .16, .3); },
    medal: run('A5 E6', .06, 'triangle', .32), nomedal: t => tone('triangle', 160, 130, t, .08, .2),
    gold: run('F#5 A5 C#6 E6 . F#6', .07, 'triangle', .32), boss: t => { tone('sawtooth', 70, 150, t, .5, .22); tone('sawtooth', 150, 48, t + .5, .7, .24); hiss(t + .1, 1, .2, 700); }, bosshit: t => { tone('sawtooth', 300, 70, t, .28, .2); hiss(t, .12, .25, 1800); },
    crack: t => { hiss(t, .04, .22, 5000); hiss(t + .08, .04, .2, 5000); tone('square', 1500, 900, t, .04, .06); }, shatter: t => { hiss(t, .16, .24, 4500); tone('triangle', 2100, 1100, t, .1, .14); }, wind: t => { hiss(t, .9, .14, 800); hiss(t + .25, .7, .1, 1600); }, swoop: t => { tone('sawtooth', 900, 180, t, .35, .13); hiss(t, .3, .14, 2500); }, hoot: t => { tone('triangle', 420, 330, t, .3, .45); tone('triangle', 420, 330, t + .42, .18, .4); tone('triangle', 430, 300, t + .66, .6, .45); },
    slam: t => { tone('triangle', 100, 34, t, .28, .5); hiss(t, .2, .3, 500); }, leap: t => tone('sawtooth', 90, 260, t, .25, .15), bossdie: t => { for (let k = 0; k < 6; k++) { tone('sawtooth', 320 - k * 40, 60, t + k * .22, .2, .16); hiss(t + k * .22, .2, .25, 900); } }, open: run('D4 F#4 A4 D5 F#5 A5 . D6', .08),
    land: t => tone('triangle', 95, 60, t, .05, .22),
    bump: t => tone('triangle', 130, 70, t, .09, .4), break: t => { hiss(t, .22, .35, 1400); tone('square', 180, 60, t, .12, .1); }, sprout: t => tone('triangle', 260, 880, t, .4, .25),
    power: run('D4 F#4 A4 B4 D5 F#5 A5', .055), hurt: t => { tone('sawtooth', 520, 130, t, .3, .13); }, shoot: t => { tone('square', 900, 300, t, .09, .1); hiss(t, .05, .08, 5000); },
    life: run('A4 D5 E5 A5 . D6', .075, 'triangle', .3), warp: t => [0, .11, .22].forEach((d, i) => tone('triangle', 340 - i * 70, 150 - i * 30, t + d, .1, .35)), check: run('A4 E5 A5', .08, 'triangle', .3),
    flag: run('D5 A4 D5 F#5 A5 D6', .1), clear: run('D4 F#4 A4 D5 . B4 D5 F#5 A5 . G5 A5 B5 D6', .105), die: run('F#4 F4 E4 . C#4 . B3 A3 F#3 D3', .12), over: run('A4 . F4 . D4 . E4 . C4 . A3 .', .17, 'triangle', .3),
    hurry: run('B5 . B5 . B5', .08), tick: t => tone('square', 1320, 1320, t, .025, .08), move: t => tone('square', 440, 440, t, .04, .09), ok: run('D5 A5', .06), pause: run('A4 E4 A4', .06), win: run('D4 A4 D5 E5 F#5 . D5 F#5 A5 . B5 . A5 D6', .13)
  };
  return {
    init, sleep(v) { if (!ac) return; (v ? ac.suspend() : ac.resume()).catch(() => {}); }, sfx(n) { if (ac && ac.state === 'running' && FX[n]) FX[n](ac.currentTime + .005); },
    play(n) { if (song !== n) { song = n; pos = 0; fast = 1; if (ac) next = ac.currentTime + .08; } }, stop() { song = null; }, speed(v) { fast = v; },
    tick() { if (!ac || !song || ac.state !== 'running') return; const s = SONGS[song]; if (next < ac.currentTime - .3) next = ac.currentTime + .05;
      while (next < ac.currentTime + .16) { const L = s.lead.length, i = pos % L, d = s.step / fast, a = s.lead[i], b = s.harm[i], c = s.bass[i], h = s.hat[i % s.hat.length];
        if (a) tone(s.w, a.f, a.f, next, a.n * d * .92, s.w === 'square' ? .13 : s.w === 'sawtooth' ? .11 : .32, mus); if (b) tone('square', b.f, b.f, next, b.n * d * .8, .05, mus); if (c) tone('triangle', c.f, c.f, next, c.n * d * .9, .36, mus);
        if (h === 'x') hiss(next, .06, .16, 900, mus); else if (h === 'o') hiss(next, .03, .07, 7000, mus); pos++; next += d; } },
    setMute(v) { muted = v; if (out) out.gain.value = v ? 0 : .5; }, setMusic(v) { vm = v; if (mus) mus.gain.value = .5 * vol(v); }, setFx(v) { vf = v; if (efx) efx.gain.value = vol(v); }, get muted() { return muted; }, get gains() { return ac ? [out.gain.value, mus.gain.value, efx.gain.value] : null; },
    SONGS
  };
})();
