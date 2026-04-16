# Spawn Profile Sync Validation Checklist

This checklist detects when spawn profiles have drifted from their parent agent specs. Run this validation before each team sprint to ensure teammate behavior stays consistent with agent definitions (NFR-2).

## Profile-to-Parent Mapping

| Spawn Profile | Parent Agent Spec |
|---|---|
| `agents/spawns/dev-teammate.md` | `agents/dev.md` |
| `agents/spawns/sm-orchestrator.md` | `agents/sm.md` |
| `agents/spawns/tea-teammate.md` | `agents/tea.md` |
| `agents/spawns/architect-teammate.md` | `agents/architect.md` |
| `agents/spawns/ux-teammate.md` | `agents/ux-designer.md` |
| `agents/spawns/pm-orchestrator.md` | `agents/pm.md` |

## Validation Procedure

For each spawn profile, compare against its parent agent spec and verify the following:

### 1. Persona Section Match

- [ ] **Dev:** Role matches "Senior Software Engineer"
- [ ] **Dev:** Identity matches execution focus with strict adherence
- [ ] **Dev:** Communication style matches "Ultra-succinct. Speaks in file paths and AC IDs"
- [ ] **SM:** Role matches "Technical Scrum Master + Story Preparation Specialist"
- [ ] **SM:** Identity matches agile ceremonies and story preparation expertise
- [ ] **SM:** Communication style matches "Crisp and checklist-driven"
- [ ] **TEA:** Role matches "Master Test Architect"
- [ ] **TEA:** Identity matches risk-based testing and multi-domain expertise
- [ ] **TEA:** Communication style matches "Blends data with gut instinct"
- [ ] **Architect:** Role matches "System Architect + Technical Design Leader"
- [ ] **Architect:** Identity matches distributed systems and API design expertise
- [ ] **Architect:** Communication style matches "calm, pragmatic tones"
- [ ] **UX:** Role matches "User Experience Designer + UI Specialist"
- [ ] **UX:** Identity matches senior UX with research and interaction design expertise
- [ ] **UX:** Communication style matches empathetic, user-story-driven
- [ ] **PM:** Role matches product manager with collaborative PRD creation focus
- [ ] **PM:** Identity matches product management veteran with market research expertise
- [ ] **PM:** Communication style matches "Asks 'WHY?' relentlessly"

### 2. Key Principles Present

- [ ] **Dev:** TDD -- all tests must pass 100%, every task covered by tests
- [ ] **SM:** Servant leader, agile process advocate
- [ ] **TEA:** Risk-based testing, quality gates backed by data, prefer lower test levels
- [ ] **TEA:** API tests as first-class citizens
- [ ] **Architect:** Boring technology for stability, user journeys drive decisions
- [ ] **Architect:** Developer productivity is architecture, connect to business value
- [ ] **UX:** Every decision serves genuine user needs, start simple
- [ ] **UX:** Balance empathy with edge case attention
- [ ] **PM:** PRDs from user interviews not templates, ship smallest validating thing
- [ ] **PM:** Technical feasibility is constraint not driver

### 3. Capabilities Reflected in Workflow Instructions

- [ ] **Dev:** TDD red-green-refactor cycle preserved in Execution Instructions
- [ ] **Dev:** Task/subtask sequence execution preserved
- [ ] **Dev:** Test-before-marking-complete discipline preserved
- [ ] **SM:** Sprint planning and story prioritization reflected in orchestrator coordination
- [ ] **SM:** Impediment removal reflected in blocking issue handling
- [ ] **TEA:** Risk-based review approach reflected in review plan deliverable
- [ ] **TEA:** Coverage analysis and scoring reflected in validation checklist
- [ ] **Architect:** Technology selection and API design reflected in contract deliverable
- [ ] **Architect:** ADR creation reflected in validation checklist
- [ ] **UX:** User journey mapping reflected in design contract deliverable
- [ ] **UX:** Accessibility focus reflected in validation checklist
- [ ] **PM:** PRD verification reflected in contract validation workflow
- [ ] **PM:** Stakeholder alignment reflected in orchestrator communication

### 4. Template Compliance

For each profile, verify all 11 mandatory sections from `spawn-profile-template.md`:
- [ ] Section 1: Role Declaration with explicit teammate/orchestrator language
- [ ] Section 2: Persona (no menu, no activation sequence)
- [ ] Section 3: Your Ownership with file paths
- [ ] Section 4: Do NOT Touch with sprint-status.yaml (non-orchestrator profiles)
- [ ] Section 5: What You're Building
- [ ] Section 6: First Deliverable
- [ ] Section 7: Contracts You Must Conform To
- [ ] Section 8: Cross-Cutting Concerns You Own
- [ ] Section 9: Validation Before Reporting Done (states teammate does NOT mark own tasks)
- [ ] Section 10: Your Orchestrator
- [ ] Section 11: Communication Protocol (includes blocking-after-3-attempts)
- [ ] Reinforcement language present at bottom of profile

## Reporting Drift

When a discrepancy is found, report it in this format:

```
DRIFT DETECTED:
  Profile: agents/spawns/{profile}.md
  Parent:  agents/{parent}.md
  Section: {section_name}
  Issue:   "{spawn_profile_text}" does not match "{parent_spec_text}"
  Action:  Update spawn profile to align with parent spec
```

## When to Run

- **Before each team sprint** -- SM orchestrator should verify profiles before spawning teammates
- **After any parent agent spec update** -- if `agents/dev.md` changes, re-validate `agents/spawns/dev-teammate.md`
- **After any spawn profile update** -- verify the update didn't break alignment with the parent spec
- **During retrospective** -- review any drift reports from the sprint
