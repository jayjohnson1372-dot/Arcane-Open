# Arcane Open for macOS

The app can run directly from its extracted folder. It prefers the published game in this project’s `outputs/Arcane Open.html`. The build script stores that path relative to the home directory in `ArcanePublishPath`. The app also contains a complete copy for offline play when it cannot read the project file.

The native window in `work/macOS/ArcaneOpen.m` embeds a WKWebView. WebKit runs the JavaScript and draws the game using Canvas 2D. Apple Clang builds the Objective-C host for both arm64 and x86_64. Python builds the offline page. Players only need the finished application.

## How artwork loads

The Mac ZIP includes an offline Game folder with a compact page and numbered image files. On startup the native app can load that folder immediately if there is no project file. When present, the project file is checked on a background queue. An identical release uses the prepared Game folder. A different release still uses the local cache and update checks. The separate HTML release remains self-contained.

## Publishing a game change

Publish the validated HTML to that same location. Staging files under `work` does not change the running app. An atomic file replacement is preferred. Keep the title tag and the read-only `window.arcaneUpdateReady` getter provided by `work/build.py`. The native window checks the local file about every five seconds, waits for a stable version, and checks the getter before reloading. Updates wait while a player is choosing a golfer, viewing a tutorial, or playing. Command-U checks manually. Relaunching also selects the most recent complete publication.

The app uses the default persistent WebKit data store for its bundle identifier. Browser saves remain in the original browser. The game does not need a network service.

## Building the native window

Run `bash work/macOS/build.sh` from the project root on a Mac with the command line tools. The script accepts the source HTML and an unused destination ending in .app. It compiles for Intel and Apple silicon, runs the update checks, signs locally, verifies the app and writes a zip alongside it. Use the zip to move the app out of a synced folder. Some cloud drives attach Finder metadata that affects strict signature verification.

The delivered app is locally signed for this Mac. Public distribution would require separate signing and notarization.

## Loading artwork on Mac

Version 1.1 reads the numbered image records from the single published game on a background queue. It places the small HTML page and its artwork together under the game’s own folder in the Mac caches directory. Only that folder is available to the WebKit page. A manifest checks the source and each file on the next launch. A missing image triggers a rebuild. The artwork cache holds no saves.

The standalone page and the cached page share the loader in `work/startup.js` and `work/boot.js`. A failed image gets another attempt, then the loader shows a retry button. The app also supports a standalone game with no cache when local storage for the files is unavailable.

## Dock icon

The finished `Game.icns` is already included. To repack it from `ArcaneIcon.png`, install `@napi-rs/canvas` and run `node work/macOS/Icon.cjs /tmp/Arcane.iconset` from the source root before rebuilding. The script writes ten sizes, including planar entries with alpha masks for small Finder views. Use `iconutil -c iconset work/macOS/Game.icns -o /tmp/Arcane-Check.iconset` to inspect the decoded sizes. The Mac icon belongs to the app bundle. Publishing the HTML alone cannot update it.
