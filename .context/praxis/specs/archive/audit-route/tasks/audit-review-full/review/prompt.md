# Full-Spec Review — audit-review-full

You are conducting the full-spec review for `audit-route`. This is the spec's exit gate — a holistic cross-phase assessment of how all six implementation phases fit together, not a re-litigation of individual phase outcomes (each phase has its own `phase-N-review.md` for that). Your output is the canonical full-spec review report at `.context/praxis/specs/audit-route/reviews/full-spec-review.md`.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. The base template's methodology — context loading procedure, nine holistic analysis dimensions, severity rubric, output structure — is loaded by reference. Do not re-state it here. Audit-route-specific focus areas appear as an appendix after Section 3 (canonical pattern; see `pa-review-full`, `e2e-review-full`, and Phase 4's review prompt for the worked example of correctly-layered phase-specific dimensions).

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Spec scope

Six implementation phases shipped (Phase 999 is this review's own phase):

- **Phase 1** — Catalogue Foundation: 14 starter category files at `.frameworks/praxis/routes/audit/categories/{id}.md` (plus `index.md`); two project-aware first-class entries (`lessons-compliance`, `diagram-drift`); five deterministic-pre-filter categories; seven read-checkable and boundary-focused categories
- **Phase 2** — Pipeline Templates: `.context/praxis/templates/base/audit-pipeline.yaml`; six audit-specific generator templates (`audit-recon.md`, `audit-finder.md`, `audit-verifier.md`, `audit-synthesis-vertical.md`, `audit-synthesis-horizontal.md`, `audit-overview.md`); `.context/praxis/templates/handoff/audit-finding.md`; two human-decision-gate templates (`audit-step2-decision.md`, `audit-synthesis-review-decision.md`); composition-diagram.md audit-pipeline section
- **Phase 3** — Route Skeleton + Recon + Baseline: `.frameworks/praxis/routes/audit/SKILL.md` authored; Phase 0 (deterministic baseline), Phase 1 (recon), Phase 2 (step-2 human-decision gate) implemented; recon-only dry run produced `.context/praxis/audit/2026-05-12-1/` validating A5
- **Phase 4** — Finder Wave + Verifier Pass: Phase 3 (finder wave dispatch with deterministic-pre-filter execution mechanism), Phase 4 (verifier pass per finder) implemented; single-area reality-test extended `2026-05-12-1/` validating A1, A2, A10
- **Phase 5** — Synthesis Layers + Overview: Phase 5 (vertical synthesis), Phase 6 (horizontal synthesis), Phase 7 (synthesis-review gate), Phase 8 (overview agent) implemented; full nine-phase audit reality-test produced `.context/praxis/audit/2026-05-12-2/` (55-entry manifest, 20 finder+verifier pairs across 5 areas, 5 vertical syntheses, 8 horizontal syntheses, overview.md with three-section spine) validating A3, A4, A6, A7, A8
- **Phase 6** — Documentation + Composition-Diagram Integration: `.frameworks/praxis/routes/audit/README.md` authored (six-section getting-started note); `.frameworks/praxis/routes.md` Audit section verified clean; composition-diagram.md audit-pipeline coverage verified clean; spec.md A4 row Outcome appended with multi-run validation caveat

The review covers all six. Phase numbering is contiguous (1, 2, 3, 4, 5, 6) — no carve-outs.

## Three-Section Spine — Preserved Verbatim

Your output report at `.context/praxis/specs/audit-route/reviews/full-spec-review.md` MUST use these three section headings, in order, each at equal prominence:

```
## Section 1: Code Findings
## Section 2: Lesson Recommendations
## Section 3: Template Catalogue Recommendations
```

Within Section 1, organise findings under the standard severity buckets: `### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)`. Number sequentially within each (C1, C2, H1, H2, …). Empty subsections still keep their heading — "No medium-severity findings" is a valid M-bucket outcome but the heading must appear.

Within Section 1, also include the seven base-template subsections after the severity buckets: `### End-to-End Data Flow Analysis`, `### Cross-Phase Consistency`, `### Completeness Check`, `### Component Boundary Analysis`, `### Previous Review Integration`, `### Spec Fidelity`, `### Process Observations`. These are the holistic-dimensions output requirements from the base template — preserve them. The Process Observations subsection nests four sub-subsections (Systemic Friction Points, Phase-over-Phase Improvement, Step-Specific Patterns, Prompt Improvement Recommendations) per the base template.

After Section 3 closes (i.e. after Section 3's last subsection ends), add a new **H2-level heading** `## Audit-Route-Specific Analyses` as a peer section to the three above — not nested under Section 3. The appendix lists the dimensions D1–D8 below, with each dimension as an H3 (`### Dimension N — ...`). Each appendix dimension's findings, if any, route back into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

After the appendix closes, add `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` (H2, peer to the spine and appendix) with a brief justification.

Do not collapse the three-section spine into a flat severity-only report. Do not subordinate Section 2 or Section 3 to Section 1. Do not list the section requirements in a flat numbered list of "things the report must include" that erases the spine. The downstream `human-decision.md` is built around the three sections — each drives one of three sequential decision gates, so a report missing Section 2 or Section 3 leaves Decisions 2 and 3 with nothing to populate.

## Context Loading

Load context in the order prescribed by the base template (`templates/review/full-spec-review.md` §"Context Loading Procedure"). Load all of it — this is the spec's exit gate, not a phase review. Specifically:

1. **Spec and plan**: `.context/praxis/specs/audit-route/spec.md` and `.context/praxis/specs/audit-route/project-plan.md`. Note that `spec.md` contains an Assumption Validation Log (A1–A10). Read each Current Status as the source of truth for D2 below. A1, A2, A3, A5, A6, A7, A8, A10 are Confirmed; A4 is Refined (multi-run validation deferred to post-v1); A9 is Pending (lesson-candidates quality bar — "After 1–2 real audits run by the user in practice").

2. **Task index**: `.context/praxis/specs/audit-route/tasks/index.yaml`. Note `meta.deviation_tracking.current_count: 0` — no budget-counted deviations, but five descriptive deviations are recorded across audit-3-3 (×2) and audit-5-3 (×3). Read each task entry's `deviations` array.

3. **Task-creation handoffs**: For each task across all phases that has `handoffs/task-creation-result.md`, read it. Use these to assess cross-phase task design quality (Section 3 / Dimension 8 of the base template).

4. **All progress sessions**: `.context/praxis/specs/audit-route/progress/index.yaml` and ALL `progress/session-NNN.md` files. Do not filter by phase. Read for the full implementation arc — every decision, deviation, retry, reflection. Sessions surrounding audit-3-3 (iteration 2 corrections) and audit-5-3 (iteration 2 + multi-session pause) are particularly load-bearing for understanding the deviation cluster.

5. **Previous phase reviews**: All six review reports under `.context/praxis/specs/audit-route/reviews/phase-*-review.md` (`phase-1`, `2`, `3`, `4`, `5`, `6`). Read each fully. They are your record of what was already caught and addressed at phase boundaries — Section 1's "Previous Review Integration" subsection summarises across them.

6. **All changed files via git**: From the working directory, run `git log --oneline --reverse -- .context/praxis/specs/audit-route/spec.md | head -1` to find the spec's first commit, then `git diff <first-commit>~1..HEAD --name-only` to get the full file list. Read each changed file in its current state. Do not skip this — the diff is what the spec actually shipped.

7. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries; read all `.context/praxis/lessons/*.md` detail files. Pay particular attention to lessons added or weight-bumped during this spec — `cross-source-schema-parity` (applied across 14-file catalogue), `cross-category-schema-parity-via-predecessor-read` (promoted from weight 2 to weight 3 at Phase 1 review), `handoff-runtime-read` (applied throughout Phases 3–5), `test-failures-never-out-of-scope` (load-bearing for evaluator discipline), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (applied at Phase 5 review-fix).

8. **Config**: `.context/praxis/config/commands.json` for validation commands.

## Audit-Route-Specific Analyses (Appendix)

The eight dimensions below extend the base template's nine holistic dimensions with concerns specific to this spec. Each appendix dimension's findings route into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

### Dimension 1 — Acceptance Criteria coverage

The spec lists approximately ten acceptance criteria in `spec.md` §"Acceptance Criteria". Cross-reference each against shipped state with concrete evidence (file path, line range, `rg`/`ls` output, command output) and a per-criterion verdict (Met / Partially Met / Unmet / Out of Scope at Closure):

1. **Invocable via natural language; dispatches without errors against this codebase** — verify the route is registered in `.frameworks/praxis/routes.md` § Audit with trigger phrases ("run an audit", "audit the codebase", "audit `src/`", "deep audit", "code audit"); verify `.frameworks/praxis/routes/audit/SKILL.md` exists. Will be re-confirmed by D8 subagent dispatch below.

2. **A clean run produces `audit/{YYYY-MM-DD}-{n}/` containing**: baseline, recon-plan.yaml + markdown, gates/step2-decision.md, per-area handoff folders with finder + verifier outputs, syntheses/vertical/{area}.md, syntheses/horizontal/{category}.md, gates/synthesis-review.md, overview.md. Verify against `2026-05-12-2/` (Phase 5 full audit) — list every subfolder/file and confirm presence.

3. **Catalogue ships 14 starter categories** with `lessons-compliance` and `diagram-drift` as project-aware first-class entries. Each entry has all required fields (frontmatter, what it looks for, pre-filter declaration, exemplars, prompt fragment, do-NOT-flag list, lesson references). Verify by listing `.frameworks/praxis/routes/audit/categories/*.md` (should be 15 files: 14 categories + `index.md`) and grep'ing each for the required sections.

4. **Orchestrator never reads handoff content during dispatch** — verifiable by inspecting `.frameworks/praxis/routes/audit/SKILL.md` prose for the discipline statement. Grep for "do not read handoff" or equivalent discipline language.

5. **Source code is never modified during an audit run** — verifiable by `git status` showing no modifications outside `.context/praxis/audit/{date}-{n}/`. Will be re-confirmed by D6 below.

6. **Deterministic-baseline pass produces real outputs** from this project's `npm run type-check`, `npm run lint`, `npm run build`, and `git log` commands. Findings reference the baseline rather than recomputing. Verify against `2026-05-12-2/baseline/` — list the files (type-check.txt, lint.txt, build.txt, git-log-recent.txt, git-stat-recent.txt, file-inventory.txt) and confirm each contains non-trivial output.

7. **Overview's three sections parse correctly against the existing review-fix template's section parser**: Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations. Verify against `2026-05-12-2/overview.md` — D5 below performs the parse-check.

8. **Both human-decision gates (step 2 and synthesis-review) present structured-decision interfaces** (not freeform chat); each produces a recorded decision in the manifest. Verify against `2026-05-12-2/gates/step2-decision.md` and `2026-05-12-2/gates/synthesis-review.md`.

9. **Verifier role is dispatched per finder**; contradicted findings are dropped before they reach synthesis. Verifier output replaces finder raw output as the area's authoritative findings. Verify against `2026-05-12-2/areas/*/handoffs/verifier-*.md` and the manifest's agents_dispatched entries.

10. **Vertical → horizontal → overview map-then-map-then-reduce shape preserved**: vertical synthesis reads area's verified findings; horizontal synthesis reads only relevant sections of vertical syntheses (not raw findings); overview reads only synthesis outputs (not raw findings). Verify by inspecting the synthesis agent prompts (`.context/praxis/templates/generator/audit-synthesis-*.md` and `audit-overview.md`) for the read-scope discipline.

11. **`composition-diagram.md` updated in Phase 6 to document the new audit-pipeline type and the six audit generator templates**. Verify by grep'ing for `audit-pipeline` and `audit-recon` / `audit-finder` / `audit-verifier` / `audit-synthesis-vertical` / `audit-synthesis-horizontal` / `audit-overview` in `.context/praxis/templates/composition-diagram.md`.

12. **`.frameworks/praxis/routes.md` includes a new "Audit" section documenting the route under Phase 7** (or per shipped numbering, between Execution and Maintenance). Verify by grep'ing for `## Audit` in routes.md.

Aggregate into a single coverage table:

| Criterion (verbatim from spec.md) | Phase responsible | Evidence | Verdict |
|---|---|---|---|

If a criterion has no concrete evidence — only narrative claims — flag as a Medium audit-trail finding. The risk is that the criterion was assumed to be met without being measured.

### Dimension 2 — Assumption Validation Log final-status sweep

The Assumption Validation Log has ten rows A1–A10 in `spec.md` §"Assumption Validation Log". Final-status sweep at full-spec scope: every row MUST have a final status by closure time. Walk each row as an explicit checklist (per `templates/documentation/standard.md` Step 3a discipline applied at full-spec scope):

- **A1** (Verifier role meaningfully improves precision) — **Confirmed** at Phase 4 (audit-4-2). No closure action expected.
- **A2** (Deterministic-pre-filter pattern delivers signal-to-noise gains) — **Confirmed** at Phase 4 (audit-4-2). No closure action expected.
- **A3** (14 starter categories is the right initial size) — **Confirmed** at Phase 5 (audit-5-3). No closure action expected.
- **A4** (Default-on synthesis-review gate is worth its overhead) — **Refined** at Phase 5; Outcome appended at Phase 6 with multi-run validation caveat ("Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers"). Verify the Outcome text is present.
- **A5** (Recon agent can produce a usable plan from baseline + sample) — **Confirmed** at Phase 3 (audit-3-3). No closure action expected.
- **A6** (Strict sequential waves are fast enough at v1 scale) — **Confirmed** at Phase 5 (audit-5-3, ~114 min wall-clock measured). No closure action expected.
- **A7** (On-disk manifest re-reads scale to dozens-to-hundreds of dispatches) — **Confirmed** at Phase 5 (audit-5-3, 388 lines / 55 agents_dispatched entries). No closure action expected.
- **A8** (`lessons-compliance` and `diagram-drift` produce findings worth dispatch cost) — **Confirmed** at Phase 5 (audit-5-3, project-aware-diagram-drift-1 finding + 11 lessons confirmed). No closure action expected.
- **A9** (Audit's lesson-candidates reach a high enough quality bar to promote into lessons corpus) — **Pending** — "After 1–2 real audits run by the user in practice (post-v1)". **This row requires explicit closure action at this review.** Propose ONE of: (a) keep as Pending with explicit Carried-forward-to-post-v1 annotation in the Outcome column; (b) close as Refined-with-deferred-validation (the audit-route v1 produces a lesson-candidates section in overview.md, which is the validatable substrate; semantic quality unverified against multi-run experience); (c) close as Confirmed if the 2026-05-12-2 overview's lesson-candidates section meets the quality bar (read it before deciding).
- **A10** (Per-area-per-category finder dispatch parallelises better than per-category-across-areas) — **Confirmed** at Phase 4 (audit-4-2). No closure action expected.

For each row whose Current Status is currently Pending, propose a final closure status. The actual updates to `spec.md` happen in the review-fix step IF the human approves; the review's job is to propose the updates. List proposed status updates in this dimension's findings as Low-severity documentation updates (or as Medium if a Pending row's closure has substantive ambiguity, e.g., A9).

### Dimension 3 — Cumulative artefact inventory verification

Verify each of the ~28 shipped artefacts exists at the asserted path. Run from the working directory:

**Catalogue (15 files)**:
```
cd /data/projects/wp-component-editor && ls .frameworks/praxis/routes/audit/categories/ | wc -l
cd /data/projects/wp-component-editor && ls .frameworks/praxis/routes/audit/categories/
```

Expected: 15 files (14 category .md + 1 index.md). Verify each of the 14 expected category IDs is present: `lessons-compliance`, `diagram-drift`, `subprocess-injection`, `barrel-files`, `dead-code`, `premature-abstraction-and-overengineering`, `inconsistent-patterns`, `comments`, `error-handling-theater`, `test-quality`, `documentation-code-mismatch`, `entry-point-audit`, `boundary-contract-drift`, `config-and-environment`.

**Pipeline base + handoff**:
```
cd /data/projects/wp-component-editor && ls .context/praxis/templates/base/audit-pipeline.yaml
cd /data/projects/wp-component-editor && ls .context/praxis/templates/handoff/audit-finding.md
```

Both must exist.

**Six audit generator templates**:
```
cd /data/projects/wp-component-editor && ls .context/praxis/templates/generator/audit-recon.md .context/praxis/templates/generator/audit-finder.md .context/praxis/templates/generator/audit-verifier.md .context/praxis/templates/generator/audit-synthesis-vertical.md .context/praxis/templates/generator/audit-synthesis-horizontal.md .context/praxis/templates/generator/audit-overview.md
```

All six must exist.

**Two audit review templates**:
```
cd /data/projects/wp-component-editor && ls .context/praxis/templates/review/audit-step2-decision.md .context/praxis/templates/review/audit-synthesis-review-decision.md
```

Both must exist.

**Route SKILL + README**:
```
cd /data/projects/wp-component-editor && ls .frameworks/praxis/routes/audit/SKILL.md .frameworks/praxis/routes/audit/README.md
```

Both must exist.

**Routes.md Audit section**:
```
cd /data/projects/wp-component-editor && rg -n "^## Audit$" .frameworks/praxis/routes.md
```

Expected: exactly one match.

**Composition-diagram.md audit-pipeline section**:
```
cd /data/projects/wp-component-editor && rg -n "audit-pipeline" .context/praxis/templates/composition-diagram.md | head
cd /data/projects/wp-component-editor && rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md
```

Expected: at least one `audit-pipeline` mention plus six audit-* generator subsections.

**Why the leading `.` in the second grep**: composition-diagram.md uses the H3 backtick-path convention — subsection headings are written as `` ### `generator/audit-recon.md` `` (the path is wrapped in backticks), not as `### generator/audit-recon.md` (bare). The regex pattern `^### .generator/audit-` uses `.` to match the leading backtick character; the bare-path pattern `^### generator/audit-` would return zero hits against this file. The convention is documented in composition-diagram.md's "How to add a new entry (authoring conventions)" section under "Grep verification (backtick-aware)". Applies anywhere this review grep's against composition-diagram.md H3 headings.

Any missing artefact is a Critical finding (the spec claimed it was shipped; reality contradicts).

### Dimension 4 — Reality-test outputs preservation

Two audit folders should remain on disk as historical artefacts per the README's L1 lifecycle note:

```
cd /data/projects/wp-component-editor && ls .context/praxis/audit/
```

Expected: `2026-05-12-1/` (Phase 3 recon dry-run + Phase 4 single-area finder/verifier extension) and `2026-05-12-2/` (Phase 5 full nine-phase audit).

For each folder, verify the canonical structure:

```
cd /data/projects/wp-component-editor && ls .context/praxis/audit/2026-05-12-1/
cd /data/projects/wp-component-editor && ls .context/praxis/audit/2026-05-12-2/
```

`2026-05-12-1/` should contain at minimum: `manifest.yaml`, `baseline/`, `recon-plan.yaml`, `recon-plan.md`, `gates/`, plus partial Phase 4 extension (one `areas/<area>/handoffs/` with finder + verifier handoffs).

`2026-05-12-2/` should contain: `manifest.yaml`, `baseline/`, `recon-plan.yaml`, `recon-plan.md`, `gates/step2-decision.md`, `gates/synthesis-review.md`, `areas/` (5 area folders, each with `handoffs/` containing finder + verifier pairs across categories), `syntheses/vertical/` (5 area syntheses), `syntheses/horizontal/` (8 cross-cutting category syntheses), `overview.md`.

Verify the 2026-05-12-2 manifest line count and agents_dispatched count:

```
cd /data/projects/wp-component-editor && wc -l .context/praxis/audit/2026-05-12-2/manifest.yaml
cd /data/projects/wp-component-editor && rg -c "^  - agent_id:" .context/praxis/audit/2026-05-12-2/manifest.yaml
```

Expected: ~388 lines, ~55 agents_dispatched entries (1 recon + 20 finders + 20 verifiers + 5 vertical-syntheses + 8 horizontal-syntheses + 1 overview).

Missing folder or structural gaps are a Critical finding.

### Dimension 5 — Three-section spine portability of audit overview

The audit's `overview.md` must parse correctly against the existing review-fix template's section parser (acceptance criterion 7). Verify `2026-05-12-2/overview.md` has the three exact section headings in order:

```
cd /data/projects/wp-component-editor && rg -n "^## Section [123]: " .context/praxis/audit/2026-05-12-2/overview.md
```

Expected: exactly three matches, in order:
- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

Also verify the Recommendation line exists at the end:

```
cd /data/projects/wp-component-editor && rg -n "^## Recommendation:" .context/praxis/audit/2026-05-12-2/overview.md
```

Expected: one match.

Any deviation from the three-section spine in the actually-produced overview is a High finding (the overview's downstream consumer is review-fix's section parser; spine drift breaks the contract).

### Dimension 6 — Read-only-on-source invariant verification

The route's invariant is that source code is never modified during an audit run. Verify by inspecting the git history for the audit reality-test commits:

```
cd /data/projects/wp-component-editor && git log --oneline --all -- .context/praxis/audit/ | head -10
```

Identify the audit-5-3 commit (the Phase 5 reality-test that produced 2026-05-12-2). For that commit:

```
cd /data/projects/wp-component-editor && git show --stat <audit-5-3-commit>
```

Expected: the commit's file list contains ONLY paths under `.context/praxis/audit/2026-05-12-2/` (the audit folder) plus optionally `.context/praxis/specs/audit-route/` paths (spec.md row updates, progress sessions, handoffs). Any path under `src/`, `tests/`, `site/`, `.frameworks/praxis/routes/audit/` (the route's own code is frozen during a run), or other non-audit-folder source-tree locations is a Critical invariant violation.

Cross-check with the audit-5-3 task's deviations array: any deviation describing a source-tree touch during the reality-test would corroborate an invariant violation.

If the invariant held, document it as a positive finding under Section 1's "What's Good" or "Cross-Phase Consistency" subsection.

### Dimension 7 — Predecessor-deviations review

Five descriptive deviations recorded across two tasks. Read each `tasks/<task-id>/deviations` array entry. For each, assess:

- **audit-3-3** (2 deviations, neither budget-counted):
  1. "Iteration 1 evaluator found uncatalogued category ID (dependency-direction) in recon plan. Generator iteration 2 replaced with entry-point-audit (language-agnostic catalogue entry) and updated A5 assessment rationale."
  2. "Iteration 1 evaluator found TypeScript-only categories (boundary-contract-drift, dead-code) assigned to PHP areas, contradicting generator's acceptance claim. Generator iteration 2 replaced with language-agnostic alternatives (documentation-code-mismatch, comments) and updated acceptance reasoning."

  Both are evaluator-corrected at iteration 2. Verdict on each: clean-resolved (the iteration-2 generator produced a corrected plan; no carry-forward debt). Note that both deviations are category-applicability-constraint violations the evaluator caught — the Phase R (Reality-Test Verification) phase added to the evaluator template at Phase 4 review-fix was load-bearing here.

- **audit-5-3** (3 deviations, none budget-counted):
  1. "Iteration 1: Evaluator found three artefact issues (R1-A gate filename violation, R2-A/B manifest agents_dispatched incompleteness, baseline filename contradiction in handoff). Generator iteration 2 replaced with entry-point-audit (language-agnostic catalogue entry) and updated A5 assessment rationale."
  2. (continuation of the same line — the text quotes audit-3-3's deviation 1 verbatim; this is a recording error worth flagging) "Iteration 1: Evaluator found TypeScript-only categories (boundary-contract-drift, dead-code) assigned to PHP areas, contradicting generator's acceptance claim. Generator iteration 2 replaced with language-agnostic alternatives (documentation-code-mismatch, comments) and updated acceptance reasoning."
  3. "Two-session execution: Generator session 1 completed Phases 0–6 and paused at Phase 7 human gate; session 2 (in iteration 2) recorded Phase 7 gate decision (PROCEED) and executed Phase 8. Multi-session pauses expected at type:human gates."

  Note: the audit-5-3 deviations array has a possible text duplication between deviation 1 and audit-3-3's deviations — re-read the `tasks/index.yaml` entry for audit-5-3 carefully and either confirm the duplication is a recording error (Medium finding — audit-trail hygiene) or that the wording is intentional (verifies against the actual evaluator findings at iteration 1). The genuine audit-5-3 iteration-1 evaluator findings per the spec narrative are R1-A gate filename, R2-A/B manifest incompleteness, baseline filename contradiction.

For each deviation, verdict on resolution: **Clean-resolved** (no carry-forward debt) / **Cascaded-into-amendment** (spec.md amended via review-fix where appropriate — e.g., A1, A2, A4 Outcome updates at Phase 5 review-fix) / **Amendment-captured** (the spec.md Outcome appendix at Phase 5/6 review-fix captured the lesson) / **Carry-forward-to-successor-spec** (open at closure — none expected).

The deviation count is well under budget (0 budget-counted vs `expected_per_10_tasks: 3` × 23 tasks = ~7 expected). Note in the appendix whether the underrun represents disciplined execution (no spurious divergences) or under-recording (deviations that should have been counted but weren't). The pre_approved + budget_counted: false framing suggests deliberate non-counting — verify the audit-3-3 and audit-5-3 deviations all carry `pre_approved: false` AND `budget_counted: false`, which is the "evaluator-caught generator error, not a planner divergence" pattern.

A deviation with `budget_counted: false` but no rationale in the notes field is a Medium audit-trail finding (the counting decision is unaudited).

### Dimension 8 — Audit Route Closure-Time Reality-Test (subagent dispatch)

This dimension validates that the audit route still runs end-to-end at closure time, as a smoke test independent of the Phase 5 reality-test. **You will dispatch a subagent to invoke the audit route against a focused scope.**

#### Subagent dispatch

Spawn a single first-level subagent via the Task tool with the following dispatch directive:

```
You are running the audit route as a closure-time reality-test for the audit-route spec.

Scope: choose ONE of `src/lib/` or `src/components/` based on which is more
informative at closure (src/lib/ is smaller and faster; src/components/ exercises
more category applicability). State your choice and rationale up-front in your
final report.

CRITICAL — AUTO-ACCEPT DIRECTIVES for the audit route's TWO internal human gates:

  • Phase 2 (step2-decision gate): auto-approve the recon-proposed plan as-is.
    No scope adjustment, no area splits/merges, no category changes. Accept
    whatever the recon agent produces. Write the auto-accept choice to the
    audit's `gates/step2-decision.md` with rationale: "Auto-accepted under
    audit-review-full's reality-test subagent dispatch — closure-time
    validation of audit route end-to-end execution."

  • Phase 7 (synthesis-review gate): auto-PROCEED through to overview generation.
    No revision requested. Write the auto-PROCEED choice to the audit's
    `gates/synthesis-review.md` with the same rationale text.

These auto-accepts apply ONLY to the audit route's internal gates. Do not
auto-accept anything else.

Workflow:
  1. Invoke the audit route by following `.frameworks/praxis/routes/audit/SKILL.md`
     end-to-end against the scope you chose.
  2. The route will produce an audit folder at `.context/praxis/audit/{today}-{n}/`.
     Choose the next available sequence number after `2026-05-12-2/`.
  3. At each of the two internal gates, write the auto-accept decision to the
     gate file with the rationale above and proceed.
  4. Let the route run all nine phases (baseline → recon → step2-decision →
     finder wave → verifier pass → vertical synthesis → horizontal synthesis →
     synthesis-review → overview).
  5. On completion, return the audit folder path and a brief report containing:
       - Scope chosen (src/lib/ or src/components/) and rationale
       - Wall-clock time (start to finish)
       - Manifest entry count (rg -c "^  - agent_id:" against manifest.yaml)
       - Total finding count from overview.md (Section 1)
       - Gate-file integrity check (both gates/*.md files exist with auto-accept
         rationale recorded)
       - Three-section-spine check on overview.md (rg -n "^## Section [123]: ")
       - Any anomalies, errors, or unexpected behaviour encountered during the run

Boundaries:
  • Do NOT modify any source code under `src/`, `tests/`, `site/`, or `.frameworks/`.
    The audit is read-only on source per its core invariant.
  • Do NOT commit. The parent reviewer commits via the review-fix step.
  • Do NOT skip any of the nine phases; the smoke test requires the full pipeline
    to exercise.
  • Do NOT escalate the gate decisions to the human — auto-accept them per the
    directives above.
```

The subagent's return briefing is your evidence for D8. Capture:

- Scope chosen and rationale
- Wall-clock measurement
- Manifest entry count (smaller than 2026-05-12-2's 55 entries, since the scope is focused — expected range: 10–30 entries)
- Finding count (likely low for a focused scope on this codebase)
- Gate-file integrity: both `step2-decision.md` and `synthesis-review.md` exist with auto-accept rationale text
- Three-section-spine check on the new overview.md
- Any anomalies the subagent reported

If the subagent's run fails (route error, missing template, broken pipeline phase), that's a Critical finding — the route is not closeable in its current state and the spec should NOT advance to audit-final. Document the failure verbatim.

If the subagent's run succeeds, D8 is a positive finding (the route works at closure; the spec is closeable) and confirms acceptance criteria 1, 2, 6, 7, 8, 9, 10 by independent execution.

#### Why a focused scope, not full codebase

Phase 5's audit-5-3 already validated the full-codebase run (~114 min wall-clock, 55 agents). The closure reality-test is a **smoke test** — the goal is "does the route still run cleanly given the changes since Phase 5?", not "does the route's coverage match Phase 5's coverage?". A focused scope (src/lib/ or src/components/) exercises the full nine-phase pipeline in ~20–30 minutes wall-clock without re-validating what Phase 5 already proved.

If your subagent reports the focused-scope run completed substantially faster than Phase 5 (sub-30-min), that's expected and not a finding. If it reports substantially slower (>60 min for a focused scope), flag as a Medium performance finding.

## Mechanical Verification at HEAD

Run from `/data/projects/wp-component-editor`:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run build:free
cd /data/projects/wp-component-editor && npm run build:premium
```

Each must exit 0. Capture verbatim output (type-check warning count, lint count, build artefact list). Failures are Critical findings — the spec is not closeable while the canonical validation gates fail per the `test-failures-never-out-of-scope` lesson.

`npm run test --` and `make test` are technically optional for audit-route closure (the route is praxis infrastructure with no runtime code or PHP surface). Include them with a skip-justifiable rationale: if both green, log as passed; if either red AND the failure is unrelated to audit-route's deliverables (which are all markdown/YAML under `.frameworks/praxis/routes/audit/` and `.context/praxis/templates/`), surface as a baseline-failure Medium finding but do not block closure on it. **However**: the `test-failures-never-out-of-scope` lesson (weight 5) is explicit — if a baseline failure is observed, the discipline is to fix it within the task's scope OR escalate as a blocker. Apply judgement: if the failure is a known pre-existing baseline (e.g., `.claude/parallel-worktrees/wt-discovery/` lint warnings noted in audit-6-1's evaluator output), document and proceed; if it's new and unrelated to audit-route, surface as a Critical finding routing to a successor spec.

Do NOT dispatch the audit route via `npx` or as part of mechanical verification — that's D8's job and happens via subagent. The audit route is not a CLI; it's a praxis route invoked through natural language.

## Severity Rubric

Verbatim from `templates/review/full-spec-review.md`:

- **Critical (C)** — Architectural problems, missing capabilities, broken data flows, security issues affecting the spec as a whole. Must be resolved.
- **High (H)** — Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.
- **Medium (M)** — Pattern drift, non-blocking inconsistencies, minor completeness gaps. Worth addressing.
- **Low (L)** — Style inconsistencies, documentation improvements, minor refinements. Equally actionable — do not skip.

Number sequentially within each severity (C1, C2, H1, H2, …).

Examples in this spec's surface:

- **Critical**: D8 subagent reality-test fails (route broken at closure); D3 inventory check finds a claimed artefact missing; D5 overview spine check fails; D6 read-only invariant violated; mechanical verification gates red.
- **High**: Three-section spine drift in audit subagent's overview (regression of acceptance criterion 7); spec.md A9 row left at bare Pending without explicit carry-forward; audit-5-3 deviations array contains misrecorded text without correction; composition-diagram.md audit-pipeline section out of sync with shipped templates.
- **Medium**: A9 closure proposal has substantive ambiguity; deviation budget-counted: false without rationale; audit-route SKILL.md prose claims a discipline the templates don't enforce.
- **Low**: Documentation typo; lesson-summary tweak; backtick-path-convention drift in composition-diagram.md.

## Output Format

Save the report to `.context/praxis/specs/audit-route/reviews/full-spec-review.md`. This is a NEW file; do not overwrite existing `phase-*-review.md` reports.

The report MUST contain, in order:

1. `# Full-Spec Review: audit-route` (H1)
2. `## Executive Summary` (2–3 sentences, anchored on D8's subagent reality-test outcome and any spec.md amendments proposed)
3. `## Changes Overview` (file table per the base template; group by phase if helpful)
4. `## What's Good` (positive aspects of the overall implementation — coherent six-phase progression, clean reality-test cadence, A1–A8 + A10 all Confirmed, zero source-tree modifications across the spec)
5. `## Section 1: Code Findings` — three-section spine; severity buckets + holistic dimension subsections per the base template
6. `## Section 2: Lesson Recommendations` — three-section spine; if no new lessons surface, write "No new lessons recommended — proceeding." but Section 2 must still appear
7. `## Section 3: Template Catalogue Recommendations` — three-section spine; if no recommendations, write "No template recommendations — proceeding." but Section 3 must still appear
8. `## Audit-Route-Specific Analyses` — appendix; D1–D8 as H3 subsections; findings route back into Section 1 / 2 / 3 by severity
9. `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` — final verdict, brief justification grounded in D8 and D2 (A9 closure)

Section 2 candidates likely to surface (cite specific cases from progress sessions or phase reviews where a new lesson would have prevented a known mistake):

- "Reality-test-as-acceptance-criterion" — repeatedly mentioned across Phase 3 / 4 / 5 reviews as a candidate lesson; flagged at three-instance recurrence at Phase 5 review per the Phase 5 review's M3. Check whether it should be promoted or whether the existing `acceptance-criteria` lesson covers it sufficiently.
- "Auto-accept directives for subagent-dispatched human gates" — this review's own D8 introduces the pattern (audit subagent's two gates auto-accepted to prevent subagent halt-and-return). If the pattern proves useful, a new lesson may be warranted; thin evidence base at one-instance, defer recommendation.

If no new lessons surface, write "No new lessons recommended — proceeding." Section 2 must still appear with that content.

Section 3 candidates: cross-phase template usage analysis may surface customisations that recur across phases. Likely candidates:

- The paired-phase Edit pattern (codified at Phase 5 review-fix into `skill-implementation.md`) — verify the addition held and the example references audit-5-1 + audit-5-2.
- The per-agent manifest-append checklist for the in-generator path (codified at Phase 5 review-fix) — verify the addition held.
- Any audit-template-specific pattern that emerged during reality-tests but wasn't codified — e.g., the recon plan's evidence-backed reasoning shape.

If no template catalogue recommendations surface, write "No template recommendations — proceeding." Section 3 must still appear.

After completing the report, write a brief process reflection to `tasks/audit-review-full/handoffs/process-reflection-review.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (handoff loading across 22 tasks, subagent dispatch coordination, audit folder structural inspection across two reality-test runs). Do not describe what you found — that belongs in the review report. The process reflection stays in the per-task `handoffs/` directory only — it is NOT subject to the dual-write discipline below (which applies to the review report itself).

## Dual-Write Discipline

After completing the review, write the **review report** to BOTH:

1. `.context/praxis/specs/audit-route/reviews/full-spec-review.md` — the canonical reviews/ directory location
2. `tasks/audit-review-full/handoffs/review-result-1.md` — the per-task handoff path

The dual-write discipline was codified by e2e-7.6-review and reinforced by e2e-review-full. Both paths must contain identical content (or near-identical — the handoff version may include a brief one-line header).

The dual-write applies to the review report only. The process-reflection-review.md file (written above) lives only at the handoffs/ path and is NOT duplicated to reviews/ — process reflections are operational meta-content for the orchestrator's audit trail, not artefacts for the spec's reviews/ directory.

## What you do NOT do

- You do not modify production code or tests. You evaluate.
- You do not commit. The orchestrator handles git after the documentation step.
- You do not write to `spec.md` directly. Proposed amendments (e.g., A9 closure, follow-up note additions, Phase 7 Closure Note) go into the report; the review-fix step applies them IF the human approves.
- You do not write `reviews/follow-up.md` directly. The proposed content goes into the appendix; the review-fix step writes the file IF the human approves.
- You do not skip the D8 subagent dispatch. The closure-time reality-test is load-bearing — without it, the review cannot confirm the route works at closure.
- You do not collapse the three-section spine into a flat severity-only report.
- You do not stop at "phase reviews already covered this." Phase reviews are inputs; the full-spec review is what they cumulatively miss.
- You do not scaffold a Phase 999.5 carve-out. Project-memory codifies the prohibition.
- You do not autonomously invoke create-spec for a successor spec. If D8 surfaces a route-mechanic failure warranting a successor spec, flag to the human in the Recommendation; let the human invoke create-spec at their judgement.
- You do not modify .context/praxis/specs/active.yaml or completed.yaml — those are audit-final's exclusive scope.
- You do not auto-accept this review pipeline's own three human-decision gates — the auto-accept directive applies ONLY to the audit route's two internal gates dispatched via subagent in D8. Decision 1 / 2 / 3 in `human-decision.md` run with the human in the loop.
