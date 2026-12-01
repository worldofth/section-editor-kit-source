# Generator: Author review-questions SKILL.md

You are authoring the second Phase 6 evolution-loop skill in the discovery framework — `.frameworks/discovery/routes/review-questions/SKILL.md`. The route supports deliberate corpus work outside the session rhythm: adding new questions, updating existing questions, and retiring or merging questions. It operates against the **shared** question corpus and framework definitions — no subject is involved. The sibling Phase 6 skill `category-retrospective` (authored by disc-6-1) is the evidence-driven counterpart that mutates the same corpus based on session signal; review-questions is the deliberate-manual counterpart that mutates based on the user's direct decisions.

## Working directory

All file operations run against the absolute path `/data/projects/wp-component-editor/`.

## Pattern source: read in full before writing

Use `.context/praxis/templates/generator/session-skill.md` as the parent template. Read in full first. Then read these pattern sources:

1. `.frameworks/praxis/routes/compact-lessons/SKILL.md` — **primary** pattern source. Its multi-phase interactive review shape (analysis → proposal → explicit human review → execution → validation) is the direct analogue for review-questions, just applied to questions instead of lessons.
2. `.frameworks/discovery/routes/category-retrospective/SKILL.md` — the **sibling Phase 6 skill** authored by disc-6-1. Read in full. This is a secondary canonical reference for write-scope convention (the retrospective writes against the same shared corpus) and for human-approval gate placement. Divergences between the two skills' write-scope or gate discipline are findings worth flagging.

The session-skill parent template's "When To Use" section names a review-questions workshop skill as a first-class fit. Its "For third-and-later sibling tasks" clause does NOT apply here — review-questions is only a sibling to category-retrospective in the shared-corpus-mutation sense, not in the category-session sense; do not expect to absorb phase-gating patterns from the four category-session skills. The praxis pattern sources (compact-lessons primarily) are the right anchors.

Then read init's scaffolded templates that define the mutation-target schemas:

3. `.frameworks/discovery/routes/init/SKILL.md` — Files 6 (questions-index.yaml), 7 (question-detail.md), and 8 (framework-detail.md) specifically. These are the canonical schemas for every file review-questions mutates.

## Static context files

- `generator/predecessor-output.md` — init's Files 6/7/8 schemas quoted verbatim; pointer at disc-6-1's category-retrospective SKILL.md as the sibling shared-corpus-mutator.
- `generator/operation-design.md` — the three-operation decomposition (add-new-question, update-existing-question, retire-or-merge-question), the four-phase structure per operation, history-field entry shapes per mutation type, shared-vs-subject write-scope discipline.

## Deliverable

A single file: `.frameworks/discovery/routes/review-questions/SKILL.md`.

## Frontmatter

- `name: review-questions`
- `description:` — opens with "Run deliberate corpus work against the discovery question corpus: add a new question, update an existing question, or retire or merge questions, under an explicit human-approval gate before any mutation lands." Then trigger phrases: "review questions", "update question corpus", "add a question", "add new question", "update a question", "retire a question", "merge questions", "adjust coverage map", "deliberate corpus work".
- `argument-hint: <operation> [framework-id] [question-id]` — the operation is one of `add`, `update`, `retire`, `merge`; framework-id is required for every operation; question-id is required for update/retire/merge
- `user-invocable: true`
- `model: sonnet` — the three-operation decomposition is well-specified; pattern is compact-lessons with a smaller surface
- `effort: max`

## Required structural elements

The SKILL.md follows the session-skill parent template's section shape, adapted to the review-questions runtime (operation-scoped, not session-scoped). H2 sections in order:

1. **Philosophy and Lifecycle Role** — review-questions is the deliberate counterpart to category-retrospective. Both mutate the shared corpus; the retrospective acts on evidence aggregated from sessions, review-questions acts on the user's direct decisions (a question surfaced from outside the session rhythm, a weight the user wants to change based on facilitation experience, a redundancy the user spotted). Main-thread facilitator, single operation per invocation. Name the shared-corpus scope (the route has NO subject — unlike every other discovery skill so far).

2. **Context Loading on Startup** — ordered loads. Identify the operation and framework-id from positional arguments; probe that `.context/discovery/` exists (Pre-init Refusal branch); read `.context/discovery/frameworks/index.yaml` to confirm the framework-id is valid; read the framework's definition file at `.context/discovery/frameworks/{framework-id}.md` (the coverage map informs lens selection); read the framework's question index at `.context/discovery/questions/{framework-id}/index.yaml`; for update/retire/merge operations, read the specific question detail file(s) at `.context/discovery/questions/{framework-id}/{question-id}.md`; read preferences.yaml optionally.

3. **Pre-init Refusal** — same three required elements as the session skills (tree-does-not-exist explanation, concrete recovery path naming init, no-artefact-written assertion). Adapt the recovery path sentence for the review-questions argument shape: `/review-questions {operation} {framework-id} [question-id]`.

4. **The Three Operations** — this is the heart of the SKILL.md, replacing the Phase-Gated Session Flow H2 from the session-skill template. Document each operation as its own H3 subsection, with a four-phase structure inside each operation. The three operations:

   ### Operation 1 — Add new question

   Four phases, each ending with the canonical praxis gate sentence:

   - **Phase 1 — Load and propose**: the user proposes a question (text, approximate purpose, target lens). Skill reads the framework's coverage map and questions index. Skill presents: draft text, proposed purpose, proposed expectation, proposed lens (from the coverage map), proposed initial weight (default 2 — repeated-from-source; downgrade to 1 if the question is novel-to-this-framework), proposed id (kebab-case derived from text). Gate: *"Ready to refine the proposal, or does this land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

   - **Phase 2 — Refine via dialogue**: iterate on the four fields (text, purpose, expectation, lens) with the user. The question-detail template (init's File 7) is the target shape. Gate: *"Ready to apply the proposal to the corpus, or do you want to revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

   - **Phase 3 — Execute**: write the new question detail file at `.context/discovery/questions/{framework-id}/{question-id}.md` with a full History section (created date, source-of-origin line naming "deliberate corpus work by user via review-questions", initial weight). Append a new entry to the framework's `index.yaml` (id, weight, lens, status: active, summary, file pointer). Increment `total_questions`. Re-run structural validation (index parses, detail file non-empty). Gate: *"New question added. Anything else to adjust, or close? Wait for user to explicitly approve moving forward."*

   - **Phase 4 — Close**: present a summary of the mutation (file written, index updated, history logged). End with the closing gate above.

   ### Operation 2 — Update existing question

   Four phases:

   - **Phase 1 — Load and propose**: read the existing question's detail file and index entry. Present current state (text, purpose, expectation, lens, weight, status, history). User names which field(s) to update and the proposed change. Gate: *"Ready to dialogue about the update, or does the proposal land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

   - **Phase 2 — Dialogue**: iterate on the proposed change. For weight changes, discuss the signal behind the change (facilitation experience across how many sessions, what the old weight was wrong about). For text/purpose/expectation/lens edits, discuss whether the change is a clarification (same question, sharper shape) or a drift (different question — may be better authored as a new question + retirement of the old). Gate: *"Ready to apply the update, or revise further? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

   - **Phase 3 — Execute**: apply the edit to the detail file and/or index entry. Append a history entry to the detail file with ISO date, change type (e.g., "weight 2 → 3", "text clarified", "lens reassigned from X to Y"), and reason. Re-run structural validation. Gate: *"Update applied. Anything else, or close? Wait for user to explicitly approve moving forward."*

   - **Phase 4 — Close**: present a summary. Closing gate.

   ### Operation 3 — Retire or merge question(s)

   Four phases:

   - **Phase 1 — Load and propose**: read the target question's detail file and index entry. If this is a merge operation, also read the merge-target question. Present current state and the user's proposed action (retire OR merge into another question). For retirement, the user names the reason (low-weight-never-promoted, superseded by a sharper sibling, redundant with another question, no longer relevant). For merge, the user names the surviving question and the rationale. Gate: *"Ready to dialogue about the retirement/merge, or does the proposal land as-is? Wait for user to explicitly approve moving forward, then proceed to Phase 2."*

   - **Phase 2 — Dialogue**: confirm the scope. For merge, verify the surviving question's text/purpose/expectation actually covers what the retiring question was asking — if not, either pick a different survivor or consider updating the survivor first (which would be a separate review-questions update operation, not bundled into this merge). Gate: *"Ready to apply the retirement/merge, or revise? Wait for user to explicitly approve moving forward, then proceed to Phase 3."*

   - **Phase 3 — Execute**: for retirement, set the index entry's `status: retired`; append a history entry to the detail file with retirement date and reason. The detail file itself is preserved (not deleted) so future retrospectives can still read its history. For merge, set the retiring question's index entry `status: merged-into` and name the surviving question id in its summary field; concatenate the retiring question's history into the surviving question's detail file History section (with a "(from merged question {retired-id})" marker per item). Gate: *"Retirement/merge applied. Anything else, or close? Wait for user to explicitly approve moving forward."*

   - **Phase 4 — Close**: present a summary. Closing gate.

5. **The Three-Element Contract** — load-bearing structural requirements, each as its own H3:

   - **Element 1 — Operation Scoping**: one invocation, one operation. The route does not bundle multiple operations in a single invocation (even if the user wants to add-then-retire-then-update, those are three separate invocations). This keeps each operation's human-approval gate auditable and each mutation's history-field entry unambiguous. Document the argument shape: `<operation> <framework-id> [question-id]` with operation enum: `add | update | retire | merge`. Missing or invalid operation surfaces a clear error; does not prompt mid-flow for the operation choice.

   - **Element 2 — Human-Approval Gate Per Operation**: every mutation-target phase (Phase 3 of whichever operation) is preceded by an explicit approval gate. Unlike the retrospective's single Phase 2 → Phase 3 gate, review-questions gates appear multiple times per invocation because each operation runs four phases. The gates are load-bearing: autonomous corpus mutation based on the user's preliminary proposal (without the confirmation gate) would allow a single misspeak to poison the corpus. Document the gate shape and the anti-pattern (no auto-apply on first proposal).

   - **Element 3 — Mutation Schemas and History Mandate**: mutations target three file kinds (question detail files at `.context/discovery/questions/{framework-id}/{question-id}.md`, questions-index entries at `.context/discovery/questions/{framework-id}/index.yaml`, framework-detail files at `.context/discovery/frameworks/{framework-id}.md` for coverage-map adjustments). Every mutation records a history entry — ISO date, change type, reason, context (e.g., "deliberate corpus work by user via review-questions", or the retrospective-session reference for a retrospective-driven mutation). Document the history-field shapes per mutation type (weight change, text edit, lens reassignment, retirement, merge). No mutation without a history entry — document this as a must-have in Element 3 and in Boundaries.

6. **Per-Operation Facilitator Notes** — one short paragraph per operation (add, update, retire/merge) naming the distinctive rhythm. Add-operation: the dialogue is mostly about whether the proposed text survives a read-aloud — if the question does not sound natural when spoken, it will not land in a session. Update-operation: the dialogue is mostly about distinguishing clarification (same question, sharper shape) from drift (different question; better as an add + retire); drift wears the mask of clarification more often than not. Retire/merge-operation: the dialogue is mostly about preserving history — retired questions stay on disk and keep their history because future retrospectives read them; a merged question's history concatenates into the survivor's detail file so nothing is lost.

7. **Boundaries** — dedicated H2 with these required statements in prose:

   - Runs in the main conversation thread; does not spawn sub-agents.
   - The per-operation phase gates are required; collapsing any gate would break the human-approval-before-mutation discipline.
   - Scope is **one operation per invocation**. The route does not bundle add + retire + update across multiple questions in one run.
   - **No subject scope**. Unlike category-retrospective, which runs scoped to one subject, review-questions has no subject — it operates on the shared corpus across all subjects. Writes under `.context/discovery/subjects/` are explicitly out of scope. Confusion between shared-corpus scope and per-subject scope would be a serious bug.
   - Does not run init; refuses with the Pre-init Refusal message when `.context/discovery/` is missing or empty.
   - Does not run a session and does not read subject session artefacts. Corpus-work evidence comes from the user's direct decisions, not from aggregated session signal (that is category-retrospective's concern).
   - **Writes under two narrow paths**: (a) `.context/discovery/questions/{framework-id}/` (add new detail files, edit existing detail files, edit `index.yaml` entries — including `status` transitions for retirement/merge), and (b) `.context/discovery/frameworks/{framework-id}.md` (coverage-map adjustments when a lens is added/renamed/refined). Every other file in `.context/discovery/` is read-only from review-questions's perspective — especially `.context/discovery/subjects/` which is entirely out of scope.
   - Every mutation records a history-field entry: ISO 8601 timestamp, change type, reason, context. Mutations without audit trail break future retrospective review and break review-questions's own audit chain.

8. **What This Route Does NOT Do** — negative space:
   - Does not modify anything under `.claude/` or `.frameworks/`. Runs entirely within `.context/discovery/`.
   - Does not invoke any other skill.
   - Does not run validation commands, tests, or project tooling.
   - Does not read session artefacts; session-derived signal belongs to category-retrospective.
   - Does not write to any subject path under `.context/discovery/subjects/`.
   - Does not bundle operations; one invocation runs one operation.

## Cross-source schema parity (load-bearing)

review-questions mutates files whose schemas live in init's Files 6-8. Apply the `cross-source-schema-parity` lesson at authoring time:

1. Grep init's File 6 (questions-index.yaml template) for every key name (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`, and question-entry fields `id`, `weight`, `lens`, `status`, `summary`, `file`). Every key review-questions references must use the exact name init uses.

2. Grep init's File 7 (question-detail.md template) for the markdown section structure (H1 = question text, `## Purpose`, `## Expectation`, `## Deployment hints`, `## History`). Every reference in review-questions's operation prose must match init's section names verbatim.

3. Grep init's File 8 (framework-detail.md template) for the markdown section structure (H1 = framework name, `## Purpose`, `## Coverage map`, `## Facilitator notes`). Coverage-map mutations reference this structure.

Pin the canonical sources explicitly. In Element 3, add: "These schemas mirror init's File 6 (questions-index), File 7 (question-detail), and File 8 (framework-detail) templates; any drift is a finding."

## Write-scope narrowness (shared-corpus scope, not per-subject)

The Boundaries write-scope paragraph is load-bearing AND includes the shared-vs-subject-scope discipline. review-questions writes to:

1. `.context/discovery/questions/{framework-id}/` — shared across all subjects
2. `.context/discovery/frameworks/{framework-id}.md` — shared across all subjects

review-questions does NOT write to `.context/discovery/subjects/` under any circumstance. No subject is loaded at startup; the argument shape does not include a subject-id. Document this explicitly — the absence of subject scope is the defining difference between review-questions and every other discovery skill authored so far. A generator that accidentally introduces subject-scoped writes would corrupt the shared-corpus semantics.

## History-field mandate on every mutation

Every mutation in Phase 3 (of whichever operation) records a history entry. The history-field shapes per mutation type are documented in `generator/operation-design.md`. Key invariant: mutations without a history entry break the audit chain and must not occur.

## Portability discipline

Layered defence. After writing, run a case-insensitive grep against the new SKILL.md for:

```
wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app
```

Zero hits expected.

## Acceptance Reasoning enumeration (required)

Your `handoffs/generator-result-N.md` must carry an Acceptance Reasoning section enumerating the contract. For this task, the enumerable items are:

- **Phase gates per operation**: cite line and verbatim sentence for each gate across all three operations (twelve gates total — four per operation). If the closing gate is a single shared form across operations, cite it once and the per-phase gates three times per operation.
- **Three-element contract**: each element with H3 citation and field-level claim.
- **Three operations documented as distinct flows**: cite each operation's H3 heading and confirm the four-phase structure inside each.
- **Boundaries section**: each required statement (main-thread operation, per-operation gates required, one-operation-per-invocation scope, no-subject scope, does-not-run-init, does-not-read-sessions, two-path-write-scope, history-field mandate).
- **Pre-init refusal**: the three required elements.
- **Per-operation facilitator notes**: each of three operations has a distinct paragraph.
- **Cross-source schema parity**: cite the pin in Element 3 and confirm the key names match init Files 6/7/8.
- **Write-scope narrowness**: cite the two write paths and the explicit "no subject scope" language.
- **History-field mandate**: cite locations.
- **Portability grep**: confirm zero hits.

Boilerplate is a finding.

## Process reflection

Write to `handoffs/process-reflection-generator.md`. Focus on tool-call friction: repeated reads of compact-lessons, the sibling category-retrospective SKILL.md, init's File 6-8 sections.

## What you do NOT do

- Do not run tests, type-check, lint, or build.
- Do not write progress entries or update task status.
- Do not stage or commit.
- Do not modify disc-6-1's category-retrospective SKILL.md (any defect is a deviation to flag).
- Do not modify init's SKILL.md or its embedded scaffold content.
- Do not author or modify `.context/discovery/` state; your job is to author the SKILL.md only.
- Do not introduce a subject argument to the skill (review-questions is shared-corpus scope only).
- Do not bundle multiple *different* operation types into a single invocation's pipeline. One invocation = one operation type. Back-to-back invocations of the same operation type (e.g., two `add` runs in succession for two new questions) are allowed and expected — each is its own one-operation scope with its own gate and history entry. What is forbidden is mid-flow pivots between operation types within a single invocation. See `generator/operation-design.md` for the full clarification.

## Output format

Write the SKILL.md, then `handoffs/generator-result-N.md` with Acceptance Reasoning, then `handoffs/process-reflection-generator.md`.
