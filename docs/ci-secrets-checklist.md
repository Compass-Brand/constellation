# CI Secrets Checklist

Configure these in GitHub repository settings:
`Settings -> Secrets and variables -> Actions`.

## Required

- None for baseline lint/test/burn-in execution.

## Optional

- `SLACK_WEBHOOK_URL`
  - Used for failure notifications from the `report` job.
  - If not set, Slack notifications are skipped.

## Validation

1. Open a PR and confirm `Test Pipeline` runs.
2. Trigger a controlled failure and verify artifact upload.
3. If `SLACK_WEBHOOK_URL` is set, verify failure notification delivery.
