# Party Mode: Target Users Section Enhancement

**Date:** 2026-02-13
**Rounds:** 3
**Source Document:** `docs/bmad/planning-artifacts/product-brief-constellation-2026-02-13.md`
**Section Enhanced:** Target Users (Primary Users, Secondary Users, User Journey)

---

## Round 1: Primary User Personas (Dana, AI Agents, Marcus)

**Agents:** Sally (UX Designer), John (PM), Mary (Analyst)

---

**Sally (UX Designer):** Let me paint a picture of how I experience these personas. Dana feels *real* to me -- the spreadsheet tracking version misalignment, the Slack channel as a makeshift coordination tool, the vacation-stops-everything bus factor. I can see her. But I want to see her *feel* something more specific at the discovery moment. Right now she "recognizes her Tuesday cascade hell." That is good shorthand, but the emotional hook could be sharper. What if we showed the specific moment her frustration peaks -- the 27th copy-paste between AI tools, the moment she realizes she has been a human switchboard all afternoon?

For Marcus, the persona reads more like a role description than a person. "He doesn't write cascade code himself anymore -- he supervises." What does supervising *feel* like when you have no tools? I would add: Marcus has no dashboard. He has Slack threads, GitHub notifications, and his own memory. His "single view of polyrepo health" is literally asking Dana on Slack. That is the pain.

The AI Agent persona is the most conceptually daring of the three. Framing non-human users as a "persona" is unconventional. But I think the framing works because Constellation genuinely designs FOR agents, not just around them. My concern: the persona lacks a "day in the life" narrative arc. Dana has a Tuesday. Marcus has a Monday morning. The agent has... a task dispatch. It reads like a feature spec, not a user story. What if we framed it as the agent's *experience* of receiving context it has never had before?

**John (PM):** Why these three and not others? Let me pressure-test the segment coverage against Jobs-to-be-Done.

Dana represents the "Execute cross-repo changes" job. Marcus represents the "Supervise polyrepo health" job. AI Agents represent the "Perform mechanical fixes with cross-repo context" job. What job is missing? The "Set up, configure, and maintain the system" job -- which is Priya in the secondary section. But Priya is the person who decides whether Constellation gets installed at all. She is the gatekeeper. In developer tools, the infrastructure/platform engineer who runs `apt install` or `brew install` or configures the daemon is often the FIRST user, not a secondary one. I would argue Priya belongs in Primary or at minimum should have her persona fleshed out to the same depth.

On the AI agent persona specifically: I want sharper "Jobs-to-be-Done" language. The agent's job is not "fix code." Its job is "complete a scoped task with enough context to succeed on the first attempt." That reframes the value Constellation provides -- it is not about dispatching work, it is about providing the context that makes single-attempt success possible.

Also: opportunity scoring. Dana's persona implies she saves 1-2 days per week. That is an extraordinary ROI claim. The market research says cross-repo coordination is the #1 pain point affecting polyrepo teams daily. We should connect Dana's time savings to the market data explicitly. The persona should not just assert the savings -- it should make them believable by grounding them in the specific mechanisms (atomic task dispatch, automated merge sequencing, graduated trust eliminating approval overhead for proven paths).

**Mary (Analyst):** I have been digging through the market research, and I found a treasure map that the personas only partially follow.

The market research identifies four customer segments: (1) Platform Engineering Teams at large enterprises, (2) Small-to-Mid Startup Engineering Teams, (3) DevOps/SRE Teams, and (4) AI-Augmented Development Teams. Dana maps to segment 2. Marcus could be in segment 1 or 2. The AI Agent persona maps to segment 4. But segment 3 -- DevOps/SRE -- is underrepresented. Priya touches it, but as a secondary persona she lacks the depth to represent this segment properly.

More importantly, the psychographic profiles in the market research tell us these users are "terminal-first, use Git extensively, and integrate tools through APIs and CI pipelines rather than standalone GUIs." Dana's persona reflects this -- CLI-primary. Good. But the market research also says there is "strong convention over configuration preference" and "skepticism toward tools that claim to solve all problems." Dana's persona does not show this skepticism. A believable Dana would be *initially skeptical* of Constellation. She has tried tools before. She has been burned by promises. The adoption narrative should acknowledge that she approaches Constellation with cautious hope, not immediate enthusiasm.

For Marcus: the market research says "63% of developers report that leaders do not understand their pain points." Marcus IS the leader in this case, but he is a technical leader who understands the pain because he lived it. That is a critical distinction worth making explicit -- Marcus is not a distant manager, he is a former Dana who still feels the pain but can no longer fix it hands-on.

One more data point: the market research says the "Hello World moment should occur within 10 minutes of installation." Dana's evaluation narrative says she runs `constellation init` and sees her polyrepo state "for the first time." That moment needs to land within 10 minutes. The persona should make this time-to-value explicit.

**Round 1 Key Insights:**
1. Dana needs sharper emotional specificity at the frustration peak and healthy skepticism during evaluation
2. The AI Agent persona should read more like a user story with a narrative arc, not a feature list
3. Marcus needs more personal dimension -- he is a former Dana who now supervises without tools
4. Time-to-value (10 minutes to "Hello World") should be explicit in the evaluation moment
5. The personas should connect to market research data points for grounding
6. Priya (DevOps/Platform Engineer) may be underweighted as a secondary persona given her gatekeeper role

---

## Round 2: Secondary Users and User Segment Coverage

**Agents:** Bob (Scrum Master), Mary (Analyst), Amelia (Developer)

---

**Bob (Scrum Master):** I am reading the secondary user section and I see two personas -- Priya (DevOps/Platform Engineer) and James (Engineering Manager). Let me apply my zero-tolerance-for-ambiguity lens.

Priya's description says she "manages CI/CD infrastructure, GitHub Actions workflows, and developer tooling for a 60-person engineering org with 40+ repos." That is a big org. But the product is being built by Trevor, a solo developer. Where is the solo developer persona? The person who IS Dana AND Marcus AND Priya in one? The person managing 5-15 repos alone, who is the entire "team," who needs Constellation because there is nobody else to coordinate with -- they are coordinating with *themselves across time*. The solo dev's cascade hell is not coordination with teammates; it is coordination with their own past decisions and future self.

This is not a hypothetical gap. Trevor is this person. The product should explicitly serve its creator's use case. I want a persona called something like "The Solo Polyrepo Developer" who represents the indie developer, small consultancy owner, or solo open-source maintainer managing multiple interconnected repos alone.

Second point: acceptance criteria for persona completeness. Each persona should have: (1) Name and context, (2) Problem experience with emotional specificity, (3) Current workarounds, (4) Success vision with concrete measurable outcome, (5) Interaction model. The primary personas have all five. The secondary personas have only Context, Needs, and Interaction Model. They are missing Problem Experience and Success Vision. Even secondary personas need enough flesh to guide feature prioritization.

**Mary (Analyst):** Bob raises an excellent point about the solo developer. Let me add market evidence.

The market research identifies "Small-to-Mid Startup Engineering Teams" as Segment 2, defined as "5-30 developers with 5-20 repositories." But it says nothing about solo developers or teams of 1-3. Yet GitHub data shows the majority of repositories are maintained by 1-3 contributors. The long tail of polyrepo users is overwhelmingly solo developers and tiny teams. These users cannot absorb the coordination tax at all -- they have no teammates to distribute it to.

Furthermore, the market research notes that developer tools follow "bottom-up adoption" where "individual developers or small teams trial the tool, demonstrate value, and then push for team/org-wide adoption." The solo developer IS the bottom of the funnel. If Constellation does not serve solo developers well, the bottom-up adoption motion breaks.

Now, about open-source maintainers specifically. Open-source projects are natural polyrepos -- a core library, bindings for different languages, documentation, example apps, deployment configs. An open-source maintainer managing `my-lib`, `my-lib-python`, `my-lib-docs`, `my-lib-examples`, and `my-lib-deploy` has the exact same cascade problem as an enterprise team. And open-source maintainers are the most influential segment for developer tool adoption -- they are the conference speakers, the blog writers, the GitHub stars generators. The market research explicitly identifies peer influence and conference speakers as the strongest adoption drivers. Open-source maintainers ARE those peers.

I would add an open-source maintainer as either a primary or secondary persona. This persona also validates the free tier / open-source core go-to-market strategy -- these users will not pay, but they will evangelize.

**Amelia (Developer):** Quick hits on what is missing.

`constellation.toml` needs a solo dev config path. Current architecture assumes team. Solo dev has no Priya -- they ARE Priya. Config should auto-generate from repo scan, no manual TOML editing required for first run.

The secondary personas lack technical specificity. Priya "manages CI/CD infrastructure" -- which CI? GitHub Actions? Jenkins? The persona should name the tools she integrates with. James "consumes outputs" -- which outputs? Health score JSON? Dashboard URL? Email digest? Slack webhook? Be specific about the integration surface.

Also: the primary/secondary split feels off. The split should be based on interaction frequency, not organizational seniority. Dana uses Constellation 20+ times/day. AI Agents use it continuously. Marcus uses it 2-3 times/day. Priya uses it weekly for maintenance. James uses it monthly. That frequency gradient is the right way to organize -- primary users interact daily or more, secondary users interact weekly or less.

**Round 2 Key Insights:**
1. Missing persona: Solo Polyrepo Developer -- the person who is Dana + Marcus + Priya in one
2. Open-source maintainers deserve a persona as both a real user segment and a strategic adoption catalyst
3. Secondary personas need the same structural completeness as primary personas (Problem Experience, Success Vision)
4. The primary/secondary split should be based on interaction frequency, not organizational role
5. Priya and James need more technical specificity about integration surfaces
6. Solo dev path needs explicit config and onboarding considerations (auto-discovery, no manual TOML)

---

## Round 3: User Journey and Interaction Models

**Agents:** Sally (UX Designer), Winston (Architect), Paige (Technical Writer)

---

**Sally (UX Designer):** The user journey section tells a good story, but it tells ONE story. Dana's story. And it is a team adoption story. Let me sketch what is missing.

The journey has five stages: Discovery, Evaluation, First Cascade, Trust Building, Team Adoption, Value Realization. This is a linear funnel that assumes the user arrives skeptical and becomes a champion. That works for Dana. But what about these alternative journeys?

*The Solo Developer Journey:* Discovery is the same (conference, blog post). But there is no "Team Adoption" stage -- the solo dev IS the team. Instead, the journey goes: Discovery, Evaluation, First Cascade, Trust Building, Workflow Integration (Constellation becomes part of the daily routine), and then potentially Community Evangelism (the solo dev writes a blog post or gives a talk). The value realization is personal productivity, not team metrics.

*The AI Agent Journey:* Agents do not "discover" Constellation. A human configures MCP tools for them. The agent's journey is: Configuration (human sets up MCP), First Task (agent receives its first structured task with cross-repo context), Feedback Loop (Constellation verifies, agent adjusts), Trust Earning (agent's path graduates from supervised to semi-auto). This is a fundamentally different journey because the "user" does not choose to adopt -- it is adopted into.

*The Crisis-Driven Journey:* The market research says "a production incident caused by polyrepo coordination failure creates urgency" as a purchase driver. This journey starts with a crisis, not a conference talk. The evaluation stage is compressed -- the team needs a solution NOW. Time-to-value is measured in hours, not weeks.

The current journey should remain as the primary narrative but be labeled as such, and the alternative journeys should be acknowledged.

**Winston (Architect):** I want to talk about the interaction models because they have architectural implications.

The product brief defines three interfaces: CLI, Tauri Dashboard, and MCP Server. The current personas map cleanly: Dana is CLI-primary, Marcus is Dashboard-primary, AI Agents are MCP-exclusively. But the architecture section of the CLAUDE.md says "Same core, multiple interfaces. The Rust backend will later power a CLI and web API. Keep it interface-agnostic."

The interaction model descriptions in the personas are good but they should make a stronger case for WHY each persona gravitates to their preferred interface. It is not arbitrary preference -- it is workflow context.

Dana uses CLI because she is already in a terminal managing repos. The cognitive cost of switching to a GUI mid-workflow is higher than typing a command. The CLI fits her flow state.

Marcus uses the Dashboard because his job is pattern recognition across the whole system. He needs spatial layout, color coding, and at-a-glance status. A terminal cannot provide the information density he needs for supervisory awareness.

AI Agents use MCP because they need structured, typed interfaces with no ambiguity. Natural language is a liability for agents -- structured tool schemas are the only reliable interaction pattern.

But here is what is missing: the interfaces should not be siloed per persona. Dana should ALSO use the Dashboard when investigating a complex cascade. Marcus should ALSO use CLI for quick approvals. The personas should describe primary AND secondary interface usage. Interface switching is a feature, not a bug -- it means the architecture is correctly interface-agnostic.

One more point on the trust-building arc. The graduated trust model (Level 1 through Level 4) is described in the Core Vision but the user journey only vaguely references it: "Trust levels for proven paths advance from human-approves-everything to semi-automatic." The journey should show specific trust transitions tied to specific cascade successes. For example: "After 5 successful pointer-only cascades on the compass-engine to compass-forge path, Constellation suggests advancing that path to Level 2 (semi-auto). Dana reviews the track record, approves. That path now auto-merges pointer bumps. She just got back 20 minutes per week on that single path alone." That is a concrete, measurable trust transition.

**Paige (Technical Writer):** I am reading this section as someone who would need to write the getting-started guide, and I see some gaps in the adoption narrative that would leave a new user confused.

The evaluation stage says Dana runs `constellation init` and "sees a complete view of her polyrepo state." But what does she see? The brief says "which repos are in sync, which are drifting, and how they connect." That is abstract. I want to see the ACTUAL output. Something like: "The terminal shows 12 repos in a tree structure. 9 are green (in sync). 2 are amber (1-3 days behind). 1 is red (8 days behind, 2 breaking changes detected). At the bottom: 'Health Score: 71/100. Run `constellation cascade compass-engine` to resolve the red drift.'" That is concrete. That is what she would actually see. That is the "Hello World" moment the market research says must happen within 10 minutes.

The "First Cascade" stage says the cascade "completes in 90 minutes with 15 minutes of Dana's active time." Those are great numbers, but they appear without grounding. How does the reader know that is good? Because the paragraph before should say "The cascade that used to take a full day" -- and it does. Good. But the comparison could be sharper: "What took her all of Tuesday last week completes by 10am Monday with two brief interruptions." Time anchors make the before/after tangible.

The "Success Vision" moments across all three primary personas are good but could be more viscerally satisfying. Dana's success moment is "I got two days back this week." Marcus's is the Slack pings dropping from 25/week to 3. The AI Agent's success is... completing a task. The agent's success vision lacks emotional weight because agents do not have emotions. But the HUMAN observing the agent's success does. The success vision for the agent persona should be told from the human supervisor's perspective: "Marcus watches Mission Control as 3 agents complete 12 review fixes across 4 repos in 20 minutes. Zero required his attention. He thinks: 'That would have taken Dana two days and she would have been frustrated the whole time.'"

For the trust-building narrative, I want to see the failure case too. The journey mentions "1 failed and rolled back cleanly" but does not describe the experience of that failure. A trust narrative is only compelling if it shows the system handling failure gracefully. Something like: "Cascade #9 hit a flaky test in compass-forge. Constellation paused the cascade, identified the failing test, and presented options: retry, skip with acknowledgment, or roll back. Dana chose retry. It passed. The cascade resumed and completed. Dana thought: 'If I had been doing this manually, I might not have caught that flaky test -- I would have merged anyway and debugged in production.'"

**Round 3 Key Insights:**
1. The user journey should acknowledge multiple journey types (team adoption, solo dev, AI agent, crisis-driven) not just one linear funnel
2. Interaction models should explain WHY each persona gravitates to their interface (workflow context, not arbitrary preference)
3. Personas should describe both primary AND secondary interface usage -- interface switching is a strength
4. Trust transitions should be specific and measurable (e.g., "after 5 successful cascades, path advances to Level 2")
5. The evaluation "Hello World" moment needs concrete terminal output, not abstract descriptions
6. Success visions should show failure handling alongside success -- trust is built by surviving failure gracefully
7. The AI Agent's success vision should be told from the human observer's perspective

---

## Enhanced Target Users Content

### Primary Users

#### Persona 1: The Polyrepo Developer -- "Dana"

**Name & Context:** Dana Chen, Senior Software Engineer at a 40-person startup running 12 microservice repos with shared libraries. 4 years of experience, comfortable with CLI tools, uses Claude Code and GitHub Copilot daily. She is the one who "knows how the repos connect" -- the team's informal polyrepo expert and its most critical single point of failure.

**Problem Experience:** Dana spends roughly 1-2 days per week on cross-repo coordination -- work that is invisible to sprint velocity metrics but dominates her actual calendar. Tuesday she updated the auth module in a shared library; by Wednesday afternoon she had created 8 PRs across 4 repos, copy-pasted between 3 AI tools 27 times, and was still chasing a breaking change that rippled from layer 2 to layer 4. At 4pm she realized she had spent the entire afternoon as a human switchboard between AI systems that could not talk to each other: copying a review comment from one tool, reformulating it as a coding prompt for another, checking whether the fix broke a third repo, and starting over. She maintains a spreadsheet tracking which repos are on which version of the shared library because no tool gives her that view. When she is on vacation, cross-repo changes stop -- nobody else understands the dependency relationships well enough to cascade safely.

Dana has seen tools promise to solve coordination problems before. She is pragmatic and skeptical of silver bullets. She will evaluate Constellation against her spreadsheet and her bash scripts -- and it needs to prove itself better than those workarounds within the first session.

**Current Workarounds:** Manual PR creation with git submodule pointer bumps, Dependabot for external deps only, a Slack channel where she posts "don't merge into forge until engine cascade lands," and a personal wiki page documenting cascade ordering. She has considered switching to a monorepo three times but cannot justify the migration cost for an established polyrepo with independent deployment pipelines and access control requirements.

**Success Vision:** Dana opens her terminal Monday morning. `constellation status` shows a compact summary:

```
Constellation Health: 84/100 (+3 from last week)
  Completed (weekend):  2 cascades (all green, auto-merged)
  Holding:              1 cascade (flaky test in compass-forge)
  Needs You:            3 judgment calls queued
  Drift:                0 repos critical, 1 repo amber
```

She reviews the 3 decisions in 15 minutes, approves 2, overrides 1 with a note. The holding cascade? She clicks into it, sees the flaky test identified and isolated, retries it -- green. The cascade resumes and completes while she starts writing feature code. By Tuesday, what used to consume her entire day is handled by 9:30am with two brief interruptions. She thinks: "I got two days back this week."

After a month, she notices the compass-engine to compass-forge path has been auto-merging pointer bumps without her involvement for two weeks -- 5 successful cascades earned that path Level 2 trust. She reviews the track record in the dashboard, confirms it matches her expectations, and approves advancing it. That single path saves her 20 minutes per week in approval overhead.

**Interaction Model:** CLI-primary. `constellation status` is the first command she runs each morning, right after `git fetch`. Uses the Tauri dashboard when she needs to understand the full graph topology, investigate a complex multi-layer cascade, or visually trace a blast radius. She gravitates to CLI because she is already in the terminal managing repos -- switching to a GUI mid-workflow breaks her flow state. Trusts Constellation more each week as it earns autonomy on proven paths, but reviews trust level advancements carefully before approving them.

---

#### Persona 2: AI Coding Agents -- "The Operators"

**Context:** AI coding agents (Claude Code sessions, Copilot Workspace, Cursor agents) are Constellation's primary operators -- the non-human users that execute the bulk of cascade work. This is a deliberate paradigm shift: Constellation is designed FOR agents, not as a tool that humans use with optional AI assistance. Agents are participants in the orchestration loop, not automation bolted onto a human workflow.

**Problem Experience:** Today, AI coding agents operate in single-repo isolation. An agent fixing code in repo B has no idea how that code is consumed by repos C and D above it. When given a batch of 20 review comments to fix, agents drop items, partially fix others, and lose track of progress. No tool provides them with cross-repo context, atomic task scoping, or verification loops. The result: humans spend more time supervising and correcting AI agent output than the agents save them -- the coordination tax of AI assistance.

**How Constellation Serves Them:**
- **Atomic task dispatch:** Each agent receives one scoped work unit with clear acceptance criteria, file-level scope constraints, and a diff budget calibrated to the task -- not a batch of 20 vague instructions. The agent's job is to complete a scoped task with enough context to succeed on the first attempt.
- **Cross-repo context injection:** "You are changing `auth_module.verify()` -- here is how it is called in 3 upstream repos across 7 call sites. Your change must remain compatible with these specific call signatures and return types."
- **Verification loops:** After each fix, Constellation verifies the result addresses the original review concern, checks that the diff stays within the declared scope, and validates that no public API surface changed without authorization -- before marking the task complete.
- **Intelligent sequencing:** Independent fixes dispatched in parallel across multiple agent sessions, dependent fixes sequenced automatically based on the cascade graph.

**Success Vision:** Marcus watches Mission Control as an AI agent receives a task via MCP: "Fix review comment #7 in compass-forge PR #234. Context: this function is called by compass-brand at lines 45, 112, and 289. Constraint: return type must remain `Result<AuthToken, AuthError>`. Scope: auth/token.rs only, estimated 3-8 lines changed." The agent fixes it in 40 seconds. Constellation verifies the fix addresses the original concern, confirms the diff is within scope, marks the task complete, and dispatches the next task. Three agents working in parallel complete 12 review fixes across 4 repos in 20 minutes. Zero items required human attention. Marcus thinks: "That would have taken Dana two days and she would have hated every minute of it."

**Interaction Model:** MCP server exclusively. Structured tool invocations with typed request and response schemas, no natural-language ambiguity. The agent communicates through well-defined tool endpoints: `constellation/get-task`, `constellation/submit-fix`, `constellation/get-context`. Task payloads include explicit scope constraints (files allowed, max lines, API surface locks) that serve as hard guardrails on agent behavior. The agent is a participant in the orchestration loop, not a user of a GUI.

---

#### Persona 3: The Engineering Lead -- "Marcus"

**Name & Context:** Marcus Rivera, Engineering Lead at a mid-size company with 15 developers and 25 repos spanning 3 product lines with shared infrastructure. He is responsible for team velocity, code quality, and making sure cross-repo changes do not break production. Marcus is a former Dana -- he spent 3 years as the team's polyrepo expert before moving into the lead role. He still feels the cascade pain viscerally even though he no longer writes cascade code himself. He knows exactly how much time his team wastes on coordination because he used to waste it himself.

**Problem Experience:** Marcus gets pinged on Slack 4-5 times a day about cascade issues: "Should I merge engine before forge?" "The auth cascade broke at layer 3, what do we do?" "Dana's on PTO, who can do the compass-brand cascade?" He spends 30% of his time as a human router for cross-repo decisions that require his institutional knowledge. He has no single view of polyrepo health -- he pieces it together from GitHub notifications, CI dashboards, and developer updates. His "polyrepo dashboard" is his mental model, and it is always slightly stale. When he is in meetings all afternoon, cross-repo decisions queue up in Slack and nothing moves.

**Current Workarounds:** A Monday morning "sync meeting" where the team reviews cross-repo state verbally (often inaccurate by Wednesday), a GitHub Project board that is always stale because nobody remembers to update it, and gut feel about which repos are drifting. He has tried to document cascade procedures but they are outdated within a week because the dependency relationships shift as the product evolves.

**Success Vision:** Marcus opens the Mission Control dashboard Monday morning. Three columns: In Progress (2 autonomous cascades running, both green with real-time progress indicators), Completed (3 weekend cascades summarized with outcomes -- "compass-engine v2.4.1 cascaded through forge and brand, all tests passing, auto-merged under Level 2 trust"), Queued (1 item in "Needs You" -- a cascade touching a foundation repo that requires human approval per the trust policy, with the AI's assessment: "Low risk, pointer-only bump, recommend approve"). Health score: 84/100, up from 71 last month. Trend arrow pointing up.

He approves the queued cascade with one click, reviews the weekend summary in 3 minutes, and shifts his attention to architecture planning. The Slack pings about cascade coordination have dropped from 25/week to 3 -- and those 3 are genuine judgment calls that benefit from his experience, not mechanical routing questions.

When cascade #14 fails mid-week due to a genuine breaking change in a shared type definition, Marcus watches Constellation pause the cascade, isolate the failure to a specific repo and test, and present three options with trade-off analysis. He picks the option that preserves the API contract, Constellation resumes with the adjusted approach, and the cascade completes. He thinks: "That would have been a 2-hour Slack fire drill last month."

**Interaction Model:** Dashboard-primary for big-picture awareness and health monitoring -- Marcus needs spatial layout and color coding to exercise supervisory pattern recognition across 25 repos, which a terminal cannot provide. CLI for quick approvals when he is already in a terminal session (`constellation approve 7`). Receives structured notifications (Slack webhook or desktop notification) when "Needs You" items arrive, with enough context to triage priority without opening the dashboard. Reviews trust policy settings monthly as Constellation earns autonomy on proven paths, and uses the dashboard's trust history view to validate advancement decisions.

---

### Secondary Users

#### The Solo Polyrepo Developer -- "Alex"

**Name & Context:** Alex Mercer, independent developer and open-source maintainer. Runs a popular Rust library ecosystem: the core library, language bindings for Python and Node, a documentation site, example applications, and deployment tooling -- 7 repos, all interconnected, all maintained by one person. Alex is Dana, Marcus, and Priya rolled into one. There is no team to distribute coordination work to.

**Problem Experience:** Alex's cascade problem is not coordination with teammates -- it is coordination with their own past decisions and future self. When the core library gets a breaking change, Alex has to update all 6 downstream repos personally, in the right order, testing each one. A Saturday afternoon release turns into a full weekend of cascading fixes. The worst part: there is nobody to review the cascade. Alex merges their own PRs, which means mistakes propagate silently. Last month, a type signature change in the core library broke the Python bindings in a way that only surfaced when a user filed an issue 3 weeks later.

**Current Workarounds:** A RELEASING.md file listing the cascade order (always slightly outdated), a bash script that bumps version pointers (breaks on any non-trivial change), and manually running tests across all repos in sequence. Alex has accepted that releases take a full day of focused time and schedules them accordingly.

**Success Vision:** Alex merges a breaking change to the core library Friday evening. Constellation detects the change, computes the cascade across all 6 downstream repos, dispatches AI agents to handle the mechanical updates (version bumps, call site adjustments, doc regeneration), and presents 2 decisions that need Alex's judgment. By Saturday morning, the cascade is complete -- all repos updated, all tests passing, all PRs auto-merged under Level 3 trust earned over 4 months. Alex reviews the summary over coffee, confirms everything looks right, and publishes the release. What used to consume an entire weekend is done before lunch.

**Interaction Model:** CLI exclusively. Alex does not need a dashboard for 7 repos -- the terminal output is sufficient. `constellation status` and `constellation cascade` are the two commands that matter. Configuration auto-generated from repo scan on first run, no manual TOML editing required. The zero-config path is critical for solo developers who have no Priya to handle setup.

---

#### DevOps / Platform Engineer -- "Priya"

**Name & Context:** Priya Sharma manages CI/CD infrastructure (GitHub Actions, self-hosted runners), developer tooling, and platform reliability for a 60-person engineering org with 40+ repos. She is the gatekeeper -- the person who decides whether new tools get installed on shared infrastructure, and the person who gets paged at 2am when they break.

**Problem Experience:** Priya has seen developer tools come and go. Most promise automation and deliver configuration headaches. Her nightmare scenario: a tool that creates 30 PRs across the org's repos, hits GitHub API rate limits, causes CI queues to back up, and she spends Monday morning cleaning up the mess. She evaluates every new tool through the lens of "what happens when this breaks?" and "who maintains this when the champion leaves?"

**Needs:** Integration with existing CI/CD pipelines (GitHub Actions workflow triggers, status check reporting). Configuration of trust policies, cascade scheduling windows (no cascades during release freeze), and repo tiers. Monitoring daemon health, resource utilization, and API rate limit consumption. Setting up the MCP server for AI agent integration with proper token scoping. She cares about operational reliability -- Constellation must not become a single point of failure. Graceful degradation when the daemon is down: repos continue to function normally, just without cascade automation.

**Success Vision:** Priya installs the Constellation daemon on the team's shared infrastructure. `constellation health --daemon` shows resource utilization, API rate limit headroom, and active operation count. She sets cascade scheduling windows ("no cascades Friday 2pm to Monday 8am during release freeze"), configures repo tiers, and sets global rate limits. After a month, she checks the operational logs: zero incidents, API usage well within budget, daemon uptime 99.97%. She adds Constellation to the platform team's monitoring dashboard alongside their other infrastructure and stops thinking about it. That is success.

**Interaction Model:** Config files (`constellation.toml`) and CLI administration. `constellation config`, `constellation daemon status`, log monitoring via standard log aggregation tools. Rarely uses the dashboard except for initial setup and troubleshooting. Evaluates Constellation the same way she evaluates any infrastructure: uptime, resource footprint, failure modes, and rollback procedures.

---

#### Engineering Manager -- "James"

**Name & Context:** James Park, VP of Engineering, oversees 3 product teams sharing infrastructure repos. He does not use Constellation directly but consumes its outputs. His concern is team velocity and whether the engineering organization is spending its time on product work or coordination overhead.

**Problem Experience:** James knows something is wrong with cross-repo coordination because sprint velocity metrics do not match his headcount. He has 15 engineers but the output looks like 10. The missing 5 engineer-equivalents are lost to coordination overhead, but he cannot quantify it because no tool measures "time spent on cascade management." When he asks Marcus about it, Marcus says "it takes a lot of time" but cannot give him a number to put in a budget justification.

**Needs:** Evidence that the polyrepo is healthy and the team is not wasting time on coordination. Weekly health score trends. Metrics showing time saved from automated cascades (developer-hours reclaimed). Visibility into which repos are bottlenecks. Justification data for tooling investment decisions. Constellation's metrics become the evidence he needs to defend engineering tooling budget to the CTO.

**Success Vision:** James opens his weekly engineering metrics dashboard. Constellation's widget shows: "Coordination overhead: 4.2 hrs/week (down from 18.6 hrs/week pre-Constellation). Cascades completed this sprint: 7, avg completion time: 47 min. Health score: 84/100." He includes these numbers in his quarterly engineering review. The CTO asks about expanding Constellation to the other product teams. James has the data to justify it.

**Interaction Model:** Dashboard read-only, probably weekly. Receives automated health reports via email or Slack digest. Uses metrics in sprint retrospectives and quarterly planning. Never touches the CLI or configuration -- that is Priya's domain.

---

### User Journey

#### Discovery to Adoption to Value Realization

**The Team Adoption Journey (Primary)**

**Discovery:** Dana hears about Constellation from a dev blog post about "the coordination tax of polyrepos" or a conference talk showing a live cascade demo. She recognizes her Tuesday cascade hell in the problem description -- the copy-paste between AI tools, the spreadsheet, the Slack channel serving as a lock manager. She shares the link with Marcus: "This is exactly what we need." Marcus forwards it to Priya: "Can you evaluate this?"

**Evaluation (Time-to-Value: Under 10 Minutes):** Dana installs Constellation locally. `constellation init` scans her workspace, discovers all 12 repos and their dependency relationships automatically, and generates a `constellation.toml` config. She runs `constellation status` and for the first time sees a complete view of her polyrepo state -- a compact terminal display showing 12 repos in a dependency tree, 9 in sync (green), 2 slightly behind (amber), 1 significantly drifted (red, 8 days behind with 2 detected breaking changes). Health score: 71/100. At the bottom: `Run 'constellation cascade compass-engine' to resolve critical drift.` Total time from install to this moment: 7 minutes. She thinks: "Nobody has ever shown me this before. This is my spreadsheet, but alive."

**First Cascade:** Dana triggers `constellation cascade compass-engine` after merging a shared library update. Constellation computes the blast radius (3 downstream repos, 5 PRs needed), presents a cost estimate ("estimated 45 min, 2 likely human decisions"), creates branches, dispatches AI agents to handle the mechanical fixes, and presents 2 judgment calls with full context and recommendations. The cascade that used to take her all of Tuesday completes by 10am Monday with 15 minutes of her active attention. Marcus sees the cascade complete in Mission Control and says nothing -- because nothing went wrong. That silence is the product working.

**First Failure (Trust-Building Moment):** Cascade #9 hits a flaky test in compass-forge. Constellation pauses the cascade, identifies the specific failing test with historical context ("this test has failed intermittently 3 times in the last 30 days"), and presents options: retry, skip with acknowledgment, or roll back. Dana chooses retry. The test passes. The cascade resumes and completes within 5 minutes. Dana thinks: "If I had been doing this manually, I would have merged anyway and spent Thursday debugging in production." The system earned trust not by being perfect, but by handling imperfection gracefully.

**Trust Graduation:** Over the next month, Constellation completes 12 cascades. 8 were fully autonomous (pointer bumps, no breaking changes). 3 required 1-2 human decisions. 1 failed and rolled back cleanly. After 5 successful pointer-only cascades on the compass-engine to compass-forge path, Constellation suggests advancing that path to Level 2 trust (semi-automatic: auto-merges pointer bumps, human approves code changes). Dana reviews the track record -- 5 cascades, 0 failures, average completion 12 minutes -- and approves. That path now handles routine updates without her involvement. She checks `constellation status` each morning instead of spending 2 hours on manual coordination.

**Team Adoption:** Priya installs the daemon on the team's shared infrastructure after evaluating operational reliability for 2 weeks. She configures cascade scheduling windows, repo tiers, and global rate limits. Marcus starts reviewing health scores in sprint retros -- the score becomes a shared team metric. Two more developers start using `constellation cascade` instead of manual PRs. The Monday sync meeting about cross-repo state gets replaced by a 2-minute review of Mission Control. Dana's wiki page documenting cascade ordering becomes obsolete because Constellation knows the ordering and enforces it.

**Value Realization:** After 3 months: coordination time dropped from 18.6 hours/week (team total) to 4.2 hours. Partial cascade states eliminated entirely. Dependency drift reduced from weeks of silent divergence to hours, auto-detected and auto-resolved for proven paths. The health score climbed from 71 to 84. Marcus presents the metrics to James, who approves expanding Constellation to the other two product teams. Dana has not updated her spreadsheet in 6 weeks. She forgot it existed.

**The Solo Developer Journey**

**Discovery:** Alex encounters Constellation while searching for "automate polyrepo releases" after a particularly painful weekend cascade across their open-source library ecosystem.

**Evaluation:** `constellation init` discovers 7 repos and maps their relationships. Alex sees the dependency tree and drift status in the terminal. No TOML editing required -- the auto-generated config correctly identified the core library as the foundation repo and the bindings as leaf repos. Time to first useful output: 4 minutes.

**First Cascade:** Alex triggers a cascade after a breaking change to the core library. Constellation dispatches AI agents to update all 6 downstream repos, presents 3 decisions, and completes the cascade in 35 minutes with 10 minutes of Alex's attention. The bash script that used to handle this (when it worked) took 3-4 hours of manual supervision.

**Workflow Integration:** After 2 months, Alex's release process is: merge to core library, review Constellation's cascade summary over coffee, approve, publish. Weekend releases become Friday evening releases. Alex writes a blog post about the experience. Three other open-source maintainers try Constellation. The bottom-up adoption flywheel begins.

**The Crisis-Driven Journey**

**Discovery:** A production incident caused by an uncoordinated cross-repo deployment surfaces a breaking change that had been silently drifting for 2 weeks. During the post-incident review, someone asks: "How do we prevent this from happening again?" The team searches for solutions and finds Constellation.

**Compressed Evaluation:** Time-to-value is measured in hours, not weeks. The team needs to see their drift state NOW. `constellation init` runs during the incident retrospective. The health score of 43/100 validates what they already suspected -- multiple repos are critically out of sync. The immediate value is not automation; it is visibility. For the first time, the team can see the full scope of their drift problem.

**Accelerated Adoption:** Trust builds faster because the pain is fresh and the alternative (another incident) is vivid. The team moves from manual-approval-everything to semi-automatic within 3 weeks instead of the typical 6-8 weeks.
