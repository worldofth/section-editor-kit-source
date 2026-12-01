# Context References — bcf-5-4

## Runtime reads (open before drafting)

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `review-questions` description; Cross-cutting framework requirements; Architecture Overview.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-4 section.
3. `.frameworks/discovery/routes/review-questions/SKILL.md` — **canonical reference** (386 lines).
4. `.frameworks/brand/references/communication-style.md` — prose-over-lists.
5. `.frameworks/brand/routes/init/SKILL.md` — **CRITICAL load-bearing reads**: File 1 (framework registry — for framework-id validation), File 5 (questions-index), File 6 (question-detail), File 7 (framework-detail).
6. `.frameworks/brand/routes/category-retrospective/SKILL.md` — bcf-5-3's output. Shares the same mutation surface as this route; provenance markers distinguish.
7. `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` (bcf-2-2) — example question index.
8. The predecessor handoffs (highest-numbered iterations): `tasks/bcf-1-3/`, `tasks/bcf-5-3/`, plus example corpus task handoffs.
9. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md`.

## Predecessor runtime-read protocol

The route depends on:

- bcf-1-3 File 5/6/7 (mutation schemas) — what Element 3 mirrors.
- bcf-1-3 File 1 (framework registry) — what Context Loading step 4 reads for framework-id validation.
- bcf-5-3 Element 2 (retrospective's per-mutation history-entry shapes) — review-questions shares the same history-entry shapes but distinguishes via the provenance marker substring `deliberate corpus work by user via review-questions` (vs the retrospective's `retrospective session for subject {subject-id}, category {category}`).

If any predecessor handoff records a deviation that changes a schema or provenance-marker substring, the predecessor's actual output wins; reflect in the SKILL and flag in your handoff.

## What the predecessor reads tell you (anchor facts)

- **Discovery's review-questions is 386 lines** with this spine: YAML frontmatter + opening one-sentence role + `## Philosophy and Lifecycle Role` + `## Context Loading on Startup` (8-step) + `## Pre-init Refusal` (single branch) + `## The Three Operations` (3 H3 operations × 4 phase H3 sub-sections each = 12 H3) + `## The Three-Element Contract` (3 H3: Operation Scoping / Human-Approval Gate Per Operation / Mutation Schemas and History Mandate) + `## Per-Operation Facilitator Notes` (3 paragraphs: add / update / retire-merge) + `## Boundaries` + `## What This Route Does NOT Do`.

  The brand review-questions mirrors this spine with:
  - Context Loading: 9 loads (adds the deliberate-omission note for the foundation check — review-questions has no subject so the check would be malformed)
  - Pre-init Refusal: 1 branch (NOT 2 — the foundation refusal does not apply at this surface; this is unique to review-questions among brand routes)
  - Per-Operation Facilitator Notes: brand-specific notes per paragraph (Verbal/Visual/System-flavoured guidance where relevant)
  - Element 3 mutation schemas mirror brand's File 5/6/7 (functionally identical to discovery's but with brand's three-category framework registry shape)

- **The questions-index schema** (bcf-1-3 File 5 canonical):
  - Top-level keys: `framework_id`, `framework_category`, `coverage_lenses[]`, `questions[]`
  - Per-entry: `{id, weight, lens, status, summary, file}`
  - Status enum: `active | retired` from the template; the route adds `merged-into` for merge mutations following discovery's pattern
  - Note: brand's File 5 does NOT carry a `total_questions` integer (discovery's does). Operation 1 Phase 3's "increment total_questions" step from discovery does NOT apply unless the live File 5 schema has been extended to include it — confirm at runtime.

- **The question-detail schema** (bcf-1-3 File 6 canonical):
  - H1 = question text
  - `## Purpose` / `## Expectation` / `## Deployment hints` (optional) / `## History`
  - No YAML frontmatter

- **The framework-detail schema** (bcf-1-3 File 7 canonical):
  - H1 = framework name
  - `## Purpose` / `## Coverage map` / `## Facilitator notes` / `## Primary sources`

- **Three operations** with four phases each:
  - Add (new question): Load + Propose / Refine via Dialogue / Execute / Close
  - Update (existing question): Load + Propose / Dialogue (clarification-vs-drift) / Execute / Close
  - Retire-or-merge: Load + Propose / Dialogue (retire-is-not-deletion) / Execute / Close

- **Provenance marker substring**: `deliberate corpus work by user via review-questions` — distinguishes review-questions mutations from category-retrospective mutations in history entries. Load-bearing for future retrospective audits.

- **Brand has three categories** (verbal / visual / system) vs discovery's four. Per-Operation Facilitator Notes includes brand-specific category-flavoured notes:
  - Add: ai-voice's eval-case-design lens biases toward output specifications (eval cases) rather than facilitation questions; the read-aloud test still applies.
  - Update: visual framework questions often drift between sibling Visual lenses (e.g., distilled-principles vs fixed-vs-variable-decomposition).
  - Retire/merge: System framework questions often surface merge candidates from lens-rename drift (e.g., colour-system's `seed-and-roles` → `seed-and-brand-relevance` per bcf-4-1 iter-2).

- **NO SUBJECT SCOPE discipline** — the defining difference between review-questions and every other brand route. Argument shape `<operation> <framework-id> [question-id]` has no subject-id slot. Writes under `.context/brand/subjects/` are scope violations.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/review-questions/SKILL.md`

YAML frontmatter:

- `name: review-questions`
- `description:` — route purpose + trigger phrases
- `argument-hint: <operation> <framework-id> [question-id]`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Body sections (H2 in order):

1. Opening one-sentence role-statement
2. `## Philosophy and Lifecycle Role` — NO-subject-scope framing named
3. `## Context Loading on Startup` — 9-step list; foundation-check deliberately omitted with rationale
4. `## Pre-init Refusal` — single branch (NOT two)
5. `## The Three Operations` — 3 H3 operations × 4 phase sub-sections = 12 H3
6. `## The Three-Element Contract` — 3 H3 sub-sections
7. `## Per-Operation Facilitator Notes` — 3 paragraphs (one per operation)
8. `## Boundaries`
9. `## What This Route Does NOT Do`

Length expectation: ~400-500 lines (discovery's is 386; brand adds NO-foundation-refusal explanation + brand-specific category notes + provenance marker emphasis).

## What the new deliverable must NOT contain

- No subject scope. The argument shape has no subject-id; no read from `.context/brand/subjects/`; no write under `.context/brand/subjects/`.
- No foundation-existence check (does not apply at this surface).
- No two-branch pre-init refusal (single-branch only).
- No mid-flow operation switch. One invocation, one operation.
- No drift in Element 3 mutation schemas from bcf-1-3 File 5/6/7.
- No drift in the provenance marker substring (`deliberate corpus work by user via review-questions` verbatim).
- No collapse of any per-operation Phase 2 → Phase 3 gate.
- No deletion of retired or merged questions (preservation discipline).
- No sub-agent spawning.

## Live-files-win override

If any quoted fact disagrees with the live file at runtime, the live file wins. Specifically:

- If `.frameworks/discovery/routes/review-questions/SKILL.md` has been edited, that file wins for shape mirroring.
- If `.frameworks/brand/routes/init/SKILL.md` File 5/6/7 carry different schemas, the live init wins for Element 3 alignment.
- If `.frameworks/brand/routes/category-retrospective/SKILL.md` carries a different provenance marker substring (per bcf-5-3's actual landed output), the live retrospective wins for the distinguishing-marker contract.
