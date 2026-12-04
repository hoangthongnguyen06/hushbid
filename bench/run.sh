#!/usr/bin/env bash
# Runs bench/gas.txtar inside a gnolang/gno checkout (chain/mainnet branch,
# what the Onyx testnet runs) and prints a gas table.
#   bench/run.sh ~/src/gno
set -euo pipefail
GNO="${1:?path to a gnolang/gno checkout}"
HERE="$(cd "$(dirname "$0")" && pwd)"
TD="$GNO/gno.land/pkg/integration/testdata"
cp "$HERE/gas.txtar" "$TD/zz_hushbid_gas.txtar"
# Test nodes live 120 s by default; a run waits out two auction windows.
SCRIPT="$GNO/gno.land/pkg/integration/testscript_gnoland.go"
cp "$SCRIPT" "$SCRIPT.bak"
sed -i.tmp 's/const nodeMaxLifespan = time.Second \* 120/const nodeMaxLifespan = time.Minute * 30/' "$SCRIPT" && rm -f "$SCRIPT.tmp"
trap 'rm -f "$TD/zz_hushbid_gas.txtar"; mv "$SCRIPT.bak" "$SCRIPT"' EXIT
LOG="$HERE/.last-run.log"
(cd "$GNO/gno.land/pkg/integration" && TESTWORK=true go test -run 'TestTestdata/zz_hushbid_gas' -timeout 30m -v . 2>&1 | tee "$LOG" | grep -E '^(---|ok|FAIL|PASS)' || true)
WORK=$(grep -o 'WORK=[^ ]*' "$LOG" | head -1 | cut -d= -f2)
[ -d "$WORK/out" ] || { echo "no results; see $LOG"; exit 1; }
python3 "$HERE/table.py" "$WORK/out" | tee "$HERE/results.md"
