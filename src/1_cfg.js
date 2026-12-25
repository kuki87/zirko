/* =====================================================================
   1. PODEŠAVANJA: ovdje se mijenja osjećaj igre
   Brzine su u px/s, ubrzanja u px/s², vremena u sekundama.
   ===================================================================== */
const CFG = {
  W: 256, H: 240, TILE: 16, STEP: 1 / 60,
  walk: 90, run: 150, accel: 420, decel: 600, airDecel: 260,
  jump: 264, gHold: 500, gRelease: 1500, gFall: 900, maxFall: 300,
  coyote: 0.10, buffer: 0.13,
  shellSpeed: 175, sparkSpeed: 215, maxSparks: 2,
  duckSpeed: 45, slideDecel: 130,
  coinsPerLife: 100, timeRate: 2, autoRunAfter: 0.35,
  iceAccel: 0.42, iceDecel: 0.16, wind: 46, // led: koliko nogu drži; vjetar u px/s
  medalCoins: 0.8, // koliki dio ćilibara na najboljem putu treba za medalju
  // težina: životi, vrijeme, bodovi po sekundi viška, brzina protivnika, zaštita
  levels: [
    { name: 'LAKO', lives: 5, time: 400, bonus: 30, foe: 0.8, invuln: 3, power: 1 },
    { name: 'NORMALNO', lives: 3, time: 300, bonus: 50, foe: 1, invuln: 2, power: 0 },
    { name: 'TEŠKO', lives: 2, time: 240, bonus: 80, foe: 1.3, invuln: 1.4, power: 0 }
  ]
};
