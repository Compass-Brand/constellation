# TeammateTool API Reference

## spawnTeam — Create a Team

```javascript
Teammate({
  operation: "spawnTeam",
  team_name: "feature-auth",
  description: "Implementing OAuth2 authentication"
})
```

Creates `~/.claude/teams/feature-auth/config.json` and `~/.claude/tasks/feature-auth/` directory. You become the team leader.

## discoverTeams — List Available Teams

```javascript
Teammate({ operation: "discoverTeams" })
```

Returns list of teams you can join (not already a member of).

## requestJoin — Request to Join Team

```javascript
Teammate({
  operation: "requestJoin",
  team_name: "feature-auth",
  proposed_name: "helper",
  capabilities: "I can help with code review and testing"
})
```

## approveJoin — Accept Join Request (Leader Only)

When you receive a `join_request` message:

```javascript
Teammate({
  operation: "approveJoin",
  target_agent_id: "helper",
  request_id: "join-123"
})
```

## rejectJoin — Decline Join Request (Leader Only)

```javascript
Teammate({
  operation: "rejectJoin",
  target_agent_id: "helper",
  request_id: "join-123",
  reason: "Team is at capacity"
})
```

## write — Message One Teammate

```javascript
Teammate({
  operation: "write",
  target_agent_id: "security-reviewer",
  value: "Please prioritize the authentication module. The deadline is tomorrow."
})
```

**Important:** Teammate text output is NOT visible to the team. You MUST use `write` to communicate.

## broadcast — Message ALL Teammates

```javascript
Teammate({
  operation: "broadcast",
  name: "team-lead",
  value: "Status check: Please report your progress"
})
```

**Warning:** Sends N separate messages for N teammates. Only use for critical issues or announcements affecting everyone. Prefer `write` for targeted communication.

## requestShutdown — Ask Teammate to Exit (Leader Only)

```javascript
Teammate({
  operation: "requestShutdown",
  target_agent_id: "security-reviewer",
  reason: "All tasks complete, wrapping up"
})
```

## approveShutdown — Accept Shutdown (Teammate Only)

When you receive a `shutdown_request` message, you **MUST** call:

```javascript
Teammate({
  operation: "approveShutdown",
  request_id: "shutdown-123"
})
```

This sends confirmation and terminates your process.

## rejectShutdown — Decline Shutdown (Teammate Only)

```javascript
Teammate({
  operation: "rejectShutdown",
  request_id: "shutdown-123",
  reason: "Still working on task #3, need 5 more minutes"
})
```

## approvePlan — Approve Teammate's Plan (Leader Only)

When teammate with `plan_mode_required` sends a plan:

```javascript
Teammate({
  operation: "approvePlan",
  target_agent_id: "architect",
  request_id: "plan-456"
})
```

## rejectPlan — Reject Plan with Feedback (Leader Only)

```javascript
Teammate({
  operation: "rejectPlan",
  target_agent_id: "architect",
  request_id: "plan-456",
  feedback: "Please add error handling for the API calls and consider rate limiting"
})
```

## cleanup — Remove Team Resources

```javascript
Teammate({ operation: "cleanup" })
```

Removes `~/.claude/teams/{team-name}/` and `~/.claude/tasks/{team-name}/` directories. **Will fail if teammates are still active.** Use `requestShutdown` first.
