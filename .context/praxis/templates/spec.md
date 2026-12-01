# Feature: [Name]

## Problem Statement

[What problem are we solving and why?]

## Epistemic Humility

### What We Know (HIGH confidence)

- [Requirements with solid understanding]
- [Constraints that are certain]

### What We're Assuming (MEDIUM confidence)

- [Beliefs that could be wrong]
- [Approaches that might need revision]

### What We Don't Know (Questions to resolve)

- [Open questions that could change everything]
- [Areas of uncertainty]

### How We'll Learn

- [Reality-testing mechanisms]
- [When we'll revisit assumptions]

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | [Example assumption] | Assumed (medium confidence) | Pending | - | - | - |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | [Phase name] | [What this phase accomplishes] | pending | - | - |
| 2 | [Phase name] | [What this phase accomplishes] | pending | 1 | - |

## Requirements

[Functional requirements only for v1]

## Architecture Overview

[High-level approach and patterns]

> **Recursive descent contract (section-scoped features).** If your feature consumes section data, it must mirror `reconcileFields`' recursive descent contract. Do NOT enumerate paths to section instances; recurse the config tree by the same discriminators (`sections` / `children` / `tabs`) and invoke your feature's transform at each section-instance boundary encountered. Section instances live wherever the page-type config places them; there is no fixed location. See lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, category architecture).

## Data Models

[Entities and their relationships]

> **Phrase root-level-spanning artefacts outside the per-entity sentence.** When a generated artefact's *location* spans all instances of a parameterised entity rather than living inside each one (e.g. a single `index.html` nav shell at a `playground/` root that scans every `{target}`, not a per-`{target}` file), phrase it in its own clause outside the per-entity (`{target}`/`{subject}`/`{page}`) sentence — "a single generated `X` lives at the `Y/` root (not per-entity), spanning every entity" — rather than embedding it in the per-entity sentence where it reads as one-per-entity. A per-entity phrasing of a root-level artefact is a prose imprecision the eventual cross-source-parity audit (or any future reader) can misread as a real path drift. Origin: frontend-framework fr-3-review L1 — Data Models phrased the root-level `playground/index.html` nav shell inside the `playground/{target}/` sentence; the SKILL and Phase 2 implementation both correctly placed it at root.

## Testing Strategy

[How we'll validate this works]

Consider which validation types apply:
- Unit/integration tests for logic and data flows
- Type-checking and linting for code quality
- Build verification for compilation
- Browser testing for user-facing UI flows (automated via browser-testing-agent and agent-browser CLI)

## Acceptance Criteria

[How we know we're done]

## Review Triggers

- After first implementation (reality-test assumptions)
- When 3+ tasks deviate from plan
- Every N parent tasks completed
- User request
