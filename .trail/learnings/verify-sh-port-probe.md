# verify.sh must probe the port over HTTP, not with lsof

## Decided

`verify.sh` decides whether to launch its own dev server by probing
`http://localhost:3123/en` with `curl`, not by asking `lsof` who owns the port.

## Tried and ruled out

- **`lsof -ti:3123`** — the original check. It does not exist on Windows, and it is also
  missing from the `ubuntu-latest` GitHub runner image. On both, the check silently reports
  "port free" for a port that is actually serving.
- **`netstat -ano` + `awk`** — works on Windows for finding the owner, but does not fix the
  CI case, and Git Bash's `kill` cannot signal a native Windows pid anyway (needs
  `taskkill //PID <pid> //F`).

## Watch out

The `lsof` bug was not cosmetic. In CI the workflow starts the production build with
`next start -p 3123`, then runs `verify.sh`. Because `lsof` reported the port free,
`verify.sh` did two destructive things:

1. `rm -rf .next` — deleting the build the running server was serving from.
2. Tried to start a dev server on the occupied port, which could not bind.

Every route then 500s on a missing manifest, and the job reports 16 failures that look like
broken pages. `ui` at `e902170` was red for exactly this reason, so a red `verify` check on
a PR based on `ui` may be this bug and not the PR's code — check whether the base commit is
red too before chasing the diff.

The cleanup trap had the same class of bug: `lsof` returned nothing, so the dev server
leaked and the *next* `next build` wrote into a `.next` that was still being served. Fixed
with a `netstat` + `taskkill` fallback.
