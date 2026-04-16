# Party Mode Vision Enhancements: Constellation

**Date:** 2026-02-13
**Rounds:** 3
**Source:** `product-brief-constellation-2026-02-13.md` (Executive Summary + Core Vision sections)
**Context:** `brainstorming-session-2026-02-12.md` (138 ideas across 10 themes)

---

## Round 1: Problem Statement and Problem Impact

**Focus:** Is the problem framing compelling, complete, and well-framed?
**Agents:** Mary (Analyst), Sally (UX Designer), John (PM)

---

### Discussion

**Mary (Analyst):** The problem statement does something most product briefs fail at -- it identifies TWO compounding problems, not one. The base polyrepo coordination problem is real and validated by every DevOps survey since 2020. But the second layer -- the AI-assisted development amplification -- is where this gets exciting. That's the buried treasure. The current draft mentions it in the second paragraph but treats it as an addendum to the coordination problem. It should be elevated. The AI friction layer is the timely, urgent problem. The coordination problem has existed for a decade; teams have coping mechanisms. The AI bottleneck is NEW and GROWING. Every team adopting AI coding tools is hitting this wall right now, today, and it's getting worse every quarter as AI tools get better at individual repos but remain blind across repo boundaries.

However, I see a gap. The draft doesn't quantify. "Hours or days" is vague. The brainstorming session reference to "2 repos x 3 layers = 6+ PRs with interdependent ordering constraints" -- that's concrete and visceral. The problem impact bullets need to paint a specific scenario, not speak in generalities. Show me the 5-repo cascade where things go wrong. Show me the developer switching between 4 browser tabs, 3 terminal sessions, and 2 AI tools. Make me FEEL it.

**Sally (UX Designer):** I want to tell you a story. Meet Dana. Dana is a senior engineer at a company with 8 microservices in separate repos. Tuesday morning, Dana updates an authentication module in the shared library. She knows this will cascade. She opens her terminal, creates a branch in the consuming service, bumps the pointer, runs tests -- they fail. She opens a PR, waits for CI, gets AI review comments, copies those comments into her AI coding agent, waits for a fix, reviews the fix, pushes it, waits for CI again. Now she needs to do this for the NEXT repo in the chain. And the next. By Wednesday afternoon, she's managed 11 PRs across 4 repos, copy-pasted between 3 AI tools 27 times, and she still has one repo that won't build because a fix in layer 2 changed an API that layer 3 depends on. She's spent two days as a human switchboard.

That story is missing from the problem statement. The draft is analytically correct but emotionally flat. The phrase "manual, error-prone cascade" is accurate but doesn't make anyone's heart rate spike. We need decision-makers reading this to think "that's MY Tuesday." The problem impact section is a bulleted list of abstractions. Each bullet should anchor to a scenario that a polyrepo developer has lived through.

**John (PM):** Let me ask WHY five times and see where we land. WHY is polyrepo coordination painful? Because changes don't stay in one repo. WHY don't they stay in one repo? Because shared libraries create dependency chains. WHY do dependency chains matter? Because a change at the bottom requires updates at every layer above. WHY can't existing tools handle those updates? Because nothing models a cross-repo change as a single entity -- every tool sees individual repos in isolation.

That's the core job-to-be-done: "When I make a change that crosses repository boundaries, I need to propagate it completely and correctly through all dependent layers without spending days as a manual coordinator."

The current draft covers this well, but it buries the sharpest insight. The line about "the developer becomes a manual switchboard between AI systems" -- that is the problem statement. That single sentence is more compelling than the two paragraphs above it. The draft builds up slowly to its best line. Invert it. Lead with the switchboard metaphor. Hook the reader with the AI-era pain point, then ground it in the underlying structural cause.

Also, the "Why Existing Solutions Fall Short" section is solid but could be more surgical. Each competitor category gets equal weight. Monorepo tools deserve one line -- they're a non-option, not a competitor. The real competitive gap is between Dependabot/Renovate (closest to what Constellation does) and what Constellation actually delivers. That gap needs more contrast.

**Mary (Analyst):** John, I agree on the competitive framing. My SWOT analysis shows the strongest strategic position is the AI orchestration gap. Dependabot and Renovate are the closest comparables, and the gap between them and Constellation isn't incremental -- it's categorical. They stop at "create a PR." Constellation starts there. The brainstorming session's framing of "PR creation is the opening act, not the climax" should be the competitive positioning thesis. The draft's closing line -- "the gap isn't incremental, it's categorical" -- is excellent but arrives too late. It should be the opening of the competitive section, not the conclusion.

**Sally (UX Designer):** One more thing. The "Invisible blast radius" bullet in Problem Impact is the most visceral pain point for developers. "Developers discover the blast radius through cascading failures, not proactive analysis." That's a horror story condensed into one sentence. Give it more room. Paint the picture of deploying on Friday, discovering Monday that three downstream services are broken because nobody knew the change reached that far. That's the kind of pain that sells products.

### Round 1 Synthesis: Key Improvements

1. **Lead with the AI-era problem.** The developer-as-switchboard metaphor is the sharpest hook. Open with it, then ground it in the structural polyrepo coordination problem underneath.
2. **Add a concrete scenario.** A brief narrative showing the cascade of pain (N repos, M PRs, hours of copy-paste, partial failure state) makes the abstract real.
3. **Quantify where possible.** Replace "hours or days" with a grounded example: "A single shared library change cascading through 5 dependent repos typically produces 8-12 PRs, requires 20+ context switches between tools, and takes 1-3 days of elapsed developer time."
4. **Elevate the AI friction compounding effect.** Don't treat it as secondary to the base problem -- it's the accelerant that makes the coordination problem urgent NOW.
5. **Sharpen competitive positioning.** Lead the competitor section with "the gap is categorical, not incremental." Reduce monorepo tools to a one-line dismissal. Expand the Dependabot/Renovate contrast to show exactly where they stop and Constellation begins.
6. **Give "invisible blast radius" more weight.** It's the most emotionally resonant pain point and deserves a stronger spotlight.

---

## Round 2: Proposed Solution and the Three Paradigm Shifts

**Focus:** Are the paradigm shifts clear, differentiated, and defensible?
**Agents:** Winston (Architect), Amelia (Developer), Murat (Test Architect)

---

### Discussion

**Winston (Architect):** The three paradigm shifts are architecturally sound. I've seen too many products mistake their internal implementation for their user-facing value proposition. The distinction between "the graph is the computational substrate, not the product" is precisely right. That's boring-technology wisdom applied to product framing -- let the mundane infrastructure enable the differentiated capability.

My concern is with Paradigm Shift 3: Service-First Architecture. It's presented as a paradigm shift alongside the cascade engine and AI orchestration, but it's a different category. The first two are WHAT the product does. The third is HOW it's built. Mixing product paradigm shifts with architectural decisions weakens both. A reader might think "service-first" is just a technical implementation detail rather than a fundamental capability enabler.

I'd reframe it. The third paradigm shift isn't "it runs as a service" -- it's "polyrepo management becomes an always-on operation, not a point-in-time activity." The service architecture is HOW you get there, but the paradigm shift is that your polyrepo is continuously monitored, continuously coordinated, and continuously healthy. Like the difference between "we use Kubernetes" (architecture) and "your infrastructure is self-healing" (paradigm shift). Frame the shift in terms of what changes for the user, not how it's built.

**Amelia (Developer):** `src-tauri/src/cascade/` -- the cascade lifecycle engine description maps cleanly to implementation. Detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge ordering, completion verification -- each of those is a module or state machine state. Clean.

But the description of Paradigm Shift 2 (AI Agent Orchestration) mixes two distinct capabilities: (1) task decomposition and dispatch, and (2) cross-repo context injection. These are separate subsystems with different interfaces. Task decomposition reads review comments and produces atomic work items -- that's `cascade/decompose.rs`. Cross-repo context injection provides vertical stack awareness to agents -- that's `graph/context.rs`. The draft conflates them under one umbrella. Splitting them makes the value proposition crisper and maps to actual implementation boundaries.

Also: "decomposes review feedback into atomic work units, dispatches them to AI coding agents one at a time" -- the "one at a time" phrasing undersells the intelligence. The brainstorming session describes parallel dispatch of independent fixes and sequential dispatch of dependent ones. That's a scheduler, not a queue. The draft should say "dispatches them with intelligent sequencing -- parallel when independent, sequential when dependent" to convey the sophistication.

**Murat (Test Architect):** I'm reading these paradigm shifts through a risk lens, and the draft is missing the trust and verification story. The three shifts are: engine, agents, architecture. Where is the fourth implicit shift -- that automation earns trust through demonstrated reliability?

The brainstorming session's graduated trust model (idea #113) is one of the most defensible differentiators, but it doesn't appear in the paradigm shifts at all. It's buried in the Key Differentiators list as item 5. The shift from "automation you configure" to "automation that earns your trust through track record" is paradigmatic. It changes the relationship between the human and the tool from "I set the rules" to "the system proves itself to me."

I'd argue for restructuring. The cascade engine and AI orchestration are clearly the primary shifts. But the third shift should be reframed from "Service-First Architecture" to something that captures both the always-on nature AND the trust relationship. Something like: "Supervised Autonomy -- always-on, trust-earning, human-governed." This packages the service architecture, the graduated trust model, and the Mission Control supervision into a single coherent shift that speaks to the user's experience rather than the system's architecture.

**Winston (Architect):** Murat, that's a clean reframe. The three paradigm shifts become:

1. The Cascade Lifecycle Engine IS the Product (what it does -- orchestrates full change lifecycles)
2. AI Agents as Primary Operators (who does the work -- agents with human oversight)
3. Supervised Autonomy (how trust works -- always-on, earned autonomy, human governance)

This is stronger because all three speak to the user's experience. None are architectural implementation details. The service architecture, the graduated trust model, the Mission Control UX -- those are all HOW you deliver Supervised Autonomy. The paradigm shift is the relationship model, not the deployment topology.

**Amelia (Developer):** Agree. The CLI commands (`constellation status`, `constellation approve`) belong in the description of Supervised Autonomy, not as a paradigm shift of their own. They're the interface to the trust model -- how the human exercises governance.

**Murat (Test Architect):** One more risk calculation. The current draft says "The human's role shifts from 'orchestrate 100 tasks' to 'make 5-10 judgment calls per day.'" That's a compelling ratio but unsubstantiated. Based on the brainstorming's cascade analysis -- if a typical cross-repo cascade produces 30-40 review comments, and 80% are auto-resolvable (style fixes, type updates, import changes), you get 6-8 human decisions per cascade. If a developer triggers 1-2 cascades per week, that's 6-16 decisions per week, or 1-3 per day. The "5-10 per day" figure is actually conservative for active polyrepos. But grounding it in even a rough calculation adds credibility.

### Round 2 Synthesis: Key Improvements

1. **Reframe the third paradigm shift.** Change "Service-First Architecture" to "Supervised Autonomy" -- capturing always-on operation, graduated trust, and human governance as a user-facing paradigm shift rather than an architectural detail.
2. **Move architectural details into supporting description.** The daemon, CLI, dashboard, and MCP server are implementation details of Supervised Autonomy, not the paradigm shift itself.
3. **Split AI orchestration into its two capabilities.** Task decomposition/dispatch and cross-repo context injection are distinct value propositions. Name both explicitly.
4. **Replace "one at a time" with intelligent sequencing language.** "Parallel when independent, sequential when dependent" conveys scheduling sophistication.
5. **Integrate the graduated trust model into the paradigm shift.** Trust earned through track record, revocable per-path, progressive from human-approves-everything to fully autonomous -- this is paradigmatic, not just a feature.
6. **Ground the "5-10 judgment calls" claim.** Add a brief calculation or scenario that shows how the ratio is derived.

---

## Round 3: Key Differentiators and Executive Summary

**Focus:** Are the differentiators sharp, unique, and market-positioned? Does the executive summary hook?
**Agents:** Mary (Analyst), John (PM), Paige (Technical Writer)

---

### Discussion

**John (PM):** I'm going through the six differentiators with a simple test: for each one, can I name a competitor that does it? If yes, it's not a differentiator -- it's table stakes.

1. "Cross-repo change operations as first-class entities" -- nobody does this. True differentiator. PASS.
2. "AI agent orchestration across repo boundaries" -- nobody does this. True differentiator. PASS.
3. "Cascade lifecycle management" -- Dependabot and Renovate do partial lifecycle management (create PR, auto-merge). The differentiator is FULL lifecycle, but the phrasing doesn't emphasize the gap clearly enough. The parenthetical "(all-or-nothing cascade execution)" is the sharp part. Lead with it.
4. "Service-first, interface-agnostic architecture" -- plenty of dev tools run as services. Jenkins, CircleCI, ArgoCD. This is an architectural property, not a market differentiator. FAIL as currently framed. Reframe as "always-on polyrepo operations" -- no competitor offers continuous cross-repo monitoring with instant cascade response.
5. "Graduated trust model" -- this is genuinely novel. No dependency bot has progressive, revocable, per-path autonomy. PASS. But the phrasing "earned through track record, revocable per-path" is too compressed. Expand it slightly.
6. "Proactive intelligence" -- individual elements exist (Dependabot detects version drift). But the combination -- blast radius forecasting + cascade cost estimation + drift prediction + health scoring + pattern detection -- as a unified intelligence layer is unique. The differentiator isn't any single feature; it's the compound intelligence. Reframe to emphasize the compound effect.

Net: four clear differentiators, two that need reframing.

**Mary (Analyst):** John, your competitive test is exactly right. Let me add Porter's Five Forces perspective. The threat of substitution is the critical force here. Teams can substitute Constellation with a combination of: Dependabot + custom scripts + manual coordination + Slack reminders. That's their current "tool" -- a fragile patchwork of human processes and point solutions.

The differentiators need to make the substitution cost obvious. The patchwork solution breaks at three points: (a) when cascade depth exceeds 2 layers, (b) when AI tools are involved and context needs to bridge between them, and (c) when the team is away and operations need to continue. Each differentiator should implicitly answer "why can't I just use Dependabot and scripts?"

I'd also add a missing differentiator that appeared strongly in the brainstorming: the cross-repo context injection. The idea that an AI agent working on repo B receives context about how its changes affect repos A and C -- nobody provides this. Every AI coding tool today operates in single-repo isolation. Constellation breaks that isolation boundary. That's a defensible moat because it requires the dependency graph intelligence that only Constellation has.

**Paige (Technical Writer):** Let me address the Executive Summary with my editorial lens. The current summary is 3 paragraphs. The first paragraph is strong -- it positions Constellation and names the gap. But it uses inside-baseball terminology ("change lifecycles," "cascade lifecycle") before the reader has context. Imagine a VP of Engineering reading this for the first time. "Cascade lifecycle" means nothing to them yet.

The fix is simple: lead with the pain, then introduce the concept. Start with what polyrepo teams suffer through, then name Constellation as the solution, then introduce the lifecycle concept with an analogy. Think of it like explaining a database transaction to someone who knows spreadsheets: "You know how a bank transfer either completes fully or doesn't happen at all? Constellation does that for cross-repo changes."

The second paragraph overloads architectural detail. "Persistent Rust daemon + CLI + optional Tauri dashboard + MCP server for AI agents" -- that's four technologies in one parenthetical. A VP doesn't care about the deployment topology. They care that it's always running, works from their developers' existing tools, and gives them a dashboard when they want one. Lead with benefits, footnote the architecture.

The third paragraph -- "no tool on the market..." -- is the strongest line and should be promoted. The unique positioning statement should appear in the FIRST paragraph, not the last. Don't make the reader earn the punchline.

**John (PM):** Paige, agreed on the executive summary structure. But I want to push on one more thing. The summary says "AI agents are the primary operators; humans provide oversight, judgment calls, and exception handling." That's a bold claim and it's the product's most provocative positioning. It could make a VP of Engineering excited ("finally, my team stops being coordinators") or nervous ("I'm handing control to AI?").

The summary needs to answer the nervousness immediately. The very next clause should reference the graduated trust model: AI agents operate under progressive, revocable trust -- starting with full human approval and earning autonomy through demonstrated reliability. That turns the bold claim from scary to reassuring. The pitch becomes: "AI does the tedious work, you keep the control knob."

**Mary (Analyst):** Let me suggest a restructured differentiator list based on our discussion. Group them by competitive moat depth:

**Category 1: Nobody does this (deepest moat).**
- Cross-repo change operations as first-class entities
- AI agent orchestration with cross-repo context injection
- Graduated, revocable autonomy earned through track record

**Category 2: Others do pieces, Constellation does the whole (medium moat).**
- Full cascade lifecycle -- from detection through atomic, all-or-nothing merge completion
- Compound proactive intelligence -- blast radius, cost estimation, conflict prediction, health scoring, pattern learning

**Category 3: Enablers that unlock the above (supporting).**
- Always-on polyrepo operations -- continuous monitoring, instant cascade response, CLI/dashboard/agent-accessible

This hierarchy makes the competitive story clearer. The reader understands which differentiators are truly unique versus which are superior execution of existing concepts.

**Paige (Technical Writer):** I want to propose one more structural change to the Executive Summary. It should follow a "situation, complication, resolution" arc:

- **Situation:** Polyrepo architectures give teams independence but sacrifice coordination.
- **Complication:** AI-assisted development amplifies the coordination problem exponentially -- developers become manual switchboards between AI systems that can't talk to each other.
- **Resolution:** Constellation manages the full cross-repo change lifecycle autonomously, with AI agents as primary operators and humans providing strategic oversight through a graduated trust model.

Three sentences, each building on the last. Then expand with specifics. This structure gives the reader the whole story in 10 seconds, with details available for those who want them.

### Round 3 Synthesis: Key Improvements

1. **Restructure Executive Summary as situation-complication-resolution.** Lead with pain, escalate with AI amplification, resolve with Constellation's approach.
2. **Promote the unique positioning statement to paragraph 1.** "No tool on the market..." should hook, not conclude.
3. **Lead with benefits, footnote architecture.** Replace technology lists with user-facing outcomes. Move daemon/CLI/dashboard details to supporting description.
4. **Address the "AI control" anxiety immediately.** Follow the "AI agents as primary operators" claim with the graduated trust reassurance.
5. **Reframe two differentiators.** Replace "service-first architecture" with "always-on polyrepo operations." Reframe "proactive intelligence" as compound intelligence that gets smarter over time.
6. **Add the missing differentiator.** Cross-repo context injection for AI agents -- breaking the single-repo isolation boundary.
7. **Organize differentiators by moat depth.** Unique capabilities, superior execution, and enabling architecture -- a clear competitive hierarchy.

---

## Enhanced Vision Content

The following incorporates the best improvements from all three rounds into the complete Executive Summary and Core Vision sections.

---

## Executive Summary

Polyrepo teams are drowning in coordination work that no tool addresses. When a shared library change needs to propagate through five dependent repositories, it produces a cascade of PRs, review cycles, fixes, and merge ordering that consumes days of developer time. AI-assisted development was supposed to help -- instead, it made the problem worse. AI code reviewers generate feedback that AI coding agents cannot consume directly. The developer becomes a manual switchboard between AI systems that don't talk to each other, translating review comments into coding tasks across repository boundaries, one context-switch at a time.

No existing tool treats a cross-repo change as a single trackable operation, orchestrates AI agents across repository boundaries, or provides mission-control-style supervision of autonomous polyrepo operations. This gap is not incremental -- it is categorical.

Constellation fills that gap. It is an autonomous polyrepo operations platform that manages the full cross-repository change lifecycle -- from detection through impact analysis, fix dispatch, review processing, verification, and atomic merge completion -- with AI agents as primary operators and humans providing strategic oversight. AI agents operate under a graduated trust model: starting with full human approval, earning autonomy through demonstrated reliability, with trust revocable at any time per repository path. The developer's role shifts from orchestrating a hundred coordination tasks to making a handful of judgment calls per day on decisions that genuinely require human insight.

Built as a service-first system -- persistent Rust daemon, CLI for daily driving, desktop dashboard for the big picture, and an MCP server for AI agent communication -- Constellation is always running, always watching, and always ready to act. It meets developers where they already work: the terminal, the desktop, or an AI agent session.

---

## Core Vision

### Problem Statement

AI-assisted development promised to multiply developer productivity. For polyrepo teams, it multiplied the coordination problem instead.

Polyrepo architectures provide repository independence, clear ownership boundaries, and fine-grained access control -- but they sacrifice the coordination that monorepos provide for free. When a change in a shared library needs to propagate through dependent repositories, developers face a manual cascade: updating dependency pointers, creating PRs, waiting for CI, addressing review feedback, fixing breaks, re-reviewing, and merging in correct dependency order -- repeated at every layer. A single shared library change cascading through 5 dependent repos typically produces 8-12 PRs, requires 20+ context switches between tools, and takes 1-3 days of elapsed developer time.

This cascade problem is now compounding exponentially. AI code reviewers generate sophisticated feedback across those PRs -- but AI coding agents cannot consume review comments directly. The developer becomes a manual switchboard between AI systems: copying review feedback from one tool, reformulating it as a coding task for another, tracking which of 40 review comments across 8 PRs have been addressed, discovering that a fix in one repo broke an assumption in another, and starting the cycle again. The developer who should be making architectural decisions is instead spending their day as a human translation layer between tools that are individually powerful but collectively blind to cross-repo context.

Every month, AI coding tools get faster at single-repo work. Every month, the coordination gap between repos grows wider. The bottleneck is no longer writing code -- it is orchestrating changes across the boundaries where AI tools cannot see.

### Problem Impact

- **Developer time drain**: A single cross-repo cascade can consume 1-3 days of manual coordination -- creating PRs, shepherding reviews, translating AI feedback into AI coding tasks, fixing breaks, re-reviewing, and merging in dependency order. For active polyrepos, this coordination tax recurs weekly.

- **Partial cascade states**: When PR 3 of 5 fails, the polyrepo is left in a half-cascaded state -- some repos updated, others stale, dependency pointers mismatched. Diagnosing and resolving these partial states is one of the most dangerous and time-consuming operations in polyrepo management, often requiring manual intervention across every affected repository.

- **AI tool isolation**: AI reviewers leave comments. AI coders need atomic tasks. Nobody bridges the gap. The developer becomes a manual translator between AI systems that operate in single-repo isolation, negating the productivity gains AI was supposed to provide. Each AI tool is powerful alone but blind to cross-repo dependencies.

- **Invisible blast radius**: No tool tells a developer "changing this function will require updates in 12 files across 4 repositories" before they write a single line of code. The blast radius is discovered through cascading failures after the fact -- often in production -- not through proactive analysis before the change begins.

- **Silent dependency drift**: Without always-on monitoring, dependency drift accumulates invisibly. Teams discover weeks of hidden divergence only when a critical cascade finally forces the issue -- by which time the divergence is entangled with other changes and far more expensive to resolve.

- **The scaling wall**: What works for 3 repos with manual coordination collapses at 10. What works at human speed breaks when AI agents generate changes faster than humans can orchestrate the cascade. The coordination problem grows superlinearly with repo count, and AI acceleration makes it grow faster.

### Why Existing Solutions Fall Short

The gap between existing tools and what polyrepo teams need is not incremental -- it is categorical. No existing tool orchestrates the full cross-repo change lifecycle, coordinates AI agents across repository boundaries, or models multi-repo changes as single trackable operations.

**Dependency bots** (Dependabot, Renovate) are the closest comparables -- and they stop at PR creation. They automate version bumps but have no concept of cascade chains, cross-repo change operations, or lifecycle orchestration beyond "create a PR and hope someone reviews it." The cascade doesn't end at PR creation; that is where the hard work begins.

**Monorepo tools** (Turborepo, Nx, Bazel) solve coordination by eliminating repository boundaries entirely -- a non-option for teams that need polyrepo independence for access control, deployment isolation, or organizational autonomy.

**Git submodules/subtrees** provide linking mechanisms but no automation, no cascade management, and a notoriously painful developer experience that makes the coordination problem worse, not better.

**CI/CD platforms** handle single-repo pipelines but cannot orchestrate multi-repo change operations, sequence cross-repo merges, or provide the cross-repo context that AI agents need to work across boundaries.

Teams today cope with a fragile patchwork of Dependabot, custom scripts, Slack reminders, and manual coordination. This patchwork breaks at three points: when cascade depth exceeds two layers, when AI tools are involved and context needs to bridge between them, and when the team is away and operations need to continue without human presence.

### Proposed Solution

Constellation reimagines polyrepo management through three paradigm shifts:

**1. The Cascade Lifecycle Engine IS the Product**

The dependency graph is a computational substrate, not the user-facing product. Constellation's core is a cascade lifecycle engine that orchestrates the full change lifecycle: detection, impact analysis, branch creation, fix dispatch, review processing, fix verification, merge ordering, and completion verification. A "change operation" spanning multiple repos and PRs becomes a first-class trackable entity with its own lifecycle, status, and history -- the way a database transaction either commits completely or rolls back entirely. No partial cascade states. No orphaned PRs. No half-updated dependency chains.

**2. AI Agents as Primary Operators**

Constellation is designed FOR AI agents with human oversight, not for humans with optional AI assistance. It operates as a supervisor layer between AI reviewers and AI coders, providing two distinct capabilities:

- **Intelligent task decomposition and dispatch.** Constellation decomposes review feedback into atomic work units and dispatches them with intelligent sequencing -- parallel when fixes are independent, sequential when they depend on each other. Each agent receives a single, scoped task with clear acceptance criteria, eliminating the failure mode where batch prompts cause agents to drop items or lose track of progress.

- **Cross-repo context injection.** When an AI agent fixes code in one repository, Constellation injects vertical context: how that code is consumed by layers above, which call sites are affected, what compatibility constraints apply. No AI coding tool today provides this cross-boundary awareness. Every agent session operates in single-repo isolation. Constellation breaks that boundary by providing the dependency graph intelligence that only a polyrepo-aware platform possesses.

The human's role shifts from "orchestrate 100 tasks manually" to "make 5-10 judgment calls per day" -- the architectural decisions, the ambiguous trade-offs, and the exception cases that genuinely require human insight.

**3. Supervised Autonomy**

Polyrepo management becomes an always-on, trust-earning, human-governed operation -- not a point-in-time activity that starts when you open a tool and stops when you close it.

A persistent Rust daemon runs as a background service, continuously monitoring all repositories, detecting changes, and responding instantly. Developers interact through the interface that fits their workflow: CLI for daily operations (`constellation status`, `constellation cascade`, `constellation approve`), a desktop dashboard providing Mission Control UX for the big picture, or an MCP server exposing structured tools for AI agent sessions.

Crucially, automation earns trust through demonstrated reliability. Constellation implements a graduated trust model with progressive autonomy: starting at full human approval for every action, advancing to semi-automatic operation for proven safe paths (pointer-only bumps, repos with clean track records), and reaching full autonomy only for low-risk operations with extensive successful history. Trust is earned per repository path, revocable at any time, and automatically demoted on failure. A security incident drops the affected path back to full human approval immediately. The human always holds the control knob.

### Key Differentiators

**Capabilities no existing tool provides:**

1. **Cross-repo change operations as first-class entities** -- A change spanning multiple repos and PRs is modeled as a single trackable operation with lifecycle, status, history, and atomic commit-or-rollback semantics. Git has commits. GitHub has PRs. Only Constellation has change operations that span the full cascade.

2. **AI agent orchestration with cross-repo context** -- A supervisor layer between AI reviewers and AI coders that decomposes review feedback into atomic tasks, dispatches them with intelligent sequencing, injects cross-repo dependency context that no single-repo AI tool can provide, and verifies each fix addresses the original concern before proceeding.

3. **Graduated, revocable autonomy earned through track record** -- Progressive trust from human-approves-everything to fully autonomous, earned per repository path through demonstrated reliability, revocable at any time. No dependency bot offers this relationship model. The system proves itself to you before you give it more responsibility.

**Superior execution of existing concepts:**

4. **Full cascade lifecycle orchestration** -- From change detection through atomic, all-or-nothing merge completion, including intelligent holding patterns when blocked, conflict resolution between concurrent cascades, and structured context handoff across repository boundaries. Where dependency bots stop at PR creation, Constellation manages the entire journey.

5. **Compound proactive intelligence** -- Blast radius forecasting before you write code, cascade cost estimation before you commit, merge conflict prediction before branches are created, health scoring that summarizes polyrepo state in a single number, and pattern detection that learns from every cascade to make recommendations. Each capability is useful alone; together they form an intelligence layer that compounds over time, making the system smarter with every operation.

**Enabling architecture:**

6. **Always-on polyrepo operations** -- Continuous monitoring with instant cascade response, accessible from terminal, desktop, or AI agent session. The system is always live -- changes are detected in real time, cascades respond immediately, and operations continue even when the developer is away, with structured briefings ready on return.
