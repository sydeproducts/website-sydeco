# Sydeco feature map

Four user-facing surfaces, seeded from the routes in `src/app/[locale]/`. Each file says what
the feature is, how a user reaches it, how to drive it with `curl`, and what proves it works.

Run the whole map at once with `bash .claude/skills/verify-sydeco/verify.sh` (25 assertions).

| feature | surface | proof |
|---|---|---|
| [locale-permalinks](locale-permalinks.md) | `/en`, `/fr`, `/id` page tree | each locale renders its own translated hero |
| [products-catalog](products-catalog.md) | `/products` plus four product pages | list renders, each slug answers, unknown slug 404s |
| [blog-feed](blog-feed.md) | `/blog`, `/blog/[slug]`, `/api/blogs` | list renders, proxy validates params (needs upstream) |
| [contact-api](contact-api.md) | `POST /api/contact` | token issued, bad input rejected, honeypot swallowed |

Not covered by design: visual/pixel checks (no browser dependency here), SMTP delivery
(needs real credentials and sends real mail), and the external `blog.ritapi.io` content itself.
