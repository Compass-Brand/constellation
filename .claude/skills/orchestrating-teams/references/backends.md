# Configuring Spawn Backends

A backend determines how teammate Claude instances run. Auto-detected based on environment.

## Backend Comparison

| Backend | How It Works | Visibility | Persistence | Speed |
|---------|-------------|------------|-------------|-------|
| **in-process** | Same Node.js process as leader | Hidden (background) | Dies with leader | Fastest |
| **tmux** | Separate terminal in tmux session | Visible in tmux | Survives leader exit | Medium |
| **iterm2** | Split panes in iTerm2 window | Visible side-by-side | Dies with window | Medium |

## Auto-Detection

1. `$TMUX` set -> **tmux** backend
2. `$TERM_PROGRAM === "iTerm.app"` with `it2` installed -> **iterm2** backend
3. tmux available but not inside tmux -> **tmux** (external session `claude-team`)
4. Nothing available -> **in-process**

## Forcing a Backend

```bash
# Force in-process (fastest, no visibility)
export CLAUDE_CODE_SPAWN_BACKEND=in-process

# Force tmux (visible panes, persistent)
export CLAUDE_CODE_SPAWN_BACKEND=tmux

# Auto-detect (default)
unset CLAUDE_CODE_SPAWN_BACKEND
```

For full details on each backend including layout diagrams, tmux commands, iTerm2 setup, and troubleshooting, see `spawn-backends-reference.md`.
