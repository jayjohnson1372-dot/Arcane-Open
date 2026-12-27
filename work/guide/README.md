# Card Ledger · Build 87

The game and illustrated ledger both run offline. These commands are only for rebuilding and checking them. Run them from `work` with Bash, Node and `@napi-rs/canvas` available. The test harness keeps saves in memory. Set an absolute `OUT` directory because the harness resolves relative paths from `tests`.

## Render the current game artwork

```sh
export OUT="$PWD/../outputs/cards"
mkdir -p "$OUT"
ART=1 node tests/run.cjs folio
node guide/build.cjs "$OUT" ../benchmarks/ledger.json
node guide/check.cjs "$OUT/Arcane-Open-87-Cards.html"
```

The ledger pulls its art and effects from the game. Omit the last argument of `build.cjs` to generate an art review without simulation results. The ranked version also uses the neighboring `full.json` and `audit.json` files to show a second bot search, starting decks and golfer comparisons. The review checklist stores permanent IDs separately from game saves. When browser storage is unavailable, save the cut list before closing.

## Check the shipped results

The benchmarks directory contains the grouped trials, the reviewed card records and the computed reports. The commands below reproduce the scores and tables from the recorded trials without simulating the campaign again.

```sh
export OUT="$PWD/../outputs/recheck"
mkdir -p "$OUT"
cp ../benchmarks/*.json "$OUT/"
FILES=ledger-0,ledger-1,ledger-2,ledger-3 KEY=ledger node tests/run.cjs woodland-report >"$OUT/main.txt"
FILES=full-0,full-1,full-2,full-3 KEY=full node tests/run.cjs woodland-report >"$OUT/second.txt"
node guide/audit.cjs "$OUT"
node guide/balance.cjs "$OUT"
cmp "$OUT/ledger.json" ../benchmarks/ledger.json
cmp "$OUT/full.json" ../benchmarks/full.json
cmp "$OUT/audit.json" ../benchmarks/audit.json
cmp "$OUT/BALANCE.md" ../BALANCE.md
cmp "$OUT/CARDS.csv" ../CARDS.csv
```

The audit verifies all golfer, course and seed combinations, individual hole counts, card use, score totals and confidence margins. It checks the first hole of every thinning comparison and matches the controls. The main and full tests share their original group keys. The comparisons keep the 14 unchanged deck configurations and replay every Giant and Sir Rowan Signature group for the revised 86-card pool. Results for removed candidates are excluded. Build 87 retains all 86 permanent cards. Scores are from uncursed practice holes using the Build 85 pool. The three temporary curses are tested separately in VESPER.md. The original notes for Practice Swing and Reclaim were rewrapped during testing.

## Play the trials again

This takes substantial CPU time. Each pass starts four workers. Use a new output folder to preserve the shipped results.

```sh
unset ART FULL STOCK NO_BONUS HEROES TABLE INCLUDE RESET BASE PACK MEMO SIGNATURE_ONLY
export OUT="$PWD/../outputs/new-trials"
mkdir -p "$OUT"
ART=1 node tests/run.cjs folio
START=84 ROUNDS=16 KEY=ledger bash guide/paired.sh
FULL=1 START=104 ROUNDS=4 KEY=full bash guide/paired.sh
START=84 ROUNDS=16 COURSES=2,8,1,6,7,4,0,3,5 INCLUDE=19 RESET=1 BATCH=reset node tests/run.cjs woodland-sim >"$OUT/reset.log"
MEMO=0 INCLUDE=7,14,16,19,29,35,130,135,137,140 HEROES=0,5 COURSES=2,8 START=84 ROUNDS=2 BATCH=memo node tests/run.cjs woodland-sim >"$OUT/memo.log"
node guide/audit.cjs "$OUT"
node guide/balance.cjs "$OUT"
node guide/build.cjs "$OUT" "$OUT/ledger.json"
node guide/check.cjs "$OUT/Arcane-Open-87-Cards.html"
```

- Each of 86 cards and the option to skip plays 10,624 holes in the main run. The wider in-game search uses 2,656 new holes per option. Together the two runs score 1,155,360 holes across eight golfers and 83 layouts.
- Even seeds use the Classic deck. Odd seeds use the golfer’s Signature deck. Other cards keep the same order when the additional copy is shuffled in. The bot may respond to its hand and public information. It does not see the next draw or the next shot’s spread.
- The comparison with `RESET=1` restores a permanently removed copy at the next tee. A separate `MEMO=0` replay checks the planner without route caching. These two checks are excluded from the main ranking.
- The results measure strokes saved versus skipping. Gold is tracked separately. Test decks keep their cuts over a course. Shopping and later enhancements are outside this simulation.

## Test the native package on macOS

After building the Mac app using the instructions in `macOS/README.md`, run the following check in `work`.

```sh
mkdir -p ../outputs
xcrun clang -Wall -Werror -fobjc-arc -Os -framework Foundation -framework JavaScriptCore tests/native/NativeCards.m -o ../outputs/CheckCards
../outputs/CheckCards "../outputs/Arcane Open.app/Contents/Resources/Game/Arcane Open.html"
```

This runs the bundled game logic in JavaScriptCore with an in-memory browser stub. It checks eleven suites including the four-round campaign with reloads. It does not measure the frame rate or exercise the native window.
