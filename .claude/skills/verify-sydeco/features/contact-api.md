# contact-api

`POST /api/contact` emails one message to `info@syde.co` through nodemailer using `SMTP_*`
env vars. All guards live in `src/lib/security.ts`. **No page renders a form for it** —
`src/components/newsletter-section.tsx` posts here but nothing imports it.

## Sub-features

- `GET /api/contact` — issues a CSRF token bound to a session cookie.
- `POST /api/contact` — validates, sanitizes, sends mail. In order: body size (50KB → 413),
  rate limit (5 per 15 min per IP → 429), JSON parse (→ 400), CSRF if supplied (→ 403),
  honeypot `website` field (→ 200, sends nothing), required fields, email format, then
  lengths (name 2-100, subject 3-200, message 10-5000).
- Every response carries the CSP and security headers from `securityHeaders`.

## How to get to it (user POV)

Through the site's contact form — which is not rendered today. In practice only programmatic
clients reach it. Treat this as an API feature.

## Driving it with curl

```bash
curl -s localhost:3123/api/contact                        # {"csrfToken":"..."}
curl -s -o /dev/null -w '%{http_code}\n' -X POST localhost:3123/api/contact \
  -H 'Content-Type: application/json' -d '{}'             # 400
curl -s -o /dev/null -w '%{http_code}\n' -X POST localhost:3123/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ada","email":"nope","subject":"verification subject","message":"verification body"}'  # 400
curl -s -o /dev/null -w '%{http_code}\n' -X POST localhost:3123/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Bot","email":"bot@example.com","subject":"spam subject","message":"cheap stuff","website":"http://spam"}'  # 200, no mail
```

## Gotchas

- **Never POST a well-formed body without `website`.** That reaches nodemailer. With `SMTP_*`
  set it sends a real email to `info@syde.co`; without them it returns 500. Neither is a valid
  verification signal, and one of them is a real side effect.
- A missing field and a bad email both return 400; read the `error` string to tell which
  guard fired.
- The honeypot returns the same 200 body as a real send. Status alone cannot distinguish
  "suppressed as bot" from "mailed" — that is by design, so assert only on the cases above.
- Rate limit state is per process. Restart the dev server to reset it; a 429 after several
  runs is expected, not a regression.
- CSRF is optional (`if (csrfToken)`). A request without a token is accepted and logged as
  `CSRF_TOKEN_MISSING`, so "no token sent" cannot be used as a rejection test.
