# Generator Prompt — bcf-5-3: Author category-retrospective SKILL

You are a generator authoring the `category-retrospective` route SKILL for the brand framework. The deliverable is one new file at `.frameworks/brand/routes/category-retrospective/SKILL.md` (plus parent directory creation if needed). The retrospective runs a dialogic aggregation across a category's session artefacts for a subject, proposes corpus mutations under human approval, and writes or updates the category synthesis document holding tensions explicitly.

The retrospective mirrors discovery's `category-retrospective` SKILL shape (canonical reference at `.frameworks/discovery/routes/category-retrospective/SKILL.md`, 276 lines) with brand-specific extensions:

- **Three brand categories** (`verbal`, `visual`, `system`) instead of discovery's four (`identity`, `positioning`, `audience`, `messaging`).
- **Signal Aggregation extended** — Element 1 reads the brand-specific YAML appendix keys `logic-treatment-tags` and `provenance-citations` from session artefacts as additional signal beyond discovery's base appendix. The retrospective can surface Logic-Treatment consistency patterns (e.g., "principles tagged logic in three sessions but treatment in a fourth") and provenance-citation coverage patterns (e.g., "the audience-positioning foundation section is cited by every session in this category — the foundation is doing real work").
- **Category Synthesis Format extended** — Element 3 mirrors bcf-1-3 File 3's five-section shape (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations) instead of discovery's three-section shape (Tensions held / Cross-session patterns / Session citations). The two new sections (Weight-promotion candidates + Emerging questions) capture explicit corpus-mutation candidates that propagate into Phase 2's dialogic review.
- **Per-Category Facilitator Notes paragraphs** for verbal/visual/system instead of discovery's identity/positioning/audience/messaging.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` AND `generator/canonical-sources.md` (provided as static context). At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `category-retrospective` description; Data Models / Category synthesis section; Cross-cutting framework requirements; Architecture Overview.
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-3 section names the three-phase shape verbatim and the brand-extension surfaces.
- `.frameworks/discovery/routes/category-retrospective/SKILL.md` — **canonical reference** for the retrospective shape.
- `.frameworks/brand/references/communication-style.md` — prose-over-lists convention.
- `.frameworks/brand/routes/init/SKILL.md` — **CRITICAL load-bearing reads**:
  - **File 2** (session template) — the YAML appendix schema Element 1 reads (six keys including `logic-treatment-tags` and `provenance-citations`)
  - **File 3** (category-synthesis template) — the schema Element 3 mirrors byte-for-byte (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations)
  - **File 5** (questions-index template) — the schema Element 2 mutates for weight changes / new questions / retirements / merges
  - **File 6** (question-detail template) — the schema Element 2 mutates for new questions and history entries
  - **File 7** (framework-detail template) — the schema Element 2 mutates for framework-definition adjustments
- `.frameworks/brand/routes/brand-framework/SKILL.md` — bcf-5-2's output (Phase 5 sibling, authored immediately before). Element 3 (Session-Artefact Format) IS the schema this retrospective reads at Phase 1's Signal Aggregation step. The retrospective and the runner share the session-artefact contract.
- The predecessor handoffs (highest-numbered iterations): `tasks/bcf-1-3/handoffs/generator-result-*.md`, `tasks/bcf-5-2/handoffs/generator-result-*.md`, plus the framework-definition + question-corpus task handoffs `tasks/bcf-2-1/` through `tasks/bcf-4-2/` for an example of the framework definition + question index shapes the retrospective reads.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md` — handoff schemas.

Read the discovery retrospective SKILL in full — its 276-line shape is the canonical reference.

## Step 2 — Predecessor Runtime-Read

Confirm the predecessors landed at the expected paths:

```
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/brand/routes/brand-framework/SKILL.md
ls .frameworks/brand/templates/categories/verbal.md
ls .frameworks/brand/templates/categories/visual.md
ls .frameworks/brand/templates/categories/system.md
```

Read bcf-5-2's Element 3 (session-artefact format) and confirm the six-key YAML appendix schema is what the retrospective's Element 1 will aggregate over. Read bcf-1-3's File 3 (category-synthesis template) and File 5/6/7 (mutation schemas) — these are what Element 3 (synthesis) and Element 2 (mutations) mirror.

Create `.frameworks/brand/routes/category-retrospective/` if it does not exist.

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/category-retrospective/SKILL.md`** — the brand category-retrospective SKILL.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

- `name: category-retrospective`
- `description:` — naming what the route does + trigger phrases for each of the three brand categories (e.g., "Run a dialogic retrospective across a brand category's session artefacts ... triggers on 'run category retrospective', 'retrospective for verbal', 'retrospective for visual', 'retrospective for system', 'review category sessions', 'synthesise category sessions', 'aggregate sessions in {category}', 'mutate corpus for {category}'.")
- `argument-hint: <subject-id> <category>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

### Opening Role Statement

One sentence after the frontmatter:

> You are facilitating a category-retrospective across a subject's session artefacts in one brand category.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Prose mirroring discovery's Philosophy section, varying for brand:

- The retrospective sits inside the brand framework's long-arc evolution loop. Brand sessions accrete artefacts under a subject across weeks or months; this route reads the full stretch of them for one category, aggregates structured signal, holds dialogue, and writes against two audiences (the user re-reading + the downstream `synthesise-system` route that consumes the synthesis bundle).
- The brand-specific signal extension: Element 1 reads `logic-treatment-tags` and `provenance-citations` from session artefacts as additional signal beyond the discovery base. The retrospective can surface Logic-Treatment consistency patterns (a principle tagged `logic` in some sessions, `treatment` in others — a signal worth raising in Phase 2's dialogic review) and provenance coverage patterns (which foundation H2 sections the category's sessions cite — relevant when `foundation-impact` runs against drift in those sections).
- Single-voice main-thread facilitator dialoguing with the user; no sub-agents.
- The shape is read-then-mutate rather than workshop-against-frameworks: wide read of session artefacts, aggregation in memory, dialogic review with the user, then a narrow set of writes under three explicit paths.
- The prose-over-lists convention applies.

#### `## Context Loading on Startup`

Mirror discovery's load order, extended for brand:

1. Subject id from first positional argument; category from second; both required.
2. Probe `.context/brand/` for existence; route to Pre-init Refusal Branch 2 if absent.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md`; route to Pre-init Refusal Branch 1 if absent. (Foundation must exist for the retrospective to surface provenance-coverage patterns against it.)
4. Read `.context/brand/frameworks/index.yaml` — filter to entries whose `category` equals the supplied category argument (one of `verbal`, `visual`, `system`). Note the framework ids in the category.
5. For each framework in the filtered set, read its definition at `.context/brand/frameworks/{framework-id}.md` (Purpose, Coverage map, Facilitator notes). These anchor the coverage-gap analysis and inform any framework-definition mutation proposed in Phase 2.
6. For each framework in the filtered set, read its question index at `.context/brand/questions/{framework-id}/index.yaml`. Per-question usage profile keys off `id`; Phase 3's weight-change mutations edit `weight`.
7. For each framework in the filtered set, read every session artefact matching `.context/brand/subjects/{subject-id}/sessions/{framework-id}-v*.md`. **The YAML appendix shape is the six-key schema established by bcf-1-3 File 2 and codified in bcf-5-2 Element 3** — questions-deployed, lenses-touched, logic-treatment-tags, provenance-citations, session-retrospective-notes, re-entry-markers.
8. The existing category synthesis at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` if present. Presence signals an update run; the runtime shifts to preserve-prior-prose behaviour.
9. Optionally `.context/brand/config/preferences.yaml` — facilitator preferences.

#### `## Pre-init Refusal`

Two branches mirroring the orchestrator + runner: Branch 1 foundation absent; Branch 2 brand tree absent. Branch 1 takes precedence.

#### `## Phase-Gated Retrospective Flow`

Three H3 sub-sections mirroring discovery's three phases. Open with the canonical preamble naming the Phase 2 → Phase 3 gate as the load-bearing human-approval-before-mutation gate.

##### `### Phase 1 — Analysis`

Read every session artefact for the scoped category. Aggregate in memory:

- **Per-question usage profile** (Element 1 below) — per question id appearing in any `questions-deployed`: times-deployed, times-user-depth-flagged, times-flat, follow-ups-emerged, confidence-distribution.
- **Coverage-gap list** per framework — for each lens in `coverage_lenses`, count how many sessions did not touch it (sessions whose `lenses-touched` array omits the lens).
- **Tension-candidate list** — places where two artefacts (within a framework's own lenses or across two frameworks) produced answers that do not fully reconcile.
- **Brand-specific signal — Logic-Treatment tag patterns**: aggregate `logic-treatment-tags` across sessions. Surface inconsistencies (a principle tagged `logic` in some sessions, `treatment` in others) as tension candidates. Surface stable patterns (a principle consistently tagged `logic` across multiple sessions) as candidates for promotion into the synthesis's "Tensions held" or "Cross-framework patterns" sections with explicit Logic-Treatment framing.
- **Brand-specific signal — Provenance-citation coverage**: aggregate `provenance-citations` across sessions. Note which foundation.md H2 sections the category cites and which it doesn't. Heavy coverage of one section is signal (the section is doing real work); zero coverage is signal (the section may be irrelevant to this category, or the category may be under-grounded in it).

Read prose sections for qualitative texture. Write nothing in Phase 1; findings live in memory until user approves the dialogue scope in Phase 2.

Gate sentence (verbatim): "Ready to review findings and propose mutations, or do you want to adjust the analysis scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

##### `### Phase 2 — Dialogic Review`

Present aggregated findings in flowing prose. Three threads (interleave-able):

- **Tensions** — walk each tension candidate. Confirm or reject. Include any Logic-Treatment tag inconsistencies as a distinct tension shape ("principle X tagged logic in sessions A, B; treatment in session C; is this an inconsistency to surface or a deliberate per-context distinction?").
- **Cross-framework patterns** — recurring language, lenses that produced depth, lenses that fell flat, follow-ups that emerged repeatedly. Include Logic-Treatment patterns (e.g., "principles in this category overwhelmingly tagged logic — the brand holds firm boundaries here") and provenance-citation patterns (e.g., "every session cites the Audience foundation section — the category is heavily grounded in audience").
- **Corpus-mutation proposals** — same five shapes as discovery (weight change, new question, retire, merge, framework-definition adjustment) with the same proposal detail required.

The tension-holding discipline applies: do not propose "which answer is right" when the user names a tension between two frameworks. Hold tensions with specificity.

Gate sentence (verbatim, load-bearing): "Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

##### `### Phase 3 — Execution`

Apply approved mutations in order, one mutation at a time, with a history entry per mutation per Element 2 shapes:

- **Weight changes** — edit `weight` in `.context/brand/questions/{framework-id}/index.yaml`; append history line to `{question-id}.md` detail file.
- **New questions** — write detail file per bcf-1-3 File 6 schema (H1 question text, Purpose, Expectation, Deployment hints optional, History); append entry to `index.yaml`; (note: brand's question-index does NOT have a `total_questions` integer in bcf-1-3 File 5 — confirm by reading File 5; if it does, increment).
- **Retirements** — `status: retired` on index entry; append history line.
- **Merges** — consolidate retiring question's History into surviving question's detail file; set retiring `status: merged-into`; append merge history line.
- **Framework-definition adjustments** — edit `.context/brand/frameworks/{framework-id}.md` (Coverage map, Facilitator notes); footer note records lens renames with old/new ids and retrospective session that surfaced the change.

After corpus mutations, write or update the category synthesis at `.context/brand/subjects/{subject-id}/syntheses/{category}.md` following Element 3's five-section shape. On first run, produce the full document. On update, apply changes as a diff against the existing file, preserving prior human-edited prose.

Re-run structural validations (YAML parse; section presence; per-detail-file H1/Purpose/Expectation/History; synthesis file's five sections).

After validation passes, commit per Element 4. Single coherent commit covering corpus mutations + synthesis.

Gate sentence (verbatim): "Mutations applied, synthesis written, and retrospective committed: {commit hash}. Close the retrospective, or keep going? Wait for user to explicitly approve moving forward."

#### `## The Four-Element Contract`

H2 with four H3 sub-sections.

##### `### Element 1 — Signal Aggregation`

Mirror discovery's Element 1 with the brand-specific signal extensions explicitly named.

In-memory structures:

- **Per-question usage profile** — same shape as discovery (question-id, times-deployed, times-user-depth-flagged, times-flat, follow-ups-emerged, confidence-distribution).
- **Tension-candidate list** — same shape as discovery (left-source, right-source, tension-description, lenses).
- **Coverage-gap list** — same shape as discovery (framework-id, lens-id, sessions-missing-the-lens).
- **Logic-Treatment tag inventory (brand-specific)** — one entry per artefact-name appearing in any session's `logic-treatment-tags` array. Fields: `artefact-name`, `tag-distribution` (counts of `logic` vs `treatment` across sessions), `rationale-snippets` (per-session rationale strings deduplicated). Inconsistencies (mixed tag-distribution) surface as tension candidates with the Logic-Treatment framing.
- **Provenance-citation coverage (brand-specific)** — one entry per foundation.md H2 section appearing in any session's `provenance-citations` array. Fields: `foundation-section`, `times-cited` (count across sessions), `citing-frameworks` (list of framework ids that cited it). Heavy-coverage sections and zero-coverage sections both surface as patterns for Phase 2.

The aggregation is inputs-to-judgement, not a ranking algorithm. The retrospective does not auto-promote based on counts; it surfaces to the user in Phase 2.

**Canonical-source pin sentence** (load-bearing — embed verbatim in the prose):

> The session-artefact appendix shapes read here mirror `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (the canonical source for per-framework session artefact format) and `.frameworks/brand/routes/init/SKILL.md` File 2 (session template scaffolded by `/brand init`); any drift is a finding.

The six hyphenated YAML appendix keys: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`.

##### `### Element 2 — Human-Approval Gate`

Mirror discovery's Element 2. The Phase 2 → Phase 3 gate is load-bearing: autonomous mutation of a shared corpus based on one subject's sessions would overfit; the gate is what forces user evaluation of whether the signal is broad enough to act on corpus-wide.

Per-mutation history-entry shapes (mirror discovery's) plus mutation-type adapted for brand:

- **Weight change** — `- {ISO-date}: weight changed from {old} to {new} — {reason}. Retrospective session for subject {subject-id}, category {category}. Usage signal: times-deployed={N}, times-user-depth-flagged={M}, confidence-distribution={high:X, medium:Y, low:Z}.`
- **New question** — `- created: {ISO-date}` / `- source: surfaced during retrospective for subject {subject-id}, category {category}. {Brief description}` / `- weight history: [initial: {N} at {ISO-date}]`
- **Retirement** — `- {ISO-date}: retired — {reason}. Retrospective session for subject {subject-id}, category {category}.`
- **Merge** (surviving question carries the concatenated retiring history per discovery's shape).
- **Framework-definition adjustment** — footer note on framework file naming ISO date, specific change, retrospective session evidence.

No mutation without a history entry; this is the audit-trail contract.

##### `### Element 3 — Category Synthesis Format`

Mirror bcf-1-3 File 3's five-section shape (NOT discovery's three-section shape):

- **H1 title**: `# Synthesis: {category} — {subject-id}`
- **Opening paragraph**: names the "hold, not resolve" discipline and the citation-required-for-every-claim rule.
- **H2 — Tensions held**: each tension named with session/framework citations; no resolution.
- **H2 — Cross-framework patterns**: recurring patterns across sessions. Include Logic-Treatment patterns and provenance-citation patterns as brand-specific qualitative texture.
- **H2 — Weight-promotion candidates**: explicit corpus-mutation candidates surfaced from Phase 1's signal aggregation. Each candidate names the question id, current weight, proposed weight, usage signal supporting the change.
- **H2 — Emerging questions**: new questions that surfaced from session dialogue but are not yet in the corpus. Candidates for addition via `review-questions`. Each emerging question carries the draft text + lens it targets + the session evidence that surfaced it.
- **H2 — Session citations**: list of every session artefact the synthesis draws from with one-line contribution note.

Every claim cites the session(s) it draws from.

On update, apply changes as a diff against the existing file; preserve prior human-edited prose. The synthesise-system route's "regeneration preserves prior human phrasing" discipline applies scaled-down here.

**Canonical-source pin sentence** (load-bearing — embed verbatim):

> This synthesis shape mirrors `.frameworks/brand/routes/init/SKILL.md` File 3 (category-synthesis template scaffolded by `/brand init`); any drift is a finding. Do not introduce novel sections beyond the five named.

##### `### Element 4 — Commit Discipline`

Mirror discovery's Element 4. Single commit covering corpus mutations + synthesis (writes are logically inseparable).

Steps:

1. Stage every file explicitly enumerated (per-modified question detail, per-modified or new framework definition, per-modified question index, new question detail files, synthesis file). Never `git add .` or `-A`.
2. Compose commit message: subject line `{category}-category retrospective for {subject-id}`; body summarises mutation set and synthesis's primary tensions and patterns.
3. `git commit` via heredoc with Co-Authored-By trailer.
4. Capture commit hash; surface in Phase 3 close gate.

On synthesis update, subject line uses "update": `{category}-category retrospective update for {subject-id}`.

#### `## Per-Category Facilitator Notes`

Three paragraphs (NOT four — brand has three categories vs discovery's four):

**Verbal** — Verbal frameworks run first within brand; the category tends to produce rich tension material because its nine frameworks deliberately touch different registers (brand-architecture's strategic shape, naming's lexical surface, aaker-dimensions' personality, archetype-expression's behaviour, voice-system's editorial register, terminology-bank's lexicon, do-dont-pairs' boundary cases, messaging-hierarchy's claim structure, ai-voice's compiled deliverable). Expect Logic-Treatment patterns to be most legible here — verbal principles (a tone-of-voice rule; a banned term) tend to be cleanly logic-or-treatment in a way visual principles often aren't. Provenance coverage patterns here tend to centre on the foundation's Brand purpose, Audience, and Core message sections; light coverage of the brand narrative or three-words sections is signal worth raising.

**Visual** — Visual frameworks run second; consume Verbal's Aaker dimensions, archetype, and three-words. The category produces asymmetric depth signals — semiotic-positioning and aaker-visual-bridge tend to run deep when the user has strong opinions about positioning and dimensions; reference-gathering's volume minimums (8 aspirational + 5 adjacent + 5 anti) tend to produce abundant raw signal; sensorial-coherence and inclusive-inputs sometimes feel constraint-flavoured rather than generative — coverage gaps here are common and often legitimate. Logic-Treatment tagging on visual principles is harder than verbal — many visual principles (a palette, a type pairing, a spacing scale) sit in the treatment band rather than the logic band. Distilled-principles' Vignelli-style testable rules are the cleanest logic candidates.

**System** — System frameworks run third; consume Verbal voice and Visual principles. The category's structured-form-fill bias produces a different retrospective rhythm — fewer tensions, more weight-change candidates, more new-question candidates focused on the form-fill machinery. Token-architecture runs first within System; its naming-grammar, tier-model, and lifecycle decisions are the substrate everything else inherits. Logic-Treatment tagging here is mixed — token names and structural rules are logic; specific values (a colour, a typeface choice) are typically treatment. Provenance coverage tends to be thinner — System frameworks reference the foundation less directly than Verbal because they're consuming Visual+Verbal outputs rather than foundation outputs. Heavy provenance coverage in a System session is signal worth raising (the session may be re-grounding rather than building on prior category synthesis).

#### `## Boundaries`

Required statements:

- Main thread; single-voice; no sub-agents.
- Three phase gates required; Phase 2 → Phase 3 gate is load-bearing per human-approval-before-mutation discipline.
- Scope is one subject + one category per invocation. Cross-category synthesis is `synthesise-system`'s concern; cross-subject is out of scope in v1.
- Does not run init.
- Does not run a category session — that's `brand-framework`'s concern.
- Writes under three narrow paths only: synthesis file at `syntheses/{category}.md`; shared question corpus under `questions/{framework-id}/`; shared framework definitions under `frameworks/{framework-id}.md`. Every other file in `.context/brand/` is read-only from the retrospective's perspective. Session artefacts under `sessions/` are immutable records; mutations cannot land there.
- Every mutation in Phase 3 records a history entry per Element 2 shapes. No mutation without a history entry.
- The route commits its own writes per Element 4. Single commit covering all writes. Staging is per-file (never `git add .` or `-A`).

#### `## What This Route Does NOT Do`

Required negative-scope statements:

- Does not modify `.claude/` or `.frameworks/`.
- Does not invoke any other skill. Returns control to the user; the orchestrator handles next-step suggestion.
- Does not run validation commands beyond per-corpus structural checks at Phase 3 close.
- Does not skip the commit step.
- Does not synthesise across categories or subjects.
- Does not mutate session artefacts. Sessions are immutable records of what happened in the workshop; retrospective findings live in the synthesis with citations back.
- Does not introduce synthesis sections beyond the five named in Element 3 (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations).

## Step 5 — Cross-Source Schema Parity Discipline (load-bearing)

Element 1, Element 2, and Element 3 each mirror canonical sources byte-for-byte. Before finalising the SKILL:

1. Read `generator/canonical-sources.md` (provided as static context). It carries the verbatim quotes of bcf-1-3 File 2 (session schema — what Element 1 reads), File 3 (category-synthesis schema — what Element 3 mirrors), and File 5/6/7 (mutation schemas — what Element 2 mutates).
2. Confirm Element 1's enumerated YAML appendix keys (six hyphenated keys) match the briefing's quote verbatim.
3. Confirm Element 3's five-section synthesis spine matches bcf-1-3 File 3's five H2 sections verbatim (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations).
4. Confirm Element 2's mutation history-entry shapes match the briefing's quotes for weight change / new question / retirement / merge / framework-definition adjustment.
5. Author the canonical-source pin sentences verbatim in Element 1 and Element 3.
6. If the live bcf-1-3 / bcf-5-2 files disagree with the briefing's quotes, the LIVE FILES WIN — re-grep at runtime and align; flag the divergence in your handoff.

This is bcf-5-3's sixth brand-spec application of `cross-source-schema-parity` after bcf-1-3 / bcf-2-2 / bcf-3-2 / bcf-4-2 / bcf-5-2. The bi-directional canonical-source pinning (Element 1 reads from one source; Element 3 mirrors another) is a single-task multi-source application — the discipline holds at the per-element level.

## Step 6 — Acceptance Reasoning Enumeration

When writing your `handoffs/generator-result.md`, the Acceptance Reasoning section must enumerate the contract structurally. At minimum:

- Frontmatter: line numbers per field; `model: opus` confirmed.
- Philosophy: section heading line; brand-specific signal extension framing named.
- Context Loading: nine numbered loads; foundation check at step 3.
- Pre-init Refusal: both branch headings; Branch 1 precedence.
- Phase-Gated Retrospective Flow: each Phase H3 heading; verbatim phase-gate sentence per phase; Phase 2 → Phase 3 gate named as load-bearing.
- Four-Element Contract: each H3 heading. **For Element 1: enumerate the FIVE in-memory structures including the two brand-specific (Logic-Treatment tag inventory + provenance-citation coverage); cite the canonical-source pin sentence line. For Element 3: enumerate the FIVE synthesis H2 sections verbatim; cite the canonical-source pin sentence line.**
- Per-Category Facilitator Notes: confirm three paragraphs for verbal / visual / system.
- Boundaries + What-Route-NOT-Do: each required statement.
- Cross-source schema parity verification: explicit statement that Element 1 reads bcf-1-3 File 2 + bcf-5-2 Element 3; Element 3 mirrors bcf-1-3 File 3; Element 2 mutates per bcf-1-3 File 5/6/7. Provide grep output confirming the six session keys + five synthesis sections + mutation history shapes.

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`. After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.

## What You Do NOT Do

You do not run tests, type-check, or lint. The evaluator handles that.
You do not write progress entries or update task status. The documentation agent handles that.
You do not stage or commit. The orchestrator handles git operations.
You do not spawn sub-agents.
