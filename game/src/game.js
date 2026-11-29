// Ember Fist Duel — match loop, rounds, timer, meter, banners, winner.
// One job: run the match from menu to rematch and own the particles and hit feel.

const Game = {
  p1: null,
  p2: null,
  phase: 'menu', // menu | intro | fight | roundEnd | matchOver
  round: 1,
  timerFrames: CFG.ROUND_TIME * 60,
  banner: null, // { text, sub, colour, t, dur }
  introT: 0,
  roundEndT: 0,
  hitstop: 0,
  shake: 0,
  shakeT: 0,
  particles: [],
  damageTexts: [],
  time: 0,
  paused: false,
  winner: null,
  roundWinner: null,
  frozen: false, // screenshot scenes: render a fixed frame, never step
  startButton: null,
  rematchButton: null,
  rng: makeRng(20261129),

  boot() {
    this.p1 = makeFighter(FIGHTERS.kira, 1, 300, 1);
    this.p2 = makeFighter(FIGHTERS.bram, 2, 660, -1);
    this.phase = 'menu';
    this.round = 1;
    this.timerFrames = CFG.ROUND_TIME * 60;
    this.banner = null;
    this.particles = [];
    this.damageTexts = [];
    this.time = 0;
  },

  get timer() {
    return this.timerFrames / 60;
  },

  startMatch() {
    Fighter.resetMatch(this.p1);
    Fighter.resetMatch(this.p2);
    this.round = 1;
    this.winner = null;
    this.startRound();
  },

  startRound() {
    Fighter.resetRound(this.p1, 300, 1);
    Fighter.resetRound(this.p2, 660, -1);
    this.timerFrames = CFG.ROUND_TIME * 60;
    this.particles = [];
    this.damageTexts = [];
    this.hitstop = 0;
    this.shake = 0;
    this.roundWinner = null;
    this.phase = 'intro';
    this.introT = 0;
    this.banner = { text: 'ROUND ' + this.round, sub: '', colour: '#ffd24d', t: 0, dur: 90 };
    AudioSys.roundJingle();
  },

  endRound(winner, reason) {
    this.roundWinner = winner;
    if (winner) winner.wins++;
    this.phase = 'roundEnd';
    this.roundEndT = 0;
    const sub = reason === 'timeout'
      ? (winner ? 'TIME — ' + winner.def.name + ' takes the round' : 'TIME — DRAW')
      : winner.def.name + ' takes the round';
    this.banner = { text: reason === 'timeout' ? 'TIME!' : 'K.O.!', sub, colour: '#ff5a1f', t: 0, dur: 150 };
    if (winner) {
      winner.state = 'win';
      winner.stateT = 0;
      winner.attack = null;
    }
    AudioSys.ko();
  },

  endMatch() {
    this.phase = 'matchOver';
    this.banner = null;
    AudioSys.winJingle();
  },

  // Per-player input for this frame. Uppercut is jab while holding jump (anti-air).
  playerInput(player) {
    const p = player === 1 ? 'P1' : 'P2';
    const jabPressed = Input.hit(p, 'jab');
    return {
      left: Input.down(p, 'left'),
      right: Input.down(p, 'right'),
      jump: Input.down(p, 'jump'),
      block: Input.down(p, 'block'),
      jab: jabPressed,
      heavy: Input.hit(p, 'heavy'),
      uppercut: jabPressed && Input.down(p, 'jump'),
      special: Input.hit(p, 'special'),
    };
  },

  insideButton(b, mx, my) {
    return b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h;
  },

  step() {
    this.time++;
    if (this.banner) this.banner.t++;
    // Particles and damage numbers always animate.
    this.stepParticles();
    if (this.shakeT > 0) this.shakeT--;
    else this.shake = 0;

    if (this.phase === 'menu') {
      if (Input.uiHit('start') || (Input.mouse.clicked && this.insideButton(this.startButton, Input.mouse.x, Input.mouse.y))) {
        AudioSys.ensure();
        this.startMatch();
      }
      return;
    }
    if (this.phase === 'matchOver') {
      if (Input.uiHit('rematch') || (Input.mouse.clicked && this.insideButton(this.rematchButton, Input.mouse.x, Input.mouse.y))) {
        this.startMatch();
      }
      return;
    }
    if (Input.uiHit('pause') && (this.phase === 'fight' || this.phase === 'intro')) {
      this.paused = !this.paused;
    }
    if (this.paused) return;

    if (this.phase === 'intro') {
      this.introT++;
      if (this.introT === 60) {
        this.banner = { text: 'FIGHT!', sub: '', colour: '#ffd24d', t: 0, dur: 30 };
        AudioSys.roundJingle();
      }
      if (this.introT >= 90) {
        this.phase = 'fight';
        this.banner = null;
      }
      return;
    }

    if (this.phase === 'roundEnd') {
      this.roundEndT++;
      // Let the loser fall and the winner pose.
      Fighter.step(this.p1, { left: false, right: false, jump: false, block: false, jab: false, heavy: false, uppercut: false, special: false }, this.p2, this);
      Fighter.step(this.p2, { left: false, right: false, jump: false, block: false, jab: false, heavy: false, uppercut: false, special: false }, this.p1, this);
      if (this.roundEndT >= 150) {
        if (this.roundWinner && this.roundWinner.wins >= CFG.ROUNDS_TO_WIN) {
          this.winner = this.roundWinner;
          this.endMatch();
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }

    // Fight phase.
    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }
    const in1 = this.playerInput(1);
    const in2 = this.playerInput(2);
    Fighter.step(this.p1, in1, this.p2, this);
    Fighter.step(this.p2, in2, this.p1, this);
    Physics.separate(this.p1, this.p2);
    Physics.resolveHit(this.p1, this.p2, this);
    Physics.resolveHit(this.p2, this.p1, this);
    Physics.resolveShockwave(this.p1, this.p2, this);
    Physics.resolveShockwave(this.p2, this.p1, this);

    // Ambient embers drifting up from the torches.
    if (this.time % 9 === 0) {
      const torchX = this.rng() < 0.5 ? 66 : CFG.VIEW_W - 66;
      this.particles.push({
        x: torchX + (this.rng() - 0.5) * 14, y: CFG.GROUND_Y - 60,
        vx: (this.rng() - 0.5) * 0.4, vy: -0.6 - this.rng() * 0.6,
        life: 50, maxLife: 50, size: 2 + this.rng() * 2, color: '#ff9a3d',
      });
    }

    // Round timer.
    this.timerFrames--;
    if (this.timerFrames <= 0) {
      const winner = this.p1.hp === this.p2.hp ? null
        : this.p1.hp > this.p2.hp ? this.p1 : this.p2;
      this.endRound(winner, 'timeout');
      return;
    }
    // KO check.
    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      const winner = this.p1.hp <= 0 ? this.p2 : this.p1;
      this.endRound(winner, 'ko');
    }
  },

  onHit(attacker, defender, move, result) {
    const cx = (attacker.x + defender.x) / 2;
    const cy = defender.y - defender.def.height * 0.62;
    this.hitstop = move.hitstop;
    if (move.kind === 'heavy' || move.kind === 'special') {
      this.shake = move.kind === 'special' ? CFG.SHAKE_SPECIAL : CFG.SHAKE_HEAVY;
      this.shakeT = 10;
    }
    if (result === 'blocked') {
      AudioSys.block();
      this.spawnSparks(cx, cy, 6, '#7dd3ff');
      this.damageTexts.push({
        x: cx, y: cy - 18, text: 'BLOCK', color: '#7dd3ff', life: 40, maxLife: 40,
      });
      return;
    }
    AudioSys.hit(move.kind);
    const colour = move.kind === 'special' ? attacker.def.glow : '#ffd24d';
    this.spawnSparks(cx, cy, move.kind === 'special' ? 22 : 12, colour);
    this.damageTexts.push({
      x: cx, y: cy - 18, text: '-' + move.damage, color: '#fff', life: 45, maxLife: 45,
    });
    // Special leaves a trail of flames / storm shards.
    if (move.kind === 'special') {
      for (let i = 0; i < 10; i++) {
        this.particles.push({
          x: attacker.x + (this.rng() - 0.5) * 60, y: attacker.y - 20 - this.rng() * 60,
          vx: (this.rng() - 0.5) * 2, vy: -1 - this.rng() * 2,
          life: 30, maxLife: 30, size: 3 + this.rng() * 3, color: attacker.def.glow,
        });
      }
    }
  },

  spawnSparks(x, y, n, colour) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = 1.5 + this.rng() * 4;
      // Start scattered around the contact point so a frozen frame still shows a burst.
      this.particles.push({
        x: x + (this.rng() - 0.5) * 36, y: y + (this.rng() - 0.5) * 36,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
        life: 18 + this.rng() * 12, maxLife: 30,
        size: 4 + this.rng() * 4, color: colour,
      });
    }
  },

  stepParticles() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.damageTexts) {
      t.y -= 0.8;
      t.life--;
    }
    this.damageTexts = this.damageTexts.filter((t) => t.life > 0);
  },
};
