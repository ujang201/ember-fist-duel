// Ember Fist Duel — movement, gravity, stage bounds, hit detection.
// One job: move fighters and decide when an attack lands.

const Physics = {
  applyMotion(f) {
    // Gravity and ground.
    if (!f.onGround || f.vy < 0) {
      f.vy += CFG.GRAVITY;
      f.y += f.vy;
      if (f.y >= CFG.GROUND_Y) {
        f.y = CFG.GROUND_Y;
        f.vy = 0;
        f.onGround = true;
        if (f.state === 'jump') {
          f.state = 'idle';
          f.stateT = 0;
        }
      } else {
        f.onGround = false;
      }
    }
    f.x += f.vx;
    // Stage bounds.
    if (f.x < CFG.STAGE_LEFT) f.x = CFG.STAGE_LEFT;
    if (f.x > CFG.STAGE_RIGHT) f.x = CFG.STAGE_RIGHT;
    // Friction on the ground when not walking or attacking.
    if (f.onGround && f.state !== 'walk' && f.state !== 'attack') {
      f.vx *= 0.7;
      if (Math.abs(f.vx) < 0.3) f.vx = 0;
    }
  },

  // Keep the two fighters from walking through each other.
  separate(a, b) {
    const overlap = CFG.PUSH_W - Math.abs(a.x - b.x);
    if (overlap > 0 && Math.abs(a.y - b.y) < 80) {
      const push = overlap / 2;
      const dir = a.x <= b.x ? -1 : 1;
      a.x = Math.max(CFG.STAGE_LEFT, Math.min(CFG.STAGE_RIGHT, a.x + dir * push));
      b.x = Math.max(CFG.STAGE_LEFT, Math.min(CFG.STAGE_RIGHT, b.x - dir * push));
    }
  },

  // Is `attacker`'s active attack in range of `defender` right now?
  inRange(attacker, defender) {
    if (!attacker.attack) return false;
    const atk = attacker.attack;
    if (Moves.phase(atk.move, atk.t) !== 'active') return false;
    const dx = (defender.x - attacker.x) * attacker.facing;
    if (dx < -10) return false; // behind the attacker
    const reach = atk.move.range + CFG.BODY_W / 2;
    if (dx > reach) return false;
    // Vertical overlap: both near the ground, or the defender is low enough to be hit.
    if (Math.abs(defender.y - attacker.y) > 110) return false;
    return true;
  },

  // Resolve one active attack against its defender. Returns 'hit' | 'blocked' | null.
  resolveHit(attacker, defender, game) {
    const atk = attacker.attack;
    if (!atk || atk.hasHit) return null;
    if (!this.inRange(attacker, defender)) return null;
    atk.hasHit = true;
    const blocked = defender.state === 'block' && defender.onGround &&
      defender.facing === -attacker.facing;
    const result = Fighter.takeHit(defender, atk.move, blocked);
    Fighter.gainMeter(attacker, blocked ? CFG.METER_ON_BLOCK : CFG.METER_ON_HIT);
    game.onHit(attacker, defender, atk.move, result);
    return result;
  },

  // Bram's Storm Slam shockwave travels along the ground and hits at range.
  resolveShockwave(attacker, defender, game) {
    if (attacker.def.id !== 'bram' || attacker.specialFx <= 0) return null;
    if (!attacker.attack || attacker.attack.kind !== 'special') return null;
    const atk = attacker.attack;
    if (atk.hasHit) return null;
    // The shockwave front travels outward from the slam point while the special runs.
    const travelled = (26 - attacker.specialFx) * 14;
    const dx = (defender.x - attacker.x) * attacker.facing;
    if (dx > 0 && dx < Math.min(travelled, attacker.def.specialRange) && defender.onGround) {
      atk.hasHit = true;
      const result = Fighter.takeHit(defender, atk.move, defender.state === 'block');
      Fighter.gainMeter(attacker, CFG.METER_ON_HIT);
      game.onHit(attacker, defender, atk.move, result);
      return result;
    }
    return null;
  },
};
