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
| Visit a stall | Click a destination or walk with WASD and press E |

The inner circle is a four-yard gimme. On the green, the game adds one putt inside the circle and two outside it. A direct hole-out needs no putt.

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
- Run `node tools/check.cjs` to check the golfer abilities, shot distances, hazards, wager payouts and save behavior. The checks use Node’s built-in modules.
