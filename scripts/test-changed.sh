#!/usr/bin/env bash
set -euo pipefail

BASE_BRANCH="${1:-main}"

echo "Detecting changed E2E specs against ${BASE_BRANCH}..."

CHANGED_SPECS="$(git diff --name-only "origin/${BASE_BRANCH}...HEAD" | grep -E '^tests/e2e/.*\.(spec|test)\.(ts|tsx|js|jsx)$' || true)"

if [[ -z "${CHANGED_SPECS}" ]]; then
  echo "No changed E2E specs detected. Running full E2E suite."
  pnpm run test:e2e
  exit 0
fi

echo "Running changed specs:"
echo "${CHANGED_SPECS}"

pnpm run test:e2e -- ${CHANGED_SPECS}
