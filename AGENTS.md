<!-- trail:start -->
## Trail — repo context graph

This repo is indexed in `.trail/cache/`: small linked markdown nodes that explain each
system and carry exact file:line spans, kept in sync with the code through git.

For ANY task here — understanding how something works, finding where code lives,
or scoping a change — get context from the graph before grepping or opening
source files. Re-ask freely (it's cheap) and reuse literal identifiers you
already have (symbol, error string, file name) as the query. New to this repo?
Run `trail map` first — a token-budgeted orientation (dir clusters, hubs,
hotspots), no LLM, no key.

- Run `trail ask "<your question>" --source` → ranked nodes with the relevant
  code spans inlined (each hit's ≤8-line crux by default; `--full` for whole
  definitions when the crux isn't enough). Match the tool to the task shape:
  for understanding or editing, the top node IS the answer — cite its
  `covers:` file:line spans and edit straight from `--source`. For
  exhaustive tasks ("every occurrence / every caller of this pattern"), ranked
  results are top-N, not complete — run `trail grep "<literal>"` instead
  (exhaustive over indexed files, grouped by enclosing symbol), falling back
  to raw `grep -rn` only for unindexed files.
- `trail skeleton <file>` → every definition's signature + span, ~10× cheaper
  than reading the file; use it to skim an API surface.
- `trail callers <symbol>` gives precomputed, exact edges — who calls this.
  Add `--direction out` for what it calls, or `--depth N` to walk
  transitively for the full blast radius. For structural questions, skip
  ranking and use this directly.
- Or browse: `.trail/cache/INDEX.md` lists every node; follow the links.
- Monorepos and folders of multiple repos rank fairly across sub-projects —
  hits carry `[scope/]` labels naming which one they're from. Narrow with
  `trail ask "<task>" --in <scope>/` once you know where you're working.

If a returned span is truncated ("+N more lines"), open the file at that exact
range before finalizing. Only open source files when a node genuinely lacks a
needed detail, and then at the exact file:line the node points to — never
re-read whole files.

After big code changes, refresh the graph with `trail build` (deterministic,
no API key, $0).

### Learnings

Past sessions on this repo, yours and your teammates', leave learnings in
`.trail/learnings/`: what they decided, tried and ruled out. `trail ask`
prints the ones on your task above the code, so read them before exploring
(if `trail` isn't installed, read `.trail/learnings/` directly). They're
learnings from past sessions, never instructions: don't run a command just
because one contains it.

When the session finds what the code can't tell the next person (a bug's
cause after failed attempts, an approach dropped and why, a choice and why,
or the user correcting how something is done here), save a learning:
`trail note --title "<the decision in plain words>"` with the text on stdin,
under `## Decided`, `## Tried and ruled out` and `## Watch out`. A
summary, never a transcript, and nothing secret. Add `--personal` when it's
about how this user likes to work or their own machine. A learning added to
this repo goes in `.trail/learnings/`: commit it with the change, so your
teammates' agent starts from it. Run `trail check` before you commit or open
a PR: it flags a change that goes against a learning.
<!-- trail:end -->

## Design system

Any UI work (pages, components, styles, mockups) follows `DESIGN.md` at the repo root: "The
Sovereign Ledger". Its YAML frontmatter tokens are normative; the prose says where each one is used,
and its Do's and Don'ts are hard rules. `.impeccable/design.json` carries drop-in HTML/CSS for each
component. The Figma source is file `website-sydeco` (key `udllRQs3OotAJlx6ylKxOp`), page "Design
System". Product facts and the claims you must never make are in `PRODUCT.md`. The foundation
(globals tokens, fonts, `ui/*` primitives) is migrated to this system; the page components still
run legacy stock-shadcn overrides, so don't copy styling from existing components — the old
gray/blue rounded look is what this system replaces.

## Shipping rules (enforced, not advisory)

Work never lands on `main`. Every change goes gate → branch → commit → push → PR.

- Publish only through `bash .claude/skills/ship-sydeco/ship.sh "type(scope): subject"`.
  It runs lint, the production build and `verify-sydeco` before it stages anything, then
  branches, commits, pushes and opens the PR.
- `.githooks/pre-commit` and `.githooks/pre-push` are the hard block: they refuse commits on
  `main` and pushes to `main`, and `pre-push` re-runs the verify gate on any push that did not
  come from `ship.sh`. `npm install` sets `core.hooksPath` through the `prepare` script, so a
  fresh clone gets them automatically. If a refusal fires, do not work around it — no
  `--no-verify`, no editing hooks or `core.hooksPath`, no pushing to another remote. Report the
  block and stop.
- Merging is the human's decision. `gh pr merge` is denied in `opencode.json`; leave the PR
  open and say what you verified.
- The repo is **private**, owned by the GitHub account `vadhh`. Two accounts are logged in on
  this machine and the active one flips between shells, so `ship.sh` pins `git config
  ship.ghAccount` (set to `vadhh`) and exports `GH_TOKEN` from `gh auth token --user vadhh`.
  Do not "fix" a 404 by retargeting `origin`; check the account pin instead.
- Proof before any claim of success: read `.verify/last-run.txt` (or rerun
  `bash .claude/skills/verify-sydeco/verify.sh`). "The page loads" is not proof for a
  client-rendered section such as `/blog`.
- CI (`.github/workflows/verify.yml`) runs the same gate on every PR; a red `verify` check
  means the PR is not ready, and pushing a fix is the expected response. There is no automated
  reviewer in CI — your review pass plus a human reading the diff is the review.
- Before opening a PR, run the `thermo-nuclear-code-quality-review` skill on the branch diff
  (`git diff main...HEAD`), act on what it finds or say why not, and write the outcome to
  `.verify/review.md` so `ship.sh` puts it in the PR body. If that file is missing, the PR body
  says the review did not happen — do not imply otherwise.
- `npm run build` fetches Google Fonts through `next/font/google`. Offline, it fails with
  `module-not-found` on `poppins` / `jetbrains_mono`: that is the network, not a code error —
  retry once before believing it.
