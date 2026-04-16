---
name: orchestrating-teams
description: Use when coordinating multiple agents as a team with shared tasks, messaging, and lifecycle management — enforces contract-first spawning, lead-verified handoffs, and multi-level validation
---

# Team Orchestration

You are coordinating a build using Claude Code Agent Teams. Read the plan, determine the right team structure, spawn teammates with contract-first protocol, and orchestrate the build.

## Primitives

| Primitive | What It Is |
|-----------|-----------|
| **Team** | Named group of agents. One leader, multiple teammates. Config at `~/.claude/teams/{name}/config.json` |
| **Teammate** | Agent that joined a team. Has name, color, inbox. Spawned via Task with `team_name` + `name` |
| **Task** | Work item with subject, status, owner, dependencies. Stored at `~/.claude/tasks/{team}/N.json` |
| **Inbox** | JSON file for inter-agent messages at `~/.claude/teams/{name}/inboxes/{agent}.json` |
| **Contract** | Interface specification (API endpoints, schemas, function signatures) published by upstream agents before downstream agents build |

## Lifecycle

1. Create team with `spawnTeam`
2. Create tasks with `TaskCreate` and set dependencies with `TaskUpdate`
3. Spawn teammates via `Task` with `team_name` + `name` + `run_in_background: true`
4. Teammates claim tasks, do work, send results via `Teammate write`
5. Leader monitors inbox, coordinates as needed
6. Leader calls `requestShutdown` for each teammate, waits for approval
7. Leader calls `cleanup` to remove team resources

## Step 1: Read the Plan

Understand what's being built:
- What are the major components/layers?
- What technologies are involved?
- What are the dependencies between components?

## Step 2: Determine Team Structure

Analyze the plan and determine the optimal team size:

- **2 agents**: Simple projects with clear frontend/backend split
- **3 agents**: Full-stack apps (frontend, backend, database/infra)
- **4 agents**: Complex systems with additional concerns (testing, DevOps, docs)
- **5+ agents**: Large systems with many independent modules

For each agent, define:
1. **Name**: Short, descriptive (e.g., "frontend", "backend", "database")
2. **Ownership**: What files/directories they own exclusively
3. **Does NOT touch**: What's off-limits (prevents conflicts)
4. **Key responsibilities**: What they're building

Before spawning, enter **Delegate Mode** (Shift+Tab) to restrict yourself to coordination only. You should NOT implement code yourself.

## Step 3: Contract-First Spawning

**CRITICAL:** Agents that build in parallel WILL diverge on interfaces (endpoint URLs, response shapes, trailing slashes, data storage semantics) unless they agree on contracts FIRST. The lead must enforce a **contract-first, build-second** protocol.

### Identify the Contract Chain

Before spawning anyone, map out the interface dependency chain:

```
Database → publishes function signatures → Backend
Backend → publishes API contract → Frontend
```

Agents UPSTREAM in this chain must publish their contract BEFORE downstream agents start building. Spawning is **staggered, not fully parallel**.

### Spawn Order

1. **Spawn upstream agents first** (e.g., database, then backend)
2. Each upstream agent's FIRST task: define and send their contract via SendMessage
3. **Lead receives and verifies the contract** — check for ambiguities, missing details
4. **Lead forwards the verified contract to downstream agents** — do NOT rely on agents messaging each other
5. **Only then spawn or unblock downstream agents** with the contract included in their prompt

### Lead as Active Contract Relay

**Do NOT just tell agents "share your contract with the other agent."** This fails because:
- The upstream agent may finish and share too late
- The downstream agent may already be building with wrong assumptions
- Messages between agents may be missed or unclear

Instead, the lead must:
1. Receive the contract from the producing agent
2. **Verify it** — check for: exact URLs with trailing slashes, exact JSON response shapes, exact status codes, SSE event format, any envelope wrappers
3. **Forward it to consuming agents** with explicit instructions: "Build to this contract exactly. Do not deviate."

### Identify Cross-Cutting Concerns

Some behaviors span multiple agents and WILL fall through the cracks unless explicitly assigned. Before spawning, identify these from the plan and assign ownership:

Common cross-cutting concerns:
- **Streaming data storage**: If backend streams chunks to frontend, should chunks be stored individually or accumulated into one row?
- **URL conventions**: Trailing slashes, path parameters, query params — both sides must match exactly
- **Response envelopes**: Flat objects vs nested wrappers — both sides must agree
- **Error shapes**: How errors are returned (status codes, error body format)
- **UI accessibility**: Interactive elements need aria-labels for automated testing

Assign each concern to ONE agent with instructions to coordinate with the other.

### Spawn Prompt Structure

```
You are the [ROLE] agent for this build.

## Your Ownership
- You own: [directories/files]
- Do NOT touch: [other agents' files]

## What You're Building
[Relevant section from plan]

## Mandatory Communication (REQUIRED)

### Before You Build
- Your FIRST deliverable is your [API contract / schema / interface]
- Send it to the lead via SendMessage BEFORE writing implementation code
- Include: exact URLs (with trailing slashes if applicable), exact request/response JSON shapes, status codes, SSE event formats
- Wait for the lead to confirm before proceeding

### The Contract You Must Conform To
[Include the upstream agent's verified contract here]

### Cross-Cutting Concerns You Own
[Explicitly list integration behaviors this agent is responsible for]

## Coordination
- Share with [other agent] when: [trigger]
- Ask [other agent] about: [dependency]
- Challenge [other agent]'s work on: [integration point]
```

## Step 4: Facilitate Collaboration

### Phase 1: Contracts (Sequential, Lead-Orchestrated)

Spawn agents in dependency order. Each agent's first task is publishing their contract:

1. **Database agent** → publishes function signatures and data shapes → lead verifies → forwards to backend
2. **Backend agent** → receives DB contract → publishes API contract (exact URLs, JSON shapes, SSE format, status codes) → lead verifies → forwards to frontend
3. **Frontend agent** → receives verified API contract → builds to match exactly

**Lead verification checklist for API contracts:**
- Are URLs exact, including trailing slashes?
- Is the response shape explicit? (exact JSON, not "returns session with messages")
- Are all SSE event types documented with exact JSON?
- Are error responses specified? (404 body, 422 body, etc.)
- Are there any streaming storage semantics to clarify?

### Phase 2: Implementation (Parallel where safe)

Once contracts are verified, agents build in parallel. They MUST:
- Send a message to the lead when they discover something that affects the contract
- Ask before deviating from the agreed contract
- Flag cross-cutting concerns that weren't anticipated

### Phase 3: Pre-Completion Contract Verification

Before any agent reports "done", the lead runs a **contract diff**:
- "Backend: what exact curl commands test each endpoint?"
- "Frontend: what exact fetch URLs are you calling with what request bodies?"
- Lead compares and flags mismatches BEFORE integration testing

### Phase 4: Polish (Cross-Review)

Each agent reviews another's work:
- Frontend reviews Backend API usability
- Backend reviews Database query patterns
- Database reviews Frontend data access patterns

## Collaboration Anti-Patterns

| Pattern | Why It Fails |
|---------|-------------|
| **Fully parallel spawn** | Agents diverge on interfaces — URL mismatches, response shape mismatches |
| **Late contract sharing** | Downstream already built with wrong assumptions — rework required |
| **"Tell them to talk"** | Unreliable — messages missed, timing wrong |

**Good patterns:**
- **Contract-first with lead relay** → zero integration mismatches
- **Active collaboration** → agents challenge each other's work

## Step 5: Validation

Validation happens at two levels: **agent-level** (each agent validates their domain) and **lead-level** (you validate the integrated system).

### Agent Validation

Before any agent reports "done", they must validate their work. Include their validation checklist when spawning:

```
## Before Reporting Done

Run these validations and fix any failures:
1. [specific validation command]
2. [specific validation command]
3. [manual check if needed]

Do NOT report done until all validations pass.
```

### Lead Validation (End-to-End)

After ALL agents return, run end-to-end validation yourself:

1. **Can the system start?** — Start all services, no startup errors
2. **Does the happy path work?** — Walk through the primary user flow
3. **Do integrations connect?** — Frontend → Backend → Database data flows correctly
4. **Are edge cases handled?** — Empty states, error states, loading states

If validation fails:
- Identify which agent's domain contains the bug
- Re-spawn that agent with the specific issue
- Re-run validation after fix

## Common Pitfalls

1. **File conflicts**: Two agents editing the same file → Assign clear ownership
2. **Lead over-implementing**: You start coding → Stay in Delegate Mode
3. **Isolated work**: Agents don't talk → Require explicit handoffs via lead relay
4. **Vague boundaries**: "Help with backend" → Specify exact files/responsibilities
5. **Fully parallel spawn**: All agents start simultaneously → Spawn upstream first, get contracts
6. **Implicit contracts**: "The API returns sessions" → Require exact JSON shapes, URLs, status codes
7. **Orphaned cross-cutting concerns**: Nobody owns them → Explicitly assign to one agent

## Definition of Done

1. All agents report their work is done
2. Each agent has validated their own domain
3. Integration points have been tested
4. Cross-review feedback has been addressed
5. The plan's acceptance criteria are met
6. **Lead agent has run end-to-end validation**

## Route to Reference

| I want to... | Read |
|-------------|------|
| Set up tmux and enable agent teams | `references/setup.md` |
| Learn spawn methods and agent types | `references/spawning-agents.md` |
| Choose a workflow pattern (parallel, pipeline, pool) | `references/patterns.md` |
| Send messages, manage tasks, handle shutdown | `references/communication.md` |
| Fix errors or debug stuck teams | `references/debugging.md` |
| Configure how teammate processes run | `references/backends.md` |
| Get complete copy-paste workflows | `references/workflows.md` |
| See the full Teammate API | `references/teammate-api-reference.md` |
| See Task system API | `references/task-system-reference.md` |
| See all agent types | `references/agent-types-catalog.md` |
| See message JSON formats | `references/message-formats.md` |
| See spawn backend details | `references/spawn-backends-reference.md` |
| See an example plan document | `example-plan/session-manager-plan.md` |

## Related Skills

Complexity gradient: `dispatching-parallel-agents` (independent tasks, no coordination) → `subagent-driven-development` (sequential tasks with review) → `orchestrating-teams` (full team coordination with messaging and lifecycle). Use the simplest level that fits the task.
