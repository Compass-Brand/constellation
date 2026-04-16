# Team Orchestration Patterns

## Pattern Selection

| Pattern | When to Use | Key Feature |
|---------|-------------|-------------|
| Parallel Specialists | Multiple independent reviews of the same code | All start at once, leader synthesizes |
| Pipeline | Work must flow through ordered stages | Tasks auto-unblock sequentially |
| Self-Organizing Pool | Many independent tasks, variable completion time | Workers race to claim, natural load balancing |
| Research + Implementation | Need to learn before building | Synchronous research, then guided implementation |
| Plan Approval | High-risk changes needing review gates | Teammate submits plan, leader approves/rejects |
| Coordinated Refactoring | Multi-file changes with dependencies | Parallel work with dependent final step |

## Parallel Specialists (Inline Example)

Multiple specialists review simultaneously, leader synthesizes:

```javascript
Teammate({ operation: "spawnTeam", team_name: "code-review" })

// Spawn in parallel (single message, multiple Task calls)
Task({
  team_name: "code-review", name: "security",
  subagent_type: "compound-engineering:review:security-sentinel",
  prompt: "Review PR for security vulnerabilities. Send findings to team-lead.",
  run_in_background: true
})
Task({
  team_name: "code-review", name: "performance",
  subagent_type: "compound-engineering:review:performance-oracle",
  prompt: "Review PR for performance issues. Send findings to team-lead.",
  run_in_background: true
})
Task({
  team_name: "code-review", name: "simplicity",
  subagent_type: "compound-engineering:review:code-simplicity-reviewer",
  prompt: "Review PR for unnecessary complexity. Send findings to team-lead.",
  run_in_background: true
})

// Wait for results, then shutdown and cleanup
Teammate({ operation: "requestShutdown", target_agent_id: "security" })
Teammate({ operation: "requestShutdown", target_agent_id: "performance" })
Teammate({ operation: "requestShutdown", target_agent_id: "simplicity" })
// Wait for approvals...
Teammate({ operation: "cleanup" })
```

## Pipeline (Sequential Dependencies)

Each stage depends on the previous. Tasks auto-unblock as dependencies complete:

```javascript
TaskCreate({ subject: "Research", description: "...", activeForm: "Researching..." })
TaskCreate({ subject: "Plan", description: "...", activeForm: "Planning..." })
TaskCreate({ subject: "Implement", description: "...", activeForm: "Implementing..." })

TaskUpdate({ taskId: "2", addBlockedBy: ["1"] })
TaskUpdate({ taskId: "3", addBlockedBy: ["2"] })
```

Spawn workers that poll `TaskList` for unblocked tasks. See `pattern-examples.md` for full pipeline workflow.

## Self-Organizing Pool

Create many independent tasks (no dependencies), spawn workers with identical prompts. Workers race to claim via `TaskUpdate({ taskId: "X", owner: "YOUR_NAME" })`, naturally load-balancing. See `pattern-examples.md` for the worker prompt template.

## Research + Implementation

Research synchronously (no team needed), then pass results to implementation:

```javascript
const research = await Task({
  subagent_type: "compound-engineering:research:best-practices-researcher",
  description: "Research caching",
  prompt: "Research best practices for caching in Rails APIs."
})
Task({
  subagent_type: "general-purpose",
  description: "Implement caching",
  prompt: `Implement caching based on this research:\n\n${research.content}`
})
```

## Plan Approval Workflow

Spawn a teammate with `mode: "plan"`. They submit a plan for approval before proceeding. Leader receives `plan_approval_request` message and responds with `approvePlan` or `rejectPlan` with feedback. See `pattern-examples.md` for the full flow.

## Coordinated Refactoring

Create tasks with clear file boundaries. Final step blocked by all parallel tasks:

```javascript
TaskUpdate({ taskId: "3", addBlockedBy: ["1", "2"] })  // specs wait for both refactors
```

See `pattern-examples.md` for the complete coordinated refactoring example.
