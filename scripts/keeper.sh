#!/usr/bin/env bash
# Hushbid keeper: does the chores nobody wants to wait for.
#   - settles every auction-house lot whose reveal window has closed
#   - settles the billboard slot when it is due, then opens the next one
#
# Every action it takes is permissionless: anyone could make the same calls.
# The keeper only spends gas, it never touches bids or deposits.
#
#   KEY=hb-keeper GNOKEY_HOME=~/.hushbid-keys PASSWORD_FILE=... scripts/keeper.sh
set -euo pipefail

NS="${NS:-g1gk2pslhmpps3net7957gm64tw3lu97dw20jrnz}"
HOUSE="${HOUSE:-gno.land/r/$NS/house/v1}"
BILLBOARD="${BILLBOARD:-gno.land/r/$NS/billboard/v1}"
REMOTE="${REMOTE:-https://rpc.latest.testnets.gno.land:443}"
CHAINID="${CHAINID:-onyx-1}"
KEY="${KEY:?set KEY}"
HOME_DIR="${GNOKEY_HOME:?set GNOKEY_HOME}"
PASSWORD_FILE="${PASSWORD_FILE:?set PASSWORD_FILE}"
DRY_RUN="${DRY_RUN:-}"
# Onyx charges 1ugnot per 1000 gas wanted: 30M gas wanted needs 30000ugnot.
GAS_FEE="${GAS_FEE:-40000ugnot}"
# After a billboard slot closes with no bids, wait this long before opening
# the next one, so an empty billboard doesn't burn gas around the clock.
# Anyone can still open a slot sooner from the Bidding Desk.
IDLE_HOURS="${IDLE_HOURS:-6}"

render() { # pkg path -> raw Render output
  gnokey query vm/qrender -data "$1:$2" -remote "$REMOTE" 2>/dev/null | sed -n 's/^data: //p'
}

call() { # pkg func args...
  local pkg=$1 fn=$2; shift 2
  local args=(); for a in "$@"; do args+=(-args "$a"); done
  echo "-> $fn ${*:-} on $pkg"
  if [ -n "$DRY_RUN" ]; then return 0; fi
  gnokey maketx call -home "$HOME_DIR" -insecure-password-stdin \
    -pkgpath "$pkg" -func "$fn" ${args[@]+"${args[@]}"} \
    -gas-fee "$GAS_FEE" -gas-wanted 30000000 \
    -chainid "$CHAINID" -remote "$REMOTE" -broadcast "$KEY" <"$PASSWORD_FILE" 2>&1 \
    | grep -E '^OK|Data: |log:' | head -2 || true
}

done_any=""

# 1. auction house: settle every lot waiting for it
for id in $(render "$HOUSE" "api/lots" | jq -r '.lots[] | select(.phase == "settle") | .id'); do
  call "$HOUSE" Settle "$id"; done_any=1
done

# 2. billboard: settle if due, then keep a slot open
state=$(render "$BILLBOARD" "api/state")
phase=$(echo "$state" | jq -r '.slot.phase // "none"')
slot=$(echo "$state" | jq -r '.slot.id // ""')
bids=$(echo "$state" | jq -r '.slot.bids // 0')
idle=$(echo "$state" | jq -r '(.now - (.slot.revealEnd // 0)) / 3600 | floor')
if [ "$phase" = "settle" ]; then
  call "$BILLBOARD" Settle "$slot"; done_any=1; phase="settled"
fi
if [ "$phase" = "none" ] || { [ "$phase" = "settled" ] && { [ "$bids" -gt 0 ] || [ "$idle" -ge "$IDLE_HOURS" ]; }; }; then
  call "$BILLBOARD" OpenSlot; done_any=1
elif [ "$phase" = "settled" ]; then
  echo "billboard slot $slot closed empty ${idle}h ago; next one opens after ${IDLE_HOURS}h"
  done_any=1
fi

[ -n "$done_any" ] || echo "nothing to do (billboard slot ${slot:-none}: $phase)"
