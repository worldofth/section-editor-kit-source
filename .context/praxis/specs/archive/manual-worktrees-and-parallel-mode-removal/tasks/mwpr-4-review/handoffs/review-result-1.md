# Code Review: manual-worktrees-and-parallel-mode-removal - Phase 4: Praxis parallel-mode demolition

## Summary

Phase 4 demolished parallel-mode artefacts across the praxis surface in two commits: `279db48` excised parallel-mode content from `work-next/SKILL.md` (644 → 313 lines, −345/+2 net) and rewrote `orchestrator-control-flow.md` (289 → 183 lines, −124/+3 net); `5da7b48` deleted two lessons (`parallel-mode-debt.md`, `worktree-test-sync.md`), decremented `total_lessons: 48 → 46`, and swapped the `lessons-compliance.md:31` example to `fixture-isolation-for-round-trip-tests`. Both tasks executed cleanly per their generators+evaluators (mwpr-4-1 needed a second iteration to resolve cold-read findings the evaluator surfaced; mwpr-4-2 passed on first iteration with zero deviations).

Independent verification of the 15 commanded checks confirms the mechanical surface: type-check and lint are clean; the diagram's Mermaid subgraph/end parity is 7/7; the lessons corpus is consistent (`total_lessons: 46` matches the 46 `- id:` entries); the audit-category replacement is appropriate and prose-coherent.

**Cold-read verdict — partial pass.** The mwpr-4-1 evaluator iteration-2 declared parallel mode "undetectable" — but a fresh end-to-end cold read of both files surfaces residual **vestigial-framing** signals that the iteration-2 acceptance gate (focused on the SC6-M1/SC6-M2 surface) did not sweep for. These are exactly the tells the Phase 4 prompt enumerates under Focus Area 1: "Section headings that contrast with an unstated peer" and "Sentence fragments where the qualifier is now redundant." Specifically:

- **SKILL.md line 200**: `After all pipeline steps complete successfully (sequential mode):` — the parenthetical "(sequential mode)" qualifies the only mode that exists; the qualifier is vestigial.
- **SKILL.md line 130**: `… override the normal sequential flow …` — "normal sequential flow" implies a non-sequential abnormal flow.
- **Diagram line 22**: intro paragraph still names "sequential pipeline dispatch" — the qualifier no longer has a peer.
- **Diagram line 72**: `subgraph exec_mode ["Execution Mode Decision"]` — a "Mode Decision" subgraph with only one outbound mode (`GO_SEQUENTIAL`) reads as a stub for the now-absent peer. All three of its branches lead to `GO_SEQUENTIAL`.
- **Diagram line 76**: `GO_SEQUENTIAL["Enter sequential mode"]` — label-level vestige.
- **Diagram lines 86-87, 130-131**: subgraph titles `Sequential Pipeline Execution` and `Sequential Task Completion`, plus `%% ── Sequential Pipeline ──` and `%% ── Sequential Task Completion ──` comments.

These are **Medium**-severity findings in aggregate (no broken syntax, no dangling reference, no incorrect behaviour — but a reader unfamiliar with parallel mode would reasonably infer "there must have been a parallel mode" from the residual qualifier-heavy framing). The prompt explicitly classifies this surface as vestigial, so it is in-scope for Phase 4 review.

The mwpr-4-2 surface is clean — no findings.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/praxis/routes/work-next/SKILL.md` | 644 → 313 (−345 + 2 = −343 net) | WARN (vestigial framing at lines 130, 200) |
| `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 289 → 183 (−124 + 3 = −121 net) | WARN (vestigial framing at lines 22, 72-87, 130-131; "Execution Mode Decision" subgraph is a stub) |
| `.context/praxis/lessons/parallel-mode-debt.md` | deleted (67 lines removed) | PASS |
| `.context/praxis/lessons/worktree-test-sync.md` | deleted (17 lines removed) | PASS |
| `.context/praxis/lessons/index.yaml` | −13 / +1 (entries removed, total decremented) | PASS |
| `.frameworks/praxis/routes/audit/categories/lessons-compliance.md` | −1 / +1 | PASS |
| `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` | A7 row status updated to Refined | PASS |
| Progress + tasks/index + task folders | various book-keeping | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | `tsc -b --noEmit` exited clean — defence-in-depth, phase touches no TS |
| Lint (`npm run lint`) | PASS | `eslint .` exited clean |
| SKILL.md line count | PASS | 313 lines, target ~330 ±50 |
| Diagram line count | PASS | 183 lines, target ~200 ±30 |
| SKILL.md parallel-grep (`rg -c 'parallel\|worktree\|wt-\|praxis/task-'`) | PASS-with-caveat | 4 hits — all `<main-worktree-path>` in `## Task Completion → ### 2. Rogue-commit recovery check` (NOT-to-touch shell command literals) |
| Diagram parallel-grep (`rg -c 'parallel\|worktree\|wt-\|WAS_PARALLEL'`) | PASS-with-caveat | 3 hits — line 11 new changelog entry (descriptive narrative); lines 15, 17 historical changelog narratives (NOT-to-touch frontmatter) |
| Diagram orphan-identifier grep | PASS | 0 hits in node declarations, edges, or class assignments after iteration-2 fixes |
| Rule renumber (Rule 5 absent, Rule 4 present) | PASS | `^### Rule 5 means proceed`: 0; `^### Rule 4 means proceed`: 1 match at line 277 |
| Lesson file deletions | PASS | Both `ls` return `No such file or directory (os error 2)` |
| `total_lessons: 46` | PASS | 1 match at line 1 |
| `^  - id:` entry count = 46 | PASS | 46 entries — matches `total_lessons` |
| Lessons-compliance `parallel-mode-debt` removed | PASS | 0 matches in `lessons-compliance.md` |
| Lessons-compliance `fixture-isolation-for-round-trip-tests` present | PASS | 4 matches (1 new replacement + 3 pre-existing references) |
| Cross-grep over `.frameworks/` + `.context/praxis/lessons/` | PASS-with-caveat | 2 hits in `.context/praxis/lessons/` — both substring matches on variant names (`parallel-mode-debt-generator-auto-commit` in `agent-git-discipline.md:31`, `parallel-mode-debt-vitest-globs` in `handoff-runtime-read.md:23`). Variant lesson files do not exist; these are historical-narrative substring matches in retained lesson detail files. Archive. |
| Mermaid subgraph/end parity | PASS | 7 / 7 |
| Mermaid edge-target cross-reference | PASS | No dangling node identifiers; `GO_PARALLEL`, `COUNT_ELIGIBLE` fully absent |

## What's Good

- **Two-static-context-file pattern for surgical-edit tasks** (`sections-to-touch.md` + `cut-list.md` in mwpr-4-1; `predecessor-output.md` + `lesson-deletion-checklist.md` in mwpr-4-2) — keeps prompt bodies lean, makes anchor sentences byte-stable across line-shifts, and survives the iterate loop without rewrites.
- **Reverse-order discipline within a single YAML file** (mwpr-4-2 `index.yaml` sub-edits 3a → 3b → 3c) is a clean operationalisation of `handoff-runtime-read` at the intra-file scale. All three anchors matched byte-for-byte on first attempt; the discipline plus its rationale should propagate as a template note for any future multi-block deletion within a single anchor-line-1 file.
- **Iterate-not-fail handling of scope/criterion conflict** — when iteration 1 surfaced that the cold-read criterion conflicted with the sections-to-touch boundaries, the evaluator issued `iterate` with explicit scope-revision guidance rather than `fail` or rationalising the residual hits. The generator+evaluator pair correctly recognised that scope was underspecified and revised it in the audit trail (`sections-to-touch.md` was updated alongside the SC6-M1/SC6-M2 cuts).
- **Mermaid coherence preserved across heavy excision** — 77-line subgraph deletion + decision-branch rewiring + four class-assignment orphan-identifier sweeps + cross-edge surgery — and the resulting diagram parses, all edges resolve, and there are no dangling references. The Cut D9b dynamic-anchor sweep is the cleanest single edit in either file.
- **Cross-grep classification framework** (Archive vs Live) was carried verbatim from generator → evaluator → review; both substring hits in the lessons corpus were independently re-classified rather than blindly trusted.
- **Sweep-table-in-handoff lesson application** — the 20-row table in `generator-result-1.md` plus 2-row supplementary in `generator-result-2.md` made the evaluator's row-count verification a single-pass confirmation; D9b's identifier-by-identifier accounting prevented downstream re-derivation when the canonical delete list errors surfaced.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. No broken syntax, no dangling references, no incorrect behaviour. All 15 mechanical verification commands pass (with the documented NOT-to-touch caveats accepted at iteration 2).

### Medium (M)

**M1 — Vestigial "Sequential" framing across SKILL.md and the diagram**

The Phase 4 prompt's Focus Area 1 specifies an excision is incomplete if a reader unfamiliar with parallel mode could infer it once existed. The iteration-2 evaluator gate verified two specific surfaces (SKILL.md line 270 framing, diagram line 77 `GO_PARALLEL` node) but did not sweep the rest of the file for the parallel pattern. A fresh cold-read surfaces six residual signals:

- `.frameworks/praxis/routes/work-next/SKILL.md:130` — "override the normal **sequential** flow (see Control Flow below)". The qualifier "sequential" contrasts with an unstated non-sequential flow. Drop to "the normal flow".
- `.frameworks/praxis/routes/work-next/SKILL.md:200` — "After all pipeline steps complete successfully **(sequential mode)**:". The parenthetical is exactly the pattern called out in Focus Area 1 ("Sentence fragments like 'in sequential mode' or 'for sequential tasks' where the qualifier is now redundant"). Drop the parenthetical entirely.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:22` — intro paragraph still names "**sequential** pipeline dispatch". Drop the qualifier.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:72` — `subgraph exec_mode ["Execution Mode Decision"]` is now a stub: `IS_RETRY` branches Yes → `GO_SEQUENTIAL`, No → `SCAN_PHASE`, and `SCAN_PHASE` → `GO_SEQUENTIAL`. Every branch lands at `GO_SEQUENTIAL`. The subgraph's title "Execution Mode Decision" reads as the residue of a now-absent peer mode; a cold reader naturally asks "what's the other mode?". Either rename to "Retry/Phase Scan" (closer to actual function), or collapse the subgraph into `session_start` / `task_selection` since it no longer makes a mode decision.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:76` — node label `GO_SEQUENTIAL["Enter sequential mode"]` is the diagram-side analogue of the line-200 SKILL.md prose. Rename to something neutral (e.g., `"Begin pipeline"` or drop the node entirely if the subgraph is collapsed).
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md:86-87, 130-131` — comment `%% ── Sequential Pipeline ──`, subgraph title `["Sequential Pipeline Execution"]`, comment `%% ── Sequential Task Completion ──`, subgraph title `["Sequential Task Completion"]`. The "Sequential" qualifier is a vestigial peer-implier. Drop in all four locations.

Severity is Medium (aggregated) — none of these is individually load-bearing, but cumulatively they violate the prompt's "undetectable" acceptance bar. The fix is mechanically small (six surgical edits, each one phrase or one heading) and parallels the SC6-M1/SC6-M2 fix pattern from iteration 2.

**M2 — `subgraph exec_mode` is now a no-op decision subgraph**

The diagram's `exec_mode` subgraph (lines 72-81) makes no decision: every branch terminates at `GO_SEQUENTIAL`. After iteration 2's removal of `COUNT_ELIGIBLE` and `GO_PARALLEL`, the subgraph's `IS_RETRY → GO_SEQUENTIAL` (Yes) and `IS_RETRY → SCAN_PHASE → GO_SEQUENTIAL` (No) paths are equivalent in outcome; the only effect of the "No" branch is a phase-scan that doesn't influence the downstream sequential pipeline (the diagram does not show `SCAN_PHASE` producing different state). This subgraph would be more accurate if either: (a) collapsed into `task_selection` (rename to "Retry Check + Phase Scan"), or (b) reshaped to show what the phase scan actually does post-parallel-mode (i.e., it pre-checks dependencies for the next pending task, since `next_task` may not be set). Either is a structural simplification; both improve cold-read clarity.

This finding is closely related to M1 but distinct: M1 is naming, M2 is structure. Recommended addressing together.

### Low (L)

**L1 — `mwpr-4-1` deviations are recorded inside the session-007 narrative but the task-index `deviations: []`**

`tasks/index.yaml:169` shows `mwpr-4-1` with `deviations: []`. The documentation step's output (`documentation-result-1.md`) explicitly states: "The deviations_recorded array is empty because the task passed on iteration 2. The generator's deviations (D-1 through D-4 in iteration 1, I2-D1 in iteration 2) are documented in session-007.md for audit purposes, not as task-blocking issues." The session file does record them.

This is fine for task-status semantics, but the project's tasks-index `deviation_tracking.current_count: 5` and `tasks_with_deviations: [mwpr-2-1]` may now be stale — Phase 4 surfaced 4 iteration-1 deviations + 1 iteration-2 deviation in mwpr-4-1 that arguably belong in `tasks_with_deviations`. The convention here may be "only deviations that survive into the final state count" — in which case the current state is correct. Worth a one-line clarification in the spec's deviation-tracking convention rather than a remediation. Low severity.

**L2 — Session-007 references "complexity actual: 2 iterations" but the task `complexity: 1hr` is unchanged**

`session-007.md:6` reads `Complexity: 1hr (original) -> actual: 2 iterations (deviations resolved)`. The task index still shows `complexity: 1hr`. Two iterations is not necessarily more than 1 hour wall-clock; the session narrative does not give wall-clock cost. Cosmetic only; if the praxis convention is to keep estimated complexity stable as a forecasting record, the current state is correct.

### Process Observations

#### Common Friction Points

**Canonical delete lists authored top-down miss cross-section dependencies** (mwpr-4-1 D9b). The `cut-list.md` canonical delete list for verification check #4 listed `MARK_FAILED` and `JUMP_BACK` as identifiers to remove from class assignments — but those nodes live in `seq_pipeline → step_loop` (NOT-to-touch), where they remain valid. An initial edit incorrectly removed them and a corrective edit restored them. This is the friction pattern the generator's process-reflection calls out: "delete lists should carry a per-identifier subgraph-source column" — the missing column is what caused the round-trip.

**Scope-containment vs cold-read criterion can be irreconcilable until iteration** (mwpr-4-1 iteration 1 → 2). The `sections-to-touch.md` discipline correctly preserved Continuation Logic intro framing and the `exec_mode` subgraph in iteration 1, but the cold-read criterion required parallel-mode labels in those preserved sections to be removed. The evaluator surfaced this gap and the generator+evaluator pair revised the scope in iteration 2. This is healthy iteration discipline — but the same gap re-surfaced in the residual M1 findings (the iteration-2 sweep handled SC6-M1/SC6-M2 specifically but did not generalise to the rest of the file). A "cold-read pre-flight" check (evaluator's process-reflection suggestion) would have caught the M1 surface during iteration 1.

**Substring-match Archive classification needs explicit precedent** (mwpr-4-2 cross-grep). Two substring hits on variant identifiers (`parallel-mode-debt-generator-auto-commit`, `parallel-mode-debt-vitest-globs`) required the generator to pause and verify before classifying as Archive. The generator's suggestion to add a "substring match on variant suffix" note to `lesson-deletion-checklist.md` would accelerate future lesson-deletion tasks.

#### Effective Patterns

- **Reverse-order edit discipline within a single file** (mwpr-4-2). Sub-edits 3a → 3b → 3c kept the line-1 `total_lessons: 48` anchor stable through both upper deletions; all three sub-edit anchors matched byte-for-byte on first attempt. Worth promoting to a template-level pattern note.
- **Two-static-context-file scaffolding for excision tasks** (both mwpr-4-1 and mwpr-4-2). `sections-to-touch.md` + `cut-list.md` (mwpr-4-1) and `predecessor-output.md` + `lesson-deletion-checklist.md` (mwpr-4-2) carried the load-bearing detail without inflating the prompt body. Both generators read the static files and applied them faithfully.
- **Top-down-with-fresh-Read alternative** (mwpr-4-1). The generator chose top-down-with-fresh-Read over reverse-order deletion. The choice is documented in `process-reflection-generator.md` and worked cleanly — each Read confirmed anchor state before the next Edit. The discipline is robust either way; the choice should be the generator's based on file shape.
- **Sweep-table-in-handoff with disposition column** (mwpr-4-1). The 20-row table's `Disposition` column (`deleted` / `surgically-edited` / `skipped`) made the evaluator's audit a single-pass row count. D9b's identifier-by-identifier expansion in a single row was the right detail level — neither too coarse (a single "swept various lines" row) nor too fine (one row per identifier).

#### Prompt Improvement Recommendations

1. **Add a "cold-read pre-flight" instruction to `sections-to-touch.md` and `generator/praxis-route-update.md`** (recommended by mwpr-4-1's evaluator process-reflection, reinforced by M1 above): after identifying Sections-To-TOUCH, grep the Sections-NOT-To-TOUCH for the target keyword set and enumerate hits found there. For each hit, classify as (a) unavoidable metadata (changelog, doc comment), (b) vestigial instructional text needing surgical carve-out, or (c) structural node needing scope revision. This would have surfaced M1's six findings during iteration 1 generation rather than at Phase 4 review.

2. **Update the `cut-list.md` template to carry a per-identifier subgraph-source column for delete lists** (recommended by mwpr-4-1's generator process-reflection). Would prevent the D9b round-trip on `MARK_FAILED`/`JUMP_BACK`/`GO_PARALLEL`.

3. **Add a "substring-match classification" callout to `lesson-deletion-checklist.md`** (recommended by mwpr-4-2's generator process-reflection): substring hits on variant lesson IDs (`<deleted-id>-<suffix>`) in retained lesson detail-file narrative are expected Archive hits, not Live references. Saves a Read call per hit at the cross-grep gate.

4. **Document the delete-md-then-edit-index pattern as a variant in `generator/skill-implementation.md`** (recommended by mwpr-4-2's generator process-reflection). The canonical template is write-md-then-edit-index; lesson-deletion is the inverse direction with identical two-step discipline. A note in the template's Pre-authoring Checks would help future generators recognise the pattern.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Self-reported (lessons_applied + narrative) | Code evidence | Verdict |
|------|------------|---------------------------------------------|----------------|---------|
| mwpr-4-1 | `handoff-runtime-read` | Applied as top-down-with-fresh-Read discipline; every Edit preceded by Read; iteration-2 supplementary edits cited the same discipline | Cut Sweep table 20 rows present in `generator-result-1.md`; supplementary 2-row table in `generator-result-2.md`; per-cut "Pre-edit anchor at lines X-Y. The `old_string` matched byte-for-byte on first attempt." disposition row in Acceptance Reasoning §1; process-reflection-generator.md `clean_runs` confirms "Read between Edits" pattern | **Confirmed** |
| mwpr-4-1 | `sweep-table-in-handoff` | Applied as 20-row Cut Sweep + 2-row supplementary in iteration 2 | Tables present at both handoffs; columns include Cut ID, File, Anchor opening, Anchor closing, Disposition, Reason | **Confirmed** |
| mwpr-4-2 | `handoff-runtime-read` | Cited at two levels (cross-task: runtime-read of mwpr-4-1's `generator-result-2.md`; intra-file: reverse-order discipline within `index.yaml`) | Generator handoff §"Lessons applied" enumerates both contexts with verbatim evidence (mwpr-4-1's `generator-result-2.md` confirmed disjoint surface; sub-edits 3a → 3b → 3c kept anchors stable byte-for-byte); evaluator's Spot-Check 4 confirmed both | **Confirmed** |

All three prescribed-vs-applied checks pass. The lesson IDs are cited verbatim in the generator handoffs' `### Lessons Applied` (mwpr-4-1) and `## Lessons applied` (mwpr-4-2) sections. The application evidence is concrete and verifiable.

### Suggested Actions

**No new lessons recommended.** The friction points surfaced in Phase 4 process-reflections are scope-revision and template-improvement issues (Section 3 territory), not new patterns warranting lesson capture.

**Weight adjustment candidate**: `handoff-runtime-read` was applied at the intra-file level in mwpr-4-2 — a sibling application of its primary cross-task use. The lesson's detail file already names this generalisation (audit-2-3's convention-discovery promotion to weight 5 in 2026-04-29). Phase 4's application is consistent; no weight bump needed. The detail file is the canonical record; do not edit it to add Phase 4 specifically — the lesson's promotion narrative is already at weight 5 (fundamental).

**No deprecations recommended.** The two deletions (`parallel-mode-debt.md`, `worktree-test-sync.md`) are the only lessons removed in Phase 4; both removals were on-spec and the corpus reduces from 48 → 46 correctly.

**No merge recommendations.** No lesson overlap surfaced.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**mwpr-4-1 — task-creation-result vs execution.** The task-creation reasoning correctly identified the load-bearing risks (line-number drift across 19 cuts; Continuation Logic rule-renumbering cascade; D9b's dynamic-anchor sweep). The prompt design choices (anchor sentences over line numbers; sweep table as audit-trail mechanism; two static context files; smoke-test boundary stated explicitly) all worked as intended in iteration 1. The unforeseen friction was the scope-vs-cold-read conflict surfaced in iteration 1's evaluator — which the prompt did not anticipate. The task-creation handoff's "Concerns and risks" section flagged three risks (`class … decision`/`class … action` orphan identifiers beyond D8/D9; rule-renumbering cascade; intro-paragraph anchor drift) but did NOT flag the scope-vs-cold-read conflict. That gap is the template improvement target — see Recommendation 1 below.

The evaluator's `iterate` verdict in iteration 1 with explicit scope-revision guidance was the correct response. The mechanism worked.

**mwpr-4-2 — task-creation-result vs execution.** The task-creation reasoning is concise and accurate; the four file touches landed on first attempt, zero deviations. The reverse-order discipline rationale carried in `lesson-deletion-checklist.md` is the right place; the prompt body's reference to it kept the prompt body lean. The `fixture-isolation-for-round-trip-tests` replacement was pre-validated at task-creation time (the task-creation reasoning cites the lesson's "config-editor-fixes Phase 5 (cef-5-3) fixture corruption" origin story) and the generator's pre-validation confirmed it independently. Excellent prompt-execution fit.

The only friction was the cross-grep substring-match classification — captured as a low-priority template improvement, not a task design issue.

**Prompt effectiveness**: Both tasks' generators produced precisely what the task-creation reasoning intended (mwpr-4-1 after one iteration cycle; mwpr-4-2 on first attempt). The generator handoffs cite the prescribed lessons verbatim and provide concrete application evidence. Neither generator misinterpreted the prompt; both navigated the cut-list / lesson-deletion-checklist as canonical sources.

**Validations accuracy**: Both `validations: []` arrays are correct — neither task touches TypeScript, lint-able config, or testable runtime behaviour. The 15 grep-driven post-edit verification commands carried in `cut-list.md` + `lesson-deletion-checklist.md` are the canonical acceptance evidence. Both evaluators re-ran the commands independently rather than trusting the generator's reported counts; this discipline is what the task-creation reasoning intended. No "baseline-failure" loophole was rationalised.

### Manifest Summary

| Task | Base Pipeline | Generator Template | Customisations |
|------|---------------|---------------------|----------------|
| mwpr-4-1 | `templates/base/standard-pipeline.yaml` | `templates/generator/praxis-route-update.md` | 9 customisations: paired-file targeted edit; reverse-order discipline; sweep-table operationalisation; two static context files; Phase Po skip rationale verbatim; evaluator surgical-diff containment; codified verification commands; deviation-template documentation; line-shift-aware deviation section |
| mwpr-4-2 | `templates/base/standard-pipeline.yaml` | `templates/generator/skill-implementation.md` | 9 customisations: delete-md-then-edit-index inverse pattern; reverse-order discipline (intra-file); two static context files; lessons-compliance.md:31 pre-validation; cross-grep sanity gate codified; standard-template documentation; evaluator structural confirmations; cross-grep evaluator re-verification; narrow-surface justification for standard.md |

### Pattern Observations

**Customisation candidates** (templates that needed customisation in both tasks):

- The **two-static-context-file pattern** appears in both manifests — `sections-to-touch.md` + `cut-list.md` (mwpr-4-1) and `predecessor-output.md` + `lesson-deletion-checklist.md` (mwpr-4-2). This is a recurring excision-task pattern. Both generator templates would benefit from a "Static Context File Strategy" subsection that explicitly enumerates this two-file pattern (one carrying scope discipline, one carrying anchors) as the canonical excision-task scaffolding. Single recommendation rather than per-template — see Recommendation 2 below.

- The **reverse-order discipline operationalisation** appears in both manifests, but at different scales (cross-cut in mwpr-4-1; intra-file in mwpr-4-2). The `handoff-runtime-read` lesson detail file already covers cross-task application; intra-file application is mentioned only in passing. The template recommendation surfaces this — see Recommendation 3 below.

**Context removal candidates**: None surfaced. Both tasks' static context files were used.

**Optional step candidates**: None surfaced. All pipeline steps ran in both tasks.

**Handoff format candidates**:

- The **Cut Sweep table** with `Cut ID / File / Anchor opening / Anchor closing / Disposition / Reason` columns is a strong handoff format that downstream evaluator could parse efficiently (Spot-Check 1 was a single row count). Worth promoting to a `praxis-route-update.md` template note as the canonical excision handoff format.
- The **D9b dynamic-anchor row pattern** (identifier-by-identifier accounting within a single row) handles cases where the anchor is only resolvable post-upstream-cut. This is novel for the template; worth documenting.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/generator/praxis-route-update.md`
- **Change**: Add a "Cold-read pre-flight" subsection under "Generator Workflow" between the Sections-To-TOUCH enumeration and the cut-application step. Instruction: after identifying Sections-To-TOUCH, run a target-keyword grep against the Sections-NOT-To-TOUCH and enumerate hits found there. For each hit, classify as (a) unavoidable metadata (changelog, shell command literal, doc comment), (b) vestigial instructional text needing surgical carve-out, or (c) structural node needing scope revision. Surface (b) and (c) hits as either scope-revision deviations or proposed surgical edits before launching the main cut sequence.
- **Evidence**: mwpr-4-1 iteration 1's SC6-M1 (Continuation Logic line 270 framing) and SC6-M2 (`GO_PARALLEL` dead-end) would have been caught during cold-read pre-flight rather than at evaluator time, saving one iterate cycle. The Phase 4 review's M1 findings (six residual "Sequential" qualifiers) would similarly have been caught — the iteration-2 sweep was scoped to the specific SC6-M1/SC6-M2 surface and did not generalise.
- **Rationale**: The iteration mechanism worked for the two-finding case but did not catch the larger vestigial-framing pattern. Cold-read pre-flight at generator time generalises the "undetectable" criterion across the whole file rather than only the surfaces the evaluator names.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/praxis-route-update.md` AND `.context/praxis/templates/generator/skill-implementation.md`
- **Change**: Add a "Static Context File Strategy" subsection naming the two-file pattern (one carrying scope discipline, one carrying anchors) as a recommended scaffolding for excision and re-write tasks. Cite mwpr-4-1's `sections-to-touch.md` + `cut-list.md` and mwpr-4-2's `predecessor-output.md` + `lesson-deletion-checklist.md` as canonical examples.
- **Evidence**: Both task manifests independently arrived at this two-file pattern. The pattern keeps prompt bodies lean and survives the iterate loop without rewrites.
- **Rationale**: Codifying the recurring pattern reduces task-author derivation cost on future excision tasks.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/generator/skill-implementation.md`
- **Change**: Add a "Variant: delete-md-then-edit-index" subsection under the canonical write-md-then-edit-index pattern. Note that lesson-deletion is the inverse direction with identical two-step discipline. Include the reverse-order-within-index.yaml sub-edit pattern (highest-line entry first, line-1 decrement last) and its rationale (intra-file `handoff-runtime-read`).
- **Evidence**: mwpr-4-2's generator process-reflection explicitly calls this out: "The delete-then-edit-index pattern (inverse of the canonical write-then-edit) is not explicitly documented in the skill-implementation.md template."
- **Rationale**: Future lesson-deletion tasks would inherit the documented variant directly rather than re-deriving it from the task prompt.

**Recommendation 4** (priority: low)
- **Template**: `.context/praxis/templates/generator/lesson-deletion-checklist.md` (or its consolidation under skill-implementation.md if Recommendation 3 lands)
- **Change**: Add a "Substring-match classification" callout near the cross-grep sanity gate. Note that substring hits on variant lesson IDs (`<deleted-id>-<suffix>`) in retained lesson detail-file narrative are expected Archive hits, not Live references.
- **Evidence**: mwpr-4-2 cross-grep returned two substring hits (`parallel-mode-debt-generator-auto-commit`, `parallel-mode-debt-vitest-globs`); both required the generator to pause and verify before classifying as Archive.
- **Rationale**: One sentence in the template eliminates the verification pause per future lesson-deletion task.

**Recommendation 5** (priority: low)
- **Template**: `.context/praxis/templates/generator/praxis-route-update.md` (or its embedded cut-list template)
- **Change**: For delete-list verification commands, require a per-identifier "subgraph source" annotation when the target file is a Mermaid diagram. Specifically: any identifier listed for removal from a class assignment must carry an annotation naming the subgraph that declares the identifier; if the subgraph is NOT-to-touch, the identifier must NOT be removed.
- **Evidence**: mwpr-4-1's D9b round-trip on `MARK_FAILED`/`JUMP_BACK`/`GO_PARALLEL` was caused by the canonical list omitting subgraph-source annotation. The generator process-reflection explicitly recommends this.
- **Rationale**: Prevents the corrective-edit cycle observed in iteration 1.

---

## Phase 4-Specific Analyses

### Excision Completeness Verdict

**`work-next/SKILL.md` cold-read**: parallel mode is **substantially excised but vestigially detectable**. The six contiguous block deletions (Parallel Execution Mode H2, Worktree Lifecycle, Parallel Dispatch, Sequential Merge, Display Results Parallel, Error Recovery Parallel Mode) are clean — no residual references in the deleted ranges. The three iteration-1 surgical edits + iteration-2 SC6-M1 fix are clean. However, two residual "sequential" qualifiers (line 130 "the normal sequential flow"; line 200 "(sequential mode)") remain. A cold reader unfamiliar with parallel mode would parse these as "there must be a non-normal / non-sequential mode somewhere". Both fixes are one-phrase deletions; M1 captures the finding.

**`orchestrator-control-flow.md` cold-read**: parallel mode is **substantially excised but vestigially detectable**. The `parallel_exec` subgraph is gone; `WAS_PARALLEL` branch is rewired; `classDef parallel` and assignments are gone; orphan terminal nodes are gone; iteration-2's `GO_PARALLEL`/`COUNT_ELIGIBLE` removal is gone. The diagram parses and is fully connected. However: the intro paragraph at line 22 still names "sequential pipeline dispatch"; the `exec_mode` subgraph (lines 72-81) is structurally a no-op decision (every branch lands at `GO_SEQUENTIAL`); its title "Execution Mode Decision" reads as the shell of a previously-binary decision; the `GO_SEQUENTIAL["Enter sequential mode"]` label and the four "Sequential" qualifiers at lines 86-87/130-131 carry the same vestigial pattern. M1 + M2 capture these findings.

### Cross-Grep Sanity Audit

Per Focus Area 2:

```
rg 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md
```

4 hits (lines 108, 213, 223, 231) — all `<main-worktree-path>` in `## Task Completion → ### 2. Rogue-commit recovery check` (NOT-to-touch shell command literals). **Archive** per the prompt's classification convention; these are unavoidable string literals in command examples. Note: by strict prompt rule "any non-archive hit is high-severity", but the prompt also defines archive as "this spec's own task folders, the spec.md / project-plan.md, completed-spec folders" — `<main-worktree-path>` literals in active route shell-command examples aren't strictly archive. The iteration-2 evaluator accepted them as "genuinely unavoidable string literals"; the Phase 4 review concurs. Not a finding.

```
rg 'parallel|worktree|wt-|WAS_PARALLEL' .frameworks/praxis/diagrams/orchestrator-control-flow.md
```

3 hits (lines 11, 15, 17) — all in changelog narrative. Line 11 is the new mwpr-4-1 entry's `reason` text (describes the excision itself); lines 15 and 17 are historical changelog entries (NOT-to-touch frontmatter). **Archive**. Not a finding.

```
rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/
```

2 hits:
- `.context/praxis/lessons/agent-git-discipline.md:31` — substring match on `parallel-mode-debt-generator-auto-commit` (variant lesson ID, not the literal `parallel-mode-debt`). The variant ID has never existed as a lesson file. **Archive** — historical-narrative substring match in a retained lesson detail file.
- `.context/praxis/lessons/handoff-runtime-read.md:23` — substring match on `parallel-mode-debt-vitest-globs` (variant ID). Same classification.

Both archive. Not findings.

Out-of-scope hits worth flagging (outside the prompt's strict cross-grep gate but surfaced by a broader sweep):

- `.context/praxis/templates/evaluator/php-evaluator.md:43` — live evaluator template references four `parallel-mode-debt-*` variant lesson IDs in a dormant "if parallel mode is revived" subsection. These variants have never existed as lesson files. Reference is stale but not a Phase 4 deletion responsibility (the deletions targeted `parallel-mode-debt.md` and `worktree-test-sync.md`, not these phantom variants). Note for future cleanup, not a Phase 4 finding.
- `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md:17` — research feasibility doc uses bare `parallel-mode-debt` as the "Project-historical" category example. This research informed audit-route's design; the surface that consumed it (`lessons-compliance.md:31`) was correctly updated in Phase 4 to reference `fixture-isolation-for-round-trip-tests`. The research doc itself is frozen design input. **Edge case** — could be classified Archive (research is historical record) or Live (research file is still in the tree, not in archive/). Recommend leaving as-is since audit-route consumed the research already; if a future audit revives the research as input, it would naturally update the reference. Not a Phase 4 finding.

### Diagram Coherence Verification

**Subgraph/end parity**: 7 `subgraph` declarations (session_start, task_selection, exec_mode, seq_pipeline, step_loop, seq_complete, continuation) and 7 `end` keywords. **Equal. Pass.**

**Edge-target cross-reference**: All `-->` edges resolve to declared nodes. Spot-checked: `READ_TASKS`, `CHECK_NEXT_TASK`, `USE_NEXT_TASK`, `IS_RETRY`, `PICK_RETRY`, `PICK_PENDING`, `GO_SEQUENTIAL`, `SCAN_PHASE`, `LOAD_TASK_IDX`, `SEQ_NARRATE`, `CHECK_OPTIONAL`, `SKIP_STEP`, `COLLECT_STATIC`, `RESOLVE_DYNAMIC`, `RESOLVE_MODEL`, `LAUNCH_AGENT`, `VERIFY_HANDOFF`, `CHECK_OOO`, `INC_FAILURE`, `CHECK_3F`, `MARK_FAILED`, `JUMP_BACK`, `NEXT_STEP`, `DOC_UPDATES`, `SEQ_COMMIT`, `DISPLAY_RESULT`, `CHECK_BLOCK_CONT`, `STOP_BLOCK_CONT`, `CHECK_ALL_COMPLETE`, `STOP_ALL_COMPLETE`, `CHECK_PHASE_DONE`, `SELF_ASSESS`, `CONTINUE`, plus the inline `STOP_BLOCKED`/`STOP_DONE`/`STOP_DEPS`. All declared. No dangling references. `GO_PARALLEL`, `COUNT_ELIGIBLE`, `WAS_PARALLEL`, `RECHECK_PHASE`, `NEW_BATCH`, `STOP_CONFLICT`, `STOP_VAL_FAIL`, plus all `parallel_exec` sub-subgraph identifiers are fully absent. **Pass.**

**Mermaid CLI render**: `npx --no -- mmdc` not installed; render test deferred to runtime. Cold-read + grep verification is the canonical acceptance per the prompt.

**Connectivity**: The graph is fully connected from `START` to terminal `STOP_*` / `CONTINUE → FIND_RETRY` (back-edge). The continuation subgraph's `CHECK_PHASE_DONE` has two outbound branches (`Not yet — continue within phase` AND `Yes — advance to next phase`) both landing at `SELF_ASSESS`. This is a redundant branch pattern — both labels lead to the same destination, which renders as two parallel arrows in Mermaid output. Not a Phase 4 finding (the pattern predates this phase), but worth noting for future diagram clean-up; if mwpr-4-1 had collapsed this, it would have reduced clutter.

### Lessons Corpus Integrity

- `rg -n '^total_lessons: 46$' index.yaml` — 1 match at line 1. **Pass.**
- `rg -c '^  - id:' index.yaml` — 46. **Matches total_lessons.**
- `ls parallel-mode-debt.md` — No such file. **Pass.**
- `ls worktree-test-sync.md` — No such file. **Pass.**
- `rg 'parallel-mode-debt' lessons-compliance.md` — 0 matches. **Pass.**
- `rg 'fixture-isolation-for-round-trip-tests' lessons-compliance.md` — 4 matches (1 replacement at line 31, plus pre-existing references in the in-scope list at line 23, the pre-filter line at line 56, and the lesson-references section at line 80). **Pass.**

**Lessons-compliance.md:31 prose coherence check**:
```
- **Project-historical (~5%)** — Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching. Example: `fixture-isolation-for-round-trip-tests`.
```

The "Lessons that cite a specific prior incident; verifying them requires history rather than pattern matching" framing is preserved verbatim. The example `fixture-isolation-for-round-trip-tests` fits — its detail file's first 30 lines name a specific prior incident (config-editor-fixes Phase 5, cef-5-3) with the exact fixture file (`site/web/app/themes/sage/resources/views/blocks/content-22.yaml`) and failure mode (save path stripped pre-existing `meta_tag` section, committed as silent regression). The replacement fits "project-historical" precisely. **Pass.**

---

## Recommendation: REQUEST_CHANGES

**Rationale.**

The mechanical surface is clean: all 15 prompt-specified verification commands pass with the documented NOT-to-touch caveats accepted at iteration 2. Type-check and lint are green. The diagram parses, all edges resolve, no dangling references. The lessons corpus is internally consistent (`total_lessons` matches entry count). The audit-category replacement is appropriate and prose-coherent.

However, the prompt's Focus Area 1 explicitly defines vestigial framing — section headings and sentence fragments where the qualifier no longer has a peer — as findings. Six such residuals remain after iteration-2 (M1: lines 130 + 200 of SKILL.md; lines 22, 72, 76, and 86-87 + 130-131 of the diagram). The iteration-2 evaluator gate verified the specific SC6-M1 and SC6-M2 surfaces but did not generalise the cold-read across the whole files; the Phase 4 review's cold-read found the broader pattern.

These are not blocking-severity (no syntax break, no behavioural regression, no dangling reference), but they fall squarely under the prompt's Excision Completeness bar: "Parallel mode must be **undetectable** … a stronger acceptance bar than 'removed'". Aggregate severity is Medium, and the fix surface is mechanically small — six surgical edits in the same pattern as SC6-M1's parenthetical removal. Approving the phase as-is would mean the prompt's acceptance bar is honoured selectively (only at the two specific surfaces the iteration-2 evaluator named), not as a whole-file criterion.

REQUEST_CHANGES rather than BLOCK because nothing is broken — the recommendation is for a targeted scope-revision pass equivalent to iteration 2's, applied to the surfaces M1 + M2 enumerate. Six small edits, one re-run of the cross-grep checklist, and a confirming cold-read should clear the bar.

The mwpr-4-2 surface is clean on all dimensions and not affected by the request.

Section 2 records no new lesson recommendations (the friction patterns are template/scope issues, not new lesson patterns). Section 3 records five template recommendations (M1's root cause + four lower-priority template improvements surfaced in process-reflections).
