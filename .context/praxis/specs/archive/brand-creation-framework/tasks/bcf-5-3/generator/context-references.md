# Context References — bcf-5-3

## Runtime reads (open before drafting)

These files are required reading before authoring `.frameworks/brand/routes/category-retrospective/SKILL.md`.

1. `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `category-retrospective` description; **Data Models / Category synthesis section** (the canonical synthesis schema Element 3 mirrors); Cross-cutting framework requirements (per-framework commit discipline; lazy context loading); Architecture Overview.
2. `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-3 section names the three-phase shape and brand-extension surfaces.
3. `.frameworks/discovery/routes/category-retrospective/SKILL.md` — **canonical reference** for the retrospective shape (276 lines).
4. `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
5. `.frameworks/brand/routes/init/SKILL.md` — **CRITICAL load-bearing reads**:
   - **File 2** (session template inline content) — the six-key YAML appendix schema Element 1 reads
   - **File 3** (category-synthesis template inline content) — the five-section schema Element 3 mirrors byte-for-byte
   - **File 5** (questions-index template inline content) — the schema Element 2 mutates for weight changes / new questions / retirements / merges
   - **File 6** (question-detail template inline content) — the schema Element 2 mutates for new questions and history entries
   - **File 7** (framework-detail template inline content) — the schema Element 2 mutates for framework-definition adjustments
6. `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output. Element 3 (Session-Artefact Format) IS the schema this retrospective reads at Phase 1's Signal Aggregation step. The pin sentence Element 1 carries names this file as a canonical source.
7. `.frameworks/brand/templates/frameworks/aaker-dimensions.md` (bcf-2-1) + `templates/frameworks/spacing-shape-motion.md` (bcf-4-1) — example framework definitions to confirm Phase 2's framework-definition mutation surface shape.
8. `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` (bcf-2-2) — example question index to confirm Phase 2's weight-change mutation surface shape.
9. The predecessor handoffs (highest-numbered iterations): `tasks/bcf-1-3/`, `tasks/bcf-5-2/`, plus the framework/corpus task handoffs `tasks/bcf-2-1/` through `tasks/bcf-4-2/` for shape confirmation.
10. `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas.

## Predecessor runtime-read protocol

The retrospective's content depends on:

- bcf-5-2's Element 3 (session-artefact format) — what Phase 1's Signal Aggregation reads. The six-key YAML appendix schema must be what Element 1 enumerates. If bcf-5-2's Element 3 carries different keys than the canonical bcf-1-3 File 2 (a schema-parity drift bcf-5-2's evaluator should have caught), the live file still wins — but flag it; the parity drift would propagate downstream if not corrected at the runner level.
- bcf-1-3's File 3 (category-synthesis template) — what Element 3 mirrors. The five H2 sections (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations) must mirror byte-for-byte.
- bcf-1-3's File 5 / File 6 / File 7 (mutation schemas) — what Element 2 mutates. The questions-index entry shape, question-detail file shape, and framework-detail file shape must be what Element 2's per-mutation-type sub-sections operate against.

If any predecessor handoff records a deviation that changes a schema shape, the predecessor's actual output wins; reflect in the retrospective SKILL and flag in your handoff.

## What the predecessor reads tell you (anchor facts)

- **Discovery's retrospective is 276 lines** with this spine: YAML frontmatter + opening one-sentence role + `## Philosophy and Lifecycle Role` + `## Context Loading on Startup` (8-step) + `## Pre-init Refusal` (single branch) + `## Phase-Gated Retrospective Flow` (3 H3 phases: Analysis / Dialogic Review / Execution) + `## The Four-Element Contract` (4 H3: Signal Aggregation / Human-Approval Gate / Category Synthesis Format / Commit Discipline) + `## Per-Category Facilitator Notes` (4 paragraphs: identity / positioning / audience / messaging) + `## Boundaries` + `## What This Route Does NOT Do`.

  The brand retrospective mirrors this spine with:
  - Context Loading expanded to 9 loads (adds foundation-existence-check at step 3 mirroring orchestrator + runner)
  - Pre-init Refusal expanded to 2 branches (foundation + brand tree)
  - Element 1 extended with two brand-specific signal structures (Logic-Treatment tag inventory + provenance-citation coverage)
  - Element 3 extended from discovery's 3-section synthesis to brand's 5-section synthesis (adds Weight-promotion candidates + Emerging questions)
  - Per-Category Facilitator Notes for 3 paragraphs (verbal / visual / system) instead of 4

- **The category-synthesis schema** (bcf-1-3 File 3 canonical) — five H2 sections:
  1. `## Tensions held` — tensions surfaced; hold, not resolve
  2. `## Cross-framework patterns` — recurring patterns across sessions
  3. `## Weight-promotion candidates` — questions whose usage signal warrants weight changes; Element 2's Phase 2 dialogue surfaces these
  4. `## Emerging questions` — new question drafts surfaced from session dialogue; candidates for addition via review-questions
  5. `## Session citations` — list of every session artefact the synthesis draws from

  Element 3's body MUST enumerate exactly these five sections (no more, no less) — drift is a finding.

- **The session-artefact YAML appendix schema** (bcf-1-3 File 2 canonical, codified in bcf-5-2 Element 3) — six hyphenated keys:
  1. `questions-deployed` — array; per-entry `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}`
  2. `lenses-touched` — array of lens ids
  3. `logic-treatment-tags` — array; per-entry `{artefact-name, tag: logic|treatment, rationale}` **(brand-specific signal)**
  4. `provenance-citations` — array; per-entry `{foundation-section}` **(brand-specific signal)**
  5. `session-retrospective-notes` — string
  6. `re-entry-markers` — null or `{predecessor, continuation-point}`

  Element 1's enumerated YAML appendix keys MUST match these six byte-for-byte. The two brand-specific signals (`logic-treatment-tags`, `provenance-citations`) are what Element 1's brand-specific signal structures aggregate over.

- **The mutation schemas** (bcf-1-3 File 5 / File 6 / File 7 canonical):
  - **Questions-index (File 5)** — `framework_id`, `framework_category`, `coverage_lenses[]`, `questions[]` with per-entry `{id, weight, lens, status, summary, file}`. The brand questions-index is the surface Element 2's weight-change / new-question / retire / merge mutations operate against.
  - **Question-detail (File 6)** — `# {question text}` H1 + `## Purpose` + `## Expectation` + `## Deployment hints` (optional) + `## History`. Element 2's new-question mutation writes this shape; Element 2's history-append mutations append to `## History`.
  - **Framework-detail (File 7)** — `# {framework name}` H1 + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Primary sources`. Element 2's framework-definition adjustment mutates Coverage map or Facilitator notes; lens renames record footer notes.

- **Brand has three categories**: `verbal`, `visual`, `system` (vs discovery's four: `identity`, `positioning`, `audience`, `messaging`). The Per-Category Facilitator Notes section accordingly has three paragraphs.

- **The Logic-Treatment tag inventory (brand-specific signal)** — Element 1's brand extension. Per artefact-name appearing across sessions: `tag-distribution` (logic/treatment counts), `rationale-snippets` (deduplicated rationale strings). Inconsistent tag-distribution surfaces as a tension candidate in Phase 2; stable consistent tagging surfaces as a Cross-framework pattern.

- **The provenance-citation coverage (brand-specific signal)** — Element 1's brand extension. Per foundation.md H2 section: `times-cited` (count across sessions), `citing-frameworks` (list of framework ids). Heavy coverage and zero coverage both signal patterns for Phase 2 dialogue.

## What the new deliverable must contain (per-section structural contract)

### `.frameworks/brand/routes/category-retrospective/SKILL.md`

YAML frontmatter:

- `name: category-retrospective`
- `description:` — names route purpose + trigger phrases for the three brand categories
- `argument-hint: <subject-id> <category>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Body sections (H2 in order with H3 sub-sections):

1. Opening one-sentence role-statement (no heading)
2. `## Philosophy and Lifecycle Role` — brand-specific signal extension framing named
3. `## Context Loading on Startup` — 9-step numbered list (foundation check at step 3)
4. `## Pre-init Refusal` — two branches (Branch 1 foundation absent takes precedence)
5. `## Phase-Gated Retrospective Flow` — three H3 phases (Analysis / Dialogic Review / Execution); verbatim phase-gate sentence per phase; Phase 2 → Phase 3 gate is the load-bearing human-approval-before-mutation gate
6. `## The Four-Element Contract` — four H3 sub-sections; Element 1 enumerates five in-memory structures (three from discovery + two brand-specific); Element 3 enumerates five synthesis H2 sections (vs discovery's three)
7. `## Per-Category Facilitator Notes` — three paragraphs (verbal / visual / system)
8. `## Boundaries`
9. `## What This Route Does NOT Do`

Length expectation: ~300-450 lines. Discovery's retrospective is 276 lines; brand's adds 2 brand-specific signal structures + 2 extra synthesis sections + foundation refusal branch + category-paragraph adjustments (3 vs 4). A file under 250 lines is a finding (under-specified — likely missing brand-extensions); a file over 600 lines is a finding (scope drift).

## What the new deliverable must NOT contain

- No drift in Element 1's enumerated YAML appendix keys from bcf-1-3 File 2 / bcf-5-2 Element 3's six-key schema.
- No drift in Element 3's enumerated synthesis H2 sections from bcf-1-3 File 3's five-section schema (e.g., adding a sixth section, omitting Weight-promotion candidates or Emerging questions, renaming sections).
- No drift in Element 2's mutation history-entry shapes from discovery's documented shapes (the brand retrospective shares discovery's mutation surface).
- No collapse of the Phase 2 → Phase 3 human-approval gate. Autonomous corpus mutation without explicit user approval is a Critical anti-pattern.
- No mutation of session artefacts. Sessions are immutable records.
- No introduction of synthesis sections beyond the five named in Element 3.
- No sub-agent spawning.
- No `git add .` or `-A`; staging is per-file.
- No skipping the commit step.
- No cross-category synthesis (that's `synthesise-system`'s concern).
- No cross-subject synthesis (out of scope in v1).

## Live-files-win override

If any quoted fact in this briefing disagrees with the live file when you read it, the live file is authoritative. Flag the divergence in your handoff. Specifically:

- If `.frameworks/discovery/routes/category-retrospective/SKILL.md` has been edited since this briefing was written, that file's current structure wins for shape mirroring.
- If `.frameworks/brand/routes/init/SKILL.md` File 3 (category-synthesis template) carries a different schema (different H2 sections, different per-section content), the live init SKILL wins and Element 3 aligns to its shape byte-for-byte.
- If `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (session-artefact format) carries different YAML appendix keys than the canonical-sources briefing quote, the live runner SKILL wins and Element 1's enumerated keys align byte-for-byte.
