---
name: ship-sydeco
description: Take a change in the Sydeco site all the way to a pull request — preflight the remote, gate on lint + build + verify-sydeco, branch, commit conventionally, push, and open the PR. Use whenever work is finished and should become a reviewable PR instead of landing on main.
---

# Ship Sydeco

One command does the whole chain:

```bash
bash .claude/skills/ship-sydeco/ship.sh "fix(contact): reject oversized bodies"
```

`--check` runs the preflight and the gate without committing anything — use it to see whether
a change is shippable.

## The chain, and what stops it

| step | command | stops when |
|---|---|---|
| 1. lint | `npm run lint` | any ESLint **error** (warnings pass) |
| 2. build | `npm run build` | the production build fails |
| 3. verify | `bash .claude/skills/verify-sydeco/verify.sh` | any of the 25 assertions fails |
| 4. remote | `git ls-remote origin` | the remote is unreachable |
| 5. account | `gh repo view --json viewerPermission` | the active account cannot push |
| 6. stage | `git add -A`, then print the file list | nothing staged |
| 7. branch | `git switch -c <slug of subject>` | only when currently on `main` |
| 8. commit | `git commit -m "<subject>"` | the `pre-commit` hook blocks `main` |
| 9. push | `git push -u origin <branch>` | `pre-push` blocks `main` or a failed gate |
| 10. PR | `gh pr create --base main` with the template body | PR already exists (reports it) |

Steps 1–5 run before anything is staged, so a failed gate leaves the tree exactly as it was.

`.githooks/pre-commit` and `.githooks/pre-push` enforce the same rule outside this script —
they block commits and pushes on `main`, and `pre-push` re-runs the gate for any push that
did not come from `ship.sh`. `npm install` sets `core.hooksPath` through the `prepare` script,
so a fresh clone gets them without extra steps.

## Commit convention

The repo already mixes `feat(riskipso):`, `chore:`, `fix:` with bare messages like `update2`.
Ship enforces the conventional form because the PR title is generated from it:

```
feat(products): add riskipso technical architecture table
fix(contact): reject bodies above 50KB before parsing
chore(deps): regenerate the lockfile
```

Scope is optional but use the page or route it touches (`products`, `contact`, `blog`,
`i18n`, `landing`).

## Accounts and remotes

The repo is **private**: `sydeproducts/website-sydeco`, owned by the GitHub account `vadhh`.
Two accounts are logged in here and `afridh0` gets a 404 on every request, so `gh auth switch`
is not a fix — it does not survive the process on this machine. Pin the account per clone and
let `ship.sh` derive the token:

```bash
git config --local ship.ghAccount vadhh          # once per clone
gh auth token --user vadhh                       # should print a token, not an error
gh repo view --json viewerPermission             # ADMIN | MAINTAIN | WRITE means you can ship
```

`ship.sh` exports `GH_TOKEN` from `gh auth token --user "$(git config ship.ghAccount)"`, which
git's gh credential helper honours. That makes the flapping active account irrelevant. Do not
retarget `origin` to a different repository to get a push through.

## The reviewer

`.github/workflows/review.yml` runs [alibaba/open-code-review](https://github.com/alibaba/open-code-review)
(`@v1.14.2`) on every non-draft PR: inline comments plus a sticky summary, `effort: medium`,
low severity routed to the summary instead of line nits, incremental posting on each push.

It needs three repository secrets once, or it logs a notice and skips:

```bash
gh secret set OCR_LLM_URL    --body https://<openai-compatible-endpoint>/v1
gh secret set OCR_LLM_MODEL  --body <model-name>
gh secret set OCR_LLM_TOKEN  --body <api-key>
```

It is a **commenter, not a gate**: `verify` decides readiness, `review` adds opinions. Never
treat a red `review` job as evidence the code is wrong — read the posted comments. Flip
`llm_use_anthropic: 'true'` if the endpoint speaks the Anthropic protocol.

## After the PR exists

CI (`.github/workflows/verify.yml`) runs lint, build, serves the production build on 3123 and
runs the same 25 assertions. Watch it and fix failures in the PR:

```bash
gh pr checks --watch
gh pr view --json reviewDecision,mergeStateStatus,statusCheckRollup
gh pr diff
```

A PR is ready to merge when `verify` is green, the checklist in the PR template is honest,
and a visual change has a screenshot. Merge is the human's call — do not merge on your own.

## Gotchas

- **`npm ci` is the install path** (CI, the gate's bootstrap). If it fails with `Missing: <pkg>
  from lock file`, `package.json` and `package-lock.json` drifted — run `npm install` and commit
  the lockfile; do not switch the workflow back to `npm install`.
- **The gate reuses a dev server already on port 3123.** If one is running with old code, the
  gate proves nothing — `verify.sh` prints `INFO reusing the server`; restart it for a real check.
- **`gh` has two accounts** (`afridh0` active, `vadhh` inactive). A push can succeed through the
  git credential helper while `gh pr create` fails on the wrong account.
- **Do not run ship on a dirty unrelated tree.** `git add -A` takes everything; the printed
  `name-status` list is the last chance to notice.
