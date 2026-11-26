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

up() {
  local deadline=$((SECONDS + 30)) status
  while (( SECONDS < deadline )); do
    if status=$(curl -fs --max-time 2 -o /dev/null -w '%{http_code}' http://127.0.0.1:3000/en) && [[ $status == 200 ]]; then
      return 0
    fi
    sleep 1
  done
  return 1
}

[[ -d sydeco-stage ]] || { echo "stage: live directory missing; check sydeco-stage.prev" >&2; exit 1; }
rm -rf sydeco-stage.prev
mv sydeco-stage sydeco-stage.prev
if mv "$incoming" sydeco-stage; then
  if sudo -n systemctl restart sydeco-stage && up; then
    exit 0
  fi
  mv sydeco-stage "$incoming"
fi
mv sydeco-stage.prev sydeco-stage
if sudo -n systemctl restart sydeco-stage && up; then
  echo "stage: $sha failed; previous release restored and healthy" >&2
else
  echo "stage: previous release restored on disk but unhealthy; inspect journalctl -u sydeco-stage" >&2
fi
rm -rf sydeco-stage.failed
mv "$incoming" sydeco-stage.failed
exit 1
REMOTE
echo "stage: live — https://sydeco-server.tail244657.ts.net ($sha)"
