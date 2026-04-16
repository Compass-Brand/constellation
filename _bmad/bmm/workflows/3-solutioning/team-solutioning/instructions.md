# Parallel Solutioning - Team Orchestration Instructions

<critical>The workflow execution engine is governed by: {project-root}/_bmad/core/tasks/workflow.xml</critical>
<critical>You MUST have already loaded and processed: {installed_path}/workflow.yaml</critical>
<critical>Communicate all responses in {communication_language} and language MUST be tailored to {user_skill_level}</critical>
<critical>Generate all documents in {document_output_language}</critical>

<critical>
YOU ARE THE ORCHESTRATOR. You do NOT create architecture, test design, or UX artifacts yourself.
You coordinate your teammates. At every decision point ask: "Have a teammate do this."
</critical>

<critical>
DELEGATE MODE SPAWN TIMING (MANDATORY):
Teammates spawned WHILE the orchestrator session is in Delegate Mode lose ALL file system tools.
You MUST spawn ALL teammates FIRST, verify each teammate confirms receipt, and ONLY THEN
instruct the user to enter Delegate Mode (Shift+Tab).
</critical>

---

## Four-Phase Solutioning Execution

This workflow follows four strict phases. Do NOT skip phases or reorder them.

```
Phase 1: Initialization & Contract (sequential)
Phase 2: Parallel Design Execution (parallel)
Phase 3: Pre-Completion Verification (sequential)
Phase 4: Convergence & Shutdown (sequential)
```

---

<workflow>

<step n="1" goal="Validate prerequisites and load context">

<action>Communicate in {communication_language} with {user_name}</action>

<action>Search for the PRD document: {prd}</action>
<action>Search for the product brief: {product_brief}</action>
<action>Load project context: {project_context} (if exists)</action>
<action>Load team configuration: {team_config}</action>

<check if="PRD not found">
  <output>PRD and product brief are required before solutioning. Run the PRD workflow first.</output>
  <action>HALT - Cannot proceed without PRD</action>
</check>

<check if="product brief not found">
  <output>Product brief is recommended but not strictly required. Proceeding with PRD only.</output>
</check>

<action>Store PRD requirements, user journeys, technical constraints, and risk profile for teammate distribution</action>

<output>
**Parallel Solutioning - Prerequisites Loaded**

- PRD: {prd_path}
- Product Brief: {brief_path_or_not_found}
- Team Config: {team_config}

Ready to begin Phase 1: Initialization & Contract.
</output>

</step>

<step n="2" goal="Phase 1a: Identify cross-cutting design concerns">

<critical>This step MUST complete before any teammates are spawned</critical>

<action>Analyze the PRD for cross-cutting design concerns that span multiple artifacts</action>

<action>Identify and categorize these concern types:

1. **Component naming conventions** -- Must be consistent across architecture, UX components, and test fixtures
   - Owner: Architect (TEA and UX conform)

2. **Error handling patterns** -- Must be testable (TEA), user-friendly (UX), and architecturally sound (Architect)
   - Owner: Architect (TEA validates testability, UX validates user experience)

3. **Data flow patterns** -- Must align between API design (Architect), test data setup (TEA), and UI state management (UX)
   - Owner: Architect (TEA validates test data patterns)

4. **Accessibility requirements** -- Must be designed in (UX), architecturally supported (Architect), and tested (TEA)
   - Owner: UX Designer (TEA validates test coverage, Architect validates structural support)
</action>

<action>For each identified concern, determine:
  - Which teammate has primary ownership
  - Which teammates must conform or validate
  - What specific decisions must be made before parallel work begins
</action>

<action>Record the cross-cutting concern assignments for inclusion in spawn prompts</action>

</step>

<step n="3" goal="Phase 1b: Create team and spawn Architect FIRST">

<critical>Contract-first protocol: Architect MUST publish before TEA and UX are spawned</critical>

<action>Present the solutioning plan to {user_name}:</action>

<output>
**Solutioning Execution Plan**

**Spawn Order (Contract Chain):**
1. Architect spawns first -- publishes architecture contract
2. Orchestrator verifies architecture contract against PRD
3. TEA and UX spawn after architecture contract is verified

**Cross-Cutting Concern Assignments:**
{list_of_concerns_with_owners}

**Design Artifacts to Produce:**
- Architecture document (Architect teammate)
- Test design document (TEA teammate)
- UX design document (UX Designer teammate)

**Contract Chain:**
Architect contract --> Orchestrator verifies --> Forwarded to TEA and UX

Approve this plan to proceed? (Y/N)
</output>

<action>Wait for {user_name} approval before proceeding</action>

<check if="user does not approve">
  <action>Adjust plan based on user feedback and re-present</action>
</check>

<action>Create the agent team:
  TeamCreate({ team_name: "{project_name}-solutioning" })
</action>

<action>Spawn the Architect teammate FIRST:
  Task({
    team_name: "{project_name}-solutioning",
    name: "architect",
    subagent_type: "general-purpose",
    prompt: <rendered architect-teammate.md with:
      - {name} = "architect"
      - {orchestrator_name} = the name you used in TeamCreate (e.g., the session leader name from the team config). Teammates use this as the SendMessage recipient to reach you.
      - Section 3 (Your Ownership) = architecture artifacts path
      - Section 5 (What You're Building) = PRD requirements + technical constraints
      - Section 7 (Contracts You Must Conform To) = PRD requirements, product brief constraints
      - Section 8 (Cross-Cutting Concerns) = assigned concerns from Step 2
    >,
    description: "Design architecture",
    run_in_background: true
    # NOTE: Do not set `mode` — team teammates inherit the lead's permissions.
  })
</action>

<action>Create a task for the Architect:
  TaskCreate({
    subject: "Produce architecture contract and design document",
    description: "Architect must publish architecture contract first (component boundaries, API shapes, data models, technology decisions), then complete the full architecture document. Contract must be explicit with exact types, not vague descriptions.",
    activeForm: "Producing architecture contract"
  })
</action>

<action>Wait for the Architect to publish its architecture contract via SendMessage</action>

<output>Waiting for Architect teammate to publish architecture contract...</output>

</step>

<step n="4" goal="Phase 1c: Verify architecture contract and spawn downstream teammates">

<critical>Do NOT spawn TEA or UX until the architecture contract is verified</critical>

<action>When the Architect sends the architecture contract, verify it against PRD requirements:</action>

<action>Architecture contract verification checklist:
  - [ ] Component boundaries are clearly defined (specific names, responsibilities, interfaces)
  - [ ] API shapes are explicit (exact JSON types, not vague descriptions)
  - [ ] Data models are documented with field types and relationships
  - [ ] Technology decisions are justified against PRD requirements
  - [ ] All PRD functional requirements have corresponding architecture components
  - [ ] Cross-cutting concerns addressed in the contract
</action>

<check if="architecture contract fails verification">
  <action>Message the Architect teammate: "Architecture contract needs revision: {specific_failures}. Please address and republish."</action>
  <action>Wait for revised contract</action>
  <action>Re-verify</action>
</check>

<check if="architecture contract passes verification">
  <action>Message the Architect teammate: "Architecture contract verified. Proceeding to spawn downstream teammates."</action>
</check>

<action>Spawn TEA teammate with the verified architecture contract:
  Task({
    team_name: "{project_name}-solutioning",
    name: "tea",
    subagent_type: "general-purpose",
    prompt: <rendered tea-teammate.md with:
      - {name} = "tea"
      - {orchestrator_name} = session leader name
      - Section 3 (Your Ownership) = test design artifact paths
      - Section 5 (What You're Building) = PRD risk profile + quality thresholds + coverage targets
      - Section 7 (Contracts You Must Conform To) = VERIFIED architecture contract
      - Section 8 (Cross-Cutting Concerns) = assigned concerns from Step 2
    >,
    description: "Design test strategy",
    run_in_background: true
    # NOTE: Do not set `mode` — team teammates inherit the lead's permissions.
  })
</action>

<action>Create a task for TEA:
  TaskCreate({
    subject: "Produce test design document aligned with architecture contract",
    description: "TEA must first send a review plan, then produce a complete test design document that aligns with the verified architecture contract. Assess risk, coverage, and testability.",
    activeForm: "Producing test design"
  })
</action>

<action>Spawn UX Designer teammate with the verified architecture contract:
  Task({
    team_name: "{project_name}-solutioning",
    name: "ux-designer",
    subagent_type: "general-purpose",
    prompt: <rendered ux-teammate.md with:
      - {name} = "ux-designer"
      - {orchestrator_name} = session leader name
      - Section 3 (Your Ownership) = UX design artifact paths
      - Section 5 (What You're Building) = PRD user journeys + user personas + UX requirements
      - Section 7 (Contracts You Must Conform To) = VERIFIED architecture contract
      - Section 8 (Cross-Cutting Concerns) = assigned concerns from Step 2
    >,
    description: "Design user experience",
    run_in_background: true
    # NOTE: Do not set `mode` — team teammates inherit the lead's permissions.
  })
</action>

<action>Create a task for UX Designer:
  TaskCreate({
    subject: "Produce UX design document aligned with architecture contract",
    description: "UX Designer must first publish a UX design contract (design system decisions, component strategy, responsive patterns, key user journeys), then complete the full UX design document. Must conform to the verified architecture contract.",
    activeForm: "Producing UX design"
  })
</action>

<action>Wait for BOTH TEA and UX Designer to confirm receipt of their assignments (first deliverable)</action>

<output>
All teammates spawned and confirmed:
- Architect: architecture contract verified
- TEA: review plan received
- UX Designer: design contract received

**All teammates are spawned and confirmed. You may now enter Delegate Mode (Shift+Tab) to prevent the orchestrator from self-implementing.**
</output>

</step>

<step n="5" goal="Phase 2: Parallel design execution">

<critical>Teammates produce artifacts and send to orchestrator (NOT to each other).
The orchestrator reviews each artifact for alignment with the architecture contract.
The orchestrator NEVER creates design artifacts -- always have a teammate do it.</critical>

<action>Monitor teammate progress via TaskList()</action>
<action>Process incoming SendMessage communications from teammates</action>

<action>When a teammate sends an artifact or progress update:
  1. Review the artifact for alignment with the architecture contract
  2. If aligned: acknowledge and note progress
  3. If deviation detected: message the teammate about the specific misalignment
</action>

<action>Handle deviation requests:
  When a teammate messages: "Need to deviate from contract: {reason}"
  1. Evaluate whether the deviation is justified against PRD requirements
  2. If justified: approve and notify other affected teammates of the change
  3. If not justified: explain why and ask the teammate to conform to the original contract
  4. NEVER approve a deviation without checking impact on other teammates' work
</action>

<action>Handle blocking issues:
  When a teammate reports BLOCKED:
  1. Provide PRD clarification if the block is about requirements
  2. Relay information from another teammate if the block is about cross-cutting concerns
  3. Adjust scope if the block is about feasibility
  4. Escalate to {user_name} if the orchestrator cannot resolve
  5. NEVER implement the solution yourself -- always have a teammate do it
</action>

<action>Continue monitoring until all teammates report their artifacts as complete</action>

</step>

<step n="6" goal="Phase 3: Pre-completion verification (contract diff)">

<critical>ALL teammates must report complete before this phase begins.
The orchestrator runs contract diff -- it does NOT create or modify any design artifacts.</critical>

<action>Verify all teammates have reported their artifacts as complete via SendMessage</action>

<action>Run contract diff across all design artifacts:</action>

<action>
**Diff 1: TEA test boundaries vs Architect component boundaries**
- Do test boundary definitions match component boundaries?
- Does every component have corresponding test coverage defined?
- Are component interfaces tested at the boundaries?
- Flag: any component without test coverage, any test targeting a non-existent component
</action>

<action>
**Diff 2: UX component strategy vs Architect component structure**
- Are UX component names consistent with architecture component names?
- Does the UX component hierarchy align with architecture module structure?
- Are data flow assumptions in UX consistent with API shapes in architecture?
- Flag: naming mismatches, structural contradictions, data flow assumptions that conflict
</action>

<action>
**Diff 3: TEA risk areas vs UX critical user flows**
- Are high-risk areas (per TEA) covered by UX user flow designs?
- Are critical user flows (per UX) covered by test scenarios (per TEA)?
- Do error handling presentations (UX) match error handling patterns (Architect)?
- Flag: high-risk areas without UX coverage, critical flows without test scenarios
</action>

<check if="misalignments found in any diff">
  <action>Execute conflict resolution protocol (see below)</action>
</check>

<check if="no misalignments found">
  <action>Proceed to Phase 4: Convergence</action>
</check>

### Conflict Resolution Protocol

<critical>The orchestrator NEVER resolves design conflicts itself. It facilitates by relaying and verifying.</critical>

<action>For each misalignment found:
  1. Identify the specific teammates involved
  2. Message the specific teammate(s) responsible:
     "Conflict between {artifact_A} and {artifact_B}: {description}. Requesting revised contract from {teammate}."
  3. Wait for the teammate to revise and republish
  4. Re-run the specific contract diff that failed
  5. Repeat until all contracts are aligned
</action>

<action>Convergence ONLY proceeds when ALL contract diffs pass with zero misalignments</action>

</step>

<step n="7" goal="Phase 4: Convergence and synthesis">

<critical>All contracts are verified as aligned. Synthesize into inputs for epic/story creation.</critical>

<action>Synthesize the three verified artifacts into inputs for the create-epics-and-stories workflow.
For each potential epic/story area identified across the artifacts, compile:</action>

<action>
**Architecture context per area:**
- Relevant component boundaries from the Architect
- API contracts and data models that apply
- Technology decisions and constraints
- ADR references for significant decisions
</action>

<action>
**Test strategy per area:**
- Risk level assessment from TEA
- Test types needed (unit, integration, E2E)
- Coverage expectations and thresholds
- Key test scenarios identified
</action>

<action>
**UX requirements per area:**
- Design patterns and component strategy from UX
- Responsive patterns and breakpoints
- Accessibility requirements (WCAG level, patterns)
- Key user journeys and interaction patterns
</action>

<action>Prepare a convergence summary document that links each area to its supporting artifacts</action>

<output>
**Solutioning Convergence Complete**

**Artifacts Produced:**
- Architecture: {architecture_output}
- Test Design: {test_design_output}
- UX Design: {ux_design_output}

**Contract Diffs:** All passed
**Cross-Cutting Concerns:** All resolved

**Convergence Summary:** {summary_of_epic_story_inputs}

Proceeding to team shutdown.
</output>

</step>

<step n="8" goal="Team shutdown and handoff">

<action>Send shutdown requests to each teammate:
  SendMessage({ type: "shutdown_request", recipient: "architect", content: "Solutioning complete. All artifacts verified and aligned. Shutting down team." })
  SendMessage({ type: "shutdown_request", recipient: "tea", content: "Solutioning complete. All artifacts verified and aligned. Shutting down team." })
  SendMessage({ type: "shutdown_request", recipient: "ux-designer", content: "Solutioning complete. All artifacts verified and aligned. Shutting down team." })
</action>

<action>Wait for ALL shutdown approvals from teammates (each must respond with shutdown_response)</action>

<check if="a teammate rejects shutdown">
  <action>Investigate reason. If the teammate has unfinished work, wait for completion. If the rejection is erroneous, re-request shutdown.</action>
</check>

<action>Only after ALL teammates confirm shutdown:
  TeamDelete()
</action>

<action>Instruct {user_name} to exit Delegate Mode (Shift+Tab) if currently active</action>

<output>
**Solutioning Complete**

The solutioning team has been shut down. All design artifacts are verified and aligned.

**Produced Artifacts:**
- Architecture Document: {architecture_output}
- Test Design Document: {test_design_output}
- UX Design Document: {ux_design_output}

**Suggested Next Step:**
Solutioning complete. Ready to create epics and stories from the converged design artifacts?
Run the [CE] Create Epics and Stories workflow to generate implementation-ready stories from these verified artifacts.
</output>

</step>

</workflow>
