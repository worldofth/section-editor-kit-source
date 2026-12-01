# Documentation Result — dvr-4-1

## Session Information

**Session file**: `.context/praxis/specs/docs-voice-remediation/progress/session-014.md`

**Session number**: 14

**Session timestamp**: 2026-09-18T16:30:00Z

## Task Status

**Task ID**: dvr-4-1

**Task title**: Add vitest em-dash + banned-term detection gate across content and generated trees

**Status transition**: pending → passed

**Complexity**: 2hr (estimate met; no over/under)

## Commit Message

```
[dvr-4-1]: test - Add em-dash and banned-term detection gate

Added docs-site/src/lib/__checks__/no-emdash.test.ts, a vitest module
auto-discovered by `docs-test` that implements two mechanical voice gates.
The module asserts zero U+2014 (em dash) across docs-site/src/content/docs/**
(nested) and src/lib/field-reference/_generated/** (flat), plus zero
unallowlisted hits of four banned terms (solution, component, page builder,
content type) across the same dual-tree scope.

The em-dash gate uses U+2014-specific Unicode escape to avoid false-positives
on ASCII hyphens, en dashes, or minus signs. The banned-term gate uses
word-boundary patterns and a precise per-(file, line, term) allowlist for two
genuine FieldRenderer code-surface references per A5 exemption.

Planted-violation mutation test confirmed the gate has teeth: it went red on
a planted violation, green after removal. All three validation gates passed:
docs-test (99 tests), docs-type-check (0 errors), docs-build (32 pages).
Spec assumption A2 (allowlist keeps the gate low-false-positive) validated
at runtime with no tuning needed.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Task Status Intent

The orchestrator's task_status_intent for this task was:

```yaml
status: passed
failure_count: 0
reason: ""
```

This was honoured — the task completed with all validation gates green and no failures recorded.

## Deviations Recorded

Three deviations were recorded in the task index (`.context/praxis/specs/docs-voice-remediation/tasks/index.yaml`):

1. **Self-trip near-miss, caught and fixed pre-verification**
   - Type: `implementation_approach`
   - Status: pre_approved: true, budget_counted: false
   - Description: The first Write of the module accidentally pasted the literal em-dash glyph twice (once in a doc-comment, once in the regex). Caught by running the self-sweep command immediately after Write, before running any test. Fixed by rewriting both sites to the `—` escape form. This is the exact dvr-2-1 deviation class the prompt warned about; the three-step discipline (write → self-sweep → test) prevents subtle bugs where the detection pattern itself carries the violation.

2. **No line-number/marker drift in static-context files**
   - Type: `implementation_approach`
   - Status: pre_approved: true, budget_counted: false
   - Description: All five Step-1 sources (smoke.test.ts, check-field-reference.mjs, generate.mjs, generate.test.ts, package.json) matched the prompt's description using string-marker location per handoff-runtime-read.

3. **No allowlist tuning needed; spec assumption A2 validated**
   - Type: `implementation_approach`
   - Status: pre_approved: false, budget_counted: false
   - Description: The pre-solved allowlist (two files / three occurrences, word-boundary patterns, no plain-phrase hits) validated against the live tree with zero false positives, zero false negatives. This confirms spec assumption A2 (small allowlist keeps gate low-false-positive) held without adjustment. Not budget-counted because this is a successful assumption validation, not a runtime divergence from the planned approach.

**Meta-level deviation tracking**: No deviations were budget-counted (all three have budget_counted: false). The meta.deviation_tracking.current_count remains at 13; tasks_with_deviations is unchanged. Per the template, pre-approved planner divergences and assumption-validation findings are descriptive audit trail, not budget-counted runtime divergences.

## Assumption Validation Log Audit

The docs-voice-remediation spec has an Assumption Validation Log (`.context/praxis/specs/docs-voice-remediation/spec.md` lines 82–90).

**A2 — "A small allowlist keeps the banned-term gate low-false-positive"** was the only row exercised by this phase. The row was updated from Pending to Confirmed:

- **Validated When**: Phase 4 (dvr-4-1)
- **Validation Method**: The pre-solved allowlist (two files / three occurrences of `component`, word-boundary patterns for `solution`/`component`, no plain-phrase hits for `page builder`/`content type`) was validated against the live dual-tree (src/content + _generated) at gate implementation. Zero false positives, zero false negatives across the full test suite. The allowlist is precise, per-line-keyed via `(file, line, term)` matching, and verified sound in both directions: under-suppression (word boundaries exclude `resolution` and plural `components` without allowlist entries) and over-suppression (allowlist check prevents future violations on unlisted lines).
- **Outcome**: The pre-solved allowlist kept the banned-term gate low-false-positive across both content and generated trees. Word-boundary patterns and per-line-keyed exemptions validated the allowlist-budget design; zero adjustment needed at runtime confirms the initial analysis was sound.

**A1, A3, A4, A5** were not exercised by this phase (they were closed or exercised in earlier phases). Their recorded statuses remain untouched.

## Diagram Evaluation

The task's `diagrams` array is empty. No diagram evaluation was performed.

## Lessons Applied

The session file documents four load-bearing lessons applied during the implementation:

1. **`handoff-runtime-read`** (weight 5) — Read all Step-1 sources live at session start. Located generate.test.ts's em-dash matcher by string content and copied the exact `—` escape form.

2. **`test-failures-never-out-of-scope`** (weight 5) — Ran all three validation gates to completion and confirmed green. Proved docs-type-check genuinely type-checks the new file via a deliberate temporary type error.

3. **`spec-assumption-verification`** (weight 3) — Re-verified the four banned terms are still on the live rulebook and re-verified the pre-solved allowlist count against the live tree before trusting it.

4. **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — The banned-term gate's completeness claim is backed by an inventory-independent per-line regex scan at test-run time, not a frozen inventory. The allowlist is reconciled to exact `(file, line, term)` rows.

## Validations

All in-scope validations passed:

- **docs-test**: 3 test files passed, 99 tests passed (no new token added; gate rides existing `docs-test` token by auto-discovery)
- **docs-type-check**: 0 errors, 0 warnings, 0 hints
- **docs-build**: 32 pages built, exit 0

Root-level validations (type-check, lint, test, build) are marked `not-applicable` per the Isolated Sub-Package Phase Profile — the root suite does not traverse docs-site.

**Mutation test** (independently run by evaluator):
- Baseline: 99 tests passed
- Planted violation: raw UTF-8 U+2014 bytes into `src/content/docs/getting-started/__throwaway__.mdx`
- Result: em-dash gate went red, naming the planted file and line number
- Deletion: removed throwaway file
- Result: tests returned to green, 99 tests passed
- Cleanup: git status confirms no residue

The gate has teeth: it failed on violation, passed on removal, recursion empirically verified.

## Phase Completion

Phase 4 (Detection gate) is now complete with dvr-4-1 passed. dvr-4-review can proceed (depends on dvr-4-1).

No entire phase was marked complete by this task's status change alone — the phase was already at "current_phase: 4" before this task, and this task is within that phase. The phase mark itself does not flip; the next_task was advanced from dvr-4-1 to dvr-4-review, which is also in Phase 4. Phase closure will occur when dvr-4-review is passed.

## Index Updates Summary

- **progress/index.yaml**: Added session 14, incremented total_sessions from 13 to 14, updated last_session from 13 to 14
- **tasks/index.yaml**: Updated dvr-4-1 status from pending to passed, recorded three deviations, updated next_task from dvr-4-1 to dvr-4-review
- **spec.md**: Updated A2 (Assumption Validation Log) from Pending to Confirmed (Phase 4, dvr-4-1)

## Process Quality Notes

- All three validation gates (docs-test, docs-type-check, docs-build) were run and confirmed green by both the generator and the evaluator. No gate-skipping.
- The mutation test was independently performed by the evaluator (not just trusted from the generator handoff).
- The AVL closure for A2 is grounded in explicit evidence from both generator and evaluator (word-boundary patterns, per-line-keyed allowlist, dual-tree coverage verification, under/over-suppression validation).
- The deviation entries were explicit about pre_approved status, budget_counted choice, and rationale — no silent assumptions.
- The self-sweep discipline (rg -n '\x{2014}' <file>) prevented a subtle bug from shipping (literal glyph in regex would have passed its own file's assertions while still carrying the violation).

---

**Documentation step completed**: 2026-09-18T16:30:00Z

**Handoff version**: 1.0
