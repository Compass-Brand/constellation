# Documentation standards

Organization documentation standards extracted from the writing-documentation skill. All generated documentation must comply with these standards.

## Diataxis framework

Generated docs must follow the four-quadrant model:

| Quadrant | Orientation | Purpose | Example docs |
|----------|------------|---------|-------------|
| Tutorial | Learning | Step-by-step, verifiable outcomes | Getting-started guides |
| How-To | Task | Prerequisites, steps, verification, troubleshooting | development-guide.md |
| Reference | Information | Exhaustive, consistent format, code examples | api-contracts.md, data-models.md |
| Explanation | Understanding | Rationale, design philosophy, trade-offs | architecture.md |

Cross-link between quadrants: tutorials link to reference for parameter details, how-to guides link to explanation for rationale.

## Style guide

All generated documentation must follow:

- **Headings:** Sentence case ("Getting started" not "Getting Started")
- **Code blocks:** Fenced with language identifiers (never unlabeled)
- **Links:** Descriptive link text (never "click here")
- **Heading hierarchy:** One h1, sequential levels, no skipping
- **Tables:** Use for structured data with 3+ attributes (max ~10 rows, link to full reference)
- **Inline code:** For file names, commands, variable names, paths
- **Internal links:** Use relative paths
- **Lists:** Parallel structure within each list

## Architecture documentation

- **C4 model:** Context → Container → Component → Code levels
- **Diagrams:** Mermaid syntax (version-controlled, renderable in GitHub/GitLab)
- **ADRs:** MADR format if architectural decisions discovered
- **Component deep-dives:** Responsibilities, public interfaces, data flow, dependencies, failure modes
- **Living docs:** Include "last reviewed" dates

## Review standards (two-layer)

### Layer 1: Content quality

- Right sections for the document type
- Accurate against actual codebase
- Audience-appropriate language and depth
- Runnable code examples (where applicable)

### Layer 2: Mechanical health

- No broken internal links
- No stale content (outdated references)
- Consistent terminology throughout
- Proper formatting (headings, code fences, tables)
- No orphaned references
- Accessible markup
- No TODO/TBD placeholders remaining (unless explicitly deferred)

## Incomplete doc convention

Use `_(To be generated)_` as placeholder text for documents that will be generated in a later step or on user request.
