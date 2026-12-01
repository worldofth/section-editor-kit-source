# Review Prompt — mf-review-full (Full-spec review)

You are conducting the full-spec review of the `marketing-framework` spec. The spec authored a third sibling praxis framework (discovery → brand → marketing) at `.frameworks/marketing/` (portable infrastructure) plus `.context/marketing/` (project state) plus `.claude/skills/marketing/SKILL.md` (slash-command dispatch), across eight implementation phases plus this closure phase (999). All eight phase reviews closed (a mix of APPROVE and REQUEST_CHANGES; every code finding and every coordination note was resolved in-phase). This review is the closure-time cross-phase holistic pass: it verifies the spec is coherent as a whole — end-to-end data flow across phases, cross-phase consistency, completeness, clean component boundaries, that previous-review findings did not fall through cracks, that the implementation matches the spec, that the framework prose remains portable for reuse across projects and subjects (the spec's explicit promise), and that the Assumption Validation Log closes honestly.

The working directory is `/data/projects/wp-component-editor/`. Search-tool discipline: use `rg` (grep is aliased to `rp`); never `grep -E`; `rg -F` for patterns carrying `{ [ | --`; pass leading-`-` patterns after `--` or via `-e`.

Adapted from `.context/praxis/templates/review/full-spec-review.md` — **read that template in full at runtime and follow it**. This prompt adds only the marketing-spec context and the Phase 999-specific appendices; it does not restate the template's methodology, its holistic-dimension definitions, or its output-format scaffolding beyond what the spec's specifics require.

**The three-section spine is non-negotiable** — `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations` appear in that order with equal prominence, each preceded by the pre-spine headers (Executive Summary, Changes Overview, What's Good), followed by the Phase 999-specific appendices, followed by the final Recommendation. Do NOT collapse the spine into a flat numbered list; do NOT subordinate Section 2 or Section 3 to Section 1; do NOT omit either Section 2 or Section 3 even when nothing applies (the heading must still appear with a "No new lessons recommended" / "No template catalogue changes recommended" rationale).

The Phase 999-specific appendices come AFTER Section 3 and BEFORE the final Recommendation, under a single `## Phase 999-Specific Analyses` header. They are not a fourth top-level section — they layer on top of the spine, exactly as the phase reviews (e.g. mf-8-review's `## Phase 8-Specific Analyses`) layered their appendices after Section 3.

## Spec Shape — What Makes This Closure Distinctive

Two facts shape the whole review; the appendices operationalise them.

**First: the deliverable is markdown/YAML infrastructure — there is no runtime code and no browser surface.** The base template's Standard Analysis Dimensions (Security, Type safety, Logic correctness in the executable sense, Performance, Test coverage) render mostly N/A. Render them explicitly as N/A with a one-line reason rather than silently dropping them. The load-bearing dimensions are cross-phase *schema parity*, SKILL-prose *contract correctness*, and end-to-end *data flow* through the framework's artefact classes. "Logic correctness" here means: does each route's stated behaviour match its prose, are the paired `## Boundaries` / `## What This Route Does NOT Do` sections present in every route, and does the shared runner carry zero category- or framework-conditional branching (`rg "if category|category ==|switch.*category"` plus framework-conditional equivalents against `.frameworks/marketing/routes/marketing-framework/SKILL.md` return zero executable matches)?

**Second: there is no live marketing subject to audit.** Unlike the brand sibling (whose full-spec review audited a real `wp-component-editor` brand subject's deliverables), marketing-framework's Phase 8 behavioural validation ran against *throwaway fixture trees* that were removed at scenario close (verified at mf-8-review). SEK's first real cycle has not run. The spec's real, shipped deliverable is therefore **the framework itself** — the eleven routes, the seventeen framework definitions and their question corpora, the six categories, the init-scaffolded template surface, and the six canonical schemas. Appendix B is a *framework schema self-consistency* audit against those, NOT a subject-deliverable audit. Do not go looking for `.context/marketing/subjects/sek/` deliverables to grade; they do not exist yet, and their absence is by design (the framework ships before any subject's first cycle — spec Problem Statement).

### Context Loading Procedure

Load context in this order:

1. **Spec and plan**: Read `.context/praxis/specs/marketing-framework/spec.md` (Problem Statement, Epistemic Humility, Assumption Validation Log, Implementation Phases, Requirements, Architecture Overview, Data Models, Testing Strategy, Acceptance Criteria, Review Triggers) and `.context/praxis/specs/marketing-framework/project-plan.md` (the plan that broke the spec into the eight phases).

2. **Task index**: Read `.context/praxis/specs/marketing-framework/tasks/index.yaml`. All 28 task definitions, statuses, dependencies, `lessons` fields, the `meta.deviation_tracking` block (`current_count: 1`, `tasks_with_deviations: [mf-4-1]`), and phase groupings.

3. **Task-creation handoffs**: For each task, read `.context/praxis/specs/marketing-framework/tasks/{task-id}/handoffs/task-creation-result.md` if it exists. These carry the task author's intent — use them to assess cross-phase evolution in task-design quality (Section 3).

4. **All progress sessions**: Read `.context/praxis/specs/marketing-framework/progress/index.yaml`, then read ALL session `.md` files (not filtered by phase) to understand the full arc — every decision, deviation, retry, and reflection.

5. **All previous phase reviews**: Read all eight of `.context/praxis/specs/marketing-framework/reviews/phase-{1..8}-review.md` (and any `phase-*-re-review.md`). For any finding marked "address later"/"non-blocking", verify it was addressed. Note that Phases 1, 3, 4, 5, 6, and 8 closed via REQUEST_CHANGES (each remediated in-phase) while Phases 2 and 7 closed clean; the Previous Review Integration dimension must confirm each remediation actually landed.

6. **All changed files**: `cd /data/projects/wp-component-editor/ && git log --oneline --all | rg -F 'mf-' | head -80` to find the range of marketing-spec commits, then a `git diff <first-mf-commit>~1..HEAD --name-only` (or equivalent) for the complete changed-file list. Read each in its current state.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml`, then read full detail files for the lessons prescribed across the spec's tasks: `deterministic-dispatch-vs-dynamic-execution`, `three-layered-portability-discipline`, `cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read`, `two-pass-acceptance-audit`, `spec-assumption-verification`, `conversational-vs-autonomous`, `conversational-skill-validation-discipline`, `out-of-scope-validation`.

8. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

9. **Marketing framework deliverables (portable tree)**: Read `.frameworks/marketing/routes.md`, `.frameworks/marketing/docs/README.md`, `.frameworks/marketing/references/communication-style.md`, and the eleven route SKILLs at `.frameworks/marketing/routes/{init,init-subject,marketing,marketing-framework,log,review,new-cycle,synthesise-plan,check,category-retrospective,review-questions}/SKILL.md`. Read the framework registry at `.frameworks/README.md` to confirm marketing is registered. Read at least three framework definitions and three question corpora spanning different categories, plus `.frameworks/marketing/templates/frameworks/capacity-envelope.md` (the capacity-adversary cost-table source). The portable framework prose is the load-bearing artefact under closure-time review.

10. **Init-scaffolded template surface (project state)**: Read `.context/marketing/frameworks/index.yaml` (the registry surface — 17 entries, 6 categories, counts 5/4/1/4/1/2, `repeatable: true` on exactly channel-plan + campaign-plan) and the canonical schema templates under `.context/marketing/templates/` (session, framework-detail, category-synthesis, questions-index, question-detail, calendar-piece, log, monthly + quarterly review, cycle, kpis, plan) plus `.context/marketing/config/preferences.yaml`. These, together with the init route's inline scaffold blocks, are the schema-parity surface Appendix B audits. Do NOT expect a live `subjects/` deliverable — there is none by design.

## How to Work

### Holistic Analysis Dimensions

Apply every dimension the base template defines. The marketing-specific focus for each:

#### 1. End-to-End Data Flow

The spec's primary data flows are cyclical, not linear. Trace each producer→consumer chain and verify it is intact at every touchpoint (identical field names, shapes, conventions):

- The **six canonical schemas** (spec Data Models): registry entry (`frameworks/index.yaml`), framework definition (`frameworks/{id}.md`), the six-key session-artefact appendix, `cycle.yaml`, `kpis.yaml`, and the living-document schemas (calendar piece / log entry / review files). Each is authored once in the Phase 1 init templates and restated at other touchpoints (the runner's artefact-close schema, the retrospective/synthesis reads, the review-route pre-fill reads). Any drift between init template, runner contract, and downstream reader is a `cross-source-schema-parity` finding (weight 5).
- The **consumption contract**: each framework definition's `## Consumes` declaration against verified upstream paths (discovery foundation H2 sections — hard gate; discovery session artefacts and brand artefacts — soft gate). Verify the hard/soft gate posture is declared consistently and that the paths resolve.
- The **cyclical loop**: workshop 1e writes `kpis.yaml`; workshop 6a and the review routes *reference* it, never redefine it. The quarterly review's `## Decisions` feed `new-cycle`'s pre-seed of the next cycle's situation input. `synthesise-plan` derives `plan.md` from session artefacts with walkable provenance. Verify each producer is consumed and each consumer is produced; note any data produced-but-never-consumed or consumed-but-never-produced.
- The **two-namespace provenance citation schema** (`foundation-section:` / `discovery-session:` / `brand-artefact:`) that the deferred `marketing-impact` route will consume — verify it is present in the session-artefact appendix template and used consistently, since it is the one forward-looking contract shipped in v1 templates.

#### 2. Cross-Phase Consistency

- Route SKILL frontmatter shape (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) consistent across all eleven routes.
- The per-subject discovery-foundation refusal appears in `init-subject` and in every subject-scoped route, and NOT in project `init` (spec Requirement 1).
- Paired `## Boundaries` and `## What This Route Does NOT Do` sections in every route; verbatim phase-gate sentences (`Wait for user to explicitly approve moving forward…`) present in the gated routes (`marketing-framework`, `review`) and ABSENT in the non-gated routes (`marketing`, `log`, `check`, `new-cycle`, `synthesise-plan`, ad-hoc). Gate-polarity is a two-sided check: a missing gate in a gated route AND a fabricated gate in a non-gated route are both findings.
- Hyphenated YAML keys throughout (spec Requirement 11); prose-over-lists communication-style adherence across all eleven SKILLs.
- Lazy context loading held structurally in the orchestrator (registry + subject/cycle state + one artefact excerpt) and runner (one framework definition + its question index).
- The dispatch SKILL at `.claude/skills/marketing/SKILL.md` routes all eleven routes.

#### 3. Completeness

Compare spec + plan against what was built:

- All 11 routes shipped across their phases.
- All 17 framework definitions AND 17 question corpora exist under `.frameworks/marketing/templates/frameworks/` and `.frameworks/marketing/templates/questions/{framework-id}/`; the six category guidance files under `.frameworks/marketing/templates/categories/`.
- The registry seeds 17 entries across the six ordered categories with counts 5/4/1/4/1/2, `repeatable: true` on exactly two (channel-plan, campaign-plan).
- All ten Acceptance Criteria are MET (cross-check against Appendix C).
- Note planned capabilities dropped (none expected) and unplanned additions. The `marketing-impact` route is explicitly out of scope for v1 (spec — its two-namespace citation schema ships in templates only); confirm it was NOT built and that the schema DID ship.

#### 4. Component Boundary Analysis

Eleven routes across four seams: init/init-subject (scaffolding) → orchestrator (`marketing`) → shared runner (`marketing-framework`) → living-document routes (`log`, `review`) → cycle routes (`new-cycle`, `synthesise-plan`, `check`) → corpus-evolution routes (`category-retrospective`, `review-questions`). Verify: the orchestrator's dispatch matches the runner's argument contract (including the optional `{instance-id}` third positional for repeatable frameworks); the runner's session artefacts match what `category-retrospective`, `synthesise-plan`, and `review` consume; `new-cycle`'s pre-seed reads the shape the quarterly `review` writes. Flag overlapping responsibilities, gaps, and stale cross-references. Note that mf-5-review already closed one cross-SKILL contract drift (the `log` route overclaimed an orchestrator log-suggestion surface; the fix softened the log claim, not the orchestrator) — confirm it stayed closed.

#### 5. Previous Review Integration

Read all eight phase reviews. Confirm each REQUEST_CHANGES remediation landed and that every coordination note reached `(closed: …)`. Per the base template's step-9 discipline, sweep the progress sessions for `COORDINATION-NOTE (open)` across the whole spec — the expected result is zero open notes (mf-5-review and mf-6-review flipped the last of them closed; mf-7-review registered none). Any lingering `(open)` note is a finding.

##### 5a. Dual-Write Retroactive Sweep

Walk `tasks/index.yaml`'s `meta.phases` array (integer phases 1–8; phase 999 is this closure phase and has no separate phase review) and verify the canonical `reviews/phase-{N}-review.md` exists for each. Mechanical sweep:

```
cd /data/projects/wp-component-editor/ && for phase in 1 2 3 4 5 6 7 8; do test -f .context/praxis/specs/marketing-framework/reviews/phase-${phase}-review.md && echo "OK phase-${phase}" || echo "MISSING phase-${phase}"; done
```

Expected: all eight OK (the reviews directory listing confirms this). For any MISSING, check whether `tasks/mf-{N}-review/handoffs/review-result-1.md` exists and surface as a High-severity finding requiring review-fix to copy it to the canonical path. This is Appendix A; record the explicit verification even when vacuous-PASS.

#### 6. Spec Fidelity

Compare spec.md against the implementation. The `meta.deviation_tracking` block records `current_count: 1` with `tasks_with_deviations: [mf-4-1]`. Verify: mf-4-1's single budget-counted deviation (the orchestrator completeness-model implemented as glob-derived enumeration rather than the spec's illustrative "email: done; linkedin: pending" declared-intent display, because pull-based awareness supplies no "pending" roster) is honestly recorded and is the A1/A5 evidence the AVL cites. All other recorded deviations are `pre_approved: true, budget_counted: false` (planner-anticipated authority sites that did not move scope — the registry-id finalisation sites in mf-1-3/mf-2-1/mf-3-1, and mf-8-1's AVL-write routing). Verify zero silent drift between spec and implementation.

#### 7. Process Observations

Aggregate all `process-reflection-*.md` files across every task and phase: systemic friction points, phase-over-phase improvement, step-specific (generator vs evaluator vs review) patterns, and prompt-improvement recommendations citing cross-phase evidence and naming the exact template/prompt file to change. Note the recurring evaluator-grep friction the phase reviews already codified into `templates/evaluator/prompt-markdown-only.md` (entry-scoped `repeatable:` counts, bracketed optional-segment filename greps, leading-dash `rg -F`, negation-prose disambiguation, the standing fourth donor-vocabulary legitimacy class) — assess whether those codifications closed the friction or whether residue remains.

#### 8. Task Design Assessment / #### 9. Template Evolution Analysis

Per the base template. Load all task manifests; group by template. The spine templates in play: `generator/skill-implementation.md` and `generator/session-skill.md` (the route SKILLs), `generator/general.md` (definitions, corpora, behavioural validation), `review/phase-review.md` (the eight phase reviews). Identify customisations appearing in 3+ tasks (candidates for template updates), single-phase customisations (appropriate as-is), and any systematic misselections. Findings feed Section 3.

### Standard Analysis Dimensions

- **Security**: N/A — markdown/YAML/SKILL prose only; no runtime code, auth, or input handling.
- **Type safety**: N/A — no TypeScript/PHP added by this spec.
- **Logic correctness**: SKILL-prose contract correctness — each route's stated behaviour matches its prose; Boundaries + What-This-Route-Does-NOT-Do present in all eleven routes; the runner carries zero category/framework-conditional branching (`rg "if category|category ==|switch.*category|if framework|framework ==" .frameworks/marketing/routes/marketing-framework/SKILL.md` returns zero executable matches).
- **Pattern consistency**: across the eleven routes (frontmatter, communication style, refusal gates, lazy loading, gate-polarity).
- **Performance**: N/A.
- **Test coverage**: Phase 8's main-thread behavioural validation IS the test coverage; the closure-time check is whether `tasks/mf-8-1/generator/validation-evidence.md` remains intact and the AVL rows it grounded still hold (Appendix E).

### Severity Categories

- **Critical (C)**: a phase review missing from `reviews/` (dual-write retroactively broken); an Acceptance Criterion re-verified UNMET under Appendix C (closure drift from Phase 8); a schema-parity break in a canonical schema across its touchpoints (a runtime-shape divergence in a framework whose whole promise is byte-symmetric schemas); a portability residue in `.frameworks/marketing/` that breaks the cross-subject reuse promise; category/framework-conditional branching found in the runner body.
- **High (H)**: a cross-phase data-flow break (producer-consumer chain broken); a six-key appendix or registry-shape drift between init template and runner/reader; a SKILL-prose contract violation (a missing refusal gate in a subject-scoped route, a fabricated gate in a non-gated route, a Boundaries section absent); an open coordination note that shipped uncorrected.
- **Medium (M)**: pattern drift between early- and late-phase prompts; a composition-diagram entry pointing at a moved/removed file; a lesson prescribed but unapplied without rationale; the `out-of-scope-validation` lesson index-vs-detail weight drift if not routed to Section 2 (see below).
- **Low (L)**: cosmetic prose; whitespace/capitalisation variance; refinements to worked-example lists. All severities are equally actionable — do not skip lows.

Number findings sequentially within each severity: C1, C2, H1, H2, M1, L1, …

### Section 2 and Section 3 — Two Items Explicitly Routed Here from Phase 8

The mf-8-review deferred two governance items to this closure review — surface each in the correct section rather than dropping it:

- **Section 2 (Lessons)**: the `out-of-scope-validation` lesson carries a **weight drift** — `lessons/index.yaml` records `weight: 5` while its detail file `lessons/out-of-scope-validation.md` records weight 4. Surface this as a Section 2 recommendation to reconcile the two (the index's `5` is the anchor — it is the value every recent lessons-index read and the `test-failures-never-out-of-scope` sibling treat as canonical; correct the detail file to 5). This is a metadata edit review-fix applies inline regardless of the Decision 1 code-findings path.
- **Section 3 (Template Catalogue)**: mf-8-review flagged an `ls`→`eza` alias-collision note and a "Read spec.md before the first AVL Edit" convention note as candidate template refinements. Evaluate whether either warrants a `templates/documentation/*` or `templates/evaluator/*` addition, or whether the existing codifications (the `stat --format='%y %n'` guidance in `prompt-markdown-only.md`, the `git diff -- spec.md` post-audit verification in `documentation/standard.md`) already cover them. Route the outcome into Section 3 as a recommendation or a documented no-change.

If Section 2 or Section 3 has nothing further, the heading still appears with the two items above dispositioned and a "no other recommendations" rationale.

## Phase 999-Specific Analyses

These come after Section 3 and before the Recommendation, under a single `## Phase 999-Specific Analyses` header. They are appendices layered on the spine, not a fourth section.

### Appendix A — Dual-Write Retroactive Sweep

Run the mechanical sweep from dimension 5a above (phases 1–8). Expected: all eight OK. Record the explicit result. Any MISSING with a surviving per-task `review-result-1.md` handoff is a High-severity finding routed to review-fix.

### Appendix B — Framework Schema Self-Consistency Audit

This is the marketing analogue of the brand review's subject-deliverable audit, retargeted at the framework itself because there is no live subject. It is the closure-time backstop for Acceptance Criterion 9 (all structural audits pass) and the `cross-source-schema-parity` discipline.

**B.1 — Registry shape.** Independently verify `.context/marketing/frameworks/index.yaml` (and the init route's inline File-1 registry block) seeds 17 entries across the six ordered categories `situation-objectives, strategy, channel-plans, content-system, campaigns, measurement` with per-category counts 5/4/1/4/1/2, and `repeatable: true` on exactly channel-plan and campaign-plan. Use the entry-scoped count discipline (`rg -c '^    repeatable: true' <file>`, cross-checked against the `- id:` count) — an unscoped whole-file `rg -c 'repeatable: true'` inflates the number because the field is legitimately restated in a maintenance comment and a verification table (see `prompt-markdown-only.md` Entry-Scoped Count Verification). Each miscount or misplaced flag is a High finding.

**B.2 — Six-key session-artefact appendix parity.** The session-artefact appendix has six keys in fixed order: `questions-deployed`, `lenses-touched`, `assumption-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` (note `assumption-tags` replaces brand's `logic-treatment-tags` — the cycle-one epistemic-tagging re-key). Verify the key set and order are byte-identical across the init session template (`.context/marketing/templates/`), the `marketing-framework` runner's artefact-close schema, and the `category-retrospective` / `synthesise-plan` reads. Drift is a High cross-source-schema-parity finding.

**B.3 — cycle.yaml / kpis.yaml parity.** Verify `cycle.yaml` carries `cycle-id`, `horizon-months` (6|12), `start-date`, `end-date`, `status` (active|closed), `capacity`, `cadences` (log/monthly-review/quarterly-review each with `due` + `grace-days`), and `seeded-from`, consistently between the init template, `new-cycle`'s writer, and the orchestrator's cadence-arithmetic reader. Verify `kpis.yaml` carries the per-objective shape (`kpi-id`, `objective`, `race-stage`, `type`, `source`, `target`, `baseline`) and is *written* by workshop 1e and only *referenced* (never redefined) by 6a and the review routes.

**B.4 — Zero-branching runner grep.** Confirm the shared runner body carries no category- or framework-conditional branching: `rg "if category|category ==|switch.*category" .frameworks/marketing/routes/marketing-framework/SKILL.md` (plus framework-conditional equivalents) returns zero executable matches. Any match is a Critical finding — the single-runner promise is the spec's architectural anchor.

**B.5 — Living-document schema parity.** Verify the calendar-piece frontmatter, the `## YYYY-MM-DD` log-entry grammar, and the review-file frontmatter + section shape (monthly + quarterly, quarterly adding `## Decisions`) match between the init templates and the `log` / `review` route readers. Use the leading-dash `rg -F -- '- key: text'` form for the log/Decisions grammar greps.

Each B-sub-check records a PASS or a named finding. Phase reviews verified these structurally in-phase; Appendix B is the post-quiescence backstop and the AC9 evidence surface.

### Appendix C — Acceptance-Criteria Closure Re-Affirmation

Re-read the spec's ten Acceptance Criteria and Phase 8's closure evidence, and independently re-verify each against the now-quiescent state. AC10 (five behavioural scenarios reconciled across three layers) was closed behaviourally at mf-8-review — re-affirm it from `validation-evidence.md` and the phase-8 review (do NOT re-run the scenarios or modify the evidence file). AC1–AC9 are structural — re-affirm from the framework prose and Appendix B results.

| AC | Criterion (abbrev) | Re-affirmation source | Verdict |
|---|---|---|---|
| AC1 | init scaffolds + idempotence refusal; no subject arg; reads no discovery state | init SKILL prose | MET / DRIFTED |
| AC2 | init-subject + per-subject foundation refusal in every subject-scoped route | init-subject + each subject-scoped route | MET / DRIFTED |
| AC3 | orchestrator single-response 4-element / zero-write / overdue-outranks | marketing SKILL prose; Phase 8 Scenario (a) | MET / DRIFTED |
| AC4 | runner singular-vs-repeatable arg contract; per-instance re-entry; six-key appendix; narrow commit | marketing-framework SKILL; Appendix B.2; Phase 8 Scenario (d) | MET / DRIFTED |
| AC5 | log single-exchange; monthly/quarterly review pre-fill + closes log | log + review SKILLs; Phase 8 Scenarios (a)(b) | MET / DRIFTED |
| AC6 | capacity push-back with named arithmetic; input-based cycle-one objectives | capacity-envelope.md + facilitator notes; Phase 8 Scenario (c) | MET / DRIFTED |
| AC7 | new-cycle id-derivation, at-most-one-active, pre-seed | new-cycle SKILL; Phase 8 Scenario (e) | MET / DRIFTED |
| AC8 | synthesise-plan ~2-page plan with walkable provenance | synthesise-plan SKILL | MET / DRIFTED |
| AC9 | all structural audits pass (schema parity, zero-branching, registry shape, README registration, Boundaries, hyphenated keys) | Appendix B results | MET / DRIFTED |
| AC10 | five behavioural scenarios pass reconciled across three layers | mf-8-review + validation-evidence.md | MET / DRIFTED |

Any DRIFTED verdict is a Critical finding (the closure re-affirmation contract is broken). Mark DRIFTED only with quoted drift evidence — never on suspicion.

### Appendix D — Cross-Spec Portability Residue

The framework is subject-agnostic and designed for reuse across projects and subjects (spec Problem Statement; SEK is the first subject, not a hardcoded default). The `.frameworks/marketing/` tree must leak neither the authoring project's identifiers nor the first subject's id.

```
cd /data/projects/wp-component-editor/ && rg -Fi 'wp-component-editor' .frameworks/marketing/ | head -20
cd /data/projects/wp-component-editor/ && rg -Fi -e '-sek-' -e '/sek/' -e ' sek ' -e 'sek.dev' .frameworks/marketing/ | head -20
cd /data/projects/wp-component-editor/ && rg 'TODO|FIXME|XXX' .frameworks/marketing/ | head -20
cd /data/projects/wp-component-editor/ && rg -Fi 'wp-component-editor' .claude/skills/marketing/SKILL.md
```

Expected: zero project-identifier matches and zero in-flight markers in the portable tree; zero project-identifier matches in the dispatch SKILL. Subject-specific and project-specific content belongs in `.context/marketing/`, not `.frameworks/marketing/`. Distinguish a genuine leak (a hardcoded `sek` decision or a WPCE path baked into portable prose) from a legitimate incidental token (the word "week", the SOSTAC/RACE vocabulary) — quote the matched line and classify. A genuine residue is Critical (the reuse promise is invalidated) and requires a review-fix scrub before APPROVE. Note: some `.context/marketing/` templates legitimately name project/subject context — Appendix D scopes to the PORTABLE `.frameworks/marketing/` tree and the dispatch SKILL only.

### Appendix E — Assumption Validation Log Closure Disposition

Marketing's AVL does not fully close at spec end, and that is by design — this appendix records the honest disposition so closure does not paper over it. Read the spec's `## Assumption Validation Log` (rows A1–A7) and, for each, record the closure disposition:

- **A1, A2, A5, A6** — Confirmed (Phases 3/4/8). Re-affirm the grounding citation is specific (scenario + observation number), not boilerplate.
- **A7** — Confirmed with an explicit scope-note: the hard-gate half (discovery-foundation refusal) is behaviourally demonstrated; the soft-gate half (brand-artefact / discovery-session warn-and-degrade) is confirmed structurally only — no Phase 8 scenario drove a degrade-gracefully session to completion. Confirm the row carries that qualification and that the closure does not overstate it.
- **A3 (one shared corpus per repeatable workshop works across instances)** and **A4 (commit-per-living-document-interaction is acceptable noise)** — **remain Pending, legitimately.** Neither can validate without SEK's first real cycle: A3 needs multi-instance corpus stress and A4 needs lived commit-noise acceptability. The spec's `## Review Triggers` explicitly schedules both as first-cycle reality tests ("When SEK's first real cycle starts … reality-tests for A3–A7"). The correct disposition is **deferred-by-design**, NOT a gap or an omission. A closure record that marks A3/A4 as failures, or that silently flips them to Confirmed without first-cycle evidence, is a finding.

Also carry forward the two non-blocking watch-items the phase reviews surfaced: A2's content-system quartet (`repurposing-engine` + `production-workflow`) flagged as a first-cycle merge candidate, and the A7 soft-gate structural-only gap. These belong in the closure record as named first-cycle watch-items, not as findings.

The output of Appendix E is the recommended text for the spec's closure disposition — the downstream `mf-final` task writes the `## Closure Disposition` section into `spec.md`, and this appendix is its source. If any A-row's grounding is thin or any disposition above is contradicted by the evidence, that is a Section 1 finding routed to review-fix (which edits the row / spec.md); Appendix E itself does not write to spec.md.

## Output Format

Save the report to `.context/praxis/specs/marketing-framework/reviews/full-spec-review.md` — a separate file from the phase reviews; it does not overwrite any of them. Follow the base template's markdown skeleton (Executive Summary, Changes Overview, What's Good, the three-section spine, the `## Phase 999-Specific Analyses` header with Appendices A–E, then the Recommendation). Render the Validation Results / Changes Overview mechanical rows as N/A (markdown/YAML deliverable — no type-check/lint/test/build applies), with a one-line note that Appendices A–E plus the eight phase reviews are the verification surface.

### Recommendation Decision

- **APPROVE**: spec is coherent and complete; A3/A4 remain Pending by design with first-cycle reality-tests scheduled; minor issues addressable in future work. Closure proceeds — `mf-final` advances the spec from `active.yaml` to `completed.yaml`, archives the folder, and writes the closure disposition.
- **REQUEST_CHANGES**: a schema-parity drift, an unresolved coordination note, a thin/ungrounded AVL row, or the routed Section 2/Section 3 items need resolution before closing. Review-fix runs (honouring the human-decision scope verbatim).
- **BLOCK**: a phase review missing from `reviews/`, an AC re-verified UNMET, runner-body branching, or a portability residue that invalidates the reuse promise — `mf-review-full` marked failed.

After writing the report, write a brief process reflection to `.context/praxis/specs/marketing-framework/tasks/mf-review-full/handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction while running Appendices A–E — particularly the schema self-consistency audit (Appendix B) across the init-template / runner / reader touchpoints and the AVL closure disposition (Appendix E), noting any case where a phase review's verdict surface was insufficient to re-affirm at closure scale and required additional source reading.
