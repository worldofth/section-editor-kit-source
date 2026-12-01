# Review Fix Result — mwpr-4-review (iteration 1)

## Summary

Applied the full human-approved remediation per `human-decision-result-1.md`:

- **Code remediation (Decision 1, REQUEST_CHANGES)**: M1 (six surgical "Sequential" qualifier removals across SKILL.md + diagram), M2 (collapse `exec_mode` no-op decision subgraph into `task_selection` — Option (a)), L1 (deviation-tracking convention clarification on `tasks/index.yaml:meta.deviation_tracking`). L2 skipped per decision.
- **Lesson index edits (Decision 2)**: None — Decision 2 approved no lesson changes.
- **Template catalogue updates (Decision 3, APPROVE ALL 5)**: R1 (Cold-read pre-flight subsection on `praxis-route-update.md`), R2 (Static Context File Strategy subsection on BOTH `praxis-route-update.md` AND `skill-implementation.md`), R3 (delete-md-then-edit-index variant on `skill-implementation.md`), R4 (Substring-match classification callout on `skill-implementation.md` co-located with R3 per the human-decision's "or consolidated under skill-implementation.md per R3 landing"), R5 (per-identifier subgraph-source annotation directive on `praxis-route-update.md`'s cut-list template).

All 15 prompt-specified verification commands re-run post-fix and pass with the same NOT-to-touch caveats accepted at iteration 2. Mermaid subgraph/end parity is 6/6 (down from 7/7 — `exec_mode` subgraph collapsed). Cold-read on `SKILL.md` returns zero hits for `sequential|parallel|Sequential|Parallel`; cold-read on the diagram returns only the three NOT-to-touch frontmatter changelog narratives.

Defence-in-depth validation: `npm run type-check` and `npm run lint` both exit clean.

---

## Complexity Assessment

| Finding / Recommendation | Path | Files | Rationale |
|---|---|---|---|
| M1 (six surgical edits) | Inline fix | 2 (SKILL.md + diagram) | Direct phrase / heading / label removals; each one phrase or one comment. Mirrors the SC6-M1 pattern from mwpr-4-1 iteration 2. |
| M2 (subgraph restructure) | Inline fix | 1 (diagram) | Single subgraph collapse: lift `IS_RETRY` + `SCAN_PHASE` into `task_selection`, drop `GO_SEQUENTIAL` node, rewrite the two outbound edges (`IS_RETRY -->|Yes| LOAD_TASK_IDX` and `SCAN_PHASE --> LOAD_TASK_IDX`), drop `GO_SEQUENTIAL` from the `class … action` assignment. No structural simplification of the existing pipeline subgraph. |
| L1 (convention clarification) | Inline fix | 1 (`tasks/index.yaml`) | Add a one-line `convention:` field under `meta.deviation_tracking`. No counter change. |
| R1-R5 (template catalogue) | Inline fix | 2 templates (`praxis-route-update.md` + `skill-implementation.md`) | Five additions to two existing templates: three subsections added to `praxis-route-update.md` (Cold-Read Pre-Flight, Static Context File Strategy, Cut-List Discipline for Mermaid Diagrams) and three subsections added to `skill-implementation.md` (Static Context File Strategy, Variant: delete-md-then-edit-index, Substring-match classification). All are additions; no existing template prose was rewritten. |

Path chosen: **inline fix** for all three layers.

---

## Findings Addressed

### Layer 1 — Code Fixes (Decision 1, REQUEST_CHANGES)

| Severity | ID | Description | Status |
|---|---|---|---|
| Medium | M1 | Six vestigial "Sequential" qualifiers across SKILL.md and diagram | **Fixed** — all six edits applied. |
| Medium | M2 | `exec_mode` no-op decision subgraph (every branch lands at `GO_SEQUENTIAL`) | **Fixed** — Option (a) chosen: collapsed `exec_mode` into `task_selection` (renamed to "Retry Check + Phase Scan"); `IS_RETRY` and `SCAN_PHASE` now live inside `task_selection`; `GO_SEQUENTIAL` node fully removed; the two outbound edges rewritten as `IS_RETRY -->|Yes| LOAD_TASK_IDX` and `SCAN_PHASE --> LOAD_TASK_IDX`. |
| Low | L1 | Deviation-tracking convention ambiguity (`tasks/index.yaml` shows `mwpr-4-1` with `deviations: []` while session-007 narrates iteration deviations) | **Fixed** — added a `convention:` field under `meta.deviation_tracking` clarifying that only plan-level deviations surviving into the final task state count toward the running counters; iteration scope-revision deviations resolved within the same task are session-narrative-only. |
| Low | L2 | Cosmetic complexity narrative (session-007 "actual: 2 iterations" vs unchanged `complexity: 1hr`) | **Skipped per Decision 1** (cosmetic only; praxis convention is to keep estimated complexity stable). |

#### M1 — Edit detail (six edits, two files)

| Sub-edit | File | Line (pre-fix) | Before | After |
|---|---|---|---|---|
| M1.1 | `.frameworks/praxis/routes/work-next/SKILL.md` | 130 | `override the normal sequential flow (see Control Flow below)` | `override the normal flow (see Control Flow below)` |
| M1.2 | `.frameworks/praxis/routes/work-next/SKILL.md` | 200 | `After all pipeline steps complete successfully (sequential mode):` | `After all pipeline steps complete successfully:` |
| M1.3 | `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 22 | `…through task selection, sequential pipeline dispatch, to continuation logic.` | `…through task selection, pipeline dispatch, to continuation logic.` |
| M1.4 | `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 76 (pre-restructure) | `GO_SEQUENTIAL["Enter sequential mode"]` | Node fully removed (absorbed by M2 restructure — Option (a) drops the node entirely). |
| M1.5 | `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 86-87 | `%% ── Sequential Pipeline ──` + `subgraph seq_pipeline ["Sequential Pipeline Execution"]` | `%% ── Pipeline Execution ──` + `subgraph seq_pipeline ["Pipeline Execution"]` |
| M1.6 | `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 130-131 | `%% ── Sequential Task Completion ──` + `subgraph seq_complete ["Sequential Task Completion"]` | `%% ── Task Completion ──` + `subgraph seq_complete ["Task Completion"]` |

#### M2 — Restructure detail (Option (a) chosen)

**Option choice rationale**: Option (a) — collapse `exec_mode` into `task_selection` — is the cleaner structural simplification:

- The `exec_mode` subgraph's only outbound termination was `GO_SEQUENTIAL`, which itself is a vestigial label (line 76, M1.4). Removing the node entirely is the natural extension of M1.4.
- Option (b) would have reshaped `exec_mode` to "show what the phase scan actually does post-parallel-mode" — but `SCAN_PHASE` is already a one-node decision with no downstream branching (it scans, but the scan result does not produce different graph paths). Reshaping it to expose more internal mechanics would inflate the diagram for marginal cold-read benefit.
- Option (a) reduces subgraph count from 7 → 6 (closer to the 5-subgraph "natural" boundary of session-start / task-selection / pipeline-execution / task-completion / continuation-logic) without losing decision detail. The `IS_RETRY` decision is preserved verbatim, just hosted in `task_selection`.

**Applied edits**:

1. Rename `task_selection` from `"Task Priority Evaluation"` to `"Retry Check + Phase Scan"` (subgraph title reflects the combined scope post-merger).
2. Move `IS_RETRY{...}` and `SCAN_PHASE[...]` node declarations from `exec_mode` into `task_selection` (added immediately after `DEPS_UNMET`).
3. Move the three flows into the renamed subgraph:
   - `USE_NEXT_TASK --> IS_RETRY`
   - `PICK_RETRY --> IS_RETRY`
   - `PICK_PENDING --> IS_RETRY`
   - `IS_RETRY -->|No| SCAN_PHASE`
4. Delete the `exec_mode` subgraph declaration, its `end` keyword, the `GO_SEQUENTIAL` node, and the `IS_RETRY -->|Yes| GO_SEQUENTIAL` + `SCAN_PHASE --> GO_SEQUENTIAL` edges.
5. Replace `GO_SEQUENTIAL --> LOAD_TASK_IDX` with two direct edges: `IS_RETRY -->|Yes| LOAD_TASK_IDX` and `SCAN_PHASE --> LOAD_TASK_IDX`.
6. Update the comment header from `%% ── Execution Mode Decision ──` (deleted entirely) and adjust adjacent narrative comment (the `%% ── Task Priority Evaluation ──` comment renamed to `%% ── Task Priority Evaluation + Phase Scan ──`).
7. Remove `GO_SEQUENTIAL` from the `class … action` assignment line 175 → line 166 post-fix.

Net result: `exec_mode` subgraph fully gone; `IS_RETRY` decision logic preserved verbatim within `task_selection`; `GO_SEQUENTIAL` orphan-label fully gone; subgraph/end parity becomes 6/6.

#### L1 — Edit detail

- **File**: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`
- **Section**: `meta.deviation_tracking`
- **Edit**: added a single new `convention:` field under the existing block, explaining which deviations count for the running counters (`current_count`, `tasks_with_deviations`). The clarification: "Only plan-level deviations that survive into the final task state count toward current_count / tasks_with_deviations. Iteration-scope-revision deviations resolved within the same task (e.g., mwpr-4-1's iter-1 → iter-2 scope adjustments) are recorded in the session narrative for audit but do not increment the running counters." No counter values changed.

---

### Layer 2 — Lesson Index Edits (Decision 2, APPROVE NO CHANGES)

**No lesson changes** — Decision 2 was clean. `lessons/index.yaml` carries `total_lessons: 46` with 46 entries; not edited.

---

### Layer 3 — Template Catalogue Updates (Decision 3, APPROVE ALL 5)

| Rec | Template(s) edited | Subsection added | Status |
|---|---|---|---|
| R1 | `.context/praxis/templates/generator/praxis-route-update.md` | "Cold-Read Pre-Flight" (inserted between "Sections-To-TOUCH and Sections-NOT-To-TOUCH" and "Predecessor Output Runtime-Read") | **Applied** — carries the (a)/(b)/(c) hit-classification framing verbatim from the review report's Recommendation 1. Names mwpr-4-1 SC6-M1/SC6-M2 + Phase 4 review M1+M2 as origin. |
| R2 | `.context/praxis/templates/generator/praxis-route-update.md` AND `.context/praxis/templates/generator/skill-implementation.md` | "Static Context File Strategy" | **Applied** — both templates carry the same two-file pattern (scope discipline file + verbatim anchors file). Cites mwpr-4-1 (`sections-to-touch.md` + `cut-list.md`) and mwpr-4-2 (`predecessor-output.md` + `lesson-deletion-checklist.md`) as canonical examples. |
| R3 | `.context/praxis/templates/generator/skill-implementation.md` | "Variant: delete-md-then-edit-index (lesson deletion)" | **Applied** — describes the inverse direction with identical two-step discipline, plus the reverse-order-within-index.yaml sub-edit pattern (highest-line entry first, line-1 decrement last). Names mwpr-4-2 as origin. |
| R4 | `.context/praxis/templates/generator/skill-implementation.md` (co-located with R3 per human-decision's "or consolidated under skill-implementation.md per R3 landing") | "Substring-match classification (cross-grep sanity gate)" | **Applied** — clarifies that variant-suffix substring hits (`<deleted-id>-<suffix>`) in retained lesson detail files are expected Archive hits, not Live references. Names mwpr-4-2's two cross-grep hits as origin. |
| R5 | `.context/praxis/templates/generator/praxis-route-update.md` | "Cut-List Discipline for Mermaid Diagrams" | **Applied** — requires a per-identifier "subgraph source" annotation for class-assignment delete entries; identifiers from NOT-to-touch subgraphs must NOT be removed even if they appear in the canonical delete list. Names mwpr-4-1's D9b `MARK_FAILED` / `JUMP_BACK` / `GO_PARALLEL` round-trip as origin. |

R4 routing decision: the human-decision verdict says "Add … to `.context/praxis/templates/generator/lesson-deletion-checklist.md` (or consolidated under skill-implementation.md per R3 landing)". The `lesson-deletion-checklist.md` template does not exist as a generator template — it has only ever existed as a static context file in mwpr-4-2's task folder. R3 landed in `skill-implementation.md` per the decision; R4 therefore consolidated alongside R3 in `skill-implementation.md`, immediately after R3's subsection.

`composition-diagram.md` was NOT updated — all five recommendations are subsection additions to existing registered templates, not new template files. The catalogue registry entries remain accurate.

---

## Re-Verification Results

The 15 verification commands from the review prompt's Focus Area 2, re-run post-fix:

| # | Check | Pre-fix (from review) | Post-fix | Status |
|---|---|---|---|---|
| 1 | SKILL.md line count | 313 | 313 | PASS (target ~330 ±50; ≤ original; no growth) |
| 2 | Diagram line count | 183 | 174 (−9 from M2 collapse) | PASS (target ~200 ±30) |
| 3 | SKILL.md parallel-grep (`rg -c 'parallel\|worktree\|wt-\|praxis/task-'`) | 4 hits (shell command literals, NOT-to-touch) | 4 hits (lines 108, 213, 223, 231 — all `<main-worktree-path>` literals in Rogue-commit recovery section) | PASS-with-caveat (same NOT-to-touch as iteration 2) |
| 4 | Diagram parallel-grep (`rg -c 'parallel\|worktree\|wt-\|WAS_PARALLEL'`) | 3 hits (changelog narrative, NOT-to-touch) | 3 hits (lines 11, 15, 17 — frontmatter changelog) | PASS-with-caveat |
| 5 | Diagram orphan-identifier grep (`GO_PARALLEL\|COUNT_ELIGIBLE\|WAS_PARALLEL\|RECHECK_PHASE\|NEW_BATCH\|GO_SEQUENTIAL`) | 0 hits in body | 1 hit at line 11 (frontmatter changelog narrative `WAS_PARALLEL`); 0 hits in the Mermaid body. `GO_SEQUENTIAL` now fully absent. | PASS (body clean; frontmatter is NOT-to-touch) |
| 6 | Rule renumber (Rule 5 absent, Rule 4 present) | Rule 4 at line 277 | Rule 4 at line 277 | PASS |
| 7 | Lesson file `parallel-mode-debt.md` deleted | absent | absent | PASS |
| 8 | Lesson file `worktree-test-sync.md` deleted | absent | absent | PASS |
| 9 | `total_lessons: 46` (`rg -n '^total_lessons: 46$'`) | 1 match line 1 | 1 match line 1 | PASS |
| 10 | `^  - id:` entry count = 46 | 46 | 46 | PASS (matches `total_lessons`) |
| 11 | Lessons-compliance `parallel-mode-debt` removed | 0 matches | 0 matches | PASS |
| 12 | Lessons-compliance `fixture-isolation-for-round-trip-tests` present | 4 matches | 4 matches | PASS |
| 13 | Cross-grep over `.frameworks/` + `.context/praxis/lessons/` for `parallel-mode-debt\|worktree-test-sync` | 2 hits (substring matches on variant names, Archive) | 2 hits (`agent-git-discipline.md:31`, `handoff-runtime-read.md:23`) | PASS-with-caveat (Archive per substring-match classification, now codified in R4) |
| 14 | Mermaid subgraph/end parity | 7/7 | 6/6 (M2 collapsed `exec_mode`) | PASS (parity preserved at the new lower count) |
| 15 | Mermaid edge-target cross-reference | No dangling, `GO_PARALLEL` + `COUNT_ELIGIBLE` absent | No dangling; `GO_PARALLEL`, `COUNT_ELIGIBLE`, `WAS_PARALLEL`, `GO_SEQUENTIAL`, `exec_mode` all fully absent from the Mermaid body | PASS |

**Diagram coherence checks (additional, after M2 restructure)**:

- Subgraph count: 6 (`session_start`, `task_selection`, `seq_pipeline`, `step_loop`, `seq_complete`, `continuation`).
- `end` keyword count: 6.
- Edge spot-checks for the M2 surgery surface:
  - `IS_RETRY -->|Yes| LOAD_TASK_IDX` — declared at line 118; both nodes declared (`IS_RETRY` at line 52 inside `task_selection`, `LOAD_TASK_IDX` at line 79 inside `seq_pipeline`).
  - `SCAN_PHASE --> LOAD_TASK_IDX` — declared at line 119; both nodes declared.
  - `USE_NEXT_TASK --> IS_RETRY` — declared at line 65 inside `task_selection`; both nodes declared.
  - `PICK_RETRY --> IS_RETRY` — declared at line 66 inside `task_selection`; both nodes declared.
  - `PICK_PENDING --> IS_RETRY` — declared at line 67 inside `task_selection`; both nodes declared.
  - `IS_RETRY -->|No| SCAN_PHASE` — declared at line 68 inside `task_selection`; both nodes declared.
- `class … action` assignment (line 166 post-fix): no `GO_SEQUENTIAL` in the identifier list; all remaining identifiers (READ_TASKS, USE_NEXT_TASK, PICK_RETRY, SHOW_BLOCKED, PICK_PENDING, REPORT_DONE, DEPS_UNMET, SCAN_PHASE, LOAD_TASK_IDX, SEQ_NARRATE, SKIP_STEP, COLLECT_STATIC, RESOLVE_DYNAMIC, RESOLVE_MODEL, LAUNCH_AGENT, VERIFY_HANDOFF, INC_FAILURE, MARK_FAILED, JUMP_BACK, DOC_UPDATES, SEQ_COMMIT, DISPLAY_RESULT) are declared.

**Cold-read confirmation post-fix**:

- `rg 'sequential|parallel|Sequential|Parallel' .frameworks/praxis/routes/work-next/SKILL.md` → **0 matches** (parallel mode undetectable in SKILL.md).
- `rg 'sequential|parallel|Sequential|Parallel' .frameworks/praxis/diagrams/orchestrator-control-flow.md` → 3 matches, all on lines 11, 15, 17 (NOT-to-touch frontmatter changelog narratives). In-Mermaid-body: 0 hits.

Cold-read pass on the full Phase 4 surface.

---

## Validation

| Check | Status | Notes |
|---|---|---|
| Type-check (`npm run type-check`) | PASS | `tsc -b --noEmit` exit 0; no diagnostics. Defence-in-depth — phase touches no TS. |
| Lint (`npm run lint`) | PASS | `eslint .` exit 0; no diagnostics. |
| Tests | NOT-APPLICABLE | Phase 4 surface is markdown + YAML only; no test surface. |
| Build | NOT-APPLICABLE | Same — none of the touched files are in any build pipeline. |

---

## Scope Containment

Files modified by this review-fix step:

- `.frameworks/praxis/routes/work-next/SKILL.md` (M1.1 line 130, M1.2 line 200 — two surgical edits).
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md` (M1.3 line 22, M2 restructure absorbing M1.4 line 76, M1.5 lines 86-87, M1.6 lines 130-131).
- `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml` (L1 — added `convention:` field under `meta.deviation_tracking`).
- `.context/praxis/templates/generator/praxis-route-update.md` (R1, R2, R5 — three subsections added).
- `.context/praxis/templates/generator/skill-implementation.md` (R2, R3, R4 — three subsections added).

No files outside Phase 4's surface were touched. Specifically:

- No edits to `./scripts/worktrees/` (Phase 2 frozen). Confirmed.
- No edits to `MEMORY.md` (Phase 5 owned). Confirmed.
- No edits to `composition-diagram.md` (no new template files added — all R1-R5 are subsection additions to existing registered templates).
- No edits to `spec.md` (L1 chose `tasks/index.yaml` over `spec.md` for the convention clarification — the running counters live in `tasks/index.yaml` so the convention clarification is closer to its referent).
- No edits to `lessons/index.yaml` or any lesson detail file (Decision 2 was clean).
- No edits to the review report at `reviews/phase-4-review.md` (historical record preserved).
- No `git add` / `git commit` / state-changing git command run — orchestrator handles commit after documentation step.

---

## Re-Review Recommended

**False** (re-review not needed).

Rationale: The mechanical surface is now clean on all 15 verification commands plus the additional diagram-coherence spot-checks for the M2 surgery. Cold-read on `SKILL.md` returns zero hits for sequential/parallel terms; cold-read on the diagram returns only the three NOT-to-touch frontmatter narratives. Type-check and lint both pass. The five template catalogue updates are pure additions (no rewrites of existing template prose), so the risk surface for template-evaluator regressions is bounded to the new subsections themselves — none of which carry behavioural prescriptions that would change downstream task execution. L1 is a convention clarification, not a counter change.

The review report's REQUEST_CHANGES rationale specifically named the iteration-2 acceptance gate's selective-sweep failure mode: it verified two specific surfaces but did not generalise to the rest of the file. The remediation applied here is the generalising sweep — six surgical edits + one subgraph collapse — exactly the "targeted scope-revision pass equivalent to iteration 2's" the report's recommendation called for. Cold-read post-fix confirms the pattern fully cleared.

---

## Handoff Data

```yaml
findings_fixed:
  - id: M1
    severity: Medium
    files:
      - .frameworks/praxis/routes/work-next/SKILL.md
      - .frameworks/praxis/diagrams/orchestrator-control-flow.md
    edits: 6
    status: Fixed
  - id: M2
    severity: Medium
    file: .frameworks/praxis/diagrams/orchestrator-control-flow.md
    restructure_option: a
    rationale: "Cleaner structural simplification — exec_mode subgraph collapsed into task_selection (renamed 'Retry Check + Phase Scan'); GO_SEQUENTIAL node fully removed; no information lost."
    status: Fixed
  - id: L1
    severity: Low
    file: .context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml
    edit: "Added meta.deviation_tracking.convention field clarifying which deviations count for the running counters"
    status: Fixed
findings_skipped:
  - id: L2
    severity: Low
    reason: "Decision 1 verdict was SKIP (cosmetic only; praxis convention is to keep estimated complexity stable as a forecasting record)."
findings_deferred: []
lesson_changes_applied: []
template_changes_applied:
  - rec: R1
    template: .context/praxis/templates/generator/praxis-route-update.md
    subsection: "Cold-Read Pre-Flight"
    priority: medium
  - rec: R2
    templates:
      - .context/praxis/templates/generator/praxis-route-update.md
      - .context/praxis/templates/generator/skill-implementation.md
    subsection: "Static Context File Strategy"
    priority: low
  - rec: R3
    template: .context/praxis/templates/generator/skill-implementation.md
    subsection: "Variant: delete-md-then-edit-index (lesson deletion)"
    priority: low
  - rec: R4
    template: .context/praxis/templates/generator/skill-implementation.md
    subsection: "Substring-match classification (cross-grep sanity gate)"
    priority: low
    routing_note: "human-decision named lesson-deletion-checklist.md (not present as a generator template) OR skill-implementation.md per R3 landing. R4 consolidated under skill-implementation.md alongside R3."
  - rec: R5
    template: .context/praxis/templates/generator/praxis-route-update.md
    subsection: "Cut-List Discipline for Mermaid Diagrams"
    priority: low
composition_diagram_updated: false
composition_diagram_reason: "All five recommendations are subsection additions to existing registered templates; no new template files added; registry entries remain accurate."
validation:
  type_check: PASS
  lint: PASS
  tests: NOT-APPLICABLE
  build: NOT-APPLICABLE
re_review_recommended: false
re_review_rationale: "All 15 verification commands re-pass post-fix; cold-read on SKILL.md returns 0 hits for sequential/parallel terms; cold-read on diagram returns only NOT-to-touch frontmatter narratives; Mermaid subgraph/end parity 6/6; type-check + lint clean. Template updates are pure additions, not rewrites — bounded risk surface."
files_modified:
  - .frameworks/praxis/routes/work-next/SKILL.md
  - .frameworks/praxis/diagrams/orchestrator-control-flow.md
  - .context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml
  - .context/praxis/templates/generator/praxis-route-update.md
  - .context/praxis/templates/generator/skill-implementation.md
files_outside_scope_touched: []
git_state_changes: none
next_step: documentation (orchestrator-driven; this step's fix is ready to be folded into the phase-review commit)
```
