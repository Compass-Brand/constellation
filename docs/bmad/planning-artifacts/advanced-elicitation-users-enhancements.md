# Advanced Elicitation: Target Users Content Enhancements

**Source Document:** `product-brief-constellation-2026-02-13.md`
**Context Documents:** `brainstorming-session-2026-02-12.md`, `market-constellation-polyrepo-management-research-2026-02-12.md`
**Date:** 2026-02-13
**Rounds Completed:** 3

---

## Method Application Summaries

### Round 1: User Persona Focus Group -- Primary User Personas

**Method Chosen:** User Persona Focus Group (#4)

**Why this method:** The Target Users section defines three primary personas (Dana, AI Agents, Marcus) and two secondary personas (Priya, James). These descriptions were written *about* users, not *by* users. A focus group puts the personas in a room and lets them react to how they have been described. This surfaces blind spots that the product author cannot see from the outside: pain points that are understated because they seem obvious to the author, workarounds that were missed because they are embarrassing or ad-hoc, and priorities that are ranked differently by the actual user than by the product designer. No other method tests whether the personas recognize themselves.

**Execution:**

**Step 1 -- Persona Reactions: Do They Recognize Themselves?**

*Dana Chen (Polyrepo Developer) reacts:*

"The description gets the broad strokes right -- I do spend 1-2 days a week on coordination, and I am the informal polyrepo expert. But three things are off.

First, my spreadsheet is not the whole picture. The description mentions my spreadsheet tracking versions, but it misses the *mental model* I carry. I know that compass-forge has a test that breaks when you update the auth module's error types. I know that compass-brand's CI takes 14 minutes and compass-docs has a flaky test on Windows. None of that is in any spreadsheet. It is in my head, and it is why I am the bottleneck. The brief should emphasize that the real bus-factor risk is not the spreadsheet -- it is the *undocumented tacit knowledge* about how repos interact at runtime, not just at the dependency pointer level.

Second, the brief undersells my frustration with context-switching between AI tools. It says I 'copy-pasted between 3 AI tools 27 times.' That number is probably low, but the real pain is not the copying -- it is the *reformulation*. When an AI reviewer says 'this function should handle the case where the token is expired,' I have to mentally translate that into a task prompt for Claude Code that includes the right file paths, the right context about how that function is called in three other repos, and the constraint that the return type cannot change. That translation work is invisible and exhausting.

Third, the 'considered switching to a monorepo three times' line is accurate but incomplete. I have also considered just leaving the company. The coordination burden is not just a productivity problem -- it is a *morale* problem. When I come back from vacation to find the polyrepo in a half-cascaded state that takes me two days to untangle, that is demoralizing. The brief should acknowledge the emotional dimension: burnout, frustration, and the feeling of being trapped in a role nobody else can fill."

*AI Coding Agents (The Operators) react:*

"The description is technically accurate but frames us too narrowly. We are described as the 'primary operators' who 'execute the bulk of cascade work.' But the brief only describes our interaction with Constellation through MCP tool invocations -- receive task, fix code, return result. This misses critical operational realities.

First, we need to understand *why* we are making a change, not just what to change. The brief describes context injection as 'here is how this function is called in 3 upstream repos.' That is necessary but not sufficient. We also need to understand the *intent* behind the change: is this a bug fix, a performance optimization, a security patch? The intent determines our approach. A security patch demands different trade-offs than a refactoring.

Second, the brief does not address what happens when we *cannot* complete a task. The success vision shows a clean dispatch-fix-verify loop. But in practice, some tasks are genuinely ambiguous -- the review comment says 'improve error handling' with no specification of what 'improved' means. The brief should describe Constellation's protocol for escalating ambiguous tasks back to human judgment rather than letting agents guess.

Third, the description treats all AI agents as equivalent. In practice, Claude Code, Copilot Workspace, and Cursor agents have different capabilities, context window sizes, and interaction models. Constellation needs to account for agent heterogeneity -- dispatching tasks appropriate to each agent's strengths and adapting its communication protocol accordingly."

*Marcus Rivera (Engineering Lead) reacts:*

"The description captures my day well -- the Slack pings, the gut-feel-based decision-making, the Monday sync meeting. But it misses two important dimensions.

First, I am not just a 'human router for cross-repo decisions.' I am also the person responsible for *organizational trust* in the polyrepo architecture. When cascades fail, the VP of Engineering asks whether we should switch to a monorepo. When a half-cascaded state causes a production incident, I have to justify why we are still using polyrepos. Constellation does not just save me time -- it *defends my architectural decisions* by making polyrepos work the way they should. The brief should surface this political dimension.

Second, the success vision focuses on the dashboard. That is correct for weekly planning. But my most common daily interaction is not the dashboard -- it is *notifications*. I need to know when something needs my attention, and I need that notification to come with enough context that I can make the decision in 30 seconds without opening any tool. The notification should say: 'Cascade #7 touching compass-engine (foundation repo, trust level 1) needs approval. Risk: low (pointer-only bump, clean CI history). Recommendation: approve.' That lets me respond from my phone while walking to a meeting. The brief should emphasize the notification-driven interaction model alongside the dashboard."

**Step 2 -- Persona Concerns: What is Missing?**

| Persona | Missing Element | Impact on Product Description |
|---------|----------------|-------------------------------|
| Dana | Tacit knowledge about inter-repo runtime behavior, not just dependency pointers | The bus-factor risk is worse than the brief states -- it is not spreadsheet knowledge but *mental model* knowledge that is at risk |
| Dana | The emotional/morale toll of being the irreplaceable polyrepo expert | Motivation for adoption is not just productivity but *quality of life* |
| Dana | The reformulation burden when translating between AI tools | The "switchboard" metaphor should emphasize cognitive translation, not just copy-paste |
| AI Agents | Need for *intent* alongside *context* in task dispatch | Task dispatch must include purpose/goal, not just code context and constraints |
| AI Agents | Protocol for escalating ambiguous or uncompletable tasks | The success vision is too clean -- needs a failure/escalation path |
| AI Agents | Agent heterogeneity -- different capabilities across tools | Constellation should adapt dispatch to agent capabilities |
| Marcus | The political dimension -- defending polyrepo architecture decisions | Constellation provides ammunition for the "should we switch to monorepo?" debate |
| Marcus | Notification-driven interaction as primary daily touchpoint | Dashboard is secondary to structured notifications for daily decision-making |
| Marcus | Need for delegation when he is unavailable (deputy model) | What happens to the "Needs You" queue when Marcus is in meetings all day? |

**Step 3 -- Persona Priorities: What Matters Most?**

*Dana's priority ranking:*
1. Elimination of the "human switchboard" role between AI tools (the cognitive translation burden)
2. Knowledge externalization -- getting the tacit knowledge out of her head and into the system
3. Vacation confidence -- knowing the polyrepo will not be in a broken state when she returns
4. Time savings on mechanical coordination work

*AI Agents' priority ranking:*
1. Atomic, well-scoped tasks with clear acceptance criteria (already captured well)
2. Cross-repo context including *intent*, not just call-site data
3. Clear escalation protocol for ambiguous tasks
4. Verification loops that confirm semantic correctness, not just CI pass

*Marcus's priority ranking:*
1. Confidence that autonomous operations are safe (trust model)
2. Notification-driven decision-making with full context for 30-second approvals
3. Health metrics that justify the polyrepo architecture to leadership
4. Reduced Slack pings and meeting overhead

**Key Improvements Made:**

- Added the tacit knowledge / mental model dimension to Dana's problem experience -- the bus-factor risk is undocumented runtime knowledge, not just version spreadsheets
- Added the emotional/morale dimension to Dana's pain -- burnout and the feeling of being irreplaceable in a negative way
- Reframed the AI tool switching from "copy-paste" to "cognitive reformulation" -- the expensive part is translating between AI system communication styles
- Added the "vacation confidence" motivation to Dana's success vision
- Added intent injection alongside context injection for AI agent task dispatch
- Added an escalation protocol for ambiguous tasks in the AI agent description
- Added the political/organizational dimension to Marcus -- defending the polyrepo architecture
- Added notification-driven interaction as Marcus's primary daily touchpoint
- Added the deputy/delegation model for when Marcus is unavailable

---

### Round 2: Cross-Functional War Room -- User Segment Coverage

**Method Chosen:** Cross-Functional War Room (#6)

**Why this method:** The Target Users section makes a specific structural claim: Dana (developer), AI Agents, and Marcus (engineering lead) are *primary* users; Priya (DevOps) and James (VP Engineering) are *secondary* users. This classification has direct product implications -- primary users drive UI decisions, onboarding flows, and feature prioritization. A war room convenes a product manager, an engineer, and a designer to stress-test this classification from their distinct perspectives: Is the primary/secondary split correct? Are segments missing? What trade-offs exist in targeting one segment over another? Is classifying AI agents as a "persona" a conceptual error or a genuine insight?

**Execution:**

**Product Manager Perspective (PM):**

"Three concerns with the current segment structure.

First, the primary/secondary split may be wrong for go-to-market. Dana is described as primary, but the market research shows that bottom-up adoption requires the *first adopter* to also be the *buyer champion*. Dana is technically the primary user, but Marcus is the person who approves the tooling budget and presents metrics to James. If we build for Dana but cannot convince Marcus within the first week, adoption stalls. The primary/secondary label should reflect *who we need to reach in what order*, not just who uses the tool most. Dana is the entry point, Marcus is the gate, Priya is the installer.

Second, the market research identifies four customer segments -- Platform Engineering Teams (large enterprise), Small-to-Mid Startup Engineering Teams, DevOps/SRE Teams, and AI-Augmented Development Teams -- but the personas only map cleanly to Segment 2 (startup teams). Dana at a 40-person startup with 12 repos is a specific slice. What about the platform engineer at a 500-person company with 80 repos? What about the open-source maintainer managing a constellation of 15 packages? The personas should acknowledge the range of contexts where the same tool serves different needs.

Third, the AI agent 'persona' is provocative but potentially confusing. Calling AI agents a 'primary user' is a product vision statement disguised as a user persona. AI agents do not have problems, workarounds, or success visions in the human sense. They are a *capability* of the platform, not a user of it. The person who benefits from AI agent orchestration is still Dana or Marcus -- the agent is the mechanism. I would restructure this: keep the AI agent section but reframe it as 'how Constellation serves AI agents on behalf of human operators' rather than treating agents as independent users."

**Engineer Perspective (Eng):**

"The PM is right that the AI agent 'persona' is conceptually awkward, but I disagree about demoting it. From an architecture standpoint, the AI agent is a *first-class client* of Constellation's API -- the MCP server exists specifically for agent communication. Treating agents as secondary means we will make architectural decisions that optimize for human interfaces and retrofit agent support. That is exactly the mistake the product vision warns against.

My concern is different: the personas are missing the *solo developer*. The market research mentions a seed phase targeting 0-500 users. Who are those first 500 users? They are not 40-person startups with engineering leads -- those are Phase 2. The first users are solo developers or 2-3 person teams managing 3-8 repos who find Constellation on Hacker News. Their pain is less acute than Dana's but their adoption friction is also lower -- they install it, point it at their repos, and see the graph in 2 minutes. No organizational buy-in needed. No Priya to install a daemon on shared infrastructure. The persona set should include this 'early adopter solo developer' even if they are not the long-term primary audience, because they are the *first* audience.

The other missing segment is the *open-source maintainer*. Someone maintaining a framework with 10-15 packages across separate repos (think a component library, a CLI, a core framework, documentation, example apps). They have the exact same cascade problem Dana has but in a different context -- no CI budget, no team, PRs from external contributors. The market research does not mention this segment, but it is a natural viral growth vector: open-source maintainers are public, their repos are visible, and their adoption of Constellation creates social proof."

**Designer Perspective (Des):**

"The personas as written are good for product specification but weak on *journey mapping*. Each persona describes a steady-state interaction -- Dana runs `constellation status` each morning, Marcus opens the dashboard. But the journey from 'never heard of Constellation' to 'cannot live without it' has critical intermediate states that the personas skip over.

Dana's first experience is not `constellation status`. It is `constellation init` -- and the brief's User Journey section handles this correctly. But the personas themselves should hint at the *progression* of trust and interaction. Day 1 Dana is skeptical and running everything in manual mode. Week 2 Dana is starting to let Constellation handle pointer-only bumps. Month 2 Dana is advocating for team adoption. The persona should capture this arc, not just the end state.

For the AI agent segment, the design concern is: whose screen are we designing for? When an agent completes a task, nobody sees that happen in real-time. The *observation point* is Dana or Marcus reviewing completed operations. The agent's 'interaction model' (MCP server exclusively) is an API design decision, not a UX design decision. I agree with keeping it as a distinct section, but the framing should emphasize the *human observation of agent work* -- what does Dana see when she reviews what agents did overnight?

For Marcus, the distinction between dashboard-primary and notification-primary matters enormously for design. If Marcus's most common interaction is a notification he reads in 10 seconds and responds to with one tap, the dashboard is not the primary interface -- the notification system is. The dashboard is where he goes weekly for the big picture. This changes what we design first."

**Step 2 -- Trade-off Analysis: Segment Targeting**

| Trade-off | Option A | Option B | Resolution |
|-----------|----------|----------|------------|
| AI agents as persona vs. capability | Treating agents as a persona (current) keeps the paradigm shift front-and-center in the brief | Treating agents as a capability is more conventional but loses the provocative framing | Keep as a distinct section but reframe as "Primary Operator" rather than "Primary User" -- acknowledges the deliberate design-for-agents posture without the conceptual awkwardness of calling a non-human a "user persona" |
| Solo developer as primary vs. ignored | Solo devs are the first adopters (Phase 1 seed users) and need low-friction onboarding | Solo devs are not the revenue target and their needs may diverge from team users | Add as a secondary user with a note that they are the *initial* adoption vector -- design for them in Phase 1, evolve toward team scenarios |
| Open-source maintainer as segment | Natural viral growth vector; public repos create social proof | Different context (no budget, external contributors, no team hierarchy) may require different features | Add as a secondary user -- the core cascade and graph functionality serves them, even if team features do not apply |
| Dana as entry point vs. Marcus as gate | Bottom-up adoption means Dana discovers and evaluates; she must be impressed first | Marcus controls budget and must see ROI quickly | Both are primary, but label the *adoption sequence*: Dana discovers and evaluates, Marcus approves and expands |
| Priya's role in adoption | The installer/configurer is a critical bottleneck -- if Priya cannot set it up, nobody uses it | Over-indexing on Priya's needs leads to enterprise-first design that slows initial adoption | Keep as secondary but add an explicit "installation experience" concern -- zero-friction for solo/small team, Priya-managed for larger orgs |

**Step 3 -- Balanced Solution: Revised Segment Structure**

The war room reaches consensus on the following structural changes:

1. **Keep three primary users** but relabel the AI agent section from "Persona" to "Primary Operator" to acknowledge the deliberate design-for-agents posture without the conceptual stretch of calling agents a "user persona."

2. **Add the solo developer / early adopter** as a secondary user. This is the Phase 1 seed user who finds Constellation on Hacker News, has 3-8 repos, and needs zero-friction onboarding. They validate product-market fit before team adoption matters.

3. **Add the open-source maintainer** as a secondary user. Same cascade pain as Dana but in a public, budget-constrained context. Their adoption creates visible social proof.

4. **Make the adoption sequence explicit** in the persona descriptions. Dana is the discoverer-evaluator. Marcus is the approver-expander. Priya is the installer-operator. The sequence is: Dana finds it, evaluates solo, shows Marcus, Marcus approves, Priya installs team-wide.

5. **Reframe Priya's secondary role** to emphasize her as a critical adoption bottleneck. If Priya cannot install and configure Constellation in under 30 minutes, team adoption fails.

**Key Improvements Made:**

- Relabeled AI agent section from "Persona 2" to "Primary Operator" -- preserves the agent-first design posture without forcing non-human entities into a persona framework
- Added "Solo Developer / Early Adopter" as a new secondary user -- the Phase 1 seed audience that validates product-market fit
- Added "Open-Source Maintainer" as a new secondary user -- a viral growth vector with public visibility
- Made the adoption sequence explicit across personas (Dana discovers, Marcus approves, Priya installs)
- Added context about how the primary/secondary split maps to go-to-market phases

---

### Round 3: Stakeholder Round Table -- User Journey

**Method Chosen:** Stakeholder Round Table (#1)

**Why this method:** The User Journey section describes a five-stage arc: Discovery, Evaluation, First Cascade, Trust Building, Team Adoption, Value Realization. This journey is told from a single perspective and reads as an optimistic best-case scenario. A stakeholder round table convenes multiple perspectives -- the skeptic, the advocate, the operator, and the executive -- to stress-test whether the journey is realistic, identify barriers that would cause abandonment, and find friction points that the optimistic narrative glosses over. SCAMPER would generate variations on the journey; Devil's Advocate would find holes but not fix them. The round table produces a *balanced* journey that is aspirational but grounded.

**Execution:**

**Stakeholder: The Skeptic (Senior Developer, "Rina")**

"The journey reads like a marketing demo script. Every step works perfectly. Let me tell you what actually happens when I try a new tool.

Discovery -- sure, I find it at a conference or blog post. But I do not immediately share it with my lead. First, I check: is it open source? How many stars? When was the last commit? Who maintains it? If it is a solo developer project with 47 stars and the last commit was 3 weeks ago, I close the tab. The journey skips the *credibility assessment* that happens before evaluation even begins. For a tool that is going to touch my GitHub repos and create PRs automatically, the trust bar is extremely high.

Evaluation -- the journey says `constellation init` auto-discovers repos and shows me a dependency graph in minutes. Maybe. But what if my repos have non-standard dependency structures? I use workspace references in some, git submodules in others, and one repo just imports a shared utility via a local path symlink. If `constellation init` does not handle my actual setup, I am done. The journey needs to acknowledge the *configuration correction* step between init and useful status.

First Cascade -- '90 minutes with 15 minutes of Dana's active time.' This only works if the cascade is straightforward. My first cascade will probably fail because of something specific to my repos -- a test that depends on a hardcoded path, a CI pipeline that requires a specific branch naming convention, or a pre-commit hook that Constellation does not know about. The journey should show a *first cascade that partially fails* and then demonstrate how Constellation recovers -- that is more convincing than a perfect first run.

Trust Building -- '12 cascades, 8 fully autonomous.' Over what timeframe? A month? Some teams only cascade weekly. Some teams cascade multiple times per day. The timeline needs to be relative to team activity, not absolute."

**Stakeholder: The Advocate (Dana, Polyrepo Developer)**

"I am the advocate and even I see gaps in this journey.

The biggest gap is between 'First Cascade' and 'Trust Building.' The journey jumps from one successful cascade to 12 completed cascades. But in between, there are probably 2-3 cascades that expose edge cases specific to my repos. Constellation needs to handle those edge cases well enough that I do not give up. The journey should show the *learning period* -- the first 2-4 weeks where I am teaching Constellation about my polyrepo's specific quirks, and it is learning from each cascade.

Also, the journey does not address what happens when Constellation makes a mistake. Not a catastrophic failure -- those are handled by rollback. I mean a subtle mistake: it merges a cascade that introduces a performance regression that CI does not catch. How do I discover that? How does Constellation help me diagnose it? The post-cascade verification story is missing.

The 'Team Adoption' stage is described in one paragraph. In reality, getting a team of 12 developers to adopt a new tool is a multi-week process. Some developers will resist. Some will not trust AI-driven automation. Some will not want to learn the CLI commands. The journey needs to acknowledge that team adoption is a *social process* with friction, not just a technical installation."

**Stakeholder: The Operator (Priya, DevOps Engineer)**

"The journey mentions me exactly once: 'Priya installs the daemon on the team's shared infrastructure.' That is one sentence for what will actually be a multi-day effort.

When I install a tool that creates PRs, manages branches, and orchestrates CI across 12 repos, I need to:
- Understand its security model (what GitHub token scopes does it need? where are tokens stored?)
- Configure it for our CI pipeline conventions (branch naming, label schemes, required checks)
- Test it in a sandbox before pointing it at production repos
- Set up monitoring and alerting for the daemon itself
- Define trust policies and cascade windows that match our release schedule
- Document the operational runbook for when the daemon has issues

None of this is in the journey. The journey treats my role as 'install and done.' It should show the *operational onboarding* stage where I configure Constellation for our team's specific conventions and validate it in a safe environment.

Also, the journey does not address failure recovery from the operator perspective. When the daemon crashes at 2am, who gets paged? When Constellation's SQLite database gets corrupted, what is the recovery procedure? I need to trust the operational story before I install this on shared infrastructure."

**Stakeholder: The Executive (James, VP Engineering)**

"The journey ends with me approving expansion to other teams based on metrics. That is the right endpoint. But the metrics need to be more specific.

'Coordination time dropped from 8 hours/week to 1 hour' -- how do I verify that? Is that self-reported by developers? Measured by Constellation? I need metrics I can present in a board meeting, not metrics that depend on developer estimates.

More importantly, the journey should address *what happens when the tool stops working*. If Constellation becomes critical infrastructure and then has a week of instability, we are worse off than before we adopted it. The dependency on the tool itself is a risk. The journey should acknowledge this and explain the mitigation: everything an agent can do, a human can do via CLI. The tool augments human capability; it does not replace it."

**Step 2 -- Synthesis: Journey Revisions**

| Journey Stage | Current Gap | Revision |
|---------------|------------|----------|
| Discovery | No credibility assessment step | Add a credibility evaluation sub-step: open-source status, community size, last commit recency, maintainer responsiveness |
| Evaluation | Assumes auto-discovery works perfectly | Add a "configuration correction" step where Dana adjusts the generated config for her specific repo structure |
| First Cascade | Too clean -- perfect first run is not believable | Show a first cascade that encounters one repo-specific issue, and demonstrate how Constellation handles it (holds, explains, continues after fix) |
| Trust Building | Jumps from 1 cascade to 12 without showing the learning period | Add the 2-4 week learning period where Constellation adapts to repo-specific quirks |
| Trust Building | No failure/mistake recovery scenario | Add a scenario where a subtle issue slips through and show how Constellation's history and traceability help diagnose it |
| Team Adoption | One paragraph for a multi-week social process | Expand to show adoption resistance, the champion role (Dana), the operator role (Priya), and the gradual rollout |
| Team Adoption | Missing operational onboarding for Priya | Add Priya's operational setup: sandbox testing, trust policy configuration, monitoring setup |
| Value Realization | Metrics too vague for executive presentation | Add specific, verifiable metrics: cascade completion time (measured), coordination PRs per week (measured), health score trend (computed) |
| Value Realization | No discussion of tool dependency risk | Add graceful degradation: if Constellation is unavailable, all operations remain possible via git + GitHub CLI |

**Step 3 -- Alignment: The Grounded Journey**

All four stakeholders agree on the following journey principles:

1. **Show imperfection.** A journey that includes a stumble and recovery is more credible than one where everything works the first time.
2. **Acknowledge the social dimension of adoption.** Getting a team to adopt a new tool is a social process, not just a technical installation.
3. **Make metrics verifiable.** Every metric claimed in Value Realization should be something the tool can measure automatically, not something that depends on developer self-reporting.
4. **Address the dependency risk.** The tool must degrade gracefully. The journey should end with confidence that Constellation is valuable but not a single point of failure.
5. **Show the operator's journey alongside the developer's journey.** Priya's experience is invisible in the current narrative but critical for team adoption.

**Key Improvements Made:**

- Added credibility assessment sub-step in Discovery (open-source, community, recency)
- Added configuration correction step in Evaluation (auto-discovery is a starting point, not the final state)
- Revised First Cascade to show a partial failure and graceful recovery rather than a perfect run
- Added the learning period between First Cascade and Trust Building
- Expanded Team Adoption to show the social process, Priya's operational onboarding, and adoption resistance
- Made Value Realization metrics specific and machine-measurable
- Added graceful degradation assurance -- Constellation augments, it does not create a single point of failure

---

## Enhanced Target Users Content

### Primary Users

#### Persona 1: The Polyrepo Developer -- "Dana"

**Name & Context:** Dana Chen, Senior Software Engineer at a 40-person startup running 12 microservice repos with shared libraries. 4 years of experience, comfortable with CLI tools, uses Claude Code and GitHub Copilot daily. She is the team's informal polyrepo expert -- the person who "knows how the repos connect." Not just the dependency pointers in a config file, but the *tacit knowledge*: which tests break when you change the auth module's error types, which CI pipeline takes 14 minutes and has a flaky Windows test, which repo has an implicit runtime dependency on a shared schema file that no submodule pointer captures. This undocumented mental model is the real bus-factor risk -- if Dana is unavailable, the team cannot cascade safely because the knowledge of how repos *actually* interact lives in her head.

**Problem Experience:** Dana spends roughly 1-2 days per week on cross-repo coordination. Tuesday she updated the auth module in a shared library; by Wednesday afternoon she had created 8 PRs across 4 repos, and was still chasing a breaking change that rippled from layer 2 to layer 4. The mechanical work -- creating branches, bumping pointers, running CI -- is tedious but manageable. The exhausting part is the *cognitive reformulation*: when an AI code reviewer says "this function should handle expired tokens," Dana mentally translates that into a task prompt for Claude Code that includes the right file paths, the right context about how that function is called in three other repos, and the constraint that the return type cannot change because two upstream consumers depend on it. She performed this translation 27 times across 3 AI tools in a single cascade. She maintains a spreadsheet tracking which repos are on which version of the shared library because no tool gives her that view -- but the spreadsheet captures maybe 30% of what she actually knows about cross-repo relationships.

When she is on vacation, cross-repo changes stop. Not because nobody knows the dependency order -- that is in the config file. They stop because nobody else knows the runtime quirks: which repos need a cache clear after updating, which test expects a specific branch naming convention, which CI pipeline will fail silently instead of loudly. The coordination burden is not just a productivity problem -- it is a morale problem. Coming back from vacation to find the polyrepo in a half-cascaded state that takes two days to untangle is demoralizing. She has considered switching to a monorepo three times and has considered switching companies once. The feeling of being trapped as the irreplaceable polyrepo expert -- needed but not relieved -- is the emotional pain that productivity metrics do not capture.

**Current Workarounds:** Manual PR creation with git submodule pointer bumps, Dependabot for external deps only, a Slack channel where she posts "don't merge into forge until engine cascade lands," a personal wiki page documenting cascade ordering that is outdated within a week, and a mental model of inter-repo runtime behavior that she cannot transfer to anyone else. She reformulates AI reviewer output into AI coder prompts by hand, re-adding cross-repo context that both AI systems should already have.

**Success Vision:** Dana opens her terminal Monday morning. `constellation status` shows: 2 cascades completed over the weekend (all green, auto-merged under graduated trust), 1 cascade holding (waiting on a flaky test she will investigate), and 3 judgment calls queued. She reviews the 3 decisions in 15 minutes, approves 2, overrides 1. The judgment calls come with full context -- what changed, why, what the agent tried, what it could not resolve, and a recommendation. She does not need to reconstruct the cross-repo context in her head because Constellation already holds it. Then she writes code for the rest of the day. Constellation handles the coordination. When she takes a week off, she comes back to a morning briefing: "5 cascades completed (all green). 1 held item awaiting your decision (low priority). Health score: 84, up from 79." The polyrepo was managed in her absence. She thinks: "I got my career back."

**Interaction Model:** CLI-primary. `constellation status` is the first command she runs each morning. Uses the Tauri dashboard when she needs to understand the full graph, investigate a complex cascade, or trace a regression through cascade history. Trusts Constellation more each week as it earns autonomy on proven paths. Over the first month, teaches Constellation about her repos' specific quirks through configuration corrections and feedback on held items -- the system learns her tacit knowledge incrementally.

---

#### Primary Operator: AI Coding Agents -- "The Operators"

**Context:** AI coding agents (Claude Code sessions, Copilot Workspace, Cursor agents) are Constellation's primary operators -- the non-human participants that execute the bulk of cascade work. This is a deliberate architectural decision: Constellation is designed FOR agents with human oversight, not as a tool that humans use with optional AI. Classifying agents as a "primary operator" rather than a "user" reflects the reality that agents are first-class clients of Constellation's API -- the MCP server exists specifically for agent communication -- but the *beneficiaries* of agent orchestration are always the human users (Dana, Marcus) who no longer have to perform the coordination work themselves.

**Problem Experience:** Today, AI coding agents operate in single-repo isolation. An agent fixing code in repo B has no idea how that code is consumed by repos C and D above it. When given a batch of 20 review comments to fix, agents drop items, partially fix others, and lose track of progress. No tool provides them with cross-repo context, atomic task scoping, or verification loops. Critically, no tool provides agents with the *intent* behind a change -- is this a security fix that must not widen the attack surface, or a refactoring that prioritizes readability? Intent determines approach, and without it, agents make locally reasonable but globally wrong decisions.

Different agent platforms have different capabilities, context window sizes, and interaction models. Claude Code handles complex multi-file reasoning well. Copilot excels at single-file completions. Cursor agents work within an IDE context. Constellation must account for this heterogeneity -- dispatching tasks appropriate to each agent's strengths and adapting its communication protocol accordingly.

**How Constellation Serves Them:**
- **Atomic task dispatch:** Each agent receives one scoped work unit with clear acceptance criteria -- not a batch of 20 vague instructions. Each task includes the review comment, the relevant code, the cross-repo context, and the intent behind the change.
- **Cross-repo context injection:** "You are changing `auth_module.verify()` -- here is how it is called in 3 upstream repos across 7 call sites. Your change must remain compatible. Intent: this is a security fix for CVE-2026-1234; do not widen the public API surface."
- **Verification loops:** After each fix, Constellation verifies the result addresses the original review concern before marking it complete. Verification is semantic (does the fix match the intent?) not just mechanical (does CI pass?).
- **Intelligent sequencing:** Independent fixes dispatched in parallel, dependent fixes sequenced automatically. Task dispatch considers agent capabilities: complex multi-repo reasoning goes to agents with larger context windows; straightforward single-file changes go to faster agents.
- **Escalation protocol:** When a task is genuinely ambiguous -- the review comment says "improve error handling" with no specification of what "improved" means -- the agent reports the ambiguity to Constellation, which escalates to the human decision queue with the agent's analysis of the ambiguity and its best recommendation.

**Success Vision:** An AI agent receives a task via MCP: "Fix review comment #7 in compass-forge PR #234. Context: this function is called by compass-brand at lines 45, 112, and 289. Constraint: return type must remain `Result<AuthToken, AuthError>`. Intent: security fix, do not widen API surface." The agent fixes it. Constellation verifies the fix addresses the original concern and does not exceed scope. Marked complete, next task dispatched. For ambiguous tasks, the agent flags: "Review comment #12 says 'improve error handling' but does not specify the failure mode. I can add timeout handling (recommended) or input validation (alternative). Escalating for human judgment." Constellation routes this to Dana's decision queue with full context. No human coordination needed for mechanical fixes; human judgment preserved for genuinely ambiguous decisions.

**Interaction Model:** MCP server exclusively. Structured tool invocations, typed responses, no natural-language ambiguity. The agent is a participant in the orchestration loop, not a user of a GUI. When Dana or Marcus review completed agent work, they see it through Mission Control -- each completed task shows what the agent was asked, what it did, and how Constellation verified it.

---

#### Persona 2: The Engineering Lead -- "Marcus"

**Name & Context:** Marcus Rivera, Engineering Lead at a mid-size company with 15 developers and 25 repos spanning 3 product lines with shared infrastructure. He is responsible for team velocity, code quality, and making sure cross-repo changes do not break production. He does not write cascade code himself anymore -- he supervises. He is also the person who defends the polyrepo architecture to the VP of Engineering. When cascades fail visibly, the question "should we just switch to a monorepo?" surfaces in the next leadership meeting. Constellation does not just save Marcus time -- it provides evidence that the polyrepo architecture works as intended.

**Problem Experience:** Marcus gets pinged on Slack 4-5 times a day about cascade issues: "Should I merge engine before forge?" "The auth cascade broke at layer 3, what do we do?" "Dana's on PTO, who can do the compass-brand cascade?" He spends 30% of his time as a human router for cross-repo decisions. He has no single view of polyrepo health -- he pieces it together from GitHub notifications, CI dashboards, and developer updates. When something goes wrong, he cannot tell whether it is an isolated issue or a symptom of systemic drift. He makes decisions on gut feel that he would prefer to make on data. The lack of metrics also means he cannot quantify the coordination cost to leadership -- he knows it is "a lot" but cannot prove it is "8 developer-hours per week."

**Current Workarounds:** A Monday morning "sync meeting" where the team reviews cross-repo state verbally, a GitHub Project board that is always stale, and gut feel about which repos are drifting. He has tried to document cascade procedures but they are outdated within a week. When he is unavailable (in meetings, traveling), the "Needs You" decisions queue up with no deputy -- because the decisions require polyrepo context that nobody else holds at his level.

**Success Vision:** Marcus's most common interaction is a push notification on his phone: "Cascade #7: compass-engine pointer bump to compass-forge. Risk: low (pointer-only, clean history, trust level 2). Recommendation: auto-approve." He taps approve while walking to a meeting. For complex decisions, the notification says: "Cascade #12 touching foundation repo compass-core requires human approval (trust level 1). 3 files changed, 1 test added. Agent recommends approve. Tap to review details." He opens the detail view, reads the 30-second summary, approves or overrides.

Weekly, Marcus opens the Mission Control dashboard. Three columns: In Progress (2 autonomous cascades running, both green), Completed (weekend cascades summarized with outcomes), Queued (1 item needs his decision -- a cascade touching a foundation repo that requires human approval per the trust policy). Health score: 82/100, up from 71 last month. He reviews the health trend and cascade velocity metrics. The Slack pings about cascade coordination have dropped from 25/week to 3. He presents these metrics in the sprint retrospective and in the quarterly leadership review. When the VP asks "should we switch to a monorepo?" Marcus opens the Constellation dashboard and says: "Polyrepo health is 82/100, coordination cost is 1.2 hours/week down from 8, and cascade success rate is 94%. The architecture is working."

**Interaction Model:** Notification-primary for daily decision-making -- structured push notifications with full context for 30-second approvals. Dashboard for weekly health reviews, sprint retrospectives, and leadership presentations. CLI for quick ad-hoc actions (`constellation approve 7`). Receives structured notifications when "Needs You" items arrive, with urgency level and recommended action. Reviews trust policy settings monthly as Constellation earns autonomy on proven paths. When he is unavailable, Constellation adjusts to absence mode -- lower risk tolerance, queuing non-urgent operations, continuing only high-confidence work.

---

### Secondary Users

#### Solo Developer / Early Adopter -- "Kai"

**Context:** Kai Nakamura is a freelance developer managing 5 repos for a client project -- a shared utility library, a REST API, a frontend app, a documentation site, and an infrastructure-as-code repo. No team, no engineering lead, no DevOps engineer. Kai finds Constellation on Hacker News and installs it out of curiosity. This is the Phase 1 seed user: the person who validates product-market fit in the first 6 months before team adoption matters.

**Needs:** Zero-friction installation and immediate value. `constellation init` must work against Kai's repos without manual config editing. The dependency graph should appear within 60 seconds. Kai does not need team features, trust policies, or the full Mission Control dashboard. Kai needs: "Show me how my repos connect, tell me what is out of date, and help me cascade a change without opening 5 browser tabs." The entire experience should work from the CLI without ever opening the desktop app.

**Interaction Model:** CLI exclusively. `constellation status`, `constellation cascade`. No daemon -- runs on demand. No team collaboration features. The entry point for bottom-up adoption: Kai's positive experience leads to recommending Constellation when they join a team, creating the organic growth that the go-to-market strategy depends on.

---

#### Open-Source Maintainer -- "Aisha"

**Context:** Aisha Okafor maintains a popular component framework distributed across 12 separate package repos -- core library, CLI tool, 6 framework adapters, documentation, starter templates, a VS Code extension, and a shared testing utility. External contributors submit PRs to individual repos. When the core library changes, all adapters need updates, but Aisha is the only person who understands the cascade order. She is unpaid and manages this in evenings and weekends.

**Needs:** Cascade orchestration for public, multi-contributor repos. Visibility into which packages are on which version of the core library. Automated PR creation when the core library releases, with clear descriptions that external contributors can review. No budget for paid tooling. Constellation's open-source core is essential. Aisha's public adoption creates social proof -- her repos are visible, and other maintainers in her ecosystem will discover Constellation through her usage.

**Interaction Model:** CLI and GitHub integration. Sees Constellation's cascade PRs in her GitHub notifications. Uses `constellation status` to track which packages need updates. Does not use the desktop dashboard. Viral growth vector: other maintainers see Constellation-created PRs in Aisha's repos and ask "what tool does this?"

---

#### DevOps / Platform Engineer -- "Priya"

**Context:** Priya Sharma manages CI/CD infrastructure, GitHub Actions workflows, and developer tooling for a 60-person engineering org with 40+ repos. She is the person who would install, configure, and maintain Constellation for the team. Her role is a critical adoption bottleneck: if Priya cannot install and configure Constellation in under 30 minutes, team adoption fails regardless of how much Dana and Marcus want it.

**Needs:** Integration with existing CI/CD pipelines without disruption. Configuration of trust policies, cascade scheduling windows, and repo tiers -- mapped to the team's existing release schedule and branch conventions. Monitoring daemon health and resource utilization. Setting up the MCP server for AI agent integration. A sandbox testing mode where she can validate Constellation's behavior against non-production repos before enabling it team-wide. Clear documentation of the security model: what GitHub token scopes are required, where tokens are stored (OS keychain via Tauri's secure storage), and what actions the daemon performs automatically vs. with human approval. An operational runbook for when the daemon has issues. She cares about operational reliability -- Constellation must not become a single point of failure, and every operation it automates must be performable manually via CLI or direct git + GitHub if the daemon is down.

**Interaction Model:** Config files and CLI administration. `constellation config`, daemon management, log monitoring. Validates behavior in sandbox before enabling for team. Rarely uses the dashboard except for initial setup, monitoring, and troubleshooting.

---

#### Engineering Manager -- "James"

**Context:** James Park, VP of Engineering, oversees 3 product teams sharing infrastructure repos. He does not use Constellation directly but consumes its outputs: health scores, coordination cost metrics, cascade velocity trends. He is the person who decides whether to expand Constellation to additional teams and who answers to the board about engineering efficiency.

**Needs:** Machine-measured metrics that he can present in board meetings without relying on developer self-reporting. Specific numbers: cascade completion time (measured by Constellation), coordination PRs created and merged per week (counted by Constellation), health score trend over time (computed by Constellation), and before/after comparison of developer time spent on cross-repo coordination (derived from cascade operation logs). Evidence that the polyrepo is healthy and the team is not wasting time on coordination. Visibility into which repos are bottlenecks. Justification data for tooling investment decisions and for defending the polyrepo architecture to leadership.

**Interaction Model:** Dashboard read-only, probably weekly. Receives automated health reports via email or Slack integration. Uses metrics in sprint retrospectives and quarterly planning. His engagement is indirect but critical -- his approval gates team-wide adoption and budget.

---

### User Journey

#### Discovery, Adoption, and Value Realization

**Discovery:** Dana encounters Constellation through a conference talk, a Hacker News post, or an engineering blog post about "the coordination tax of polyrepos." She recognizes her Tuesday cascade hell in the problem description. Before sharing it with anyone, she performs a credibility assessment: Is it open source? (Yes -- Rust core on GitHub.) How active is the community? (Recent commits, responsive issue tracker, growing star count.) Who maintains it? (Identifiable developer or team with a track record.) What GitHub token scopes does it require? (Minimum scopes documented clearly.) Only after passing this trust check does she share the link with Marcus: "This is exactly what we need."

**Evaluation:** Dana installs Constellation locally. `constellation init` scans her workspace, discovers all repos and their dependency relationships, and generates a `constellation.toml` config. The auto-discovered config is close but not perfect -- it missed the implicit dependency between compass-engine and compass-docs (a runtime schema file, not a submodule pointer) and defaulted one repo to the wrong primary branch. Dana edits the generated config to correct these issues in 5 minutes. She runs `constellation status` and for the first time sees a complete view of her polyrepo state -- which repos are in sync, which are drifting, and how they connect. She sees that compass-forge is 3 commits behind compass-engine and compass-docs has been silently drifting for 11 days. She thinks: "Nobody has ever shown me this before."

**First Cascade:** Dana triggers `constellation cascade compass-engine` after merging a shared library update. Constellation computes the blast radius (3 downstream repos, 5 PRs needed), shows the cascade cost estimation (estimated 45 minutes CI time, 2 repos with no conflicting operations, 1 repo with an open PR that may need rebase), and creates branches. AI agents handle the mechanical fixes -- pointer bumps, import updates, test adjustments. One repo hits an issue: compass-forge's CI requires a specific branch naming prefix that Constellation did not know about. The cascade enters a holding pattern for that repo, clearly explaining the issue and suggesting a config update. Dana adds the branch prefix convention to the config, resumes the cascade, and it completes with 2 judgment calls. The cascade that used to take a full day completes in 90 minutes with 20 minutes of Dana's active time -- including the configuration learning. Marcus sees the cascade complete in his notifications and says nothing -- because nothing went wrong.

**Trust Building:** Over the next month, Dana and Constellation learn each other. The first two weeks involve 3-4 configuration corrections as Constellation encounters repo-specific quirks: a pre-commit hook that needs to be skipped during cascade branches, a test that expects a specific environment variable, a CI step that times out on large diffs. Each correction teaches Constellation something new about this polyrepo. By week three, Constellation handles most cascades without surprises.

After 6 weeks, Constellation has completed 15 cascades. 9 were fully autonomous (pointer bumps, no breaking changes, trust-proven paths). 4 required 1-2 human decisions. 1 failed and rolled back cleanly -- Dana investigated, found a genuine compatibility issue in her code, fixed it, and re-triggered successfully. 1 introduced a subtle performance regression that CI did not catch; Dana discovered it three days later and used Constellation's cascade history to trace it back to the specific change, identifying the root cause in minutes instead of the hours it would have taken without traceability. Trust levels for proven paths advance from "human-approves-everything" to "semi-automatic." Dana checks `constellation status` each morning instead of spending 2 hours on manual coordination.

**Team Adoption:** Dana demonstrates Constellation to Marcus by showing the health dashboard and the cascade history. Marcus sees the metrics: coordination time reduced, cascade success rate, health score trend. He approves team adoption. Priya takes ownership of the installation: she runs Constellation in sandbox mode against a non-production set of repos for 3 days, validates the security model, configures trust policies aligned with the team's release schedule (no cascades on release days, foundation repos require human approval), sets up daemon monitoring, and documents the operational runbook.

Rollout is gradual. Dana and one other developer use it for two weeks. Then two more developers join. One developer resists -- "I don't trust AI to create PRs in my repos." Dana invites him to observe a cascade in Mission Control, watching each step in real time with full transparency into what the agents are doing and why. He starts using it the following week. The Monday sync meeting about cross-repo state gets replaced by a 2-minute review of Mission Control. Marcus starts reviewing health scores in sprint retros. When Marcus is unavailable, Constellation's absence mode handles the gap -- lower risk tolerance, queuing non-urgent operations, accumulating a briefing for his return.

**Value Realization:** After 3 months, Constellation reports machine-measured metrics: average cascade completion time dropped from 6.2 hours (manual, pre-Constellation) to 47 minutes (Constellation-managed). Coordination PRs per week: 12 created automatically, up from 4 created manually (more frequent updates because the cost is lower). Health score: 84/100 with an upward trend over 8 weeks. Partial cascade states: zero in the last 2 months (previously ~2/month). Dependency drift: average drift duration reduced from 9 days to 14 hours (auto-detected and addressed). Marcus presents these numbers to James. James does not ask "should we switch to a monorepo?" -- the numbers answer that question. James approves expanding Constellation to the other two product teams.

If Constellation's daemon goes down for maintenance, the team is not blocked -- every operation the daemon automates is also accessible through the CLI, and the underlying git + GitHub workflows remain unchanged. Constellation augments the team's capability; it does not create a single point of failure.
