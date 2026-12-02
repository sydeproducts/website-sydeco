# Testing Xendit webhooks locally needs a public tunnel, and the dashboard is the only place to register it

## Decided

A Cloudflare quick tunnel is the fastest way to prove the webhook route works from the public
internet, but it **cannot** be registered as the real callback URL — the Xendit dashboard
rejects `*.trycloudflare.com` (see Watch out). Use it to verify the route, then register a
hostname Xendit accepts.

```powershell
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:3123
```

Verified end to end through the tunnel: a real `payment.capture` payload returned
`200 {"received":true,...}` and the order moved to `PAID` with its subscription `ACTIVE`.

## Tried and ruled out

- **`POST /v3/payment_requests/{id}/simulate`** (header `api-version: 2024-11-11`) — makes
  Xendit mark the payment request `SUCCEEDED`, but it does **not** deliver a webhook unless a
  callback URL is already registered. Useful for driving provider state, useless for testing
  delivery on its own.
- **`callback_url` in the payment-request body** — accepted with `201` but silently dropped;
  reading the request back shows no `callback_url`. There is no per-request override.
- **Any Xendit API for webhook config** — `/callback_urls`, `/v2/callback_urls`,
  `/v3/callback_urls`, `/webhook_settings`, `/v3/webhook_settings`, `/settings`, `/webhooks`,
  `/v3/webhooks`, `/notification_settings`, `/callback_url`, `/callback-urls`,
  `/v2/callback_url`, `/v2/settings/callback_urls` all 404. It is dashboard-only.
- **Tailscale Funnel** — `tailscale funnel --bg 3123` fails with "Funnel is not enabled on
  your tailnet"; the `CapMap` has no funnel capability and activation needs a browser login.
- **serveo.net / localhost.run SSH tunnels** — connect, but the public hostname is not
  reachable from outside.
- **`api.codetabs.com` as an external reachability probe** — returns 522 even for
  `https://example.com`, so a 522 from it proves nothing. `api.allorigins.win` and
  `https://r.jina.ai/<url>` are the reliable probes.
- **ngrok** — installed via winget, but it needs an account and an authtoken before it will
  open a tunnel, so it is not a zero-setup fallback.
- **pinggy.io** — the SSH session connects but never prints a forwarding URL.

## Watch out

- **The Xendit dashboard refuses `*.trycloudflare.com` outright.** It answers "Webhook URL ini
  tidak dapat disimpan karena URL tersebut mungkin mengandung IP private atau IP local" and
  never saves the URL, so no delivery is ever attempted — the cloudflared log shows zero
  inbound requests. The hostname resolves to a public Cloudflare IP (`104.16.230.132`), so this
  is a hostname blocklist, not a DNS or reachability check. A quick tunnel can prove the route
  works, but it cannot be registered as a real callback URL.
- **A 522 from a third-party proxy is usually the proxy, not the tunnel.** Confirm the probe
  works against a known-good URL before concluding the tunnel is broken. `api.codetabs.com`
  returns 522 for `https://example.com`; `api.allorigins.win` and `https://r.jina.ai/<url>`
  are the reliable probes.
- **`XENDIT_CALLBACK_TOKEN` in `.env` had a trailing space after the closing quote.** Next's
  `@next/env` does not trim it, so the value loaded as 49 characters and every genuine Xendit
  webhook would have been rejected `401`. If webhooks 401 with the token copied straight from
  the dashboard, check the raw bytes of that line first.
- **The webhook response's `orderStatus` echoes the event outcome, not the order's real
  status.** A late `payment.failure` on an already-paid order correctly leaves the order
  `PAID` but still reports `orderStatus: "FAILED"`. Pre-existing on `ui` (`fe7a16a`), not
  introduced by the VA work.
- **Quick-tunnel hostnames change on every restart**, so the dashboard URL has to be updated
  each time. A named tunnel with a real domain avoids that.
- **The stage server is the practical target for a real webhook test.** It resolves to a public
  IP (`103.84.155.153`) and accepts the callback token, so Xendit will save it. It runs older
  code though — it rejects `BCA_VIRTUAL_ACCOUNT` with 422 while local accepts it — so deploy the
  branch to stage before registering the URL there.
- **`syde.co` is not on Cloudflare** (nameservers are `dns*.p08.nsone.net`), so a Cloudflare
  named tunnel cannot be attached to a `syde.co` subdomain without moving DNS.
