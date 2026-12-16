# Arcane Open

A single-player and local multiplayer fantasy golf game. Choose a golfer and caddie, shape your shots with spell cards, and try to make the cut across nine holes. Wildwood and the Original course have separate layouts.

## Play

Download the repository ZIP from **Code → Download ZIP**, extract it, and open **index.html** in a modern desktop browser. The game stores the current round and score history in that browser. Practice uses a separate, temporary round.

## Golfers

| Golfer | Ability |
| --- | --- |
| Giant | 20% more distance |
| Dwarf | 20% less spread |
| Wizard | Draw six cards before each shot |

## Controls

| Action | Input |
| --- | --- |
| Aim | Click or drag on the course |
| Adjust your line | Left or right arrow, with Shift for fine adjustments |
| Shorten an approach | Aim at a reachable point on the green |
| Aim at the flag | R |
| Toggle full carry | F |
| Cycle clubs or open the bag | Q / E or B |
| Play a card or undo | 1–8 or Z |
| Swing or speed up a walk | Space |
| Scout, return to the ball, or toggle map | Scroll, Home, or M |
| Open practice, help, or menu | P, H, or Esc |
| Open the Encyclopedia | I |
| Inspect wind and lie modifiers | Click the wind compass |
| Visit a stall | Click a destination or walk with WASD and press E |

The inner circle is a four-yard gimme. On the green, the game adds one putt inside the circle and two outside it. A direct hole-out needs no putt.

## Wind, terrain and roll

The arrow points **toward** the wind's destination. The compass also shows expected drift in yards for the current swing. Each hole draws one wind speed and direction, shared by both players and kept through reloads. A longer flight drifts farther.

| Wind speed | Chance |
| --- | ---: |
| 0–4 MPH | 50% |
| 5–8 MPH | 30% |
| 9–12 MPH | 15% |
| 13–20 MPH | 5% |

| Starting lie | Carry | Spread |
| --- | ---: | ---: |
| Tee box | Normal | Normal |
| Fairway | Normal | Normal |
| Rough | −20% | +20% |
| Sand bunker | −40% | +40% |

The aiming ring shows the impact area. The ball rolls up to eight yards after a clear landing. The odds include roll, wind, hazards and the final distance to the pin. A roll can go into the cup or stop against a solid obstacle.

## Encyclopedia

Press **I** to see an illustrated record of 28 obstacles. An entry unlocks after an encounter in a round or practice and stays in this browser. Choose **All entries** for the index or use the left and right arrows to turn pages. Viewing the map or previewing a shot does not unlock an entry.

## On the course

- Land near the sleeping stone golem to get a free throw down the fairway.
- Walk within seven yards of a poison mushroom and the next shot loses 30% range and gains 30% spread. Flying over the mushroom alone is safe.
- Start a shot within 20 yards of a cursed rune and lose one Focus for that shot.
- The witch in Witches Hollow mixes five curses into your deck. They expire after the hole.

After a hole, see the marshal for your reward, talk to the shopkeeper to see the entire stock, or visit the tavern. The three dwarves offer three different wagers drawn from a pool of 25. A stake is paid in game gold, and the displayed payout includes that stake.

| Result | Gold |
| --- | ---: |
| Eagle or better | 100 |
| Birdie | 75 |
| Par | 50 |
| Bogey | 25 |
| Double bogey or worse | 10 |

## Project files

- `index.html` loads the game directly from disk. Keep it beside `arcane.js` and the `art` folder.
- `arcane.js` contains the game source. The scripts under `art` supply the embedded WebP sheets in loading order.
- Run `python3 tools/standalone.py` to build **Arcane Open.html**, a portable copy with all art included.
- Run `node tools/check.cjs` to check the golfer abilities, hole badges, wind, terrain, rollout, hazards, Encyclopedia discoveries, wager payouts and save behavior. The checks use Node’s built-in modules.
