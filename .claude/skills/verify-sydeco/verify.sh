#!/usr/bin/env bash
# Proves the Sydeco site works: every locale, every page route, both API validation paths.
# Usage: bash .claude/skills/verify-sydeco/verify.sh
# Writes PASS/FAIL lines to .verify/last-run.txt. Exit 1 if anything failed.
set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
OUT="$ROOT/.verify"
PORT="${PORT:-3123}"
BASE="http://localhost:$PORT"
mkdir -p "$OUT"
: > "$OUT/last-run.txt"

fail=0
pass=0
say() { printf '%s\n' "$*" >> "$OUT/last-run.txt"; }

check() { # check <label> <expected> <actual>
  if [ "$2" = "$3" ]; then
    pass=$((pass + 1)); say "PASS  $1 ($3)"
  else
    fail=$((fail + 1)); say "FAIL  $1 (expected $2, got $3)"
  fi
}

contains() { # contains <label> <needle> <haystack>
  # here-string, not a pipe: `printf | grep -q` under `set -o pipefail` dies with SIGPIPE
  # (exit 141) once the haystack passes the 64KB pipe buffer — a found match counted as FAIL.
  if grep -qF -- "$2" <<< "$3"; then
    pass=$((pass + 1)); say "PASS  $1"
  else
    fail=$((fail + 1)); say "FAIL  $1 (missing: $2)"
  fi
}

# --- launch, only if the port is free -------------------------------------------------
# `lsof` is absent on Windows and on the GitHub runner image, so a bare `lsof` check
# reports "free" for a port that is actually serving. That made this script delete `.next`
# out from under the production server CI had just started, then fail to bind — every route
# 500s. Probe the port over HTTP instead: it is the thing we actually care about.
port_in_use() {
  curl -sf -o /dev/null --max-time 2 "$BASE/en"
}

LAUNCHED_PID=""
if ! port_in_use; then
  if [ ! -d "$ROOT/node_modules" ]; then
    say "INFO  node_modules missing, installing without touching the lockfile"
    (cd "$ROOT" && npm ci >"$OUT/install.log" 2>&1)
  fi
  # `next build` leaves a production .next behind. `next dev` then writes into the same
  # directory and dies on ENOENT for .next/static/development/_buildManifest.js, so every
  # route 500s. ship.sh runs build immediately before this script, so clear it here.
  if [ -d "$ROOT/.next" ]; then
    rm -rf "$ROOT/.next"
    say "INFO  cleared the production .next left by the build gate"
  fi
  (cd "$ROOT" && PORT="$PORT" npm run dev >"$OUT/dev.log" 2>&1) &
  LAUNCHED_PID=$!
  echo "$LAUNCHED_PID" > "$OUT/dev.pid"
  for _ in $(seq 1 60); do
    curl -sf -o /dev/null "$BASE/en" && break
    sleep 1
  done
  say "INFO  launched dev server, pid $LAUNCHED_PID"
else
  say "INFO  reusing the server already on port $PORT"
fi

cleanup() {
  # Only fires an owned port: we launch solely when the port was free, so whatever owns
  # it at exit is our own child tree (`npm run dev` forks `next`, which outlives the npm pid).
  #
  # `lsof` does not exist on Windows and Git Bash has no `ss`, so fall back to `netstat`.
  # Git Bash's `kill` also cannot signal a native Windows pid, so use `taskkill` there.
  # Without this the dev server survives the run, and the next `next build` writes into the
  # same `.next` while it is still serving — every route then 500s on a missing manifest.
  if [ -n "$LAUNCHED_PID" ]; then
    local owners
    owners="$(lsof -ti:"$PORT" 2>/dev/null)"
    if [ -z "$owners" ] && command -v netstat >/dev/null 2>&1; then
      owners="$(netstat -ano -p tcp 2>/dev/null \
        | awk -v port=":$PORT" '$2 ~ port"$" && $4 == "LISTENING" { print $5 }' \
        | sort -u)"
    fi
    for pid in $owners "$LAUNCHED_PID"; do
      if kill "$pid" 2>/dev/null; then
        say "INFO  stopped dev server pid $pid"
      elif command -v taskkill >/dev/null 2>&1 && taskkill //PID "$pid" //F >/dev/null 2>&1; then
        say "INFO  stopped dev server pid $pid"
      fi
    done
  fi
}
trap cleanup EXIT

# --- doctor ---------------------------------------------------------------------------
check "doctor /en responds" 200 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/en")"

# --- locale roots: the page AND its translated hero ------------------------------------
for pair in "en|Sovereign cyber" \
            "fr|Cyberdéfense souveraine" \
            "id|Pertahanan siber"; do
  locale="${pair%%|*}"
  hero="${pair#*|}"
  body="$(curl -s -L "$BASE/$locale")"
  contains "locale $locale renders its own hero" "$hero" "$body"
done

# --- every page route answers 200 ------------------------------------------------------
for route in /en /en/products /en/products/riskipso /en/products/contract-risk-analyzer \
             /en/products/mini-fw-ai /en/blog /en/about /en/services /en/landing \
             /en/license /en/privacy-policy /en/terms-of-use \
             /en/ai-doctrine/foundational-doctrine-constitution-new-intelligences-en \
             /fr/products /id/products; do
  check "route $route" 200 "$(curl -s -o /dev/null -w '%{http_code}' -L "$BASE$route")"
done

# --- contact API: token, validation, honeypot -----------------------------------------
token_body="$(curl -s "$BASE/api/contact")"
contains "GET /api/contact issues a CSRF token" '"csrfToken"' "$token_body"
contains "GET /api/contact sets a CSP header" "frame-ancestors 'self'" \
  "$(curl -s -D - -o /dev/null "$BASE/api/contact")"

post() { curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE/api/contact" \
  -H 'Content-Type: application/json' -d "$1"; }

# Three POSTs per run; the endpoint allows five per 15 min per IP.
# A 429 here means an earlier run is still inside the window: restart the server.
check "POST missing fields is rejected" 400 "$(post '{}')"
check "POST invalid email is rejected" 400 \
  "$(post '{"name":"Ada","email":"nope","subject":"verification subject","message":"verification message body"}')"
check "POST honeypot is accepted silently (sends no mail)" 200 \
  "$(post '{"name":"Bot","email":"bot@example.com","subject":"spam subject","message":"cheap stuff for sale","website":"http://spam"}')"

# --- blog proxy: the local validation path needs no network ---------------------------
check "GET /api/blogs rejects an unknown lang" 400 "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/api/blogs?lang=xx")"

# --- report ---------------------------------------------------------------------------
say ""
say "RESULT  $pass passed, $fail failed  ($(date '+%Y-%m-%d %H:%M:%S'))"
printf '%s passed, %s failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ] || exit 1
