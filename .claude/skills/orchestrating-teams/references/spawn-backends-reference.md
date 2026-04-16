# Spawn Backends Reference

## Auto-Detection Logic

Claude Code selects a backend using this decision tree:

1. `$TMUX` environment variable set → inside tmux → **use tmux backend**
2. `$TERM_PROGRAM === "iTerm.app"` or `$ITERM_SESSION_ID` set → in iTerm2
   - `which it2` succeeds → **use iterm2 backend**
   - `which it2` fails, `which tmux` succeeds → **use tmux**, prompt to install it2
   - Neither available → **error: install tmux or it2**
3. `which tmux` succeeds → **use tmux** (external session)
4. Nothing available → **use in-process**

## in-process Backend

Teammates run as async tasks within the same Node.js process.

```
┌─────────────────────────────────────────┐
│           Node.js Process               │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐ │
│  │ Leader  │  │Worker 1 │  │Worker 2 │ │
│  │ (main)  │  │ (async) │  │ (async) │ │
│  └─────────┘  └─────────┘  └─────────┘ │
└─────────────────────────────────────────┘
```

**When used:** Not in tmux, non-interactive mode (CI, scripts), or explicitly set via `CLAUDE_CODE_SPAWN_BACKEND=in-process`.

**Pros:** Fastest startup, lowest overhead, works everywhere.
**Cons:** Can't see teammate output, all die if leader dies, harder to debug.

## tmux Backend

Each teammate gets its own tmux pane with a separate process.

**Inside tmux (native):** Splits your current window.
```
┌─────────────────┬─────────────────┐
│                 │    Worker 1     │
│     Leader      ├─────────────────┤
│   (your pane)   │    Worker 2     │
│                 ├─────────────────┤
│                 │    Worker 3     │
└─────────────────┴─────────────────┘
```

**Outside tmux (external session):** Creates a new tmux session called `claude-team`.
```bash
# View workers:
tmux attach -t claude-team
```

**When used:** Inside tmux session (`$TMUX` set), tmux available and not in iTerm2, or explicitly set.

**Pros:** See teammate output in real-time, teammates survive leader exit, works in CI/headless.
**Cons:** Slower startup, requires tmux installed, more resource usage.

### Useful tmux Commands

```bash
# Start tmux session
tmux new-session -s claude

# List all panes in current window
tmux list-panes

# Switch to pane by number
tmux select-pane -t 1

# Kill a specific pane
tmux kill-pane -t %5

# View team session (if external)
tmux attach -t claude-team

# Rebalance pane layout
tmux select-layout tiled
```

## iterm2 Backend (macOS Only)

Uses iTerm2's Python API via `it2` CLI. Splits your current window into visible panes.

```
┌─────────────────┬─────────────────┐
│                 │    Worker 1     │
│     Leader      ├─────────────────┤
│   (your pane)   │    Worker 2     │
│                 ├─────────────────┤
│                 │    Worker 3     │
└─────────────────┴─────────────────┘
```

**When used:** In iTerm2 (`$TERM_PROGRAM === "iTerm.app"`) with `it2` CLI installed and Python API enabled.

**Pros:** Visual debugging, native macOS experience, no tmux needed, automatic pane management.
**Cons:** macOS + iTerm2 only, requires setup, panes die with window.

### iTerm2 Setup

```bash
# 1. Install it2 CLI
uv tool install it2
# OR: pipx install it2
# OR: pip install --user it2

# 2. Enable Python API in iTerm2
# iTerm2 → Settings → General → Magic → Enable Python API

# 3. Restart iTerm2

# 4. Verify
it2 --version
it2 session list
```

If setup fails, Claude Code will prompt you to set up it2 when you first spawn a teammate. You can choose to install it2 now, use tmux instead, or cancel.

## Backend in Team Config

The backend type is recorded per-teammate in `config.json`:

```json
{
  "members": [
    {
      "name": "worker-1",
      "backendType": "in-process",
      "tmuxPaneId": "in-process"
    },
    {
      "name": "worker-2",
      "backendType": "tmux",
      "tmuxPaneId": "%5"
    }
  ]
}
```

## Team Config Structure

```json
{
  "name": "my-project",
  "description": "Working on feature X",
  "leadAgentId": "team-lead@my-project",
  "createdAt": 1706000000000,
  "members": [
    {
      "agentId": "team-lead@my-project",
      "name": "team-lead",
      "agentType": "team-lead",
      "color": "#4A90D9",
      "joinedAt": 1706000000000,
      "backendType": "in-process"
    },
    {
      "agentId": "worker-1@my-project",
      "name": "worker-1",
      "agentType": "Explore",
      "model": "haiku",
      "prompt": "Analyze the codebase structure...",
      "color": "#D94A4A",
      "planModeRequired": false,
      "joinedAt": 1706000001000,
      "tmuxPaneId": "in-process",
      "cwd": "/Users/me/project",
      "backendType": "in-process"
    }
  ]
}
```
