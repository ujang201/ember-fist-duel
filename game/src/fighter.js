// Ember Fist Duel — fighter state machine: idle/walk/jump/attack/block/hit/ko.
// One job: hold one fighter's state and step it one frame from its inputs.

function makeFighter(def, playerIndex, startX, facing) {
  return {
    def,
    player: playerIndex, // 1 or 2
    x: startX,
    y: CFG.GROUND_Y,
    vx: 0,
    vy: 0,
    facing, // 1 = faces right, -1 = faces left
    hp: 100,
    meter: 0,
    wins: 0,
    state: 'idle', // idle | walk | jump | attack | block | hit | ko | win
    stateT: 0,
    attack: null, // { move, t, hasHit, kind }
    blocking: false,
    onGround: true,
    flash: 0, // white hit-flash frames left
    walkPhase: 0,
    specialFx: 0, // special effect frames left (flames / shockwave)
    specialX: 0, // shockwave front x for Bram
  };
}

const Fighter = {
  resetRound(f, startX, facing) {
    f.x = startX;
    f.y = CFG.GROUND_Y;
    f.vx = 0;
    f.vy = 0;
    f.facing = facing;
    f.hp = 100;
    f.meter = 0;
    f.state = 'idle';
    f.stateT = 0;
    f.attack = null;
    f.blocking = false;
    f.onGround = true;
    f.flash = 0;
    f.specialFx = 0;
    f.specialX = 0;
  },

  resetMatch(f) {
    f.wins = 0;
    f.meter = 0;
  },

  canAct(f) {
    return f.state === 'idle' || f.state === 'walk' || f.state === 'block';
  },

  startAttack(f, kind) {
    const move = Moves.table(f.def, kind);
    f.attack = { move, t: 0, hasHit: false, kind };
    f.state = 'attack';
    f.stateT = 0;
    f.blocking = false;
    if (kind === 'special') {
      f.specialFx = 26;
      if (f.def.id === 'kira') f.vx = f.facing * 9;
      else f.specialX = f.x + f.facing * 40;
    }
    return move;
  },

  startBlock(f) {
    f.state = 'block';
    f.stateT = 0;
    f.blocking = true;
  },

  takeHit(f, move, blocked) {
    if (blocked) {
      f.hp = Math.max(0, f.hp - Math.ceil(move.damage * 0.15));
      f.vx = (f.facing * -1) * move.knock * 0.4;
      f.meter = Math.min(CFG.METER_MAX, f.meter + CFG.METER_ON_BLOCK);
      f.flash = 2;
      return 'blocked';
    }
    f.hp = Math.max(0, f.hp - move.damage);
    f.vx = (f.facing * -1) * move.knock;
    if (move.launch) f.vy = move.launch;
    f.state = 'hit';
    f.stateT = 0;
    f.attack = null;
    f.blocking = false;
    f.flash = 5;
    f.meter = Math.min(CFG.METER_MAX, f.meter + CFG.METER_ON_HURT);
    if (f.hp <= 0) {
      f.state = 'ko';
      f.stateT = 0;
      f.vy = -6;
    }
    return 'hit';
  },

  gainMeter(f, amount) {
    f.meter = Math.min(CFG.METER_MAX, f.meter + amount);
  },

  // Step one fighter one frame. `input` is {left, right, jump, block, jab, heavy, uppercut, special}
  // of booleans for this frame; `other` is the opposing fighter (for facing).
  step(f, input, other, game) {
    f.stateT++;
    if (f.flash > 0) f.flash--;
    if (f.specialFx > 0) f.specialFx--;
    if (f.state === 'ko' || f.state === 'win') {
      Physics.applyMotion(f);
      return;
    }
    // Face the opponent while standing on the ground.
    if (f.onGround && f.state !== 'attack') {
      f.facing = other.x >= f.x ? 1 : -1;
    }
    if (f.state === 'hit') {
      Physics.applyMotion(f);
      if (f.stateT >= 12 && f.onGround) {
        f.state = 'idle';
        f.stateT = 0;
      }
      return;
    }
    if (f.state === 'attack') {
      const atk = f.attack;
      atk.t++;
      if (Moves.phase(atk.move, atk.t) === 'done') {
        f.attack = null;
        f.state = 'idle';
        f.stateT = 0;
        if (f.def.id === 'kira' && atk.kind === 'special') f.vx = 0;
      }
      Physics.applyMotion(f);
      return;
    }
    // Idle / walk / jump / block: read inputs.
    const wantBlock = input.block && f.onGround;
    if (wantBlock) {
      if (f.state !== 'block') this.startBlock(f);
      f.vx = 0;
    } else {
      if (f.state === 'block') {
        f.state = 'idle';
        f.stateT = 0;
      }
      f.blocking = false;
      if (input.uppercut) {
        this.startAttack(f, 'uppercut');
        AudioSys.whoosh(0.7);
      } else if (input.jab) {
        this.startAttack(f, 'jab');
        AudioSys.whoosh(0.5);
      } else if (input.heavy) {
        this.startAttack(f, 'heavy');
        AudioSys.whoosh(0.8);
      } else if (input.special && f.meter >= CFG.METER_MAX) {
        f.meter = 0;
        this.startAttack(f, 'special');
        AudioSys.special();
      }
      if (f.state !== 'attack') {
        if (input.jump && f.onGround) {
          f.vy = f.def.jumpVel;
          f.onGround = false;
          f.state = 'jump';
          f.stateT = 0;
          AudioSys.jump();
        } else if (input.left || input.right) {
          const dir = input.left ? -1 : 1;
          f.vx = dir * f.def.walkSpeed;
          f.walkPhase += 0.35;
          if (f.onGround) f.state = 'walk';
        } else {
          f.vx = 0;
          if (f.onGround) f.state = 'idle';
        }
      }
    }
    Physics.applyMotion(f);
  },
};
