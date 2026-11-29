// Ember Fist Duel — move definitions: reach, recovery, damage, knockback.
// One job: describe every attack so fighter.js and physics.js can run it.

const Moves = {
  // Look up a move's full table, with the fighter's own damage and reach filled in.
  table(def, kind) {
    const base = MOVES[kind];
    const reach = base.range + (def.reachBonus || 0);
    let damage = base.damage;
    if (kind === 'jab') damage = def.jabDamage;
    else if (kind === 'heavy') damage = def.heavyDamage;
    else if (kind === 'uppercut') damage = def.upperDamage;
    else if (kind === 'special') {
      damage = def.specialDamage;
      // Bram's Storm Slam is a ground shockwave: huge reach, no dash.
      // Kira's Ember Burst is a flaming dash punch: long reach, forward lunge.
      return {
        kind, startup: base.startup, active: base.active, recovery: base.recovery,
        range: def.specialRange, damage, knock: base.knock, launch: base.launch,
        hitstop: base.hitstop, total: base.startup + base.active + base.recovery,
      };
    }
    return {
      kind, startup: base.startup, active: base.active, recovery: base.recovery,
      range: reach, damage, knock: base.knock, launch: base.launch,
      hitstop: base.hitstop, total: base.startup + base.active + base.recovery,
    };
  },

  // The frame window of an attack: 'startup' | 'active' | 'recovery' | 'done'.
  phase(move, t) {
    if (t < move.startup) return 'startup';
    if (t < move.startup + move.active) return 'active';
    if (t < move.total) return 'recovery';
    return 'done';
  },

  // How far the attacker's fist/foot extends this frame (for the render pose).
  extension(move, t) {
    const ph = this.phase(move, t);
    if (ph === 'startup') return 0.35 + (0.65 * t) / Math.max(1, move.startup);
    if (ph === 'active') return 1;
    if (ph === 'recovery') return Math.max(0, 1 - (t - move.startup - move.active) / Math.max(1, move.recovery));
    return 0;
  },
};
