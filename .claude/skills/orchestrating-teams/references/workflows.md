# Running Team Workflows

## Quick Reference

### Spawn a subagent (no team)
```javascript
Task({ subagent_type: "Explore", description: "Find files", prompt: "...", model: "haiku" })
```

### Spawn a teammate (with team)
```javascript
Teammate({ operation: "spawnTeam", team_name: "my-team" })
Task({ team_name: "my-team", name: "worker", subagent_type: "general-purpose", prompt: "...", run_in_background: true })
```

### Message a teammate
```javascript
Teammate({ operation: "write", target_agent_id: "worker-1", value: "..." })
```

### Create a task pipeline
```javascript
TaskCreate({ subject: "Step 1", description: "...", activeForm: "Working..." })
TaskCreate({ subject: "Step 2", description: "...", activeForm: "Working..." })
TaskUpdate({ taskId: "2", addBlockedBy: ["1"] })
```

### Shutdown a team
```javascript
Teammate({ operation: "requestShutdown", target_agent_id: "worker-1" })
// Wait for approval...
Teammate({ operation: "cleanup" })
```

## Workflow Templates

| Template | Best For | File |
|----------|----------|------|
| Parallel Review | Multiple specialists reviewing the same code | `workflow-parallel-review.md` |
| Pipeline | Ordered stages (research -> plan -> implement -> test) | `workflow-pipeline.md` |
| Self-Organizing | Many independent tasks with worker pool | `workflow-self-organizing.md` |

Each template is a complete, copy-paste-ready workflow with setup, execution, monitoring, and cleanup.
