---
name: verify-sydeco
description: Drive the Sydeco Next.js marketing site and prove a change works — launch it on port 3123, check every en/fr/id page, the /api/contact validation paths and the /api/blogs proxy. Use after any change to pages, messages, src/data, or the API routes, and before claiming work is done.
---

# Verify Sydeco

The site is a Next.js 15 App Router marketing site: static-ish pages rendered per locale
(`en`, `fr`, `id`), one live form endpoint (`/api/contact`), one proxied blog feed
(`/api/blogs` → `blog.ritapi.io`). No test runner exists. This skill is the scripted proof.

One command runs everything:

```bash
bash .claude/skills/verify-sydeco/verify.sh
```

Exit 0 means every assertion passed. Read `.verify/last-run.txt` for the PASS/FAIL lines.

## Launch

```bash
npm install --no-audit --no-fund --package-lock=false   # only if node_modules is missing
PORT=3123 npm run dev > .verify/dev.log 2>&1 &
```

`npm ci` fails on this repo — the lockfile is missing `@swc/helpers@0.5.24`. Install
without the lockfile rather than rewriting it; the drift is a separate fix.

Ready means the log says `✓ Ready in` **and** `curl -s localhost:3123/en` returns 200.
Port 3123 is fixed so a run never collides with the dev server a human already has on 3000.

Teardown: kill the PID you started (`$!`), never `pkill next`. `verify.sh` writes the PID to
`.verify/dev.pid` and only kills that one.

## Doctor

```bash
lsof -ti:3123            # who owns the port
curl -s -o /dev/null -w '%{http_code}\n' localhost:3123/en
```

Port answer 200 → reuse it. No answer → launch. Anything else → check `.verify/dev.log`;
usually a missing `node_modules` or a compile error, not a broken app.

## Drive

HTTP only, no browser, no new dependency. Server-rendered HTML means `curl` sees the same
copy a user sees.

```bash
curl -s localhost:3123/fr | grep -o '<h1[^>]*>[^<]*'   # locale-specific hero
curl -s localhost:3123/api/contact                     # {"csrfToken":"..."}
curl -s -X POST localhost:3123/api/contact -H 'Content-Type: application/json' -d '{}'
```

Locales, and the hero each one must render (a broken `messages/*.json` shows up here):

| locale | expected h1 |
|---|---|
| en | CYBERSECURITY FOR MODERN ORGANIZATIONS |
| fr | CYBERSÉCURITÉ POUR LES ORGANISATIONS MODERNES |
| id | CYBERSECURITY UNTUK ORGANISASI MODERN |

Feature-by-feature detail: [`features/README.md`](features/README.md).

## Evidence

`.verify/last-run.txt` — one line per assertion, `PASS`/`FAIL` with the observed status or
value. Survives cleanup. Never commit it (gitignored).

Proof standards:

- Assert the **observed** status and body, not exit codes alone.
- Never POST a well-formed body without the `website` honeypot field. That path calls
  nodemailer and, without `SMTP_*` set, sends nothing but returns 500 — and with credentials
  set it would email `info@syde.co` for real. A verification run must never do that.
- The honeypot path (`website` filled) returns 200 and sends nothing. That is the one
  successful-looking submission this skill is allowed to make.

## Cleanup

`verify.sh` kills only the PID it launched and leaves `.verify/last-run.txt` in place.
`.verify/dev.log` and `.verify/dev.pid` are scratch; deleting them loses nothing.

## Gotchas

- **The contact form has no UI.** `src/components/newsletter-section.tsx` posts to
  `/api/contact` but no page imports it. The API is live; the form a user would fill in is
  not rendered anywhere. Verify the endpoint, not the form, and don't "fix" a form bug by
  reading that component.
- **Rate limit is in-memory, 5 requests / 15 min / IP** for `/api/contact`. A third run
  inside 15 minutes can return 429. Restarting the dev server resets it. A 429 in the report
  is not a product failure.
- **`/api/blogs` talks to `https://blog.ritapi.io`.** It fails when that host is down or
  offline; a 500 there is upstream, not this repo. Offline runs should still assert the
  local validation path (`?lang=xx` → 400), which needs no network.
- **The `<title>` is the same in all three locales.** Localization is in the body copy only.
  Don't verify translation coverage by title.
- **`/en/landing` is a separate standalone page** with its own copy, not a variant of `/en`.
