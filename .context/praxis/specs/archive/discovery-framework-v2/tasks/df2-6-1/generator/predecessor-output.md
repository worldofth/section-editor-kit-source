# Predecessor Output — Phase 1-5 Completed Tasks

This briefing captures what Phase 1-5 actually produced, with paths absolute to the project root `/data/projects/wp-component-editor/`. Read every cited file before exercising it in a scenario — do not assume contents.

## Dispatch Surfaces

Two slash-command dispatches matter for Phase 6:

1. `/discovery discovery [subject-id]` — invokes the orchestrator. Argument is optional per the orchestrator's frontmatter (`argument-hint: [subject-id]`). When omitted, the orchestrator runs its subject-identify gate; when supplied, it skips straight to state aggregation.

2. `/discovery discovery-framework <subject-id> <framework-id>` — invokes the per-framework SKILL directly. Both arguments are required positional (`argument-hint: <subject-id> <framework-id>`).

The orchestrator dispatches to the framework SKILL on user acceptance using the same surface above (a standard slash-command dispatch via the route catalogue, not an inline invocation). The orchestrator also dispatches to `category-retrospective` and `synthesise-foundation` on user acceptance of those suggestions.

## The Six Surviving Routes

After Phase 5 close, `.frameworks/discovery/routes.md` lists exactly six routes:

1. **init** — Bootstrap section. Scaffolds the discovery tree at project bootstrap.
2. **discovery** — Workshop section. The orchestrator (load-once-then-suggest-then-dispatch).
3. **discovery-framework** — Workshop section. Per-framework SKILL with `<subject-id> <framework-id>` positional args.
4. **category-retrospective** — Evolution section. Dispatched by orchestrator at category close.
5. **review-questions** — Evolution section. Direct-invocation only.
6. **synthesise-foundation** — Synthesis section. Dispatched by orchestrator when all four syntheses present.

Verify with `ls /data/projects/wp-component-editor/.frameworks/discovery/routes/`. The four v1 category SKILLs (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) are gone — confirm with `rg -F "discovery-identity" /data/projects/wp-component-editor/.frameworks/discovery/` returning zero hits outside historical commit messages.

## Category Guidance Files (df2-3-1 output)

Four files at `.context/discovery/categories/{cat}.md`:

- `.context/discovery/categories/identity.md`
- `.context/discovery/categories/positioning.md`
- `.context/discovery/categories/audience.md`
- `.context/discovery/categories/messaging.md`

Each carries `# {Category}` H1, `## Character` (one prose paragraph), `## Default ordering` (one prose paragraph naming frameworks in registry order). The orchestrator reads the relevant file (conditionally) when surfacing the first framework of a new category as a suggestion and extracts a sentence from the `## Character` section for the suggestion text. This is Element 1 step 3 of the orchestrator SKILL — read `.frameworks/discovery/routes/discovery/SKILL.md` to see the exact wiring.

**Predecessor deviation (df2-3-1)**: positioning Default ordering paragraph orders `dunford-positioning` first per registry order, NOT `jobs-to-be-done` first as v1's discovery-positioning SKILL phase-2 had it. The registry's `frameworks:` array is the source of truth; the guidance file follows registry order.

## The discovery-framework SKILL (df2-1-1 output)

File: `.frameworks/discovery/routes/discovery-framework/SKILL.md`

Frontmatter shape:
- `name: discovery-framework`
- `argument-hint: <subject-id> <framework-id>`
- `user-invocable: true`
- `model: opus`
- `effort: max`

Three Phase H3 sections (Phase 1 Subject Load and Re-entry Check; Phase 2 Conversational Workshop Loop; Phase 3 Artefact Close) and four Element H3 sections (Element 1 Re-entry Detection; Element 2 Coverage-Map Tracking; Element 3 Session-Artefact Format; Element 4 Commit Discipline).

**Element 1 re-entry detection** is load-bearing for Scenario 3. Read the SKILL prose for the exact routing logic; the high-level shape: glob `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v*.md`, sort by numeric `v{n}` suffix, route the user between Continue v{latest}, Fresh v{latest+1}, and Switch framework. Scenario 3 exercises this against `cx-journey` (the only framework in the wp-component-editor corpus with two versions: v1 and v2).

The session artefact appendix keys are four: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`. The v1 `skipped-frameworks` key is removed from the schema documentation (existing artefacts retain it as historical data; the parser ignores it).

## The discovery orchestrator SKILL (df2-2-1 output)

File: `.frameworks/discovery/routes/discovery/SKILL.md`

Frontmatter shape:
- `name: discovery`
- `argument-hint: [subject-id]`
- `user-invocable: true`
- `model: sonnet`
- `effort: max`

No Phase H3 gates — the load-once-then-suggest-then-dispatch shape has no acknowledge-gate between state summary and suggestion. Three Element H3 sections (Element 1 Lazy-Walk Suggestion Priority; Element 2 Acceptance and Deviation Handling; Element 3 Between-Framework Handoff).

**Element 1 Lazy-Walk Suggestion Priority** is the six-step priority order load-bearing for Scenario 1 and Scenario 2:

1. Re-entry candidates first (frameworks just closed with follow-up signal in `re-entry-markers` or `session-retrospective-notes`)
2. Next-pending framework in current category by registry order
3. First framework of next category by registry order — when this fires, conditionally read `.context/discovery/categories/{category}.md` `## Character` section and include a sentence excerpt in the suggestion text
4. `category-retrospective` when a category's frameworks are all artefacted
5. `synthesise-foundation` when all four syntheses are present
6. Three-options shape at full corpus close (regenerate foundation / deepen a framework / open new subject)

**Predecessor deviation (df2-2-1)**: iter-1 missed wiring category-guidance file reads into Element 1 step 3 + Lazy-Walk Suggestion Flow + Boundaries. Iter-2 fixed all three surfaces. Scenario 2 (post-completion subject in wp-component-editor) does NOT exercise step 3 directly because the subject is at full corpus close (step 6) — but Scenario 1 (fresh subject) DOES exercise step 3 because the registry-order first framework is `ikigai` in the `identity` category. Verify the Scenario 1 suggestion text carries a sentence excerpt from `.context/discovery/categories/identity.md`'s `## Character` section.

**Content-surface extraction** (Element 3 between-framework handoff and orchestrator-side at startup): read the most-recently-modified artefact under `.context/discovery/subjects/{subject-id}/sessions/`, extract the first sentence (sentence-bound, not paragraph-bound) of the top prose paragraph. Cheap read; no full-artefact load. Scenario 2 exercises this against the wp-component-editor subject's 14 v1-format artefacts.

**Registry-shape validator** at orchestrator startup: verifies `.context/discovery/frameworks/index.yaml` parses as YAML, contains `total_frameworks` matching the array length, contains `frameworks` array with each entry carrying `{id, category, status, file}`, and the four documented categories all appear. On malformed input, refuses with a useful error message naming the specific shape violation. Phase 6 does NOT explicitly test the malformed-registry path (the wp-component-editor registry is well-formed); document if behaviour deviates.

## Init SKILL (df2-5-1 output)

File: `.frameworks/discovery/routes/init/SKILL.md`

The init SKILL now seeds the four `.context/discovery/categories/{cat}.md` files at scaffold time. Phase 6 does NOT re-run init against the wp-component-editor subject — the categories/ tree is already populated (manually placed by df2-3-1 because init was not re-run). Phase 6 also does NOT run init against the fresh test-v2-fresh subject — the subject directory is created manually for the test, not via init. The init SKILL's behaviour at fresh-project bootstrap is out of Phase 6's scope.

## Category Retrospective and Synthesise Foundation (df2-4-1 sweep targets)

Both surviving routes:

- `.frameworks/discovery/routes/category-retrospective/SKILL.md`
- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`

The Phase 4 sweep removed `question-ledger`, `skip-log`, `skipped-frameworks`, and `multi-framework` references from these files (in-scope surfaces only — see deviation below). Phase 6 does NOT directly dispatch these routes; if Scenario 2 surfaces a `category-retrospective` suggestion from the orchestrator at category close, do NOT accept the suggestion (Scenario 2's acceptance criterion is that the three-options shape surfaces; accepting a suggestion changes the state surface and breaks the verification).

**Predecessor deviation (df2-4-1)**: `category-retrospective` Element 1 retains the phrase "skipped-frameworks" in a field-enumeration sentence ("five hyphenated keys..."). This was outside the project plan's sweep scope (the plan's sweep targets named six surfaces and this is the seventh) and remains unchanged. If Scenario 2 reaches category-retrospective inspection, this residual is documented; flag only if it causes a behavioural failure (it should not — the field-enumeration is descriptive prose, not load-bearing logic).

## wp-component-editor Subject State (Scenario 2 target)

Read these paths to confirm the post-completion state:

- `.context/discovery/subjects/wp-component-editor/sessions/` — 14 artefacts:
  - `archetypes-v1.md`, `cx-journey-v1.md`, `cx-journey-v2.md`, `dharma-v1.md`, `dunford-positioning-v1.md`, `empathy-map-v1.md`, `golden-circle-v1.md`, `ideal-client-v1.md`, `ikigai-v1.md`, `jobs-to-be-done-v1.md`, `storybrand-v1.md`, `three-word-brief-v1.md`, `three-word-brief-voice-v1.md`, `value-proposition-v1.md`
- `.context/discovery/subjects/wp-component-editor/syntheses/` — four files: `audience.md`, `identity.md`, `messaging.md`, `positioning.md`
- `.context/discovery/subjects/wp-component-editor/foundation.md` — exists

13 unique frameworks artefacted (cx-journey has v1 + v2, the only re-entry case in the corpus). All four syntheses present. Foundation present. The orchestrator should classify this as full-corpus-close (step 6 of Lazy-Walk priority) and surface the three-options shape.

**Scenario 2 acceptance criterion details**: the orchestrator presents a state summary indicating "all frameworks artefacted, all syntheses present, foundation exists" plus the three-options shape (regenerate foundation / deepen a framework / open new subject) plus a content-surface excerpt from at least one of the 14 v1-format artefacts. The orchestrator does NOT auto-dispatch any of the three options — the user explicitly accepts one (or declines all and the orchestrator stays in suggestion state).

## Test-v2-fresh Subject (Scenario 1 target)

Does NOT exist at task start. The generator creates `.context/discovery/subjects/test-v2-fresh/sessions/` (empty directory) for Scenario 1, exercises the orchestrator against it, then removes the entire `.context/discovery/subjects/test-v2-fresh/` directory before declaring the task done.

The orchestrator against this subject should classify state as "zero artefacts, no syntheses, no foundation" and surface the first registry-order framework as a suggestion. The first registry-order framework is `ikigai` in the `identity` category. The suggestion should include a sentence excerpt from `.context/discovery/categories/identity.md`'s `## Character` section (per the orchestrator's Element 1 step 3 wiring; this is the iter-2 fix in df2-2-1 that Scenario 1 exercises).

**Scenario 1 acceptance criterion details**: at most one user-input gate between orchestrator invocation and the first ikigai question. The expected flow:
1. User: `/discovery discovery test-v2-fresh`
2. Orchestrator: state summary + ikigai suggestion + category excerpt (single response, no acknowledge gate)
3. User: "yes" (or "go", "ok", "proceed", "sure" — short affirmative per Element 2 acceptance handling)
4. Orchestrator: dispatches `/discovery discovery-framework test-v2-fresh ikigai`
5. discovery-framework SKILL: asks the first ikigai question

The gate count is from invocation (step 1) to the question being asked (step 5). One user input occurs at step 3. The criterion holds.

## cx-journey Re-entry Probe (Scenario 3 target)

Direct invocation: `/discovery discovery-framework wp-component-editor cx-journey`.

The SKILL's Element 1 re-entry detection globs `.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md` and sorts by numeric suffix. The corpus contains `cx-journey-v1.md` and `cx-journey-v2.md` — v2 is the latest. The SKILL presents Continue v2 / Fresh v3 / Switch framework routing options to the user.

**Scenario 3 acceptance criterion details**: the SKILL correctly identifies both versions, sorts v2 as latest, and offers the three routing options. The user does NOT accept any option (do NOT continue v2, do NOT author v3, do NOT switch) — Scenario 3 verifies the probe surface and does not exercise downstream workshop flow. After the routing options are presented, the scenario closes and the generator records the verdict.

## Predecessor Deviations Summary (load-bearing for Phase 6)

Quoted verbatim from predecessor task generator-result handoffs (not paraphrased):

1. **df2-1-1 iter-1 → iter-2**: The S6 anti-pattern grep found one instance of `question-ledger` in the iter-1 deliverable's "What This Route Does NOT Do" section (line 169). The term was a self-reference explaining what the SKILL does NOT do. Iter-2 rephrased to "Does not write coverage gaps to any external ledger file..." preserving semantic intent while eliminating the prohibited term.

2. **df2-2-1 iter-1 → iter-2**: Per-category guidance file reads were absent from Element 1 step 3 and the Lazy-Walk Suggestion Flow. Fixed by three targeted edits: (1) Element 1 step 3 now instructs conditional read of `.context/discovery/categories/{category}.md` and extraction of one sentence from the `## Character` section when surfacing the first framework of a new category; (2) Lazy-Walk Suggestion Flow Single-response paragraph now states category excerpt is included in suggestion text when step 3 fires; (3) Boundaries Read-scope paragraph updated to name the conditional category file read as distinct from startup pre-loading.

3. **df2-3-1 iter-1**: One substantive deviation permitted by "frameworks-in-registry-order discipline": the positioning Default ordering paragraph was rewritten to place dunford-positioning first (registry order) rather than jobs-to-be-done first (v1 Phase 2 order). Rationale adjusted to flow with registry order while preserving the semantic intent.

4. **df2-4-1 iter-1**: One documented residual outside in-scope surfaces: category-retrospective Element 1 retains the phrase "skipped-frameworks" in a field-enumeration sentence ("five hyphenated keys...") because the catalogue explicitly bounds rewrites to two surfaces (session.md and init/SKILL.md); this hit is outside both and remains unchanged.

5. **df2-5-2 iter-1**: Two dangling references surfaced by V3 cross-grep sweep required in-scope fixes beyond pure deletion: init/SKILL.md line 214 (File 2 inline session template YAML comment referencing `discovery-identity/SKILL.md`) updated to reference `discovery-framework/SKILL.md`; category-retrospective/SKILL.md three references (Element 1 canonical-source citation, audience facilitator notes paragraph, Boundaries section) narrowed to surviving `discovery-framework` SKILL and `discovery` orchestrator equivalents.

These deviations are the load-bearing context Phase 6 verifies: the iter-2 fixes in df2-2-1 are what Scenario 1's category-excerpt verification proves out; the df2-3-1 registry-order deviation is what Scenario 1 should expect (ikigai → dharma → golden-circle → archetypes is the identity-category default; the positioning-category default is dunford-positioning → three-word-brief → jobs-to-be-done, NOT jobs-to-be-done first); the df2-5-2 narrowed-references are what Scenario 2's category-retrospective suggestion (if it surfaces) should reflect.
