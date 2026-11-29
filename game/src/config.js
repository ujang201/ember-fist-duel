// Ember Fist Duel — constants: sizes, speeds, damage, ranges, colours.
// One job: every number the rest of the game tunes lives here.

const CFG = {
  // Canvas and stage
  VIEW_W: 960,
  VIEW_H: 540,
  GROUND_Y: 452,
  STAGE_LEFT: 48,
  STAGE_RIGHT: 912,
  GRAVITY: 0.85,
  JUMP_VEL: -14.5,
  ROUND_TIME: 60,
  ROUNDS_TO_WIN: 2,

  // Fighter bodies
  BODY_W: 44,
  BODY_H: 96,
  PUSH_W: 40,

  // Hitstop and shake (frames)
  HITSTOP_JAB: 4,
  HITSTOP_HEAVY: 7,
  HITSTOP_SPECIAL: 10,
  SHAKE_HEAVY: 7,
  SHAKE_SPECIAL: 12,

  // Meter
  METER_MAX: 100,
  METER_ON_HIT: 9,
  METER_ON_HURT: 6,
  METER_ON_BLOCK: 3,

  // Colours
  SKY_TOP: '#1c1033',
  SKY_MID: '#57294a',
  SKY_LOW: '#c65a3a',
  SUN: '#ffb347',
  ROOF: '#3a2b3d',
  ROOF_EDGE: '#241a26',
  TILE: '#4a3648',
};

// Fighter definitions: distinct silhouettes, colours, speeds and moves.
const FIGHTERS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'Ember Knight',
    skin: '#f2b28c',
    cloth: '#d9382b',
    clothDark: '#8f1d16',
    trim: '#ff9a3d',
    glow: '#ff7a1a',
    hair: '#ff5a1f',
    walkSpeed: 3.7,
    jumpVel: -14.5,
    height: 96,
    width: 42,
    reachBonus: 0,
    jabDamage: 5,
    heavyDamage: 11,
    upperDamage: 10,
    specialName: 'EMBER BURST',
    specialDamage: 22,
    specialRange: 150,
  },
  bram: {
    id: 'bram',
    name: 'BRAM',
    title: 'Storm Brute',
    skin: '#c9a184',
    cloth: '#3d5afe',
    clothDark: '#1e2f8f',
    trim: '#7dd3ff',
    glow: '#4d7cff',
    hair: '#2b2f6b',
    walkSpeed: 2.9,
    jumpVel: -13.5,
    height: 108,
    width: 56,
    reachBonus: 14,
    jabDamage: 6,
    heavyDamage: 14,
    upperDamage: 12,
    specialName: 'STORM SLAM',
    specialDamage: 18,
    specialRange: 230,
  },
};

// Move table: startup / active / recovery in frames, range in px, damage, knockback.
const MOVES = {
  jab:       { startup: 4,  active: 3,  recovery: 8,  range: 62,  damage: 0, knock: 3,  launch: 0,  hitstop: 4 },
  heavy:     { startup: 12, active: 4,  recovery: 18, range: 88,  damage: 0, knock: 9,  launch: 0,  hitstop: 7 },
  uppercut:  { startup: 8,  active: 5,  recovery: 16, range: 58,  damage: 0, knock: 6,  launch: -11, hitstop: 6 },
  special:   { startup: 10, active: 6,  recovery: 22, range: 0,  damage: 0, knock: 14, launch: -8, hitstop: 10 },
};

// Deterministic seeded random (mulberry32) for shot scenes and cosmetic embers.
function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
