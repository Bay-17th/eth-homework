#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"

node "$SCRIPT_DIR/test-home-mvp.mjs"
npx tsc --noEmit
npm run lint
npm run build
