# Development Guide

**Generated:** 2026-02-12
**Scan Level:** Exhaustive

---

## Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Rust | stable (latest) | Backend compilation |
| Node.js | LTS (20+) | Frontend tooling |
| pnpm | latest | Package manager |
| Tauri CLI | 2.x | Desktop app build tooling |
| Git | 2.x+ | Version control |

### Platform-Specific Requirements

**Windows:**
- WebView2 (pre-installed on Windows 10/11)
- Visual Studio Build Tools with C++ workload

**macOS:**
- Xcode Command Line Tools (`xcode-select --install`)
- WebKit (bundled with macOS)

**Linux:**
- WebKitGTK development libraries
- See [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/)

---

## Installation

```bash
# Clone the repository
git clone <repo-url>
cd constellation

# Install frontend dependencies
pnpm install

# Verify Rust toolchain
rustup update stable
cargo --version
```

---

## Environment Setup

### Workspace Structure

The project uses git worktrees. The main development branch is at `.worktrees/feat-mvp/`:

```bash
# Navigate to the active worktree
cd .worktrees/feat-mvp/
```

### Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Frontend dependencies and scripts |
| `tsconfig.json` | TypeScript strict mode, `@/*` path alias |
| `vite.config.ts` | Vite dev server (port 5183), Tailwind v4 plugin, HMR workaround for .worktrees |
| `vitest.config.ts` | Vitest with jsdom environment |
| `components.json` | Shadcn/ui config (default style, neutral base, lucide icons) |
| `src-tauri/Cargo.toml` | Rust dependencies |
| `src-tauri/tauri.conf.json` | Tauri app configuration |

---

## Running Locally

### Development Mode (Tauri + Vite HMR)

```bash
# Start the Tauri dev environment (Rust backend + Vite frontend)
pnpm tauri dev
```

This starts:
1. Vite dev server on `http://localhost:5183` with HMR
2. Rust backend compilation and Tauri window

### Frontend Only (for UI development)

```bash
# Start Vite dev server without Tauri
pnpm dev
```

Note: Tauri IPC calls will fail without the Rust backend. Useful for pure UI work with mocked data.

---

## Build

### Production Build

```bash
# Build the complete Tauri application
pnpm tauri build
```

Produces platform-specific installers in `src-tauri/target/release/bundle/`.

### Frontend Build Only

```bash
pnpm build
```

---

## Testing

### Methodology

This project follows **Test-Driven Development (TDD)**: RED → GREEN → REFACTOR.

### Rust Tests

```bash
# Run all backend tests
cargo test --manifest-path src-tauri/Cargo.toml

# Run specific module tests
cargo test --manifest-path src-tauri/Cargo.toml graph::builder
cargo test --manifest-path src-tauri/Cargo.toml cascade::preview

# Run with output
cargo test --manifest-path src-tauri/Cargo.toml -- --nocapture
```

**Test infrastructure:**
- Unit tests in `#[cfg(test)]` modules within source files
- `wiremock` for HTTP mocking of GitHub API
- `tempfile` for filesystem tests
- 76 total backend tests

### Frontend Tests

```bash
# Run all frontend tests
pnpm test

# Run in watch mode
pnpm test:watch

# Run specific test file
pnpm test src/components/onboarding/ConfirmStep.test.tsx
```

**Test infrastructure:**
- Vitest with jsdom environment
- React Testing Library + userEvent
- Tauri `invoke` globally mocked in `src/test/setup.ts`
- Cytoscape mocked in graph-related tests
- ~144 total frontend tests

### Test Naming Conventions

- **Rust:** `#[test] fn should_<behavior>_when_<condition>()`
- **TypeScript:** `it('should <behavior> when <condition>')`
- Group with `describe` (TS) or `mod tests` (Rust)

---

## Code Quality

### Rust

```bash
# Format code
cargo fmt --manifest-path src-tauri/Cargo.toml

# Lint
cargo clippy --manifest-path src-tauri/Cargo.toml

# Security audit
cargo audit --manifest-path src-tauri/Cargo.toml
```

### Frontend

```bash
# TypeScript type checking
pnpm tsc --noEmit

# Lint (if ESLint configured)
pnpm lint
```

---

## Git Workflow

### Commit Conventions

Format: `<type>(<scope>): <short description>`

**Types:** `feat`, `fix`, `refactor`, `docs`, `chore`, `test`

**Scopes:** `graph`, `cascade`, `github`, `config`, `ui`, `feed`, `detail`, `db`

**Examples:**
```
feat(graph): add incremental node update
fix(cascade): handle empty dependency chain
test(onboarding): add cycle detection edge cases
docs(architecture): update IPC command table
```

### Commit Frequency

- Maximum 15-20 minutes between commits
- Commit after each logical unit of work
- Commit before switching tasks or exploring new approaches

### Branch Naming

Format: `type/description`

Examples: `feat/dependency-graph`, `fix/cascade-ordering`, `refactor/github-client`

---

## Project Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `pnpm dev` | Vite dev server only |
| `build` | `pnpm build` | Frontend production build |
| `test` | `pnpm test` | Run all frontend tests |
| `test:watch` | `pnpm test:watch` | Watch mode for tests |
| `tauri dev` | `pnpm tauri dev` | Full Tauri dev environment |
| `tauri build` | `pnpm tauri build` | Production Tauri build |

---

## Key Development Patterns

### Adding a New IPC Command

1. Define types in `src-tauri/src/types.rs` (add `Serialize`/`Deserialize`)
2. Add corresponding TypeScript types in `src/lib/types.ts`
3. Create command handler in appropriate `src-tauri/src/commands/*.rs` file
4. Register command in `src-tauri/src/lib.rs` (`invoke_handler!`)
5. Create or use existing hook in `src/hooks/` (use `useTauriCommand` or `useTauriMutation`)
6. Wire hook into component

### Adding a New Component

1. Create directory under `src/components/<category>/`
2. Create component file: `ComponentName.tsx`
3. Create test file: `ComponentName.test.tsx`
4. Add to barrel export: `<category>/index.ts`
5. Write tests first (TDD), then implement

### Adding a New Rust Module

1. Create module directory under `src-tauri/src/<module>/`
2. Add `mod.rs` with re-exports
3. Add `mod <module>;` to `lib.rs`
4. Write trait interfaces first if the module has external dependencies
5. Implement with `#[cfg(test)]` unit tests in each file
