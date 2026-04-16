# Managing Team Communication

## TeammateTool Operations

| Operation | Who | Purpose |
|-----------|-----|---------|
| `spawnTeam` | Anyone | Create a new team (you become leader) |
| `discoverTeams` | Anyone | List teams you can join |
| `requestJoin` | Anyone | Request to join an existing team |
| `approveJoin` | Leader | Accept a join request |
| `rejectJoin` | Leader | Decline a join request |
| `write` | Anyone | Send message to one specific teammate |
| `broadcast` | Anyone | Send message to ALL teammates (expensive — N messages for N teammates) |
| `requestShutdown` | Leader | Ask a teammate to exit |
| `approveShutdown` | Teammate | Accept shutdown and terminate |
| `rejectShutdown` | Teammate | Decline shutdown with reason |
| `approvePlan` | Leader | Approve a teammate's submitted plan |
| `rejectPlan` | Leader | Reject plan with feedback |
| `cleanup` | Leader | Remove all team resources (fails if teammates still active) |

Basic usage examples:

```javascript
// Send message to one teammate
Teammate({ operation: "write", target_agent_id: "security-reviewer", value: "Please prioritize the auth module." })

// Broadcast to all (expensive — N messages for N teammates)
Teammate({ operation: "broadcast", name: "team-lead", value: "Status check: report your progress" })

// Request shutdown
Teammate({ operation: "requestShutdown", target_agent_id: "worker-1", reason: "All tasks complete" })

// Clean up team resources (fails if teammates still active)
Teammate({ operation: "cleanup" })
```

## Messaging Rules

- **Teammate text output is NOT visible to the team.** You MUST use `write` to communicate.
- **Prefer `write` over `broadcast`.** `broadcast` sends N separate messages for N teammates. Only broadcast for critical issues or announcements affecting everyone.
- **Messages are JSON objects** stored in inbox files at `~/.claude/teams/{name}/inboxes/{agent}.json`.

## Task Lifecycle

```
pending -> in_progress -> completed
```

Tasks support dependencies: a task blocked by another auto-unblocks when the blocker completes.

Key operations:
- `TaskCreate` — create with subject, description, activeForm
- `TaskList` — see all tasks with status, owner, blockedBy
- `TaskGet` — get full details for one task
- `TaskUpdate` — claim (set owner), start (set in_progress), complete, add dependencies

Example task operations:

```javascript
TaskCreate({ subject: "Review auth module", description: "Check for vulnerabilities" })
TaskUpdate({ taskId: "2", owner: "security-reviewer" })        // Claim
TaskUpdate({ taskId: "2", status: "in_progress" })             // Start
TaskUpdate({ taskId: "2", status: "completed" })               // Done
TaskUpdate({ taskId: "3", addBlockedBy: ["1", "2"] })          // Dependencies
TaskList()                                                      // See all tasks
```

## Shutdown Sequence

Always follow this order:

1. `requestShutdown` for each teammate
2. Wait for `shutdown_approved` messages in your inbox
3. Verify no active members remain
4. Call `cleanup` to remove team resources

Calling `cleanup` with active teammates will fail. The shutdown handshake ensures teammates finish their current work cleanly.

## Message Types

Nine structured message types flow through inboxes: regular text, shutdown_request, shutdown_approved, idle_notification, task_completed, plan_approval_request, join_request, and permission_request.

All messages are JSON with `from`, `timestamp`, and `read` fields. Typed messages add a `type` field (e.g., `"type": "shutdown_request"`) plus type-specific fields like `requestId`, `reason`, `taskId`, or `planContent`.
