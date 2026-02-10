# Contributing to Constellation

## Development Workflow

1. Create a feature branch from `main`: `git checkout -b feat/your-feature`
2. Write failing tests first (TDD required)
3. Implement the minimum code to pass tests
4. Refactor while tests stay green
5. Commit using conventional commit format
6. Push and open a PR against `main`

## Branch Naming

Format: `type/description`

| Type | Use |
|------|-----|
| `feat/` | New functionality |
| `fix/` | Bug fixes |
| `refactor/` | Code restructuring without behavior change |
| `docs/` | Documentation only |
| `chore/` | Build, tooling, dependency updates |
| `test/` | Test additions or fixes |

## Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): short description

Longer explanation of why (not what).

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

**Types:** `feat`, `fix`, `refactor`, `docs`, `chore`, `test`

**Scopes:** `graph`, `cascade`, `github`, `config`, `ui`, `feed`, `detail`, `db`

## Code Standards

- **Rust:** Follow `rustfmt` defaults. Use `clippy` with default lints.
- **TypeScript:** Strict mode. Follow ESLint + Prettier config.
- **Both:** Max 300 lines per file, 50 lines per function.

See `.claude/rules/` for full coding standards.

## Testing

All functional code requires tests written before implementation.

```bash
# Rust
cargo test

# Frontend
pnpm test
```

Coverage minimum: 80%. Critical paths (cascade logic, graph engine): 100%.

## Pull Requests

- Keep PRs focused on a single concern
- Include a description of what changed and why
- Ensure all tests pass and lints are clean
- Reference related issues if applicable

## Getting Help

Open an issue on GitHub or check existing issues for known problems.
