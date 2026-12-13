# TIDE LEDGER — design notes

## Brainstorm (scored against the 5 judge criteria: complete / depth / feel / look / structure)

1. **Tide-clock ledger (chosen).** A flooded pier at dusk; every cast advances a
   24 tide-minute clock, depth zones and species windows open and close, the
   flood meter ends the run. Fill a 12-species ledger before the pier drowns.
   Complete: water/line/fish/counted catch/log+shop all on one screen.
   Depth: zones x tide windows x bait odds x gear x surge-reading fight.
   Feel: bent line, tension %, telegraphed surges, landed weight burst.
   Look: one dusk palette, brass-and-cream ledger UI, species-drawn fish.
   Structure: one file per named system.
2. **Night-market fish stall.** Catch fish, then haggle with stall customers.
   Depth in pricing, but the fishing itself thins out and the cover would
   show a stall, not a line with a fish on it. Loses criterion 1.
3. **Deep-sea sonar trawler.** Ping sonar, drop nets on blips. Original look,
   but no rod, no line, no bite to read; the fight becomes a progress bar.
   Loses criteria 1 and 3.
4. **River rapids fly-fishing.** Drift a fly through current lanes. Pretty,
   but one mechanic (lane choice) and no shop/log weight. Loses criterion 2.
5. **Ice-fishing auger holes.** Drill holes, each hole a depth bet. Strong
   still image, weak motion: no cast, no line bend, white-on-white palette
   reads poorly shrunk. Loses criteria 3 and 4.
6. **Tournament weigh-in circuit.** Five lakes, rival anglers, weigh-in table.
   Breadth is real but five thin lakes beat one deep pier nowhere; the cover
   would need a map screen to prove it. Loses criterion 1 on the cover.

## The chosen game

One screen, side view: angler on a pier at dusk, water taking most of the
frame, four depth zones (Shallows / Channel / Deep / Wreck) marked by buoys.
Cast power picks the zone; the tide clock (06:00-06:48, 24 tide-minutes, one
per cast) opens and closes zones and species windows; the flood meter ends
the run. Three baits shift species odds (shown as %). Six gear upgrades
change cast distance, tension cap, reel speed, bite window, surge load and
deep odds, each priced before buying. The bite must be read (nibbles vs the
real dip and "!" ring), then a tension fight: hold to reel, release to cool,
surges telegraphed 1.2 s ahead, line snaps over 100% tension. Landed fish
are counted in a 12-species ledger (best weight, count) and sold for coins;
day worth = coins + 40 per ledger species. End-of-run grade S/A/B/C from
species, weight and coins, with a stats table.

## Screenshot plan

1. Cover: mid-fight in the Deep, line bent to a Violet Lanternfish at the
   surface, tension 72%, surge warning, ledger 7/12 and dock-shop strip
   pricing the day — all of criterion 1 in one frame.
2. Decision: aim phase, zone windows, bait odds bars, gear prices.
3. Ledger board: all 12 species, 7 caught with best weights and counts.
4. Grade screen: 9/12 species, stats table, day worth, grade S.
Numbers progress consistently: the same 7 catches on cover/ledger, two more
by the grade screen, coins and weights computed by the game's own code.
