#!/usr/bin/env bash
# Self-hosted cron runner mirroring vercel.json cron endpoints.
#
# Usage:
#   scripts/cron-runner.sh <retry-emails|expire-orders|prune-webhooks|reconcile-orders>
#
# Optional environment variables:
#   ENV_FILE      Path to an env file to source before checking CRON_SECRET.
#   APP_BASE_URL  Base URL of the app (default: http://127.0.0.1:3000).
#   LOG_FILE      Log file path; rotated at > 1048576 bytes (1 MB). If unset,
#                 output goes to stdout (HTTP 200) or stderr (errors).
set -euo pipefail

readonly MAX_LOG_BYTES=1048576
readonly MAX_BODY_CHARS=500

usage() {
  echo "Usage: $0 <retry-emails|expire-orders|prune-webhooks|reconcile-orders>" >&2
}

if [[ $# -ne 1 ]]; then
  usage
  exit 2
fi

endpoint="$1"
case "$endpoint" in
  retry-emails|expire-orders|prune-webhooks|reconcile-orders) ;;
  *)
    usage
    exit 2
    ;;
esac

if [[ -n "${ENV_FILE:-}" ]]; then
  if [[ ! -r "$ENV_FILE" ]]; then
    echo "Error: ENV_FILE is not readable: $ENV_FILE" >&2
    exit 1
  fi
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
fi

if [[ -z "${CRON_SECRET:-}" ]]; then
  echo "Error: CRON_SECRET must be set and non-empty" >&2
  exit 1
fi

base_url="${APP_BASE_URL:-http://127.0.0.1:3000}"
base_url="${base_url%/}"
url="${base_url}/api/cron/${endpoint}"

tmp_body="$(mktemp)"
trap 'rm -f "$tmp_body"' EXIT

curl_rc=0
http_code="000"
# Pass the bearer header via stdin config so CRON_SECRET is never visible in process listings.
http_code="$(printf 'header = "Authorization: Bearer %s"\n' "${CRON_SECRET}" | \
  curl -sS --max-time 120 -K - -o "$tmp_body" -w '%{http_code}' "$url")" || curl_rc=$?
http_code="${http_code:-000}"

timestamp="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
body_snippet="$(tr '\r\n' '  ' < "$tmp_body" | head -c "$MAX_BODY_CHARS")"
log_line="[${timestamp}] endpoint=${endpoint} status=${http_code} curl_rc=${curl_rc} body=${body_snippet}"

if [[ -n "${LOG_FILE:-}" ]]; then
  mkdir -p "$(dirname "$LOG_FILE")"
  if [[ -f "$LOG_FILE" ]]; then
    log_size="$(wc -c < "$LOG_FILE")"
    if (( log_size > MAX_LOG_BYTES )); then
      mv -f "$LOG_FILE" "${LOG_FILE}.1"
    fi
  fi
  printf '%s\n' "$log_line" >> "$LOG_FILE"
else
  if [[ "$curl_rc" -eq 0 && "$http_code" == "200" ]]; then
    printf '%s\n' "$log_line"
  else
    printf '%s\n' "$log_line" >&2
  fi
fi

if [[ "$curl_rc" -eq 0 && "$http_code" == "200" ]]; then
  exit 0
fi

exit 1
