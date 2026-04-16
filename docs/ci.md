# CI Pipeline Guide

This project uses GitHub Actions CI at `.github/workflows/test.yml`.

## Stages

1. `lint`
2. `test` (4 parallel shards, `fail-fast: false`)
3. `burn-in` (10 iterations on pull requests and schedule)
4. `report` (quality gate summary + optional notification)

## Quality Gates

- P0 pass-rate threshold: `100%`
- P1 pass-rate threshold: `95%`
- Test stage must pass for all events.
- Burn-in stage must pass for `pull_request` and `schedule` events.

## Artifacts

Failure artifacts are uploaded from `test` and `burn-in` jobs:

- `tests/artifacts/html-report/`
- `tests/artifacts/junit/`
- `tests/artifacts/test-results/`

Retention is set to 30 days.

## Triggers

- Push to `main` and `develop`
- Pull request to `main` and `develop`
- Weekly burn-in schedule: Sunday 02:00 UTC

## Local Parity Commands

- Lint: `pnpm run lint`
- E2E: `pnpm run test:e2e`

## Troubleshooting

1. If Playwright browsers are missing in CI, confirm the install step ran:
   `pnpm exec playwright install --with-deps chromium`.
2. If a shard fails intermittently, check burn-in results for flakiness signals.
3. If notifications are missing, verify `SLACK_WEBHOOK_URL` secret exists.
