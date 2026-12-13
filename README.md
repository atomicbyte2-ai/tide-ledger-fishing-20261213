# Tide Ledger

[![Bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/atomicbyte2-ai/tide-ledger-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/atomicbyte2-ai/tide-ledger-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A one-screen fishing game on a flooding pier at dusk. Every cast advances a
24 tide-minute clock: four depth zones (Shallows, Channel, Deep, Wreck) and
twelve species open and close with the tide, and the flood meter ends the
run. Fill the species ledger, sell fish for coins, and buy bait and gear at
the dock shop before the pier goes under.

## Controls

- Hold and release (mouse or Space): charge the cast - power picks the zone.
- Click / Space: strike on the hard bobber dip. Small dips are nibbles; an
  early strike spooks the fish.
- Hold / release: reel in / cool the line. Surges are telegraphed 1.2 s
  ahead - ease off or the line snaps past its tension limit.
- 1 / 2 / 3: choose bait (Worm, Glow Shrimp, Crab Paste). Odds are shown.
- B: species ledger. S: dock shop. Esc: pause.

## How to play

Cast power chooses where the bait lands, and each zone only fishes while its
tide window is open - the Wreck, for example, is open 06:10-06:40. Bait
shifts the species odds in the zone (Glow Shrimp doubles rare fish, Crab
Paste favours heavy ones), and six gear upgrades change the cast itself:
a longer rod reaches the Wreck, braided line raises the snap point, a fast
reel lands fish sooner, a lantern widens the strike window, a brass drag
softens surges, and a deep sinker lifts deep odds. Landed fish are counted
in the 12-species ledger with best weights and sold for coins; the day's
worth is coins plus 40 per ledger species. When the flood reaches 100% the
day is counted and graded S/A/B/C.

## Features

- 12 named species with zones, tide windows, weight ranges, rarity, best
  weights and counts in a full ledger board.
- 4 depth zones, 3 baits with shown odds, 6 gear upgrades with shown prices
  and effects, 24 tide-minutes per run.
- A bite that must be read (nibbles vs the real dip) and a tension fight
  with telegraphed surges, stamina, distance in metres and line snaps.
- Deterministic seeded runs (`?seed=N`) and staged screenshot scenes
  (`?shot=cover|decision|ledger|grade`) driven by the real game code.
- Plain 2D canvas, no libraries, no network: open `game/index.html` from
  any static server. `node dev/serve.mjs` serves it locally;
  `node dev/playtest-bot.mjs` plays a full run headlessly;
  `node dev/shoot.mjs` retakes the screenshots.
