#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
if [[ ! -f node_modules/vite/bin/vite.js ]]; then
  printf '%s\n' 'Install dependencies first with npm run install:ci.' >&2
  exit 1
fi
port="${1:-4181}"
if [[ ! "$port" =~ ^[0-9]{1,5}$ ]] || (( 10#$port < 1024 || 10#$port > 65535 )); then
  printf '%s\n' 'Use a port number between 1024 and 65535.' >&2
  exit 2
fi
printf 'Review hub: http://127.0.0.1:%s/review/\n' "$port"
export IO_COMBINED_REVIEW=1
exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port "$port" --strictPort
