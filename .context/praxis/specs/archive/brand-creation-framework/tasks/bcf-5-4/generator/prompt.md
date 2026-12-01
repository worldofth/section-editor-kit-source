# Generator Prompt — bcf-5-4: Author review-questions SKILL

You are a generator authoring the `review-questions` route SKILL for the brand framework. The deliverable is one new file at `.frameworks/brand/routes/review-questions/SKILL.md` (plus parent directory creation if needed). The route is the deliberate-manual counterpart to `category-retrospective`: both mutate the shared question corpus and framework definitions, but the retrospective acts on session-derived evidence while review-questions acts on the user's direct decisions.

The route mirrors discovery's `review-questions` SKILL (canonical reference at `.frameworks/discovery/routes/review-questions/SKILL.md`, 386 lines) with brand-specific extensions:

- **Brand category surface** — the route operates against `.context/brand/questions/{framework-id}/` and `.context/brand/frameworks/{framework-id}.md`. The 24 brand framework ids span three categories (verbal/visual/system); the route's framework-id validation reads `.context/brand/frameworks/index.yaml`.
- **Foundation-existence pre-init check** at Context Loading mirroring orchestrator + runner + retrospective.
- **Provenance marker substring** for history entries — `deliberate corpus work by user via review-questions` (same substring as discovery's; the brand retrospective uses `retrospective session for subject {subject-id}, category {category}` per bcf-5-3, so the marker distinguishes mutations).

**Critically**: the route has **NO subject scope**. It operates on the shared corpus across all subjects. The argument shape does not include a subject-id. Writes under `.context/brand/subjects/` are explicitly out of scope and would be scope violations.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All file operations are project-relative paths under this directory.

## Step 1 — Read Context

Before drafting, read the files named in `generator/context-references.md` AND `generator/canonical-sources.md`. At minimum:

- `.context/praxis/specs/brand-creation-framework/spec.md` — Requirements / Routes (8 total) `review-questions` description; Cross-cutting framework requirements; Architecture Overview.
- `.context/praxis/specs/brand-creation-framework/project-plan.md` — Phase 5 / bcf-5-4 section.
- `.frameworks/discovery/routes/review-questions/SKILL.md` — **canonical reference** (386 lines). The brand route mirrors this file exactly, varied only by route names + brand framework registry + foundation refusal branch + brand-specific category framings.
- `.frameworks/brand/references/communication-style.md` — prose-over-lists.
- `.frameworks/brand/routes/init/SKILL.md` — **CRITICAL load-bearing reads**: File 1 (framework registry — for framework-id validation), File 5 (questions-index template), File 6 (question-detail template), File 7 (framework-detail template).
- `.frameworks/brand/routes/category-retrospective/SKILL.md` — bcf-5-3's output. The retrospective and review-questions share the same mutation surface (`.context/brand/questions/{framework-id}/` and `.context/brand/frameworks/{framework-id}.md`); the provenance markers distinguish which route the mutation came from.
- `.frameworks/brand/templates/questions/aaker-dimensions/index.yaml` — example question index for shape confirmation.
- Predecessor handoffs at `tasks/bcf-1-3/`, `tasks/bcf-5-3/`, plus example corpus task handoffs.
- `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md`.

Read the discovery review-questions SKILL in full — its 386-line shape is the canonical reference.

## Step 2 — Predecessor Runtime-Read

Confirm predecessors:

```
ls .frameworks/brand/routes/init/SKILL.md
ls .frameworks/brand/routes/category-retrospective/SKILL.md
ls .frameworks/brand/frameworks/index.yaml || ls .frameworks/brand/templates/frameworks/aaker-dimensions.md
```

Read bcf-1-3 File 5/6/7 (mutation schemas) and bcf-5-3 Element 2 (the retrospective's mutation history-entry shapes) — review-questions mutates the same surface with the same history-entry shapes, distinguished only by the provenance marker substring.

Create `.frameworks/brand/routes/review-questions/` if it does not exist.

## Step 3 — Deliverable

Write one new file:

**`.frameworks/brand/routes/review-questions/SKILL.md`** — the brand review-questions SKILL.

Do not create any other files. Do not modify any existing file.

## Step 4 — Required Structure

### YAML Frontmatter

- `name: review-questions`
- `description:` — naming route purpose + trigger phrases (deliberate corpus work — add / update / retire / merge questions; coverage-map adjustments outside session rhythm)
- `argument-hint: <operation> <framework-id> [question-id]` — **CRITICAL: this is the three-positional shape that enforces the NO-subject-scope discipline at invocation time. The argument-hint MUST NOT include a `[subject-id]` slot. The shape is: positional 1 = operation (one of `add | update | retire | merge`); positional 2 = framework-id (one of the 24 brand framework ids); positional 3 (optional) = question-id (required for `update`, `retire`, `merge`; omitted for `add`). Any deviation from this three-positional shape — adding a `[subject-id]` slot, reordering, or making the operation enum open — is a Critical structural defect that violates the route's defining discipline. The evaluator's Phase S2 + Phase S7 audit this verbatim.**
- `user-invocable: true`
- `model: opus`
- `effort: max`

(Note: the project-plan and spec prescribe `default_model: opus` for bcf-5-4. Discovery's review-questions uses `model: sonnet` but the brand spec elevates to `opus` per the spec's default_model field — honour the spec.)

### Opening Role Statement

One sentence after frontmatter:

> You are facilitating a deliberate corpus-work operation against the brand question corpus.

### Body H2 Sections (in order)

#### `## Philosophy and Lifecycle Role`

Mirror discovery's Philosophy:

- Review-questions is the deliberate-manual counterpart to `category-retrospective`. Both mutate the shared corpus; the retrospective acts on evidence aggregated from session artefacts, review-questions acts on the user's direct decisions.
- **Unlike every other brand skill, review-questions has NO subject.** Operates against shared corpus at `.context/brand/questions/{framework-id}/` and `.context/brand/frameworks/{framework-id}.md`. The absence of subject scope is the defining difference. Mutations land corpus-wide — affecting every future session for every subject — which is why the per-operation human-approval gate before each mutation-target phase is load-bearing.
- Single-voice main-thread facilitator; no sub-agents. One invocation runs one operation. The argument shape fixes the operation at invocation time; no mid-flow operation switch.
- Prose-over-lists convention applies.

#### `## Context Loading on Startup`

Mirror discovery's load order, extended for brand:

1. Read operation + framework-id from positional arguments. Operation is one of `add | update | retire | merge`. For `update`, `retire`, `merge` the question-id is also required. Missing or invalid operation: surface clear error and stop. Missing framework-id: surface clear error and stop.
2. Probe `.context/brand/` for existence. If absent or empty, route to Pre-init Refusal Branch 2 and stop.
3. **Brand-specific check beyond discovery's** — Probe `.context/discovery/subjects/{subject-id}/foundation.md` ... wait: review-questions has NO subject. **The foundation-existence check does NOT apply** because review-questions operates without a subject. Skip this brand extension. Document the deliberate omission in the SKILL prose's Context Loading section: "Unlike sibling brand routes (orchestrator, runner, retrospective), review-questions does NOT check for the discovery foundation because it operates without a subject id. The check would be malformed."
4. Read `.context/brand/frameworks/index.yaml` to confirm the framework-id is valid. If the id does not appear in the registry's `frameworks` array, surface an error naming the invalid id and stop. The brand registry enumerates 24 frameworks across three categories (verbal/visual/system); the route works for any of them.
5. Read the framework definition at `.context/brand/frameworks/{framework-id}.md`. The coverage map informs lens selection for `add` and the cross-file consistency check for lens operations.
6. Read the framework's question index at `.context/brand/questions/{framework-id}/index.yaml`. Per-entry schema `{id, weight, lens, status, summary, file}`.
7. For `update`, `retire`, `merge`: read the specific question detail file at `.context/brand/questions/{framework-id}/{question-id}.md`. If absent, surface error and stop.
8. For `merge`: surviving question's id is prompted for in Phase 1; once provided, read its detail file.
9. Optionally read `.context/brand/config/preferences.yaml`.

If step 2 fails (brand tree absent), route to Pre-init Refusal Branch 2 and stop.

#### `## Pre-init Refusal`

**Single branch** (NOT two — review-questions has no subject, so the foundation refusal does not apply).

**Branch — Brand tree absent.** Same shape as the other brand routes' Branch 2. Embed verbatim refusal naming `.context/brand/` as the missing tree and `/brand init {subject-id}` as the recovery path. Assert "No artefact was written." Re-invoke form: `/brand review-questions {operation} {framework-id} [question-id]`.

Note explicitly in the Pre-init Refusal section's prose: "Unlike the orchestrator, runner, and retrospective routes, review-questions has only one refusal branch because it operates without a subject id. The foundation refusal does not apply at this surface."

#### `## The Three Operations`

The heart of the route. Each operation runs in four phases. Gate sentences use the canonical praxis form: *"Wait for user to explicitly approve moving forward, then proceed to Phase N."* Do not collapse any gate into autonomous transition.

##### `### Operation 1 — Add new question`

Mirror discovery's add operation exactly. The four phases:

- **Phase 1 — Load and propose**: user proposes text, purpose, lens. SKILL reads framework coverage map + questions index. Presents draft text + proposed purpose + proposed expectation + proposed lens + proposed initial weight (default 2; downgrade to 1 if experimental) + proposed kebab-case id. Gate: "Ready to refine the proposal, or does this land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."
- **Phase 2 — Refine via dialogue**: iterate on text + purpose + expectation + lens. Read-aloud discipline for text. Lens consistency check (proposed lens must appear in `coverage_lenses`). Gate: "Ready to apply the proposal to the corpus, or do you want to revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."
- **Phase 3 — Execute**: write detail file per bcf-1-3 File 6 schema (H1 question text + `## Purpose` + `## Expectation` + `## Deployment hints` optional + `## History` with initial entries). Append entry to `index.yaml` (with `total_questions` if File 5 carries that integer — confirm at runtime against the live File 5 / live questions-index files). Re-run structural validation. Gate: "New question added. Anything else to adjust, or close? Wait for user to explicitly approve moving forward."
- **Phase 4 — Close**: present mutation summary + close gate.

##### `### Operation 2 — Update existing question`

Mirror discovery's update operation exactly. The four phases:

- **Phase 1 — Load and propose**: read existing question detail + index entry. Present current state. Ask which fields to update.
- **Phase 2 — Dialogue**: the **clarification-vs-drift** distinction is load-bearing. Clarification preserves intent + sharpens expression; drift changes intent under cover of edit. Drift wears the mask of clarification more often than not. Name drift when it happens and propose add + retire instead.
- **Phase 3 — Execute**: apply edits; append history entries per field changed (weight / text / purpose / expectation / lens shapes); update index entry as a consequence. For lens renames: full cross-file sweep across `coverage_lenses` + every question entry's `lens:` + framework-detail `## Coverage map` + framework-detail footer note for the rename.
- **Phase 4 — Close**: present mutation summary + close gate.

##### `### Operation 3 — Retire or merge question(s)`

Mirror discovery's retire-or-merge operation exactly. The four phases:

- **Phase 1 — Load and propose**: read target question state. Ask: retire or merge?
- **Phase 2 — Dialogue**: confirm rationale. For retire, probe whether high-weight questions warrant deliberate re-evaluation. For merge, verify the surviving question's text/purpose/expectation actually cover what the retiring question was asking. Name the **retire-is-not-deletion discipline** explicitly: retired questions stay on disk with history intact; retirement is a status transition.
- **Phase 3 — Execute**: for retire, set `status: retired` + append history. For merge, set retiring's `status: merged-into` + summary field naming surviving id + append history; append merge history block to surviving detail file with concatenated retiring history under provenance prefix `(from merged question {retired-id})`. Do NOT delete detail files or index entries — preservation is the contract.
- **Phase 4 — Close**: present mutation summary + close gate.

#### `## The Three-Element Contract`

H2 with three H3 sub-sections.

##### `### Element 1 — Operation Scoping`

Mirror discovery's Element 1. One invocation, one operation. Argument shape `/brand review-questions <operation> <framework-id> [question-id]` enforces this. Operation enum `add | update | retire | merge`. Missing/invalid: surface clear error and stop; do not prompt mid-flow for operation choice. Re-invoking back-to-back is fine and expected.

##### `### Element 2 — Human-Approval Gate Per Operation`

Mirror discovery's Element 2. Every mutation-target phase (Phase 3 of whichever operation) is preceded by an explicit Phase 2 → Phase 3 gate. The corpus is shared across all subjects; mutations land corpus-wide; the gate is what forces the user to evaluate whether the proposed mutation is correct before it takes effect. Anti-pattern: auto-applying on first proposal (skip Phase 2 dialogue + skip Phase 2 → Phase 3 approval).

##### `### Element 3 — Mutation Schemas and History Mandate`

Mirror discovery's Element 3. Mutations target three file kinds:

1. **Question detail files** at `.context/brand/questions/{framework-id}/{question-id}.md` — schema from bcf-1-3 File 6 (H1 = question text + `## Purpose` + `## Expectation` + `## Deployment hints` optional + `## History`). `## History` receives a new entry per mutation without exception.
2. **Questions-index entries** at `.context/brand/questions/{framework-id}/index.yaml` — schema from bcf-1-3 File 5 (`framework_id`, `framework_category`, `coverage_lenses`, `questions[]` with per-entry `{id, weight, lens, status, summary, file}`; status enum `active | retired | merged-into`).
3. **Framework-detail files** at `.context/brand/frameworks/{framework-id}.md` — schema from bcf-1-3 File 7 (H1 = framework name + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Primary sources`).

Every mutation records a history-field entry. The provenance marker substring `deliberate corpus work by user via review-questions` distinguishes review-questions mutations from category-retrospective mutations (which carry `retrospective session for subject {subject-id}, category {category}` per bcf-5-3).

Per-mutation-type history-entry shapes table:

| Mutation type | History entry shape |
|---|---|
| Add (new question) | `- created: {ISO-date}` / `- source: deliberate corpus work by user via review-questions. Initial weight: {N}.` / `- weight history: [initial: {N} at {ISO-date}]` |
| Update (weight) | `- {ISO-date}: weight changed from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.` |
| Update (text/purpose/expectation) | `- {ISO-date}: {field} edited — {reason}. Deliberate corpus work by user via review-questions.` |
| Update (lens) | `- {ISO-date}: lens reassigned from {old-lens} to {new-lens} — {reason}. Deliberate corpus work by user via review-questions.` |
| Retire | `- {ISO-date}: retired — {reason}. Deliberate corpus work by user via review-questions.` |
| Merge (retiring) | `- {ISO-date}: merged into {surviving-id} — {reason}. Deliberate corpus work by user via review-questions.` |
| Merge (surviving) | `- {ISO-date}: merged in {retired-id} — {reason}. Deliberate corpus work by user via review-questions.` followed by concatenated retiring history with `(from merged question {retired-id})` provenance prefix |

No mutation without a history entry. Mutations without an audit trail break future retrospective review.

**Canonical-source pin sentence** (embed verbatim in Element 3):

> These schemas mirror `.frameworks/brand/routes/init/SKILL.md` File 5 (questions-index), File 6 (question-detail), and File 7 (framework-detail); any drift is a finding.

#### `## Per-Operation Facilitator Notes`

Three paragraphs (one per operation):

**Add operation** — Phase 2 dialogue mostly about whether the proposed question text survives a read-aloud. A question that does not sound natural when spoken will not land in a session. The purpose and expectation fields often improve significantly when the user articulates what they expect the question to open. **Brand-specific note**: for ai-voice's eval-case-design lens, "questions" may bias toward output specifications (eval cases the AI must pass) rather than human-facing facilitation questions; the read-aloud test still applies — the eval case's prompt text should sound like a natural request.

**Update operation** — Phase 2 dialogue mostly about distinguishing clarification from drift. Drift is more common than it looks. The facilitator names drift when it happens and proposes the add + retire pattern. **Brand-specific note**: for visual framework questions (e.g., distilled-principles, fixed-vs-variable-decomposition), drift often masks a shift from one Visual lens to another (e.g., a question originally targeting Vignelli-style testability rephrased to target the invariant-vs-parameterised decomposition). Both lenses are valid surfaces; the question identity shifts when its lens does.

**Retire/merge operation** — Phase 2 dialogue mostly about preserving history and understanding why preservation matters. The anti-pattern is treating retirement as deletion. Retired questions stay on disk and keep their history because future retrospectives read them to understand the corpus's evolution. **Brand-specific note**: for System framework questions (token-architecture, components-and-rules), merge candidates often arise from corpus drift as token taxonomies stabilise (a question targeting the old `seed-and-roles` lens may need merging into the newer `seed-and-brand-relevance` lens following bcf-4-1 iter-2's split). Preserve the lineage carefully — the merge history is the audit trail for the lens-rename evolution.

#### `## Boundaries`

Required statements:

- Main thread; single-voice; no sub-agents.
- Per-operation phase gates required.
- Scope is **one operation per invocation**.
- **NO subject scope.** Operates against shared corpus across all subjects. Nothing read from `.context/brand/subjects/` at startup. Argument shape does not include subject-id. **Writes under `.context/brand/subjects/` are scope violations and must not occur.**
- Does not run init.
- Does not run a session and does not read subject session artefacts. Session-derived signal is `category-retrospective`'s concern.
- **Writes under two narrow paths only**: `.context/brand/questions/{framework-id}/` (detail files + index.yaml entries) and `.context/brand/frameworks/{framework-id}.md` (coverage-map + facilitator-note edits). Every other file in `.context/brand/` is read-only. `.context/brand/subjects/` is entirely out of scope. `.context/brand/frameworks/index.yaml` is read-only (the registry is not a review-questions mutation target).
- Every mutation records a history-field entry per Element 3.

#### `## What This Route Does NOT Do`

Required negative-scope statements:

- Does not modify `.claude/` or `.frameworks/`.
- Does not invoke any other skill.
- Does not run validation commands beyond per-corpus structural checks at Phase 3.
- Does not read session artefacts. Session-derived signal belongs to category-retrospective.
- **Does not write to any subject path under `.context/brand/subjects/`.** Subject-scoped artefacts are entirely outside the route's write scope.
- Does not bundle operations. One invocation, one operation. Mid-flow pivots between operation types are forbidden.

## Step 5 — Cross-Source Schema Parity Discipline

Element 3's mutation schemas mirror bcf-1-3 File 5 / 6 / 7. The canonical-sources.md briefing carries the verbatim quotes. Author the canonical-source pin sentence verbatim.

The provenance marker substring `deliberate corpus work by user via review-questions` distinguishes review-questions mutations from category-retrospective mutations (which use `retrospective session for subject {subject-id}, category {category}`). The marker is load-bearing for future retrospective audits that read the corpus history.

## Step 6 — Acceptance Reasoning Enumeration

The Acceptance Reasoning section enumerates structurally:

- Frontmatter: line numbers per field; `model: opus`; the three-positional-argument shape `<operation> <framework-id> [question-id]` confirmed
- Philosophy: NO-subject-scope framing named
- Context Loading: nine numbered loads; foundation-check deliberately omitted with explicit rationale
- Pre-init Refusal: **single branch** (NOT two — the foundation refusal does not apply); explicit rationale prose
- Three Operations: each operation's four phases cited; canonical phase-gate sentence per phase
- Three-Element Contract: each H3 heading; Element 1 enumerated operation enum; Element 2 named the Phase 2 → Phase 3 gate as load-bearing; Element 3 enumerated the three file kinds + per-mutation-type history-entry table + provenance marker substring + canonical-source pin sentence
- Per-Operation Facilitator Notes: three paragraphs; brand-specific notes per paragraph
- Boundaries: each required statement; NO-subject-scope assertion explicit
- What-Route-NOT-Do: each required statement; subject-path write prohibition explicit
- Cross-source schema parity verification: explicit statement that Element 3 mirrors bcf-1-3 File 5/6/7; grep output confirming the three schemas

## Output Format

Return per `templates/handoff/generator-result.md`. Write process reflection per `templates/handoff/process-reflection.md`.

## What You Do NOT Do

Tests / type-check / lint / progress entries / status updates / commit / sub-agents — all outside scope.
