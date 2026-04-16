---
name: 'step-05-analyze-tech'
description: 'Analyze technology stack from package manifests and configuration files'
nextStepFile: './step-06-conditional-scan.md'
---

# Step 5: Analyze technology stack

## STEP GOAL:

To parse package manifests and configuration files to determine the complete technology stack, frameworks, architecture patterns, and version information.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Focus on tech stack extraction from manifests and configs
- 🚫 FORBIDDEN to read source code files beyond manifests/configs
- 💬 Present structured tech stack summary
- 🧹 After storing findings, purge detailed manifest data from context

## CONTEXT BOUNDARIES:

- Available: Project classification from step-03, existing docs from step-04
- Focus: Manifests, config files, dependency lists
- Limits: Read only manifests and config files, not source code

## MANDATORY SEQUENCE

### 1. Read package manifests

For each project part, read relevant manifest files based on detected project type:

- **JavaScript/TypeScript:** `package.json` (dependencies, devDependencies, scripts)
- **Rust:** `Cargo.toml` (dependencies, features)
- **Python:** `requirements.txt`, `pyproject.toml`, `Pipfile`
- **Go:** `go.mod`
- **Java:** `pom.xml`, `build.gradle`
- **Other:** Detect from project type

### 2. Extract technology stack

For each part, identify:

| Category | What to extract |
|----------|----------------|
| Language(s) | Primary and secondary languages, versions |
| Framework | Web framework, UI library, runtime |
| Database | ORM, database type, migration tool |
| Testing | Test runner, assertion library, coverage tool |
| Build | Bundler, compiler, build tool |
| Styling | CSS framework, preprocessor |
| State | State management library |
| API | HTTP client, API framework, GraphQL |

### 3. Detect architecture patterns

Based on directory structure and dependencies:
- Monolith vs microservices vs serverless
- MVC / layered / hexagonal / event-driven
- Client-server / desktop app / CLI tool
- Frontend architecture (SPA, SSR, SSG, islands)

### 4. Present tech stack summary

"**Technology stack analysis:**

[Present structured table per part]

**Architecture pattern:** [detected pattern]
**Key frameworks:** [list major ones]"

### 5. Update state file and proceed

Store tech stack data in state file `findings_summary.technology_stack[]`.
Update `completed_steps` with step-05 entry.

**Purge detailed manifest data from context.** Keep only the summary.

"**Tech stack analysis complete.** Moving to conditional scanning..."

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- All manifests parsed
- Tech stack correctly identified
- Architecture pattern detected
- Context purged after storing summary

### ❌ SYSTEM FAILURE:

- Missing major dependencies
- Not purging detailed data
- Reading source code instead of just manifests

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
