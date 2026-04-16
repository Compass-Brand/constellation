#!/usr/bin/env bash
set -euo pipefail

ITERATIONS="${1:-10}"

echo "Starting burn-in loop (${ITERATIONS} iterations)..."

for i in $(seq 1 "${ITERATIONS}"); do
  echo "Iteration ${i}/${ITERATIONS}"
  pnpm run test:e2e || exit 1
done

echo "Burn-in passed: ${ITERATIONS}/${ITERATIONS}."
