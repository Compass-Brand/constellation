# E2E Test Framework

This project uses Playwright with TypeScript for end-to-end testing. The scaffold is designed for deterministic tests with fixture composition, data factories, and support helpers.

## Setup

1. Install dependencies:
   - `npm install`
2. Copy environment template:
   - `cp .env.example .env` (PowerShell: `Copy-Item .env.example .env`)
3. Fill `.env` values:
   - `TEST_ENV`
   - `BASE_URL`
   - `API_URL`
   - optional auth values (`E2E_USER_EMAIL`, `E2E_USER_PASSWORD`)
4. Confirm Node version:
   - `.nvmrc` is set to `24`

## Running Tests

- Headless:
  - `npm run test:e2e`
- API contract suite:
  - `npm run test:api`
- Headed mode:
  - `npm run test:e2e:headed`
- Debug mode:
  - `npm run test:e2e:debug`

## Architecture Overview

### Directory Structure

- `tests/e2e/`: end-to-end specs
- `tests/support/fixtures/`: fixture composition and test context wiring
- `tests/support/fixtures/factories/`: faker-driven test data factories
- `tests/support/helpers/`: API, auth, and network utilities
- `tests/support/page-objects/`: page object abstractions

### Fixtures

- `tests/support/fixtures/index.ts` composes fixtures with `mergeTests`.
- Fixtures include:
  - `userFactory`: tracks created entities and runs automatic cleanup hooks
  - `apiClient`: typed API helper for setup/teardown flows

### Factories

- `UserFactory` provides override-based object creation.
- All user objects are unique by default (UUID/email) to reduce collisions in parallel runs.

### Helpers

- `api-client.ts`: typed request wrapper with explicit error handling
- `network.ts`: intercept-before-action helpers for stable network control
- `auth.ts`: environment-driven credential access

## Best Practices

- Use `data-testid` selectors for resilient locators.
- Apply network interception before navigation or page actions.
- Seed state through API/helpers instead of UI setup flows.
- Keep tests isolated; avoid hidden dependencies between specs.
- Prefer Given/When/Then structure for intent clarity.
- Ensure cleanup is automatic for all created test entities.

## CI Integration Notes

- `playwright.config.ts` enables:
  - parallel execution
  - CI retries/worker tuning
  - retain-on-failure artifacts (trace/screenshot/video)
  - list + HTML + JUnit reporters
- CI should persist:
  - `tests/artifacts/html-report`
  - `tests/artifacts/junit/results.xml`
  - `tests/artifacts/test-results`

## Playwright Utils Integration

`tea_use_playwright_utils` is enabled in BMAD config. Recommended next step:

- Install utility package:
  - `npm install -D @seontechnologies/playwright-utils`
- Extend `tests/support/fixtures/index.ts` by merging utility fixtures into `mergeTests` (for API request, auth-session, burn-in, and network error monitoring patterns).

## Knowledge Base References

- `overview.md`
- `fixtures-composition.md`
- `auth-session.md`
- `api-request.md`
- `burn-in.md`
- `network-error-monitor.md`
- `data-factories.md`

## Troubleshooting

- Config/type errors:
  - install missing dev dependencies and rerun `npm install`
- Browser launch failures:
  - run `npx playwright install`
- Base URL failures:
  - confirm `BASE_URL` points to a running app
- Auth-related failures:
  - set `E2E_USER_EMAIL` and `E2E_USER_PASSWORD` in `.env`
