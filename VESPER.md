# Vesper’s Threefold Curse

On a new campaign, Vesper adds **three cards once per nine**. Watchtower, Longwater, Hookwood and Scarlet Pass each draw one curse from each family below. Each family shuffles independently without replacement. A full run sees all twelve, even if the fountain removes a curse early. Older campaigns keep their previous deals and use the remaining pool for future visits. Practice, card trials and special formats stay clear.

The deal is saved before the spell animation. Click, tap, press Space, Enter or Escape, or use A or B on a controller to skip the animation. Your hand, future draws and shot seed stay the same. The three reveals show what entered the deck. The opening hand still has five cards and can contain any number of curses. Dawncall still takes its guaranteed slot.

## While in hand

| Family | Curse | Focus to discard | Effect |
|---|---|---:|---|
| Strike | Leadroot | 1 | −25% distance |
| Strike | Fetter | 1 | Full power only. You can switch clubs or lock a wedge to a reachable pin. |
| Strike | Gravesand | 1 | Apply the normal sand penalty of −40% distance and +40% spread. Sand protection works. The penalty only applies once. |
| Strike | Cindercoil | 1 | −15% distance and +10% spread |
| Flight | Wispwind | 1 | +25% spread |
| Flight | Nightwing | 2 | +20 mph in the current wind direction and +10% spread. Wind protection works. |
| Flight | Mirrorbane | 1 | +1 Scramble. Automatically keep the lie farthest from the cup, even if a nearer ball went in. |
| Flight | Evil Eye | 1 | +35% driver spread or +15% iron and wedge spread |
| Fate | Thorncup | 1 | Disable the one-putt ring. Direct cup hits still count. |
| Fate | Rimekiss | 1 | Slide 25 yards on a random curve between northwest and northeast after ground roll or Hop. The cup or a hazard can interrupt it. |
| Fate | Blood Moon | 1 | +20% spread. Finishing on the green beyond the red 10-yard circle takes three putts. An enlarged one-putt ring has priority. |
| Fate | Hush | 1 | Ordinary spells cost 1 extra Focus. Curse discard prices stay the same. |

Percent changes add against the printed club stats. A curse applies only while physically held. If an older save has multiple copies, the penalty applies once until the last copy leaves the hand. Discarding one spends its printed cost without using a first-spell bonus. Unplayed curses go to discard after the shot. Any copy can reappear on a reshuffle or a later hole. Only the fountain in the Glade can remove a copy permanently, for 40 gold once per visit.

## What the ring means

The player sees the **first contact for one ball at full power**. The ring stays fixed when the power bar moves. The terrain and putting zones in the odds box describe where the ball lands. The actual putt count comes from where it finishes. Neither the risk sectors nor the terrain percentages forecast a later slide, Hop, roll, rebound, gopher return, gate or Scramble selection.

Rimekiss picks a continuous compass direction from northwest through north to northeast on each actual shot. The path bends within that same sector and covers 25 yards of arc length on clear ground. A different initial shot bearing does not turn the compass. The shot seed is untouched by previews. A reload from the same state produces the same path. Each Scramble ball takes its own path.

## Build 96 balance tests

### Isolated effects

The full rival planner evaluated each curse in 576 matched situations with four identical playable cards. It could spend Focus to discard or play through the penalty. The reference hand had the four ordinary cards and an empty slot. Each golfer played all four layouts under six seeded deals at the tee, at 175 yards and at 55 yards. The middle column measures change in the planner’s estimated cost. Larger values mean a tougher decision. The last column is the share of plans that paid to discard. These estimates are separate from the completed-hole scores below.

| Curse | Mean cost change | Paid |
|---|---:|---:|
| Leadroot | 0.0449 | 78.8% |
| Wispwind | 0.0570 | 74.1% |
| Thorncup | 0.0548 | 63.4% |
| Fetter | 0.0475 | 51.0% |
| Nightwing | 0.0554 | 30.4% |
| Cindercoil | 0.0572 | 84.4% |
| Gravesand | 0.0743 | 100.0% |
| Mirrorbane | 0.0562 | 77.8% |
| Evil Eye | 0.0509 | 74.5% |
| Rimekiss | 0.0415 | 63.7% |
| Blood Moon | 0.0572 | 76.9% |
| Hush | 0.0747 | 80.7% |

At 2 Focus, an extra 20 mph of wind alone measured 0.0040. Adding 10% spread brought that to 0.0554. Adding 15% instead measured 0.0710. The middle setting is in the game. Rimekiss can occasionally help an approach. Gravesand and Hush are worth watching in human play.

### Played holes

Each pair used the same golfer, weather, starter deck, ordinary card order and shot seeds. One side received three curses and the other played without them. We used 32 seeds for each of eight golfers on each layout, alternating Classic and Signature decks. This isolates a single visit. It does not estimate the compounded penalty after carrying curses through the other nines or the benefit of buying removals.

| Hole | Pairs | Without | With curses | Added per hole | Tied |
|---|---:|---:|---:|---:|---:|
| Watchtower | 256 | 4.055 | 4.281 | 0.227 | 164 |
| Longwater | 256 | 4.574 | 4.762 | 0.188 | 164 |
| Hookwood | 256 | 4.117 | 4.305 | 0.188 | 162 |
| Scarlet Pass | 256 | 4.180 | 4.398 | 0.219 | 153 |

Across 1,024 pairs, the bot took 210 extra strokes, or 0.205 per affected hole. It matched its original score in 62.8% of pairs. The results reflect this bot and starter equipment. Human play and upgraded decks can differ.

The three Build 96 datasets are in `experiments/curse-strength-96.json`, `experiments/nightwing-variants-96.json` and `experiments/witch-pairs-96.json`.

## Historical Build 87 playtests before persistent curses

The full bot played 2,048 matched pairs across eight golfers. Each pair used the same layout, weather, golfer, starting deck, relative order of normal cards and initial random seed for each shot. The comparison used 64 seeds per golfer per hole, alternating Classic and Signature decks. Positive differences mean the witch cost strokes.

| Course | Hole | Pairs | Extra strokes per hole | Same score |
| --- | --- | ---: | ---: | ---: |
| Briarwatch | 5 · Watchtower | 512 | 0.20 | 345 |
| Stormcrown | 6 · Longwater | 512 | 0.21 | 332 |
| Feywood Glen | 3 · Hookwood | 512 | 0.17 | 327 |
| Moonfall Vale | 9 · Scarlet Pass | 512 | 0.19 | 303 |

The average cost was 0.194 strokes per encounter, with an approximate 95% margin of 0.030 from the paired differences. Scores tied in 63.8% of pairs. The bot broke Leadroot 1,576 times in 1,777 draws, Wispwind 1,223 times in 1,802 draws and Thorncup 662 times in 1,814 draws. It could leave Thorncup active on shots unlikely to reach the green. These are simulated results with starter equipment. Human decisions and upgraded decks may change them.

The gameplay clip uses Watchtower seed 741652 to show all three cards in the same hand. Only 30 of 2,048 simulated opening hands had all three. Vesper still adds three cards even when none are drawn at the tee.

## Verification

In `work`, use Node with `@napi-rs/canvas` installed. These commands use isolated game state. The balance runs write to the indicated subfolders of `work/tests`.

```sh
node tests/run.cjs curse-pool
node tests/run.cjs curse-physics
node tests/run.cjs witch
node tests/run.cjs witch-run
node tests/run.cjs witch-green
node tests/run.cjs campaign
node tests/run.cjs streaming
ART=1 node tests/run.cjs witch-controls
ART=1 node tests/run.cjs rime-demo
ART=1 node tests/run.cjs witch-film96
STEPS=6 OUT=qa/balanced node tests/run.cjs hex-strength
STEPS=6 GUSTS=1 OUT=qa/gusts node tests/run.cjs hex-strength
PAIRS=32 OUT=qa/pairs node tests/run.cjs witch-balance
```

The packed Mac version can be tested by setting `PACK` to the HTML inside the app at `Contents/Resources/Game/Arcane Open.html`. The normal game does not need Node.
