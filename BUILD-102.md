# The Arcane Open · Build 102

## Playing on Mac

Open the new **Arcane Open.app** to see the wizard-hat golf ball in the Dock. The icon lives in the app bundle, so opening the updated game through an older launcher will still show its earlier icon. The Mac app keeps the same bundle identifier and save location. The standalone HTML is a separate offline option with its own browser saves.

## What changed

- **Time of day.** The earlier round clock is back. Morning progresses through daylight, sunset, twilight and moonlight. Low sun lights the grass, treetops and roofs while distant ground and shaded edges cool. The weather softens the light. The ball, pin, aiming guide, hand and HUD stay legible.
- **Golfer scale.** Each of the 83 layouts has an individual size setting. The golfer, contact point and visible tee scale together during a camera move. The existing Dwarf size bonus and the Giant’s and Wizard’s relative sizes remain in effect. The Glade uses its own existing scale.
- **Character depth.** Whole illustrated frames catch light on the side facing the sun. Hems, sleeves and boots take cooler shade. Ground shadows follow the current pose, and contact darkens under the supporting foot. The counter, campfire and tavern use warmer local light. The golfer’s stroke timing and the registered location of the clubhead are unchanged.
- **Trees.** Wind moves the outer foliage more than the trunks. Direction, strength and timing vary with local wind, species and placement. Grass, snow, contact shadows and the order of overlapping branches help the trees sit in the landscape. Reduced motion keeps the foliage still.
- **Glade.** The clearing follows the round’s light. Worn paths, moss, softer banks and shadows connect the existing tents, fountain and fire. The lamps and the path to the selected stop give feedback as you explore. The layout and walking routes remain familiar.
- **Pro Shop.** Tobias Tusk, a walrus clubmaker, and Merrit Quill, a magpie scrivener, each have nine illustrated frames. The shop faces the back wall of the tent. Three balls and three larger clubs rest on velvet on the counter. The smaller wood panels show names, prices, equipment comparisons and trade choices. Purchased stock leaves a marker in its place. Existing prices, discounts and inventory rules are unchanged.
- **Tavern.** Twenty-four additional drawings bridge the original twelve poses. A windup, two impacts, a tumble and a recovery share a clock with the sound effects. The same sequence plays beside the cart and inside the tavern panel. Reduced motion holds a quiet pose.
- **Mac icon.** A golf ball in a purple wizard hat replaces the Phoenix design. Small Finder versions use separate colour and alpha entries. All ten sizes were decoded from the finished bundle and checked against the intended artwork.

## Other fixes

The overview now includes the full-power ring when a club carries beyond a short green. Adjusting power still leaves the reference in place. Winter tee surrounds match the snow. The shop labels an item traded away during the same visit as **Traded in**. The extra art loads by scene. Reused frames, small lighting layers and bounded caches limit repeated drawing work.

## Verification

- The [hole review](HOLE-REVIEW.csv) records all nine courses. The heights in pixels are the in-game figure scale at the opening driver view at 1440 × 900, measured separately for each golfer. The base figure size is the authored value before camera and golfer adjustments. The review compares Builds 101 and 102. Par, yardage, ground scale and measured green area matched.
- The tee check covered 15,936 combinations of golfer, club, stance and view. The overview check covered 1,992 combinations of golfer, club and layout. The course tests covered 4,907 surveyed objects, 1,920 wind cases and 478,080 sampled first contacts.
- The sprite test compared coverage in 82 poses. The tavern test checked every painted frame and audio cues at 24, 30, 60 and 120 simulated updates per second. Both shopkeepers were tested across three window shapes with purchase, insufficient funds, trading, returning, sold stock and reloading.
- The automated campaign uses the game’s physics and reloads at each turn. The game was also captured from the packaged code using a deterministic test player, including the Dwarf at The Switchback, the Giant at Lantern Isle, a walk across the Glade and both shopkeepers.

## Runtime and limits

An Objective-C window hosts Apple’s WKWebView. WebKit runs the game’s JavaScript and renders the 2D canvas. There is no Electron runtime or local server. From the source root, run `python3 work/build.py` to bundle the offline HTML and then `bash work/macOS/build.sh` on a Mac with Apple’s command line tools. Clang builds the native host for Intel and Apple silicon. The local build script assembles the resources, checks the update path, signs the app locally and creates the ZIP.

The app is ad hoc signed for local use. It has no Apple notarization. The isolated test environment could verify the compiled host and render the packaged game in the test harness, but it could not start a live WebKit window. Live Mac FPS and launch time remain unmeasured. The recording uses a fixed 30 fps timeline. In a five-hole software-rendering comparison during this pass, the median drawing time across the sample rose from about 41 to 44 ms. That test uses a different renderer and cannot predict the native app’s frame rate.
