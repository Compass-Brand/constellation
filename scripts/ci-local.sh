#!/usr/bin/env bash
set -euo pipefail

SHARDS="${1:-4}"

echo "Running local CI parity checks..."
echo "Shards: ${SHARDS}"

pnpm run lint

for shard in $(seq 1 "${SHARDS}"); do
  echo "Running shard ${shard}/${SHARDS}..."
  pnpm run test:e2e -- --shard="${shard}/${SHARDS}"
done

echo "CI parity checks completed."
