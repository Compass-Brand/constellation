# Testing Rules

## TDD Cycle (Mandatory)

- RED: Write a failing test first
- GREEN: Write minimal code to make the test pass
- REFACTOR: Clean up while keeping tests green
- Never write production code without a failing test

## Coverage Requirements

- Minimum: 80% code coverage
- Critical paths (cascade logic, graph computation, GitHub API): 100% coverage
- Coverage reports must be reviewed before merging

## Rust Testing

- Unit tests in `#[cfg(test)]` modules within source files
- Integration tests in `tests/` directory
- Mock GitHub API responses for deterministic tests
- Use `mockall` or `wiremock` for HTTP mocking

## Frontend Testing

- Component tests co-located with components (`Component.test.tsx`)
- Use React Testing Library for component tests
- Mock Tauri IPC calls in tests
- Test user interactions, not implementation details

## Test Discipline

- No skipped tests without a documented reason and tracking issue
- All tests must pass before committing
- Tests must be deterministic
- Clean up test data and state between tests

## Test Naming

- Rust: `#[test] fn should_<behavior>_when_<condition>()`
- TypeScript: `it('should <behavior> when <condition>')`
- Group related tests with `describe` (TS) or `mod tests` (Rust)
