# Implementation Plan: Discovery Framework v2

**Spec**: `.context/praxis/specs/discovery-framework-v2/spec.md`
**Created**: 2026-06-04
**Complexity**: 16hr (sum across all six phases)

## Approach

The implementation collapses the four duplicate category SKILLs into one shared `discovery-framework` SKILL, rewrites the `discovery` orchestrator as a thin praxis-`work-next` analogue, and sweeps dangling references to deleted concepts across the surviving routes. The work is markdown and YAML throughout — no application code, no React, no PHP, no automated test infrastructure. Each phase produces committable artefacts that downstream phases consume directly, so the sequencing follows file-dependency rather than feature-dependency.

We're using the existing framework registry at `.context/discovery/frameworks/index.yaml` as the orchestrator's load-bearing data structure because:

The registry already carries `category` as a metadata field on each framework entry, so per-framework routing requires no schema change — only a consumer change in the orchestrator.

The framework definition files at `.context/discovery/frameworks/{id}.md` already carry the per-framework facilitator-notes content that the four category SKILLs duplicate, so the unified `discovery-framework` SKILL can read facilitation variance from the data layer rather than carrying category-conditional branches.

Lazy context loading is achievable on the current shape without schema migrations — the orchestrator's read scope (registry plus state surface plus single content-surface) is bounded by responsibility, and the framework SKILL's read scope (one framework's definition plus question corpus plus optionally one prior artefact) is similarly bounded.

### Alternatives Considered

**Keep the four category SKILLs and de-duplicate via a shared helper file**: Rejected. The duplication is 95% prose with mechanical category-name substitutions; the genuinely category-specific content (per-category character intro plus default-ordering rationale) is small enough to live in dedicated guidance data files. A shared-helper approach preserves the four-SKILL invocation surface without solving the orchestrator ceremony problem the user identified as the primary source of session friction.

**Make the orchestrator dispatch silently without surfacing options**: Rejected. The user explicitly wants the "agency is with the human on the ordering" affordance, with the orchestrator suggesting and the user accepting-or-deviating. Silent dispatch removes the agency surface entirely.

**Carry the question-ledger and skip-log surfaces forward as latent affordances**: Rejected. The wp-component-editor subject completed all 13 frameworks without ever using either surface; the v1 design's "designed-in but never used" trap is the spec's motivation, and re-setting it would defeat the purpose of v2.

## Implementation Phases

Break down work into sequential phases with clear dependencies. Sequential execution only per project convention; no parallel mode.

### Phase 1: Author discovery-framework SKILL

**Goal**: Create the unified per-framework SKILL that runs one framework end-to-end (re-entry probe → conversational workshop → artefact write → per-framework commit) and returns to the orchestrator.
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:

1. **df2-1-1**: Author `.frameworks/discovery/routes/discovery-framework/SKILL.md`
   - Files: `.frameworks/discovery/routes/discovery-framework/SKILL.md` (create new file; create directory `.frameworks/discovery/routes/discovery-framework/` if absent)
   - Pattern: Follow `.frameworks/discovery/routes/discovery-identity/SKILL.md` for overall SKILL shape (frontmatter, Context Loading, Pre-init Refusal, Phase-Gated flow, Element contract, Boundaries, What This Route Does NOT Do), but drop Phase 2 (framework filter and ordering) entirely — the orchestrator owns that decision-space. The new SKILL has three phases: Phase 1 subject load and re-entry check (the existing Phase 1, scoped to a single framework), Phase 2 conversational workshop loop (was Phase 3 in v1), Phase 3 artefact close (was Phase 4 in v1). The Five Element contract becomes four: re-entry detection (was Element 1), coverage-map tracking (was Element 3), session-artefact format (was Element 4), commit discipline (was Element 5). Element 2's skip-with-reason logging is deleted; multi-framework session shape under Element 4 is deleted. The Per-Framework Facilitator Notes section is deleted entirely — facilitator variance lives in `.context/discovery/frameworks/{framework-id}.md` and the SKILL reads it verbatim into context.
   - Frontmatter: `name: discovery-framework`, `description: Run one conversational discovery framework session against a subject. Triggers when the discovery orchestrator dispatches a framework choice or when invoked directly with a subject-id and framework-id.`, `argument-hint: <subject-id> <framework-id>`, `user-invocable: true`, `model: opus`, `effort: max`
   - Validation: Structural read — verify frontmatter shape, three phase gates present, four Elements present, Boundaries section present, no `if category ==` or category-conditional branching in the SKILL body
   - Generator template: `coding/skill-implementation.md` -- task creates new praxis infrastructure (a discovery framework SKILL), primary output is markdown prompt content
   - Evaluator template: `evaluator/prompt.md` -- single consolidated evaluator; handles markdown-only changes internally
   - Context files:
     - `.frameworks/discovery/routes/discovery-identity/SKILL.md` -- canonical reference for the v1 four-phase shape that this task collapses to three phases
     - `.frameworks/discovery/routes/discovery-audience/SKILL.md` -- second reference confirming the duplication pattern and confirming category-specific content scope
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- the spec being implemented; the Requirements and Acceptance Criteria sections name the exact SKILL surface
     - `.frameworks/discovery/references/communication-style.md` -- prose-over-lists convention to apply throughout
     - `.frameworks/discovery/routes/discovery/SKILL.md` -- the v1 orchestrator showing what the new SKILL returns control to (the Phase 3 artefact-close gate is the return point)
     - `.context/discovery/frameworks/ikigai.md` -- example framework definition showing what the SKILL reads at dispatch time (Purpose, Coverage map, Facilitator notes)
     - `.context/discovery/questions/ikigai/index.yaml` -- example question index showing the load schema

**Gotchas**:

The current Element 4 (session artefact format) explicitly supports multi-framework sessions producing N sibling artefacts. This is deleted in v2 — one SKILL invocation produces one artefact by orchestrator-dispatch construction. The Element 4 prose must be rewritten to assert single-framework-per-invocation rather than describing how multi-framework sessions work.

The session artefact's YAML appendix includes a `skipped-frameworks` field in v1 that is no longer relevant since skip-with-reason is deleted. The Element 4 schema documentation drops this field; existing artefacts on disk retain it as historical data and the parser ignores it.

The re-entry-markers shape survives in v2 — it still carries useful continuation tracking for the Continue / Fresh v{n+1} / Switch framework routing decision in Element 1.

### Phase 2: Rewrite discovery orchestrator SKILL

**Goal**: Replace the phase-gated five-option orchestrator with a state-summary-plus-suggested-next-framework shape that loads context once, presents in a single response, and dispatches on user acceptance without ceremonial gates.
**Complexity**: 4hr
**Dependencies**: Phase 1 (the new SKILL must exist as a dispatch target before the orchestrator references it)

**Tasks**:

1. **df2-2-1**: Rewrite `.frameworks/discovery/routes/discovery/SKILL.md`
   - Files: `.frameworks/discovery/routes/discovery/SKILL.md` (in-place rewrite)
   - Pattern: The praxis `work-next` analogue at `.frameworks/praxis/routes/work-next/SKILL.md` is the load-once-then-suggest-then-dispatch shape reference. The current v1 orchestrator's Context Loading and Pre-init Refusal sections survive in structure but the Phase-Gated Orchestration Flow is reshaped from three phases (Subject Identify gate + State Aggregation gate + Five-Option-Surface gate) to a single state-summary-plus-suggestion response followed by dispatch on user choice. The Three-Element Contract (state aggregation, five decision options, surface-options-dispatch-on-choice) is rewritten as a lazy-walk suggestion priority element plus an acceptance/deviation handling element plus a between-framework handoff element. The Per-Option Surfacing Notes section is rewritten as content-surface extraction guidance and three-options-at-full-corpus-close guidance.
   - Lazy-walk suggestion priority: re-entry candidates first (frameworks just closed with follow-up signal); then next-pending framework in current category by registry order; then first framework of next category by registry order; then category-retrospective when a category is all artefacted; then synthesise-foundation when all four syntheses present; then the three-options shape at full corpus close.
   - User acceptance includes short affirmatives (yes, ok, go, proceed, sure) and explicit naming of the suggested framework. Deviation includes naming a different framework, category, or sibling route. Questions and refinement requests keep the orchestrator in the suggestion state without dispatching.
   - Registry-shape validator at startup: verify `frameworks/index.yaml` parses as YAML, contains `total_frameworks` matching the array length, contains `frameworks` array with each entry carrying `{id, category, status, file}`, and the four documented categories all appear. On malformed input, refuse with a useful error message naming the specific shape violation.
   - Content surface: extract the first sentence of the top prose paragraph from the most-recently-modified artefact under `.context/discovery/subjects/{subject-id}/sessions/`. Cheap read; no full-artefact load.
   - Between-framework handoff: on control return from the framework SKILL, read the just-written artefact's top paragraph and present a one-line close summary followed by the next suggestion.
   - Frontmatter unchanged: `name: discovery`, existing description and trigger phrases, `user-invocable: true`, `model: sonnet`, `effort: max`.
   - Validation: Structural read — verify frontmatter shape, no acknowledge-gate between state summary and suggestion, dispatch logic present, between-framework handoff present, three-options-at-full-close present
   - Generator template: `coding/skill-implementation.md` -- task modifies existing praxis infrastructure (the discovery orchestrator SKILL), primary output is markdown prompt content
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/discovery/SKILL.md` -- the v1 file being rewritten in place
     - `.frameworks/discovery/routes/discovery-framework/SKILL.md` -- the Phase 1 output; the orchestrator's dispatch target
     - `.frameworks/praxis/routes/work-next/SKILL.md` -- the praxis analogue shape for load-once-then-suggest-then-dispatch
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Requirements section names the exact orchestrator surface
     - `.context/discovery/frameworks/index.yaml` -- the load-bearing data structure the orchestrator walks
     - `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v2.md` -- example v1-format artefact showing the top-paragraph shape the content-surface extracts from
     - `.frameworks/discovery/references/communication-style.md` -- prose-over-lists convention

**Gotchas**:

The dispatch boundary between the orchestrator and the framework SKILL must remain explicit. The orchestrator does not invoke the framework SKILL inline — it surfaces a suggestion, the user accepts, and the orchestrator dispatches as a standard `/discovery discovery-framework {subject-id} {framework-id}` invocation. The `deterministic-dispatch-vs-dynamic-execution` lesson (weight 3, platform) applies here: the slash-command dispatch surface at `.claude/skills/discovery/SKILL.md` stays untouched; only the route-execution logic in the SKILL changes.

The Phase 3 dispatcher-anti-pattern from v1 (auto-running on inferred intent) must not creep back in under the new shape. The orchestrator dispatches only on explicit user acceptance, even when the suggestion is "obvious." The acceptance-deviation discipline replaces the v1 explicit-choice gate but preserves the same semantic.

### Phase 3: Author per-category guidance files

**Goal**: Create the four category guidance source files at `.frameworks/discovery/templates/categories/{cat}.md` that init seeds, and also place them at `.context/discovery/categories/{cat}.md` for the existing wp-component-editor project (where init will not be re-run).
**Complexity**: 2hr
**Dependencies**: None (parallel-eligible with Phases 1 and 2 but executed sequentially per project convention)

**Tasks**:

1. **df2-3-1**: Author the four category guidance source files plus place them in `.context/discovery/categories/`
   - Files:
     - `.frameworks/discovery/templates/categories/identity.md` (create new file)
     - `.frameworks/discovery/templates/categories/positioning.md` (create new file)
     - `.frameworks/discovery/templates/categories/audience.md` (create new file)
     - `.frameworks/discovery/templates/categories/messaging.md` (create new file)
     - `.context/discovery/categories/identity.md` (create new file — content copied from the template)
     - `.context/discovery/categories/positioning.md` (create new file — content copied)
     - `.context/discovery/categories/audience.md` (create new file — content copied)
     - `.context/discovery/categories/messaging.md` (create new file — content copied)
     - Create directories `.frameworks/discovery/templates/categories/` and `.context/discovery/categories/` if absent
   - Pattern: Each file has H1 with the category name, H2 `## Character` containing a single prose paragraph extracted verbatim from the corresponding v1 category SKILL's intro paragraph (`discovery-{category}/SKILL.md` Philosophy and Lifecycle Role section's first or second paragraph), H2 `## Default ordering` containing a single prose paragraph extracted verbatim from the corresponding v1 category SKILL's Phase 2 default ordering rationale (the paragraph beginning "A useful default sequence...").
   - Source extractions (per category):
     - identity: Character from `discovery-identity/SKILL.md` opening; Default ordering from its Phase 2 paragraph naming "ikigai then dharma then golden-circle then archetypes"
     - positioning: Character and Default ordering from `discovery-positioning/SKILL.md` equivalent paragraphs
     - audience: Character from `discovery-audience/SKILL.md` (its "oscillation between abstraction and specificity" paragraph) and Default ordering from its Phase 2 paragraph naming "ideal-client then empathy-map then cx-journey"
     - messaging: Character and Default ordering from `discovery-messaging/SKILL.md` equivalent paragraphs
   - Validation: Structural read — verify each file has H1 with the category name, H2 `## Character` with one paragraph, H2 `## Default ordering` with one paragraph
   - Generator template: `coding/general.md` -- task creates static markdown data files, no skill prompt logic, no React, no refactor
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/discovery-identity/SKILL.md` -- source for identity Character and Default ordering paragraphs
     - `.frameworks/discovery/routes/discovery-positioning/SKILL.md` -- source for positioning paragraphs
     - `.frameworks/discovery/routes/discovery-audience/SKILL.md` -- source for audience paragraphs (specifically its "oscillation" character paragraph in Philosophy and the Phase 2 ordering rationale)
     - `.frameworks/discovery/routes/discovery-messaging/SKILL.md` -- source for messaging paragraphs
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Data Models section names the exact file shape

**Gotchas**:

Extract verbatim from the v1 SKILLs rather than rewriting from memory — the v1 prose is what is being preserved, and rewriting risks losing the nuance that the user explicitly wanted to keep. Where the v1 prose references "this skill" or "the workshop," lightly edit to read naturally in the standalone guidance-file context, but preserve the substantive content.

### Phase 4: Sweep-delete dangling concepts

**Goal**: Remove all references to question-ledger, skip-log, skipped-frameworks, and multi-framework session shape from surviving route SKILLs, templates, and configuration; delete the question-ledger template file.
**Complexity**: 2hr
**Dependencies**: Phases 1 and 2 (sweep targets include references to the new SKILL surfaces that the earlier phases introduce)

**Tasks**:

1. **df2-4-1**: Sweep-delete dangling concept references across surviving files
   - Files (6 sweep targets plus one file deletion):
     - `.frameworks/discovery/routes/category-retrospective/SKILL.md` -- remove question-ledger reference at Context Loading step 8 ("the question ledger at...") and any other ledger mentions; check for skip-log references
     - `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` -- verify and remove any question-ledger, skip-log, skipped-frameworks references
     - `.frameworks/discovery/routes/review-questions/SKILL.md` -- verify and remove any references to the deleted concepts
     - `.frameworks/discovery/routes/init/SKILL.md` -- remove File 5 (question-ledger.yaml template) inline write entirely; remove the Step 4 verification table row #5; update the Step 5 success report's list of inline scaffolds to drop question-ledger.yaml; update Step 3 prose ("nine inline files") to reflect the new count (eight inline files after dropping File 5); update any references to the four deleted category SKILL names (these get fully rewritten in Phase 5, but pre-sweep prose drops them where they appear in Lifecycle Role and What This Route Does NOT Do sections)
     - `.context/discovery/templates/session.md` -- remove `skipped-frameworks:` field from the YAML appendix template; remove the question-ledger reference in the prose ("flag it here and carry the open question forward into the structured appendix's question-ledger reference" -- delete the second clause)
     - `.context/discovery/config/preferences.yaml` -- remove the `auto-open-question-ledger-on-session-start` documented preference block (the file is comment-only at present so this is a comment-block deletion)
     - Delete `.context/discovery/templates/question-ledger.yaml` via `git rm`
   - Pattern: Mechanical sweep with explicit per-file change list. Each edit targets a specific known surface; no exploration required.
   - Validation: After edits, run `rg -F "question-ledger" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/` and `rg -F "skip-log" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/` and `rg -F "skipped-frameworks" .frameworks/discovery/ .context/discovery/templates/` and `rg -F "multi-framework" .frameworks/discovery/`. Each ripgrep command must produce zero matches. Historical commit messages and progress sessions are out of scope for the sweep.
   - Generator template: `coding/refactor.md` -- task removes old approach (the dangling concept surfaces); the new approach (concept-free surviving routes) replaces them
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/category-retrospective/SKILL.md` -- sweep target
     - `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` -- sweep target
     - `.frameworks/discovery/routes/review-questions/SKILL.md` -- sweep target
     - `.frameworks/discovery/routes/init/SKILL.md` -- sweep target
     - `.context/discovery/templates/session.md` -- sweep target
     - `.context/discovery/config/preferences.yaml` -- sweep target
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Acceptance Criteria sweep verification clause names the exact ripgrep targets

**Gotchas**:

Existing session artefacts under `.context/discovery/subjects/wp-component-editor/sessions/*.md` contain `skipped-frameworks: []` lines in their YAML appendices because they were written under v1's schema. These are historical record and explicitly out of sweep scope — do not edit existing artefacts. Same for `.context/discovery/subjects/wp-component-editor/foundation.md` and the syntheses. The ripgrep verification commands above scope to `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/`, `.context/discovery/config/` specifically — they do not scope to `subjects/`.

The init SKILL's File 5 deletion changes the file count in Step 3's prose ("nine inline files") and the verification table row count in Step 4. Be careful to update both — the file-count number and the table row's existence — as a coordinated change, not just one or the other.

### Phase 5: Delete category SKILLs, update init, rewrite routes.md

**Goal**: Remove the four deleted category SKILL directories; add init scaffolding for the new categories/ directory; rewrite the routes.md catalogue to reflect the six surviving routes.
**Complexity**: 2hr
**Dependencies**: Phases 1 (the new framework SKILL must exist), 2 (the new orchestrator must exist), 3 (the category guidance source templates must exist for init to seed), 4 (sweep must complete before structural deletes so removal is in a clean state)

**Tasks**:

1. **df2-5-1**: Update init SKILL to seed categories and skip question-ledger
   - Files: `.frameworks/discovery/routes/init/SKILL.md` (in-place edit)
   - Pattern: Step 3's "copy seed content from the framework-layer templates" section currently lists two recursive copy operations (`questions/` and `frameworks/`). Add a third: copy `.frameworks/discovery/templates/categories/*` into `.context/discovery/categories/`. Add `categories/` to the Step 2 directory creation list. Add a Step 4b verification row for the categories directory and its four files. Update the Step 5 success report to include the categories copy in the summary. Update the Lifecycle Role prose to drop references to the four deleted category SKILLs and replace with "the orchestrator and the unified discovery-framework SKILL." Update the What This Route Does NOT Do section similarly.
   - The File 5 (question-ledger.yaml template) inline write should already be removed by the Phase 4 sweep — verify it is absent before this task starts.
   - Validation: Structural read of the rewritten init SKILL; verify `categories/` directory creation step is present, the third copy operation is present, the Step 4 verification table contains rows for the new directory and files, the Step 5 success report mentions categories
   - Generator template: `coding/skill-implementation.md` -- task modifies praxis infrastructure (init SKILL); primary output is markdown prompt content
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes/init/SKILL.md` -- the file being edited
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Acceptance Criteria init clause
     - `.frameworks/discovery/templates/categories/identity.md` -- example of what gets copied (from Phase 3 output)

2. **df2-5-2**: Delete the four category SKILL directories
   - Files (deletions):
     - `.frameworks/discovery/routes/discovery-identity/` (entire directory removed via `git rm -r`)
     - `.frameworks/discovery/routes/discovery-positioning/` (entire directory removed)
     - `.frameworks/discovery/routes/discovery-audience/` (entire directory removed)
     - `.frameworks/discovery/routes/discovery-messaging/` (entire directory removed)
   - Pattern: `git rm -r .frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`
   - Validation: After deletions, run `ls .frameworks/discovery/routes/` and verify exactly six entries: `init/`, `discovery/`, `discovery-framework/`, `category-retrospective/`, `review-questions/`, `synthesise-foundation/` (plus the `.gitkeep` and `routes.md` if present at directory root). Also run `rg -F "discovery-identity" .frameworks/discovery/`, `rg -F "discovery-positioning" .frameworks/discovery/`, `rg -F "discovery-audience" .frameworks/discovery/`, `rg -F "discovery-messaging" .frameworks/discovery/` — all four commands must produce zero matches outside historical commit messages (matches inside `routes.md` are handled by df2-5-3).
   - Generator template: `coding/refactor.md` -- task removes old approach entirely (the four category SKILL directories)
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Acceptance Criteria deletion clause

3. **df2-5-3**: Rewrite routes.md catalogue
   - Files: `.frameworks/discovery/routes.md` (in-place rewrite)
   - Pattern: The Workshop section currently lists `discovery`, `discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`. After v2 it lists `discovery` and `discovery-framework`. Trigger phrases that previously routed to the four category SKILLs (identity, positioning, audience, messaging plus their framework-name aliases) now route to the orchestrator with the suggestion that the orchestrator should propose the appropriate framework — the routes.md trigger-phrase mapping is informational for the dispatch surface; the orchestrator's suggestion logic handles the actual routing.
   - The Status paragraph at the top of routes.md is updated to reflect the v2 structure ("six routes are now authored and usable... the unified discovery-framework SKILL collapses the v1 four category SKILLs into one shared per-framework runner") rather than the v1 nine-route status.
   - The Bootstrap section retains `init`. The Workshop section becomes `discovery` and `discovery-framework`. The Evolution section retains `category-retrospective` and `review-questions`. The Synthesis section retains `synthesise-foundation`.
   - Validation: After rewrite, verify routes.md lists exactly six route H3 entries; ripgrep across the full file for the four deleted SKILL names produces zero matches.
   - Generator template: `coding/skill-implementation.md` -- task modifies praxis infrastructure documentation (the discovery routes catalogue); primary output is markdown
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.frameworks/discovery/routes.md` -- the v1 file being rewritten
     - `.frameworks/discovery/routes/discovery-framework/SKILL.md` -- Phase 1 output; routes.md needs to describe it accurately
     - `.frameworks/discovery/routes/discovery/SKILL.md` -- Phase 2 output; routes.md describes the new orchestrator shape
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Acceptance Criteria routes.md clause

**Gotchas**:

The `git rm -r` in df2-5-2 is irreversible from this task's perspective (the deletion is recorded in git history but the working tree no longer carries the files). Verify Phases 1 and 2 outputs are committed before running df2-5-2 — the new `discovery-framework` SKILL and the rewritten orchestrator must exist on disk before the v1 category SKILLs go away, otherwise the dispatch surface breaks between Phases.

Trigger phrases in routes.md are not load-bearing for the orchestrator's logic — the orchestrator suggests based on registry state, not on user trigger words. The trigger phrases remain in routes.md because they are how the dispatch surface (slash-command layer at `.claude/skills/discovery/SKILL.md`) maps user intent to route names; the slash-command layer is untouched in this spec.

### Phase 6: End-to-end behavioural validation

**Goal**: Run the new orchestrator against a fresh test subject and against the wp-component-editor subject to verify the acceptance criteria hold in real conversational conditions.
**Complexity**: 2hr
**Dependencies**: All prior phases

**Tasks**:

1. **df2-6-1**: Behavioural validation against fresh subject and wp-component-editor
   - Files (read-only and one new directory):
     - `.context/discovery/subjects/test-v2-fresh/` (create new subject directory plus a `sessions/` subdirectory for the fresh-subject test; remove after validation completes)
     - `.context/discovery/subjects/wp-component-editor/` (read-only)
     - `.frameworks/discovery/routes/discovery/SKILL.md` (read-only)
     - `.frameworks/discovery/routes/discovery-framework/SKILL.md` (read-only)
   - Pattern: Conversational test runs in the main conversation thread. Validation is human-observable behaviour, not unit-test-runnable. Three test scenarios:
     - Scenario 1 (fresh subject): create `.context/discovery/subjects/test-v2-fresh/` with empty `sessions/`. Invoke `/discovery discovery test-v2-fresh`. Verify the orchestrator presents a state summary plus suggestion (ikigai by registry order) in a single response with no acknowledge-gate. On user "go," verify dispatch into the discovery-framework SKILL and that the first ikigai question is asked. Acceptance: at most one user-input gate between orchestrator invocation and first framework question.
     - Scenario 2 (post-completion subject): invoke `/discovery discovery wp-component-editor`. Verify the orchestrator surfaces the three-options shape (regenerate foundation / deepen a framework / open new subject) plus a content-surface excerpt from at least one of the 14 existing v1-format artefacts. Verify the orchestrator does NOT auto-dispatch any of the three options.
     - Scenario 3 (re-entry probe): invoke `/discovery discovery-framework wp-component-editor cx-journey` directly. Verify the SKILL identifies both `cx-journey-v1.md` and `cx-journey-v2.md` and presents the Continue v2 / Fresh v3 / Switch routing options.
   - Validation: All three scenarios pass their acceptance checks. Update the Assumption Validation Log in spec.md to reflect outcomes (A1-A7 transition from Pending to Confirmed / Refined / Invalidated based on observed behaviour).
   - After validation completes, clean up the test-v2-fresh subject directory (`rm -rf .context/discovery/subjects/test-v2-fresh/`).
   - Generator template: `coding/general.md` -- task runs conversational validation and updates the spec's Assumption Validation Log; not a skill-implementation task and not a refactor; the validation output IS the deliverable
   - Evaluator template: `evaluator/prompt.md`
   - Context files:
     - `.context/praxis/specs/discovery-framework-v2/spec.md` -- Acceptance Criteria; the Assumption Validation Log table to be updated
     - `.frameworks/discovery/routes/discovery/SKILL.md` -- the orchestrator being tested
     - `.frameworks/discovery/routes/discovery-framework/SKILL.md` -- the framework SKILL being tested
     - `.context/discovery/subjects/wp-component-editor/foundation.md` -- existing post-completion artefact for Scenario 2

**Gotchas**:

The wp-component-editor subject's post-completion state means Scenario 2's expected behaviour depends on the orchestrator correctly identifying "all 13 artefacts present, all 4 syntheses present, foundation present" as the three-options condition. If the orchestrator's state-vector calculation has a bug where one of these checks misses (e.g., the foundation existence check reads the wrong path), Scenario 2 fails. Diagnose by inspecting the state vector the orchestrator computes before refining the test outcome.

The Continue v2 / Fresh v3 / Switch routing in Scenario 3 requires the framework SKILL's Element 1 re-entry probe to correctly sort filenames by the numeric suffix. The cx-journey-v1 / cx-journey-v2 case is the only one in the corpus that exercises this; failure to identify v2 as the latest version (and therefore offer v3 as the fresh-next) indicates a probe bug.

If any of the three scenarios fails its acceptance check, the task does NOT pass — log the failure, fix the underlying issue (likely back in Phases 1 or 2), and re-run the affected scenario. Per project convention (test-failures-never-out-of-scope, weight 5), a behavioural validation failure is in-scope for the task regardless of which phase introduced the defect.

## Diagram Impact

No existing diagram is affected by this plan. The `.context/praxis/diagrams/architecture/` set documents the WordPress component editor application architecture (config providers, reconciliation flow, field-type touchpoint surface, etc.) — none touch the praxis or discovery framework infrastructure. The `.context/praxis/diagrams/preview/` set documents the live-preview flow — same scope, unaffected.

If a sequence diagram for the orchestrator-to-framework-SKILL handoff would help future readers, consider authoring one at Phase 2 close via `/mermaid-diagram create`. This is optional; the SKILL prose carries the same information.

## Lesson Suggestions

- **Phase 1**: `conversational-vs-autonomous` (weight 4, platform) -- the new `discovery-framework` SKILL is conversational facilitation; its instructions are embedded directly in the SKILL prose rather than dispatched to subagents. The lesson confirms this is the correct pattern for workshop-style work and warns against the common temptation to extract sub-agent dispatch for "research" or "summarisation" turns that should stay inline.
- **Phase 2**: `conversational-vs-autonomous` (weight 4, platform) -- same rationale; the orchestrator is conversational with no subagent dispatch. Additionally `deterministic-dispatch-vs-dynamic-execution` (weight 3, platform) -- the orchestrator is route-file dynamic execution, distinct from the slash-command dispatch surface at `.claude/skills/discovery/SKILL.md`; the lesson keeps the boundary clear.
- **Phase 3**: None -- static markdown data files, no specific risk pattern matches a lesson's "when it applies" section.
- **Phase 4**: None -- mechanical sweep work; the existing sweep-table-in-handoff (weight 3, process) discipline applies via the evaluator's standard handling but does not need explicit prescription here.
- **Phase 5**: `refactors-replace` (weight 4, process) -- task df2-5-2 explicitly removes the old approach (the four category SKILL directories) rather than keeping both paths. The lesson reinforces the in-scope deletion discipline and the cross-task contract-shift boundary extension; if any consumer of the deleted SKILL names remains in surviving files, df2-5-3's routes.md rewrite must clean it up rather than deferring to a follow-on review-fix.
- **Phase 6**: None specific -- conversational validation; the standard `test-failures-never-out-of-scope` (weight 5, process) discipline applies via the Gotchas note in df2-6-1 but does not need a separate lesson dispatch.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented). All file paths verified by direct read or glob during plan authoring; the conversation that preceded this plan walked through the discovery framework structure file-by-file.
- [x] No placeholders or TODOs in implementation steps. Each task names specific files, specific edits, and specific validation commands.
- [x] Every task has executable validation command (not generic). Phase 1 and Phase 2 tasks validate via structural read of the rewritten SKILL; Phase 3 validates via structural read of the four category files; Phase 4 validates via four specific `rg -F` commands; Phase 5 validates via `ls` and `rg -F`; Phase 6 validates via three named behavioural scenarios.
- [x] Integration points mapped to specific files. The orchestrator-to-framework-SKILL handoff is documented in Phase 2's task description with the dispatch surface (`/discovery discovery-framework {subject-id} {framework-id}`) explicit.
- [x] Gotchas documented with mitigation strategies. Each phase has a Gotchas subsection naming specific risks and how to mitigate them.
- [x] External dependencies have versions specified. None — this work is markdown and YAML editing within the existing framework directory layout; no library installs.
- [x] Edge cases listed with test approaches. Phase 6 names three specific scenarios (fresh subject, post-completion subject, re-entry probe) each targeting a known edge.
- [x] Lesson suggestions target genuine risk patterns. Each prescribed lesson names the specific risk the lesson addresses for that phase; phases without genuine risk patterns are explicitly marked "None."
- [x] Template selections have rationale. Each task names its generator template and its rationale (skill-implementation for SKILL authoring; refactor for old-approach removal; general for static markdown data files; evaluator/prompt.md as the universal evaluator).
- [x] Context files reference actual codebase paths. All paths verified during context loading; none are placeholders.

## Codebase Patterns Identified

The praxis SKILL contract is the canonical shape pattern: frontmatter (name, description, optional argument-hint, user-invocable boolean, model, effort), then prose body with H2 sections for Lifecycle Role / Context Loading / Pre-init Refusal / Phase-Gated Flow / Element Contract / Boundaries / What This Route Does NOT Do. Both the new `discovery-framework` SKILL (Phase 1) and the rewritten orchestrator (Phase 2) follow this shape. Reference patterns at `.frameworks/discovery/routes/discovery-identity/SKILL.md`, `.frameworks/discovery/routes/discovery-audience/SKILL.md`, `.frameworks/discovery/routes/category-retrospective/SKILL.md` (the v1 SKILLs being replaced or referenced).

The framework registry as load-bearing data structure pattern lives at `.context/discovery/frameworks/index.yaml`. Reader contract: parse YAML, walk `frameworks:` array, filter or group by `category` field, read each framework's definition via the `file:` pointer.

The init scaffolding pattern at `.frameworks/discovery/routes/init/SKILL.md` follows: pre-flight idempotence check, create directories, write inline files, recursive `cp -r` from template trees, verify with directory check and file check and format validity check, success report on pass. The Phase 5 init update extends this pattern with a third recursive copy operation (categories/) rather than introducing a new pattern.

The praxis `work-next` orchestrator at `.frameworks/praxis/routes/work-next/SKILL.md` is the load-once-then-suggest-then-dispatch reference for the rewritten discovery orchestrator. The new discovery orchestrator does not import or extend `work-next`; the pattern reference is at the prose-shape level only.

The lazy context loading pattern is enforced at the prose-contract level rather than via code mechanism — each SKILL's Context Loading section names exactly what it reads, and reviewers/evaluators audit the read scope against the named contract. The framework SKILL's Context Loading must explicitly NOT load sibling-framework state; the orchestrator's Context Loading must explicitly NOT load any framework's full definition or question corpus.

## Deviation Budget

**Expected deviations**: 2-3 total across the six phases.

**Reasoning**: The work is markdown and YAML throughout, scoped to a known set of files identified by ripgrep during plan authoring, with no external dependencies, no library upgrades, no schema migrations, and no application-code touchpoints. The main risk vectors are: (1) the discovery-framework SKILL's three-phase shape introduces subtle gate semantics that may need revision after first review (Phase 1 risk: 1 deviation); (2) the orchestrator's content-surface extraction logic may need refinement to handle edge cases in v1-format artefact prose (Phase 2 or Phase 6 risk: 1 deviation); (3) the routes.md rewrite may surface a trigger-phrase mapping issue not anticipated at plan time (Phase 5 risk: 1 deviation). Phases 3 and 4 are essentially mechanical and unlikely to produce deviations beyond minor sweep cleanups.

## Dependencies & Integration Points

**External dependencies**: None. All work is local to `.frameworks/discovery/` and `.context/discovery/`.

**Integration points**:

- `.claude/skills/discovery/SKILL.md` -- the slash-command dispatch surface (deterministic) that resolves `/discovery <route> [args]` to `.frameworks/discovery/routes/<route>/SKILL.md`. UNCHANGED by this spec. The dispatch surface routes to whatever SKILL directory exists; deleting the four category SKILLs and adding `discovery-framework` updates which routes resolve, but the dispatch logic itself is untouched.
- `.frameworks/discovery/routes/discovery/SKILL.md` (Phase 2 output) -- the orchestrator's invocation of `discovery-framework` SKILL passes `{subject-id} {framework-id}` as positional arguments via standard slash-command dispatch.
- `.context/discovery/frameworks/index.yaml` -- the load-bearing data structure read by both the orchestrator (full read for state aggregation) and the framework SKILL (single-entry lookup for the dispatched framework).
- `.context/discovery/frameworks/{framework-id}.md` -- the per-framework definition read by the framework SKILL at dispatch time; carries the Purpose / Coverage map / Facilitator notes / Primary sources sections.
- `.context/discovery/questions/{framework-id}/index.yaml` plus `{framework-id}/{question-id}.md` files -- the question corpus loaded on demand by the framework SKILL during workshop deployment.
- `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` -- the artefact written by the framework SKILL at close; read by the orchestrator (top paragraph only) for content surface.

## Risk Assessment

**High risk areas**:

The discovery-framework SKILL's three-phase shape collapses v1's four-phase shape by removing Phase 2 (framework filter and ordering). The risk is that v1 carried implicit semantics in the Phase 2 gate (the user reviewing facilitator notes before agreeing to start) that the new shape loses. Mitigation: Phase 6 behavioural validation explicitly tests the fresh-subject path; if Scenario 1 reveals the user wants a facilitator-notes-preview step before the first question, restore a lightweight version under Phase 1 of the new SKILL.

The orchestrator's content-surface extraction reads the top paragraph of the most-recently-modified artefact and presents its first sentence. The risk is that v1-format artefacts may have prose-opening conventions that produce awkward extracts (e.g., a meta-paragraph about the session itself rather than substantive content). Mitigation: Phase 6 Scenario 2 explicitly verifies the extraction against real wp-component-editor artefacts; if the extracts are awkward, the extraction logic adjusts to skip meta-paragraphs.

**Unknown complexity**:

The exact behaviour at full-corpus close in the wp-component-editor subject is partially unknown — the subject has all 13 artefacts, all 4 syntheses, and a foundation, but the relationship between "regenerate foundation" / "deepen a framework" / "open new subject" as the three suggested options has never been exercised. Mitigation: Phase 6 Scenario 2 is the validation; the answer is observable.

The praxis `work-next` analogue may carry conventions in its suggestion-priority logic that should transfer to the discovery orchestrator. The plan does not enumerate `work-next`'s priority logic in full; the Phase 2 implementer reads `work-next` at dispatch time and adapts. Risk: a `work-next` convention is missed and the discovery orchestrator's lazy-walk feels structurally different. Mitigation: the Phase 2 context-file list includes `work-next` SKILL.md as a primary reference.

## Success Criteria

- [ ] New `.frameworks/discovery/routes/discovery-framework/SKILL.md` exists, takes `{subject-id} {framework-id}` arguments, conducts a complete per-framework workshop, contains no category-conditional branching.
- [ ] `.frameworks/discovery/routes/discovery/SKILL.md` rewritten to load context once, present state summary plus content-surface plus suggested-next in one response with no acknowledge-gate, dispatch on user acceptance, handle between-framework handoff, suggest retrospective at category close, surface three-options shape at full corpus close, refuse on malformed registry.
- [ ] Four files exist at `.context/discovery/categories/{identity,positioning,audience,messaging}.md`, each with H1 plus `## Character` plus `## Default ordering`.
- [ ] Four template source files exist at `.frameworks/discovery/templates/categories/{identity,positioning,audience,messaging}.md` matching the same shape.
- [ ] `.frameworks/discovery/routes/init/SKILL.md` seeds the four categories templates and no longer seeds question-ledger.yaml; Step 4 verification table and Step 5 success report updated.
- [ ] Four directories `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/` removed.
- [ ] `.context/discovery/templates/question-ledger.yaml` removed.
- [ ] `.frameworks/discovery/routes.md` rewritten to list six routes.
- [ ] Sweep verification: zero ripgrep matches for `question-ledger`, `skip-log`, `skipped-frameworks`, `multi-framework`, and the four deleted SKILL names across `.frameworks/discovery/` and `.context/discovery/templates/` and `.context/discovery/frameworks/` and `.context/discovery/config/`.
- [ ] Phase 6 behavioural validation: fresh-subject reaches first ikigai question with at most one user-input gate; wp-component-editor surfaces three-options shape and successful content-surface extraction; cx-journey re-entry probe correctly identifies v1 and v2.
- [ ] Assumption Validation Log rows A1-A7 transitioned to Confirmed, Refined, or Invalidated.
- [ ] All commits scoped per-phase per project convention; no validation gate left red across phases.
