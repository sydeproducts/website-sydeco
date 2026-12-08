#!/usr/bin/env bash
# Production cutover verification script.
#
# Usage:
#   scripts/verify-prod-cutover.sh <base-url> [expected-plans=18]
#
# Optional environment variables:
#   CRON_SECRET      If non-empty, runs authenticated GET /api/health?deep=1 check.
#   SKIP_HSTS_CHECK  Set to 1 to skip Strict-Transport-Security check.
#   ALLOW_NOINDEX    Set to 1 to allow X-Robots-Tag: noindex (e.g. stage preview).
#   REQUIRE_READY    Set to 1 to require /api/health JSON ready === true.
set -euo pipefail

usage() {
  echo "Usage: $0 <base-url> [expected-plans=18]" >&2
}

if [[ $# -lt 1 || $# -gt 2 ]]; then
  usage
  exit 2
fi

base_url="${1%/}"
expected_plans="${2:-18}"

if [[ -z "$base_url" || ! "$expected_plans" =~ ^[0-9]+$ ]]; then
  usage
  exit 2
fi

tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

failures=0

pass() {
  printf 'PASS: %s\n' "$1"
}

fail() {
  printf 'FAIL: %s\n' "$1"
  failures=$((failures + 1))
}

# Fetch URL into tmp_dir/headers and tmp_dir/body; print HTTP status code (or 000 on curl error).
fetch_url() {
  local url="$1"
  local hdr_file="$tmp_dir/headers"
  local body_file="$tmp_dir/body"
  local use_auth="${2:-0}"
  local http_code="000"
  local curl_rc=0

  : > "$hdr_file"
  : > "$body_file"

  if [[ "$use_auth" == "1" ]]; then
    http_code="$(printf 'header = "Authorization: Bearer %s"\n' "${CRON_SECRET}" | \
      curl -sS --max-time 30 -K - -D "$hdr_file" -o "$body_file" -w '%{http_code}' "$url")" || curl_rc=$?
  else
    http_code="$(curl -sS --max-time 30 -D "$hdr_file" -o "$body_file" -w '%{http_code}' "$url")" || curl_rc=$?
  fi

  if [[ "$curl_rc" -ne 0 ]]; then
    http_code="000"
  fi
  tr -d '\r' < "$hdr_file" > "$tmp_dir/headers.clean"
  mv "$tmp_dir/headers.clean" "$hdr_file"

  printf '%s' "${http_code:-000}"
}

# 1. GET <base>/en -> 200, HSTS present, X-Robots-Tag: noindex absent
status="$(fetch_url "${base_url}/en")"
if [[ "$status" == "200" ]]; then
  pass "GET /en returned HTTP 200"
else
  fail "GET /en returned HTTP ${status} (expected 200)"
fi

if [[ "${SKIP_HSTS_CHECK:-0}" == "1" ]]; then
  pass "Strict-Transport-Security check skipped (SKIP_HSTS_CHECK=1)"
elif grep -qiE '^strict-transport-security:' "$tmp_dir/headers"; then
  pass "Strict-Transport-Security header present on /en"
else
  fail "Strict-Transport-Security header missing on /en"
fi

if [[ "${ALLOW_NOINDEX:-0}" == "1" ]]; then
  pass "X-Robots-Tag: noindex check skipped (ALLOW_NOINDEX=1)"
elif grep -qiE '^x-robots-tag:.*noindex' "$tmp_dir/headers"; then
  fail "X-Robots-Tag: noindex header present on /en"
else
  pass "X-Robots-Tag: noindex header absent on /en"
fi

# 2. GET <base>/robots.txt -> 200, disallows /api/ and /*/admin, sitemap references <base> or https://www.syde.co
status="$(fetch_url "${base_url}/robots.txt")"
if [[ "$status" == "200" ]]; then
  pass "GET /robots.txt returned HTTP 200"
else
  fail "GET /robots.txt returned HTTP ${status} (expected 200)"
fi

if grep -qiE '^disallow:[[:space:]]*/api/' "$tmp_dir/body" && \
   grep -qiE '^disallow:[[:space:]]*/\*/admin' "$tmp_dir/body"; then
  pass "/robots.txt disallows /api/ and /*/admin"
else
  fail "/robots.txt missing Disallow: /api/ or Disallow: /*/admin"
fi

sitemap_lines="$(grep -i '^sitemap:' "$tmp_dir/body" || true)"
if [[ -n "$sitemap_lines" ]] && \
   { grep -Fq "$base_url" <<< "$sitemap_lines" || grep -Fq "https://www.syde.co" <<< "$sitemap_lines"; }; then
  pass "/robots.txt sitemap references ${base_url} or https://www.syde.co"
else
  fail "/robots.txt sitemap does not reference ${base_url} or https://www.syde.co"
fi

# 3. GET <base>/en/products/archangel -> 200, contains Rp 4.700.000 and does NOT contain $299
status="$(fetch_url "${base_url}/en/products/archangel")"
if [[ "$status" == "200" ]]; then
  pass "GET /en/products/archangel returned HTTP 200"
else
  fail "GET /en/products/archangel returned HTTP ${status} (expected 200)"
fi

if grep -Fq 'Rp 4.700.000' "$tmp_dir/body" && ! grep -Fq '$299' "$tmp_dir/body"; then
  pass "/en/products/archangel shows IDR pricing (Rp 4.700.000) without \$299"
else
  fail "/en/products/archangel pricing check failed (expected 'Rp 4.700.000' and no '\$299')"
fi

# 4. Route status checks
for route_spec in "/en/cart:200" "/en/login:200" "/en/orders:307" "/api/auth/session:200"; do
  route="${route_spec%%:*}"
  expected_code="${route_spec##*:}"
  status="$(fetch_url "${base_url}${route}")"
  if [[ "$status" == "$expected_code" ]]; then
    pass "GET ${route} returned HTTP ${expected_code}"
  else
    fail "GET ${route} returned HTTP ${status} (expected ${expected_code})"
  fi
done

# 5. GET <base>/api/health (+ optional deep=1)
status="$(fetch_url "${base_url}/api/health")"
if [[ "$status" != "200" ]]; then
  fail "GET /api/health returned HTTP ${status} (expected 200)"
else
  pass "GET /api/health returned HTTP 200"
  health_rc=0
  REQUIRE_READY="${REQUIRE_READY:-0}" node -e '
    const fs = require("fs");
    const data = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    console.log("  health: ready=" + data.ready + " status=" + data.status);
    if (typeof data.ready !== "boolean" || (data.status !== "ok" && data.status !== "degraded")) {
      process.exit(3);
    }
    if (process.env.REQUIRE_READY === "1" && data.ready !== true) {
      process.exit(2);
    }
  ' "$tmp_dir/body" || health_rc=$?

  if [[ "$health_rc" -eq 0 ]]; then
    if [[ "${REQUIRE_READY:-0}" == "1" ]]; then
      pass "/api/health ready === true"
    fi
  elif [[ "$health_rc" -eq 2 ]]; then
    fail "/api/health ready !== true (REQUIRE_READY=1)"
  elif [[ "$health_rc" -eq 3 ]]; then
    fail "/api/health returned unexpected JSON payload"
  else
    fail "/api/health returned invalid JSON"
  fi
fi

if [[ -n "${CRON_SECRET:-}" ]]; then
  status="$(fetch_url "${base_url}/api/health?deep=1" 1)"
  if [[ "$status" != "200" ]]; then
    fail "GET /api/health?deep=1 returned HTTP ${status} (expected 200)"
  else
    pass "GET /api/health?deep=1 returned HTTP 200"
    deep_rc=0
    node -e '
      const fs = require("fs");
      const data = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const expected = Number(process.argv[2]);
      const activePlans = Number(data.activePlans);
      console.log(
        "  deep-health: envConfigured=" + data.envConfigured +
        " xenditMode=" + data.xenditMode +
        " redisConfigured=" + data.redisConfigured +
        " missingOrInvalidEnv=" + JSON.stringify(data.missingOrInvalidEnv ?? []) +
        " db=" + data.db +
        " activePlans=" + data.activePlans
      );
      if (
        data.envConfigured !== true ||
        (data.xenditMode !== "live" && data.xenditMode !== "test") ||
        data.db !== "ok" ||
        !Number.isFinite(activePlans) ||
        activePlans < expected
      ) {
        process.exit(2);
      }
    ' "$tmp_dir/body" "$expected_plans" || deep_rc=$?

    if [[ "$deep_rc" -eq 0 ]]; then
      pass "/api/health?deep=1 envConfigured=true, xenditMode configured, db=ok, activePlans >= ${expected_plans}"
    elif [[ "$deep_rc" -eq 2 ]]; then
      fail "/api/health?deep=1 check failed (expected envConfigured=true, configured xenditMode, db=ok, activePlans >= ${expected_plans})"
    else
      fail "/api/health?deep=1 returned invalid JSON"
    fi
  fi
fi

if [[ "$failures" -gt 0 ]]; then
  printf 'Cutover verification failed (%d check(s) failed).\n' "$failures" >&2
  exit 1
fi

printf 'All cutover verification checks passed.\n'
