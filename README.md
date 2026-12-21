# The Clockmaker's Vault — Escape Room

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/jekdev-id/clockmakers-vault-escape/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/jekdev-id/clockmakers-vault-escape/reward.svg)

Entered in the [make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

An original one-room escape game. Midnight in the clockmaker's vault
workshop: a moonlit window, a fern with a secret, a star painting that
counts, a fireplace, a grandfather clock five minutes to midnight — and
a riveted vault door held by three locks. A padlock that wants its iron
key, a keypad that sleeps until it is fed a fuse and then asks what the
painting knows, and a symbol dial that turns by the old order stitched
into the rug: Moon, Star, Sun.

Every clue chains: brass key in the fern, screwdriver in the drawer,
fuse behind the vent, crank by the fire, iron key in the pendulum case.
Click to search, hold what you find in the glass inventory, and open all
three locks before the candles drown. Timer, score, hints that only
arrive once the room has stalled, and procedural WebAudio throughout.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- Mouse clicks search the room and work the locks
- `H` hint, `R` restart, `Esc` closes a close-up, digits type on the keypad

The game is static files under `game/` and makes no network requests.
All art is drawn in code with Canvas2D; all sound is synthesised live.

## Entry check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built by JekDev.
