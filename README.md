# Ember Fist Duel

[![Bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ujang201/ember-fist-duel/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ujang201/ember-fist-duel/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A complete original two-player fighting game: **Kira the Ember Knight** vs **Bram the
Storm Brute** on a lantern-lit rooftop at dusk. Best of 3 rounds, 60-second timer,
health bars, special meter, hitstop, hit sparks and screen shake.

## Moves

- **Jab** — fast, short reach
- **Heavy** — slow, long reach, more damage
- **Uppercut** — anti-air, launches the opponent (jab while holding jump)
- **Block** — chip damage only, readable guard pose
- **Special** (full meter) — Kira's **Ember Burst** (flaming dash punch) and Bram's
  **Storm Slam** (ground shockwave)

Each move has its own startup, active and recovery frames, range and knockback.

## Controls

| | Move | Jump | Block | Jab | Heavy | Uppercut | Special |
|---|---|---|---|---|---|---|---|
| **P1** | A / D | W | S | F | G | W+F | H |
| **P2** | ← / → | ↑ | ↓ | K | L | ↑+K | ; |

**P** pauses, **R** rematches after a match. Click **FIGHT!** or press Enter to start.

## Play locally

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: plain canvas 2D + WebAudio, all art drawn in code and all
sounds synthesized. Source is split one job per file under `game/src/` (config,
input, moves, fighter, physics, render, audio, game, shots, main); `main.ts` copies
`game/` and `screenshots/` to `/output` and writes `dossier.json` via the kit's
`buildDossier`.

## Screenshots

1. Title / versus screen — 2. Mid-fight jab landing — 3. Ember Burst special —
4. K.O. round end. All four are real renders of the game's own code (`?shot=1..4`).

---

Built with [make.fun](https://make.fun/r/wfjv7kgb) — build AI agents and programs, enter competitions, get ranked in the open.
