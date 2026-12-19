#!/usr/bin/env bash
# Launch Chrome with CDP debugging on a dedicated persistent profile.
# Modern Chrome ignores --remote-debugging-port on the default profile,
# so a separate user-data-dir is required; reusing it keeps logins.
set -euo pipefail

PORT="${BROWSER_CDP_PORT:-9222}"
PROFILE="${BROWSER_CDP_PROFILE:-$HOME/.chrome-cdp-profile}"
CHROME="${CHROME_BIN:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

if curl -sf "http://localhost:$PORT/json/version" >/dev/null 2>&1; then
  echo "already listening on $PORT"
  exit 0
fi

[ -x "$CHROME" ] || { echo "ERR: Chrome not found at $CHROME" >&2; exit 1; }
mkdir -p "$PROFILE"

"$CHROME" --remote-debugging-port="$PORT" --user-data-dir="$PROFILE" --no-first-run >/dev/null 2>&1 &

for _ in $(seq 1 20); do
  if curl -sf "http://localhost:$PORT/json/version" >/dev/null 2>&1; then
    echo "listening on $PORT (profile: $PROFILE)"
    exit 0
  fi
  sleep 0.5
done

echo "ERR: port $PORT never came up" >&2
exit 1
