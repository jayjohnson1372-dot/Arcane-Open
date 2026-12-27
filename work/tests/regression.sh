#!/bin/bash
# Runs against the current modules by default. PACK can point to bundled HTML.
set -eu
cd "$(dirname "$0")/.."
unset BASE ART INK CHARM BLESS REDUCE
t="${OUT:-$PWD/../outputs/regression}"
mkdir -p "$t"
t="$(cd "$t" && pwd)"
echo "Start" > "$t"/status.log
check(){
 local job="$1" key="${2:-$1}"
 if OUT="$t/$key" node tests/run.cjs "$job" > "$t/$key.log" 2>&1; then
  echo "PASS $key" >> "$t"/status.log
 else
  echo "FAIL $key" >> "$t"/status.log
 fi
}
for test in figure102 counter102 brawl102 scenery102 ground101 soil101 feedback101 twilight100 course100 glade100 starts97 later97 glade97 fairway97 burrow97 trail98 rim98 fair98 gopher95 open90 witch-green witch-run curse-pool curse-physics witch cuts clear-saves tactics editions original-copy badgeink steadyaim parchment grasp tabfit witness shelf wildwood chain baselines heart stones enchant regalia marshal deed links gait oak contact plate scale routesAudit sets studio sky town theatre ensemble series hall colors rarities drafting coach settings campaign recovery reuse gates fauna overviewAudit; do check "$test"; done
for INK in '' 2 3 4 5; do export INK; check preview "preview${INK:-1}";done
for CHARM in surge still well; do export CHARM; check preview "engraved-$CHARM"; done
unset CHARM INK
export BLESS=1
check campaign blessedCampaign
unset BLESS
export REDUCE=1
for test in grasp tabfit chain heart stones enchant regalia marshal; do check "$test" "reduced-$test"; done
unset REDUCE
if grep -q ^FAIL "$t"/status.log; then cat "$t"/status.log; exit 1; fi; echo "Complete" >> "$t"/status.log
cat "$t"/status.log
