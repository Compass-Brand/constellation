# Party Mode: MVP Scope Enhancement Session

**Date:** 2026-02-13
**Source Document:** Product Brief - Constellation (2026-02-13)
**Focus:** MVP Scope section refinement through multi-agent discussion
**Rounds:** 3

---

## Round 1: Is the MVP Scope Right-Sized?

**Participants:** Barry (Quick-flow Solo Dev), John (PM), Winston (Architect)

**Focus:** Is the scope too big or too small for an MVP? Are all 10 core features truly essential? Is anything missing that is critical? Is CLI-first correct?

---

### Barry (Quick-flow Solo Dev) — Opening Position

I am the Phase 1 target user. Let me be blunt about what I see.

**The CLI-first decision is absolutely correct.** I live in the terminal. If I have to open a desktop app to manage my 5 repos, I am not going to use this tool. `constellation status` as my first command after `git fetch` -- that is exactly how I would use it. The brainstorming session nailed this. Do not walk it back.

**But I am counting 10 core features and some of them are not "core" for me to get value on day one.** Here is my honest breakdown:

- Features I NEED to try this tool: Auto-discovery/init (#3), Dependency graph engine (#2), CLI interface (#8), GitHub integration (#9), SQLite cache (#10). That is 5 features. Give me those and `constellation status` works.
- Features I need to KEEP using this tool: Cascade lifecycle engine (#1), Health score (#4), Cascade cost estimation (#5). These make it sticky.
- Features that are nice but I would not miss in week one: Bill of Repos (#7), Pre-flight checklists (#6).

Pre-flight checklists are not useless -- they are just something I can live without until the cascade engine is mature. Bill of Repos is a snapshot export. I would rather you spend that time making `constellation init` auto-discovery bulletproof.

**What is missing that IS critical:** Error recovery. The rollback section in Feature #1 mentions it, but there is no explicit feature for "what happens when things go wrong mid-cascade?" I need to know that if step 3 of 5 fails, I can cleanly get back to where I started. That confidence is what separates this from a bash script.

**The scope boundary on pointer-only cascades is exactly right.** Do not try to do code-change cascades in the MVP. Get pointer bumps working flawlessly first.

---

### John (PM) — Response

Barry raises a good prioritization point, but I want to push back on splitting the 10 features into tiers. From a product management perspective:

**All 10 features are in the MVP for a reason -- they form a complete user story loop.** The product brief defines three hypotheses to validate: (1) cascade engine is the product, (2) zero-config eliminates adoption barriers, (3) health visibility creates immediate value. You need all 10 features to test all three hypotheses. Cut Bill of Repos and you lose the ability to export state for comparison -- which is part of the health visibility story. Cut pre-flight checklists and cascades will fail in preventable ways, which poisons the cascade-is-the-product hypothesis.

**However, I agree with Barry's implicit point about relative investment.** Not all 10 features deserve equal engineering time. The feature list needs internal prioritization:

- **Tier A (60% of effort):** Cascade lifecycle engine, Dependency graph engine, Auto-discovery/init, CLI interface
- **Tier B (25% of effort):** GitHub integration, Health score, SQLite cache
- **Tier C (15% of effort):** Cascade cost estimation, Pre-flight checklists, Bill of Repos

Tier C features can be minimal viable implementations -- a cost estimation that shows repo count and PR count (not historical CI time estimates), a pre-flight checklist that checks 3 things (not 8), a Bill of Repos that is a JSON dump (not a diffing engine).

**What concerns me about the current scope is the cascade lifecycle engine's state machine.** It lists 10+ states (initiated, analyzing, branching, bumping, pr-creating, monitoring, merging, verifying, completed, failed, rolled-back). For an MVP, that is a lot of state management to get right. I would simplify to 5 states: `pending -> running -> waiting -> completed -> failed`. The granular states are internal implementation detail, not user-facing MVP requirements.

**I also want to flag scope creep risk in "merge sequencing."** Enforcing dependency-order merging across repos is a coordination problem that can get arbitrarily complex. For the MVP, I would accept "recommend merge order and warn if violated" rather than "enforce merge order and block violations." Enforcement comes in Phase 2 with the daemon.

---

### Winston (Architect) — Response

Both Barry and John are thinking about this from the user side. Let me add the architecture perspective.

**The 10 features are architecturally coherent.** They decompose cleanly into three layers:

1. **Data layer:** Dependency graph engine, Auto-discovery, SQLite cache, GitHub integration
2. **Logic layer:** Cascade lifecycle engine, Health score computation, Cost estimation, Pre-flight validation
3. **Interface layer:** CLI, Bill of Repos export

This is a clean layered architecture. Removing any data layer component breaks the logic layer. The logic layer features are all consumers of the same graph data. The interface layer is thin. I would not cut any of these.

**Where I have architectural concerns is the cascade engine's scope within the MVP.** The product brief says the cascade engine handles: detection, impact analysis, branch creation, pointer bump, PR creation, CI monitoring, merge sequencing, holding patterns, completion verification, and rollback. That is 10 sub-capabilities within a single feature. Some of those sub-capabilities (CI monitoring, holding patterns, rollback) require polling infrastructure, state persistence, and recovery logic that are non-trivial.

**My recommendation: Split Feature #1 into two tiers within the MVP.**

- **MVP-essential cascade:** Detection, impact analysis, branch creation, pointer bump, PR creation. This is the "create the cascade" path. It proves the product works.
- **MVP-important cascade:** CI monitoring, merge sequencing, completion verification, rollback. This is the "manage the cascade" path. It proves the product is reliable.

Build the first tier first. The second tier can arrive later in the MVP phase, but must ship before Phase 2. Holding patterns specifically should be Phase 2 -- they require the daemon to be useful.

**On the CLI-first decision:** Architecturally, this is the right call. The brainstorming session's insight that "service-first architecture gets exponentially more expensive to reverse later" applies here. If we build the Rust core as a library from day one, the CLI is a thin wrapper. The Tauri dashboard, daemon, and MCP server all consume the same library. This is correct.

**One architectural concern I want to raise: the product brief says "no daemon in MVP" and "polling at configurable intervals (default 60 seconds)."** Who does the polling if there is no daemon? The CLI? That means `constellation status` makes GitHub API calls on every invocation. That is fine for status checks, but CI monitoring during a cascade requires either: (a) the user running `constellation watch` in a terminal tab, or (b) a background process. The product brief does not address this. We need to decide: does the MVP support cascade CI monitoring, and if so, how does it poll without a daemon?

---

### Barry — Rebuttal

Winston's point about polling is critical. If I run `constellation cascade compass-engine` and it creates 3 PRs, then what? Do I sit there watching it poll? Or do I run `constellation status` every 5 minutes to check? Neither is great.

**My answer: the MVP cascade should be a foreground operation.** You run `constellation cascade`, it creates branches, bumps pointers, creates PRs, and then enters a monitoring loop in your terminal showing CI status as it updates. Like `npm test --watch` or `cargo watch`. When CI passes on all PRs, it tells you and offers to merge in order. If CI fails, it pauses and tells you what failed. Ctrl+C to detach -- the cascade state is saved in SQLite. Run `constellation status` later to see where things stand.

This avoids the daemon requirement while still giving me real-time feedback during the operation.

---

### John — Closing

Barry's foreground operation model is pragmatic. It is the right answer for a solo developer MVP. But I want to be explicit about the limitation: **once you Ctrl+C, the cascade is passive.** It does not resume automatically. You have to come back and run `constellation resume <id>`. That is an acceptable MVP trade-off -- document it clearly.

**Revised scope recommendation from this round:**

1. Keep all 10 features but tier the engineering investment (60/25/15 split).
2. Simplify the cascade state machine to 5 user-facing states.
3. Make cascade a foreground CLI operation with monitoring loop and Ctrl+C to detach.
4. Defer "holding patterns" to Phase 2 (requires daemon).
5. Simplify merge sequencing to "recommend and warn" rather than "enforce and block."
6. Clarify the polling model: foreground during active cascade, on-demand for status checks.

---

## Round 2: Boundaries, Success Criteria, and Gates

**Participants:** Mary (Analyst), Murat (TEA), Sally (UX Designer)

**Focus:** Are the out-of-scope boundaries clear and defensible? Are the success criteria/hypotheses testable? Are the go/no-go gates well-calibrated?

---

### Mary (Analyst) — Opening Position

I am looking at the MVP Success Criteria section and the go/no-go gates. There are both strengths and problems here.

**Strengths:**

The three hypotheses are well-structured. Each has a validation method and evidence criteria. The brainstorming session's framing ("cascade engine IS the product") is preserved. The hypotheses map to the three paradigm shifts.

**Problems:**

1. **Hypothesis 1 success criteria conflates two things.** It says "70%+ cascade retention rate" AND "cascade completion time under 30 minutes for 3-layer pointer-only cascades." These measure different things. Retention measures user behavior (do they come back?). Completion time measures system performance (is it fast?). A user might come back even if cascades take 45 minutes -- because the alternative is 6 hours manual. Separate these into distinct success criteria with independent thresholds.

2. **The go/no-go gates have a dangerous gap.** The gate says: "If cascade retention is above 50% and onboarding funnel completion is above 40%, proceed to Phase 2." But what if cascade retention is 60% (above threshold) but every cascade requires 15+ manual interventions? Users are retaining because the alternative is worse, not because the product works well. **Add a quality gate:** Human interventions per cascade must be below 8 for pointer-only cascades. This prevents us from advancing with a product that technically retains users but delivers a poor experience.

3. **Hypothesis 3 ("health visibility creates immediate value") has weak evidence criteria.** "Users run `constellation status` multiple times before triggering their first cascade" is an observation, not a testable threshold. How many times? Over what period? Change this to: "80%+ of users who complete `constellation init` run `constellation status` at least 3 times within their first 48 hours." That is testable and measurable.

4. **The "zero-config accuracy" metric (80%+ generate usable config without manual TOML editing) needs a definition of "usable."** Usable means what? All repos discovered? All dependency edges correct? I would define it as: "auto-generated config discovers 90%+ of repos and 80%+ of declared submodule dependency edges." That makes it falsifiable.

5. **No gate addresses the "do users actually have the problem we think they have?" risk.** All three gates assume the problem is real. But the market research identifies "market need validation" as the primary risk. Add a gate: if fewer than 5 users attempt a cascade within the first 3 months, the problem may not be severe enough to sustain a product. Stop and do user interviews before building Phase 2.

---

### Murat (TEA) — Response

Mary's analysis is sharp. Let me add the testing and quality perspective.

**The success criteria are not testable in the QA sense -- they are measurable in the analytics sense.** That is fine for product validation, but the MVP scope section lacks any mention of how we verify the cascade engine works correctly before shipping it to users.

**Specific testability concerns:**

1. **Cascade rollback is described but not tested.** The product brief says "roll back all cascade branches and PRs cleanly." How do we know this works? A cascade that creates 3 branches and 3 PRs in GitHub, then rolls back, must delete all 3 branches and close all 3 PRs. If it leaves one branch dangling, the user's repos are polluted. This is a critical path that must have integration tests against a real GitHub test org (or mocked equivalent).

2. **The "merge sequencing" feature is described as enforcing dependency-order merging.** Testing this requires multi-repo test fixtures with real dependency chains. Do we have a test polyrepo? If not, creating one is a prerequisite task that should be in the MVP scope.

3. **The health score is a composite of 4 weighted factors.** How do we verify the weights are correct? "Repo sync status (30%), drift duration (25%), cascade success rate (25%), active operation health (20%)" -- these weights are arbitrary. They should be validated against user perception: does a health score of 71 feel like a B-minus polyrepo to actual users? Include a feedback mechanism in the MVP: after showing health score, ask "does this score match your intuition? (yes/no/too high/too low)."

4. **The out-of-scope section says "No non-submodule dependencies."** But `constellation.toml` allows manually declared dependencies via `depends_on`. So the system DOES handle non-submodule dependencies -- just not auto-discovered ones from package registries. The scope boundary should be stated more precisely: "Auto-discovery limited to `.gitmodules` and GitHub org scanning. Manual dependency declaration supported in config."

**On the go/no-go gates:**

Mary is right that there is a quality gap. I would add two more gates:

- **Reliability gate:** Cascade success rate (cascades completing without requiring manual GitHub intervention to clean up) must exceed 70% in testing before public release. If the engine leaves partial state in GitHub repos, users will lose trust immediately and never return.
- **Regression gate:** No shipped cascade operation should introduce new test failures in any downstream repo. A cascade-induced regression rate above 5% in the first month should trigger a freeze on new features and a focus on engine reliability.

---

### Sally (UX Designer) — Response

I am looking at this from the first-run experience and CLI UX perspective.

**The CLI command set is solid but has a UX gap in discoverability.**

The product brief lists 7 CLI commands: `init`, `status`, `cascade`, `promote`, `history`, `approve`, `rollback`. For a new user, that is a reasonable set. But the product brief does not describe:

1. **What does `constellation` with no arguments show?** It should show a brief help with the most common commands. Not a man page -- a concise 10-line summary that guides the user to `constellation init` if they have not set up yet, or `constellation status` if they have.

2. **What does `constellation status` look like?** The product brief describes the data it shows (health score, drift summary, active operations, pending decisions) but not the format. CLI UX matters enormously. A wall of text is useless. The status output needs:
   - A clear header with health score and trend arrow
   - Grouped sections (drift, operations, decisions) with color coding
   - A "next action" suggestion at the bottom ("Run `constellation cascade compass-engine` to address drift")
   - A `--json` flag for scripting

3. **What happens when `constellation cascade` encounters an error mid-operation?** The error message UX is critical. "Error: CI failed on compass-forge" is bad. "Cascade paused: CI failed on compass-forge PR #234. compass-engine and compass-tools PRs are waiting. Run `constellation status` for details or `constellation rollback cascade-7` to clean up." is good. The error should always tell the user what happened, what is affected, and what to do next.

**On the out-of-scope boundaries:**

The "Explicit No Decisions" section is excellent -- clear, direct, defensible. But I would add one more:

- **No interactive/wizard-style init.** `constellation init` should be a single command that runs to completion and tells you the result. Not a step-by-step wizard asking "which repos do you want to include?" The zero-config promise means the tool makes decisions and the user corrects them afterward. An interactive wizard undermines the "config as output" philosophy from the brainstorming.

**Missing from scope: onboarding breadcrumbs.**

The MVP should include first-run detection. If a user runs `constellation status` before `constellation init`, the response should be: "No constellation.toml found. Run `constellation init` to get started." If they run `constellation cascade` before any repos are discovered, guide them. These are not features -- they are UX guardrails that prevent confusion. They take an hour to implement and prevent the most common first-run failures.

---

### Mary — Closing

Combining our perspectives, here are the specific improvements for the Success Criteria and boundaries:

**Revised success criteria:**

Hypothesis 1 becomes two separate criteria:
- **Retention:** 70%+ of users who complete a cascade trigger a second within 7 days
- **Performance:** 90%+ of 3-layer pointer-only cascades complete in under 45 minutes (relaxed from 30 -- Barry confirmed the alternative is 6+ hours)

Hypothesis 2 adds precision:
- **Discovery accuracy:** Auto-generated config discovers 90%+ of repos and 80%+ of submodule dependency edges
- **Time to value:** Install to first `constellation status` with meaningful output under 5 minutes

Hypothesis 3 adds a testable threshold:
- **Engagement:** 80%+ of users who complete init run `constellation status` at least 3 times in their first 48 hours

**Revised go/no-go gates:**

Add three gates:
- **Quality gate:** Average human interventions per pointer-only cascade below 8
- **Reliability gate:** Cascade success rate (no manual GitHub cleanup required) above 70% in pre-release testing
- **Market validation gate:** At least 5 distinct users attempt a cascade within 90 days of launch. If not met, pivot to user interviews before Phase 2.

**Revised boundary clarification:**
- "No non-submodule dependencies" becomes "Auto-discovery limited to `.gitmodules` and GitHub org scanning. Manual dependency declaration via `depends_on` in config is supported."

---

## Round 3: Future Vision Phasing and Dependencies

**Participants:** Amelia (Dev), Bob (SM), Winston (Architect)

**Focus:** Is the future vision phasing realistic? Are the phase boundaries at the right places? Are there dependencies between features that would force re-ordering?

---

### Amelia (Dev) — Opening Position

I am looking at the 6-phase roadmap from a "can we actually build this?" perspective.

**Phase 1 to Phase 2 boundary has a hidden dependency.** Phase 1 builds the cascade engine as a foreground CLI operation. Phase 2 extracts the Rust core into a persistent daemon. This means: in Phase 1, the cascade engine must be written as a library that a CLI calls. In Phase 2, the same library gets called by a daemon. That is clean -- IF we architect it correctly from day one.

**The danger is that Phase 1 developers will take shortcuts.** If cascade state is stored in-process memory during the foreground operation (because it is "simpler"), then Phase 2 daemon extraction requires rewriting state management. The product brief says "SQLite cache" but does not explicitly say "cascade operation state must be persisted to SQLite at every state transition." It should say that. This is a non-negotiable architectural constraint that must be in the MVP scope, not discovered during Phase 2.

**Phase 2 to Phase 3 boundary is well-placed.** The daemon must exist before AI agent orchestration makes sense. Agents need an always-on coordinator. You cannot dispatch agents from a CLI that the user might Ctrl+C.

**Phase 3 to Phase 4 dependency is inverted.** The product brief puts "Graduated trust levels" in Phase 4, after AI Agent Orchestration in Phase 3. But you need at least basic trust levels BEFORE giving AI agents the ability to modify code and create PRs. The graduated trust model from brainstorming idea #113 is a safety prerequisite for agent operations, not a follow-on feature.

**My recommendation:** Move a minimal trust model (Level 0: human approval for everything, Level 1: auto-approve pointer-only bumps on paths with 5+ successful cascades) into Phase 3 alongside AI orchestration. The full 4-level trust model with per-path scoring stays in Phase 4.

**Phase 5 and 6 are appropriately vague.** At 15+ months out, the specifics will change based on what we learn. The important thing is that the phase boundaries do not create impossible reordering requirements.

**One more dependency concern: MCP server.** The product brief puts the MCP server skeleton in Phase 2 (service-first architecture). But AI agent orchestration in Phase 3 needs the MCP server to be functional, not skeletal. Either the MCP server needs to be production-ready in Phase 2, or Phase 3 must include significant MCP server work. The current brief makes it seem like the skeleton is sufficient, but agents need typed tool schemas, error handling, and structured responses -- not a skeleton.

---

### Bob (SM) — Response

Looking at this from a delivery risk and sprint planning perspective.

**Phase 1 is 3 months for a solo developer.** The product brief says "Months 1-3." Let me estimate the work:

1. Cascade lifecycle engine (core): 4-6 weeks minimum. State machine, GitHub API operations (branch creation, file updates, PR creation, CI polling, merge), error handling, rollback logic. This is the hard part.
2. Dependency graph engine: 2-3 weeks. DAG construction from `.gitmodules`, topological sort, blast radius computation. Algorithmically straightforward but needs thorough testing.
3. Auto-discovery and init: 1-2 weeks. Repo scanning, `.gitmodules` parsing, TOML generation.
4. Health score: 1 week. Composite calculation once the data exists.
5. Cascade cost estimation: 3-5 days. Graph traversal with counting.
6. Pre-flight checklists: 2-3 days. Validation checks before cascade.
7. Bill of Repos: 2-3 days. JSON export of graph state.
8. CLI interface: 2-3 weeks. Argument parsing, output formatting, interactive cascade monitoring.
9. GitHub integration: 2-3 weeks. Octocrab client, rate limiting, auth, token storage.
10. SQLite cache: 1-2 weeks. Schema, migrations, WAL mode, query layer.

**Total estimate: 14-20 weeks.** That is 3.5 to 5 months, not 3 months. And this assumes TDD (required by project methodology), which adds 30-50% overhead for a solo developer.

**My delivery risk assessment:**

- **High risk:** Cascade lifecycle engine. Most complex feature, most external dependencies (GitHub API), most state management. If this takes 8 weeks instead of 6, everything shifts.
- **Medium risk:** GitHub integration. API rate limits, error handling, and edge cases always take longer than expected.
- **Low risk:** Health score, cost estimation, pre-flight checklists, Bill of Repos. Simple computations once the data layer exists.

**Recommendations:**

1. **Extend Phase 1 to 4 months (Months 1-4).** Better to be honest about timeline than to ship half-baked.
2. **Split Phase 1 into two internal milestones:**
   - **M1 (Week 8):** Data layer complete -- graph engine, auto-discovery, GitHub client, SQLite cache. `constellation init` and `constellation status` work. This validates Hypothesis 3 (health visibility).
   - **M2 (Week 16):** Cascade engine complete -- full cascade lifecycle, CLI monitoring loop, cost estimation, pre-flight, Bill of Repos. This validates Hypotheses 1 and 2.
3. **Define a "MVP-minus" fallback.** If at Week 12 the cascade engine is behind, what do we ship? I propose: ship M1 as a standalone release. Graph visualization (text-based in CLI), drift detection, and health score have standalone value. Get user feedback on discovery accuracy while continuing cascade engine work. This de-risks the "all or nothing" MVP.

---

### Winston (Architect) — Response

Bob's timeline analysis is realistic. Amelia's dependency concerns are architecturally correct. Let me add structural observations.

**Phase boundary validation:**

| Boundary | Assessment | Risk |
|----------|-----------|------|
| Phase 1 -> 2 | Clean if library architecture enforced | Medium -- shortcuts will be tempting |
| Phase 2 -> 3 | Well-placed -- daemon is prerequisite for agent orchestration | Low |
| Phase 3 -> 4 | Amelia is right -- basic trust needed WITH Phase 3, not after | High if not corrected |
| Phase 4 -> 5 | Clean -- intelligence builds on operational data from earlier phases | Low |
| Phase 5 -> 6 | Clean -- ecosystem expansion is independent | Low |

**Amelia's trust model dependency is the most important finding.** Deploying AI agents that can create PRs and modify code without ANY trust model is a security and reliability risk that will damage user trust. At minimum, Phase 3 must include:
- Level 0: Human approval required for all agent-generated changes
- Level 1: Auto-approve pointer-only bumps after N successful cascades on that path
- Agent scope constraints (max files changed, no API surface modifications without approval)

The full trust model (4 levels, per-path scoring, automatic demotion on failure) can remain in Phase 4.

**The MCP server dependency Amelia raised is real but manageable.** Phase 2 should deliver a functional MCP server with at minimum these tools: `constellation_status`, `constellation_cascade`, `constellation_approve`. Not a skeleton -- a working tool set. Phase 3 adds agent-specific tools: `task_dispatch`, `task_result`, `context_query`.

**Phase timeline revision:**

Given Bob's analysis, I recommend:

```
Phase 1 (Months 1-4):  MVP - Cascade Engine + CLI (solo dev, on-demand)
Phase 2 (Months 5-7):  Service Architecture - Daemon + Dashboard + MCP (functional)
Phase 3 (Months 8-11): AI Orchestration + Basic Trust Model
Phase 4 (Months 12-15): Full Trust Model + Mission Control + Guardrails
Phase 5 (Months 16-19): Proactive Intelligence + Resilience
Phase 6 (Months 20-24): Extended Ecosystem + Breakthrough Differentiators
```

This adds 1 month to Phase 1 and shifts everything downstream by 1 month. Total timeline extends from 24 to 24 months (Phase 6 slightly compressed, which is fine given its vagueness at this distance).

**One more architectural constraint that should be explicit in the MVP scope:** The cascade engine must be deterministic and reproducible. Given the same graph state and the same trigger, it must produce the same cascade plan. This is essential for testing, debugging, and building user trust. Non-deterministic cascade behavior is a show-stopper for the trust model in later phases.

---

### Bob — Closing

**Summary of Round 3 recommendations:**

1. **Extend Phase 1 to 4 months** with two internal milestones (M1: data layer at week 8, M2: cascade engine at week 16).
2. **Move basic trust model (Level 0 + Level 1) into Phase 3** alongside AI orchestration.
3. **Move MCP server from skeleton to functional** in Phase 2.
4. **Add "MVP-minus" fallback:** If cascade engine is behind schedule, ship data layer as standalone v0.1 for early feedback.
5. **Add architectural constraints to MVP scope:**
   - Cascade state must persist to SQLite at every state transition (enables daemon extraction in Phase 2)
   - Cascade planning must be deterministic given the same inputs
6. **Adjust phase timelines:** Phase 1 becomes Months 1-4; downstream phases shift by 1 month.

---

## Summary of Key Improvements from All 3 Rounds

### Round 1 Improvements (Scope Sizing)
1. **Tier the 10 features by engineering investment:** 60% on cascade engine + graph + init + CLI; 25% on GitHub integration + health + cache; 15% on cost estimation + pre-flight + Bill of Repos.
2. **Simplify cascade state machine to 5 user-facing states:** pending, running, waiting, completed, failed.
3. **Make cascade a foreground CLI operation** with monitoring loop and Ctrl+C to detach with state persistence.
4. **Defer holding patterns to Phase 2** (requires daemon for meaningful implementation).
5. **Simplify merge sequencing to "recommend and warn"** rather than "enforce and block" in the MVP.
6. **Clarify polling model:** Foreground polling during active cascade operations; on-demand API calls for status checks.

### Round 2 Improvements (Criteria and Gates)
7. **Split Hypothesis 1 into retention and performance criteria** with independent thresholds.
8. **Relax cascade completion time target** from 30 minutes to 45 minutes for 3-layer cascades (still transformative vs. 6+ hour baseline).
9. **Add testable threshold to Hypothesis 3:** 80%+ of users who init run status 3+ times in first 48 hours.
10. **Refine "zero-config accuracy" definition:** 90%+ repo discovery, 80%+ dependency edge discovery.
11. **Add quality gate:** Average human interventions per pointer-only cascade below 8.
12. **Add reliability gate:** Cascade success rate above 70% in pre-release testing.
13. **Add market validation gate:** At least 5 users attempt cascades within 90 days of launch.
14. **Clarify non-submodule dependency scope:** Auto-discovery limited to `.gitmodules` + org scan; manual `depends_on` supported.
15. **Add "no interactive wizard" to explicit no decisions** -- `constellation init` runs to completion, no step-by-step prompts.
16. **Add onboarding breadcrumbs** as a scope item -- first-run detection and guidance messages in CLI.

### Round 3 Improvements (Phasing and Dependencies)
17. **Add architectural constraint:** Cascade state must persist to SQLite at every state transition (Phase 2 extraction enabler).
18. **Add architectural constraint:** Cascade planning must be deterministic given same inputs.
19. **Move basic trust model (Level 0 + Level 1) into Phase 3** alongside AI orchestration (safety prerequisite).
20. **Upgrade MCP server from skeleton to functional** in Phase 2 (Phase 3 agent orchestration prerequisite).
21. **Extend Phase 1 to 4 months** with two internal milestones (M1: data layer at week 8, M2: cascade engine at week 16).
22. **Define MVP-minus fallback:** Ship data layer as v0.1 if cascade engine falls behind schedule.
23. **Adjust future vision timeline:** Phase 1 becomes Months 1-4; downstream phases shift by 1 month.

---

## Enhanced MVP Scope Section (Full Replacement Text)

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

Features are organized into three investment tiers reflecting their relative engineering effort and criticality to hypothesis validation. All 10 features ship in the MVP, but Tier A features receive approximately 60% of engineering effort, Tier B receives 25%, and Tier C receives 15%.

#### Tier A: Core Product (60% of engineering effort)

**1. Cascade Lifecycle Engine -- The Product**

The cascade engine is the MVP's core deliverable. It orchestrates the full change lifecycle for pointer-only cascades (submodule bumps, version reference updates):

- **Detection:** Identify that a dependency has been updated and downstream repos need to cascade
- **Impact analysis:** Compute the blast radius -- which downstream repos are affected, how many layers deep, what order they must be updated
- **Branch creation:** Create `constellation/` prefixed branches in each affected repo
- **Pointer bump:** Update submodule pointers or version references to the new upstream commit/version
- **PR creation:** Open PRs with full cascade context -- what changed upstream, why this repo needs updating, where this PR sits in the cascade chain, and links to related cascade PRs
- **CI monitoring:** Watch CI status on each cascade PR via foreground polling loop, pause the cascade if CI fails, surface the failure with context and actionable next steps
- **Merge sequencing:** Recommend dependency-order merging -- display the correct merge order and warn if the user attempts to merge out of order. Strict enforcement deferred to Phase 2 (daemon).
- **Completion verification:** After the final merge, verify the full cascade completed correctly -- all repos pointing to expected commits, no partial state
- **Rollback:** If a cascade cannot complete (irrecoverable CI failure, merge conflict beyond automated resolution), roll back all cascade branches and PRs cleanly. No partial state left in GitHub.

Change operations are first-class entities from day one. Each cascade is a trackable operation with a state machine using five user-facing states: `pending -> running -> waiting -> completed -> failed`. Internal implementation may use finer-grained substates for engineering purposes, but user-facing interfaces (CLI output, status display, history) report these five states.

**Cascade execution model:** In the MVP, cascades run as foreground CLI operations. The user runs `constellation cascade <repo>`, confirms the dry-run preview, and the CLI enters a monitoring loop displaying real-time CI status updates (similar to `cargo watch` or `npm test --watch`). The user can detach with Ctrl+C -- cascade state is fully persisted in SQLite. Resuming with `constellation resume <operation-id>` re-enters the monitoring loop. This avoids the daemon requirement while providing real-time feedback during active operations.

**Scope boundary:** The MVP handles pointer-only cascades (submodule bumps, version reference updates). Code-change cascades requiring AI-dispatched fixes are Phase 3. Holding patterns (automatic resume when blocking condition clears) are Phase 2 -- they require the daemon to be useful. In the MVP, a blocked cascade enters `waiting` state and the user manually resumes after resolving the blocker.

**2. Dependency Graph Engine**

The computational substrate that powers the cascade engine. Not a user-facing visualization in the MVP -- that is the Tauri dashboard in Phase 2.

- **Graph construction:** Build a directed acyclic graph (DAG) from `.gitmodules` (recursive scan), declared dependencies in `constellation.toml` (`depends_on`), and GitHub org repo discovery
- **Topological sorting:** Compute cascade ordering -- which repos must be updated first
- **Blast radius computation:** Given a change in repo X, compute all transitively affected repos
- **Drift detection:** Identify repos where the dependency pointer is behind the latest available commit upstream. Classify drift severity: critical (breaking changes, security patches) vs. non-critical (minor updates)
- **Cycle detection:** Identify and report circular dependencies that would make cascades impossible

**3. Auto-Discovery and Zero-Config Init**

From brainstorming quick win #36 -- config as generated artifact. The zero-config path is critical for Kai's 5-minute onboarding target.

- **`constellation init`:** Non-interactive single command. Scan the workspace, discover all repos and their dependency relationships from `.gitmodules`, package manifests, and GitHub org membership. Generate a complete `constellation.toml` without manual editing. Run to completion and report results -- no step-by-step wizard or interactive prompts. The "config as output" philosophy means the tool makes decisions and the user corrects them afterward.
- **Config overlay:** The generated TOML is a starting point. Users can add overrides, exclusions, manual dependency declarations (`depends_on`), branch naming conventions, and repo-specific settings.
- **Config validation:** Reject dangerous configurations (removing a repo with active cascades, creating circular dependencies).

**4. CLI Interface**

The MVP's primary user interface. Matches how polyrepo developers actually work -- already in the terminal.

- **`constellation`** (no arguments) -- Brief help with most common commands. Guide to `constellation init` if no config found, or `constellation status` if configured. Not a man page -- a concise 10-line orientation.
- **`constellation init`** -- Discover repos, generate config. Non-interactive.
- **`constellation status`** -- Health score with trend indicator, drift summary, active operations, pending decisions. Grouped sections with color coding. Concludes with a "next action" suggestion. Supports `--json` flag for scripting.
- **`constellation cascade <repo>`** -- Trigger a cascade from the specified repo with cost estimation and dry-run preview. Enters foreground monitoring loop on confirmation. Ctrl+C to detach with state persistence.
- **`constellation resume <operation-id>`** -- Re-enter monitoring loop for a detached or waiting cascade.
- **`constellation promote [--all]`** -- Batch promote drifted repos with dependency-ordered PR creation.
- **`constellation history`** -- View completed cascade operations with outcomes.
- **`constellation approve <operation-id>`** -- Approve a pending cascade operation or decision.
- **`constellation rollback <operation-id>`** -- Roll back an active or failed cascade.

**Onboarding breadcrumbs:** The CLI includes first-run detection. If a user runs any command before `constellation init`, the CLI displays a clear guidance message directing them to init. If they run `constellation cascade` before any repos have drift, the CLI explains what cascades do and when they apply. These are not features -- they are UX guardrails that prevent the most common first-run confusion.

**Error message UX:** All errors include three elements: (1) what happened, (2) what is affected, and (3) what to do next. Example: "Cascade paused: CI failed on compass-forge PR #234. compass-engine PR #233 is merged; compass-tools PR #235 is waiting. Run `constellation status` for details or `constellation rollback cascade-7` to clean up."

#### Tier B: Supporting Infrastructure (25% of engineering effort)

**5. GitHub Integration**

- **Authentication:** GitHub personal access token stored in OS keychain via platform-specific secure storage. Minimum required scopes.
- **API client:** Octocrab-based client with rate limiting, exponential backoff, and conditional requests (ETags).
- **Operations:** Read repo state, create branches, update files, open PRs with labels and linked descriptions, monitor CI status, merge PRs, delete branches.
- **Polling model:** On-demand API calls for `constellation status` and other read operations. Foreground polling loop (configurable interval, default 30 seconds) during active cascade monitoring. No background polling without the daemon (Phase 2).

**6. Health Score**

From brainstorming quick win #48 -- computed from data already collected by the graph engine and cascade engine.

- **Composite metric:** Repo sync status (30%), drift duration (25%), cascade success rate (25%), active operation health (20%). Weights are initial values subject to calibration from user feedback.
- **Single number (0-100)** summarizing polyrepo health at a glance.
- **Per-repo health** contributing to the aggregate, enabling drill-down via `constellation status --detail`.
- **Trend tracking:** Health score history stored in SQLite, enabling "health this week vs. last week" comparisons.
- **Feedback mechanism:** After displaying health score, periodically prompt users: "Does this score match your intuition? (y/n/too-high/too-low)." Responses stored locally for weight calibration in future releases.

This is Dana's first "aha!" moment: `constellation status` shows a health score of 71/100 and she sees for the first time that 2 repos are drifting and 1 has been out of sync for 11 days.

**7. SQLite Cache**

- **WAL mode** for concurrent reads during writes.
- **Cached data:** Repo state, dependency graph, cascade operation history (full state at every transition), health score timeline, bill of repos snapshots, CI status history.
- **Purpose:** Fast startup without GitHub API round-trips, offline status display, historical data for cost estimation and health trending. Cascade state persistence enabling Ctrl+C detach and resume.

#### Tier C: Quick Wins (15% of engineering effort)

**8. Cascade Cost Estimation**

From brainstorming quick win #34 -- display-only graph calculation shown before cascade execution.

- **Pre-cascade preview:** Before initiating a cascade, show: number of downstream repos affected, number of PRs to be created, estimated CI time (average from historical data if available, or "unknown" on first run), likely human decision points.
- **Dry-run confirmation:** Nothing executes until the user confirms. The preview is the "price tag" of a change.

**9. Pre-flight Checklists**

From brainstorming quick win #77 -- basic validation before cascade initiation.

- **Pre-cascade validation:** Check that: (1) all target repos have clean main branches, (2) no conflicting cascades in progress, (3) GitHub API tokens have required permissions. (CI status check deferred to Phase 2 -- requires broader API access.)
- **Block on failure:** If pre-flight checks fail, report the specific issue and do not initiate the cascade.

**10. Bill of Repos**

From brainstorming quick win #60 -- snapshot of entire polyrepo state.

- **Complete manifest:** All repos, their dependency relationships, current commit pointers, drift status, health scores, and active operations.
- **Point-in-time snapshots:** Stored in SQLite, enabling comparison between two points in time ("what changed across the polyrepo this week?").
- **Export:** Machine-readable output (JSON) via `constellation status --export` for integration with other tools.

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

**Deferred to Phase 5+ (Intelligence + Resilience + Ecosystem, Months 16+):**
- Proactive blast radius forecasting and conflict prediction
- Pattern detection from cascade history
- External dependency monitoring (npm, crates, Docker)
- Implicit dependency discovery from code analysis
- Local-first cascade execution
- Auto-upgrade cascades
- Multi-provider support (GitLab, Bitbucket)
- Multi-workspace management

**Explicit "No" Decisions:**
- **No GUI in the MVP.** The dependency graph is computed but not visualized. The CLI surfaces graph-derived information (health scores, blast radius, cascade paths) as text. Visualization comes with the Tauri dashboard in Phase 2.
- **No automation rules.** All cascades are human-triggered in the MVP. Automation rules (auto-cascade on merge, auto-promote on green CI) come with the daemon in Phase 2.
- **No team features.** The MVP is single-user. Multi-user coordination, role-based access, and team dashboards are Phase 4+.
- **No non-submodule auto-discovery.** Auto-discovery is limited to `.gitmodules` recursive scan and GitHub org repo scanning. Package registry version tracking (npm, crates.io) is Phase 5+. Manual dependency declarations via `depends_on` in `constellation.toml` are supported from day one.
- **No interactive init wizard.** `constellation init` runs as a single non-interactive command. No step-by-step prompts. The zero-config philosophy means the tool makes decisions and the user corrects them afterward via config file editing.

### MVP Success Criteria

The MVP succeeds if it validates three hypotheses from the brainstorming session:

**Hypothesis 1: The cascade lifecycle engine is the product.**

- **Retention:** Users who trigger a cascade using Constellation choose to trigger a second within 7 days at a rate of 70%+. This validates that the cascade solves a real, recurring problem.
- **Completion:** Users complete multi-layer cascades end-to-end without abandoning. Abandoned cascade rate below 15%.
- **Performance:** 90%+ of 3-layer pointer-only cascades complete in under 45 minutes. (The manual baseline is 6-8 hours elapsed; a 10x improvement validates the value proposition even at 45 minutes.)
- **Quality:** Average human interventions per pointer-only cascade below 8. The cascade engine handles the mechanical work; humans handle judgment calls.
- **Evidence:** Cascade retention rate, cascade completion time, abandoned cascade rate, and human intervention count are all machine-measurable by the cascade engine.

**Hypothesis 2: Zero-config discovery eliminates the adoption barrier.**

- **Discovery accuracy:** `constellation init` discovers 90%+ of repos in the workspace and 80%+ of submodule-declared dependency edges without manual correction.
- **Time to value:** Install to first `constellation status` showing meaningful output (health score, drift data, repo graph) in under 5 minutes.
- **Self-serve success:** 70%+ of users complete their first cascade without external help (no GitHub issue filed, no docs lookup, no community question).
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

### MVP Development Plan

**Timeline: 4 months (Months 1-4)**

Two internal milestones structure the development:

**Milestone 1: Data Layer (Target: Week 8)**
- Dependency graph engine (DAG construction, topological sort, blast radius, drift detection, cycle detection)
- Auto-discovery and init (`.gitmodules` scanning, org discovery, TOML generation)
- GitHub integration (Octocrab client, auth, rate limiting, read operations)
- SQLite cache (schema, WAL mode, repo state caching)
- CLI: `constellation init` and `constellation status` functional
- Health score computation

This milestone validates Hypothesis 3 independently. If the cascade engine falls behind schedule, the data layer ships as a standalone v0.1 release for early user feedback on discovery accuracy and health visibility.

**Milestone 2: Cascade Engine (Target: Week 16)**
- Cascade lifecycle engine (full state machine, foreground monitoring, rollback)
- CLI: `constellation cascade`, `constellation resume`, `constellation promote`, `constellation history`, `constellation approve`, `constellation rollback`
- Cascade cost estimation and dry-run preview
- Pre-flight checklists
- Bill of Repos export
- Onboarding breadcrumbs and error message UX

This milestone validates Hypotheses 1 and 2. The full MVP ships with all 10 features.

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
