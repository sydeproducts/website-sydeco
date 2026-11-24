# blog-feed

`/blog` lists posts; `/blog/[slug]` renders one. Content comes from an external service,
`https://blog.ritapi.io`, through the local proxy at `/api/blogs`. Two doctrine articles are
also hardcoded as their own routes.

## Sub-features

- `/blog` — client component; fetches `/api/blogs?page=&perpage=&lang=&title=` in the browser.
- `/api/blogs` — server proxy: rate limits 60/min/IP, clamps `page` to 1..1000 and `perpage`
  to 1..50, whitelists `lang` to `en|fr|id|''`, forwards to `blog.ritapi.io`, caches 300s.
- `/blog/[slug]` — server-rendered from `blog.ritapi.io/api/blogs/<slug>`, revalidate 300.
- `/blog/constitution-nouvelles-intelligences-fr` and
  `/blog/foundational-doctrine-constitution-new-intelligences-en` — local pages, no network.

## How to get to it (user POV)

Nav → Blog. A card opens a post. The listing is empty while the upstream host is down.

## Driving it with curl

```bash
curl -s -o /dev/null -w '%{http_code}\n' 'localhost:3123/api/blogs?lang=xx'   # 400, offline-safe
curl -s 'localhost:3123/api/blogs?page=1&perpage=2&lang=en'                   # needs upstream
```

Assert the `lang` rejection: it is the only part of this feature that works without network.

## Gotchas

- The proxy returns `{"success":false,"message":"Failed to fetch blogs"}` with 500 when
  `blog.ritapi.io` is unreachable. That is upstream, not this repo. Verified offline during
  this skill's creation.
- The listing is a client fetch, so `/blog` still answers 200 with no posts. A 200 from
  `/blog` proves nothing about content; check `/api/blogs` instead.
- `/blog/[slug]` does not validate `slug` — it interpolates the path segment into the upstream
  URL. Do not hand it crafted values.
- Rate limit is in-memory per instance: 60 requests/min. A loop over many slugs will trip it.
