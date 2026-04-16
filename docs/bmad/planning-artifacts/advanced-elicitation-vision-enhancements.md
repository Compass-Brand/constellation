# Advanced Elicitation: Vision Content Enhancements

**Source Document:** `product-brief-constellation-2026-02-13.md`
**Context Document:** `brainstorming-session-2026-02-12.md`
**Date:** 2026-02-13
**Rounds Completed:** 3

---

## Method Application Summaries

### Round 1: First Principles Analysis -- Problem Statement + Problem Impact

**Method Chosen:** First Principles Analysis (#39)

**Why this method:** The Problem Statement already captures the coordination pain of polyrepos, but it risks being shaped by the assumptions of the brainstorming session rather than standing on independently verifiable truths. First Principles strips the problem back to fundamental truths that any polyrepo developer would recognize before rebuilding the argument from those truths. This produces a problem statement that resonates with lived experience rather than sounding like a product pitch. Pre-mortem and 5 Whys both assume a solution exists and work backward from it -- but we need the problem to stand on its own, independent of the solution.

**Execution:**

**Step 1 -- Surface Hidden Assumptions in the Current Draft**

The current problem statement contains several embedded assumptions worth examining:

1. *Assumption: The cascade is the primary pain.* The draft leads with cascade propagation as the core problem. But is it? For a team with 3 repos, the cascade might take 30 minutes manually. The real pain might not be the cascade itself but the *cognitive load of tracking state across repositories* -- which cascades are an extreme symptom of, not the whole disease.

2. *Assumption: AI amplifies the problem.* The draft frames AI as making things worse. This is true but incomplete -- it frames AI as an existing condition rather than an accelerating force. The real truth is that AI is changing the *rate* of code change across the industry, and polyrepo coordination was already the bottleneck before AI arrived. AI did not create the problem; it made the existing bottleneck catastrophically visible.

3. *Assumption: The problem is primarily about PRs and merges.* The draft focuses on PR lifecycle mechanics. But the fundamental problem is broader: polyrepo architectures create *information fragmentation*. No single person or tool holds the complete picture of how repositories relate, what changed, what will break, and what the current state is across the whole system.

4. *Assumption: "Exponential" compounding is stated but not grounded.* The draft says the problem "compounds exponentially" but does not show the mechanics of why. A reader could dismiss this as marketing language.

**Step 2 -- Identify Fundamental Truths**

Stripping away assumptions, here are the irreducible truths about polyrepo management:

- **Truth 1: Repository boundaries are information boundaries.** Each repo has its own history, CI, reviews, and state. No repo knows what its neighbors are doing. This is not a bug -- it is the defining tradeoff of polyrepo architecture.

- **Truth 2: Dependencies create invisible contracts between repositories.** When repo A depends on repo B, there is an implicit contract: B's public interface will not change in ways A cannot handle. This contract is not written down, not tested across boundaries, and not monitored.

- **Truth 3: Cross-repo changes require sequential coordination that scales multiplicatively.** A change touching N dependency layers requires O(N) sequential coordination steps, each with its own review, CI, and merge cycle. These steps cannot be fully parallelized because later steps depend on earlier results.

- **Truth 4: No human or tool currently holds the complete cross-repo state.** Developers hold fragments. GitHub holds per-repo state. CI holds per-repo results. Nobody aggregates "the current state of the entire polyrepo system and all active operations across it."

- **Truth 5: The rate of code change is accelerating, but cross-repo coordination bandwidth is fixed.** AI coding assistants, code generation, and automated refactoring all increase the rate at which individual repositories change. But the human bandwidth for coordinating those changes across boundaries has not increased at all. This creates a widening gap.

- **Truth 6: Partial completion states are the most dangerous failure mode.** A cascade that completes 3 of 5 steps leaves the system in a state that is worse than having done nothing -- some repos are updated, some are stale, and the relationships between them are inconsistent.

**Step 3 -- Rebuild the Problem from Truths**

From these truths, the problem statement should be restructured to:

1. Start with the fundamental tradeoff (information fragmentation), not the symptom (cascade pain)
2. Show how the cascade is the extreme expression of that fundamental problem
3. Ground the AI amplification argument in the specific mechanism (rate asymmetry) rather than vague compounding
4. Make the scaling argument concrete rather than asserting "exponential"

**Key Improvements Made:**

- Reframed the opening to establish the *fundamental tradeoff* of polyrepo architecture (information fragmentation) before narrowing to cascades as the most acute symptom
- Added the "rate asymmetry" framing for AI: code change velocity is accelerating while coordination bandwidth is fixed, creating a widening gap
- Made the "exponential" compounding claim concrete: N layers times M review comments times P parallel PRs, with each dimension multiplying the others
- Strengthened Problem Impact with specificity: replaced vague "hours or days" with the multiplicative mechanics, added the "information void" problem as a distinct impact (nobody holds the complete picture), and reframed the AI friction point around rate asymmetry rather than just tool incompatibility
- Added a new impact point about organizational risk: the knowledge of how repos relate lives in individual developers' heads, creating bus-factor risk for the entire polyrepo

---

### Round 2: Architecture Decision Records -- Proposed Solution + Paradigm Shifts

**Method Chosen:** Architecture Decision Records (#20)

**Why this method:** The Proposed Solution section presents three paradigm shifts as settled conclusions. ADR methodology forces each paradigm shift to be framed as a *decision* with explicit alternatives considered, trade-offs acknowledged, and rationale documented. This makes the solution more credible to a technical audience because it shows the thinking behind the choices rather than just asserting them. SCAMPER would generate surface variations; Shark Tank would find holes but not fill them. ADR strengthens each paradigm shift by showing it survived comparison with alternatives.

**Execution:**

**ADR-1: Cascade Lifecycle Engine as Core Product**

*Context:* Constellation needs a core product identity. The original design positioned the dependency graph as the primary product with cascade automation as a feature.

*Options Considered:*
- **Option A: Graph-centric product.** The dependency graph is the main interface. Users navigate the graph to discover drift and trigger cascades. Cascades are a feature of the graph view.
- **Option B: Cascade lifecycle engine as product.** The cascade lifecycle (detect, analyze, branch, fix, review, merge, verify) is the core product. The graph is a computational substrate that powers cascade path computation but is not the primary interface.
- **Option C: Hybrid -- equal weight.** Graph and cascade are co-equal product pillars with neither subordinate to the other.

*Trade-off Analysis:*
- Option A is easier to demo and explain but undersells the automation value. A graph viewer competes with GitHub's dependency graph, Mermaid diagrams, and dozens of visualization tools. The cascade is where the unique value lives.
- Option B risks being invisible -- the cascade engine does work in the background and has no obvious "hero screenshot." But it solves the actual pain point (coordination) rather than the adjacent interest (visualization).
- Option C sounds balanced but in practice leads to identity confusion. The product tries to be two things and excels at neither. Product positioning requires a clear hierarchy.

*Decision:* Option B. The cascade lifecycle engine is the core product.

*Rationale:* The brainstorming session's most significant finding (Assumption Reversal #1, #2) was that the graph is a byproduct of needing to compute cascade paths. If the cascade engine could work headless (CLI, CI pipeline, agent dispatch) without any visualization, it would still solve the core problem. The reverse is not true -- a graph without cascade automation is just another visualization tool. The graph serves the cascade engine, not the other way around.

*Enhancement to draft:* Sharpen the "cascade IS the product" paradigm shift by explicitly naming what it is NOT (a visualization tool, a graph viewer, a PR creator) and what it IS (a lifecycle engine that treats multi-repo changes as first-class operations with their own state machine). Add the concept that the cascade engine must work headless -- if it requires a GUI, the architecture is wrong.

**ADR-2: AI Agents as Primary Operators**

*Context:* Constellation must decide who its primary user is: human developers who might use AI, or AI agents who have a human supervisor.

*Options Considered:*
- **Option A: Human-first with AI features.** Traditional developer tool with AI-powered suggestions, auto-fix buttons, and smart defaults. Human drives; AI assists.
- **Option B: AI-first with human oversight.** AI agents are the primary operators. Constellation decomposes work for agents, dispatches tasks, verifies results. Humans handle exceptions and judgment calls.
- **Option C: Dual-mode.** Both humans and AI agents are first-class users with different interfaces to the same capabilities.

*Trade-off Analysis:*
- Option A is the safe bet. It matches how every existing developer tool works. But it means competing on features against tools that already have large user bases. It also does not solve the AI-to-AI coordination gap identified in the brainstorming session (#4, #5, #7).
- Option B is a bet on where development is heading. If AI agents become the primary code writers (which current trends suggest), the tool that orchestrates those agents wins. Risk: if AI adoption stalls, the tool feels over-engineered for manual workflows.
- Option C avoids choosing but doubles the interface surface. Every feature must work in two modes. In practice, one mode will be better-supported and the other will rot.

*Decision:* Option B with a critical caveat: the system must degrade gracefully to fully manual operation. Every action an AI agent can take, a human can also take through CLI or dashboard. The AI-first design does not mean AI-only.

*Rationale:* The brainstorming session identified the AI reviewer-to-coder gap (#4) as a pain point that no tool addresses. The atomic fix loop (#7) and parallel fix orchestration (#8) represent capabilities that are only possible with an agent-first design. A human-first tool could never justify the complexity of task decomposition, dispatch, and verification -- but for AI agents, that structure is exactly what they need to work effectively. The graceful degradation ensures the tool is useful today while being positioned for the agent-driven future.

*Enhancement to draft:* Add the graceful degradation principle explicitly. Emphasize that "AI-first" does not mean "AI-only" -- every operation has a human-accessible path. Add the specific mechanism that makes this paradigm shift concrete: atomic task decomposition. The system does not just "use AI" -- it decomposes cross-repo review feedback into individually addressable work units, dispatches them with cross-repo context that no single-repo AI session could possess, verifies each result against the original concern, and sequences dependent work based on the dependency graph.

**ADR-3: Service-First Architecture**

*Context:* The original design specified a Tauri v2 desktop application. The brainstorming session challenged this with the service-first paradigm (#12, #26, #28).

*Options Considered:*
- **Option A: Desktop app (Tauri-first).** The Tauri application is the product. It runs when opened, stops when closed. Background capabilities are limited to what Tauri's system tray supports.
- **Option B: Service-first.** A persistent Rust daemon is the core runtime. The CLI is the primary developer interface. The Tauri desktop app becomes one frontend among several. An MCP server exposes capabilities to AI agents.
- **Option C: Cloud-first.** A hosted service that monitors repositories and dispatches work. No local installation required.

*Trade-off Analysis:*
- Option A is simplest to build but creates a "Constellation is closed" problem. Cascades that should trigger at 2am do not because nobody has the app open. It also makes the product a desktop app in a world moving toward CLI and API-driven workflows.
- Option B requires building a service architecture from the start, which is more complex. But it enables always-on monitoring, CLI-driven workflows, and agent integration. The Tauri dashboard becomes a rich monitoring interface rather than the sole interaction model.
- Option C removes the local-first advantage. It introduces latency, requires infrastructure, and creates vendor dependency. It also conflicts with the local-first cascade concept (#19) which is one of the breakthrough differentiators.

*Decision:* Option B. Service-first with local execution.

*Rationale:* The brainstorming session identified this as "architecturally foundational" -- the decision that gets exponentially more expensive to reverse later. If built as a Tauri app first, extracting a daemon later means rewriting the entire runtime model. Building as a service first and wrapping a Tauri frontend around it costs the same as building Tauri-first but preserves all future options: CLI, web dashboard, MCP server, CI integration.

*Enhancement to draft:* Make the service-first paradigm shift more concrete by listing the component topology: (1) Rust daemon -- the runtime that holds state, watches repos, and dispatches work, (2) CLI -- the primary developer interface for daily operations, (3) Tauri dashboard -- the rich monitoring interface for complex operations and exploration, (4) MCP server -- the structured interface for AI agent communication. Add the key insight: the daemon must be useful with no UI at all. If you can run `constellation status` and `constellation cascade` from a terminal and get full value, the architecture is right.

---

### Round 3: Red Team vs Blue Team -- Key Differentiators + Executive Summary

**Method Chosen:** Red Team vs Blue Team (#17)

**Why this method:** The Key Differentiators section makes strong claims about market uniqueness. Red Team vs Blue Team subjects each claim to adversarial scrutiny -- the Red Team attacks each differentiator with counterarguments, competitive threats, and feasibility challenges; the Blue Team defends and hardens each claim. This is more rigorous than Comparative Analysis (which would need real competitor data we do not have) and more concrete than Self-Consistency Validation (which checks internal coherence but not external defensibility). The Executive Summary synthesizes everything, so it benefits from having battle-tested differentiators to draw from.

**Execution:**

**Differentiator 1: Cross-repo change operations as first-class entities**

*Red Team Attack:* "GitHub Projects already lets you track issues and PRs across repos. Linear has cross-project tracking. Jira has epic-level multi-repo views. How is this different?"

*Blue Team Defense:* Those tools track *human-created work items* that happen to reference multiple repos. Constellation tracks *change operations* -- emergent entities that arise from a single code change propagating through a dependency graph. The difference: a GitHub Project requires a human to create, link, and update the tracking items. Constellation automatically detects that a submodule pointer bump in repo A will require changes in repos B, C, and D, creates the operation entity, tracks all resulting PRs, and manages the lifecycle without human project management overhead. The unit of tracking is the *cascade itself*, not a human-curated collection of PRs.

*Hardening:* Clarify that "first-class entity" means the operation has a state machine (initiated, analyzing, branching, fixing, reviewing, merging, verifying, completed/failed/rolled-back), appears as a single item in the UI regardless of how many repos/PRs it spans, and carries metadata through every layer. No project management tool does this because they do not understand dependency graphs.

**Differentiator 2: AI agent orchestration across repo boundaries**

*Red Team Attack:* "GitHub Copilot Workspace, Cursor, and Claude Code are all adding multi-file and multi-repo capabilities. By the time Constellation ships, these tools will handle cross-repo work natively."

*Blue Team Defense:* Those tools work *within* a coding session. They can read files from multiple repos if you open them. What they cannot do is: (1) decompose review feedback from 5 PRs across 3 repos into individually addressable work units, (2) understand the dependency ordering between fixes, (3) dispatch fixes in parallel where independent and sequentially where dependent, (4) inject vertical context ("this function is called in 3 repos above you"), or (5) verify that each fix addresses the specific review concern. Constellation is not a coding tool -- it is the *orchestration layer* that makes coding tools effective across repo boundaries. It sits above Copilot, Cursor, and Claude Code, not beside them.

*Hardening:* Reframe from "AI agent orchestration" to "cross-repo AI agent orchestration with task decomposition and verification." The key phrase is "across repo boundaries" -- emphasize that individual repo intelligence is table stakes, but cross-repo coordination is the unsolved problem. Add: Constellation makes existing AI coding tools polyrepo-aware rather than replacing them.

**Differentiator 3: Cascade lifecycle management**

*Red Team Attack:* "Renovate already creates PRs, runs CI, auto-merges when conditions are met, and handles update cascades for dependencies. How is Constellation meaningfully different?"

*Blue Team Defense:* Renovate handles *version bumps for external dependencies* -- it creates a PR that bumps a version number and hopes CI catches problems. It has no concept of: (1) multi-layer cascades where repo A's update requires code changes in repo B which require code changes in repo C, (2) dispatching AI agents to fix breaking changes caused by the cascade, (3) holding a cascade in a waiting state when a middle layer is blocked, then resuming automatically, (4) atomic rollback where a failure at layer 3 reverts layers 1 and 2, or (5) the full review-fix-re-review cycle within a cascade. Renovate's cascade is "bump version, create PR." Constellation's cascade is "detect change, compute impact, create branches, dispatch fixes, process reviews, fix issues, verify fixes, sequence merges, verify completion, or roll back entirely."

*Hardening:* Add the specific lifecycle stages to the differentiator description. The word "lifecycle" is doing heavy lifting -- spell out what it means: detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge sequencing, completion verification, and atomic rollback. No tool manages this full chain.

**Differentiator 4: Service-first, interface-agnostic architecture**

*Red Team Attack:* "Every developer tool claims to be 'API-first' or 'headless.' This is not a differentiator; it is a technical architecture choice."

*Blue Team Defense:* Fair point -- the architecture itself is not a differentiator. What is differentiating is what the architecture *enables*: a polyrepo management system that is always watching, always ready, and accessible from terminal, desktop, or AI agent session. The differentiator is not "we have a daemon" but "your polyrepo is always monitored and managed, even when no human is actively using the tool." Renovate runs on a schedule. Dependabot runs on a schedule. Constellation runs continuously, reacting to events in real time.

*Hardening:* Reframe from architectural description to user benefit: "always-on polyrepo operations" rather than "service-first architecture." The daemon is how; the always-on monitoring and instant response is the what. Keep the technical description but lead with the outcome.

**Differentiator 5: Graduated trust model**

*Red Team Attack:* "This is a feature, not a differentiator. Any tool could add configurable automation levels."

*Blue Team Defense:* Any tool *could*, but none *has*, because none has the operational context to make trust meaningful. Graduated trust requires: (1) a track record of successful operations per cascade path, (2) risk assessment per operation based on graph position and change type, (3) per-path trust levels rather than global settings, and (4) automatic trust revocation on failure. This is not a simple "auto-merge: on/off" toggle -- it is a learned trust model that is specific to each dependency path in the graph, informed by historical data, and revocable. The trust model requires the cascade engine, the operational history, and the risk scoring to be meaningful.

*Hardening:* Connect the graduated trust model to the other differentiators -- it is not a standalone feature but an emergent capability that arises from having the cascade engine, operational history, and risk scoring in place. Emphasize "earned, per-path, revocable" as the three properties that make this more than a toggle.

**Differentiator 6: Proactive intelligence**

*Red Team Attack:* "Proactive intelligence is a roadmap item, not a shipping feature. Claiming it as a differentiator before it exists is premature."

*Blue Team Defense:* Partially valid. However, even MVP-level proactive intelligence (blast radius calculation from the dependency graph, cascade cost estimation from graph depth and CI times) is computable from data the system already collects. The more advanced forms (pattern detection, drift prediction) compound over time. The differentiator is not "we have AI insights" but "the system's intelligence compounds with usage -- it knows more about your polyrepo after 6 months than it did on day one because it learns from every cascade, every failure, every resolution."

*Hardening:* Split proactive intelligence into two tiers: (1) graph-derived intelligence available from day one (blast radius, cascade cost, health scoring, conflict prediction), and (2) learned intelligence that compounds over time (pattern detection, failure prediction, optimization recommendations). Tier 1 is a launch differentiator. Tier 2 is a long-term moat.

**Executive Summary Enhancement:**

The Red Team exercise revealed that the Executive Summary needs to:
1. Lead with the *problem category* (cross-repo coordination) before the product, to establish why this matters
2. Be precise about what "no tool on the market" means -- name the specific capabilities gap, not just claim uniqueness
3. Include the graceful degradation principle -- "AI-first" must not sound like "AI-only"
4. Anchor the unique position in the specific mechanism (lifecycle state machine, task decomposition, always-on monitoring) rather than abstract claims

---

## Enhanced Vision Content

### Executive Summary

Polyrepo architectures fragment information across repository boundaries. Each repo has its own history, CI pipeline, reviews, and state -- and no person or tool holds the complete picture of how they relate, what changed across them, or what will break next. When code changes need to propagate through dependent repositories, developers face a manual coordination problem that scales multiplicatively with the number of layers, the number of review comments, and the number of parallel changes in flight.

Constellation is an autonomous polyrepo operations platform that manages cross-repository change lifecycles through AI agent orchestration and human oversight. Where existing tools stop at dependency visualization, version bumping, or single-repo PR creation, Constellation treats the full cascade lifecycle -- from change detection through impact analysis, fix dispatch, review processing, verification, merge sequencing, and atomic rollback -- as its core product.

Built as a service-first system (persistent Rust daemon + CLI + optional Tauri dashboard + MCP server for AI agents), Constellation provides always-on polyrepo monitoring and instant response to changes. AI agents are the primary operators -- decomposing cross-repo review feedback into individually addressable work units, executing fixes with full dependency-graph context, and verifying each result. Humans provide strategic oversight, judgment calls on ambiguous decisions, and exception handling. Every operation an agent can perform is also accessible to humans through CLI or dashboard; AI-first does not mean AI-only.

The product occupies a position no existing tool addresses: orchestrating AI agents across repository boundaries with cross-repo context, managing multi-repo change operations as first-class entities with their own lifecycle and state machine, and providing always-on supervision of autonomous polyrepo operations. This is not an incremental improvement on dependency bots or graph viewers -- it is a different product category.

---

### Core Vision

#### Problem Statement

Polyrepo architectures provide repository independence, clear ownership boundaries, and fine-grained access control -- but they pay for these benefits with information fragmentation. Each repository becomes an information island: its own commit history, its own CI pipeline, its own review process, its own state. No single person or tool holds the complete picture of how repositories relate to each other, what changed across the system, what is currently in flight, or what will break when a dependency shifts.

This fragmentation is manageable when changes stay within a single repository. It becomes a serious coordination problem when a change in a shared library needs to propagate through dependent repositories. A change touching N dependency layers requires N sequential coordination cycles -- each with its own branch, PR, CI run, review, fix, re-review, and merge -- where each cycle depends on the successful completion of the one before it. A single cross-repo change can generate N layers multiplied by M review comments multiplied by P parallel change tracks, with each dimension multiplying the coordination burden of the others. This is not theoretical -- it is the daily reality for any team maintaining more than a handful of interdependent repositories.

The coordination burden compounds with AI-assisted development, but not for the reason most people assume. The core issue is rate asymmetry: AI coding assistants, automated refactoring tools, and code generation are rapidly increasing the rate at which code changes within individual repositories. But the human bandwidth for coordinating those changes across repository boundaries has not increased at all. The gap between "how fast code changes" and "how fast cross-repo coordination can happen" is widening. AI code reviewers generate structured feedback that AI coding agents need as structured input, but no system bridges that gap -- the human developer becomes a manual switchboard, translating review comments into coding tasks, tracking what is fixed and what is not, managing the combinatorial state across PRs and repos. The developer who should be making architectural decisions instead spends their time as a coordinator between AI systems that cannot talk to each other.

#### Problem Impact

- **Multiplicative coordination cost**: A cross-repo change touching 3 dependency layers with 2 repos per layer can generate 6+ PRs, each with its own review cycle, fix iterations, and CI pipeline. Each additional layer or parallel track multiplies the total coordination work rather than adding to it linearly. What takes 30 minutes for a single PR becomes a multi-hour or multi-day orchestration effort across the full cascade.

- **Partial completion as the most dangerous failure mode**: When step 3 of a 5-step cascade fails, the polyrepo ends up in a half-cascaded state -- some repositories updated, others stale, and the dependency relationships between them inconsistent. This state is worse than having done nothing because it is difficult to diagnose, dangerous to resolve manually, and invisible to tools that only understand per-repo state. There is no "undo" button for a partially completed cascade.

- **The information void**: No tool aggregates cross-repo state into a coherent picture. Developers hold fragments of the system's state in their heads. GitHub holds per-repo state. CI holds per-repo results. The relationships between repositories -- which ones are in sync, which are drifting, which have active operations in flight, which will break if a dependency changes -- exist nowhere except in the mental models of individual developers. This creates bus-factor risk for the entire polyrepo: when the developer who understands the dependency relationships is unavailable, the team cannot confidently make cross-repo changes.

- **Rate asymmetry between change and coordination**: AI tools are accelerating code change velocity within individual repositories. But cross-repo coordination remains a manual, human-bandwidth-limited process. AI reviewers leave structured feedback. AI coders need structured tasks. No system translates between them across repository boundaries. The developer becomes the bottleneck not because they are slow, but because they are the only bridge between AI systems that operate in single-repo silos. The productivity gains AI was supposed to provide are consumed by coordination overhead.

- **Invisible blast radius**: No tool answers the question "if I change this function, which files in which other repositories will need to update?" Developers discover the blast radius through cascading failures after the fact, not through proactive analysis before the change. This leads to either reckless changes (discover breakage later) or excessive caution (avoid changing shared code because the cost is unpredictable).

- **Silent drift accumulation**: Without always-on monitoring, dependency drift accumulates invisibly. Repositories fall behind their dependencies by days or weeks without any alert. The divergence only surfaces when a critical cascade reveals that the gap has grown too wide for a simple pointer bump -- now there are breaking changes, API mismatches, and test failures that have been silently building.

- **Scaling cliff**: Manual cross-repo coordination has a hard scaling limit. What works for 3 repositories with 2 dependency layers breaks down at 10 repositories with 4 layers. What works with one developer orchestrating manually collapses when AI agents generate changes faster than any human can coordinate. Teams hit this cliff suddenly -- everything seems manageable until one more repository or one more dependency layer tips the coordination burden past human capacity.

#### Why Existing Solutions Fall Short

**Monorepo tools** (Turborepo, Nx, Bazel) solve coordination by eliminating repository boundaries entirely -- a non-option for teams that need polyrepo independence for access control, deployment isolation, or organizational autonomy.

**Dependency bots** (Dependabot, Renovate) automate version bumps but have no concept of multi-layer cascade chains, cross-repo code changes, AI-assisted fix dispatch, or lifecycle orchestration beyond "create a PR and hope someone reviews it." Their cascade is "bump version number." The real cascade -- fix breaking changes, process reviews, verify fixes, sequence merges -- is entirely manual.

**Git submodules/subtrees** provide linking mechanisms but no automation, no cascade management, no cross-repo state aggregation, and a notoriously painful developer experience that discourages the frequent updates healthy polyrepos require.

**CI/CD platforms** handle single-repo pipelines but cannot orchestrate multi-repo change operations, sequence cross-repo merges in dependency order, inject cross-repo context into build processes, or manage the lifecycle of a change that spans multiple repositories and pipelines.

**Project management tools** (GitHub Projects, Linear, Jira) track human-created work items that may reference multiple repos, but they have no understanding of dependency graphs, cannot automatically detect that a code change will cascade, and require manual creation and maintenance of cross-repo tracking. They track what humans tell them to track, not what the codebase requires.

**No existing tool** treats cross-repo changes as first-class entities with their own lifecycle state machine, orchestrates AI agents across repository boundaries with dependency-graph context, or provides always-on monitoring and autonomous management of polyrepo operations. The gap is not a missing feature in an existing tool category -- it is an unoccupied product category.

#### Proposed Solution

Constellation reimagines polyrepo management through three paradigm shifts, each representing an architectural decision that shapes everything the product can become:

**1. The Cascade Lifecycle Engine IS the Product**

The dependency graph is a computational substrate, not the user-facing product. Constellation's core is a cascade lifecycle engine that orchestrates the full change lifecycle: detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge sequencing, completion verification -- and atomic rollback when any step fails. A "change operation" spanning multiple repositories and PRs becomes a first-class entity with its own state machine (initiated, analyzing, branching, fixing, reviewing, merging, verifying, completed, failed, rolled-back), visible as a single trackable item regardless of how many repos it touches.

This is not a visualization tool with automation bolted on. It is an automation engine with optional visualization. The cascade engine must work headless -- through CLI, in a CI pipeline, or driven entirely by AI agents -- without any graphical interface. If the engine requires a GUI to function, the architecture is wrong. The graph serves the cascade engine by computing paths, blast radius, and merge ordering. The cascade engine does not serve the graph.

**2. AI Agents as Primary Operators, Humans as Supervisors**

Constellation is designed for AI agents with human oversight, not for humans with optional AI assistance. This is a deliberate bet on where software development is heading -- and a graceful degradation guarantee that every operation an agent can perform is also accessible to humans through CLI or dashboard.

The specific mechanism that makes this paradigm shift concrete is atomic task decomposition with cross-repo context injection. Constellation decomposes cross-repo review feedback into individually addressable work units. It dispatches each unit to an AI coding agent with context that no single-repo session could possess: "you are changing `auth_module.verify()` -- here is how it is called in 3 upstream repositories across 7 call sites; your change must remain compatible with all of them." It verifies each fix addresses the original review concern. It sequences dependent work based on the dependency graph -- independent fixes run in parallel, dependent fixes run in order.

The human's role shifts from "orchestrate 100 tasks across 5 repos" to "make 5-10 judgment calls per day" on decisions that genuinely require human insight: architectural trade-offs, ambiguous review feedback, risk acceptance for novel changes. Constellation does not replace human judgment -- it eliminates the coordination work that buries human judgment under mechanical overhead.

**3. Service-First, Interface-Agnostic Architecture**

A persistent Rust daemon is the core runtime -- always watching repositories, always ready to detect changes and dispatch cascades. This is not an application you open and close; it is infrastructure that runs continuously.

The component topology:
- **Rust daemon** -- the runtime that holds state, watches repositories for changes, computes cascade paths, dispatches agent work, and manages operation lifecycles. Useful with no UI at all.
- **CLI** -- the primary developer interface for daily operations. `constellation status` shows what is in progress, what completed, and what needs attention. `constellation cascade` triggers operations. `constellation approve` handles judgment calls. Developers live in the terminal; Constellation meets them there.
- **Tauri desktop dashboard** -- the rich monitoring interface for complex operations, graph exploration, and the Mission Control view (In Progress / Completed / Queued). Where you go to see the big picture, not where you live day-to-day.
- **MCP server** -- the structured interface for AI agent communication. Agents invoke Constellation capabilities through typed tools, receive structured responses, and participate in the orchestration loop as first-class participants.

The key architectural test: if `constellation status` and `constellation cascade` provide full value from a terminal with no GUI running, the architecture is right. The daemon must be useful independently. Every interface built on top inherits its capabilities rather than implementing its own.

#### Key Differentiators

1. **Cross-repo change operations as first-class entities** -- No existing tool models a change propagating through a dependency graph as a single trackable operation with its own lifecycle state machine. GitHub Projects track human-curated work items. Constellation automatically detects, creates, and manages change operations that arise from code changes, carrying metadata and context through every dependency layer without human project management overhead.

2. **Cross-repo AI agent orchestration with task decomposition** -- No existing tool decomposes cross-repo review feedback into individually addressable work units, dispatches them to AI coding agents with dependency-graph context unavailable to any single-repo session, verifies each result against the original concern, and sequences dependent work based on the cascade graph. Constellation sits above AI coding tools (Copilot, Cursor, Claude Code), making them effective across repository boundaries rather than replacing them.

3. **Full cascade lifecycle management** -- Beyond creating PRs or bumping versions, Constellation manages the complete chain: detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge sequencing, completion verification, and atomic rollback. Cascades can enter holding patterns when blocked, resume automatically when unblocked, and roll back entirely (closing all PRs, deleting all branches) when a step fails irrecoverably. No tool manages this full chain.

4. **Always-on polyrepo operations** -- The persistent daemon provides continuous monitoring and instant response to repository changes. Unlike scheduled tools (Dependabot, Renovate) that run periodically, Constellation reacts to events in real time -- a merge triggers cascade analysis within seconds, not on the next scheduled run. The polyrepo is always managed, even when no human is actively using the tool.

5. **Graduated trust model with earned, per-path, revocable autonomy** -- Automation autonomy is not a global toggle but a per-cascade-path trust level earned through successful track record. A path with 20 successful cascades earns higher autonomy than a new path. Trust is specific to each dependency path in the graph, informed by historical data (success rate, failure patterns, change complexity), and automatically revocable -- a single failure drops a path back to human-approval-required. This requires the cascade engine, operational history, and risk scoring to be meaningful, making it difficult to replicate as a bolt-on feature.

6. **Compounding proactive intelligence** -- Two tiers of intelligence: (1) graph-derived intelligence available from day one -- blast radius forecasting, cascade cost estimation, conflict prediction, health scoring -- computed from the dependency graph and current system state; and (2) learned intelligence that compounds over time -- pattern detection across cascade history, failure prediction per dependency path, optimization recommendations based on bottleneck analysis. The system knows more about your polyrepo after 6 months than it did on day one because it learns from every cascade, every failure, and every resolution.
