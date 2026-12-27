# Build 101 course checks

## What changed in play

The fast rival planner took 12,224 strokes over 3,320 practice holes in Build 101, compared with 12,243 in Build 100. The change was about six thousandths of a stroke per hole. The largest course-level shift was at Rimeglass Pass, where the faster greens and updated approach planning reduced the average by 0.108 strokes.

| Course | Holes played per build | Build 100 mean strokes | Build 101 mean strokes |
| --- | ---: | ---: | ---: |
| Briarwatch | 360 | 3.575 | 3.556 |
| Stormcrown | 360 | 3.747 | 3.742 |
| Feywood Glen | 360 | 3.642 | 3.656 |
| Moonfall Vale | 360 | 3.603 | 3.628 |
| Frostpine Reach | 360 | 3.575 | 3.594 |
| Rimeglass Pass | 360 | 3.744 | 3.636 |
| Frostveil Sound | 440 | 4.043 | 4.064 |
| Pine Hollow | 360 | 3.611 | 3.611 |
| Foxfire Run | 360 | 3.569 | 3.567 |
| **All layouts** | **3,320** | **3.688** | **3.682** |

Both builds used the same 83 layouts, eight golfers, starting deck rules and five seeded batches. The weather, wind strength, par, golfer and layout matched for every pair. Each planner chose its own cards and line. The fast planner holed out in 3,318 cases in Build 100 and all 3,320 in Build 101. Penalty strokes went from 213 to 189. The counts include capped scores. The simulation compares the whole build including changes to rival planning. It cannot isolate a single mechanic or predict a human score.

## Can every layout be finished without a card?

All 83 had at least one successful card-free round in a separate test with the full planner. Of 664 attempts, 662 holed out. On Sundial, the Dwarf in a storm and Sir Rowan in fog took three out-of-bounds shots apiece and hit the stroke cap. They both tried the crossing. In a separate check from the same weather and tee, an iron layup on the right bank kept all 1,440 spread samples per golfer in play and advanced toward the pin. Different winds and lines can change that result. The rough makes the next Dwarf shot harder. Sir Rowan ignores that penalty.

## What the tests cover

- `ground101` checks the dial, swatches and histogram on 1,992 combinations of layout, golfer and club. All 478,080 sampled labels agreed. It compares 11,952 first contacts to full flight paths and checks all seven new obstacles for an open line and a viable high shot.
- `soil101` checks 80 combinations of ground and weather, plus current strength, Nightwing, Windwalker, reduced lie costs, cards, upgrades, conditional effects and Undo.
- `feedback101` checks 96 swing settings, 120 timed contacts across 24, 30, 60, 90 and 120 Hz, 11 rolling rebounds and 20 distinct audio buffers. It checks camera and finish effects with reduced motion.
- The campaign checks exercise 36 holes, cuts, rewards, curses and reloading. A second run uses tree enchantments.

## Repeating the practice comparison

In the source folder, run the following with Node and `@napi-rs/canvas` available.

```sh
cd work
for batch in 0 1 2 3 4
do
  OUT="/tmp/arcane101-$batch" TOUR_BATCH="$batch" node tests/run.cjs tour101
done
NO_CARDS=1 OUT=/tmp/arcane101-plain node tests/run.cjs tour101
```

Each output folder contains `scores.json`. To compare against an older build, set `PACK` to the absolute path of its bundled HTML when running the same tests. The harness uses isolated saves and a simulated display clock. These results do not measure frame rate on a player's Mac.
