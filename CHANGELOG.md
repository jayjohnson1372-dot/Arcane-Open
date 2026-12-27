# The Arcane Open · Session changes

## Build 102 · Fireside at the Open

- Restored the earlier daylight clock. Late light now falls across grass, firs, wood and snow, with cooler shadows. The Glade follows the hour of the round.
- Calibrated golfer and tee scale for each of the 83 layouts. Reframed the overview to include full carry on short holes. Matched the winter tee edge to the snow.
- Planted tree bases in grass or snow, ordered overlapping crowns by their roots and tied branch movement to local wind. Kept collision positions and shot rules intact.
- Relit the clearing, softened trail edges and added light cues at the existing stops. The three dwarves now share 36 poses and timed impact sounds inside and outside the tavern.
- Replaced the shop menu with a tent counter. Two new merchants have nine frames each. Larger clubs, velvet trays, wooden labels and a compact comparison panel keep the merchandise visible. A traded purchase no longer claims to be in your bag.
- Added light and shade to whole painted frames, with shadows cast from the golfer’s current pose. Replaced the Phoenix badge with a golf ball wearing the Wizard’s hat and corrected the smallest Finder icon sizes.

## Build 101 · Reading the wind

- Kept the rune ring and brought back coloured hazard sections. The ring, centred shot preview, minimap, and landing percentages all use first contact. Changing power updates the list and leaves the ring fixed at full strength.
- Made the grip easier to catch at the edges. Sliding away from the rail slows fine changes. Returning from the full map preserves the shot.
- Timed the ball, sound and close-up to the golfer’s contact frame. Added spell-specific trails, a height-sensitive shadow, surface-specific landings and a short slowdown at exceptional finishes. Reduced motion disables the camera kick and finish slowdown.
- Improved the parchment HUD, score against the cut, wager progress, card prices and blocked-card messages. Played cards remember conditional bonuses, upgrades and tree enchantments. Focus changes animate at the crystals.
- Added course-specific shelter, exposure, elevation, ground speeds and water currents. The compass explains what applies. Later holes introduce extra risks, including seven new optional obstacles beside existing routes.
- Updated rival aim for curved approaches, downhill roll and currents. Equipment that cancels or halves lie costs also covers the extra terrain penalty. Practice simulations use the aiming convention of the golfer’s seat.
- The practice result now labels an ace as a hole in one. Practice, match and reward screens use singular stroke counts when appropriate.
- Preserved automatic putting, the original card illustrations and card text, the vertical power bar, twilight, and existing saves.

## Build 100 · Twilight on the green

- Kept twilight across rounds, practice, flyovers, swing close-ups, the map and replays. Warm lanterns and firelight fall across the Glade paths. The guardian and fountain glow against cooler shade. Wind, ground and shot behavior stay independent of the light.
- Prepared the tee view behind the load screen. When a browser rejects image resizing, the game can still take a plain snapshot before falling back to a direct copy. The Glade pauses background preparation while the golfer is moving.

- The Glade guardian blinks beneath its canopy. Mist winds around the roots and shifting leaf shadows cross the paths. The tree's light fades when you return from a signed deal. Reduced motion keeps the clearing still.
- Reused the landscape, stone engravings, forest portrait and short sprite sequences. The game can prepare the clearing on the scorecard. Only the current stop's offers can be prepared. Hidden cards stay unrolled until payment.
- Finished tree deals open back onto the guardian. A click on a covered control skips the transition safely. The Glade's score and purse panels no longer send the golfer toward a building beneath them.
- Restored the walk to the marshal after an interruption. A deliberate stop persists and earned gold is paid once.
- Registered two foot plants on each walk reel. Golfers finish a step going forward, turn with whole sprite poses and use the upcoming putt to choose their stance. Near-vertical swings use the intended direction before coordinate rounding.
- Wedge lock releases when a shorter range makes the cup unreachable. Interrupted drags restore the former power and lock. Ground contact at a cup's lip counts even where the open mouth extends beyond the painted green.
- Campaign unlocks use the highest valid clear from the local profile, backup and saved results. Starting a new run rechecks the record.
- This release branches from Build 98. Build 99 was a preview. The gopher and mound are unchanged from 98.

## Build 98 · Back to the burrow

- The gopher swings from a full left or right profile. The twelve swing drawings share a fixed foot position and a measured point of contact. The ball still goes back toward the tee.
- The gopher walks around the burrow, turns toward it and dives headfirst. A short hop takes him to the bank on close approaches. Eight new dive drawings and a foreground edge let his hind paws disappear behind the soil.
- Repainted the guardian and the ground around its roots. Moss, dark branches and a green glow tie the Glade to the scene with the offer stones.
- Added butterflies, tumbling leaves, water glints, fountain splashes and a single waving pennant at the marshal’s desk. The added sheet loads with the Glade. Reduced motion keeps the clearing still.
- Added checks for both swing directions, the lip of the burrow, movement around the opening, visibility and timing of the new effects, and the existing reduced-motion preference.

## Build 97 · The Glade and the green

- Restored the two rotating bands of runes with gold points. The ring and odds describe first contact at full power. Reusable layers cut down on repeated drawing.
- Added a clickable flag, pole and cup for wedge lock. Kept the lock button, F shortcut and +15% spread cost. Added a brief flag gleam.
- Corrected the swing side for all eight golfers and adjusted the downswing frames. Centered the playing surface on the surveyed tee and allowed more standing room for the Giant.
- Fixed angled rolls and glides across the lip. Added 0.16 yd of ball overlap, independent of zoom and Bullseye. Automatic lag putts stay on the approach side.
- Added 18 registered gopher poses for the wake-up, angry gesture and swing. The club meets the ball on the return side. Turf flies at contact.
- Kept guests at their stations, gave the marshal six new poses and blended the tree’s roots, grass and lighting into the clearing. All eleven deals now exit automatically after the final effect.
- Saved cleared campaign difficulties with the local career and its backup. Recovered eligible older results. Added gold checks and selectable later starts with fresh gear.
- Deferred unused golfer and gopher sheets. Added tests for mouse and touch input, mirrored shots, camera scales, low frame rates, tree outcomes and later campaign starts.

## Build 96 · Vesper’s twelve curses

- Redrew Vesper as a small, hooded figure in a feather cloak with eight painted poses. Kept the eclipse and the rotating runes. Each reveal now uses the marks and colors of the actual three curses.
- Added a shuffled pool of twelve persistent curses with three grants per nine, saved deals, old-save support, a 2 Focus Nightwing discard and eleven 1 Focus discards. The fountain remains 40 gold for a permanent removal.
- Implemented mandatory farthest-from-cup Scramble, Blood Moon’s three-putt zone and putting sequence, a random 25-yard ice curve, a full-power lock, a wind gust, a sand penalty and spell costs. Updated the rival planner, card descriptions, actual cost seals, undo and discards.
- Changed player-facing aim, shot odds, risk sectors and card comparisons to use first contact at full power. Ground travel, rebounds, the gopher and ball selection resolve in play. The player still judges partial power.
- Recorded 576 matched planning situations per curse and 1,024 matched pairs of played holes. See VESPER.md and experiments.

## Build 95 · Eclipse and burrows

- All eight golfers use the painted sprite frames on the course. The witch and gopher also use discrete frames.
- Vesper casts under an eclipse. Eighty spell frames use the Glade tree’s rune alphabet for the halo, three curse marks and the final deck seal. The three persistent curses and the once-per-nine schedule are unchanged.
- Fifteen holes have a burrow. Resting within 20 yards triggers a 35-yard knockback toward the tee without an extra stroke. Only the selected Scramble ball triggers the encounter.

## Build 94 · Dwarf silhouette

- Course poses for the dwarf now use a dark outlined silhouette over the existing walking, swinging and putting rig. No changes to shot physics, character scaling or the Glade.

## Build 93 · Lakeside menu

- The flag ripples from the pole. Reduced motion keeps the original still flag. Brass and enamel buttons distinguish primary and secondary actions.

## Build 92 · Title menu

- Wooden menu buttons, illustrated shortcuts, hover and press feedback, and glints on the lake. Drag off a title button to cancel. Reduced motion skips movement and glints.

## Build 91 · Title screen

- Plain ivory blackletter over the lakeside course. Removed the title crest, golf ball and ornaments.

## Build 90 · Marshal and shot controls

- The marshal pays 5 for bogey or worse, 15 for par, 25 for birdie, 50 for eagle and 75 for albatross or better. Separate bonuses settle on the scorecard. Unclaimed payouts use the new table.
- Fountain removal costs 40 gold. Leadroot, Wispwind and Thorncup have illustrated faces and thorn frames.
- The rail runs from zero to full power. Lock in a reachable wedge with F or the right stick button for +15% spread. Changing power or aim releases the lock.
- The title uses the lakeside course with typeset lettering and a crossed-club crest.

## Build 89 · Scenery loading

- The first scenery sheet loads from a full-resolution inline PNG with the original WebP as backup. The other two scenery sheets also have inline backups.
- The Mac app can recover failed file requests directly from the bundled game artwork. No save or gameplay changes.

## Build 88 · Persistent curses

Each visit adds three separate cards to your run deck. Spend 1 Focus to discard a curse without using the first-spell bonus. It can return on any reshuffle. Unplayed curses go to discard after the shot. Only the Glade fountain removes a copy permanently, for 30 gold once per visit. Holding duplicates of the same curse keeps the penalty active until the last copy leaves your hand. The same penalty applies once.

A saved Build 87 encounter in progress adopts its three curses. Earlier completed encounters stay unchanged.

## Build 87 · Curses in hand

- Vesper shuffles all three curses into the deck at once. They can land together or turn up on different shots. Only cards in hand affect the shot. A curse you leave in hand goes to discard after your swing and can return on a reshuffle.
- Leadroot cuts base distance by 25% and Wispwind increases base spread by 25%. Thorncup disables the one-putt circle completely, even with equipment or spell bonuses. A ball that drops into the cup still scores directly.
- Breaking any curse costs exactly 1 Focus. Breaking multiple curses on the same shot is allowed. Each break appears in the play history and has its own undo step. Deck order, Focus, penalties, and bonuses survive a reload.
- The cast preview, flight, putting guide, landing odds and rival planner share the same rules. A preview of a draw keeps unrevealed curses hidden. All permanent cards, rarities and the Classic starter deck stay unchanged.

## Build 86 · Vesper’s Threefold Curse

- One par 5 per nine has a witch encounter. Watchtower, Longwater, Hookwood and Scarlet Pass each receive all three curses in a single cast. Unused curses fade at the end of the hole.
- Illustrated four broom poses and three curse scenes in the golfers’ comic style. The reveal uses the current course, a moonlit runic circle and color-matched trails. It supports Quick pace, Reduced motion and skipping.
- Leadroot costs 10% of base distance, Wispwind adds 15% of base spread and Thorncup shrinks the one-putt zone by two yards. Each penalty can be broken by spending 1 Focus, without claiming a first-spell bonus.
- Campaign opponents weigh whether to break a curse. Standard draws, deck order, rewards, upgrades, permanent cards and practice modes remain intact. Checkpoints include the whole deal even during the animation.

## Build 85 · Six roster cuts

- Removed Distance Control (#15), Stinger (#22), Dispel (#23), Foot Wedge (#27), Barkskin (#61) and Badger Burrow (#92). Kept all other card IDs, rules and rarities. The ledger lists 83 regular rewards and three earned legendary cards.
- Preserved the 15-card Classic deck. Clean and Place replaces Badger Burrow for the Giant and Briar Patch replaces Barkskin for Sir Rowan in their Signature decks. Current Signature starters retain their serial numbers and upgrades on migration.
- Updated campfire opponents, card trials, tree deals, workshop upgrades, the printed catalog, starter previews and field notes. Saved hands, the next draw, old lies and undo states no longer bring back those six cards. A saved unfinished choice without a legal target is cancelled.
- Updated the ledger, list export, stroke estimates and per-golfer comparisons. A new copy of a removed card is never offered. Existing accepted rewards and completed purchases stay resolved.

## Build 84 · Illustrations and card play

- Removed the three curse IDs from play. Existing saves shed curse copies, even in pending choices, deck piles and shot history. Dispel costs one Focus and draws one card. A saved payment for it still grants the draw.
- The 32 original effects retain their wording. All card faces use the same starting type size on blank parchment. Lines shrink only when the measured text exceeds the available width or height. This includes upgraded, enchanted and discounted copies.
- Replaced 69 illustration scenes, including 32 Dwarf and Wizard alternatives. The art depicts the action, characters and magical effects. Reclaim now draws back a golf ball on a spiral of wind. No playing cards appear within the scenes.
- Opponents plan legal combinations from their own cards, compare water skips with other routes and reconsider their options after a draw or return. They can thin their decks with Practice Swing, protect valuable individual copies and retain changes between encounters in a run.
- The companion ledger lists 89 ordinary rewards and three earned legendaries. It supports review, copy, download, undo, alternate art, keyword filters and ranked comparisons. Rankings describe the value of adding a copy versus skipping. The game retains the existing rarities.
- The paired trials use eight golfers and 83 hole layouts. They separately measure immediate strokes, gold earned and the effect of keeping a permanently thinned deck. Results are estimates of the tested bot’s choices and depend on deck composition. Future Glade purchases are outside this test.

## Build 83.1 · Hand layout

- Shortcut numbers now hang from the bottom frame. They stay clear of the last rule and respond to the same pointer controls as the card. Hands of six through ten use the available width before overlapping the borders. Longer hands still fan out and expand on inspection.
- Deck counts and rarity stars sit on the bottom frame. They leave the whole text area clear on stacked prints and in the catalog.
- Extra draws leave the aiming camera in place. The illustrated card faces, wording, costs, effects and save format are unchanged from Build 83.

## Build 83 · Wildwood

- All card text appears on clean parchment. The horizontal divider, crossed clubs and decorative golf ball have been removed. Short effects are centered vertically and longer effects use the full panel. Original titles, illustrations and wording are retained.
- Twelve new permanent card IDs join the reward, shop, tree and trial systems. There are six new common cards, four uncommon cards and two rare cards. All twelve work without a trigger and have individual upgrade paths. The existing starter deck and retired list are unchanged.
- Lead applies on the first card of a shot. Clutch applies when the card costs at least one Focus and spends the last point. Rescue applies in the rough or sand. The check happens at payment, before refunds, draws or repeated casts. Daybreak grants +10% Distance and Lead adds another 10% of the original club stat for +20% total.
- The text for an active bonus lights up with a sun, jewel or leaf. Trial sets 13 and 14 show ordinary and triggered totals. All eight golfers are selectable. Camp rivals can plan card order around bonuses and discounts. The Glade tree shows both totals for a conditional enchantment.
- Choose a card by tapping or clicking it, or drag onto the course. Review the Focus cost, stat changes and keyword before committing. Drag back to the hand to cancel. A rapid second click on the same spot cannot accidentally play the adjacent card or shift the aim. The loading screen prepares the first hand before the deal.
- Scorecard choices display rarity stars and the deck index filters by new cards and rarity. A separate offline Card Ledger includes all 92 available cards and can export a proposed cut list. The ledger has no connection to a campaign save.
- Scramble previews the selected ball’s lie, penalties, result and wager where relevant. Select the ball on the course. Contract seals reflect the chosen landing and rewind with a Mulligan. Dwarf wager eligibility distinguishes opening and finishing bonuses.
- The comparative tests are deterministic bot runs with fresh loadouts. They cannot measure every course decision, long-term gold value or a player’s skill. The tests of the Mac package include JavaScriptCore logic, relaunch data, static signing and archive checks. They do not measure live GPU performance.

## Build 82

- The Glade tree is larger. Its canopy stays visible above the fountain, with separate targets for each stop. The Giant stands to the side of its face.
- All eleven offers appear on round stones with carved rims and colored runes. Pay in the curved lower part of a stone. It moves to the center and lights up before revealing the choices. Actual deck cards retain their text and artwork.
- Choose one of two or three distinct deals per visit. Five new enchantments join the previous six offers. Hover over an enchantment to see the number of eligible cards. Payment and eligible choices survive reloading.
- Dawncall (45 gold) puts the selected copy in every opening hand. Up to two cards can be marked this way. The rest of the deck still shuffles for every hole.
- Sunforge (30 gold) adds 15% of the club’s original Distance to a card that boosts Distance. Stillwind (30 gold) removes 15% of the original Spread on a card that already reduces Spread. Workshop ranks still apply.
- Wellspring (40 gold) draws one extra card on play. Briarfall (25 gold) grants +1 Topple. Each copy can have one enchantment. Echo duplicates the workshop rank and leaves the enchantment on the original. Removing or transforming an enchanted card releases its enchantment.
- The on-course golfer is a full stick figure with an articulated swing, follow-through and walking stride. The Glade and gallery keep the illustrated golfer sprites.
- The course HUD keeps the wooden power slider, minimap, wind and full-power odds. Removed the numeric power, deck readouts, trajectory height, weather explanation and map toolbar. The reticle stays at full power while you judge the shot. Club yardage, accuracy and collision rules are unchanged for unenchanted cards.
- Dwarf wagers appear as parchment contracts with a signature, seal, stake, payout and live objective progress. Course cliffs have a softer illustrated border.

## Build 81

- Power adjusts the swing. The aim ring, camera, route and card previews, minimap and odds stay at full power for that club and bearing.
- The marshal pays at his desk. An interrupted walk leaves the purse there. The ledger remembers a completed payout. Practice and end-of-run results settle directly because there is no Glade visit.
- A wager slip shows the dwarf, objective, stake and total return. The next tee adds live progress, and the scorecard records the outcome.
- Removed collectible course rings and the two shop attendants. The three fixed travel gates, equipment sales and three wagering dwarves remain.
- Glade pedestrians use the golfers’ world scale. Retimed all eight golfers’ stride drawings, excluded overlapping middle poses and switched turns to single silhouettes. Walks still follow ground distance.

## Build 80

- The title opens with two images. The campaign preview, practice atlas, golfer sheets and Glade artwork load as needed. Settings and controller pages open without loading any more images.
- The course is painted in stages behind an illustrated loading screen. The indicator animates separately from the canvas and respects reduced motion. Skipping the flyover still waits for a finished course.
- Where supported, the minimap uses an asynchronous snapshot of the finished course. Older browsers can use the existing direct drawing path.
- The Mac app includes unpacked artwork and a compact game page. Matching releases skip the initial cache rebuild. Previous Mac launchers receive the game changes through the local HTML, but need the new app for this packaging improvement.
- No changes to golf rules, art resolution, cards, controls or save format.

## Build 79

The expansion started from the playable 2D Build 78. The latest change was the simplified Outcome odds panel.

### On the course

- Restored the original vertical oak power bar, brass handle, blue stone, and matching wood and parchment design on the hole, full map and tutorial. Drag down to shorten the shot or up to add power. Move sideways while holding the grip to make smaller adjustments. Cancelling restores the previous power.
- The default odds panel shows at most three results. It omits the bars, icons and low-probability results below 5%, with an exception for penalty risk. The displayed subset can total less than 100%. The + in its heading reveals the full breakdown. The same setting expands the card comparison from four changes to the detailed table.
- Kept manual judgment of power, automatic putting, the optional wedge lock, and no distance-to-flag readout. The number beside the grip is the selected shot distance. The grip stays in place on the full map and while aiming.
- Matched the landing, penalty, putting, played-card and Undo readouts to the course HUD. Aligned deals, discards and spell trails with their new targets.
- Added a faint original shot, brighter prospective shot, curved path and finish markers for live card previews. The rim distinguishes penalty danger from other trouble. Previews use a private copy of the shot, hand and shuffle state. They include stacked cards, costs, club, distance, spread, wind, bounce, roll and changes to landing chances. Mouse, keyboard and controller selection share this calculation.
- Expanded first-contact effects, bounce, roll, tree and rock deflections, secondary collisions, wet grass, snow drag, and slick ice. Prediction and play use the same terrain rules.
- Added flyovers, route cues, tracked shots and skippable highlights made from the actual shot. The result separates carry, roll and final lie. Only the chosen Scramble ball earns a result. Automatic putts have their own pacing and feedback.
- Added 12 shot awards including recovery, long drives, precision, skips, rebounds and spell combinations. The award payout is capped at 9 gold per shot. Added golfer reactions and score effects for birdies, eagles and aces.

### Courses and scenery

- Blended trees into seasonal terrain with contact shading, ground cover, softened bases and movement. Adjusted foliage visibility near the ball. Added wildlife, reflections, water detail, particles, snow tracks, weather and lighting.
- Added clear skies, overcast, fog, light rain, rain, thunder, frost and snow. Conditions persist for the hole. Rain softens bounce and roll, ice speeds travel, and high shots are more vulnerable to strong wind.
- Matched all nine Pine Hollow greens to the original par-specific scale, preserving green proportions, pins, tees, pars and yardages. The larger greens occupy a little more adjoining terrain. Adjusted camera framing and map margins.
- Rescaled the golfer and tee box together. Moved both markers to the front edge facing the green. Updated the atlas and next-hole maps, including diagonals and all 83 layouts.
- Added Foxfire Run with nine alternative practice layouts, three fixed gates, safe routes and optional riskier lines. Added precision landing marks on 81 layouts. The existing campaign stays four nines.

### Cards, equipment and the Glade

- Added upgraded card frames, animated casting, hand movement, reshuffles, spell trails, exile effects, rarity highlights, stat changes and undo feedback.
- Added the Illuminator in the Pro Shop. Upgrade one physical copy of a card through ranks II and III, then choose one of two rank IV paths. Other copies keep their own progress. A copied card inherits its upgrade and a transformed card gets a fresh identity.
- Kept 40 common, 22 uncommon and 15 rare cards in the ordinary pool. Added three conditional legendary rewards outside that pool. Long Drive can reveal Sunhart, Water Skip can reveal Moonwake, and Magical Combination can reveal Cometglass. Each can be offered once per run. Retired cards stay out.
- Added six equipment sets across 105 shop clubs and 24 balls. Stormcaller helps with wind, Treasure Hunter with gold, Druid with rough and trees, Pyromancer with spell power, Frost with roll and Knight with recovery. The equipped clubs and active ball determine pair and full bonuses. Shop comparisons show the effects of changing gear.
- Added shopkeeper and visiting merchant art, greetings, golfer reactions, movement, flags, lanterns, smoke, fireflies, approach animations, skippable transitions, stock and affordability cues, and recurring merchant discounts.
- Added optional golfer-specific opening decks, preferred sets, reactions and gallery artwork for all eight golfers. Kept their illustrated 2D bodies and club poses.

### Modes, records and tools

- Added Daily Draw, Weekly Cup, Endless, six Ascension tiers, Ghost Round, a three-round tournament against seven simulated golfers, and Custom Run. Date-based challenges and records are local.
- Added a nine-section journal covering career, rounds, golfers, courses, cards, equipment, the Glade, honors and secrets. It tracks posted results, discoveries, set progress, spending, best performances and ghost paths. Added unlockable palette choices, ball trails, alternate illustrations and foil treatments.
- Added Course Workshop with terrain, hazards, objects, gates, multiple holes, undo and redo, validation, practice testing, local saves and JSON import and export. The packaged Mac app includes the new native file dialogs.
- Added 14 contextual lessons, tutorial replay, adjustable pace, motion and effects settings, course detail, camera, replay, audio, difficulty and control options. Added an original music track, terrain ambience and separate volume controls.
- Bounded the prediction cache, reused repeated and zero-spread calculations, cached drawing work and pooled spell effects. Updated the offline startup and Mac package.
- Updated save format 55 to 56, preserved older runs and added per-copy card data and repeat-safe career records. Tested recovery with isolated data. The distribution excludes personal saves.

### Earlier work carried forward

- The prior 2D builds established the three-card scorecard reward and Skip, paid tree offers, rarity colors, 43 tavern wagers, seated campfire challengers, Glade routing, and a fresh full-deck shuffle on every tee.
- The preceding animation passes used whole-figure walk, idle and swing art, added in-between poses, tuned movement to footsteps and club contact, and enlarged the Dwarf by 20% on the course and in the Glade. Build 78 introduced the nine Pine Hollow holes. Build 79 refines their scale and adds a separate set of variants.

## Tests and limits

- The game survey covered 3,320 simulated practice holes across 83 layouts and eight golfers. It also compared opening risks and 4,000 shop sequences. See the separate review for recommendations. The survey screenshots predate the restored HUD.
- The regression checks covered 9,960 physics comparisons, 3,984 tee setups, 3,200 card comparisons, all 160 final upgrade paths, 129 shop items, 592 weather cases and 1,920 editor shots. A 36-hole campaign ran in JavaScriptCore with simulated browser APIs and reloads.
- The final HUD check exercised seven window shapes, 70 grip positions, 14 cancellations, keyboard and simulated controller input, compact and detailed odds, and the 20-row comparison. Changing the display leaves the forecast and game state intact.
- The four requested exclusions remain outside this expansion. There are no new random fantasy encounters, dynamic course events, manual putting or rival and boss encounters. The existing campfire challenge and the requested tournament remain.
- The game has one active run and a recovery copy. Starting another scored mode can replace the current run after a warning. Practice and workshop tests are separate. The tournament field uses shot physics without a persistent deck or shopping strategy.
- The Mac app is signed locally. Native fullscreen, physical gamepad, speakers and native file dialogs have not been verified hands-on. The tests do not establish a sustained frame rate on your Mac.
