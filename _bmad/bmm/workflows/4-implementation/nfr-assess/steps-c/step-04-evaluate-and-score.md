---
name: 'step-04-evaluate-and-score'
description: 'Orchestrate parallel NFR domain assessments (5 subprocesses)'
nextStepFile: './step-04e-aggregate-nfr.md'
---

# Step 4: Orchestrate Parallel NFR Assessment

## STEP GOAL

Launch 5 parallel subprocesses to assess independent NFR domains simultaneously for maximum performance.

## MANDATORY EXECUTION RULES

- 📖 Read the entire step file before acting
- ✅ Speak in `{communication_language}`
- ✅ Launch FIVE subprocesses in PARALLEL
- ✅ Wait for ALL subprocesses to complete
- ❌ Do NOT assess NFRs sequentially (use subprocesses)

---

## EXECUTION PROTOCOLS:

- 🎯 Follow the MANDATORY SEQUENCE exactly
- 💾 Wait for subprocess outputs
- 📖 Load the next step only when instructed

---

## MANDATORY SEQUENCE

### 1. Prepare Subprocess Inputs

**Generate unique timestamp:**

```javascript
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
```

**Prepare context:**

```javascript
const subprocessContext = {
  system_context: /* from Step 1 */,
  nfr_thresholds: /* from Step 2 */,
  evidence_gathered: /* from Step 3 */,
  timestamp: timestamp
};
```

---

### 2. Launch 5 Parallel NFR Subprocesses

**Subprocess A: Security Assessment**

- File: `./step-04a-subprocess-security.md`
- Output: `{test_artifacts}/temp/tea-nfr-security-${timestamp}.json`
- Status: Running... ⟳

**Subprocess B: Performance Assessment**

- File: `./step-04b-subprocess-performance.md`
- Output: `{test_artifacts}/temp/tea-nfr-performance-${timestamp}.json`
- Status: Running... ⟳

**Subprocess C: Reliability Assessment**

- File: `./step-04c-subprocess-reliability.md`
- Output: `{test_artifacts}/temp/tea-nfr-reliability-${timestamp}.json`
- Status: Running... ⟳

**Subprocess D: Scalability Assessment**

- File: `./step-04d-subprocess-scalability.md`
- Output: `{test_artifacts}/temp/tea-nfr-scalability-${timestamp}.json`
- Status: Running... ⟳

**Subprocess F: Observability & Logging Assessment**

- File: `./step-04f-subprocess-observability.md`
- Output: `{test_artifacts}/temp/tea-nfr-observability-${timestamp}.json`
- Status: Running... ⟳

---

### 3. Wait for All Subprocesses

```
⏳ Waiting for 5 NFR subprocesses to complete...
  ├── Subprocess A (Security): Running... ⟳
  ├── Subprocess B (Performance): Running... ⟳
  ├── Subprocess C (Reliability): Running... ⟳
  ├── Subprocess D (Scalability): Running... ⟳
  └── Subprocess F (Observability): Running... ⟳

[... time passes ...]

✅ All 5 NFR subprocesses completed!
```

---

### 4. Performance Report

```
🚀 Performance Report:
- Execution Mode: PARALLEL (5 NFR domains)
- Total Elapsed: ~max(all subprocesses) minutes
- Sequential Would Take: ~sum(all subprocesses) minutes
- Performance Gain: ~75% faster!
```

---

### 5. Proceed to Aggregation

Load next step: `{nextStepFile}`

The aggregation step will:

- Read all 5 NFR domain outputs
- Calculate overall risk level
- Aggregate compliance status
- Identify cross-domain risks
- Generate executive summary

---

## EXIT CONDITION

Proceed when all 5 subprocesses completed and outputs exist.

---

## 🚨 SYSTEM SUCCESS METRICS

### ✅ SUCCESS:

- All 5 NFR subprocesses completed
- Parallel execution achieved ~75% performance gain

### ❌ FAILURE:

- One or more subprocesses failed
- Sequential assessment instead of parallel
