#!/usr/bin/env bash
# Soft load smoke: concurrent checkout holds (order create) against a staging API.
# Requires: jq, curl, a valid access token + published event with ticket types.
#
# Usage:
#   export API_URL=http://localhost:4000/api/v1
#   export ACCESS_TOKEN=...
#   export EVENT_ID=...
#   export TICKET_TYPE_ID=...
#   ./infra/scripts/load-smoke.sh [concurrency=100]

set -euo pipefail

API_URL="${API_URL:-http://localhost:4000/api/v1}"
CONCURRENCY="${1:-100}"
ACCESS_TOKEN="${ACCESS_TOKEN:?Set ACCESS_TOKEN}"
EVENT_ID="${EVENT_ID:?Set EVENT_ID}"
TICKET_TYPE_ID="${TICKET_TYPE_ID:?Set TICKET_TYPE_ID}"

echo "Load smoke: ${CONCURRENCY} concurrent POST /orders against ${API_URL}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for i in $(seq 1 "$CONCURRENCY"); do
  (
    code=$(curl -s -o "$tmp/out-$i.json" -w "%{http_code}" \
      -X POST "$API_URL/orders" \
      -H "Authorization: Bearer $ACCESS_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{\"eventId\":\"$EVENT_ID\",\"items\":[{\"ticketTypeId\":\"$TICKET_TYPE_ID\",\"quantity\":1}],\"kvkkConsent\":true,\"distanceSalesConsent\":true}")
    echo "$code" > "$tmp/code-$i.txt"
  ) &
done
wait

ok=0
fail=0
for i in $(seq 1 "$CONCURRENCY"); do
  c=$(cat "$tmp/code-$i.txt")
  if [[ "$c" == "200" || "$c" == "201" ]]; then
    ok=$((ok + 1))
  else
    fail=$((fail + 1))
  fi
done

echo "OK=$ok FAIL=$fail"
if [[ "$fail" -gt $((CONCURRENCY / 2)) ]]; then
  echo "Load smoke failed: too many errors"
  exit 1
fi
echo "Load smoke completed"
