# Review-Fix Result — far-5-review (Phase 5: Validate init)

**Timestamp**: 2026-04-22T05:00:00Z
**Iteration**: 1
**Path**: inline-fix (no new task creation)
**Verdict**: fixes-applied

## Scope

From `handoffs/human-decision-result-1.md`:
- **Code**: M1 — update `spec.md` assumption A5 (Pending → Validated + outcome paragraph)
- **Lessons**: L1 (`two-pass-acceptance-audit` 1→2), L2 (`three-layered-portability-discipline` 1→2)
- **Templates**: T1 — add Bash path-convention guidance to `templates/evaluator/prompt.md`
- **Explicitly skipped**: T2 (deferred to Phase 8)

## Findings Addressed

| ID | Severity | Status | Notes |
|----|----------|--------|-------|
| M1 | Medium | Fixed | `.claude/specs/frameworks-and-routes/spec.md:71` — A5 row `Current Status: Pending → Validated`; `Outcome` column populated with one-paragraph summary citing Phase B/C (11 dirs + 13 files matching manifest, YAML/JSON parse clean), Phase D (idempotence refusal message + `DIFF CLEAN`), Phase E (wipe-and-regen byte-identical per sha256sum), and Phase F (project-agnostic grep zero functional hits; two angle-bracket placeholder matches in commands.json allowed by portability discipline); noted evaluator passed iteration 1 with generator skipped. |

No Critical, High, or Low findings in scope.

## Deferred Findings

| ID | Severity | Reason |
|----|----------|--------|
| T2 | Template (low prio) | Human-decision gate explicitly deferred to Phase 8. One occurrence (far-5-1) is insufficient evidence for codifying a `templates/evaluator/filesystem-scaffold-assessment.md` entry; Phase 8's end-to-end validation is expected to produce the second occurrence that justifies promotion. |

## Lesson Changes Applied

| ID | Action | Before → After | File |
|----|--------|----------------|------|
| L1 | Weight increment | `two-pass-acceptance-audit`: weight 1 → 2 | `.claude/lessons/index.yaml:187` |
| L2 | Weight increment | `three-layered-portability-discipline`: weight 1 → 2 | `.claude/lessons/index.yaml:193` |

No new lessons created. No deprecations. No summary rewrites. `total_lessons` field unchanged (31).

## Template Catalogue Changes Applied

| ID | Action | File | Composition-Diagram Sync |
|----|--------|------|--------------------------|
| T1 | Content addition (non-breaking clarification) | `.claude/templates/evaluator/prompt.md` — new "Path Conventions in Bash Commands" subsection inserted between "Working Directory" block and "Phase 1: Mechanical Checks" header | Not required — `evaluator/prompt.md` already catalogued at `composition-diagram.md:216`; no files added, renamed, removed, or materially repurposed |

The T1 addition recommends project-relative paths for in-tree operations (once `cd {working-directory}` has been prefixed) and reserves absolute paths for out-of-tree locations. It's evidence-based: the far-5-1 evaluator reflection reported three instances of absolute-vs-relative path switching adding cognitive overhead during the six-phase execution.

## Re-Audit After Fix

Phase 5's output tree (`context/praxis/`) was not modified by this fix pass — the M1 finding targeted assumption-log narration, not the scaffold. Per the review-fix template's "Re-audit after fix" guardrail, the scaffold checks still apply if the tree were touched; since it was not, re-auditing was not required. The scaffold remains at 11 directories + 13 files, all YAML/JSON still parse, and the project-agnostic grep result is unchanged from Phase 5's evaluator run.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` → `tsc -b --noEmit` exit 0 |
| Lint | PASS | `npm run lint` → `eslint .` exit 0 |
| Tests | PASS | 95 test files, 1596 tests passing |
| Build | PASS | `npm run build` completed in 2.26s |
| YAML parse (`lessons/index.yaml`) | PASS | Independently verified via `python3 -c "import yaml; yaml.safe_load(...)"` |
| YAML parse (progress `index.yaml`) | PASS | Session 12 registered cleanly |

No pre-existing validation failures surfaced. All four commands from `.claude/config/commands.json` under the `validation` key ran cleanly. Phase 5 (and this fix) touched no runtime code; clean passes were expected.

## Deviations from Scope

None. All three approved changes (M1, L1, L2, T1) were applied inline. T2 was explicitly skipped per the human-decision gate. No out-of-scope touches. Files modified in this fix pass:

- `.claude/specs/frameworks-and-routes/spec.md` (M1)
- `.claude/lessons/index.yaml` (L1, L2)
- `.claude/templates/evaluator/prompt.md` (T1)
- `.claude/specs/frameworks-and-routes/progress/session-012.md` (new — review-fix progress session)
- `.claude/specs/frameworks-and-routes/progress/index.yaml` (session-012 registration, total_sessions 11 → 12)
- `.claude/specs/frameworks-and-routes/tasks/far-5-review/handoffs/review-fix-result-1.md` (this handoff)

All within the scope-containment boundary declared in `review-fix.md`.

## Next Steps

1. Documentation step runs: writes the `review-fix` documentation session for the full Phase 5 review cycle and updates `tasks/index.yaml` to set far-5-review status to passed.
2. Orchestrator commits the combined changeset (including this handoff, the session, the progress index update, the spec.md A5 update, the lessons catalogue weight increments, and the evaluator prompt T1 addition).
3. Phase 5 review is closed. Proceed to Phase 6 (`far-6-1`): populate `context/praxis/` with CONTEXT-classified content from `.claude/`.

---

```yaml
verdict: fixes-applied
findings_fixed: 1
findings_deferred: 0
lessons_changed: 2
templates_changed: 1
validation_status: all-pass
scope_deviations: none
```
