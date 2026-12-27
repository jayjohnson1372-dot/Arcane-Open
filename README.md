# The Arcane Open · Build 102

Download the source ZIP, extract it and open `index.html` to play offline. Keep the `work` folder next to the page.

Read [Build 102 notes](BUILD-102.md) for the visual changes and [the hole review](HOLE-REVIEW.csv) for individual tee measurements.

From this folder, run `python3 work/build.py` to build `outputs/Arcane Open.html`. Open the HTML locally to play. The game includes the artwork and sound and requires no server.

On macOS with the Xcode command line tools, run `bash work/macOS/build.sh` after building the HTML to create the universal Mac app and its ZIP. Choose a fresh destination for each native rebuild. See work/macOS/README.md for the local update path and save behavior.

For developer tests, use Node and install `@napi-rs/canvas` locally. From the work directory, run `node tests/run.cjs campaign`, `node tests/run.cjs preview` or `ART=1 node tests/run.cjs oak`. Run `node tests/run.cjs streaming` and `LESSONS=1 node tests/run.cjs streaming` with ART unset to exercise staged loading. The drawing checks write PNGs under tests/qa unless OUT is set. The test harness uses an in-memory store. Run `node tests/run.cjs marshal` to check the marshal, wagers and aim reference. Use `ART=1 node tests/run.cjs gait` to check all 64 walking directions with their atlases loaded.

For the Glade tree, run `node tests/run.cjs stones` to check all eleven deals with mouse, touch and controller navigation. Set `SHOTS=1` to capture the stone designs. Run `node tests/run.cjs enchant` to check pricing, individual card copies, upgrades, saves and shot math. Use `ART=1 node tests/run.cjs heart` for the enchantment sequence and `ART=1 node tests/run.cjs regalia` for the Glade layout and course HUD. Use `BLESS=1 node tests/run.cjs campaign` to play through all four rounds with enchantments. The optional `reel` check with `ART=1` exports a sequence of 1440 × 900 JPEGs under `OUT`. Set `STILLS=1` to save only the key poses.

## Campaign starts

In Solo campaign, select a difficulty with the mouse, arrow keys or 1–4. Tie or beat the posted cut after nine holes to unlock the next difficulty for future solo runs. The gold check marks a cleared course. A new run starts with the selected golfer’s starting deck, 75 gold and fresh gear. Continuing an existing campaign retains its bag. Progress belongs to the current local profile. A qualifying ninth-hole scorecard, an older campaign record, or a backup can restore a cleared difficulty. The campaign picker refreshes progress when you begin a new run.

## Reading the course

The cyan rune ring shows a full swing. Gold marks sand, orange marks an obstacle, blue marks water, and crimson marks out of bounds. A coloured patch inside the ring locates risky ground. The enamel at the edge shows the direction of that risk. Use the odds panel for percentages. A long strip of colour can represent a shallow hazard.

Drag the brass grip down to take power off. Pull sideways as you drag for finer control. The ring holds still so you can judge the shorter carry. **At this power** shows the new chances for one ball at first contact. Open the heading for the full breakdown. A one-putt landing can still roll out of the circle.

Open the wind compass for local conditions. The number accounts for shelter, exposure and the equipped ball. The gusts in the trees show the weather. Grass chevrons point downhill. A spell preview shows the change before you pay. Hover over a played card to see which bonuses fired.

| Course | What to watch for |
| --- | --- |
| Briarwatch | Soft fairways check the roll. Trees and stone give cover. A low shot can kick hard off rock. |
| Stormcrown | Exposed drives catch more wind. Factor in the slope, or use the pines to shelter an approach. |
| Feywood Glen | Fir cover helps in a crosswind. Moss kills the roll, fallen trunks catch low shots, and deep bunkers cost extra carry. |
| Moonfall Vale | Watch the wind across gaps. A high shot can drift wide, and a landing on a sloped shelf can run sideways. |
| Frostpine Reach | Snow banks brake the ball while blue ice speeds it up. Fir cover helps in fresh snow. |
| Rimeglass Pass | Allow room below the cup. Fast greens and ice carry the ball farther downhill, especially after an exposed drive. |
| Frostveil Sound | A high tee can reach a lower shelf. Low shots limit sea wind. Deep snow makes recovery harder. |
| Pine Hollow | Wet banks slow the ball. Mud costs carry from rough beside water. Look for shelter among the pines. |
| Foxfire Run | A charged gate cuts a corner. Violet currents push high shots across the water, 25% harder in a fey storm. The late fairways run fast. |

The first two holes teach the first local rule. A second rule appears from the third and a third from the sixth. Map features still depend on the individual layout. The tee, hole yardage and par stay the same.

## On the course

A round advances from dawn through daylight, sunset, twilight and moonlight. Your position in the round sets the sun, with a smaller contribution from shots and time spent on the course. Menus and the Glade pause the clock. Practice uses the selected hole’s place in its course. Reduced motion keeps the hole and shot progression while omitting the elapsed-time contribution.

Wind moves the treetops while the trunks stay planted. Nearby trees still thin when they would cover your ball. Winter tees have snow at the edge. In the full view, the camera keeps the opening rune ring in frame even when the driver carries beyond the green. Your power adjustment leaves that reference in place.

Choose a wedge when its full carry reaches past the cup. Click or tap the cup, pole or flag, press F, or use **Lock to cup**. A gleam confirms the lock. Your wedge aims for the pin at full power with the existing +15% base spread cost. Wind curses, dispersion, obstacles, hops and roll still apply. Change the aim or reduce power to release the lock. F and **Unlock** release it as well. If a card or equipment change leaves the cup out of reach, the lock releases and stays off until you set it again. An interrupted drag restores the prior grip.

The gopher faces fully left or right during the swing and knocks the ball toward the tee. On the way back he rounds the burrow or makes a short hop to its edge, then dives in headfirst. Its trigger stays at 20 yards and the usual return is 35 yards. Grounded balls touching the lip get a fixed 0.16-yard allowance. A ball flying over the flag has to come down before it can drop. On the ground, the mouth of a widened cup can extend over the edge of the green. Water, out of bounds and solid obstructions still take precedence.

## In the Glade

The guardian grows from the mossy bank above the fountain. Its eyes and rune glow brighter as you approach. Butterflies visit the flowers, leaves fall and drift downstream, the fountain splashes and the red pennant ripples. Choose **Settings → Motion → Reduced** for a still Glade. The marshal remains at his ledger. Other guests stay at their stations. The tree sends you back to the clearing after the final reveal. You can still close an unpaid visit, and a paid deal waits for the required card choice. After the reveal, the view opens on the tree and its light fades. You can reopen the receipt. Tapping a covered part of the screen skips the transition without choosing anything.

If you leave during the automatic walk to the marshal, Continue resumes the trip. To stay on the path, press Escape, steer, or choose another destination. The marshal holds your gold until you collect it.

Open the striped tent to meet Tobias Tusk, the clubmaker, or Merrit Quill, the scrivener. Pick a ball or club on the counter to inspect it. You can also use the arrows or 1–6. Compare your equipped club against an offer before you buy. A full bag prompts you to choose a trade slot. Escape cancels a trade. Purchases leave a sold marker on the tray until the next stop.

## Checking this build

From `work`, run `node tests/run.cjs figure102` for sprite coverage, directional light and cache limits. The `counter102` test checks both merchants, controls, price states, trades, purchases and saved stock. The `brawl102` test measures the bounds of every frame and the timing of both punches and the landing. The `scenery102` test checks tee framing, wind and the original tree positions.

Run `node tests/run.cjs ground101` to compare 478,080 first contacts with the ring and odds across all 83 layouts. `node tests/run.cjs soil101` checks weather, wards, equipment and played-card details. `node tests/run.cjs feedback101` checks swing drawings, contact timing, sound buffers, rebounds and motion preferences.

For a stock-deck practice batch, run `OUT=/tmp/arcane-trial TOUR_BATCH=0 node tests/run.cjs tour101`. Change the batch from 0 through 4 for five deterministic sets. Give every batch its own output folder. Use `NO_CARDS=1` to withhold the hand each turn and use the full planner. Each batch plays every layout once per golfer. See [Build 101 course checks](COURSE-CHECKS.md) for scope and results.

From `work`, run `node tests/run.cjs twilight100` for all the layouts, scene lighting and map snapshot recovery. Run `node tests/run.cjs course100` for grip and lock recovery, cup edges, and stored campaign results. Run `node tests/run.cjs glade100` to check the two loading schedules, marshal handoff, and a complete purchase across a reload. Use `node tests/run.cjs plantStudy` to check the rest poses against all 40 source walk reels.

Use `PREP=1 node tests/run.cjs clearingBench` to measure the Glade and tree with advance preparation. Omit `PREP=1` for a cold entry. The test includes a forced pixel readback to flush the software canvas. It measures drawing time in this harness. Gameplay frame rate also depends on display, browser and hardware. With all assets available, `ART=1 node tests/run.cjs scenes100` saves stills and a 30 fps test sequence to the output folder.

From `work`, use `node tests/run.cjs trail98` for 1,512 return paths. Use `node tests/run.cjs rim98` for painted club contact and the last visible pixels of the dive. Use `node tests/run.cjs fair98` for changing and stationary Glade scenes, cache reuse and game state. `ART=1 node tests/run.cjs film98` captures both swing directions and ten seconds in the clearing at 30 frames per second. `ART=1 node tests/run.cjs den98` produces individual pose sheets and `ART=1 node tests/run.cjs clearing98` captures both sizes of tree offer. For a full encounter, use `ART=1 node tests/run.cjs play98` to follow five shots, including Quick, Reduced and a skip, until the next stroke is ready. See [Build 98 artwork](ART-98.md) for the source drawings, registration details and prompts.

Run `bash tests/regression.sh` from `work` to check campaign starts, later starts, saves, walking, tee placement, club contact, gophers, wedge input, the cup, the tree and other game rules. Use `ART=1 node tests/run.cjs scenes97` for image checks. The cleared-course screen in that test uses a temporary two-course record. The tests use a private in-memory save. `node tests/run.cjs ring97` measures isolated ring drawing time, including canvas readback.

## Vesper’s Threefold Curse

Vesper now has twelve different curses and eight new poses. In a fresh campaign she grants three different curses on Watchtower (5), Longwater (6), Hookwood (3) and Scarlet Pass (9). You see every curse once across the four encounters. Each card stays in your deck until the end of the run or until you spend 40 gold at the fountain to remove it.

Penalties apply while held. Most curses cost 1 Focus to discard. Nightwing costs 2. You can draw a discarded curse again. Skipping the encounter animation with a click, tap, Space, Enter, Escape, or the A or B controller button keeps the deal. See [Vesper’s guide](VESPER.md) for effects, the balance study and tests.

## Aiming

The ring stays at full power. The odds follow the grip and describe one ball at first contact. A landing in a one-putt zone can still roll out, and a fairway landing can slide onto the green. Slides, Hop, roll, bounces, the gopher and the choice of a Scramble ball do not add a predicted finishing point.

## Updated roster

The following six IDs are reserved for previous saves and excluded from all new draws, the card library, upgrades and ranked play.

| ID | Removed card |
|---:|---|
| 15 | Distance Control |
| 22 | Stinger |
| 23 | Dispel |
| 27 | Foot Wedge |
| 61 | Barkskin |
| 92 | Badger Burrow |

The Classic starter deck stays at 15 cards. The Giant now carries Clean and Place and Sir Rowan carries Briar Patch in their Signature decks. The two replacements match their predecessors’ cost and rarity. Existing Signature starters keep their upgrades. Other cut copies leave the deck at load. A retired card in a hand is replaced from the draw pile if possible. A paid draft keeps its valid choices, price and original seed. Saves from a retired shot prompt go back to the previous action when available. Use `node tests/run.cjs cuts` from `work` to verify these cases.

## Card review

Open the separate **Arcane-Open-87-Cards.html** ledger in a browser. Use **Cut** on a card, then **Copy cuts** to send the list to the game developer. **Review cuts** lets you save a text file, check starter deck warnings or change your mind. Marking a cut leaves the game and its saves alone. If local browser storage is unavailable, copy or save your list before closing the tab.

The searchable ledger contains 41 common, 25 uncommon, 17 rare and 3 legendary cards. The 24 alternate illustrations share their cards’ IDs and rules. Open a card to compare its prints, effect, upgrades and simulated scores. **BALANCE.md** describes the paired tests and ranks every card. **CARDS.csv** lists all playable prints by permanent ID with text, costs, rarity, starter count and score estimates.

To check the legacy save migration and bot decisions, run `node tests/run.cjs clear-saves` and `node tests/run.cjs tactics` from `work`. Use `ART=1 node tests/run.cjs editions` to verify the 69 replacement scenes. The instructions for regenerating the ledger and checking the results are in [work/guide/README.md](work/guide/README.md).

## Playing cards

From the title, choose **Card trials**. Sets 13 and 14 give a practice hand for each of the twelve new cards. Press G to change golfers. Opening a trial preserves the current campaign. In a round, click a card or drag it out of the hand and release on the course. Drag back or press Escape to cancel. On a touchscreen, hold without moving to read a card and lift to dismiss.

The original starter deck has 15 cards. A regular reward can include any of the 83 active cards. Three additional legendary cards are earned through play. The separate offline Card Ledger opens to all playable cards. It can filter cards, compare the base and triggered effects, display the upgrade paths, and export a proposed cut list. Its selections never change a save.

Run `node tests/run.cjs original-copy` to compare the words and punctuation with all 32 original illustrated cards. Run `node tests/run.cjs parchment` to check the printed text area for all 137 surviving prints, including 45 retired designs. Use `node tests/run.cjs baselines`, `node tests/run.cjs wildwood` and `node tests/run.cjs chain` for effect floors, trigger timing and replay. Use `node tests/run.cjs grasp`, `node tests/run.cjs witness` and `node tests/run.cjs shelf` for pointer gestures, wagers and the card index. Add `ART=1` to the interactive checks for actual game renders. Run `ART=1 node tests/run.cjs wild-reel` for a silent sequence of trial and reward scenes. The capture uses a staged three-card reward to show the three rarities.

Run `node tests/run.cjs tabfit` to check that shortcut tabs stay below the letters, select their own card and keep the aiming camera stable across hand sizes. Run `ART=1 node tests/run.cjs panel-ranks` to compare the printed panels for rank, enchantment, discount and trim variants. `ART=1 node tests/run.cjs trim` tests the two colored trims with and without artwork pixel sampling, including the retired cards.

The `badgeink` test checks that stack counts and rarity stars leave all card text clear. `steadyaim` checks the aiming camera on all 83 layouts, three clubs and seven window shapes.

See CHANGELOG.md for what changed and the limitations. Keep a separate copy of saves before opening a newer save with an older version.
