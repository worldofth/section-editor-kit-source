# Review Prompt — cg-review-full (Full-spec review)

You are conducting the full-spec review of the `content-generation` spec. The spec did NOT author a new sibling framework — it **expanded praxis from within** to carry a human-in-the-loop content-generation (co-authoring) task shape, so all generation lives in one framework and every prose-producing consumer benefits. Its deliverables are scattered across three surfaces: **edits to the praxis framework** (`.frameworks/praxis/references/task-folder-schema.md`'s new `type` step-field; the work-next SKILL's main-thread co-authoring execution branch; the two framework pipeline diagrams), **new praxis content templates** (`.context/praxis/templates/generator/{translate-to-angle,de-ai-checklist,draft-de-ai,derivative-generation,log-emit,cross-posting}.md`, `.context/praxis/templates/review/content-phase-review.md`, and their `composition-diagram.md` registrations), and **a new repo-root convention** (`./content/{piece}/`). Across seven implementation phases plus this closure phase (999). All seven phase reviews closed (cg-1-review … cg-7-review, all passed). This review is the closure-time cross-phase holistic pass: it verifies the spec is coherent as a whole — end-to-end data flow across phases, cross-phase consistency, completeness, clean component boundaries, that previous-review findings did not fall through cracks, that the implementation matches the spec, that the reusable co-authoring core stays reusable for non-marketing prose consumers (the spec's explicit architecture promise), and that the Assumption Validation Log closes **honestly** — which for this spec is the load-bearing question (see Appendices C and E).

The working directory is `/data/projects/wp-component-editor/`. Search-tool discipline: use `rg` (grep is aliased to `rp`); never `grep -E`; `rg -F` for patterns carrying `{ [ | --`; pass leading-`-` patterns after `--` or via `-e`.

Adapted from `.context/praxis/templates/review/full-spec-review.md` — **read that template in full at runtime and follow it**. This prompt adds only the content-generation context and the Phase 999-specific appendices; it does not restate the template's methodology, its holistic-dimension definitions, or its output-format scaffolding beyond what the spec's specifics require.

**The three-section spine is non-negotiable** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` appear in that order with equal prominence, each preceded by the pre-spine headers (Executive Summary, Changes Overview, What's Good), followed by the Phase 999-specific appendices, followed by the final Recommendation. Do NOT collapse the spine into a flat numbered list; do NOT subordinate Section 2 or Section 3 to Section 1; do NOT omit either Section 2 or Section 3 even when nothing applies (the heading must still appear with a "No new lessons recommended" / "No template catalogue changes recommended" rationale).

The Phase 999-specific appendices come AFTER Section 3 and BEFORE the final Recommendation, under a single `## Phase 999-Specific Analyses` header. They are not a fourth top-level section — they layer on top of the spine, exactly as the phase reviews (e.g. cg-7-review's `## Phase 7-Specific Analyses`) layered their appendices after Section 3.

## Spec Shape — What Makes This Closure Distinctive

Three facts shape the whole review; the appendices operationalise them.

**First: the deliverable is markdown/YAML praxis infrastructure — there is no runtime code and no browser surface.** The base template's Standard Analysis Dimensions (Security, Type safety, Logic correctness in the executable sense, Performance, Test coverage) render mostly N/A. Render them explicitly as N/A with a one-line reason rather than silently dropping them. The load-bearing dimensions are cross-phase *schema/dialect parity* (the `type`-field and co-authoring-pipeline dialect across the schema doc, the pipeline YAML, the work-next branch, and the two framework diagrams — the `cross-source-schema-parity` axis prescribed at Phase 1), SKILL-prose *contract correctness* (the work-next co-authoring branch preserves the inert-by-default default while adding the pause-and-loop path), and end-to-end *data flow* through the content artefact classes (angle → draft → derivatives → marketing emission).

**Second: there is no live content piece to audit.** The spec's phases authored the *machinery and the templates* — they did NOT drive a real anchor article through the co-authoring loop. `./content/{piece}/` is empty by design at spec close; its convention is documented but no piece has been produced. So the spec's real, shipped deliverable is **the co-authoring task-shape machinery plus the content template catalogue** — the `type` step-field, the co-authoring pipeline dialect, the work-next main-thread branch, the six generator templates, the content-phase-review template, and the `./content/` convention. Appendix B is a *content-template & schema self-consistency* audit against those, NOT a subject-deliverable audit. Do not go looking for `./content/{piece}/` deliverables to grade; they do not exist yet, and their absence is what makes Appendices C and E load-bearing.

**Third — and this is the closure question this review exists to force into the open:** content-generation's OWN Acceptance Criteria demand more than "the machinery ships." They state, in the spec's own words, that **"All five Assumption Validation Log rows reach a terminal status by spec close,"** that **"A real anchor article can be co-authored end-to-end through the draft-de-AI loop, with the reviewer structurally unable to edit the draft and the rationale trail accreting alongside,"** and that **"Derivatives are produced per channel across the three post classes through a lighter de-AI pass."** Yet **A3** (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) and **A5** (a human-judgement stopping condition works as acceptance for a step with no auto-evaluator) remain **Pending**, because neither can validate without a real piece having been co-authored — which did not happen. This is unlike the marketing sibling, whose acceptance criteria did not demand all AVL rows terminal and whose Review Triggers explicitly scheduled its Pending rows as first-cycle reality-tests. **Do NOT inherit a "the Pending rows are the expected correct outcome, all fine" framing here.** Your job in Appendices C and E is to surface this tension precisely, present both honest readings, and route the resolution to the human-decision gate — not to pre-decide it. See Appendix E for the exact two-reading structure required.

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `.context/praxis/specs/content-generation/spec.md` (Problem Statement, Epistemic Humility incl. the Assumption Validation Log rows A1–A5, Implementation Phases, Requirements, Architecture Overview, Data Models, Testing Strategy, Acceptance Criteria, Review Triggers) and `.context/praxis/specs/content-generation/project-plan.md` (the plan that broke the spec into the seven phases, including its `## Diagram Impact` section — the content-piece-flow diagram is scheduled to move from `prescriptive` to `implemented` at spec close).

2. **Task index**: Read `.context/praxis/specs/content-generation/tasks/index.yaml`. All 18 task definitions, statuses, dependencies, `lessons` fields, the `meta.deviation_tracking` block (`current_count: 2`, `tasks_with_deviations: [cg-1-2]`, `expected_per_10_tasks: 3`), and phase groupings.

3. **Task-creation handoffs**: For each task, read `.context/praxis/specs/content-generation/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These carry the task author's intent — use them to assess cross-phase evolution in task-design quality (Section 3).

4. **All progress sessions**: Read `.context/praxis/specs/content-generation/progress/index.yaml`, then read ALL session `.md` files (not filtered by phase) to understand the full arc — every decision, deviation, retry, and reflection.

5. **All previous phase reviews**: Read all seven of `.context/praxis/specs/content-generation/reviews/phase-{1..7}-review.md` (and any `phase-*-re-review.md`). For any finding marked "address later"/"non-blocking", verify it was addressed. Note in particular cg-5-review M1 (the `derivative-generation.md` post_class:/derivative-of: prohibition-vs-schema cross-element point) — confirm its disposition held. The Previous Review Integration dimension must confirm each REQUEST_CHANGES remediation actually landed and that every coordination note reached `(closed: …)`.

6. **All changed files**: `cd /data/projects/wp-component-editor/ && git log --oneline --all | rg -F 'cg-' | head -80` to find the range of content-generation-spec commits, then a `git diff <first-cg-commit>~1..HEAD --name-only` (or equivalent) for the complete changed-file list. Read each in its current state.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml`, then read full detail files for the lessons prescribed across the spec's tasks: `cross-source-schema-parity`, `deterministic-dispatch-vs-dynamic-execution`, `spec-assumption-verification`, `handoff-runtime-read`, `agent-git-discipline`, `conversational-skill-validation-discipline`, `two-pass-acceptance-audit`.

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Praxis-framework edits (the enablement surface)**: Read `.frameworks/praxis/references/task-folder-schema.md` (the `type` step-field, values absent/`human`/`orchestrator`/`co-authoring`), `.context/praxis/templates/base/co-authoring-pipeline.yaml` (the richer `type:`/`decisions:` dialect realisation — the schema doc names this file as its canonical realisation, so drift between the two is a finding), and `.frameworks/praxis/routes/work-next/SKILL.md` (the main-thread co-authoring execution branch — verify the inert-by-default default is preserved: absent-`type` steps route to autonomous dispatch unchanged, and the flagged path is the added branch). Read the two framework diagrams `.frameworks/praxis/diagrams/task-execution-pipeline.md` and `.frameworks/praxis/diagrams/orchestrator-control-flow.md`.

10. **Content template catalogue (the reusable core + marketing specialization)**: Read the six generator templates `.context/praxis/templates/generator/{translate-to-angle,de-ai-checklist,draft-de-ai,derivative-generation,log-emit,cross-posting}.md`, the review template `.context/praxis/templates/review/content-phase-review.md`, and the `composition-diagram.md` entries that register them. Read the through-line diagram `.context/praxis/diagrams/content-generation/content-piece-flow.md`. These are the load-bearing artefacts under closure-time review. Do NOT expect a live `./content/{piece}/` deliverable — there is none by design.

11. **Marketing emission targets (the emit-only seam)**: Read the marketing templates the log-emit template must mirror byte-for-byte — `.context/marketing/templates/log.md` and `.context/marketing/templates/calendar-piece.md` — and skim `.frameworks/marketing/routes/log/SKILL.md` and `.frameworks/marketing/routes/review/SKILL.md` for the single-writer / emit-only boundary log-emit must respect. This is Appendix B.3's cross-source-parity surface.

## How to Work

### Holistic Analysis Dimensions

Apply every dimension the base template defines. The content-generation-specific focus for each:

#### 1. End-to-End Data Flow

The spec's primary data flow is linear-per-piece (angle → draft → derivatives → emission) with the co-authoring flag threading through work-next. Trace each producer→consumer chain and verify it is intact at every touchpoint (identical field names, shapes, conventions):

- The **`type` step-field and co-authoring pipeline dialect**: authored once in `task-folder-schema.md` (the field definition, values absent/`human`/`orchestrator`/`co-authoring`) and restated at every touchpoint — `co-authoring-pipeline.yaml` (the dialect realisation the schema doc names as canonical), the work-next execution branch (which reads the field and routes `co-authoring`/`human` to the main-thread path), and the two framework diagrams (which must show the added flagged-step branch). Any drift between schema doc, pipeline YAML, work-next branch, and diagram is a `cross-source-schema-parity` finding (weight 5 — the Phase 1 anchor).
- The **angle artefact schema**: `translate-to-angle.md` writes a fixed, immutable `./content/{piece}/` angle artefact carrying reader/audience, altitude call, voice/tone pointers, per-channel facet map, resolved category noun + term-hazards, and citations back to the corpus sources. Verify the artefact keys the template prescribes match what the downstream templates (draft-de-ai, derivative-generation) say they read.
- The **marketing emission shapes**: `log-emit.md` emits a calendar-piece file (frontmatter) plus a dated open-key log entry (coining `probe:`/`engagement:`) into the marketing tree. Verify these mirror `.context/marketing/templates/{calendar-piece,log}.md` byte-for-byte at the field/grammar level, and that post-class is INFERRED (from `derivative-of` presence + `race-stage`), not fielded.
- The **reviewer context bundle**: the draft-de-AI loop's reviewer gets draft + brand voice/tone + angle + protect-voice instruction, and DELIBERATELY EXCLUDES the change-rationale trail. Verify `draft-de-ai.md` states this exclusion explicitly — leaking the trail into the reviewer bundle is a data-flow finding.
- Note any data produced but never consumed, or consumed but never produced.

#### 2. Cross-Phase Consistency

- The `type` step-field convention is additive and inert-by-default: confirm no existing flat-`pipeline:` dialect pipeline changed behaviour, and that human-decision steps recognised by name convention still work (the A1 reality-test evidence in `reviews/phase-1-review.md` Appendix A is the grounding; re-affirm it did not regress).
- The content generator templates share the conversational session-skill structural conventions (phase-gating where applicable, artefact = prose body + `---` + YAML appendix, prose-over-lists communication-style) consistent across the six; the content-phase-review template carries the three-section spine.
- The reusable-core / marketing-specialization boundary is drawn consistently: the core (translate-to-angle, draft-de-ai, de-ai-checklist) is arena-neutral; the specialization (derivative-generation's three post classes, log-emit's em-dash/AI-tell rules and marketing emission, cross-posting) layers on top. (Appendix D audits this in depth.)
- The `./content/{piece}/` path convention is named consistently across translate-to-angle (writes the angle), draft-de-ai (versioned drafts + rationale trail), derivative-generation (`derivatives/` set), and cross-posting (the local manifest) — and is distinct from the marketing tree (log-emit's emit target).

#### 3. Completeness

Compare spec + plan against what was built:

- All seven phases' deliverables shipped: the `type` field + co-authoring-pipeline.yaml + work-next branch + two diagrams (Phase 1); translate-to-angle + angle schema + `./content` convention (Phase 2); de-ai-checklist + draft-de-ai (Phase 3); content-phase-review (Phase 4); derivative-generation (Phase 5); log-emit (Phase 6); cross-posting (Phase 7).
- Every new template is registered in `composition-diagram.md` (an unregistered template is unselectable by create-next-tasks — effectively dead). Verify each of the seven new templates has its catalogue entry.
- The behavioural acceptance clauses that require a real piece (real anchor co-authored; derivatives produced) — note explicitly that the MACHINERY to satisfy them shipped but the clauses were not exercised against a real piece. This feeds Appendix C, not a silent "complete" tick.
- Note planned capabilities dropped (none expected) and unplanned additions.

#### 4. Component Boundary Analysis

The seams: the enablement layer (schema `type` field + co-authoring-pipeline dialect + work-next branch) → the reusable core (translate-to-angle → draft-de-ai loop ← de-ai-checklist) → the marketing specialization (derivative-generation → log-emit + cross-posting) → the meta layer (content-phase-review, which reports on process and evolves templates/lessons and NEVER edits a draft). Verify: work-next's flagged-step branch matches the co-authoring-pipeline dialect's `type: co-authoring` + `decisions:` contract; the draft-de-ai reviewer is a read-only `Explore` agent by construction (structurally cannot edit the draft); log-emit respects the marketing single-writer / emit-only boundary (it writes point-in-time records only, never reviews, never cadence, never cycle/KPI mutation); content-phase-review's non-edit boundary is explicit. Flag overlapping responsibilities, gaps, and stale cross-references.

#### 5. Previous Review Integration

Read all seven phase reviews. Confirm each REQUEST_CHANGES remediation landed and that every coordination note reached `(closed: …)`. Per the base template's discipline, sweep the progress sessions for `COORDINATION-NOTE (open)` across the whole spec — the expected result is zero open notes. Any lingering `(open)` note is a finding.

##### 5a. Dual-Write Retroactive Sweep

Walk `tasks/index.yaml`'s `meta.phases` array (integer phases 1–7; phase 999 is this closure phase and has no separate phase review) and verify the canonical `reviews/phase-{N}-review.md` exists for each. Mechanical sweep:

```
cd /data/projects/wp-component-editor/ && for phase in 1 2 3 4 5 6 7; do test -f .context/praxis/specs/content-generation/reviews/phase-${phase}-review.md && echo "OK phase-${phase}" || echo "MISSING phase-${phase}"; done
```

Expected: all seven OK. For any MISSING, check whether `tasks/cg-{N}-review/handoffs/review-result-1.md` exists and surface as a High-severity finding requiring review-fix to copy it to the canonical path. This is Appendix A; record the explicit verification even when vacuous-PASS.

#### 6. Spec Fidelity

Compare spec.md against the implementation. The `meta.deviation_tracking` block records `current_count: 2` with `tasks_with_deviations: [cg-1-2]`. Verify cg-1-2's two budget-counted deviations (the Mermaid lexer-breaker fix in `task-execution-pipeline.md` under `test-failures-never-out-of-scope`; the additive folding of `type: human` into the work-next E.2 main-thread branch alongside `type: co-authoring`) are honestly recorded and did not silently expand scope beyond the additive/inert-by-default guarantee. cg-1-1's and cg-7-1's deviations are `pre_approved: true, budget_counted: false` (planner-anticipated authority sites). Verify zero silent drift between spec and implementation. **The one place spec and implementation genuinely diverge is the AVL and the behavioural acceptance clauses** — surface that under Appendix C/E, not here as silent drift.

#### 7. Process Observations

Aggregate all `process-reflection-*.md` files across every task and phase: systemic friction points, phase-over-phase improvement, step-specific (generator vs evaluator vs review) patterns, and prompt-improvement recommendations citing cross-phase evidence and naming the exact template/prompt file to change.

#### 8. Task Design Assessment / #### 9. Template Evolution Analysis

Per the base template. Load all task manifests; group by template. The spine templates in play: `generator/praxis-route-update.md` (Phase 1 schema + work-next edits), `generator/skill-implementation.md` (most template-authoring tasks), `generator/markdown-content-authoring.md` (de-ai-checklist), `review/phase-review.md` (the seven phase reviews). Identify customisations appearing in 3+ tasks (candidates for template updates), single-phase customisations (appropriate as-is), and any systematic misselections. Findings feed Section 3.

### Standard Analysis Dimensions

- **Security**: N/A — markdown/YAML/SKILL prose only; no runtime code, auth, or input handling.
- **Type safety**: N/A — no TypeScript/PHP added by this spec.
- **Logic correctness**: SKILL-prose + schema contract correctness — the work-next co-authoring branch preserves inert-by-default (absent-`type` steps route to autonomous dispatch verbatim) while adding the flagged pause-and-loop path; the `type`-field values and the co-authoring-pipeline dialect agree across the schema doc, the YAML, and the diagrams; each content template's stated behaviour matches its prose; the draft-de-ai reviewer is read-only by construction.
- **Pattern consistency**: across the six content generator templates + the review template (communication style, session-skill structure where applicable, `./content/{piece}/` naming, the emit-only boundary language).
- **Performance**: N/A.
- **Test coverage**: the spec's validation was structural/behavioural markdown review plus the Phase 1 A1 reality-test; the closure-time check is whether that evidence remains intact and whether the behavioural acceptance clauses that require a real piece are honestly dispositioned (Appendices C, E) rather than claimed satisfied.

### Severity Categories

- **Critical (C)**: a phase review missing from `reviews/` (dual-write retroactively broken); an Acceptance Criterion re-verified UNMET under Appendix C where the spec's own text is contradicted by the closure record (as opposed to the honestly-surfaced Pending-rows question, which is a decision, not a silent contradiction); a `cross-source-schema-parity` break in the `type`-field / co-authoring dialect across its touchpoints; the work-next co-authoring branch breaking the inert-by-default guarantee (an existing flat-dialect pipeline changed behaviour); the draft-de-ai reviewer given write authority (not a read-only `Explore` agent); log-emit breaching the marketing single-writer / emit-only boundary (writing reviews, cadence, or cycle/KPI mutation).
- **High (H)**: a cross-phase data-flow break (producer-consumer chain broken); an angle-artefact or emission-shape drift between a content template and its downstream reader / marketing target; a SKILL-prose contract violation (the content-phase-review's non-edit boundary absent or soft; the reviewer bundle leaking the rationale trail); an unregistered content template (unselectable in the catalogue); an open coordination note that shipped uncorrected.
- **Medium (M)**: pattern drift between early- and late-phase prompts; a composition-diagram entry pointing at a moved/removed file; a lesson prescribed but unapplied without rationale; a reusable-core template bleeding a marketing-only concern that would block a docs/TRD consumer (Appendix D), if not routed to Section 1 with the boundary framing.
- **Low (L)**: cosmetic prose; whitespace/capitalisation variance; refinements to worked-example lists. All severities are equally actionable — do not skip lows.

Number findings sequentially within each severity: C1, C2, H1, H2, M1, L1, …

## Phase 999-Specific Analyses

These come after Section 3 and before the Recommendation, under a single `## Phase 999-Specific Analyses` header. They are appendices layered on the spine, not a fourth section.

### Appendix A — Dual-Write Retroactive Sweep

Run the mechanical sweep from dimension 5a above (phases 1–7). Expected: all seven OK. Record the explicit result. Any MISSING with a surviving per-task `review-result-1.md` handoff is a High-severity finding routed to review-fix.

### Appendix B — Content Template & Schema Self-Consistency Audit

This is the content-generation analogue of the marketing review's framework-schema audit, retargeted at the shipped machinery + template catalogue because there is no live content piece. It is the closure-time backstop for the `cross-source-schema-parity` discipline and the structural half of the acceptance criteria.

**B.1 — `type`-field / co-authoring-dialect parity.** Independently verify the `type` step-field is documented consistently across its four touchpoints: the field definition in `task-folder-schema.md` (values absent/`human`/`orchestrator`/`co-authoring` with absent = autonomous), the dialect realisation in `co-authoring-pipeline.yaml` (which the schema doc names as canonical — any drift is a finding by the schema doc's own statement), the work-next execution branch that reads the field and routes `co-authoring`/`human` to the main thread, and the two framework diagrams that must show the added flagged-step branch. Confirm the inert-by-default default holds by construction (absent-`type` steps unchanged). Each drift or a broken inert-default is a Critical or High finding per the severity rubric.

**B.2 — Angle-artefact schema parity.** Verify the angle-artefact key set `translate-to-angle.md` prescribes (reader/audience, altitude call, voice/tone pointers, per-channel facet map, resolved category noun + term-hazards, corpus citations) is what `draft-de-ai.md` and `derivative-generation.md` say they read from `./content/{piece}/`. Drift between the writer's schema and the readers' assumptions is a High cross-source-schema-parity finding.

**B.3 — Marketing emission-shape parity (the emit-only seam).** Verify `log-emit.md`'s calendar-piece frontmatter and its `## YYYY-MM-DD` dated open-key log-entry grammar (with the coined `probe:`/`engagement:` keys) mirror `.context/marketing/templates/calendar-piece.md` and `.context/marketing/templates/log.md` byte-for-byte at the field/grammar level, and that post-class is INFERRED (from `derivative-of` presence + `race-stage`), not fielded. Use the leading-dash `rg -F -- '- key: text'` form for the log-grammar greps. Confirm log-emit stays inside the emit-only boundary — it writes point-in-time records only and never writes reviews, sets cadence, or mutates cycle/KPI files. A shape drift is a High finding; an emit-only breach is Critical.

**B.4 — Derivative frontmatter cross-element self-consistency.** Re-verify the cg-5-review M1 surface: `derivative-generation.md`'s field prohibition and its `derivatives/{channel}.md` frontmatter schema must not contradict each other (a field the prohibition forbids that the schema then requires, or vice-versa). Confirm the two-surface distinction (marketing-tree emission forbidden vs working-file frontmatter) is explicit. Read the two elements against each other, not in isolation.

**B.5 — Content-phase-review spine + non-edit boundary.** Confirm `content-phase-review.md` carries the three-section spine (with any sanctioned Section-1 rename that cg-4-review ratified) and that its reporting-only / never-edit-the-draft boundary is stated as load-bearing prose, not a soft aside.

Each B-sub-check records a PASS or a named finding. Phase reviews verified these structurally in-phase; Appendix B is the post-quiescence backstop.

### Appendix C — Acceptance-Criteria Closure Re-Affirmation

Re-read the spec's Acceptance Criteria (the prose paragraph in `spec.md`) and Phase 1–7 evidence, and independently re-verify each clause against the now-quiescent state. Render the clauses as a table with a `MET / MET (machinery only) / DRIFTED / DEFERRED-DECISION` verdict column. The distinction is load-bearing:

- **MET** — the clause is fully satisfied by shipped, verified artefacts (e.g. AC1 the inert-by-default work-next branch + flagged pause-loop; AC2 the angle artefact schema + `./content` convention; AC5 log-emit emission shapes; AC6 cross-posting manifest; AC7 content-phase-review non-edit boundary — all structural, re-affirm from prose + Appendix B).
- **MET (machinery only)** — the clause's *capability* shipped and is structurally verified, but the clause is phrased as a behavioural outcome that requires a real piece which was not run (AC3 "A real anchor article **can be** co-authored end-to-end … rationale trail accreting"; AC4 "Derivatives **are produced** …"). State plainly: the machinery is present and verified; no real piece exercised it.
- **DEFERRED-DECISION** — the AVL-terminality clause ("**All five Assumption Validation Log rows reach a terminal status by spec close**") cannot be marked MET while A3/A5 are Pending, and cannot be honestly marked UNMET either without pre-judging the closure question. Mark it DEFERRED-DECISION and point at Appendix E, which frames the two readings for the human-decision gate.

| AC | Criterion (abbrev) | Re-affirmation source | Verdict |
|---|---|---|---|
| AC1 | inert-by-default work-next + flagged step pauses/loops/resumes; reviewer spawned read-only | work-next SKILL; phase-1-review Appendix A | MET / DRIFTED |
| AC2 | translate-to-angle → fixed immutable angle artefact in ./content, cited, three seams reconciled | translate-to-angle.md; Appendix B.2 | MET / DRIFTED |
| AC3 | a real anchor article CAN be co-authored end-to-end; reviewer cannot edit; rationale trail accretes | draft-de-ai.md prose; no real piece run | MET (machinery only) / DRIFTED |
| AC4 | derivatives produced per channel across three post classes via lighter de-AI pass | derivative-generation.md; no real piece run | MET (machinery only) / DRIFTED |
| AC5 | log-emit lands calendar-piece + dated log entry in marketing tree, no accretion | log-emit.md; Appendix B.3 | MET / DRIFTED |
| AC6 | cross-posting produces a manual-assist what-to-post-where manifest | cross-posting.md | MET / DRIFTED |
| AC7 | content phase-review evolves templates/lessons from process-reflection + ./content, never edits a draft | content-phase-review.md; Appendix B.5 | MET / DRIFTED |
| AC8 | all five AVL rows reach terminal status by spec close | AVL A1–A5; Appendix E | DEFERRED-DECISION |

A DRIFTED verdict (the closure record contradicts the spec's own text with quoted evidence) is a Critical finding. `MET (machinery only)` and `DEFERRED-DECISION` are NOT findings by themselves — they are the honest state the human-decision gate resolves. Do not launder them into a plain MET.

### Appendix D — Reusable-Core / Marketing-Specialization Boundary Audit

Retargeted from the marketing review's cross-spec portability appendix. content-generation is project-bound praxis infrastructure authored AT this project FOR this project's praxis workflow — a cross-*project* portability grep does not apply (the templates are expected to name this project's praxis identifiers; this is the Phase Po default-skip framing). The real, spec-promised boundary to audit is INTERNAL: the spec states "The reusable co-authoring core (translate-to-angle plus the draft-de-AI loop) is what any prose-producing consumer — docs, technical requirement documents, design writeups — can reuse; the marketing-content specialization (derivatives, the three post classes, log-emit, cross-posting manifest) is an opt-in layer on top."

Audit that the core templates (`translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`) do not hard-bake marketing-only concerns that would block a docs/TRD/design-writeup consumer:

```
cd /data/projects/wp-component-editor/ && rg -in 'post class|drive-to-article|native-value|probe:|derivative|cross-post|em-dash ban|marketing cycle' .context/praxis/templates/generator/translate-to-angle.md .context/praxis/templates/generator/draft-de-ai.md .context/praxis/templates/generator/de-ai-checklist.md
```

Classify each hit: a legitimate reference (the core naming the specialization as an opt-in downstream layer, or the de-ai-checklist's developer-audience tells that are arena-context, not marketing-machinery) versus a genuine bleed (a core template REQUIRING a post-class, a derivative set, or a marketing-cycle read as a precondition to run). A genuine bleed that would prevent a non-marketing prose consumer from reusing the core is a Medium finding (the reuse promise is softened) routed to Section 1 with the boundary framing. Quote the matched line and classify — do not flag the mere mention of the specialization as a bleed.

### Appendix E — Assumption Validation Log Closure Disposition (the central closure question)

Read the spec's `## Assumption Validation Log` (rows A1–A5) and record each row's closure disposition. Four rows are settled; the disposition of A3 and A5 is THE closure question, and this appendix must frame it — not resolve it.

- **A1** (opt-in co-authoring/pause flag is inert by default) — Confirmed at cg-1-review via the two-leg control-flow reality-test. Re-affirm the grounding is specific (the phase-1-review Appendix A legs), not boilerplate.
- **A2** (marketing cycle briefing is the authoritative reconciliation of the corpus seams) — Confirmed at cg-2-review with the recorded qualification (downstream market-validation flag + upstream voice.yaml reconciliation debt propagated as runtime re-verification instructions). Re-affirm the grounding.
- **A4** (content phase-review adapts cleanly from phase-review.md to prose-production work) — Confirmed at cg-4-review via the structural-contract table + artefact-parity re-grep. Re-affirm the grounding.
- **A3** (facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering slop) and **A5** (a human-judgement stopping condition works as acceptance for a co-authoring step with no auto-evaluator) — **both remain Pending, and neither can validate without a real anchor piece having been co-authored and turned into a real derivative set — which did not happen during the spec.** This is where the spec's Acceptance Criterion "all five AVL rows reach a terminal status by spec close" collides with reality.

**Frame the collision as two honest readings; recommend, but route the decision to the human-decision gate. Do NOT silently flip A3/A5 to Confirmed, and do NOT unilaterally mark the spec BLOCK/failed on this basis.** The two readings:

- **Reading (a) — ship the machinery; A3/A5 are first-real-piece reality-tests.** The spec's job was to build the reusable content-generation machinery and template catalogue; that shipped and is structurally verified. A3/A5 (and AC3/AC4's behavioural half) are settled only by driving a real anchor article + derivative set through the loop, which is properly a separate content spec's work — the first real piece is the reality-test. Under this reading the AVL-terminality acceptance clause is read as satisfied-by-amended-intent: the disposition records A3/A5 as *deferred-by-design to a first real content-piece run*, and closure proceeds with that recorded honestly. (The spec's own "How We'll Learn" and Review Triggers both anticipate a real anchor article as the settling event, which supports this reading.)
- **Reading (b) — the spec cannot honestly close as fully-Met until a real piece is driven through.** Taken literally, "all five AVL rows reach a terminal status by spec close" plus AC3/AC4's "can be co-authored"/"are produced" require a real anchor piece + derivative set to exist before closure. Under this reading closure is premature: the resolution is an added piece-run (a short real anchor article co-authored through the loop, its derivatives generated) before `cg-final`, or a REQUEST_CHANGES that defers closure until that run exists.

Record BOTH readings in the appendix with the evidence for each, state your recommendation (the human's authoring-time steer leaned toward reading (a) — this spec built the machinery; exercising it on a real piece is a separate content spec — so recommending (a) with the deferred-by-design disposition is defensible), and explicitly hand the decision to the human-decision gate. The output of Appendix E is the recommended text for the spec's `## Closure Disposition` under whichever reading the gate selects — the downstream `cg-final` task transcribes it into `spec.md`. If any of A1/A2/A4's grounding is thin or contradicted, that is a Section 1 finding routed to review-fix (which edits the row); Appendix E itself does not write to spec.md.

### Appendix F — Diagram Closure & Drift

content-generation authored diagrams (the marketing sibling did not — this appendix is net-new). Three diagrams are in scope: the through-line `.context/praxis/diagrams/content-generation/content-piece-flow.md` and the two framework diagrams `.frameworks/praxis/diagrams/{task-execution-pipeline,orchestrator-control-flow}.md` (both touched by cg-1-2's work-next branch).

- **F.1 — Framework-diagram accuracy.** Confirm `task-execution-pipeline.md` and `orchestrator-control-flow.md` accurately reflect the shipped work-next co-authoring/flagged-step branch (the main-thread pause-loop path alongside the autonomous-dispatch path; the LAUNCH_AGENT flagged-step branch). A diagram that omits the shipped branch is a Medium diagram-drift finding.
- **F.2 — content-piece-flow accuracy + closure-status readiness.** Confirm the through-line diagram's body accurately shows the implemented flow (Phase 1 flag branch at top; the co-authoring core; the marketing-specialization phases). Note its current `status: prescriptive` and that the plan's `## Diagram Impact` schedules its move to `implemented` at spec close. **The prescriptive→implemented status flip itself is `cg-final`'s closure edit (cg-final carries `content-piece-flow.md` in its `diagrams` array for this reason) — Appendix F verifies the diagram is ACCURATE and READY for that flip, it does not perform it.** If the diagram is inaccurate to the shipped flow, that is a Medium finding review-fix corrects before closure; if it is accurate, record F.2 as PASS-ready-for-flip.

Run the mermaid parse self-check on any diagram review-fix touches (`npx --yes @mermaid-js/mermaid-cli -i <diagram> -o /tmp/<name>.svg`), but do not re-parse untouched diagrams unless F.1/F.2 surfaces a rendering concern.

## Output Format

Save the report to `.context/praxis/specs/content-generation/reviews/full-spec-review.md` — a separate file from the phase reviews; it does not overwrite any of them. Follow the base template's markdown skeleton (Executive Summary, Changes Overview, What's Good, the three-section spine, the `## Phase 999-Specific Analyses` header with Appendices A–F, then the Recommendation). Render the Validation Results / Changes Overview mechanical rows as N/A (markdown/YAML deliverable — no type-check/lint/test/build applies), with a one-line note that Appendices A–F plus the seven phase reviews are the verification surface.

### Recommendation Decision

- **APPROVE**: spec is coherent and complete as *machinery*; the six appendices are clean or carry only Low findings; the AVL-terminality question (Appendix E) is presented for the gate to resolve under reading (a) with A3/A5 recorded as deferred-by-design to a first real content-piece run. Closure proceeds — `cg-final` advances the spec from `active.yaml` to `completed.yaml`, writes the closure disposition, and flips the content-piece-flow diagram to `implemented`.
- **REQUEST_CHANGES**: a schema/dialect-parity drift (Appendix B), an inaccurate diagram (Appendix F), a thin/contradicted A1/A2/A4 grounding, an unresolved coordination note, a reusable-core bleed (Appendix D), or a routed Section 2/Section 3 item needs resolution before closing. Review-fix runs (honouring the human-decision scope verbatim). Note: the Appendix E reading-(b) path — "drive a real piece before closing" — is a decision for the human-decision gate to make, not a finding you self-issue; present it, do not pre-select it.
- **BLOCK**: a phase review missing from `reviews/`, an AC re-verified as genuinely DRIFTED (the closure record contradicts the spec's text), the inert-by-default guarantee broken, the draft-de-ai reviewer given write authority, or log-emit breaching the emit-only boundary — `cg-review-full` marked failed.

After writing the report, write a brief process reflection to `.context/praxis/specs/content-generation/tasks/cg-review-full/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction while running Appendices A–F — particularly the content-template schema self-consistency audit (Appendix B) across the schema-doc / pipeline-YAML / work-next / diagram touchpoints and the AVL closure disposition (Appendix E), noting any case where a phase review's verdict surface was insufficient to re-affirm at closure scale and required additional source reading.
