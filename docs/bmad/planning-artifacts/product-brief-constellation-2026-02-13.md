---
stepsCompleted: [1, 2, 3, 4, 5]
inputDocuments:
  - docs/bmad/brainstorming/brainstorming-session-2026-02-12.md
  - docs/bmad/planning-artifacts/research/domain-constellation-devtools-research-2026-02-12.md
  - docs/bmad/planning-artifacts/research/market-constellation-polyrepo-management-research-2026-02-12.md
  - docs/bmad/planning-artifacts/research/technical-constellation-tech-stack-research-2026-02-12.md
  - docs/plans/2025-02-10-constellation-design.md
  - docs/project-overview.md
  - docs/architecture.md
  - docs/index.md
  - docs/component-inventory.md
  - docs/development-guide.md
  - docs/source-tree-analysis.md
date: 2026-02-13
author: Trevor Leigh
---

# Product Brief: Constellation

<!-- Content will be appended sequentially through collaborative workflow steps -->

## Executive Summary

Polyrepo teams are drowning in coordination work that no tool addresses. When a shared library change needs to propagate through five dependent repositories, it produces a cascade of PRs, review cycles, fixes, and merge ordering that consumes days of developer time. AI-assisted development was supposed to help — instead, it made the problem worse. AI code reviewers generate feedback that AI coding agents cannot consume directly. The developer becomes a manual switchboard between AI systems that don't talk to each other, translating review comments into coding tasks across repository boundaries, one context-switch at a time.

No existing tool treats a cross-repo change as a single trackable operation, orchestrates AI agents across repository boundaries, or provides mission-control-style supervision of autonomous polyrepo operations. This gap is not incremental — it is categorical. It is not a missing feature in an existing tool category; it is an unoccupied product category.

Constellation fills that gap. It is an autonomous polyrepo operations platform that manages the full cross-repository change lifecycle — from detection through impact analysis, fix dispatch, review processing, verification, and atomic merge completion — with AI agents as primary operators and humans providing strategic oversight. AI agents operate under a graduated trust model: starting with full human approval, earning autonomy through demonstrated reliability, with trust revocable at any time per repository path. Every operation an agent can perform is also accessible to humans through CLI or dashboard; AI-first does not mean AI-only.

Built as a service-first system — persistent Rust daemon, CLI for daily driving, desktop dashboard for the big picture, and an MCP server for AI agent communication — Constellation is always running, always watching, and always ready to act. It meets developers where they already work: the terminal, the desktop, or an AI agent session.

---

## Core Vision

### Problem Statement

Polyrepo architectures provide repository independence, clear ownership boundaries, and fine-grained access control — but they pay for these benefits with information fragmentation. Each repository becomes an information island: its own commit history, its own CI pipeline, its own review process, its own state. No single person or tool holds the complete picture of how repositories relate to each other, what changed across the system, what is currently in flight, or what will break when a dependency shifts.

This fragmentation is manageable when changes stay within a single repository. It becomes a serious coordination problem when a change in a shared library needs to propagate through dependent repositories. A change touching N dependency layers requires N sequential coordination cycles — each with its own branch, PR, CI run, review, fix, re-review, and merge — where each cycle depends on the successful completion of the one before it. A single shared library change cascading through 5 dependent repos typically produces 8-12 PRs, requires 20+ context switches between tools, and takes 1-3 days of elapsed developer time.

The coordination burden is now compounding with AI-assisted development, driven by a specific mechanism: rate asymmetry. AI coding assistants, automated refactoring tools, and code generation are rapidly increasing the rate at which code changes within individual repositories. But the human bandwidth for coordinating those changes across repository boundaries has not increased at all. The gap between "how fast code changes" and "how fast cross-repo coordination can happen" is widening every month. AI code reviewers generate structured feedback across cascade PRs — but AI coding agents cannot consume review comments directly. The developer becomes a manual switchboard between AI systems: copying review feedback from one tool, reformulating it as a coding task for another, tracking which of 40 review comments across 8 PRs have been addressed, discovering that a fix in one repo broke an assumption in another, and starting the cycle again. The bottleneck is no longer writing code — it is orchestrating changes across the boundaries where AI tools cannot see.

### Problem Impact

- **Multiplicative coordination cost**: A cross-repo change touching 3 dependency layers with 2 repos per layer can generate 6+ PRs, each with its own review cycle, fix iterations, and CI pipeline. Each additional layer or parallel track multiplies the coordination work rather than adding to it linearly. What takes 30 minutes for a single PR becomes a multi-day orchestration effort across the full cascade. For active polyrepos, this coordination tax recurs weekly.

- **Partial cascade states**: When step 3 of a 5-step cascade fails, the polyrepo ends up in a half-cascaded state — some repositories updated, others stale, dependency pointers mismatched. This state is worse than having done nothing because it is difficult to diagnose, dangerous to resolve manually, and invisible to tools that only understand per-repo state. There is no "undo" button for a partially completed cascade.

- **The information void**: No tool aggregates cross-repo state into a coherent picture. Developers hold fragments of the system's state in their heads. GitHub holds per-repo state. CI holds per-repo results. The relationships between repositories — which ones are in sync, which are drifting, which have active operations in flight — exist nowhere except in individual developers' mental models. This creates bus-factor risk for the entire polyrepo: when the developer who understands the dependency relationships is unavailable, the team cannot confidently make cross-repo changes.

- **Rate asymmetry between change and coordination**: AI tools are accelerating code change velocity within individual repositories. But cross-repo coordination remains a manual, human-bandwidth-limited process. AI reviewers leave structured feedback. AI coders need structured tasks. No system translates between them across repository boundaries. The developer becomes the bottleneck not because they are slow, but because they are the only bridge between AI systems that operate in single-repo silos.

- **Invisible blast radius**: No tool answers the question "if I change this function, which files in which other repositories will need to update?" before a single line is written. Developers discover the blast radius through cascading failures after the fact — often in production — not through proactive analysis before the change begins. This leads to either reckless changes (discover breakage later) or excessive caution (avoid changing shared code because the cost is unpredictable).

- **Silent drift accumulation**: Without always-on monitoring, dependency drift accumulates invisibly. Repositories fall behind their dependencies by days or weeks without any alert. The divergence only surfaces when a critical cascade reveals that the gap has grown too wide for a simple pointer bump — now there are breaking changes, API mismatches, and test failures that have been silently building.

- **The scaling cliff**: Manual cross-repo coordination has a hard scaling limit. What works for 3 repositories with 2 dependency layers breaks down at 10 repositories with 4 layers. What works at human speed collapses when AI agents generate changes faster than any human can coordinate. Teams hit this cliff suddenly — everything seems manageable until one more repository or one more dependency layer tips the coordination burden past human capacity.

### Why Existing Solutions Fall Short

The gap between existing tools and what polyrepo teams need is not incremental — it is categorical. No existing tool orchestrates the full cross-repo change lifecycle, coordinates AI agents across repository boundaries, or models multi-repo changes as single trackable operations.

**Dependency bots** (Dependabot, Renovate) are the closest comparables — and they stop at PR creation. They automate version bumps but have no concept of multi-layer cascade chains, cross-repo code changes, AI-assisted fix dispatch, or lifecycle orchestration beyond "create a PR and hope someone reviews it." Their cascade is "bump version number." The real cascade — fix breaking changes, process reviews, verify fixes, sequence merges — is entirely manual. The cascade doesn't end at PR creation; that is where the hard work begins.

**Monorepo tools** (Turborepo, Nx, Bazel) solve coordination by eliminating repository boundaries entirely — a non-option for teams that need polyrepo independence for access control, deployment isolation, or organizational autonomy.

**Git submodules/subtrees** provide linking mechanisms but no automation, no cascade management, no cross-repo state aggregation, and a notoriously painful developer experience that discourages the frequent updates healthy polyrepos require.

**CI/CD platforms** handle single-repo pipelines but cannot orchestrate multi-repo change operations, sequence cross-repo merges in dependency order, inject cross-repo context into build processes, or manage the lifecycle of a change spanning multiple repositories and pipelines.

**Project management tools** (GitHub Projects, Linear, Jira) track human-created work items that may reference multiple repos, but they have no understanding of dependency graphs, cannot detect that a code change will cascade, and require manual creation and maintenance of cross-repo tracking. They track what humans tell them to track, not what the codebase requires.

Teams today cope with a fragile patchwork of Dependabot, custom scripts, Slack reminders, and manual coordination. This patchwork breaks at three points: when cascade depth exceeds two layers, when AI tools are involved and context needs to bridge between them, and when the team is away and operations need to continue without human presence.

### Proposed Solution

Constellation reimagines polyrepo management through three paradigm shifts:

**1. The Cascade Lifecycle Engine IS the Product**

The dependency graph is a computational substrate, not the user-facing product. Constellation's core is a cascade lifecycle engine that orchestrates the full change lifecycle: detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge sequencing, completion verification — and atomic rollback when any step fails. A "change operation" spanning multiple repositories and PRs becomes a first-class entity with its own state machine (initiated, analyzing, branching, fixing, reviewing, merging, verifying, completed, failed, rolled-back), visible as a single trackable item regardless of how many repos it touches.

This is not a visualization tool with automation bolted on. It is an automation engine with optional visualization. The cascade engine must work headless — through CLI, in a CI pipeline, or driven entirely by AI agents — without any graphical interface. If the engine requires a GUI to function, the architecture is wrong. The graph serves the cascade engine by computing paths, blast radius, and merge ordering. The cascade engine does not serve the graph.

**2. AI Agents as Primary Operators**

Constellation is designed FOR AI agents with human oversight, not for humans with optional AI assistance. This is a deliberate bet on where software development is heading — and a graceful degradation guarantee that every operation an agent can perform is also accessible to humans through CLI or dashboard.

The specific mechanism that makes this paradigm shift concrete is atomic task decomposition with cross-repo context injection. Constellation provides two distinct capabilities:

- **Intelligent task decomposition and dispatch.** Constellation decomposes cross-repo review feedback into individually addressable work units and dispatches them with intelligent sequencing — parallel when fixes are independent, sequential when they depend on each other. Each agent receives a single, scoped task with clear acceptance criteria, eliminating the failure mode where batch prompts cause agents to drop items or lose track of progress.

- **Cross-repo context injection.** When an AI agent fixes code in one repository, Constellation injects vertical context: how that code is consumed by layers above, which call sites are affected, what compatibility constraints apply. No AI coding tool today provides this cross-boundary awareness. Every agent session operates in single-repo isolation. Constellation breaks that boundary by providing the dependency graph intelligence that only a polyrepo-aware platform possesses.

The human's role shifts from "orchestrate 100 tasks across 5 repos" to "make 5-10 judgment calls per day" — the architectural decisions, the ambiguous trade-offs, and the exception cases that genuinely require human insight. Constellation does not replace human judgment; it eliminates the coordination work that buries human judgment under mechanical overhead.

**3. Supervised Autonomy**

Polyrepo management becomes an always-on, trust-earning, human-governed operation — not a point-in-time activity that starts when you open a tool and stops when you close it.

A persistent Rust daemon runs as a background service, continuously monitoring all repositories, detecting changes, and responding instantly. Developers interact through the interface that fits their workflow:

- **CLI** for daily operations — `constellation status`, `constellation cascade`, `constellation approve`. Developers live in the terminal; Constellation meets them there.
- **Tauri desktop dashboard** for Mission Control UX — In Progress / Completed / Queued. Where you go to see the big picture, not where you live day-to-day.
- **MCP server** for AI agent communication — structured tools that agents invoke as first-class participants in the orchestration loop.

Crucially, automation earns trust through demonstrated reliability. Constellation implements a graduated trust model with progressive autonomy: starting at full human approval for every action, advancing to semi-automatic operation for proven safe paths (pointer-only bumps, repos with clean track records), and reaching full autonomy only for low-risk operations with extensive successful history. Trust is earned per repository path, revocable at any time, and automatically demoted on failure. The human always holds the control knob.

### Key Differentiators

**Capabilities no existing tool provides:**

1. **Cross-repo change operations as first-class entities** — A change propagating through a dependency graph is modeled as a single trackable operation with its own lifecycle state machine (initiated through completed/rolled-back). Constellation automatically detects, creates, and manages these operations, carrying metadata and context through every dependency layer — no human project management overhead required.

2. **Cross-repo AI agent orchestration with task decomposition** — A supervisor layer that decomposes cross-repo review feedback into individually addressable work units, dispatches them to AI coding agents with dependency-graph context unavailable to any single-repo session, verifies each result against the original concern, and sequences dependent work based on the cascade graph. Constellation sits above AI coding tools (Copilot, Cursor, Claude Code), making them effective across repository boundaries rather than replacing them.

3. **Graduated, revocable autonomy earned through track record** — Per-cascade-path trust levels earned through successful history, not a global auto-merge toggle. A path with 20 successful cascades earns higher autonomy than a new path. Trust is automatically revoked on failure. This requires the cascade engine, operational history, and risk scoring to be meaningful — making it difficult to replicate as a bolt-on feature.

**Superior execution of existing concepts:**

4. **Full cascade lifecycle orchestration** — Beyond creating PRs or bumping versions: detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge sequencing, completion verification, and atomic rollback. Cascades enter holding patterns when blocked, resume automatically when unblocked, and roll back entirely when a step fails irrecoverably. Where dependency bots stop at PR creation, Constellation manages the entire journey.

5. **Compounding proactive intelligence** — Two tiers: (1) graph-derived intelligence available from day one — blast radius forecasting, cascade cost estimation, conflict prediction, health scoring; and (2) learned intelligence that compounds over time — pattern detection across cascade history, failure prediction per dependency path, optimization recommendations from bottleneck analysis. The system knows more about your polyrepo after 6 months than it did on day one.

**Enabling architecture:**

6. **Always-on polyrepo operations** — Continuous monitoring with instant cascade response, accessible from terminal, desktop, or AI agent session. Unlike scheduled tools that run periodically, Constellation reacts to events in real time — a merge triggers cascade analysis within seconds. The polyrepo is always managed, even when no developer is actively watching.

---

## Target Users

### Primary Users

#### Persona 1: The Polyrepo Developer — "Dana"

**Name & Context:** Dana Chen, Senior Software Engineer at a 40-person startup running 12 microservice repos with shared libraries. 4 years of experience, comfortable with CLI tools, uses Claude Code and GitHub Copilot daily. She is the team's informal polyrepo expert — the person who "knows how the repos connect." Not just the dependency pointers in a config file, but the *tacit knowledge*: which tests break when you change the auth module's error types, which CI pipeline takes 14 minutes and has a flaky Windows test, which repo has an implicit runtime dependency on a shared schema file that no submodule pointer captures. This undocumented mental model is the real bus-factor risk — if Dana is unavailable, the team cannot cascade safely because the knowledge of how repos *actually* interact lives in her head.

**Problem Experience:** Dana spends roughly 1-2 days per week on cross-repo coordination — work invisible to sprint velocity metrics but dominating her actual calendar. Tuesday she updated the auth module in a shared library; by Wednesday afternoon she had created 8 PRs across 4 repos and was still chasing a breaking change that rippled from layer 2 to layer 4. The mechanical work — creating branches, bumping pointers, running CI — is tedious but manageable. The exhausting part is the *cognitive reformulation*: when an AI code reviewer says "this function should handle expired tokens," Dana mentally translates that into a task prompt for Claude Code that includes the right file paths, the context about how that function is called in three other repos, and the constraint that the return type cannot change because two upstream consumers depend on it. She performed this translation 27 times across 3 AI tools in a single cascade.

She maintains a spreadsheet tracking which repos are on which version of the shared library because no tool gives her that view — but the spreadsheet captures maybe 30% of what she actually knows about cross-repo relationships. When she is on vacation, cross-repo changes stop. Not because nobody knows the dependency order, but because nobody else knows the runtime quirks. The coordination burden is not just a productivity problem — it is a morale problem. Coming back from vacation to find the polyrepo in a half-cascaded state that takes two days to untangle is demoralizing. Dana has considered switching to a monorepo three times and cannot justify the migration cost.

**Current Workarounds:** Manual PR creation with git submodule pointer bumps, Dependabot for external deps only, a Slack channel where she posts "don't merge into forge until engine cascade lands," a personal wiki page documenting cascade ordering that is outdated within a week, and a mental model of inter-repo runtime behavior she cannot transfer to anyone else.

**Success Vision:** Dana opens her terminal Monday morning:

```
Constellation Health: 84/100 (+3 from last week)
  Completed (weekend):  2 cascades (all green, auto-merged)
  Holding:              1 cascade (flaky test in compass-forge)
  Needs You:            3 judgment calls queued
  Drift:                0 repos critical, 1 repo amber
```

She reviews the 3 decisions in 15 minutes — each comes with full context, what the agent tried, and a recommendation. Approves 2, overrides 1. The holding cascade? She sees the flaky test identified with history ("failed intermittently 3 times in last 30 days"), retries it — green. The cascade resumes while she starts writing feature code. After a month, the compass-engine to compass-forge path has been auto-merging pointer bumps for two weeks — 5 successful cascades earned that path Level 2 trust, saving 20 minutes per week in approval overhead.

When she takes a week off, she comes back to a briefing: "5 cascades completed (all green). 1 held item awaiting your decision (low priority). Health score: 84." The polyrepo was managed in her absence.

**Interaction Model:** CLI-primary — `constellation status` is the first command she runs each morning, right after `git fetch`. Uses the Tauri dashboard for full graph exploration, complex cascade investigation, or tracing a regression through cascade history. Over the first month, teaches Constellation about her repos' specific quirks through configuration corrections — the system learns her tacit knowledge incrementally.

---

#### Primary Operator: AI Coding Agents — "The Operators"

**Context:** AI coding agents (Claude Code sessions, Copilot Workspace, Cursor agents) are Constellation's primary operators — the non-human participants that execute the bulk of cascade work. This is a deliberate architectural decision: Constellation is designed FOR agents with human oversight, not as a tool that humans use with optional AI. Classifying agents as a "primary operator" rather than a "user" reflects that agents are first-class clients of Constellation's API, but the *beneficiaries* of agent orchestration are always the human users (Dana, Marcus) who no longer perform the coordination work themselves.

**Problem Experience:** Today, AI coding agents operate in single-repo isolation. An agent fixing code in repo B has no idea how that code is consumed by repos C and D above it. When given a batch of 20 review comments to fix, agents drop items, partially fix others, and lose track of progress. No tool provides them with cross-repo context, atomic task scoping, or verification loops. Critically, no tool provides agents with the *intent* behind a change — is this a security fix that must not widen the attack surface, or a refactoring that prioritizes readability? Intent determines approach, and without it, agents make locally reasonable but globally wrong decisions.

**How Constellation Serves Them:**
- **Atomic task dispatch:** Each agent receives one scoped work unit with clear acceptance criteria and the intent behind the change — not a batch of 20 vague instructions.
- **Cross-repo context injection:** "You're changing `auth_module.verify()` — here's how it's called in 3 upstream repos across 7 call sites. Your change must remain compatible. Intent: security fix for CVE-2026-1234; do not widen the public API surface."
- **Verification loops:** After each fix, Constellation verifies the result addresses the original review concern semantically (does the fix match the intent?), not just mechanically (does CI pass?).
- **Intelligent sequencing:** Independent fixes dispatched in parallel, dependent fixes sequenced automatically. Task dispatch considers agent capabilities — complex multi-repo reasoning goes to agents with larger context windows; straightforward single-file changes go to faster agents.
- **Escalation protocol:** When a task is genuinely ambiguous — the review comment says "improve error handling" with no specification — the agent reports the ambiguity to Constellation, which escalates to the human decision queue with the agent's analysis and recommendation.

**Success Vision:** Marcus watches Mission Control as 3 agents work in parallel across 4 repos. One receives a task via MCP: "Fix review comment #7 in compass-forge PR #234. Context: called by compass-brand at lines 45, 112, 289. Constraint: return type must remain `Result<AuthToken, AuthError>`. Intent: security fix." Fixed in 40 seconds. Verified. Next task dispatched. For ambiguous tasks, an agent flags: "Review comment #12 says 'improve error handling' but does not specify the failure mode. Recommending timeout handling. Escalating for human judgment." Routed to Dana's decision queue with full context. Twelve review fixes across 4 repos complete in 20 minutes. Zero required human attention for mechanical work; human judgment preserved for the genuinely ambiguous decisions. Marcus thinks: "That would have taken Dana two days."

**Interaction Model:** MCP server exclusively. Structured tool invocations with typed schemas, no natural-language ambiguity. When Dana or Marcus review completed agent work, they see it through Mission Control — each task shows what the agent was asked, what it did, and how Constellation verified it.

---

#### Persona 2: The Engineering Lead — "Marcus"

**Name & Context:** Marcus Rivera, Engineering Lead at a mid-size company with 15 developers and 25 repos spanning 3 product lines with shared infrastructure. He is responsible for team velocity, code quality, and making sure cross-repo changes don't break production. Marcus is a former Dana — he spent 3 years as the team's polyrepo expert before moving into the lead role. He still feels the cascade pain viscerally even though he no longer writes cascade code himself. He is also the person who defends the polyrepo architecture to the VP of Engineering. When cascades fail visibly, "should we just switch to a monorepo?" surfaces in the next leadership meeting. Constellation doesn't just save Marcus time — it provides evidence that the polyrepo architecture works.

**Problem Experience:** Marcus gets pinged on Slack 4-5 times a day about cascade issues: "Should I merge engine before forge?" "The auth cascade broke at layer 3, what do we do?" "Dana's on PTO, who can do the compass-brand cascade?" He spends 30% of his time as a human router for cross-repo decisions. He has no single view of polyrepo health — he pieces it together from GitHub notifications, CI dashboards, and developer updates. The lack of metrics means he cannot quantify the coordination cost to leadership — he knows it is "a lot" but cannot prove it is "8 developer-hours per week." When he is in meetings all afternoon, cross-repo decisions queue up in Slack and nothing moves.

**Current Workarounds:** A Monday morning "sync meeting" where the team reviews cross-repo state verbally (inaccurate by Wednesday), a GitHub Project board that is always stale, and gut feel about which repos are drifting. He has tried to document cascade procedures but they are outdated within a week.

**Success Vision:** Marcus's most common daily interaction is a push notification: "Cascade #7: compass-engine pointer bump to compass-forge. Risk: low (pointer-only, clean history, trust level 2). Recommendation: auto-approve." He taps approve while walking to a meeting. Complex decisions come with full context for 30-second assessment.

Weekly, he opens the Mission Control dashboard. Three columns: In Progress (2 autonomous cascades, both green), Completed (weekend cascades summarized with outcomes), Queued (1 item needs his decision — foundation repo requiring human approval per trust policy). Health score: 84/100, up from 71 last month. The Slack pings about cascade coordination have dropped from 25/week to 3. He presents these metrics in sprint retros. When the VP asks "should we switch to a monorepo?" Marcus opens the dashboard: "Polyrepo health is 84/100, coordination cost is 1.2 hours/week down from 8, cascade success rate is 94%. The architecture is working."

**Interaction Model:** Notification-primary for daily decision-making — structured push notifications with full context for 30-second approvals. Dashboard for weekly health reviews, sprint retrospectives, and leadership presentations. CLI for quick ad-hoc actions. When he is unavailable, Constellation adjusts — lower risk tolerance, queuing non-urgent operations, accumulating a briefing for his return.

---

### Secondary Users

#### Solo Developer / Early Adopter — "Kai"

**Context:** Kai Nakamura, freelance developer managing 5 repos for a client project — a shared utility library, a REST API, a frontend app, a documentation site, and an infrastructure-as-code repo. No team, no engineering lead, no DevOps engineer. Kai IS Dana, Marcus, and Priya in one person. Finds Constellation on Hacker News and installs it out of curiosity. This is the Phase 1 seed user who validates product-market fit before team adoption matters.

**Problem Experience:** Kai's cascade problem is not coordination with teammates — it is coordination with their own past decisions and future self. A Saturday afternoon release turns into a full weekend of cascading fixes across 5 repos. The worst part: nobody to review the cascade. Kai merges their own PRs, which means mistakes propagate silently.

**Success Vision:** `constellation init` discovers 5 repos and maps their relationships without manual config editing. The cascade that used to consume a weekend completes in 35 minutes with 10 minutes of Kai's attention. Release process becomes: merge to core, review Constellation's cascade summary over coffee, approve, publish.

**Interaction Model:** CLI exclusively. No daemon — runs on demand. No team features. Zero-config path is critical: auto-generated from repo scan, no manual TOML editing for first run.

---

#### Open-Source Maintainer — "Aisha"

**Context:** Aisha Okafor maintains a popular component framework across 12 package repos — core library, CLI tool, 6 framework adapters, documentation, starter templates, a VS Code extension, and a shared testing utility. External contributors submit PRs to individual repos, but only Aisha understands the cascade order. She is unpaid and manages this in evenings and weekends.

**Problem Experience:** When the core library changes, all adapters need updates, but the cascade order and compatibility constraints live entirely in Aisha's head. External contributors cannot help because they do not understand cross-package dependencies.

**Success Vision:** Constellation automates cascade PRs with clear descriptions that external contributors can review. Other maintainers in her ecosystem discover Constellation through the PRs it creates in her repos — visible social proof that drives organic adoption.

**Interaction Model:** CLI and GitHub integration. No budget for paid tooling — open-source core is essential. Viral growth vector: other maintainers see Constellation-created PRs and ask "what tool does this?"

---

#### DevOps / Platform Engineer — "Priya"

**Context:** Priya Sharma manages CI/CD infrastructure, GitHub Actions workflows, and developer tooling for a 60-person engineering org with 40+ repos. She is the person who would install, configure, and maintain Constellation for the team — a critical adoption bottleneck. If Priya cannot install and configure Constellation in under 30 minutes, team adoption fails regardless of how much Dana and Marcus want it.

**Problem Experience:** Priya has seen developer tools come and go. Most promise automation and deliver configuration headaches. Her evaluation lens: "What happens when this breaks?" and "Who maintains this when the champion leaves?"

**Needs:** Integration with existing CI/CD pipelines without disruption. Configuration of trust policies, cascade scheduling windows, and repo tiers mapped to the team's release schedule. Sandbox testing mode to validate behavior against non-production repos before team-wide enablement. Clear security model documentation (GitHub token scopes, storage, what actions the daemon performs automatically). Graceful degradation guarantee — every operation the daemon automates must be performable manually via CLI if the daemon is down.

**Interaction Model:** Config files and CLI administration. Validates in sandbox before enabling for team. Evaluates Constellation the same way she evaluates any infrastructure: uptime, resource footprint, failure modes, rollback procedures.

---

#### Engineering Manager — "James"

**Context:** James Park, VP of Engineering, oversees 3 product teams sharing infrastructure repos. He doesn't use Constellation directly but consumes its outputs.

**Problem Experience:** James knows something is wrong with cross-repo coordination because sprint velocity metrics don't match his headcount. He has 15 engineers but the output looks like 10. He cannot quantify the coordination overhead because no tool measures "time spent on cascade management."

**Needs:** Machine-measured metrics presentable in board meetings without relying on developer self-reporting: cascade completion time (measured by Constellation), coordination PRs per week (counted), health score trend (computed), before/after coordination cost comparison (derived from operation logs). Evidence to defend the polyrepo architecture and justify tooling investment.

**Interaction Model:** Dashboard read-only, probably weekly. Receives automated health reports via email or Slack. His engagement is indirect but critical — his approval gates team-wide adoption and budget.

---

### User Journey

#### Team Adoption Journey (Primary)

**Discovery:** Dana encounters Constellation through a conference talk or blog post about "the coordination tax of polyrepos." She recognizes her Tuesday cascade hell in the description. Before sharing it, she performs a credibility check: Is it open source? How active is the community? What GitHub token scopes does it require? Only after passing this trust check does she share it with Marcus: "This is exactly what we need."

**Evaluation (Under 10 Minutes):** Dana installs Constellation locally. `constellation init` scans her workspace, discovers all 12 repos and their dependency relationships, and generates a `constellation.toml` config. The auto-discovered config is close but not perfect — it missed an implicit runtime dependency between two repos and defaulted one to the wrong primary branch. Dana corrects these in 5 minutes. She runs `constellation status` and for the first time sees a complete view of her polyrepo state — 9 repos in sync, 2 slightly behind, 1 significantly drifted for 11 days. Health score: 71/100. She thinks: "Nobody has ever shown me this before."

**First Cascade:** Dana triggers `constellation cascade compass-engine` after merging a shared library update. Constellation computes the blast radius (3 downstream repos, 5 PRs needed), shows cost estimation (45 min CI time, 2 likely human decisions), and dispatches AI agents. One repo hits an issue — compass-forge's CI requires a branch naming prefix Constellation didn't know about. The cascade enters a holding pattern for that repo, clearly explaining the issue. Dana adds the convention to config, resumes, and the cascade completes with 2 judgment calls. The cascade that used to take all of Tuesday completes by 10am Monday with 20 minutes of her active time — including the configuration learning. Marcus sees the completion in his notifications and says nothing. That silence is the product working.

**First Failure (Trust-Building Moment):** Cascade #9 hits a flaky test in compass-forge. Constellation pauses, identifies the test with historical context ("failed intermittently 3 times in last 30 days"), and presents options: retry, skip with acknowledgment, or roll back. Dana chooses retry. It passes. The cascade resumes and completes. Dana thinks: "If I had been doing this manually, I would have merged anyway and spent Thursday debugging in production." The system earned trust not by being perfect, but by handling imperfection gracefully.

**Trust Building:** Over the first month, Dana and Constellation learn each other. The first two weeks involve 3-4 configuration corrections as Constellation encounters repo-specific quirks. By week three, most cascades complete without surprises. After 6 weeks and 15 cascades — 9 fully autonomous, 4 with human decisions, 1 clean rollback, 1 subtle regression traced back in minutes through cascade history — trust levels for proven paths advance to semi-automatic. After 5 successful pointer-only cascades on the compass-engine to compass-forge path, Constellation suggests Level 2 trust. Dana reviews the track record and approves. That path now handles routine updates without her involvement.

**Team Adoption:** Dana demonstrates to Marcus via the health dashboard and cascade history. Marcus approves. Priya takes ownership: sandbox testing for 3 days, trust policy configuration aligned with the release schedule, daemon monitoring setup, operational runbook. Rollout is gradual — Dana and one developer for two weeks, then two more join. One developer resists. Dana invites him to observe a cascade in Mission Control with full transparency. He starts using it the following week. The Monday sync meeting gets replaced by a 2-minute review of Mission Control.

**Value Realization:** After 3 months, Constellation reports machine-measured metrics: average cascade completion time dropped from 6.2 hours (manual) to 47 minutes (Constellation-managed). Coordination PRs per week: 12 created automatically, up from 4 manual. Health score: 84/100, trending up. Partial cascade states: zero in the last 2 months. Dependency drift: average duration reduced from 9 days to 14 hours. Marcus presents to James. James approves expanding to the other product teams.

If the daemon goes down for maintenance, the team is not blocked — every operation is also accessible through CLI, and the underlying git + GitHub workflows remain unchanged. Constellation augments capability; it does not create a single point of failure.

#### Solo Developer Journey

**Discovery:** Kai encounters Constellation while searching for "automate polyrepo releases" after a painful weekend cascade across 5 client repos.

**Evaluation:** `constellation init` discovers 5 repos and maps their relationships. No config editing required — auto-generated correctly. Time to first useful output: 4 minutes.

**Adoption:** After 2 months, Kai's release process is: merge to core, review cascade summary over coffee, approve, publish. Weekend releases become Friday evening releases. Kai writes a blog post about the experience. Three other developers try Constellation. The bottom-up adoption flywheel begins.

#### Crisis-Driven Journey

**Discovery:** A production incident caused by an uncoordinated cross-repo deployment surfaces a breaking change that had been silently drifting for 2 weeks. During the post-incident review: "How do we prevent this?" The team finds Constellation.

**Compressed Evaluation:** `constellation init` runs during the incident retrospective. Health score: 43/100. Multiple repos critically out of sync. Immediate value is not automation — it is visibility. For the first time, the team sees the full scope of their drift problem.

**Accelerated Adoption:** Trust builds faster because the pain is fresh and the alternative is another incident. The team moves from manual-approval to semi-automatic within 3 weeks instead of the typical 6-8.

---

## Success Metrics

Constellation's success metrics are organized around a core principle from the brainstorming analysis: the product succeeds when coordination work disappears from developers' calendars and reappears as machine-measured operations in a dashboard. Every metric below is machine-measurable by Constellation itself unless explicitly noted as requiring an external proxy. Metrics are classified as **leading** (predicts future outcomes, enables course correction) or **lagging** (confirms past outcomes).

### User Success Metrics

**Dana (Polyrepo Developer) — Coordination Burden Elimination**

| Metric | Baseline (Manual) | Target (Constellation) | Type | Measurement Method |
|--------|-------------------|----------------------|------|-------------------|
| Cascade completion time (pointer-only) | 6-8 hours elapsed | Under 30 minutes | Lagging | Operation start-to-completion timestamp |
| Cascade completion time (code-change) | 6-8 hours elapsed | Under 120 minutes | Lagging | Operation start-to-completion timestamp |
| Decision engagement time per cascade | 4-6 hours active | Under 20 minutes | Lagging | Total time decision queue has items assigned to user during operation (lower bound on cognitive time) |
| Human interactions per cascade | 20+ (manual steps across tools) | 3-5 judgment calls | Lagging | Decision queue responses + config corrections + manual interventions per operation |
| Cross-repo state visibility latency | Minutes to hours (manual aggregation) | Under 3 seconds | Lagging | Time from `constellation status` invocation to rendered result |
| Vacation recovery time | 1-2 days untangling half-cascaded state | 5-minute briefing review | Lagging | Absence mode briefing generation time + held items count |
| Tacit knowledge capture rate | Zero (lives in Dana's head) | Config corrections trending toward zero over first 8 weeks | Leading | Config correction events per month per user |
| Cascade coverage ratio | N/A | 80%+ of cross-repo changes handled by Constellation | Leading | Constellation-managed cascades / total cross-repo changes detected |
| Post-cascade manual inspection rate | 100% (always spot-checks) | Under 20% after trust established | Leading | Completed cascades followed by manual repo inspection within 1 hour / total completed cascades |

**Success moment:** Dana runs `constellation status` Monday morning and sees cascades completed over the weekend. She reviews the briefing, trusts the results without spot-checking, and starts writing feature code.

**Failure detection:** If cascade coverage ratio stagnates below 50% after the first month, Dana is still handling cross-repo changes manually despite having Constellation installed — the tool is fast but not adopted for the work that matters.

---

**Marcus (Engineering Lead) — Decision Efficiency and Architecture Defense**

| Metric | Baseline (Manual) | Target (Constellation) | Type | Measurement Method |
|--------|-------------------|----------------------|------|-------------------|
| Human decision requests per week | 25+ (estimated from Slack-based coordination) | Under 5 | Lagging | Decision queue items created per week requiring human response |
| Time per decision | 5-15 minutes (gathering context manually) | Under 60 seconds average | Leading | Timestamp from decision queue item creation to user response |
| Decision quality signal | No data | Less than 5% of approved decisions requiring later correction | Lagging | Decisions reversed or cascades rolled back after approval / total approvals |
| Decision context completeness | Pieced together from GitHub + CI + Slack | Full context per decision in structured notification | Leading | Percentage of decision items where user responds without requesting additional information |
| Architecture defensibility | Anecdotal ("it works okay") | Machine-measured with exportable evidence | Leading | Dashboard export/share frequency per month (proxy for leadership presentation use) |
| Team coordination overhead | 8+ developer-hours/week (estimated) | Under 2 developer-hours/week | Lagging | Sum of all decision engagement time across all users and cascade operations |

**Success moment:** Marcus opens the dashboard before a leadership meeting and shows: health score 84/100, coordination cost 1.2 hours/week (down from 8), cascade success rate 94%. The VP stops asking about switching to a monorepo.

**Failure detection:** If time-per-decision exceeds 3 minutes consistently, the decision context Constellation provides is insufficient — Marcus is still gathering information outside the tool. If dashboard export frequency is zero after 2 months, the architecture defensibility goal is not being served.

**Measurement note:** "Team coordination overhead" baseline is an estimate from user interviews, not machine-measured. Constellation measures its own contribution (decision engagement time in cascade operations) but cannot measure the pre-Constellation baseline without periodic user check-ins.

---

**AI Operators — Task Completion and Context Quality**

| Metric | Baseline (No Orchestration) | Target (Constellation) | Type | Measurement Method |
|--------|---------------------------|----------------------|------|-------------------|
| Review fix completion rate | ~60% (agents drop items in batch prompts) | 95%+ (atomic task dispatch) | Lagging | Fixes verified as addressed / fixes dispatched |
| Fix accuracy (first-attempt verification) | Unverified | 75% month 1, 85% month 3, 92% month 6 | Lagging | Verification loop pass rate on first attempt |
| Context injection coverage | Zero (single-repo isolation) | 100% of dispatches include vertical context | Lagging | Percentage of task dispatches with call sites, constraints, and intent injected |
| Context richness per dispatch | Zero | 5+ context elements average | Leading | Average number of call sites + constraints + intent items per dispatch |
| Ambiguity escalation precision | N/A (agents guess or fail silently) | 80%+ of escalations are genuinely ambiguous | Leading | Escalations where human made a judgment call / total escalations (vs. escalations auto-approved, indicating false positive) |
| Fix failure categorization | N/A | No single failure category exceeds 30% of all failures | Leading | Failure category distribution: syntax, logic, scope, multi-file, timeout, context (detects systematic capability gaps) |
| Parallelism efficiency ratio | 1.0x (sequential human dispatch) | 3-5x for independent work | Lagging | Agent-hours per cascade / wall-clock hours |
| Task throughput | 2-3 fixes per hour (manual dispatch) | 15+ fixes per hour (automated dispatch) | Lagging | Verified fixes completed per wall-clock hour across all agents |
| Agent scope compliance | N/A | 95%+ of agent outputs within declared scope constraints | Leading | Scope constraint violations / total agent tasks |

**Success moment:** 12 review fixes across 4 repos complete in 20 minutes. Zero required human attention for mechanical work. One genuinely ambiguous task escalated to Dana's queue with the agent's analysis and recommendation.

**Failure detection:** If fix failure categorization shows 40%+ of failures in "complex multi-file refactors," the atomic task decomposition is not granular enough for that fix type. If ambiguity escalation precision drops below 50%, agents are escalating too often and the human decision queue becomes noise rather than signal.

---

**Kai (Solo Developer) — Time to Value and Retention**

| Metric | Target | Type | Measurement Method |
|--------|--------|------|-------------------|
| Time to first useful output | Under 5 minutes | Lagging | `constellation init` to first `constellation status` with drift data displayed |
| Time to first cascade triggered | Under 15 minutes | Lagging | Install to first `constellation cascade` invocation |
| Zero-config accuracy rate | 80%+ generate usable config without manual TOML editing | Lagging | Auto-generated configs requiring zero manual correction / total init runs |
| Auto-discovery accuracy | 90%+ of actual dependencies detected | Leading | Discovered dependency edges / ground-truth edges (validated through subsequent config corrections) |
| Self-serve first-cascade completion | 70%+ complete without external help | Leading | First cascade completions without GitHub issue, docs lookup, or community question |
| Second cascade within 7 days | 70%+ | Leading | Users completing second cascade within 7 days of first / users who completed first cascade |
| 30-day retention | 60%+ of users who complete first cascade still active at day 30 | Lagging | Users active at day 30 / users who completed first cascade |
| Cascade capture rate | 80%+ of dependency updates use Constellation | Leading | Constellation-managed cascades / total dependency updates (manual + Constellation) |

**Failure detection:** If second-cascade-within-7-days drops below 50%, solo developers are trying the tool but not incorporating it into their workflow. This is the earliest signal that the solo developer adoption flywheel will not spin up.

---

**Priya (DevOps/Platform) — Operational Confidence**

| Metric | Target | Type | Measurement Method |
|--------|--------|------|-------------------|
| Time to install + configure for team | Under 30 minutes | Lagging | Init to sandbox validation complete |
| Sandbox-to-production promotion time | Under 3 days | Lagging | Sandbox mode start to team-wide enablement |
| Sandbox validation completeness | Full cascade dry-run without errors | Lagging | Sandbox mode cascade completion without unexpected errors |
| Graceful degradation verification | Every daemon operation also works via CLI | Lagging | CLI fallback test suite pass rate |
| Trust policy stabilization | Fewer than 3 adjustments after first 30 days | Leading | Trust policy configuration changes per month (should decrease) |
| Daemon uptime | 99.5%+ (excludes planned maintenance) | Lagging | Daemon uptime / total time since installation |
| Daemon resource footprint | Under 200MB RSS, under 5% CPU average | Leading | Memory and CPU usage tracked over time |
| Recovery time after daemon restart | Under 30 seconds to full operational state | Lagging | Time from daemon start to first successful status check |

**Failure detection:** If daemon resource footprint trends upward over weeks without corresponding increase in managed repos, there is a memory leak or inefficiency that will eventually cause Priya to disable the daemon regardless of how much Dana and Marcus love it.

---

### Business Objectives

**3-Month Objectives (Phase 1 — Prove the Product Works)**

- **Primary product-market fit signal:** Users who complete their first cascade return for a second within 7 days at 70%+ rate — evidence that the cascade solves a real, recurring problem. Running `constellation status` is passive; completing cascades is active adoption.
- **Volume indicator:** 5+ users who have completed 3+ cascades AND initiated at least one cascade they would have previously done manually, discovered through Hacker News, blog posts, or developer community channels
- **Core value validated:** Cascade lifecycle engine completes end-to-end cascades (detection, fix dispatch, review, merge) without manual intervention for pointer-only bumps. Prototype AI-assisted fix dispatch demonstrated (manual-trigger) for code-change cascades.
- **Zero-config validation:** 80%+ of `constellation init` runs produce a usable config without manual TOML editing. Of those, 90%+ correctly identify all submodule-declared dependencies (distinguishes "usable" from "correct").
- **Onboarding funnel health:** 60%+ of installs result in first cascade attempt within 24 hours. Funnel: install → init → status → first cascade attempt → first cascade completion. Detects silent drop-off between install and adoption.
- **Referral signal:** At least 3 instances of users sharing Constellation with colleagues or multi-user installations at the same GitHub org
- **Baseline established:** Organic discovery tracking active from day one. Cascade failure root cause distribution being recorded and categorized.

**12-Month Objectives (Through Phase 3 — Unique Differentiator)**

- **Category creation signal:** "Polyrepo management" appears in 3+ developer survey comparison categories OR 5+ independently authored blog posts comparing tools in this category. Category recognition is tracked as a lagging indicator; activity metrics (content published, conference submissions) are the leading indicators.
- **AI orchestration adoption:** 30%+ of cascade operations use agent dispatch for at least one fix step, with AI fix override rate below 20% on established paths
- **Trust model validation:** 50%+ of active users have advanced at least one cascade path from Level 0 to Level 1+ within 60 days — evidence that graduated trust works in practice
- **Compounding intelligence demonstrated:** Prediction accuracy for cascade outcomes improving month over month. Config corrections per user decreasing toward zero. Learned recommendations surfacing at 2+ per active user per month.
- **Team adoption flywheel:** Solo developer adopters expanding to team use at 25%+ rate within 90 days. Organic discovery through Constellation-created PRs accounting for 20%+ of new installs.
- **Community traction:** 2,000+ GitHub stars, 10+ external contributors with merged PRs, active community channel with 50+ members
- **Monetization readiness signals:** Free-tier limit hits tracked, enterprise feature requests logged, pricing inquiries recorded (demand signals, not revenue targets)

**Strategic Objectives**

- **Defensibility through compounding intelligence:** Constellation knows more about a polyrepo after 6 months than on day one — cascade history, failure patterns, path-specific trust levels, learned dependencies. Measured by: config corrections per month decreasing 50%+ between month 1 and month 6, prediction accuracy improving 20%+ over same period. This operational intelligence is the primary moat: competitors can replicate features but not accumulated operational history.
- **Platform positioning:** Constellation as the connective layer that makes other developer tools polyrepo-aware. Measured by: percentage of cascades involving AI agent dispatch, percentage triggered by external dependency monitoring, 3+ integration partners actively using Constellation's API or MCP server at 12 months.
- **Open-source core as adoption engine:** Following the proven open-core model — free for individual and small team use, enterprise features (SSO, audit logging, advanced analytics) as revenue path. Target: 80%+ of active users on free tier; 5-10% paid conversion rate for teams hitting scale limits.

### Key Performance Indicators

**Operational KPIs (Machine-Measured by Constellation)**

| KPI | Definition | Target | Healthy Range | Alert Threshold | Frequency |
|-----|-----------|--------|---------------|-----------------|-----------|
| **Health Score** | Composite: repo sync status (30%), drift duration (25%), cascade success rate (25%), active operation health (20%) | 80+ sustained (0-100) | 70-95 | Below 60 for 24+ hours | Continuous, daily |
| **Cascade Success Rate** | Cascades completing without rollback / total cascades | 75% month 1, 85% month 2, 90%+ month 3 | 85-98% at steady state | Below 80% in any 7-day window | Weekly aggregate |
| **Mean Cascade Completion Time (pointer-only)** | Wall-clock initiation to final merge for pointer-only bumps | Under 30 min for 3-layer | 15-45 min | Over 60 min | Per cascade |
| **Mean Cascade Completion Time (code-change)** | Wall-clock initiation to final merge for code-change cascades | Under 120 min for 3-layer | 60-180 min | Over 240 min | Per cascade |
| **Cascade Initiation Frequency** | Cascades initiated per week per active installation | Trending upward over first 3 months | 2-10/week (team of 10-15) | Decreasing 30%+ month-over-month after month 1 | Weekly (**leading**) |
| **Human Decision Density** | Human judgment calls required per cascade | 2-5 per cascade (healthy range) | 1-8 | Zero for 5+ consecutive cascades (black box) OR above 10 (not automating enough) | Per cascade, monthly trend |
| **Critical Drift Duration** | Time a repo stays behind for breaking or security changes | Under 24 hours | 4-36 hours | Over 48 hours | Continuous |
| **Non-Critical Drift Duration** | Time a repo stays behind for non-breaking changes | Under 72 hours | 24-96 hours | Over 1 week | Continuous |
| **Partial Cascade States** | Cascades stuck in half-completed state with no holding pattern | Zero | Zero | Any occurrence | Continuous (**anti-metric**) |
| **Trust Level Advancement Velocity** | Average days from first cascade on a path to Level 1 | 30 days (~5 successful cascades) | 14-45 days | No advancement after 60 days for user with 5+ cascades | Monthly |
| **Trust Stall Rate** | Users with 30+ days and 5+ cascades still at Level 0 on all paths | Under 20% | 0-25% | Above 40% | Monthly (**leading**) |
| **Agent Fix Verification Rate** | AI fixes passing semantic verification on first attempt | 75% month 1, 85% month 3, 92% month 6 | 80-95% at steady state | Below 75% in any 7-day window | Per agent task |
| **Cascade Failure Root Cause Distribution** | Categorized failure reasons: CI, merge conflict, agent fix rejected, human timeout, config error, API error | No single category above 40% | Distributed across categories | Any category above 50% (systematic problem) | Weekly aggregate |

**Anti-Metrics (Failure Indicators — Should Stay Below Threshold)**

| Anti-Metric | Definition | Threshold | Response |
|-------------|-----------|-----------|----------|
| **Cascade-Induced Regression Rate** | Cascades completed by Constellation that introduce new test failures | Less than 2% | Automatic trust level demotion on affected path; root cause investigation |
| **Abandoned Cascade Rate** | Cascades initiated by user but manually cancelled before completion | Less than 15% | Review cascade cost estimation accuracy and plan presentation quality |
| **AI Fix Override Rate** | Human rejections of AI agent fixes during review | Less than 20% per path | Evaluate AI dispatch suitability per cascade path; retrain or restrict |
| **Decision Queue Staleness** | Decision queue items unresolved for 24+ hours | Less than 10% of items | Investigate context quality, prioritization accuracy, or user engagement |
| **Health Score Warning Dismissals** | Warnings dismissed without resolution / total warnings | Less than 30% | Review warning relevance; health score may need recalibration |
| **Silent Failures** | Operations that failed without user notification or holding pattern | Zero tolerance | Gap in anomaly resolution protocol; investigate and fix immediately |
| **Scope Constraint Violations** | Agent outputs exceeding declared scope constraints | Less than 5% of agent tasks | Agent guardrails not effective; tighten constraints |

**Adoption KPIs (Segmented by Persona)**

| KPI | Definition | Target (3 mo) | Target (12 mo) |
|-----|-----------|--------------|----------------|
| **Active Installations (Total)** | Unique installations with weekly activity | 50+ | 500+ |
| **Active Installations (Solo Dev)** | Single-user installations with weekly activity | 30+ | 250+ |
| **Active Installations (Team)** | Multi-user installations with weekly activity | 5+ | 50+ |
| **Daily Active Users** | Users interacting with Constellation daily | 10+ | 100+ |
| **Onboarding Funnel Completion** | Install → init → status → first cascade (within 24h) | 60%+ reach cascade completion | 75%+ |
| **Week-2 Retention** | Users active in week 2 after first install | 50%+ | 65%+ |
| **30-Day Retention (Solo)** | Solo dev users active at day 30 | 40%+ | 55%+ |
| **30-Day Retention (Team)** | Team users active at day 30 | 60%+ | 75%+ |
| **Team Expansion Rate** | Solo installations expanding to 2+ users within 90 days | 15%+ | 25%+ |
| **Organic Discovery Rate** | New users from Constellation-created PRs or community content | Baseline tracked | 20%+ of new installs |
| **Self-Serve Success Rate** | Users completing first cascade without external help | 65%+ | 80%+ |

**Leading Indicators (Predict Future Success or Failure)**

| Indicator | What It Predicts | Healthy Signal | Danger Signal |
|-----------|-----------------|----------------|---------------|
| **Config correction trend** | Long-term retention and system learning | Corrections decrease 50%+ over first 8 weeks | Corrections remain flat or increase per user |
| **Trust advancement velocity** | Depth of adoption and satisfaction | First path to Level 1 within 30 days | No advancement after 60 days despite 5+ cascades |
| **Decision queue response time** | Trust in Constellation's context quality | Median response under 2 minutes | Median over 10 minutes (user gathering context elsewhere) |
| **Cascade initiation frequency** | Whether coordination tax is being eliminated | Increasing 10%+ month-over-month for first 3 months | Decreasing 20%+ after month 1 |
| **Trust suggestion response rate** | Whether graduated trust model will advance | 80%+ of suggestions reviewed within 7 days | Suggestions ignored for 14+ days |
| **Agent context utilization signal** | Whether AI orchestration differentiator delivers value | Fix accuracy improves with cross-repo context vs. without | No measurable improvement with context injection |
| **Session-to-action ratio** | User engagement vs. passive monitoring | 50%+ of sessions include at least one action | Below 30% (users look but don't act — predicts churn) |
| **CLI-only vs. daemon retention gap** | Whether solo developer path needs investment | Gap under 15% | CLI-only retention 15%+ lower than daemon retention |
| **Churn prediction composite** | Whether a user will stop within 30 days | All signals green | 2+ danger signals: decreasing sessions, decreasing cascades, increasing overrides, increasing decision response time |

**Compounding Intelligence KPIs (Validates the Moat)**

These metrics track whether Constellation's "system that gets smarter over time" actually compounds, validating the primary strategic moat identified in the brainstorming session.

| KPI | Definition | Target (3 mo) | Target (12 mo) |
|-----|-----------|--------------|----------------|
| **Blast radius forecast accuracy** | Predicted cascade scope vs. actual | Within 30% of actual | Within 15% of actual |
| **Cascade cost estimation accuracy** | Predicted duration/effort vs. actual | Within 40% of actual | Within 20% of actual |
| **Learned dependency edges** | Implicit dependencies discovered through failure correlation or code analysis | 0 (not yet implemented) | 5+ per active installation |
| **Config self-correction rate** | Config suggestions Constellation makes that users accept | N/A (not yet implemented) | 70%+ acceptance rate |
| **Pattern detection hit rate** | Failure predictions based on historical patterns that prove correct | N/A (not yet implemented) | 60%+ precision |

### Measurement Feasibility

Transparency about what Constellation can and cannot measure natively:

**Natively Measurable (No External Dependencies):** All cascade timing, completion, and success metrics. All decision queue metrics. Health score and components. Trust level advancement and velocity. Agent task metrics. Config correction counts and trends. Session frequency and depth. Onboarding funnel completion. Daemon uptime and resource footprint. Blast radius forecast accuracy.

**Requires Opt-In Telemetry:** Adoption KPIs (installation counts, retention cohorts, organic discovery). Churn prediction composite. Blog/share signal for Kai.

**Requires External Integration or Proxy:** Marcus's interrupt reduction (proxied by decision queue depth until Slack integration). Architecture defensibility usage in meetings (proxied by dashboard export frequency). Category creation signals (manual tracking of surveys, blog posts, conference mentions).

**Cannot Be Machine-Measured (Requires User Research):** Pre-Constellation coordination time baseline (the "8 developer-hours/week" estimate). Whether Dana's most important cross-repo changes are covered vs. just the easy ones. User satisfaction and NPS.

These limitations establish honest boundaries so the team knows which metrics are instrumented from day one, which require future integration work, and which require complementary user research to validate.

---

## MVP Scope

### Architectural Foundation Decision

The brainstorming session challenged the original design's "desktop-first" assumption and identified service-first architecture as the second-highest priority theme -- one that "gets exponentially more expensive to reverse later." The MVP resolves this tension pragmatically:

**Build the Rust core as an interface-agnostic library from day one.** The cascade engine, dependency graph computation, GitHub API client, config management, and SQLite cache are all library code with no coupling to any specific frontend. The MVP ships with a CLI as the primary interface. The Tauri desktop dashboard arrives in Phase 2 as one of multiple frontends consuming the same core.

This is a deliberate departure from the original design document's "Tauri desktop app first" approach. The brainstorming reframed the product from a visualization tool to an automation engine -- and automation engines are CLI-first. Dana and Kai both live in the terminal. The graph visualization serves the cascade engine; the cascade engine does not serve the graph.

The daemon extraction (persistent background service) also happens in Phase 2. The MVP runs on-demand via CLI, with cascade operations running as foreground processes that persist state to SQLite at every transition. This keeps the MVP scope tight while establishing the library architecture that makes daemon extraction non-disruptive.

**Architectural constraints (non-negotiable in MVP):**

- **State persistence:** All cascade operation state must be persisted to SQLite at every state transition. No in-process-only state. This is the Phase 2 daemon extraction enabler -- if cascade state lives only in memory during a foreground CLI operation, daemon extraction requires a rewrite.
- **Deterministic planning:** Given the same graph state and trigger, the cascade engine must produce the same cascade plan. Determinism is essential for testing, debugging, reproducibility, and building the foundation for the trust model in later phases.
- **Library-first:** All business logic resides in the Rust library crate. The CLI binary is a thin wrapper that calls library functions and renders output. No business logic in the CLI layer.

### Core Features (MVP)

Features are organized into three investment tiers reflecting their relative engineering effort and criticality to hypothesis validation. All features ship in the MVP, but Tier A features receive approximately 60% of engineering effort, Tier B receives 25%, and Tier C receives 15%. Features are also classified as **Must Have** (MVP ships broken without them) or **Should Have** (MVP is weaker but can validate its core hypotheses without them) to guide cut-line decisions if time runs short.

#### Tier A: Core Product -- Must Have (60% of engineering effort)

**1. Cascade Lifecycle Engine -- The Product**

The cascade engine is the MVP's core deliverable. It orchestrates the full change lifecycle for pointer-only cascades (submodule bumps, version reference updates):

- **Detection:** Identify that a dependency has been updated and downstream repos need to cascade.
- **Impact analysis:** Compute the blast radius -- which downstream repos are affected, how many layers deep, what order they must be updated.
- **Cascade preview:** Before initiating, show the complete cascade plan: number of downstream repos, number of PRs to be created, cascade path through the dependency graph, and every branch/PR/file change that will be created. Nothing executes until the user confirms. This preview is the MVP's primary trust-building mechanism -- it must be detailed enough that users feel confident nothing unexpected will happen.
- **Branch creation:** Create `constellation/` prefixed branches in each affected repo.
- **Pointer bump:** Update submodule pointers or version references to the new upstream commit/version.
- **PR creation:** Open PRs with full cascade context -- what changed upstream, why this repo needs updating, where this PR sits in the cascade chain, and links to related cascade PRs.
- **CI monitoring:** Watch CI status on each cascade PR via foreground polling loop, pause the cascade if CI fails, surface the failure with context and actionable next steps.
- **Merge sequencing:** Recommend dependency-order merging -- display the correct merge order and warn if the user attempts to merge out of order. Strict enforcement deferred to Phase 2 (daemon).
- **Completion verification:** After the final merge, verify the full cascade completed correctly -- all repos pointing to expected commits, no partial state.
- **Rollback:** If a cascade cannot complete (irrecoverable CI failure, merge conflict beyond automated resolution), roll back all cascade branches and PRs cleanly. No partial state left in GitHub.
- **Conflict detection:** Before initiating a cascade, check for active cascade operations touching any repo in the cascade path. Block with context if a conflict exists: "Cannot cascade -- there is already an active cascade operation touching compass-forge (cascade #7, started 12 minutes ago)." This is an engine-level safety feature, not a team feature -- a single user can trigger conflicting cascades in quick succession.
- **Track record surfacing:** After a cascade completes successfully, record the outcome. When the same cascade path is triggered again, surface the track record: "This path (compass-engine to compass-forge) has completed N cascades without issues." This provides the psychological foundation for graduated trust (Phase 4) without implementing the full trust model.

Change operations are first-class entities from day one. Each cascade is a trackable operation with a state machine using five user-facing states: `pending -> running -> waiting -> completed -> failed`. Internal implementation may use finer-grained substates for engineering purposes, but user-facing interfaces (CLI output, status display, history) report these five states.

**Cascade execution model:** In the MVP, cascades run as foreground CLI operations. The user runs `constellation cascade <repo>`, confirms the dry-run preview, and the CLI enters a monitoring loop displaying real-time CI status updates (similar to `cargo watch` or `npm test --watch`). The user can detach with Ctrl+C -- cascade state is fully persisted in SQLite. Resuming with `constellation resume <operation-id>` re-enters the monitoring loop. This avoids the daemon requirement while providing real-time feedback during active operations. Once detached, the cascade is passive -- it does not resume automatically. The user must return and run `constellation resume`.

The cascade engine must handle single-hop cascades (one downstream repo) as gracefully as multi-layer cascades. A single-hop cascade should feel lightweight -- minimal confirmation, fast execution -- not like overkill for a simple pointer bump.

**Scope boundary:** The MVP handles pointer-only cascades (submodule bumps, version reference updates). Code-change cascades requiring AI-dispatched fixes are Phase 3. Holding patterns (automatic resume when blocking condition clears) are Phase 2 -- they require the daemon to be useful. In the MVP, a blocked cascade enters `waiting` state and the user manually resumes after resolving the blocker.

**2. Dependency Graph Engine**

The computational substrate that powers the cascade engine. Not a user-facing visualization in the MVP -- that is the Tauri dashboard in Phase 2.

- **Graph construction:** Build a directed acyclic graph (DAG) from `.gitmodules` (recursive scan), declared dependencies in `constellation.toml` (`depends_on`), and GitHub org repo discovery.
- **Topological sorting:** Compute cascade ordering -- which repos must be updated first.
- **Blast radius computation:** Given a change in repo X, compute all transitively affected repos.
- **Drift detection:** Identify repos where the dependency pointer is behind the latest available commit upstream. Drift severity in the MVP is measured by distance: commit count behind and time since last sync. Semantic severity classification (breaking vs. non-breaking changes) requires code analysis capabilities deferred to Phase 5.
- **Cycle detection:** Identify and report circular dependencies that would make cascades impossible.

**3. Auto-Discovery and Zero-Config Init**

From brainstorming quick win #36 -- config as generated artifact. The zero-config path is critical for Kai's 5-minute onboarding target.

- **`constellation init`:** Non-interactive single command. Scan the workspace, discover all repos and their dependency relationships from `.gitmodules` (recursive). Generate a complete `constellation.toml` without manual editing. Run to completion and report results -- no step-by-step wizard or interactive prompts. The "config as output" philosophy means the tool makes decisions and the user corrects them afterward. GitHub org discovery is attempted when an org is specified but is not required for a successful init.
- **Config overlay:** The generated TOML is a starting point. Users can add overrides, exclusions, manual dependency declarations (critical for implicit dependencies that `.gitmodules` does not capture), branch naming conventions, and repo-specific settings.
- **Config validation:** Reject dangerous configurations (removing a repo with active cascades, creating circular dependencies).

**4. CLI Interface**

The MVP's primary and only user interface. Matches how polyrepo developers actually work -- already in the terminal.

- **`constellation`** (no arguments) -- Brief help with most common commands. Guide to `constellation init` if no config found, or `constellation status` if configured. Not a man page -- a concise 10-line orientation.
- **`constellation init`** -- Discover repos, generate config. Non-interactive.
- **`constellation status`** -- Health score with trend indicator, drift summary, active operations, pending decisions. Grouped sections with color coding. Concludes with a "next action" suggestion. Supports `--json` flag for scripting.
- **`constellation cascade <repo>`** -- Trigger a cascade from the specified repo with preview and dry-run confirmation. Enters foreground monitoring loop on confirmation. Ctrl+C to detach with state persistence.
- **`constellation resume <operation-id>`** -- Re-enter monitoring loop for a detached or waiting cascade.
- **`constellation promote [--all]`** -- Batch promote drifted repos with dependency-ordered PR creation.
- **`constellation history`** -- View completed cascade operations with outcomes.
- **`constellation approve <operation-id>`** -- Approve a pending cascade operation or decision.
- **`constellation rollback <operation-id>`** -- Roll back an active or failed cascade.

**Onboarding breadcrumbs:** The CLI includes first-run detection. If a user runs any command before `constellation init`, the CLI displays a clear guidance message directing them to init. If they run `constellation cascade` before any repos have drift, the CLI explains what cascades do and when they apply. These are not features -- they are UX guardrails that prevent the most common first-run confusion.

**Error message UX:** All errors include three elements: (1) what happened, (2) what is affected, and (3) what to do next. Example: "Cascade paused: CI failed on compass-forge PR #234. compass-engine PR #233 is merged; compass-tools PR #235 is waiting. Run `constellation status` for details or `constellation rollback cascade-7` to clean up."

**5. GitHub Integration** -- Must Have

- **Authentication:** GitHub personal access token stored in OS keychain via platform-specific secure storage. Minimum required scopes.
- **API client:** Octocrab-based client with rate limiting, exponential backoff, and retry logic.
- **Operations:** Read repo state, create branches, update files, open PRs with labels and linked descriptions, monitor CI status, merge PRs, delete branches.
- **Polling model:** On-demand API calls for `constellation status` and other read operations. Foreground polling loop (configurable interval, default 30 seconds) during active cascade monitoring. No background polling without the daemon (Phase 2).

**6. SQLite Cache** -- Must Have

- **WAL mode** for concurrent reads during writes.
- **Cached data:** Repo state, dependency graph, cascade operation history (full state at every transition), health score timeline, CI status history.
- **Event instrumentation:** Log key user events (init, status, cascade trigger, cascade completion, approve, rollback) with timestamps to enable onboarding funnel analysis and adoption metrics without external telemetry.
- **Purpose:** Fast startup without GitHub API round-trips, offline status display, historical data for cost estimation and health trending. Cascade state persistence enabling Ctrl+C detach and resume.

#### Tier B: Supporting Infrastructure -- Should Have (25% of engineering effort)

These features strengthen the MVP and are planned for inclusion, but the core hypotheses can be validated without them. If development time runs short, these are the cut line.

**7. Health Score**

From brainstorming quick win #48 -- computed from data already collected by the graph engine and cascade engine.

- **Composite metric:** Repo sync status (30%), drift duration (25%), cascade success rate (25%), active operation health (20%). Weights are provisional and will be calibrated with real-world data post-launch.
- **Single number (0-100)** summarizing polyrepo health at a glance.
- **Per-repo health** contributing to the aggregate, enabling drill-down via `constellation status --detail`.
- **Trend tracking:** Health score history stored in SQLite, enabling "health this week vs. last week" comparisons.
- **Feedback mechanism:** After displaying health score, periodically prompt users: "Does this score match your intuition? (y/n/too-high/too-low)." Responses stored locally for weight calibration in future releases.

This is Dana's first "aha!" moment: `constellation status` shows a health score of 71/100 and she sees for the first time that 2 repos are drifting and 1 has been out of sync for 11 days. Even without the composite score, raw drift information ("compass-forge is 11 days behind compass-engine") delivers the same discovery value. The health score adds the summary layer.

**8. Cascade Cost Estimation**

From brainstorming quick win #34 -- extends the Must Have cascade preview with estimated effort.

- **Historical averages:** After the first few cascades, estimate CI time and likely human decision points based on recorded history.
- **Cost comparison:** "This cascade is estimated to take 45 minutes. Your last cascade on this path took 38 minutes."

Note: The basic cascade preview (repos affected, PRs to create, cascade path) is part of the Must Have cascade engine. Cost estimation adds the predictive layer on top.

**9. Pre-flight Checklists**

From brainstorming quick win #77 -- validation before cascade initiation beyond the Must Have conflict detection.

- **Extended validation:** Check that CI is currently green on affected repos, main branches have no uncommitted merge conflicts, all target repos are accessible with current GitHub token permissions.
- **Block on failure:** If pre-flight checks fail, report the specific issue and do not initiate the cascade.

Note: Basic pre-flight checks (no conflicting cascades, valid GitHub token) are part of the Must Have cascade engine. This feature extends those checks to repo health validation.

#### Tier C: Quick Wins -- Should Have (15% of engineering effort)

**10. Bill of Repos**

From brainstorming quick win #60 -- snapshot of entire polyrepo state.

- **Complete manifest:** All repos, their dependency relationships, current commit pointers, drift status, and active operations.
- **Point-in-time snapshots:** Stored in SQLite, enabling comparison between two points in time ("what changed across the polyrepo this week?").
- **Export:** Machine-readable output (JSON) via `constellation status --export` for integration with other tools.

**11. Batch Promotion**

- **`constellation promote [--all]`** -- Select drifted repos and create dependency-ordered cascade PRs in one coordinated batch.
- **Convenience layer:** Composes multiple cascade triggers. Users can achieve the same outcome by running `constellation cascade` for each drifted repo individually.

**12. Operation History**

- **`constellation history`** -- View completed cascade operations with outcomes, timestamps, and any issues encountered.
- **Data source:** Reads from the cascade operation history already stored in SQLite by the cascade engine.

### Out of Scope for MVP

**Deferred to Phase 2 (Service-First Architecture, Months 5-7):**
- Persistent background daemon (always-on monitoring and automatic cascade triggering)
- Tauri desktop dashboard / Mission Control UI
- Webhook-based real-time event detection (replacing polling)
- Desktop/OS notifications
- Functional MCP server with core tool set (`constellation_status`, `constellation_cascade`, `constellation_approve`)
- Strict merge order enforcement (upgrade from "recommend and warn" to "enforce and block")
- Cascade holding patterns with automatic resume
- Cascade scheduling windows

**Deferred to Phase 3 (AI Agent Orchestration + Basic Trust, Months 8-11):**
- AI-dispatched code fixes for breaking changes
- Atomic task decomposition and agent dispatch
- Cross-repo context injection for AI agents
- Review comment to fix task translation
- Verification loops for agent outputs
- Agent team coordination
- Basic trust model (Level 0: human approval required; Level 1: auto-approve pointer-only bumps on paths with 5+ successful cascades)
- Agent-specific MCP tools (`task_dispatch`, `task_result`, `context_query`)

**Deferred to Phase 4 (Full Trust Model + Mission Control, Months 12-15):**
- Full graduated trust levels (4-level model with per-path scoring)
- Automatic trust demotion on failure
- Agent scope constraints, diff budgets, API surface locks
- Mission Control three-lane view (In Progress / Completed / Queued)
- Human decision queue with structured notifications
- Multi-user coordination features (shared operation awareness, collision prevention beyond engine-level conflict detection)

**Deferred to Phase 5+ (Intelligence + Resilience + Ecosystem, Months 16+):**
- Proactive blast radius forecasting and conflict prediction
- Pattern detection from cascade history
- External dependency monitoring (npm, crates, Docker)
- Implicit dependency discovery from code analysis
- Drift severity classification (breaking vs. non-breaking -- requires semantic code analysis)
- Local-first cascade execution
- Auto-upgrade cascades
- Multi-provider support (GitLab, Bitbucket)
- Multi-workspace management

**Explicit "No" Decisions:**
- **No GUI in the MVP.** The dependency graph is computed but not visualized. The CLI surfaces graph-derived information (health scores, blast radius, cascade paths) as text. Visualization comes with the Tauri dashboard in Phase 2.
- **No automation rules.** All cascades are human-triggered in the MVP. Automation rules (auto-cascade on merge, auto-promote on green CI) come with the daemon in Phase 2.
- **No team features.** The MVP is single-user. Multi-user coordination, role-based access, and team dashboards are Phase 4+. Engine-level cascade conflict detection covers the single-user and accidental-concurrent-trigger case.
- **No non-submodule auto-discovery.** Auto-discovery is limited to `.gitmodules` recursive scan and GitHub org repo scanning. Package registry version tracking (npm, crates.io) is Phase 5+. Manual dependency declarations via `depends_on` in `constellation.toml` are supported from day one.
- **No interactive init wizard.** `constellation init` runs as a single non-interactive command. No step-by-step prompts. The zero-config philosophy means the tool makes decisions and the user corrects them afterward via config file editing.

### MVP Success Criteria

The MVP succeeds if it validates three hypotheses from the brainstorming session:

**Hypothesis 1: The cascade lifecycle engine is the product.**

- **Retention:** Users who trigger a cascade using Constellation choose to trigger a second within 7 days at a rate of 70%+. This validates that the cascade solves a real, recurring problem.
- **Completion:** Users complete multi-layer cascades end-to-end without abandoning. Abandoned cascade rate below 15%.
- **Performance:** 90%+ of 3-layer pointer-only cascades complete in under 45 minutes. (The manual baseline is 6-8 hours elapsed; a 10x improvement validates the value proposition even at 45 minutes.)
- **Quality:** Average human interventions per pointer-only cascade below 8. The cascade engine handles the mechanical work; humans handle judgment calls.
- **Coverage:** Cascade coverage ratio trending upward -- an increasing percentage of the user's cross-repo dependency updates go through Constellation rather than being handled manually.
- **Evidence:** Cascade retention rate, cascade completion time, abandoned cascade rate, human intervention count, and cascade coverage ratio are all machine-measurable by the cascade engine.

**Hypothesis 2: Zero-config discovery eliminates the adoption barrier.**

- **Discovery accuracy:** `constellation init` discovers 90%+ of repos in the workspace and 80%+ of submodule-declared dependency edges without manual correction.
- **Time to value:** Install to first `constellation status` showing meaningful output (health score, drift data, repo graph) in under 5 minutes.
- **Self-serve success:** 70%+ of users complete their first cascade without external help (no GitHub issue filed, no docs lookup, no community question).
- **Config convergence:** First cascade completes without discovering a missing dependency that should have been in the config. Config corrections trend toward zero over the user's first 8 weeks.
- **Evidence:** First cascade completion rate of 60%+ within 24 hours of install. Config correction events tracked per user.

**Hypothesis 3: Polyrepo health visibility creates immediate value, even before automation.**

- **Engagement:** 80%+ of users who complete `constellation init` run `constellation status` at least 3 times within their first 48 hours.
- **Discovery moment:** Users find information they did not have before (drifting repos, health score, dependency state). The "aha!" moment occurs: "Nobody has ever shown me this before."
- **Habit formation:** Users run `constellation status` regularly -- at least weekly after the first month.
- **Evidence:** Status invocation frequency tracked per user. Health score becomes the polyrepo's vital sign -- checked regularly like a build dashboard.

**Go/No-Go for Phase 2:**

- **Proceed to Phase 2** if:
  - Cascade retention is above 50% (users are returning)
  - Onboarding funnel completion (install to first cascade) is above 40%
  - Average human interventions per pointer-only cascade is below 8 (quality is acceptable)
  - At least 5 distinct users have attempted a cascade within 90 days of launch (the problem is real enough to sustain a product)

- **Rework cascade engine** if:
  - Cascade retention is below 30% (users are trying but not returning -- fundamental value problem)
  - Cascade success rate in pre-release testing is below 70% (engine leaves partial state in GitHub -- reliability crisis)

- **Rework discovery** if:
  - Onboarding funnel drops off at `constellation init` (config quality problem -- invest in auto-discovery accuracy)
  - Config correction rate does not decrease over the first 8 weeks per user (system is not learning)

- **Reconsider product viability** if:
  - Fewer than 5 users attempt a cascade within 90 days (insufficient market demand -- pivot to user interviews before building Phase 2)
  - Cascade coverage ratio below 30% after the first month (users cascade only trivial changes while handling important cascades manually -- investigate whether the pointer-only scope boundary is too narrow)

### MVP Development Plan

**Timeline: 4 months (Months 1-4)**

Two internal milestones structure the development:

**Milestone 1: Data Layer (Target: Week 8)**
- Dependency graph engine (DAG construction, topological sort, blast radius, drift detection, cycle detection)
- Auto-discovery and init (`.gitmodules` scanning, org discovery, TOML generation)
- GitHub integration (Octocrab client, auth, rate limiting, read operations)
- SQLite cache (schema, WAL mode, repo state caching, event instrumentation)
- CLI: `constellation init` and `constellation status` functional
- Health score computation

This milestone validates Hypothesis 3 independently. If the cascade engine falls behind schedule, the data layer ships as a standalone v0.1 release for early user feedback on discovery accuracy and health visibility.

**Milestone 2: Cascade Engine (Target: Week 16)**
- Cascade lifecycle engine (full state machine, foreground monitoring, conflict detection, track record surfacing, rollback)
- CLI: `constellation cascade`, `constellation resume`, `constellation promote`, `constellation history`, `constellation approve`, `constellation rollback`
- Cascade cost estimation and dry-run preview
- Pre-flight checklists
- Bill of Repos export
- Onboarding breadcrumbs and error message UX

This milestone validates Hypotheses 1 and 2. The full MVP ships with all features.

**Build sequence (critical path):** GitHub Integration -> SQLite Cache -> Dependency Graph Engine -> Cascade Lifecycle Engine -> CLI Interface. The cascade engine is the largest single component and should receive 40-50% of total development time. Auto-discovery, health score, bill of repos, and pre-flight checklists can be developed in parallel with the cascade engine once the data model is stable.

**Risk concentration:** The cascade engine's state machine (multiple transition paths, conflict detection, rollback) is where complexity concentrates. Early investment in the state machine design and thorough test coverage for state transitions will pay dividends. The TDD methodology mandated by the project is especially critical here -- every state transition should have a failing test before the transition logic is written.

**MVP-minus fallback:** If at Week 12 the cascade engine is significantly behind schedule, ship the data layer (M1) as a public v0.1 release. This provides early feedback on: auto-discovery accuracy (is the graph correct?), health score calibration (do users agree with the scores?), and CLI UX (is the output clear?). Cascade engine work continues toward a v0.2 release. This de-risks the all-or-nothing MVP timeline without sacrificing early learning.

### Future Vision

**Phase 2: Service-First Architecture (Months 5-7)**

Extract the Rust core into a persistent background daemon. Add the CLI thin client (commands delegating to daemon), Tauri desktop dashboard with Mission Control UX (In Progress / Completed / Queued), and a functional MCP server with core tools (`constellation_status`, `constellation_cascade`, `constellation_approve`). Replace polling with webhooks for real-time event detection. Add cascade holding patterns with automatic resume on blocker resolution. Upgrade merge sequencing from "recommend and warn" to "enforce and block." The system becomes always-on -- cascades trigger automatically on merge events, not when a developer remembers to run a command.

**Phase 3: AI Agent Orchestration + Basic Trust (Months 8-11)**

The killer differentiator. Constellation becomes the supervisor layer between AI reviewers and AI coders. Atomic task decomposition breaks review comments into individually addressable work units. Cross-repo context injection gives each AI agent the vertical awareness no single-repo tool can provide. Verification loops confirm each fix addresses the original concern semantically. The cascade engine extends from pointer-only bumps to full code-change cascades with AI-dispatched fixes. Agent-specific MCP tools enable structured communication (`task_dispatch`, `task_result`, `context_query`).

Critically, Phase 3 includes a basic trust model as a safety prerequisite for agent operations: Level 0 (human approval required for all agent-generated changes) and Level 1 (auto-approve pointer-only bumps on paths with 5+ successful cascades). AI agents must not operate without governance.

**Phase 4: Full Trust Model + Mission Control (Months 12-15)**

Full graduated trust levels -- the 4-level model with per-cascade-path scoring, earned through successful history, revocable on failure. Agent guardrails: scope constraints, diff budgets, public API surface locks, test immutability. Mission Control becomes the primary interface for Marcus -- notification-driven decision-making with full context per decision.

**Phase 5: Proactive Intelligence + Resilience (Months 16-19)**

The system gets smarter over time. Blast radius forecasting before a single line is written. Cascade cost estimation calibrated by historical data. Conflict prediction. Pattern detection. Circuit breakers for cascading failures. The compounding intelligence moat begins to widen.

**Phase 6: Extended Ecosystem + Breakthrough Differentiators (Months 20-24)**

External dependency monitoring (npm, crates, Docker, GitHub Actions). Implicit dependency discovery from code analysis and failure correlation. Auto-upgrade cascades -- external dep update triggers fully autonomous cascade with AI fixes. Local-first cascade execution -- run the full cascade locally before touching GitHub. Multi-provider support. Multi-workspace management. The full vision from the brainstorming session's 138 ideas realized.

**The 2-3 Year Horizon:**

If Constellation succeeds, it becomes the connective tissue of polyrepo development -- the platform that makes every other developer tool (AI coding assistants, CI/CD systems, code review tools, issue trackers) polyrepo-aware. The dependency graph intelligence, cascade history, and operational patterns become an irreplaceable data asset that compounds with every cascade run. Constellation is not a tool you use; it is infrastructure you depend on.
