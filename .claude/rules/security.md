# Security Rules

## Secrets and Credentials

- GitHub tokens stored in OS keychain via Tauri's secure storage API
- No tokens in config files, environment variables at rest, or source code
- Never commit `.env` files or credential files to version control

## GitHub API Security

- All API calls over HTTPS
- Validate and handle rate limit responses gracefully
- Request minimum required OAuth scopes
- Token refresh handled automatically

## Input Validation

- Validate all external input: user input, GitHub API responses, config file values
- Use allowlists over denylists when validating
- Rust: leverage the type system for validation (newtypes, enums)
- TypeScript: use Zod schemas for runtime validation

## Dependency Security

- Run `cargo audit` and `pnpm audit` before adding dependencies
- Pin dependency versions
- Review dependency licenses and security advisories
- Prefer well-maintained packages with active security support

## Command Injection Prevention

- Never pass unsanitized input to shell commands
- Use Rust `Command` with array-based arguments, not shell strings
- Escape or reject special characters in any user-provided values used in git operations

## File Path Security

- Sanitize file paths to prevent directory traversal
- Rust: use `std::path::Path::canonicalize()` for normalization
- Validate that paths stay within expected directories
- Never use user input directly in file operations

## Local Data Security

- SQLite database is local-only, never synced or shared
- No PII stored beyond GitHub usernames (public data)
- Sanitize user input before logging
- Never log tokens, keys, or sensitive API responses
