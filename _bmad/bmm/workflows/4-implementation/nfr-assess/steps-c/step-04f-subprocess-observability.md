---
name: 'step-04f-subprocess-observability'
description: 'Subprocess: Observability & Logging NFR assessment'
subprocess: true
outputFile: '{test_artifacts}/temp/tea-nfr-observability-{{timestamp}}.json'
---

# Subprocess 4F: Observability & Logging NFR Assessment

## SUBPROCESS CONTEXT

This is an **isolated subprocess** running in parallel with other NFR domain assessments.

**Your task:** Assess OBSERVABILITY & LOGGING NFR domain only.

---

## MANDATORY EXECUTION RULES

- ✅ Assess OBSERVABILITY & LOGGING only (not security, performance, reliability, scalability)
- ✅ Output structured JSON to temp file
- ❌ Do NOT assess other NFR domains

---

## SUBPROCESS TASK

### 1. Observability Assessment Categories

**Assess the following observability dimensions:**

**A) Wide Event Implementation:**

- Are wide events (canonical log lines) used — one context-rich event per request per service?
- Are events built throughout the request lifecycle and emitted once at completion?
- Are events emitted in a `finally` block (or equivalent) to ensure emission on both success and failure?
- Do wide events capture outcome (success/error), status codes, and duration?

**B) Context Richness:**

- High cardinality fields present: user IDs, request IDs, transaction IDs (millions of unique values)
- High dimensionality: 20+ fields per event enabling flexible querying
- Business context included: user subscription tier, cart/order value, feature flags, account age
- Environment context included: commit hash, service version, region, instance ID, deployment ID
- Are events rich enough to investigate "unknown unknowns" — issues not anticipated at write time?

**C) Logger Architecture:**

- Single logger instance configured at startup and imported everywhere?
- Logger base configuration includes environment context automatically?
- No scattered console.log/println/debug calls bypassing the logger?
- No multiple logger instances created in different files?

**D) Middleware Pattern:**

- Logging infrastructure (timing, status, environment, emission) handled in middleware?
- Request handlers only add business-specific context to the wide event?
- Clear separation between infrastructure logging and business context enrichment?

**E) Request ID Correlation:**

- Every request assigned a unique ID at the edge?
- Request ID propagated across all service hops via headers (e.g., `x-request-id`)?
- All wide events include the request ID for cross-service tracing?
- Can a single request be traced end-to-end across all services?

**F) Format & Schema Consistency:**

- All log output in structured JSON format (no unstructured strings)?
- Consistent field naming schema across all services?
- Simplified log levels (info and error) or justified deviation?
- Schema documented and shared across services?

**G) Anti-Pattern Detection:**

- Scattered log lines: multiple log calls per request handler
- Unstructured strings: `console.log('something happened')`
- Missing business context: technical-only logging
- Missing environment context: no deployment/version info
- Inconsistent field names across services
- Excessive log levels without justification

### 2. Risk Assessment

For each category, determine status:

- **PASS**: Properly implemented following wide event best practices
- **CONCERN**: Partially implemented or inconsistent across codebase
- **FAIL**: Not implemented or relying on scattered/unstructured logging
- **N/A**: Not applicable to this system (e.g., no request handling)

### 3. Maturity Assessment

**Observability maturity levels:**

- **Level 1 - Ad Hoc**: Scattered console.log, no structure, no correlation
- **Level 2 - Basic**: Structured JSON logging but scattered across handlers, no wide events
- **Level 3 - Consistent**: Wide events implemented, single logger, middleware pattern
- **Level 4 - Rich**: High cardinality, business context, environment context, request correlation
- **Level 5 - Exemplary**: All Level 4 plus consistent schema across services, queryable for unknown unknowns

---

## OUTPUT FORMAT

```json
{
  "domain": "observability",
  "risk_level": "MEDIUM",
  "maturity_level": 3,
  "maturity_label": "Consistent",
  "findings": [
    {
      "category": "Wide Events",
      "status": "PASS",
      "description": "Wide events implemented with finally-block emission",
      "evidence": ["src/middleware/wideEvent.ts", "All handlers enrich via c.get('wideEvent')"],
      "recommendations": []
    },
    {
      "category": "Context Richness",
      "status": "CONCERN",
      "description": "Business context missing from 3 of 8 request handlers",
      "evidence": ["src/handlers/search.ts - no user context", "src/handlers/export.ts - no feature flags"],
      "recommendations": ["Add user subscription tier to search handler", "Add feature flags to export handler", "Establish minimum required business context fields"]
    },
    {
      "category": "Request Correlation",
      "status": "FAIL",
      "description": "Request ID not propagated to background job service",
      "evidence": ["src/jobs/processor.ts - no requestId in job context", "No x-request-id header on internal API calls"],
      "recommendations": ["URGENT: Add requestId to job queue payloads", "Propagate x-request-id on all internal HTTP calls"]
    }
  ],
  "anti_patterns_detected": [
    {
      "pattern": "Scattered log lines",
      "occurrences": 12,
      "files": ["src/handlers/legacy.ts", "src/services/payment.ts"],
      "severity": "MEDIUM"
    }
  ],
  "compliance": {
    "wide_events": "PASS",
    "single_logger": "PASS",
    "middleware_pattern": "PASS",
    "request_correlation": "FAIL",
    "business_context": "PARTIAL",
    "environment_context": "PASS",
    "structured_json": "PASS",
    "consistent_schema": "PASS"
  },
  "priority_actions": [
    "Propagate request ID to background job service (URGENT)",
    "Add business context to 3 handlers missing it",
    "Refactor 12 scattered log lines into wide event enrichment"
  ],
  "summary": "Observability posture is MEDIUM risk at maturity Level 3. Wide event foundation is solid but request correlation gap in job service and missing business context in 3 handlers need attention."
}
```

---

## EXIT CONDITION

Subprocess completes when JSON output written to temp file.

**Subprocess terminates here.**
