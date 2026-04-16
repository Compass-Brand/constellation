# Advanced Elicitation: Success Metrics Enhancements

**Date:** 2026-02-13
**Author:** Trevor Leigh (with Claude Opus 4.6)
**Source Documents:**
- Product Brief: `docs/bmad/planning-artifacts/product-brief-constellation-2026-02-13.md`
- Brainstorming Session: `docs/bmad/brainstorming/brainstorming-session-2026-02-12.md`
- Market Research: `docs/bmad/planning-artifacts/research/market-constellation-polyrepo-management-research-2026-02-12.md`

---

## Summary of Methods Applied and Key Insights

### Round 1: Red Team / Pre-Mortem on User Success Metrics

**Method:** "It is 12 months from now and Constellation failed. What metrics would have warned us?"

**Key Insights:**

1. **The "happy path" blind spot.** The original metrics assume users complete cascades and engage with the decision queue. But the most dangerous failure mode is users who install, run `constellation init`, encounter a problem, and silently leave. No original metric captures the drop-off funnel between install and first cascade. The market research confirms: the "Hello World" moment must occur within 10 minutes. If it doesn't, we lose the user and never know why.

2. **Dana's metrics measure Constellation, not Dana.** The original metrics track what Constellation does (cascade completion time, context switches). They don't track whether Dana's actual work life improved. Dana could have fast cascades but still spend her week on coordination if the cascades Constellation runs aren't the ones consuming her time. We need a metric for "percentage of cross-repo changes handled by Constellation vs. handled manually" to detect when the tool is fast but irrelevant.

3. **Marcus's "architecture defense" metric is unmeasurable.** The original metric says "Machine-measured: health score, cascade success rate, coordination cost trend" as the measurement method for architecture defensibility. But the actual goal is whether Marcus can defend the polyrepo architecture in leadership meetings. The metric should be whether the data Constellation produces is actually used in those conversations. A proxy: export/share frequency of dashboard reports.

4. **AI Operator metrics have no failure mode detection.** The original "review fix completion rate" of 95% sounds good but hides a critical failure: what about the 5% that fail? If those 5% are all in the same category (e.g., complex multi-file refactors), the metric masks a systematic capability gap. We need failure categorization, not just a completion percentage.

5. **Kai's metrics stop at onboarding.** The original metrics for Kai cover time-to-first-output and weekend cascade time. But the pre-mortem failure scenario for Kai is: Kai completes first cascade, writes a blog post, never comes back. There's no retention metric specific to solo developers. The market research warns that solo developers are the seed users who validate product-market fit. If they churn, the flywheel never starts.

6. **No metric detects "trust stall."** The graduated trust model is a core differentiator (brainstorming idea #113). But the original metrics only track trust advancement as a positive signal. The failure mode is trust stall: users who never advance past Level 0 because they don't trust the system. This stall is the leading indicator that the graduated trust model isn't working. We need to measure time-to-first-trust-advancement and the percentage of users who remain at Level 0 after 30 days.

7. **Priya has no ongoing metrics.** The original Priya metrics cover installation and initial validation. But Priya's ongoing concern is operational: uptime, resource footprint, failure modes. If Constellation's daemon consumes excessive memory or crashes weekly, Priya revokes it regardless of how much Dana and Marcus love it. We need daemon reliability metrics.

### Round 2: Goal-Question-Metric (GQM) on Business Objectives and KPIs

**Method:** Formal decomposition of each business objective into the questions that indicate achievement, then the metrics that answer those questions.

**Key Insights:**

1. **"5+ active users" is a vanity metric without behavioral depth.** The 3-month objective says "5+ active users running `constellation status` daily." But running `constellation status` is passive observation. The question that indicates product-market fit is not "do people look at Constellation?" but "do people trust Constellation to handle cross-repo changes they previously handled manually?" The metric should be: users who have completed 3+ cascades AND initiated at least one cascade they would have previously done manually.

2. **"Zero-config validation" conflates two different questions.** The 80% target for `constellation init` producing usable config without manual editing answers "is auto-discovery accurate?" But there's a deeper question: "does auto-discovery find the dependencies that matter?" A config that correctly discovers 10 of 12 repos but misses the 2 with implicit runtime dependencies (brainstorming idea #129) is technically 83% accurate but functionally dangerous. We need accuracy measured against a ground-truth dependency map, not just "did the user edit the TOML?"

3. **12-month objectives lack quantitative targets.** "Category creation" measured by "recognized as a distinct tool category in developer discourse" is directionally correct but unmeasurable. The GQM decomposition surfaces the real question: "Are developers searching for this category?" The metric should be: search volume for "polyrepo management" terms, mentions in developer surveys, and Constellation appearing in comparison articles.

4. **KPI targets are not calibrated to each other.** The cascade success rate target is 90%+ and health score target is 80+. But the health score includes cascade success rate as a component. If cascades succeed at 90% but drift duration stays high because cascades are infrequent, the health score could still be below 80. The KPIs need explicit formulas showing how they compose.

5. **"Human Decision Density" lacks a floor.** The KPI says "trending downward." But zero human decisions is a failure mode, not a success state. It means either the system has become a black box or it's only handling trivial cascades. The metric needs a healthy range, not a downward trend target. The brainstorming session's "Human Decision Queue" (idea #15) explicitly separates autonomous from human-required items. The metric should track whether the ratio is healthy, not whether it's minimized.

6. **Adoption KPIs don't distinguish personas.** "Daily Active Users: 10+ at 3 months" doesn't distinguish between 10 Kais (solo devs using CLI once a day) and 2 teams of 5 (Dana + Marcus + team using the full stack). These represent fundamentally different adoption signals. The market research identifies 4 distinct segments. Adoption KPIs should decompose by segment.

7. **No KPI for the "compounding intelligence" strategic objective.** The strategic objectives section claims "Constellation knows more about a polyrepo after 6 months than on day one" as the primary moat. But no KPI measures whether this compounding actually happens. We need: config corrections per month (should decrease), prediction accuracy over time (should increase), and learned dependency edges discovered.

### Round 3: Leading vs. Lagging Indicator Analysis on the Overall Framework

**Method:** Classify every metric as leading (predicts future outcomes) or lagging (confirms past outcomes), then verify the framework has sufficient leading indicators to enable course correction before lagging indicators go red.

**Key Insights:**

1. **The original framework is heavily lagging.** Of the ~30 metrics in the original section, approximately 22 are lagging indicators (cascade completion time, success rate, health score, adoption numbers, retention) and only 4 are explicitly called out as leading (config correction trend, trust level velocity, decision queue response time, cascade initiation frequency). This 5.5:1 ratio is dangerous because it means most problems will be detectable only after they've materialized.

2. **Missing leading indicators for churn.** The original framework has no leading indicator that predicts a user is about to stop using Constellation. Decreasing session frequency, decreasing cascade initiation, increasing manual overrides, and increasing time-to-respond to decision queue items all predict churn before it happens. These need to be in the framework.

3. **Missing leading indicator for trust model health.** The trust level advancement KPI is lagging (it tells you trust advanced after it happened). The leading indicator is: are users reviewing and responding to trust advancement suggestions? If Constellation suggests Level 2 for a path and the user ignores it for 2 weeks, that predicts the trust model will stall. Response time to trust suggestions is a leading indicator.

4. **Cascade initiation frequency is the strongest leading indicator and should be promoted.** It's buried in the "Leading Indicators" subsection but it's actually the single most important metric in the framework. Increasing cascade frequency means developers are making more cross-repo changes confidently. Decreasing frequency means either (a) no changes needed (neutral) or (b) developers are avoiding cascades (critical failure). This metric needs to be a primary KPI with an alert threshold, not a supplementary indicator.

5. **No leading indicator for the AI agent orchestration differentiator.** The market research identifies AI agent orchestration as the killer differentiator. But the metrics framework has no leading indicator predicting whether agent orchestration will succeed. We need: agent task acceptance rate (are agents receiving well-formed tasks?), agent context utilization (does the cross-repo context injection actually improve fix quality?), and agent escalation quality (are escalated items genuinely ambiguous or are they false positives?).

6. **The "anti-metric" gap.** The framework tracks what should go up but not what should stay down or stable. Anti-metrics are critical for autonomous systems: cascades-requiring-rollback should stay near zero, manual interventions overriding Constellation recommendations should be rare, and partial cascade states should be impossible. These exist implicitly ("Partial Cascade States: Zero") but should be formalized as anti-metrics with alert thresholds.

7. **Measurement feasibility gap.** Several metrics assume data that Constellation may not have. "Team coordination overhead: under 2 developer-hours/week" requires measuring developer time not spent in Constellation. "Cascade-related Slack interruptions: under 5/week" requires Slack integration or self-reporting. The framework should distinguish between metrics Constellation can measure natively (operation timestamps, decision counts) and metrics that require external data or proxies.

---

## Enhanced Success Metrics Section (Full Replacement)

Constellation's success metrics are organized around a core principle from the brainstorming analysis: the product succeeds when coordination work disappears from developers' calendars and reappears as machine-measured operations in a dashboard. Every metric below is machine-measurable by Constellation itself unless explicitly noted as requiring an external proxy. Metrics are classified as **leading** (predicts future outcomes, enables course correction) or **lagging** (confirms past outcomes).

### User Success Metrics

**Dana (Polyrepo Developer) — Coordination Burden Elimination**

| Metric | Baseline (Manual) | Target (Constellation) | Type | Measurement Method |
|--------|-------------------|----------------------|------|-------------------|
| Cascade completion time | 6-8 hours elapsed | Under 60 minutes | Lagging | Operation start-to-completion timestamp |
| Human active time per cascade | 4-6 hours | Under 20 minutes | Lagging | Time spent in decision queue + config corrections |
| Context switches per cascade | 20+ (across tools, repos, PRs) | 3-5 judgment calls | Lagging | Human decision queue items per operation |
| Cross-repo state visibility | Fragmented (spreadsheet + mental model) | Single command: `constellation status` | Lagging | Time-to-answer for "which repos are drifting?" (measured at first use) |
| Vacation recovery time | 1-2 days untangling half-cascaded state | 5-minute briefing review | Lagging | Absence mode briefing length + held items count |
| Tacit knowledge capture rate | Zero (lives in Dana's head) | Incrementally captured in config + cascade history | Leading | Config corrections per month (should trend toward zero over first 8 weeks) |
| Cascade coverage ratio | N/A | 80%+ of cross-repo changes handled by Constellation | Leading | Constellation-managed cascades / total cross-repo changes detected |
| Session engagement depth | N/A | `constellation status` + at least one action per session | Leading | Sessions with action taken / total sessions (ratio below 0.3 predicts churn) |

**Success moment:** Dana runs `constellation status` Monday morning and sees cascades completed over the weekend. The polyrepo was managed in her absence.

**Failure detection:** If cascade coverage ratio stagnates below 50% after the first month, Dana is still handling cross-repo changes manually despite having Constellation installed. The tool is fast but not adopted for the work that matters.

---

**Marcus (Engineering Lead) — Decision Efficiency and Architecture Defense**

| Metric | Baseline (Manual) | Target (Constellation) | Type | Measurement Method |
|--------|-------------------|----------------------|------|-------------------|
| Decision queue throughput | N/A | Under 5 pending decisions at any time | Lagging | Decision queue depth over time |
| Time per decision | Pieced together from GitHub + CI + Slack (10+ min) | Under 60 seconds average | Leading | Timestamp from decision queue presentation to resolution |
| Decision quality signal | No data | Less than 5% of approved decisions requiring later correction | Lagging | Decisions reversed or cascades rolled back after approval / total approvals |
| Architecture defensibility | Anecdotal ("it works okay") | Machine-measured with exportable evidence | Leading | Dashboard export / share frequency per month (proxy for leadership presentation use) |
| Team coordination overhead | 8 developer-hours/week (estimated) | Under 2 developer-hours/week | Lagging | Sum of all human active time across cascade operations (Constellation-measured) |
| Interrupt reduction | 25 cascade-related interrupts/week (estimated) | Under 5/week | Lagging | "Needs You" queue items requiring synchronous communication (proxy; actual Slack measurement requires integration) |

**Success moment:** Marcus opens the dashboard before a leadership meeting and shows: health score 84/100, coordination cost 1.2 hours/week (down from 8), cascade success rate 94%. The VP stops asking about switching to a monorepo.

**Failure detection:** If time-per-decision exceeds 3 minutes consistently, the decision context Constellation provides is insufficient. Marcus is still gathering information outside the tool. If dashboard export frequency is zero after 2 months, the architecture defensibility goal is not being served.

**Note on measurement:** "Team coordination overhead" and "Interrupt reduction" baselines are estimates derived from user interviews, not machine-measured baselines. Constellation measures its own contribution (human active time in cascade operations) but cannot measure the pre-Constellation baseline or the Slack interrupts without integration. These metrics should be treated as directional targets validated through periodic user check-ins until Slack/communication tool integration exists.

---

**AI Operators — Task Completion and Context Quality**

| Metric | Baseline (No Orchestration) | Target (Constellation) | Type | Measurement Method |
|--------|---------------------------|----------------------|------|-------------------|
| Review fix completion rate | ~60% (agents drop items in batch prompts) | 95%+ (atomic task dispatch) | Lagging | Fixes verified / fixes dispatched |
| Fix accuracy (addresses original concern) | Unverified | 90%+ semantically verified per fix | Lagging | Verification loop pass rate on first attempt |
| Cross-repo context utilization | Zero (single-repo isolation) | Measurable improvement in fix quality when context is injected | Leading | Fix accuracy WITH cross-repo context vs. WITHOUT (A/B when feasible; otherwise trend analysis) |
| Ambiguity escalation precision | N/A (agents guess or fail silently) | 80%+ of escalations are genuinely ambiguous (validated by human response) | Leading | Escalations where human made a judgment call / total escalations (vs. escalations human auto-approved, indicating false positive) |
| Fix failure categorization | N/A | Failures categorized by type; no single category exceeds 30% of failures | Leading | Failure category distribution (detects systematic capability gaps) |
| Parallel throughput ratio | Sequential human dispatch | 3x+ improvement in wall-clock time vs. sequential execution | Lagging | Agent-hours per cascade / wall-clock hours per cascade |
| Agent scope compliance | N/A | 95%+ of agent outputs within declared scope constraints | Leading | Scope constraint violations / total agent tasks (detects agent drift before it causes damage) |

**Success moment:** 12 review fixes across 4 repos complete in 20 minutes. Zero required human attention for mechanical work. One genuinely ambiguous task escalated to Dana's queue with the agent's analysis and recommendation.

**Failure detection:** If fix failure categorization shows 40%+ of failures in "complex multi-file refactors," the atomic task decomposition is not granular enough for that fix type. If ambiguity escalation precision drops below 50%, agents are escalating too often and the human decision queue becomes noisy rather than valuable.

---

**Kai (Solo Developer) — Time to Value and Retention**

| Metric | Target | Type | Measurement Method |
|--------|--------|------|-------------------|
| Time to first useful output | Under 5 minutes | Lagging | `constellation init` to first `constellation status` with correct graph displayed |
| Config editing required for first run | Zero (auto-generated from repo scan) | Lagging | Percentage of `constellation init` runs producing a usable config without manual TOML editing |
| Auto-discovery accuracy | 90%+ of actual dependencies detected | Leading | Discovered dependency edges / ground-truth dependency edges (validated through subsequent config corrections) |
| Weekend cascade to release time | Under 45 minutes with 10 minutes active attention | Lagging | Operation completion time for end-to-end cascade |
| 30-day retention | 60%+ of users who complete first cascade are still active at day 30 | Lagging | Users active at day 30 / users who completed first cascade |
| Second cascade within 7 days | 70%+ | Leading | Users completing second cascade within 7 days of first / users who completed first cascade |
| Blog/share signal | Tracked (no target) | Leading | Users who share Constellation output externally (detected via referral traffic, CLI telemetry opt-in) |

**Failure detection:** If second-cascade-within-7-days drops below 50%, solo developers are trying the tool but not incorporating it into their workflow. This is the earliest signal that the solo developer adoption flywheel will not spin up.

---

**Priya (DevOps/Platform) — Operational Confidence**

| Metric | Target | Type | Measurement Method |
|--------|--------|------|-------------------|
| Time to install + configure for team | Under 30 minutes | Lagging | Init to sandbox validation complete |
| Sandbox validation coverage | Full cascade dry-run in non-production repos without errors | Lagging | Sandbox mode completion with zero unexpected errors |
| Graceful degradation verification | Every daemon operation also works via CLI | Lagging | CLI fallback test suite pass rate |
| Daemon uptime | 99.5%+ (excludes planned maintenance) | Lagging | Daemon uptime / total time since installation |
| Daemon resource footprint | Under 200MB RSS, under 5% CPU average | Leading | Memory and CPU usage tracked over time (spike above 500MB or 20% CPU sustained predicts operational complaints) |
| Recovery time after daemon restart | Under 30 seconds to full operational state | Lagging | Time from daemon start to first successful status check |

**Failure detection:** If daemon resource footprint trends upward over weeks without corresponding increase in managed repos, there is a memory leak or inefficiency that will eventually cause Priya to disable the daemon.

---

### Business Objectives

**3-Month Objectives (Phase 1 — Prove the Product Works)**

| Objective | Quantitative Target | Measurement | Why This Target |
|-----------|---------------------|-------------|-----------------|
| Product-market fit signal | 5+ users who have completed 3+ cascades AND initiated at least one cascade they would have previously done manually | Cascade completion count per user + post-cascade survey (opt-in) or behavioral inference | Running `constellation status` is passive. Completing cascades is active adoption. The market research confirms bottom-up adoption requires demonstrated value, not just observation. |
| Core value validated | Cascade lifecycle engine completes end-to-end cascades (detection, fix dispatch, review, merge) for pointer-only bumps without manual intervention | End-to-end cascade completion with zero human touchpoints for pointer-only paths | Pointer-only bumps are the CRDT-like "guaranteed safe" operations from brainstorming idea #93. If the engine can't handle these autonomously, it can't handle anything. |
| Retention indicator | 70%+ of users who complete first cascade return for a second within 7 days | Return rate tracked by Constellation | This is the strongest leading indicator of product-market fit at this stage. |
| Zero-config validation | 80%+ of `constellation init` runs produce a usable config; of those, 90%+ correctly identify all submodule-declared dependencies | Config accuracy measured against actual `.gitmodules` and declared dependency files | Distinguishes "usable" (no crash) from "correct" (found the right dependencies). Auto-discovery that misses critical implicit dependencies creates false confidence. |
| Onboarding funnel health | 60%+ of installs result in first cascade attempt within 24 hours | Funnel: install -> init -> status -> first cascade attempt -> first cascade completion | Detects silent drop-off between install and adoption. The market research warns that friction during first experience causes permanent abandonment. |

**12-Month Objectives (Through Phase 3 — Unique Differentiator)**

| Objective | Quantitative Target | Measurement | Why This Target |
|-----------|---------------------|-------------|-----------------|
| Category creation signal | "Polyrepo management" appears in 3+ developer survey/report comparison categories OR 5+ independently authored blog posts/articles comparing tools in this category | Manual tracking: developer surveys (Stack Overflow, JetBrains), blog post count, conference talk count | Category creation is not self-declared. It exists when other people use the term independently. The market research identifies this as the primary strategic objective. |
| AI orchestration adoption | 30%+ of cascade operations use agent dispatch for at least one fix step | Agent-dispatched cascades / total cascades | This is the killer differentiator from the brainstorming. If nobody uses it, the differentiation is theoretical. |
| Trust model validation | 50%+ of active users have advanced at least one cascade path from Level 0 to Level 1+ within 60 days | Trust advancement events tracked per user | Validates that graduated trust (brainstorming idea #113) works in practice. If users won't advance trust, the autonomy model fails. |
| Team expansion flywheel | 20%+ of solo installations expand to 2+ users within 90 days | Multi-user configurations detected per installation | Validates bottom-up adoption path from the market research. |
| Community traction | 2,000+ GitHub stars, 10+ external contributors with merged PRs, active Discord/community channel with 50+ members | GitHub API, contributor count, community platform metrics | Stars are social proof. Contributors indicate the project is worth investing in. The market research identifies community as a defensibility moat. |
| Organic discovery | 20%+ of new installs arrive through Constellation-created PR descriptions, blog posts, or community content | Referral source tracking (opt-in telemetry or GitHub referrer) | Validates the Aisha viral vector from the product brief. |

**Strategic Objectives (Qualitative with Measurable Proxies)**

| Objective | Measurable Proxy | Measurement |
|-----------|-----------------|-------------|
| Compounding intelligence moat | Config corrections per month decrease by 50%+ between month 1 and month 6 per user; prediction accuracy improves by 20%+ over same period | Config correction count trend, blast radius forecast accuracy vs. actual (measured post-cascade) |
| Platform positioning | 3+ integration partners (CI/CD, AI tools, issue trackers) actively using Constellation's API or MCP server | Integration usage tracked via API/MCP call logs |
| Open-source core as adoption engine | 80%+ of active users are on the free tier; paid conversion rate of 5-10% for teams hitting scale limits | User tier distribution, conversion events |

---

### Key Performance Indicators

**Operational KPIs (Machine-Measured by Constellation)**

| KPI | Definition | Target | Healthy Range | Alert Threshold | Frequency | Type |
|-----|-----------|--------|---------------|-----------------|-----------|------|
| **Health Score** | Composite: repo sync status (30%), drift duration (25%), cascade success rate (25%), active operation health (20%) | 80+ sustained (0-100 scale) | 70-95 | Below 60 for 24+ hours | Continuous, reported daily | Lagging |
| **Cascade Success Rate** | Cascades completing without rollback / total cascades initiated | 90%+ after first month | 85-98% | Below 80% in any 7-day window | Per cascade, aggregated weekly | Lagging |
| **Mean Cascade Completion Time** | Wall-clock time from cascade initiation to final merge (by cascade depth) | Under 60 min for 3-layer cascades | 30-90 min (3-layer) | Over 120 min for 3-layer | Per cascade | Lagging |
| **Cascade Initiation Frequency** | Cascades initiated per week per active installation | Trending upward over first 3 months | 2-10 per week (team of 10-15) | Decreasing 30%+ month-over-month after first month | Weekly | **Leading** (strongest predictor of healthy adoption) |
| **Human Decision Density** | Human judgment calls required per cascade | 2-5 per cascade (healthy range, NOT trending to zero) | 1-8 | Zero for 5+ consecutive cascades (black box) OR above 10 (tool not automating enough) | Per cascade, trended monthly | Leading |
| **Drift Duration** | Average time a repo stays behind its dependency | Under 24 hours | 4-48 hours | Over 72 hours for any repo | Continuous | Lagging |
| **Partial Cascade States** | Cascades stuck in half-completed state with no holding pattern or resolution path | Zero | Zero | Any occurrence | Continuous | **Anti-metric** |
| **Trust Level Advancement Velocity** | Average days from first cascade on a path to Level 1 advancement | 30 days (after ~5 successful cascades) | 14-45 days | No advancement after 60 days for any user with 5+ cascades | Monthly trend | Leading |
| **Agent Fix Verification Rate** | AI agent fixes that pass semantic verification on first attempt | 85%+ | 80-95% | Below 75% in any 7-day window | Per agent task | Lagging |
| **Trust Stall Rate** | Percentage of users with 30+ days of use and 5+ cascades who remain at Level 0 on all paths | Under 20% | 0-25% | Above 40% | Monthly | **Leading** (predicts graduated trust model failure) |

**Anti-Metrics (Should Stay at Zero or Near-Zero)**

| Anti-Metric | Definition | Alert Threshold | Why It Matters |
|-------------|-----------|-----------------|----------------|
| **Cascades Requiring Full Rollback** | Cascades where Constellation rolled back all changes across all repos | Above 5% of total cascades | Indicates cascade engine is initiating operations it cannot complete. Root-cause analysis required per occurrence. |
| **Manual Overrides of Constellation Recommendations** | Decisions where human chose opposite of Constellation's recommendation | Above 20% of recommendations | Indicates Constellation's recommendations don't match user judgment. The system is not learning the user's polyrepo. |
| **Silent Failures** | Operations that failed without user notification or holding pattern entry | Any occurrence | Indicates a gap in the anomaly resolution protocol (brainstorming idea #75). The system should never fail silently. |
| **Scope Constraint Violations** | Agent outputs that exceeded declared scope constraints | Above 5% of agent tasks | Indicates agent guardrails (brainstorming ideas #133-136) are not effective. |

**Adoption KPIs (Segmented by Persona)**

| KPI | Definition | Target (3 mo) | Target (12 mo) | Frequency |
|-----|-----------|--------------|----------------|-----------|
| **Active Installations (Total)** | Unique installations running `constellation status` weekly | 50+ | 500+ | Weekly |
| **Active Installations (Solo Dev)** | Single-user installations with weekly activity | 30+ | 250+ | Weekly |
| **Active Installations (Team)** | Multi-user installations with weekly activity | 5+ | 50+ | Weekly |
| **Daily Active Users** | Users interacting with Constellation (CLI, dashboard, or notifications) daily | 10+ | 100+ | Daily |
| **Onboarding Funnel Completion** | Install -> init -> status -> first cascade attempt -> first cascade completion (within 24 hours) | 60%+ reach cascade completion | 75%+ reach cascade completion | Per new user |
| **Week-2 Retention** | Users active in week 2 after first install | 50%+ | 65%+ | Per cohort |
| **30-Day Retention (Solo)** | Solo dev users active at day 30 | 40%+ | 55%+ | Per cohort |
| **30-Day Retention (Team)** | Team users active at day 30 | 60%+ | 75%+ | Per cohort |
| **Team Expansion Rate** | Solo installations expanding to 2+ users within 90 days | 15%+ | 25%+ | Monthly |
| **Organic Discovery Rate** | New users arriving through Constellation-created PR descriptions or community content | Tracked | 20%+ of new installs | Monthly |

**Leading Indicators (Predict Future Success or Failure)**

| Indicator | What It Predicts | Healthy Signal | Danger Signal | Measurement |
|-----------|-----------------|----------------|---------------|-------------|
| **Config correction trend** | Long-term retention and system learning | Corrections per user decrease 50%+ over first 8 weeks | Corrections per user remain flat or increase | Config correction events per user per month |
| **Trust advancement velocity** | Depth of adoption and satisfaction | Users advance first path to Level 1 within 30 days | No advancement after 60 days despite 5+ successful cascades | Days from first cascade to first trust advancement |
| **Decision queue response time** | Trust in Constellation's context quality | Median response under 2 minutes | Median response over 10 minutes (user is gathering context elsewhere) | Timestamp delta: decision presented to decision resolved |
| **Cascade initiation frequency** | Whether coordination tax is being eliminated (users change code more confidently) | Increasing 10%+ month-over-month for first 3 months | Decreasing 20%+ month-over-month after month 1 | Cascades initiated per active installation per week |
| **Trust suggestion response rate** | Whether graduated trust model will advance | 80%+ of trust advancement suggestions reviewed within 7 days | Suggestions ignored for 14+ days | Time from trust suggestion to user response |
| **Agent context utilization signal** | Whether AI orchestration differentiator is delivering value | Fix accuracy improves when cross-repo context is injected vs. without | No measurable improvement with context injection | Fix accuracy comparison with/without context (requires sufficient sample size) |
| **Session-to-action ratio** | Whether users are engaged or passively monitoring | 50%+ of sessions include at least one action (cascade, approve, configure) | Below 30% (users look but don't act) | Sessions with action / total sessions |
| **Churn prediction composite** | Whether a user will stop using Constellation within 30 days | All signals green | 2+ danger signals: decreasing session frequency, decreasing cascade initiation, increasing manual overrides, increasing decision queue response time | Composite of 4 behavioral signals, evaluated weekly per user |

**Compounding Intelligence KPIs (Validates the Moat)**

These metrics track whether Constellation's "system that gets smarter over time" actually compounds, validating the primary strategic moat identified in the brainstorming session.

| KPI | Definition | Target (3 mo) | Target (12 mo) | Measurement |
|-----|-----------|--------------|----------------|-------------|
| **Blast radius forecast accuracy** | Predicted cascade scope vs. actual cascade scope | Within 30% of actual | Within 15% of actual | Compare pre-cascade blast radius estimate to post-cascade actual repos/files touched |
| **Cascade cost estimation accuracy** | Predicted cascade duration/effort vs. actual | Within 40% of actual | Within 20% of actual | Compare pre-cascade time/effort estimate to post-cascade actual |
| **Learned dependency edges** | Implicit dependencies discovered through failure correlation or code analysis (brainstorming ideas #129-130) | 0 (not yet implemented) | 5+ per active installation | Dependency edges added to graph through learning vs. manual config |
| **Config self-correction rate** | Configuration adjustments Constellation suggests that users accept | N/A (not yet implemented) | 70%+ acceptance rate | Accepted suggestions / total suggestions |
| **Pattern detection hit rate** | Cascade failure predictions based on historical patterns that prove correct | N/A (not yet implemented) | 60%+ precision | Predicted failures that occur / total predicted failures |

---

### Measurement Feasibility Notes

Transparency about what Constellation can and cannot measure natively:

**Natively Measurable (No External Dependencies):**
- All cascade timing, completion, and success metrics
- All decision queue metrics (response time, throughput, density)
- Health score and all its components
- Trust level advancement and velocity
- Agent task metrics (completion, accuracy, scope compliance)
- Config correction counts and trends
- Session frequency and depth
- Onboarding funnel completion
- Daemon uptime and resource footprint
- Blast radius forecast accuracy (post-cascade comparison)

**Requires Opt-In Telemetry:**
- Adoption KPIs (installation counts, retention cohorts, organic discovery)
- Churn prediction composite (requires aggregating per-user behavioral signals)
- Blog/share signal for Kai

**Requires External Integration or Proxy:**
- Marcus's "interrupt reduction" (requires Slack/communication tool integration; proxied by decision queue depth until then)
- Marcus's "architecture defensibility" usage in meetings (proxied by dashboard export frequency)
- Category creation signals (requires manual tracking of surveys, blog posts, conference mentions)
- Market share or competitive positioning (requires external market research)

**Cannot Be Machine-Measured (Requires User Research):**
- Pre-Constellation coordination time baseline (the "8 developer-hours/week" estimate)
- Whether Dana's "most important" cross-repo changes are covered vs. just the easy ones
- Whether Marcus actually uses Constellation data in leadership meetings
- User satisfaction and NPS

These limitations do not invalidate the metrics framework. They establish honest boundaries so the team knows which metrics are instrumented from day one, which require future integration work, and which require complementary user research to validate.
