#!/bin/bash
# Run from work. Cover all golfers and layouts with a skip control.
set -eu
unset ART NO_BONUS STOCK RESET INCLUDE BASE SIGNATURE_ONLY PACK
export OUT="${OUT:-$PWD/../outputs/benchmarks}" TABLE=roster COURSES=2,8,1,6,7,4,0,3,5
export FULL="${FULL:-0}" START="${START:-84}" ROUNDS="${ROUNDS:-16}"
case "$OUT" in
  /*) dir="$OUT" ;;
  *) dir="tests/$OUT" ;;
esac
mkdir -p "$dir"
key="${KEY:-ledger}"
jobs=()
names=()
for i in 0 1 2 3; do
 name="$key-$i"
 names+=("$name")
 HEROES=$i,$((i+4)) BATCH="$name" node tests/run.cjs woodland-sim >"$dir/$name.log" 2>&1 &
 jobs+=("$!")
done
result=0
for task in "${jobs[@]}"; do
 wait "$task" || result=1
done
if [ "$result" -ne 0 ]; then
 tail -n 14 "$dir/$key-"*.log
 exit "$result"
fi
export FILES="$(IFS=,;echo "${names[*]}")" KEY="$key"
node tests/run.cjs woodland-report >"$dir/$key.summary"
head -n 10 "$dir/$key.summary"
tail -n 6 "$dir/$key.summary"
