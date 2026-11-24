# locale-permalinks

Every page lives under `/[locale]` with `en`, `fr`, `id` from `src/i18n/routing.ts`
(`en` is the default, so `/` redirects there).

## Sub-features

- Locale-prefixed routing for every page, with middleware handling the prefix.
- Translated copy from `messages/{en,fr,id}.json` (23 top-level keys each).
- Two long-form doctrine pages with their own locale-specific paths.
- `/landing`, a standalone Indonesia-facing page outside the normal marketing flow.

## How to get to it (user POV)

Open `/` and land on `/en`. Replace the prefix with `/fr` or `/id` to get the same page in
that language. Every internal link keeps the prefix.

## Driving it with curl

```bash
curl -s localhost:3123/fr | grep -o '<h1[^>]*>[^<]*'
```

The hero is the translation canary:

| locale | expected h1 |
|---|---|
| en | CYBERSECURITY FOR MODERN ORGANIZATIONS |
| fr | CYBERSÉCURITÉ POUR LES ORGANISATIONS MODERNES |
| id | CYBERSECURITY UNTUK ORGANISASI MODERN |

## Gotchas

- `<title>` is identical in all three locales; only body copy is translated. Do not check
  translation coverage by title.
- Unknown locale (`/de`) and unknown page (`/en/nonexistent-page`) both return 404, so a 404
  on a real page means the route moved — not a middleware quirk.
- A missing key in one of `messages/*.json` throws at render for that locale only. Checking
  one locale does not prove the others.
