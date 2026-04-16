# Agent Types Catalog

## Built-in Agent Types

### Bash
```javascript
Task({ subagent_type: "Bash", description: "Run git commands", prompt: "Check git status and show recent commits" })
```
- **Tools:** Bash only
- **Model:** Inherits from parent
- **Best for:** Git operations, command execution, system tasks

### Explore
```javascript
Task({ subagent_type: "Explore", description: "Find API endpoints", prompt: "Find all API endpoints in this codebase. Be very thorough.", model: "haiku" })
```
- **Tools:** All read-only tools (no Edit, Write, NotebookEdit, Task)
- **Model:** Haiku (optimized for speed)
- **Best for:** Codebase exploration, file searches, code understanding
- **Thoroughness levels:** "quick", "medium", "very thorough"

### Plan
```javascript
Task({ subagent_type: "Plan", description: "Design auth system", prompt: "Create an implementation plan for adding OAuth2 authentication" })
```
- **Tools:** All read-only tools
- **Model:** Inherits from parent
- **Best for:** Architecture planning, implementation strategies

### general-purpose
```javascript
Task({ subagent_type: "general-purpose", description: "Research and implement", prompt: "Research React Query best practices and implement caching for the user API" })
```
- **Tools:** All tools (*)
- **Model:** Inherits from parent
- **Best for:** Multi-step tasks, research + action combinations

### claude-code-guide
```javascript
Task({ subagent_type: "claude-code-guide", description: "Help with Claude Code", prompt: "How do I configure MCP servers?" })
```
- **Tools:** Read-only + WebFetch + WebSearch
- **Best for:** Questions about Claude Code, Agent SDK, Anthropic API

### statusline-setup
```javascript
Task({ subagent_type: "statusline-setup", description: "Configure status line", prompt: "Set up a status line showing git branch and node version" })
```
- **Tools:** Read, Edit only
- **Model:** Sonnet
- **Best for:** Configuring Claude Code status line

## Plugin Agent Types (compound-engineering)

### Review Agents

All use format: `compound-engineering:review:{name}`

| Agent | Focus |
|-------|-------|
| `security-sentinel` | Security vulnerabilities |
| `performance-oracle` | Performance analysis |
| `architecture-strategist` | Architectural compliance |
| `code-simplicity-reviewer` | YAGNI and minimalism |
| `data-integrity-guardian` | Database and data safety |
| `data-migration-expert` | Migration validation |
| `deployment-verification-agent` | Pre-deploy checklists |
| `dhh-rails-reviewer` | DHH/37signals Rails style |
| `kieran-rails-reviewer` | Rails best practices |
| `kieran-python-reviewer` | Python best practices |
| `kieran-typescript-reviewer` | TypeScript best practices |
| `julik-frontend-races-reviewer` | JavaScript race conditions |
| `pattern-recognition-specialist` | Design patterns and anti-patterns |
| `agent-native-reviewer` | Ensures features work for agents too |

Example:
```javascript
Task({
  subagent_type: "compound-engineering:review:security-sentinel",
  description: "Security audit",
  prompt: "Audit this PR for security vulnerabilities"
})
```

### Research Agents

All use format: `compound-engineering:research:{name}`

| Agent | Focus |
|-------|-------|
| `best-practices-researcher` | External best practices |
| `framework-docs-researcher` | Framework documentation |
| `git-history-analyzer` | Code archaeology |
| `learnings-researcher` | Search docs/solutions/ |
| `repo-research-analyst` | Repository patterns |

Example:
```javascript
Task({
  subagent_type: "compound-engineering:research:best-practices-researcher",
  description: "Research auth best practices",
  prompt: "Research current best practices for JWT authentication in Rails"
})
```

### Design Agents

Format: `compound-engineering:design:{name}`

| Agent | Focus |
|-------|-------|
| `figma-design-sync` | Compare implementation with Figma designs |

### Workflow Agents

Format: `compound-engineering:workflow:{name}`

| Agent | Focus |
|-------|-------|
| `bug-reproduction-validator` | Reproduce and validate reported bugs |
