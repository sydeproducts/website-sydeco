#!/usr/bin/env bash
# Changed code -> opened pull request. Nothing is committed, staged or pushed until
# lint, build and verify all pass.
#
#   bash .claude/skills/ship-sydeco/ship.sh --check     # preflight + gate only
#   bash .claude/skills/ship-sydeco/ship.sh "feat(products): add spec table"
#
# Override the remote with PR_REMOTE=<name> if the code does not live on `origin`.
set -uo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "ship: not a git repo" >&2; exit 1; }
cd "$ROOT" || exit 1
mkdir -p .verify

die() { printf 'ship: %s\n' "$*" >&2; exit 1; }

CHECK_ONLY=0
if [ "${1:-}" = "--check" ]; then CHECK_ONLY=1; shift; fi
SUBJECT="${1:-}"

# --- preflight: fail before touching anything ----------------------------------------
git rev-parse -q --verify HEAD >/dev/null || die "no commits yet"
if [ -e .git/MERGE_HEAD ] || [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ]; then
  die "merge or rebase in progress; finish it first"
fi

REMOTE="${PR_REMOTE:-origin}"
REMOTE_URL="$(git remote get-url "$REMOTE" 2>/dev/null)" || die "no remote named '$REMOTE'"

if [ "$CHECK_ONLY" = 0 ]; then
  case "$SUBJECT" in
    "") die "usage: ship.sh \"type(scope): subject\"   (or --check for preflight + gate only)" ;;
    *:*) : ;;
    *) die "subject must be conventional: \"fix(contact): reject oversized bodies\"" ;;
  esac
fi

remote_reachable() { git ls-remote "$REMOTE" >/dev/null 2>&1; }

# --- gate: lint, build, then the app itself ------------------------------------------
echo "gate: lint"
npm run lint > .verify/lint.log 2>&1 || { tail -20 .verify/lint.log >&2; die "lint failed — nothing committed"; }

echo "gate: build"
# next/font/google fetches Poppins/Inter/JetBrains Mono at build time and this network drops
# those requests intermittently (module-not-found on the generated font css). One retry.
# Real fix: vendor the fonts into src/fonts and use next/font/local.
npm run build > .verify/build.log 2>&1 || npm run build > .verify/build.log 2>&1 \
  || { tail -25 .verify/build.log >&2; die "build failed — nothing committed"; }

echo "gate: verify"
bash .claude/skills/verify-sydeco/verify.sh || die "verify failed — see .verify/last-run.txt. Nothing committed."

# --- account: the repo is private and two gh accounts are logged in. The active account
# flips between shells here, so pin the account per repo and use ITS token explicitly:
#   git config --local ship.ghAccount vadhh
# GH_TOKEN wins over the active-account lookup, so the flip cannot break the push.
if command -v gh >/dev/null 2>&1; then
  ACCOUNT="$(git config --get ship.ghAccount || true)"
  if [ -n "$ACCOUNT" ]; then
    SHIP_TOKEN="$(gh auth token --user "$ACCOUNT" 2>/dev/null || true)"
    [ -n "$SHIP_TOKEN" ] || die "gh has no token for account '$ACCOUNT'. Run: gh auth login --user $ACCOUNT"
    export GH_TOKEN="$SHIP_TOKEN"
    ACTIVE="$(gh api user --jq .login 2>/dev/null || echo '')"
    [ "$ACTIVE" = "$ACCOUNT" ] || die "could not act as gh account '$ACCOUNT' (active: ${ACTIVE:-none}). Nothing committed."
  fi
fi

# --- remote: checked after the gate, before anything is staged ------------------------
if ! remote_reachable; then
  if [ "$CHECK_ONLY" = 1 ]; then
    echo
    echo "ship: gate passed, but '$REMOTE' ($REMOTE_URL) is NOT reachable — a real ship would stop here."
    echo "ship: check the account pin (git config ship.ghAccount) and that origin still exists."
    exit 0
  fi
  die "cannot reach '$REMOTE' ($REMOTE_URL) — nothing committed, staged or pushed.

     Most likely the active gh account cannot see the repo: it is private and owned by
     'vadhh', while the other logged-in account ('afridh0') gets a 404. Pin the account
     once per clone, then rerun:

       git config --local ship.ghAccount vadhh
       gh auth token --user vadhh      # should print a token, not an error
       bash .claude/skills/ship-sydeco/ship.sh \"<type>(scope): subject\""
fi

if [ "$CHECK_ONLY" = 1 ]; then
  echo
  echo "ship: preflight + gate passed. Nothing committed (--check)."
  exit 0
fi

# --- permission: the pinned token must actually be able to push ----------------------
if command -v gh >/dev/null 2>&1; then
  PERM="$(gh repo view --json viewerPermission --jq .viewerPermission 2>/dev/null || echo UNKNOWN)"
  case "$PERM" in
    ADMIN|MAINTAIN|WRITE) : ;;
    *)
      die "gh cannot push to this repo (permission: $PERM) — nothing committed, staged or pushed.
     Check the account pin: git config --local ship.ghAccount   (expected: vadhh)" ;;
  esac
fi

# --- review: recorded by the agent, surfaced before anything is committed -----------------
if [ ! -f .verify/review.md ]; then
  echo "ship: no .verify/review.md — run the thermo-nuclear code quality review on 'git diff main...HEAD'"
  echo "      and write what you acted on there. The PR body will say the review did not happen." >&2
fi

# --- stage, so an empty change never opens a branch ---------------------------------
git add -A
git diff --cached --quiet && die "nothing to commit — the working tree matches HEAD"
git diff --cached --name-status

# --- branch -------------------------------------------------------------------------
CURRENT="$(git rev-parse --abbrev-ref HEAD)"
if [ "$CURRENT" = "main" ]; then
  BRANCH="$(printf '%s' "$SUBJECT" | sed -E 's/^[a-z]+(\([^)]*\))?:[[:space:]]*//' \
    | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g' | cut -c1-40)"
  [ -n "$BRANCH" ] || BRANCH="change"
  git switch -c "$BRANCH" || die "could not create branch '$BRANCH'"
  echo "ship: on new branch $BRANCH"
else
  BRANCH="$CURRENT"
  echo "ship: on existing branch $BRANCH"
fi

git commit -q -m "$SUBJECT" || die "commit failed"
echo "ship: committed $(git rev-parse --short HEAD)"

# --- push + PR ----------------------------------------------------------------------
# the gate above already ran; telling pre-push saves a duplicate 20s verify
SHIP_SKIP_GATE=1 git push -u "$REMOTE" "$BRANCH" || die "push failed — the commit is local, nothing was published. Retry the push when the remote is reachable."

if ! command -v gh >/dev/null 2>&1 || ! gh repo view >/dev/null 2>&1; then
  echo "ship: pushed $BRANCH; gh cannot see this repository, so open the PR by hand."
  exit 0
fi

if existing="$(gh pr view "$BRANCH" --json url --jq .url 2>/dev/null)"; then
  echo "ship: PR already open — $existing"
  exit 0
fi

BODY="$(mktemp)"
trap 'rm -f "$BODY"' EXIT
{
  echo "## What"
  echo
  echo "$SUBJECT"
  echo
  echo "## Changes"
  echo
  echo '```'
  git diff --stat "origin/main...HEAD" 2>/dev/null || git show --stat --oneline HEAD
  echo '```'
  echo
  echo "## Proof"
  echo
  echo "Gate: \`lint\`, \`build\` and \`verify-sydeco\` all passed before this commit was made."
  echo
  echo '```'
  tail -6 .verify/last-run.txt
  echo '```'
  echo
  echo "## Review"
  echo
  if [ -f .verify/review.md ]; then
    cat .verify/review.md
  else
    echo "_Thermo-nuclear code quality review not run on this branch._"
  fi
  echo
  echo "## Risk and rollback"
  echo
  echo "The assertions cover routes, the three locales and API status codes — not pixels or"
  echo "email delivery. Revert this commit and let the deploy retrigger to roll back."
} > "$BODY"

gh pr create --base main --head "$BRANCH" --title "$SUBJECT" --body-file "$BODY" \
  || die "branch '$BRANCH' is pushed, but PR creation failed. Open it manually."
