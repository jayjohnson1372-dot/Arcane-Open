#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../.."
root="$PWD"
src="$root/work/macOS"
game="${1:-$root/outputs/Arcane Open.html}"
dest="${2:-$root/outputs/Arcane Open.app}"
if [[ -e "$dest" ]]; then echo "App already exists at $dest. Publish game changes to outputs/Arcane Open.html." >&2; exit 1; fi
stage="$(mktemp -d "$TMPDIR/arcane-pack.XXXXXX")"
cleanup() { rm -rf "$stage"; }
trap cleanup EXIT
app="$stage/Arcane Open.app"
contents="$app/Contents"
mkdir -p "$contents/MacOS" "$contents/Resources"
xcrun clang -Wall -Werror -Wno-deprecated-declarations -fobjc-arc -Os -arch x86_64 -arch arm64 -mmacosx-version-min=12.0 "$src/ArcaneOpen.m" -framework Cocoa -framework WebKit -framework GameController -o "$contents/MacOS/ArcaneOpen"
cp -X "$src/Game.icns" "$contents/Resources/"
xcrun clang -Wall -Werror -fobjc-arc -Os -framework Foundation "$src/PackGame.m" -o "$stage/PackGame"
"$stage/PackGame" "$game" "$contents/Resources/Game"
python3 - "$contents/Info.plist" "$game" <<'PY'
import plistlib,sys,pathlib,os,base64,hashlib
digest=hashlib.sha256()
with open(sys.argv[2],'rb') as game:
    for block in iter(lambda:game.read(1024*1024),b''): digest.update(block)
loc=os.environ.get('ARCANE_LOCATION')
if not loc:
    try: loc=str((pathlib.Path.cwd()/'outputs/Arcane Open.html').relative_to(pathlib.Path.home()))
    except ValueError: loc='Documents/Arcane Open/outputs/Arcane Open.html'

info=dict(CFBundleDevelopmentRegion="en",CFBundleInfoDictionaryVersion="6.0",
          CFBundleName="Arcane Open",CFBundleDisplayName="Arcane Open",
          CFBundleIdentifier="com.jayjohnson.arcaneopen",
          CFBundleExecutable="ArcaneOpen",CFBundleIconFile="Game.icns",
          CFBundlePackageType="APPL",CFBundleShortVersionString="1.8.18",CFBundleVersion="102",
          LSMinimumSystemVersion="12.0",LSApplicationCategoryType="public.app-category.sports-games",
          NSHighResolutionCapable=True,NSSupportsAutomaticGraphicsSwitching=True,
          NSPrincipalClass="NSApplication",NSQuitAlwaysKeepsWindows=False,
          NSDocumentsFolderUsageDescription="Arcane Open checks its local game file in Documents for updates when you play.",
          ArcanePublishPath=loc,ArcaneGameSize=os.path.getsize(sys.argv[2]),
          ArcaneGameDigest=base64.b64encode(digest.digest()).decode())
with open(sys.argv[1],'wb') as dest: plistlib.dump(info,dest)
PY
plutil -lint "$contents/Info.plist"
xcrun clang -Wall -Werror -fobjc-arc -Os -mmacosx-version-min=12.0 "$src/SourceTests.m" -framework Foundation -o "$stage/SourceTests"
"$stage/SourceTests" "$contents/Resources/Game/Arcane Open.html" "$game" "$stage" "$contents/Info.plist"
# Finder can add folder metadata immediately under iCloud Documents.
xattr -rd com.apple.FinderInfo "$app" 2>/dev/null || true
xattr -rd com.apple.ResourceFork "$app" 2>/dev/null || true
codesign -s - --timestamp=none --identifier com.jayjohnson.arcaneopen "$app"
codesign --verify --strict --verbose=2 "$app"
lipo -archs "$contents/MacOS/ArcaneOpen"
ditto -c -k --norsrc --keepParent "$app" "$dest.zip"
mv "$app" "$dest"
echo "Built $dest"
