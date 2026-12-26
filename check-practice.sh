#!/usr/bin/env bash
# Exercise an isolated copy. Never spend an existing developer wallet.
set -euo pipefail
cd "$(dirname "$0")"
port=8787
python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",8787)); s.close()'
work=$(mktemp -d)
cleanup() {
  if [[ -n "${server:-}" ]]; then
    kill -TERM -- "-$server" 2>/dev/null || true
    wait "$server" 2>/dev/null || true
  fi
  rm -rf -- "$work"
}
trap cleanup EXIT
cp -R public migrations package.json practice.toml practice.js rounds.js local-profile.js activation.js worker.js games.js blackjack.js twin.js practice_smoke.py "$work/"
cd "$work"
export CI=true WRANGLER_SEND_METRICS=false
setsid npm run practice </dev/null >practice.log 2>&1 &
server=$!
for _ in {1..120}; do
  if ! kill -0 "$server" 2>/dev/null; then break; fi
  if curl --max-time 2 -fs "http://127.0.0.1:$port/api/health" >/dev/null; then
    python3 practice_smoke.py
    exit 0
  fi
  sleep 1
done
tail -60 practice.log
exit 1
