#!/usr/bin/env bash
# Deploy a committed ref to the shared stage env: https://sydeco-server.tail244657.ts.net
#
#   bash scripts/deploy-stage.sh              # HEAD
#   bash scripts/deploy-stage.sh my-branch    # any ref; uncommitted changes are never deployed
#
# Needs Tailscale up and tailnet SSH as sydeco@sydeco-server. The new build is made beside the
# live one, swapped in, and health-checked; if it does not answer, the previous build comes back.
set -euo pipefail

HOST=sydeco@sydeco-server
ref="${1:-HEAD}"
sha="$(git rev-parse --short "$ref^{commit}")"
who="$(git config user.name || whoami)"
incoming="sydeco-stage.incoming.$sha.$$"

echo "stage: uploading $ref ($sha)"
git archive --format=tar "$sha" | ssh "$HOST" "mkdir ~/$incoming && tar -x -C ~/$incoming"

echo "stage: installing and building on the server (2-3 min)"
ssh "$HOST" "bash -s -- $(printf '%q ' "$incoming" "$sha" "$ref" "$who")" <<'REMOTE'
set -euo pipefail
incoming=$1 sha=$2 ref=$3 who=$4
cd ~
exec 9>~/.sydeco-stage.lock
flock -n 9 || { rm -rf "$incoming"; echo "stage: another deploy is running; retry shortly" >&2; exit 1; }
export PATH=$HOME/node22/bin:$PATH

cd "$incoming"
# next/font/google fetches fonts at build time and the request drops intermittently: one retry,
# same as ship.sh.
npm ci --no-audit --no-fund >~/sydeco-stage-build.log 2>&1 \
  && { npm run build >>~/sydeco-stage-build.log 2>&1 || npm run build >>~/sydeco-stage-build.log 2>&1; } \
  || { tail -25 ~/sydeco-stage-build.log >&2; cd ~; rm -rf "$incoming"; echo "stage: build failed; live stage untouched" >&2; exit 1; }
echo "$sha $ref deployed by $who at $(date -Is)" > DEPLOYED
cd ~

up() { for _ in $(seq 30); do curl -fs -o /dev/null http://127.0.0.1:3000/en && return 0; sleep 1; done; return 1; }
rm -rf sydeco-stage.prev && mv sydeco-stage sydeco-stage.prev && mv "$incoming" sydeco-stage
sudo -n systemctl restart sydeco-stage
if ! up; then
  rm -rf sydeco-stage.failed && mv sydeco-stage sydeco-stage.failed && mv sydeco-stage.prev sydeco-stage
  sudo -n systemctl restart sydeco-stage
  echo "stage: $sha did not answer on /en; rolled back (journalctl -u sydeco-stage)" >&2
  exit 1
fi
REMOTE
echo "stage: live — https://sydeco-server.tail244657.ts.net ($sha)"
