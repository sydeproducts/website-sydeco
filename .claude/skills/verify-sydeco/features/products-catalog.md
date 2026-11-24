# products-catalog

`/products` lists products; four product pages sit under it. Catalog data is local, in
`src/data/products.ts` (`featuredProducts`), so nothing here needs the network.

## Sub-features

- `/products` — the catalog list.
- `/products/archangel` and every other `featuredProducts[].slug` — rendered by the dynamic
  `[slug]` route, one page per entry in `src/data/products.ts`.
- `/products/riskipso`, `/products/contract-risk-analyzer`, `/products/mini-fw-ai` — three
  hand-written pages that do **not** come from the data file.
- Unknown slug → 404.

## How to get to it (user POV)

Home → Products in the nav → a product card. Or land directly on a product URL.

## Driving it with curl

```bash
curl -s -o /dev/null -w '%{http_code}\n' localhost:3123/en/products
curl -s localhost:3123/en/products/archangel | grep -o '<h1[^>]*>[^<]*'
curl -s -o /dev/null -w '%{http_code}\n' localhost:3123/en/products/nonexistent-slug   # 404
```

## Gotchas

- Editing a slug in `src/data/products.ts` silently changes its URL; nothing else links to
  the old one, so a dead link shows up only in the browser.
- The three hand-written pages duplicate layout and copy from `products.ts` entries. A visual
  change applied to one will not reach the other two.
- Product images are in `public/`; a moved file renders a broken image at 200, which curl
  cannot catch. Check `public/` by name when a change touches images.
