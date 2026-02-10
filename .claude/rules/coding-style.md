# Coding Style Rules

## Languages

This project uses two languages: **Rust** (backend) and **TypeScript** (frontend). Rules apply to both unless specified.

## Immutability

- Rust: Prefer immutable bindings (`let` over `let mut`) unless mutation is necessary
- TypeScript: Prefer `const` over `let`
- Use `readonly` for TypeScript class properties that should not change
- Avoid mutating function arguments; return new values instead

## File and Function Size

- Maximum file size: 300 lines
- Maximum function size: 50 lines
- Exceptions: generated code, single-purpose utilities, performance-critical modules
- If a file or function exceeds limits, refactor into smaller units

## Naming Conventions

- TypeScript: `camelCase` for variables and functions, `PascalCase` for classes and components
- Rust: `snake_case` for variables, functions, and modules; `PascalCase` for types and traits; `UPPER_SNAKE_CASE` for constants
- Use descriptive names that convey intent

## Design Principles

- Single Responsibility: each function/module does one thing well
- DRY: extract common logic into reusable functions
- KISS: prefer simple solutions over clever ones
- Favor composition over inheritance (TypeScript) and trait composition over deep hierarchies (Rust)

## Code Organization

- Group related functionality together
- Place imports at the top of files, organized by type
- Export public API explicitly; keep implementation details private
- Rust: use `pub(crate)` for internal APIs, `pub` only for the module boundary
- TypeScript: use barrel exports (`index.ts`) for component directories
