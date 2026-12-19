# Arcane Open

Play nine holes of fantasy golf with a hand of spell cards. Pick Beginner for holes 1–9 or Intermediate for holes 10–18. Both courses play to par 36.

## Play offline

Download the ZIP from **Code → Download ZIP**, extract it and open **index.html** in a modern desktop browser. Keep the `art` folder and `arcane.js` next to the page. No server or sign-in is needed.

Choose **New round → Rival match**, then choose a course, caddie, golfer and rival. Play your ball to the cup, then watch the rival play the same hole. Press Space or click **Speed up** to change playback speed. The scorecard shows strokes for each hole, the running totals and the lead. A circle marks a score under par and a square marks a score over par. The lower total wins. Equal scores are a tie.

You can also play a tournament, a daily challenge, a co-op scramble or local versus. Use Practice to try any of the 18 holes without replacing a saved round. Runs and records use local browser storage when available. Nine-hole saves are kept separately from earlier editions.

## Golfers and rivals

| Golfer | Ability |
| --- | --- |
| Dwarf | 15% more distance |
| Giant | 15% less spread |
| Wizard | +1 Focus on the tee |
| Elric Sixhand | +1 card each shot, for six cards |
| Grum Oakbreaker | +1 Topple on the tee to bypass an obstacle |
| Prince Hopper | +1 Hop on water per shot |

Rivals play their own cards, spend Focus and use the same clubs, terrain and shot physics as the player. Prince Hopper tests water skips against dry routes and considers the risk of a penalty before choosing.

## Controls

| Action | Input |
| --- | --- |
| Aim | Click or drag on the course or click the map |
| Adjust direction | Left and right arrows, with Shift for fine adjustments |
| Select club type | Q and E |
| Swap models of the same type | [ and ] or the arrows under the club tabs |
| View bag | B |
| Play a card or undo | 1–8 or Z |
| Lock an overshooting wedge to the pin | F or aim at the green |
| Swing or advance the scorecard | Space or Enter |
| Scout and return | Scroll or arrow up/down, then Home |
| View routes or the full hole | L or M |
| Field guide, encyclopedia or practice | H, I or P |
| Move around the Glade or shop | Click or use WASD, then E to interact |

Spread favors the center. A shot has a 70% chance to fall within half the indicated radius before hazards. The lighter inner area marks this region. The shot and odds panel use the same circular normal distribution, bounded by the outer radius. The aim circle includes the roll to the projected finish. Sand, water, the cup and obstacles can stop the ball early. Each Hop moves the ball forward 20 yards with a 3-yard apex. A wedge locked to the flag has 15% more spread.

## The Glade

The marshal pays 50 gold for eagle or better, 25 for birdie, 15 for par and zero for bogey or worse. The Weirwood deals three cards for 15 gold. Keep one or skip all three. Skipping leaves your deck unchanged and spends the deal fee. Visit the tavern for next-hole wagers.

The Pro Shop rolls stock once per stop. Every stop includes a common ball. An uncommon ball appears half the time, a rare ball one third of the time and a single legendary club or ball one quarter of the time. Leaving and returning keeps the same stock.

## Build and check

Run `node tools/check.cjs` to simulate all five modes on both courses and test the rivals, physics, shop, scorecards and equipment with Node's built-in modules. Run `python3 tools/standalone.py` to pack the browser version into a portable **Arcane Open.html** file.
