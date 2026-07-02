#!/usr/bin/env bash
set -euo pipefail

echo "==> format/lint"
pnpm biome check .

echo "==> test"
if [ -n "${DATABASE_URL:-}" ]; then
  pnpm vitest run
else
  pnpm vitest run --passWithNoTests
fi

echo "==> build"
pnpm build

echo "Verification passed"
