#!/usr/bin/env bash
set -euo pipefail

echo "==> format/lint"
pnpm biome check .

echo "==> test"
pnpm vitest run

echo "==> build"
pnpm build

echo "Verification passed"
