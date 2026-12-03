#!/usr/bin/env bash
# Deploy Hushbid to the Gno.land testnet, in dependency order.
#
#   KEY=mykey scripts/deploy.sh
#
# Run scripts/set-namespace.sh first: the hushbid namespace is not yours on
# chain. Package paths are read from the gnomod.toml files.
set -euo pipefail
KEY="${KEY:?set KEY to your gnokey key name}"
CHAINID="${CHAINID:-onyx-1}"
REMOTE="${REMOTE:-https://rpc.latest.testnets.gno.land:443}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

modpath() { sed -n 's/^module = "\(.*\)"/\1/p' "$1/gnomod.toml"; }

deploy() {
  local dir="$1" path
  path="$(modpath "$dir")"
  echo "==> addpkg $path"
  gnokey maketx addpkg \
    -pkgpath "$path" -pkgdir "$dir" \
    -gas-fee 1000000ugnot -gas-wanted 50000000 \
    -chainid "$CHAINID" -remote "$REMOTE" -broadcast \
    "$KEY"
  sleep 8 # the testnet enables a new package a few seconds after addpkg
}

cd "$ROOT/gno.land"
deploy "$(ls -d p/*/sealedauction)"
deploy "$(ls -d r/*/house)"
deploy "$(ls -d r/*/relics)"   # its init registers the collection with the house
echo "Done. Open https://latest.testnets.gno.land/$(modpath "$(ls -d r/*/house)" | sed 's#^gno.land/##')"
