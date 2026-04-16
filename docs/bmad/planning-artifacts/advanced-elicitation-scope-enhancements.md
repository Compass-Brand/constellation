# Advanced Elicitation: MVP Scope Enhancements

**Date:** 2026-02-13
**Section:** MVP Scope
**Methods Applied:** MoSCoW Scope Decomposition, Inversion / Pre-Mortem, Dependency Mapping with Critical Path Analysis
**Source Documents:** Product brief, brainstorming session (138 ideas, 10 themes, 6-phase build sequence), original design document, market research

---

## Round 1: MoSCoW Scope Decomposition — Core Features

**Method:** Classify every feature in the MVP scope as Must Have, Should Have, Could Have, or Won't Have. Test each against three criteria: (1) Does removing it break the cascade lifecycle engine thesis? (2) Does Kai's 5-minute onboarding story survive without it? (3) Can the three MVP hypotheses be validated without it?

### Classification Results

#### Must Have (MVP ships broken without these)

**1. Cascade Lifecycle Engine** — The product IS this. Without it, there is nothing to validate. The brainstorming session's central paradigm shift (#1, #2) established that the cascade engine is not a feature of the product; it is the product.

- Detection, impact analysis, branch creation, pointer bump, PR creation, CI monitoring, merge sequencing, holding patterns, completion verification, rollback — all listed sub-capabilities are Must Have.
- Change operations as first-class entities with state machine — Must Have. This is what makes Constellation categorically different from Dependabot/Renovate. Without trackable operations, cascades are just a sequence of git commands.
- **Scope boundary confirmation:** Pointer-only cascades for MVP is correct. Code-change cascades require AI dispatch (Phase 3) and would double the implementation surface.

**2. Dependency Graph Engine** — Must Have, but only the computational substrate, not visualization. The cascade engine cannot compute blast radius, topological sort, or drift detection without the graph engine. The current scope correctly positions this as invisible infrastructure, not a user-facing feature.

- Graph construction from `.gitmodules` + `constellation.toml` + GitHub org discovery — Must Have.
- Topological sorting, blast radius computation, drift detection, cycle detection — Must Have.
- **Observation:** Drift severity classification (critical vs. non-critical) is listed but depends on understanding the semantic content of upstream changes. For pointer-only MVP, drift classification should be simplified to: "how far behind" (commit count, time duration) rather than attempting to classify breaking vs. non-breaking. True severity classification requires code analysis capabilities not in the MVP.

**3. Auto-Discovery and Zero-Config Init** — Must Have. This is the gatekeeper for Hypothesis 2 (zero-config discovery eliminates the adoption barrier) and Kai's 5-minute onboarding. If `constellation init` requires manual TOML editing for basic functionality, the solo developer journey fails.

- `constellation init` with `.gitmodules` scanning — Must Have.
- Config overlay for overrides — Must Have.
- Config validation — Must Have.
- **Observation:** GitHub org membership discovery is listed alongside `.gitmodules` scanning. These are different complexity levels. `.gitmodules` scanning is deterministic and local. GitHub org discovery requires API calls, pagination, and decisions about which repos to include. Recommend: `.gitmodules` scanning is Must Have; GitHub org discovery is Should Have.

**4. CLI Interface** — Must Have. The brainstorming reframed Constellation as CLI-first (#26). Dana and Kai live in the terminal. The CLI is the only user interface in the MVP.

- `constellation init`, `constellation status`, `constellation cascade <repo>`, `constellation approve`, `constellation rollback` — Must Have.
- `constellation promote [--all]` — Should Have (see below).
- `constellation history` — Should Have (see below).

**5. GitHub Integration** — Must Have. Without GitHub API access, no cascade operations are possible.

- Authentication via OS keychain — Must Have.
- Read repo state, create branches, update files, open PRs, monitor CI, merge PRs, delete branches — Must Have.
- Rate limiting with exponential backoff — Must Have.
- Conditional requests (ETags) — Should Have (optimization, not functional requirement).

**6. SQLite Cache** — Must Have. Required for fast startup, offline status display, and operation history persistence.

- WAL mode — Must Have (prevents write blocking reads during cascade operations).
- Cached repo state, dependency graph, cascade operation history — Must Have.

#### Should Have (MVP is weaker but viable without these)

**7. Health Score** — Should Have. The product brief identifies this as Dana's first "aha!" moment (seeing a health score of 71/100 and discovering drift). It validates Hypothesis 3 (polyrepo health visibility creates immediate value). However, the MVP can validate Hypotheses 1 and 2 without a composite health score. `constellation status` showing raw drift information (which repos are behind, by how much) delivers the same "nobody has shown me this before" moment without the composite scoring algorithm.

- **Recommendation:** Include health score in MVP but accept that the weighting formula (30/25/25/20) will be provisional. The exact weights are less important than the existence of a single summary number. Calibration happens post-launch with real data.
- **Demotion risk:** If health score is cut, Hypothesis 3 validation weakens but does not break. Drift information alone may be sufficient for the "aha!" moment.

**8. Cascade Cost Estimation** — Should Have. The dry-run preview showing "N repos affected, M PRs to create" is Must Have (it is the confirmation step before cascade execution). The estimated CI time and likely human decision points are Should Have (they require historical data that does not exist on first use).

- **Recommendation:** Split into two pieces. The cascade preview (repos affected, PRs to create, cascade path) is Must Have as part of the cascade engine's confirmation step. The cost estimation (estimated time, predicted decision points) is Should Have and improves with accumulated history.

**9. Bill of Repos** — Should Have. Valuable for Priya (snapshot of polyrepo state) and for historical comparison, but the MVP can validate its three hypotheses without a formal bill-of-repos export. The information exists in the SQLite cache; the Bill of Repos is a formatted view of it.

- **Recommendation:** Keep as Should Have. The JSON export is a low-cost addition once the data model exists, but it is not on the critical path to proving the cascade engine works.

**10. Pre-flight Checklists** — Should Have. Important for preventing cascades from launching into broken states, but the cascade engine's own CI monitoring and holding patterns provide fallback protection. A cascade that launches into a red CI will pause and enter a holding pattern, which is a slower but functionally equivalent outcome to pre-flight blocking.

- **Recommendation:** Include basic pre-flight checks (no conflicting cascades, GitHub token valid) as Must Have within the cascade engine. The formal pre-flight checklist as a separate feature (checking CI green on all repos, clean main branches) is Should Have.

**11. `constellation promote [--all]`** — Should Have. Batch promotion is a convenience feature that composes multiple cascade triggers. Users can achieve the same outcome by running `constellation cascade` for each drifted repo. The batch operation adds value but is not required to validate any hypothesis.

**12. `constellation history`** — Should Have. Operation history is stored in SQLite (Must Have for the cascade engine's own operation tracking). A dedicated history command for human review is Should Have.

#### Could Have (Nice additions if time permits)

- **Point-in-time snapshots in Bill of Repos** — Comparing two snapshots ("what changed across the polyrepo this week") is valuable but is a Phase 2 feature layered on top of the Bill of Repos. Could Have for MVP.
- **Drift severity classification (critical vs. non-critical)** — Requires semantic analysis of upstream changes. For MVP, drift = "behind by N commits / N days" is sufficient. Could Have.
- **GitHub org discovery** — Auto-discovering repos from a GitHub org via API adds breadth but is not required when `.gitmodules` scanning handles the primary use case. Could Have.
- **Conditional requests (ETags)** — Performance optimization for GitHub API. Could Have for MVP; becomes Should Have as repo count grows.
- **Configurable polling interval** — Default 60 seconds is reasonable. Making it configurable is Could Have.

#### Won't Have (Confirmed out of scope, correctly deferred)

All items in the current "Out of Scope for MVP" section are correctly classified. No items need to be pulled forward. The scope boundary between pointer-only cascades (MVP) and code-change cascades (Phase 3) is the right cut line.

### MoSCoW Summary

The current MVP scope is slightly too broad for a "prove the product works" phase. The 10 features listed are all valuable, but 4 of them (Health Score, Cost Estimation beyond basic preview, Bill of Repos, Pre-flight Checklists as a standalone feature) are Should Have rather than Must Have. The core Must Have set is: cascade lifecycle engine, dependency graph engine, auto-discovery/init, CLI interface, GitHub integration, SQLite cache — plus the cascade preview (part of the cascade engine's confirmation step).

**Key insight:** The Must Have features form a tight loop: init discovers repos, the graph engine computes dependencies, the cascade engine orchestrates changes, the CLI provides the interface, GitHub provides the API, SQLite provides persistence. Health score, bill of repos, and pre-flight checklists are valuable additions that round out the MVP but do not appear on the critical path to validating "the cascade lifecycle engine IS the product."

---

## Round 2: Inversion / Pre-Mortem — Out of Scope and Success Criteria

**Method:** "The MVP shipped. Nobody uses it. Why?" Work backwards from failure to stress-test whether the out-of-scope decisions and success criteria are correctly positioned.

### Pre-Mortem Scenario 1: "Cascade works perfectly, but nobody triggers a second one."

**Failure mode:** The cascade engine completes correctly, but users do not return within 7 days for a second cascade. Hypothesis 1 fails.

**Why this could happen:**
- The cascade is triggered manually (`constellation cascade <repo>`). Users must remember to run it after merging upstream. If the cadence of upstream changes is less than weekly, the 7-day window for "cascade retention" may be too tight for measuring real usage patterns.
- The cascade solves the hardest 20% of the problem (multi-layer propagation) but does not address the easiest 80% (single-hop pointer bumps that developers do manually in 2 minutes). If most real-world cascades are single-hop, the cascade engine adds overhead (confirm, wait for CI, approve merge) compared to a quick manual `git submodule update && git push`.

**Implications for scope:**
- The MVP should handle single-hop cascades as gracefully as multi-layer cascades. The cascade engine should not feel like overkill for a single-repo pointer bump. Consider: if the preview shows "1 repo affected, 1 PR," the confirmation step should be minimal.
- The 7-day cascade retention metric may need a secondary signal: "cascade coverage ratio" (what percentage of cross-repo changes go through Constellation vs. manual). This metric already exists in the product brief under Dana's metrics. It should be elevated to a primary success criterion for the MVP.

**Implications for out-of-scope decisions:**
- The "No automation rules" decision is correct for MVP but creates a specific risk: if the only way to trigger a cascade is manually, users who merge frequently will get fatigued by the manual trigger step. The daemon (Phase 2) with auto-cascade-on-merge is the solution, but the MVP needs to be compelling enough to survive the manual-trigger-only period. This is acceptable if the cascade engine saves significant time even when manually triggered.

### Pre-Mortem Scenario 2: "constellation init is great, but config corrections never converge."

**Failure mode:** `constellation init` produces a config that is 80% correct (hitting the target), but the remaining 20% requires ongoing corrections that never stabilize. Users keep editing `constellation.toml` every week.

**Why this could happen:**
- `.gitmodules` scanning discovers declared submodule relationships but misses implicit dependencies (runtime file reads, shared schemas, API contracts). These implicit dependencies cause cascades to miss repos, producing incomplete cascades that erode trust.
- The brainstorming session identified implicit dependency discovery (#129, #130) as Phase 5+ features. If implicit dependencies are common in users' polyrepos, the init accuracy will plateau below the 80% target because the gap is structural, not a config refinement issue.

**Implications for scope:**
- The config overlay mechanism (manual dependency declarations in `constellation.toml`) is the MVP's escape valve for implicit dependencies. The documentation and onboarding flow should explicitly teach users how to declare dependencies that init cannot discover.
- The "config corrections trending toward zero" leading metric is the right signal. If corrections plateau rather than trend toward zero, the product needs implicit dependency detection (Phase 5) sooner than planned.

**Implications for success criteria:**
- The current criteria measures "80%+ usable config without manual TOML editing." This may be measuring the wrong thing. A config that is 80% complete but missing a critical implicit dependency will produce a cascade that skips a repo — a worse outcome than a config that requires 5 minutes of manual editing but captures all real dependencies. Consider adding: "First cascade completes without discovering a missing dependency that should have been in the config."

### Pre-Mortem Scenario 3: "Users love status, never cascade."

**Failure mode:** Users run `constellation status` frequently (validating Hypothesis 3 — visibility has value) but never trigger cascades. They use Constellation as a read-only dashboard for their polyrepo and continue doing cascades manually.

**Why this could happen:**
- The cascade operation touches production repositories. Users trust Constellation to show them information but do not trust it to modify their repos. The trust barrier for read operations is near zero; the trust barrier for write operations (creating branches, opening PRs, merging PRs) is high.
- No graduated trust model exists in the MVP. Users must go from "zero trust" to "full cascade automation" in a single step. The brainstorming session identified graduated trust (#113) as Phase 4, but the trust gap is an MVP problem.

**Implications for scope:**
- The dry-run preview is the MVP's trust-building mechanism. The preview must be detailed enough that users feel confident nothing unexpected will happen. Every branch, every PR, every file change should be visible in the preview.
- Consider adding a lightweight trust signal to the MVP: after a cascade completes successfully, Constellation records it. After N successful cascades on a path, it surfaces a message: "This path has completed N cascades without issues." This is not the full graduated trust model (Phase 4) but provides the psychological foundation for it.
- The current success criteria already accounts for this scenario: "Users run `constellation status` multiple times before triggering their first cascade" is expected behavior, not failure. The failure signal is "never triggers a cascade," which maps to cascade retention of 0%.

**Implications for out-of-scope decisions:**
- The "No automation rules" and "No graduated trust" decisions are correct for MVP scope, but the pre-mortem reveals that the MVP must provide enough trust signals in the cascade preview and post-cascade verification to bridge the gap until graduated trust arrives in Phase 4. The cascade preview is not just a confirmation step; it is the MVP's primary trust-building mechanism.

### Pre-Mortem Scenario 4: "Works for Kai, too complex for Dana's team."

**Failure mode:** Solo developers (Kai persona) adopt successfully, but team adoption (Dana/Marcus) stalls because the MVP lacks multi-user awareness. Two developers trigger conflicting cascades. The resulting mess damages trust in the tool.

**Why this could happen:**
- "No team features" is an explicit MVP decision. But Dana's team of 12 repos with multiple developers is the primary persona. If two developers cascade the same repo simultaneously, the result is merge conflicts, duplicate PRs, or worse.

**Implications for scope:**
- The cascade engine should include basic conflict detection even in the single-user MVP: "Cannot cascade — there is already an active cascade operation touching compass-forge." This is not a team feature; it is a cascade engine safety feature (brainstorming #49, cascade conflict detection).
- This should be classified as Must Have within the cascade engine, not deferred as a team feature. A single user can trigger two cascades in quick succession; this is not exclusively a multi-user problem.

**Implications for out-of-scope decisions:**
- "No team features" is correct at the scope level (no multi-user dashboards, no RBAC). But cascade conflict detection is an engine-level safety feature that belongs in the Must Have cascade engine, not in the Phase 4 team features bucket.

### Pre-Mortem Scenario 5: "The cascade takes 30 minutes but the human sits idle for 28 of them."

**Failure mode:** The cascade engine works correctly and completes in under 30 minutes, but the user's experience is: trigger cascade, wait 25 minutes for CI across 3 repos, approve 3 merges in sequence, done. The elapsed time meets the target but the interaction pattern is unsatisfying — long waits punctuated by brief approvals.

**Why this could happen:**
- CI pipeline duration is outside Constellation's control. For repos with 10-15 minute CI pipelines, a 3-layer cascade means 30-45 minutes of CI wait time. The cascade engine manages this correctly (monitoring, holding patterns, sequential merging) but the human experience is passive waiting.

**Implications for scope:**
- This is not a scope problem; it is an interaction design problem. The CLI should provide async status updates rather than requiring the user to poll. Consider: the cascade engine runs in the background even in the CLI-only MVP. The user triggers `constellation cascade`, gets a confirmation, and returns to other work. `constellation status` shows cascade progress. Merge approval happens via `constellation approve` when the cascade reaches decision points.
- The current CLI command set supports this flow. The implementation must ensure that `constellation cascade` returns immediately after confirmation rather than blocking until completion.

**Implications for success criteria:**
- "Cascade completion time under 30 minutes" measures wall-clock time correctly but does not capture the user's active engagement time. The "decision engagement time per cascade" metric (under 20 minutes) in Dana's metrics is the right complementary measure. This metric should also appear in the MVP success criteria, not just in the full metrics section.

### Pre-Mortem Summary: Out of Scope Boundary Assessment

The out-of-scope boundaries are generally well-placed. Three adjustments recommended:

1. **Pull cascade conflict detection into Must Have** (from Phase 4 team features to cascade engine safety). This is an engine-level concern, not a team feature.
2. **Elevate cascade coverage ratio** to a primary MVP success criterion alongside cascade retention rate. Retention alone can be misleading if users cascade only low-value changes while continuing to handle important cascades manually.
3. **Add a trust-building mechanism** to the cascade preview: after successful cascades, surface track record information to bridge the trust gap until graduated trust arrives in Phase 4.

### Success Criteria Assessment

The three hypotheses are well-constructed and testable with the proposed MVP scope:

**Hypothesis 1 (cascade engine is the product):** Testable. The 70% cascade retention target is aggressive but appropriate. The Go/No-Go thresholds (above 50% proceed, below 30% rework) provide clear decision criteria.

**Hypothesis 2 (zero-config discovery eliminates adoption barrier):** Testable. The 80% config accuracy target is measurable. The onboarding funnel (install, init, status, cascade within 24 hours) provides granular dropout detection.

**Hypothesis 3 (health visibility creates immediate value):** Testable but weakly defined. "Users run `constellation status` multiple times before triggering their first cascade" is observable but does not have a quantitative threshold. Consider: "80%+ of users who complete `constellation init` run `constellation status` at least 3 times before their first cascade" provides a measurable bar.

**Go/No-Go criteria:** Well-calibrated. The two-threshold system (above 50% = proceed, below 30% = rework, 30-50% = gray zone) forces a decision rather than allowing indefinite ambiguity. The init-specific dropout signal ("If onboarding funnel drops off at `constellation init`, invest in auto-discovery accuracy before expanding scope") is a valuable early warning that prevents over-investing in Phase 2 when Phase 1 fundamentals are broken.

---

## Round 3: Dependency Mapping with Critical Path — Overall MVP Coherence

**Method:** Map the dependency relationships between all MVP features. Identify the critical path (longest sequential chain that determines minimum build time). Identify what can be parallelized. Assess whether the scope tells a consistent story from vision through users through metrics through scope.

### Feature Dependency Graph

```
                    GitHub Integration
                          |
                    SQLite Cache
                          |
                   Dependency Graph Engine
                     /          \
           Auto-Discovery        Cascade Lifecycle Engine
           (constellation init)       |         |        \
                |              Holding    Merge      Rollback
           Config Overlay      Patterns   Sequencing
                |                   \       |       /
           Config Validation    Cascade State Machine
                                      |
                              CLI Interface Layer
                             /    |    |    \    \
                          init status cascade approve rollback
                                      |
                              [Health Score]
                              [Cost Estimation]
                              [Pre-flight Checks]
                              [Bill of Repos]
                              [promote --all]
                              [history]
```

### Critical Path Analysis

The critical path (longest sequential dependency chain) is:

```
GitHub Integration -> SQLite Cache -> Dependency Graph Engine -> Cascade Lifecycle Engine -> CLI Interface
```

This is a 5-step sequential chain. Each step depends on the previous one being functional.

**Step 1: GitHub Integration (Foundation)**
- No dependencies on other MVP features.
- Can begin immediately.
- Authentication, API client with rate limiting, basic operations (read repos, create branches, open PRs, merge).
- Estimated complexity: Medium. Octocrab provides good abstractions, but rate limiting, error handling, and retry logic require careful implementation.

**Step 2: SQLite Cache (Foundation)**
- Depends on: data model decisions from GitHub Integration (what to cache).
- Can begin in parallel with GitHub Integration for schema design; needs GitHub data types for full implementation.
- WAL mode, repo state storage, operation history storage.
- Estimated complexity: Low-Medium. `rusqlite` is straightforward; the data model is the interesting part.

**Step 3: Dependency Graph Engine (Core)**
- Depends on: GitHub Integration (to read `.gitmodules`, repo metadata), SQLite Cache (to persist the graph).
- Graph construction, topological sort, blast radius computation, drift detection, cycle detection.
- Estimated complexity: Medium. The graph algorithms are well-understood (Tarjan's, topological sort). The complexity is in correctly parsing `.gitmodules` across repos and handling edge cases (nested submodules, circular refs, missing repos).

**Step 4: Cascade Lifecycle Engine (Core Product)**
- Depends on: Dependency Graph Engine (to compute cascade paths), GitHub Integration (to create branches/PRs/merges), SQLite Cache (to persist operation state).
- This is the largest single feature and the product's core value.
- Estimated complexity: High. The state machine (initiated through completed/rolled-back), holding patterns, merge sequencing, rollback — each is individually manageable but the composition is complex. Concurrent cascade conflict detection adds another dimension.
- **This is where 40-50% of MVP development time will be spent.**

**Step 5: CLI Interface (Presentation)**
- Depends on: all Rust core features being callable as library functions.
- Thin layer calling library functions and formatting output.
- Estimated complexity: Low. If the Rust core is well-designed as a library, the CLI is mechanical.

### Parallelization Opportunities

**Can be built in parallel with the critical path:**

1. **Auto-Discovery / `constellation init`** — Depends on GitHub Integration and Dependency Graph Engine, but the `.gitmodules` parsing logic and TOML generation can be developed independently and integrated once the graph engine exists. Start the scanner logic early.

2. **Health Score** — Depends on Dependency Graph Engine (drift data) and SQLite Cache (historical data). Can be built in parallel once the graph engine's data model is stable. Pure computation over existing data.

3. **Bill of Repos** — A formatted view of data already in SQLite. Can be built anytime after the data model stabilizes.

4. **Pre-flight Checklists** — Validation logic that queries existing data (repo state, CI status, active operations). Can be built in parallel with the cascade engine and integrated as a pre-step.

5. **Cost Estimation preview** — Graph computation (count affected repos, PRs) that can be built as part of the cascade engine's dry-run step. Not a separate parallel workstream; it is part of the cascade confirmation flow.

### Build Sequence Recommendation

Based on the dependency graph and critical path:

```
Week 1-2:   GitHub Integration (auth, API client, basic operations)
            SQLite Cache (schema, WAL mode, basic persistence)
            [parallel] Config TOML parsing and validation

Week 3-4:   Dependency Graph Engine (graph construction, topo sort, blast radius)
            [parallel] Auto-Discovery / constellation init (.gitmodules scanning)

Week 5-8:   Cascade Lifecycle Engine (state machine, branch creation, PR creation,
            CI monitoring, merge sequencing, holding patterns, rollback,
            conflict detection, completion verification)
            [parallel] Health Score computation
            [parallel] Bill of Repos generation

Week 9-10:  CLI Interface (all commands)
            Pre-flight validation integration
            Cost estimation as part of cascade preview
            End-to-end integration testing

Week 11-12: Hardening, edge case handling, documentation, first external users
```

### Coherence Assessment: Vision to Users to Metrics to Scope

**Does the scope serve the vision?**

The vision states three paradigm shifts:
1. Cascade lifecycle engine IS the product — **Yes, the MVP scope is centered on this.**
2. AI agents as primary operators — **Correctly deferred to Phase 3.** The MVP validates the engine; Phase 3 adds the AI layer.
3. Supervised autonomy with graduated trust — **Partially addressed.** The MVP has no graduated trust, but the cascade confirmation step and operation tracking lay the foundation.

The scope correctly prioritizes the cascade engine over all else. The brainstorming session's reframing from "visualization tool" to "automation engine" is fully preserved: no GUI, no graph visualization, CLI-first, cascade-centric.

**Does the scope serve the target users?**

- **Kai (solo developer):** Well served. `constellation init` with zero-config, CLI interface, on-demand execution, no daemon. The 5-minute onboarding path is credible.
- **Dana (polyrepo developer):** Partially served. The cascade engine eliminates her Tuesday cascade hell, but the manual trigger requirement means she must remember to run `constellation cascade` after merging upstream. The daemon (Phase 2) is when Dana's workflow becomes truly streamlined. The MVP gives her a better tool; Phase 2 makes it automatic.
- **Marcus (engineering lead):** Minimally served in the MVP. No dashboard, no notifications, no health trends for leadership presentations. `constellation status` gives him a terminal readout. Marcus's full story is Phase 4 (Mission Control).
- **AI Operators:** Not served in MVP. Correctly deferred to Phase 3.
- **Priya (DevOps):** Not directly served. No sandbox mode, no daemon monitoring, no team rollout tools. But the CLI-only, single-user MVP is also the lowest-risk starting point for Priya's evaluation.

**Assessment:** The scope correctly prioritizes Kai and Dana over Marcus and Priya. The solo developer and polyrepo developer are the Phase 1 adoption targets. Marcus and Priya's needs are met by Phase 2-4 features.

**Does the scope serve the metrics?**

Mapping MVP scope features to the metrics they enable measurement of:

| Metric | Required Feature | In MVP? |
|--------|-----------------|---------|
| Cascade completion time | Cascade engine timestamps | Yes |
| Cascade retention (7-day) | Operation history in SQLite | Yes |
| Human interactions per cascade | Decision tracking in cascade state machine | Yes |
| Cross-repo state visibility latency | `constellation status` response time | Yes |
| Zero-config accuracy rate | Init success tracking | Yes |
| Time to first useful output | Init-to-status timestamp | Yes |
| Health score | Health Score feature | Yes (Should Have) |
| Onboarding funnel completion | Event tracking in SQLite | Partially (requires instrumentation) |
| Cascade coverage ratio | Requires knowing total cross-repo changes, not just Constellation-managed ones | No (requires manual comparison) |

**Gap identified:** The onboarding funnel metric (install, init, status, first cascade within 24 hours) requires event instrumentation that is not explicitly called out in any feature. This is an implementation detail within SQLite logging, not a separate feature, but it should be called out as a requirement within the SQLite Cache feature description.

**Does the overall story cohere?**

The story: Constellation is an automation engine that manages cross-repo change lifecycles. The MVP proves this engine works for the simplest case (pointer-only cascades) with the simplest interface (CLI) for the most motivated users (solo developers and polyrepo developers who feel the pain daily). It validates three hypotheses: the cascade engine is worth using, zero-config makes it accessible, and polyrepo visibility has standalone value.

This story is coherent. The scope is tight enough to build in 10-12 weeks, focused enough to validate clear hypotheses, and architecturally sound (Rust library core with CLI frontend, ready for daemon extraction in Phase 2).

**One coherence concern:** The product brief's Executive Summary describes Constellation as "an autonomous polyrepo operations platform" with "AI agents as primary operators and humans providing strategic oversight." The MVP is none of those things — it is a manually-triggered CLI tool with no AI, no autonomy, and no oversight model. This is not a scope problem (the MVP correctly focuses on the foundation) but a messaging gap. Users who discover Constellation through the Executive Summary may expect AI-powered autonomy and find a CLI cascade tool. The onboarding experience should set expectations: "Phase 1: the cascade engine. Phase 2: always-on. Phase 3: AI-powered."

---

## Enhanced MVP Scope Section

The following is the complete enhanced MVP Scope section, ready to replace the existing section in the product brief. Changes from the original are: tighter Must Have / Should Have classification, cascade conflict detection pulled into the engine, trust-building mechanisms added to cascade preview, drift classification simplified, success criteria sharpened with quantitative thresholds, and build sequence guidance added.

---

### Architectural Foundation Decision

The brainstorming session challenged the original design's "desktop-first" assumption and identified service-first architecture as the second-highest priority theme -- one that "gets exponentially more expensive to reverse later." The MVP resolves this tension pragmatically:

**Build the Rust core as an interface-agnostic library from day one.** The cascade engine, dependency graph computation, GitHub API client, config management, and SQLite cache are all library code with no coupling to any specific frontend. The MVP ships with a CLI as the primary interface. The Tauri desktop dashboard arrives in Phase 2 as one of multiple frontends consuming the same core.

This is a deliberate departure from the original design document's "Tauri desktop app first" approach. The brainstorming reframed the product from a visualization tool to an automation engine -- and automation engines are CLI-first. Dana and Kai both live in the terminal. The graph visualization serves the cascade engine; the cascade engine does not serve the graph.

The daemon extraction (persistent background service) also happens in Phase 2. The MVP runs on-demand via CLI. This keeps the MVP scope tight while establishing the library architecture that makes daemon extraction non-disruptive.

### Core Features (MVP)

Features are classified as **Must Have** (MVP ships broken without them) or **Should Have** (MVP is weaker but can validate its core hypotheses without them). All listed features are in the MVP; the classification guides implementation priority and cut-line decisions if time runs short.

#### Must Have Features

**1. Cascade Lifecycle Engine -- The Product**

The cascade engine is the MVP's core deliverable. It orchestrates the full change lifecycle for pointer-only cascades (submodule bumps, version reference updates):

- **Detection:** Identify that a dependency has been updated and downstream repos need to cascade.
- **Impact analysis:** Compute the blast radius -- which downstream repos are affected, how many layers deep, what order they must be updated.
- **Cascade preview:** Before initiating, show the complete cascade plan: number of downstream repos, number of PRs to be created, cascade path through the dependency graph, and every branch/PR/file change that will be created. Nothing executes until the user confirms. This preview is the MVP's primary trust-building mechanism -- it must be detailed enough that users feel confident nothing unexpected will happen.
- **Branch creation:** Create `constellation/` prefixed branches in each affected repo.
- **Pointer bump:** Update submodule pointers or version references to the new upstream commit/version.
- **PR creation:** Open PRs with full cascade context -- what changed upstream, why this repo needs updating, where this PR sits in the cascade chain, and links to related cascade PRs.
- **CI monitoring:** Watch CI status on each cascade PR, pause the cascade if CI fails, surface the failure with context.
- **Merge sequencing:** Enforce dependency-order merging -- layer N must merge before layer N+1 can proceed.
- **Holding patterns:** When a cascade step is blocked (CI failure, pending review), enter a holding pattern that preserves state and resumes automatically when the blocker clears.
- **Completion verification:** After the final merge, verify the full cascade completed correctly -- all repos pointing to expected commits, no partial state.
- **Rollback:** If a cascade cannot complete (irrecoverable CI failure, merge conflict beyond automated resolution), roll back all cascade branches and PRs cleanly.
- **Conflict detection:** Before initiating a cascade, check for active cascade operations touching any repo in the cascade path. Block with context if a conflict exists: "Cannot cascade -- there is already an active cascade operation touching compass-forge (cascade #7, started 12 minutes ago)." This is an engine-level safety feature, not a team feature -- a single user can trigger conflicting cascades in quick succession.
- **Track record surfacing:** After a cascade completes successfully, record the outcome. When the same cascade path is triggered again, surface the track record: "This path (compass-engine to compass-forge) has completed N cascades without issues." This provides the psychological foundation for graduated trust (Phase 4) without implementing the full trust model.

Change operations are first-class entities from day one. Each cascade is a trackable operation with a state machine: `initiated -> analyzing -> previewing -> confirmed -> branching -> bumping -> pr-creating -> monitoring -> merging -> verifying -> completed` (or `failed -> rolled-back`). The operation carries metadata through every layer.

The cascade engine must handle single-hop cascades (one downstream repo) as gracefully as multi-layer cascades. A single-hop cascade should feel lightweight -- minimal confirmation, fast execution -- not like overkill for a simple pointer bump.

**Scope boundary:** The MVP handles pointer-only cascades (submodule bumps, version reference updates). Code-change cascades requiring AI-dispatched fixes are Phase 3.

**2. Dependency Graph Engine**

The computational substrate that powers the cascade engine. Not a user-facing visualization in the MVP -- that is the Tauri dashboard in Phase 2.

- **Graph construction:** Build a directed acyclic graph (DAG) from `.gitmodules` (recursive scan), declared dependencies in `constellation.toml`, and optionally from GitHub org repo discovery.
- **Topological sorting:** Compute cascade ordering -- which repos must be updated first.
- **Blast radius computation:** Given a change in repo X, compute all transitively affected repos.
- **Drift detection:** Identify repos where the dependency pointer is behind the latest available commit upstream. Drift severity in the MVP is measured by distance: commit count behind and time since last sync. Semantic severity classification (breaking vs. non-breaking changes) requires code analysis capabilities deferred to Phase 5.
- **Cycle detection:** Identify and report circular dependencies that would make cascades impossible.

**3. Auto-Discovery and Zero-Config Init**

From brainstorming quick win #36 -- config as generated artifact. The zero-config path is critical for Kai's 5-minute onboarding target.

- **`constellation init`:** Scan the workspace, discover all repos and their dependency relationships from `.gitmodules` (recursive). Generate a complete `constellation.toml` without manual editing. GitHub org discovery is attempted when an org is specified but is not required for a successful init.
- **Config overlay:** The generated TOML is a starting point. Users can add overrides, exclusions, manual dependency declarations (critical for implicit dependencies that `.gitmodules` does not capture), branch naming conventions, and repo-specific settings.
- **Config validation:** Reject dangerous configurations (removing a repo with active cascades, creating circular dependencies).

**4. CLI Interface**

The MVP's primary and only user interface. Matches how polyrepo developers actually work -- already in the terminal.

- **`constellation init`** -- Discover repos, generate config.
- **`constellation status`** -- Drift summary, active operations, pending decisions. If Health Score is implemented, display it here.
- **`constellation cascade <repo>`** -- Trigger a cascade from the specified repo with preview and confirmation. Returns immediately after confirmation; cascade runs asynchronously. Progress visible via `constellation status`.
- **`constellation approve <operation-id>`** -- Approve a pending cascade operation or merge decision.
- **`constellation rollback <operation-id>`** -- Roll back an active or failed cascade.

**5. GitHub Integration**

- **Authentication:** GitHub personal access token stored in OS keychain via platform-specific secure storage. Minimum required scopes.
- **API client:** Octocrab-based client with rate limiting, exponential backoff, and retry logic.
- **Operations:** Read repo state, create branches, update files, open PRs with labels and linked descriptions, monitor CI status, merge PRs, delete branches.
- **Polling:** Default 60-second polling interval for change detection during active cascade operations. Webhook support deferred to Phase 2 (daemon).

**6. SQLite Cache**

- **WAL mode** for concurrent reads during writes.
- **Cached data:** Repo state, dependency graph, cascade operation history (every state transition with timestamp), drift snapshots.
- **Event instrumentation:** Log key user events (init, status, cascade trigger, cascade completion, approve, rollback) with timestamps to enable onboarding funnel analysis and adoption metrics without external telemetry.
- **Purpose:** Fast startup without GitHub API round-trips, offline status display, historical data for operation tracking and future cost estimation.

#### Should Have Features

These features strengthen the MVP and are planned for inclusion, but the core hypotheses can be validated without them. If development time runs short, these are the cut line.

**7. Health Score**

From brainstorming quick win #48 -- computed from data already collected by the graph engine and cascade engine.

- **Composite metric:** Repo sync status (30%), drift duration (25%), cascade success rate (25%), active operation health (20%). Weights are provisional and will be calibrated with real-world data post-launch.
- **Single number (0-100)** summarizing polyrepo health at a glance.
- **Per-repo health** contributing to the aggregate.
- **Trend tracking:** Health score history stored in SQLite, enabling "health this week vs. last week."

This is Dana's first "aha!" moment. Even without the composite score, `constellation status` showing raw drift information ("compass-forge is 11 days behind compass-engine") delivers value. The health score adds the summary layer.

**8. Cascade Cost Estimation**

From brainstorming quick win #34 -- extends the Must Have cascade preview with estimated effort.

- **Historical averages:** After the first few cascades, estimate CI time and likely human decision points based on recorded history.
- **Cost comparison:** "This cascade is estimated to take 45 minutes. Your last cascade on this path took 38 minutes."

Note: The basic cascade preview (repos affected, PRs to create, cascade path) is part of the Must Have cascade engine. Cost estimation adds the predictive layer on top.

**9. Pre-flight Checklists**

From brainstorming quick win #77 -- validation before cascade initiation beyond the Must Have conflict detection.

- **Extended validation:** Check that CI is currently green on affected repos, main branches have no uncommitted merge conflicts, GitHub API token has all required permissions.
- **Block on failure:** If pre-flight checks fail, report the specific issue and do not initiate the cascade.

Note: Basic pre-flight checks (no conflicting cascades, valid GitHub token) are part of the Must Have cascade engine. This feature extends those checks to repo health validation.

**10. Bill of Repos**

From brainstorming quick win #60 -- snapshot of entire polyrepo state.

- **Complete manifest:** All repos, their dependency relationships, current commit pointers, drift status, and active operations.
- **Export:** Machine-readable output (JSON) for integration with other tools.

**11. Batch Promotion**

- **`constellation promote [--all]`** -- Select drifted repos and create dependency-ordered cascade PRs in one coordinated batch.
- **Convenience layer:** Composes multiple cascade triggers. Users can achieve the same outcome by running `constellation cascade` for each drifted repo individually.

**12. Operation History**

- **`constellation history`** -- View completed cascade operations with outcomes, timestamps, and any issues encountered.
- **Data source:** Reads from the cascade operation history already stored in SQLite by the cascade engine.

### Out of Scope for MVP

**Deferred to Phase 2 (Service-First Architecture):**
- Persistent background daemon (always-on monitoring)
- Tauri desktop dashboard / Mission Control UI
- Webhook-based real-time event detection (replacing polling)
- Desktop/OS notifications
- MCP server for AI agent communication
- Automation rules (auto-cascade on merge, auto-promote on green CI)

**Deferred to Phase 3 (AI Agent Orchestration):**
- AI-dispatched code fixes for breaking changes
- Atomic task decomposition and agent dispatch
- Cross-repo context injection for AI agents
- Review comment to fix task translation
- Verification loops for agent outputs
- Agent team coordination

**Deferred to Phase 4 (Guardrails + Mission Control):**
- Graduated trust levels and progressive autonomy
- Agent scope constraints, diff budgets, API surface locks
- Mission Control three-lane view (In Progress / Completed / Queued)
- Human decision queue with structured notifications
- Multi-user coordination features (shared operation awareness, collision prevention beyond engine-level conflict detection)

**Deferred to Phase 5+ (Intelligence + Resilience + Ecosystem):**
- Proactive blast radius forecasting and conflict prediction
- Pattern detection from cascade history
- External dependency monitoring (npm, crates, Docker)
- Implicit dependency discovery from code analysis
- Drift severity classification (breaking vs. non-breaking)
- Local-first cascade execution
- Auto-upgrade cascades
- Multi-provider support (GitLab, Bitbucket)
- Multi-workspace management

**Explicit "No" Decisions:**
- No GUI in the MVP. The dependency graph is computed but not visualized. The CLI surfaces graph-derived information (drift data, blast radius, cascade paths) as text. Visualization comes with the Tauri dashboard in Phase 2.
- No automation rules. All cascades are human-triggered in the MVP. Automation rules (auto-cascade on merge, auto-promote on green CI) come with the daemon in Phase 2.
- No team features beyond engine-level cascade conflict detection. Multi-user coordination, role-based access, and team dashboards are Phase 4+.
- No non-submodule dependencies. The MVP tracks submodule pointer relationships and explicitly declared dependencies in `constellation.toml`. Package registry version tracking (npm, crates.io) is Phase 5+.

### MVP Success Criteria

The MVP succeeds if it validates three hypotheses from the brainstorming session:

**Hypothesis 1: The cascade lifecycle engine is the product.**
- **Validation:** Users who trigger a cascade using Constellation choose to trigger a second within 7 days. The cascade engine handles the full lifecycle (not just PR creation) and users value the lifecycle management, not just the shortcut.
- **Evidence:**
  - 70%+ cascade retention rate (second cascade within 7 days of first).
  - Users complete multi-layer cascades end-to-end without abandoning (abandoned cascade rate below 15%).
  - Cascade completion time under 30 minutes for 3-layer pointer-only cascades.
  - Decision engagement time under 20 minutes per cascade (the human is not sitting idle for 28 of 30 minutes with nothing to do between approvals -- the cascade runs asynchronously and the human engages only at decision points).
  - Cascade coverage ratio trending upward: an increasing percentage of the user's cross-repo dependency updates go through Constellation rather than being handled manually.

**Hypothesis 2: Zero-config discovery eliminates the adoption barrier.**
- **Validation:** `constellation init` produces a correct, usable config for 80%+ of polyrepo workspaces without manual TOML editing. Time from install to first useful `constellation status` output is under 5 minutes.
- **Evidence:**
  - First cascade completion rate of 60%+ within 24 hours of install.
  - Self-serve success rate of 70%+ (no external help needed for first cascade).
  - First cascade completes without discovering a missing dependency that should have been in the config (the init captured all dependencies relevant to the cascade path).
  - Config corrections trend toward zero over the user's first 8 weeks.

**Hypothesis 3: Polyrepo health visibility creates immediate value, even before automation.**
- **Validation:** Users who run `constellation status` find information they did not have before (drifting repos, dependency state, health score). The "aha!" moment occurs: "Nobody has ever shown me this before."
- **Evidence:**
  - 80%+ of users who complete `constellation init` run `constellation status` at least 3 times before their first cascade.
  - Health score (or raw drift information if health score is cut) becomes checked regularly -- at least weekly after the first month.
  - Users cite visibility/drift detection as a reason for continued use, not just cascade automation.

**Go/No-Go for Phase 2:**
- If cascade retention is above 50% and onboarding funnel completion is above 40%, proceed to Phase 2 (service-first architecture, Tauri dashboard).
- If cascade retention is below 30%, the cascade lifecycle engine needs fundamental rework before investing in architecture and UI.
- If onboarding funnel drops off at `constellation init` (config quality), invest in auto-discovery accuracy before expanding scope.
- If cascade coverage ratio is below 30% after the first month (users cascade only trivial changes manually while handling important cascades outside the tool), investigate whether the cascade engine's scope boundary (pointer-only) is too narrow for real-world use and consider accelerating code-change cascade support.

### Build Sequence Guidance

The critical path runs through: GitHub Integration -> SQLite Cache -> Dependency Graph Engine -> Cascade Lifecycle Engine -> CLI Interface. The cascade engine is the largest single component and should receive 40-50% of total development time.

**Parallelizable work:**
- Auto-Discovery / `constellation init` can be developed in parallel with the graph engine (shared `.gitmodules` parsing logic).
- Health Score, Bill of Repos, and Pre-flight Checklists can be developed in parallel with the cascade engine once the data model is stable.
- CLI commands are a thin layer over the Rust library core and can be built incrementally as each core feature becomes callable.

**Risk concentration:** The cascade engine's state machine (10 states, multiple transition paths, holding patterns, rollback) is where complexity concentrates. Early investment in the state machine design and thorough test coverage for state transitions will pay dividends. The TDD methodology mandated by the project is especially critical here -- every state transition should have a failing test before the transition logic is written.

### Future Vision

**Phase 2: Service-First Architecture (Months 4-6)**

Extract the Rust core into a persistent background daemon. Add the CLI thin client, Tauri desktop dashboard with Mission Control UX (In Progress / Completed / Queued), and MCP server skeleton. Replace polling with webhooks for real-time event detection. The system becomes always-on -- cascades trigger automatically on merge events, not when a developer remembers to run a command.

**Phase 3: AI Agent Orchestration (Months 7-10)**

The killer differentiator. Constellation becomes the supervisor layer between AI reviewers and AI coders. Atomic task decomposition breaks review comments into individually addressable work units. Cross-repo context injection gives each AI agent the vertical awareness no single-repo tool can provide. Verification loops confirm each fix addresses the original concern semantically. The cascade engine extends from pointer-only bumps to full code-change cascades with AI-dispatched fixes.

**Phase 4: Guardrails + Mission Control (Months 11-14)**

Graduated trust levels -- automation earns autonomy through demonstrated reliability, revocable on failure. Per-cascade-path trust scored by successful history. Agent guardrails: scope constraints, diff budgets, public API surface locks, test immutability. Mission Control becomes the primary interface for Marcus -- notification-driven decision-making with full context per decision.

**Phase 5: Proactive Intelligence + Resilience (Months 15-18)**

The system gets smarter over time. Blast radius forecasting before a single line is written. Cascade cost estimation calibrated by historical data. Conflict prediction. Pattern detection. Holding patterns with intelligent wait management. Circuit breakers for cascading failures. The compounding intelligence moat begins to widen.

**Phase 6: Extended Ecosystem + Breakthrough Differentiators (Months 19-24)**

External dependency monitoring (npm, crates, Docker, GitHub Actions). Implicit dependency discovery from code analysis and failure correlation. Auto-upgrade cascades -- external dep update triggers fully autonomous cascade with AI fixes. Local-first cascade execution -- run the full cascade locally before touching GitHub. Multi-provider support. Multi-workspace management. The full vision from the brainstorming session's 138 ideas realized.

**The 2-3 Year Horizon:**

If Constellation succeeds, it becomes the connective tissue of polyrepo development -- the platform that makes every other developer tool (AI coding assistants, CI/CD systems, code review tools, issue trackers) polyrepo-aware. The dependency graph intelligence, cascade history, and operational patterns become an irreplaceable data asset that compounds with every cascade run. Constellation is not a tool you use; it is infrastructure you depend on.
