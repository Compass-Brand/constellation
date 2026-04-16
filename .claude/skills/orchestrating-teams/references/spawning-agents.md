# Spawning Team Agents

## File Structure

```
~/.claude/teams/{team-name}/
├── config.json              # Team metadata and member list
└── inboxes/
    ├── team-lead.json       # Leader's inbox
    ├── worker-1.json        # Worker 1's inbox
    └── worker-2.json        # Worker 2's inbox

~/.claude/tasks/{team-name}/
├── 1.json                   # Task #1
├── 2.json                   # Task #2
└── 3.json                   # Task #3
```

## Method 1: Task (Subagent) — No Team

For short-lived, focused work that returns a result directly:

```javascript
Task({
  subagent_type: "Explore",
  description: "Find auth files",
  prompt: "Find all authentication-related files in this codebase",
  model: "haiku"
})
```

Runs synchronously (or async with `run_in_background: true`). Returns result to you. No team membership.

## Method 2: Task + team_name + name (Teammate)

For persistent teammates that communicate via inboxes and claim shared tasks:

```javascript
// First create a team
Teammate({ operation: "spawnTeam", team_name: "my-project" })

// Then spawn a teammate into that team
Task({
  team_name: "my-project",
  name: "security-reviewer",
  subagent_type: "security-sentinel",
  prompt: "Review all authentication code for vulnerabilities. Send findings to team-lead via Teammate write.",
  run_in_background: true
})
```

Joins team, appears in `config.json`, communicates via inbox, can claim tasks, persists until shutdown.

## Key Differences

| Aspect | Task (subagent) | Task + team_name + name (teammate) |
|--------|-----------------|-----------------------------------|
| Lifespan | Until task complete | Until shutdown requested |
| Communication | Return value | Inbox messages |
| Task access | None | Shared task list |
| Team membership | No | Yes |
| Coordination | One-off | Ongoing |

## Agent Type Quick Reference

| Type | Tools | Best For |
|------|-------|----------|
| `Bash` | Bash only | Git operations, command execution |
| `Explore` | Read-only (no Edit/Write/Task) | Codebase exploration, searches |
| `Plan` | Read-only | Architecture planning, strategies |
| `general-purpose` | All tools (*) | Multi-step tasks, research + action |
| `claude-code-guide` | Read-only + WebFetch + WebSearch | Claude Code / API questions |
| `statusline-setup` | Read, Edit only | Status line configuration |

Use `model: "haiku"` for fast/cheap searches. Default model inherits from parent.

Plugin agents use the format `compound-engineering:{category}:{name}`:
- **Review:** `security-sentinel`, `performance-oracle`, `architecture-strategist`, `code-simplicity-reviewer`, `data-integrity-guardian`
- **Research:** `best-practices-researcher`, `framework-docs-researcher`, `git-history-analyzer`
- **Design:** `figma-design-sync`
- **Workflow:** `bug-reproduction-validator`

## Environment Variables

Spawned teammates automatically receive:

```bash
CLAUDE_CODE_TEAM_NAME="my-project"
CLAUDE_CODE_AGENT_ID="worker-1@my-project"
CLAUDE_CODE_AGENT_NAME="worker-1"
CLAUDE_CODE_AGENT_TYPE="Explore"
CLAUDE_CODE_AGENT_COLOR="#4A90D9"
CLAUDE_CODE_PLAN_MODE_REQUIRED="false"
CLAUDE_CODE_PARENT_SESSION_ID="session-xyz"
```

Use `$CLAUDE_CODE_AGENT_NAME` in prompts so teammates know their own name for messaging.
