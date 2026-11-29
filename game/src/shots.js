// Ember Fist Duel — deterministic scripted scenes for screenshots (?shot=1..4).
// One job: pose the match in a fixed, readable state for each screenshot.

const Shots = {
  // Read ?shot=N from the URL. Returns 0 when no scene is requested.
  fromUrl() {
    const q = new URLSearchParams(window.location.search);
    const n = parseInt(q.get('shot') || '0', 10);
    return n >= 1 && n <= 4 ? n : 0;
  },

  // Put the game in the scene for shot N and freeze it (no stepping, fixed time).
  apply(game, n) {
    game.boot();
    game.rng = makeRng(777 + n);
    game.time = 240; // fixed clock so torch flicker and embers are identical every run
    if (n === 1) {
      // Title / versus screen: both fighters posed, names and controls visible.
      game.phase = 'menu';
      game.p1.x = 300;
      game.p2.x = 660;
    } else if (n === 2) {
      // Mid-fight: Kira's jab landing on Bram, sparks flying, health already dented.
      game.phase = 'fight';
      game.round = 1;
      game.timerFrames = 47 * 60;
      game.p1.x = 430;
      game.p2.x = 512;
      game.p1.facing = 1;
      game.p2.facing = -1;
      game.p1.hp = 82;
      game.p2.hp = 63;
      game.p1.meter = 41;
      game.p2.meter = 68;
      game.p1.attack = { move: Moves.table(FIGHTERS.kira, 'jab'), t: 5, hasHit: true, kind: 'jab' };
      game.p1.state = 'attack';
      game.p1.stateT = 5;
      game.p2.state = 'hit';
      game.p2.stateT = 3;
      game.p2.flash = 4;
      game.spawnSparks(500, 380, 18, '#ffd24d');
      game.spawnSparks(500, 380, 8, '#ff7a1a');
      game.damageTexts.push({ x: 500, y: 336, text: '-5', color: '#fff', life: 40, maxLife: 45 });
    } else if (n === 3) {
      // Special: Kira's Ember Burst mid-dash, flames and aura, Bram bracing.
      game.phase = 'fight';
      game.round = 2;
      game.timerFrames = 33 * 60;
      game.p1.wins = 1;
      game.p1.x = 380;
      game.p2.x = 560;
      game.p1.facing = 1;
      game.p2.facing = -1;
      game.p1.hp = 74;
      game.p2.hp = 41;
      game.p1.meter = 0;
      game.p2.meter = 100;
      game.p1.attack = { move: Moves.table(FIGHTERS.kira, 'special'), t: 12, hasHit: false, kind: 'special' };
      game.p1.state = 'attack';
      game.p1.stateT = 12;
      game.p1.specialFx = 20;
      game.p2.state = 'block';
      game.p2.stateT = 6;
      game.p2.blocking = true;
      for (let i = 0; i < 18; i++) {
        // Flame trail behind Kira's dash, at torso height, plus a burst at her fist.
        game.particles.push({
          x: 300 + game.rng() * 130, y: 360 + game.rng() * 55,
          vx: 1 + game.rng() * 2, vy: -0.5 - game.rng(),
          life: 28, maxLife: 30, size: 3 + game.rng() * 3, color: '#ff7a1a',
        });
      }
      game.spawnSparks(470, 390, 14, '#ff7a1a');
    } else if (n === 4) {
      // Round end: K.O. banner, Bram down, Kira in the winner pose.
      game.phase = 'roundEnd';
      game.round = 2;
      game.roundEndT = 40;
      game.timerFrames = 12 * 60;
      game.p1.wins = 1;
      game.p2.wins = 1;
      game.p1.x = 400;
      game.p2.x = 640;
      game.p1.facing = 1;
      game.p2.facing = -1;
      game.p1.hp = 36;
      game.p2.hp = 0;
      game.p1.meter = 22;
      game.p2.meter = 55;
      game.p1.state = 'win';
      game.p1.stateT = 40;
      game.p2.state = 'ko';
      game.p2.stateT = 40;
      game.p2.y = CFG.GROUND_Y;
      game.banner = { text: 'K.O.!', sub: 'KIRA takes the round', colour: '#ff5a1f', t: 40, dur: 150 };
      game.roundWinner = game.p1;
      game.spawnSparks(640, 420, 10, '#ffd24d');
    }
    game.frozen = true;
  },
};
