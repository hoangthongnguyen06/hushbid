#!/usr/bin/env bash
# Rewrite package paths from the local "hushbid" namespace to yours.
#
#   scripts/set-namespace.sh g1youraddress...     # address namespace (no registration needed)
#   scripts/set-namespace.sh myname               # a name you registered in r/sys/users
#
# Moves gno.land/{p,r}/hushbid/* to gno.land/{p,r}/<ns>/* and updates every
# import, gnomod.toml and the web helper's default realm.
set -euo pipefail
NS="${1:?usage: $0 <namespace>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

[[ "$NS" =~ ^[a-z0-9_]+$ ]] || { echo "namespace must be lowercase letters, digits or _"; exit 1; }
[ -d gno.land/p/hushbid ] || { echo "already renamed (gno.land/p/hushbid missing)"; exit 1; }

files=$(grep -rl 'gno.land/[pr]/hushbid/' gno.land web README.md scripts/deploy.sh || true)
for f in $files; do
  sed -i.bak -e "s#gno.land/p/hushbid/#gno.land/p/${NS}/#g" -e "s#gno.land/r/hushbid/#gno.land/r/${NS}/#g" "$f" && rm "$f.bak"
done
mv gno.land/p/hushbid "gno.land/p/${NS}"
mv gno.land/r/hushbid "gno.land/r/${NS}"
echo "Namespace set to ${NS}. Run the tests again before deploying."
