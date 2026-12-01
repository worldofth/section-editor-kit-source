# Review Result: ifm-7.7-review (iteration 1)

## Summary

Phase 7.7 review complete. All three implementation tasks (ifm-7.7-1,
ifm-7.7-2, ifm-7.7-3) close cleanly with disciplined application of the
three-outcome diagnostic framework (T-rec-1 promoted in ifm-7.6-review),
refactors-replace cross-task contract-shift extension, portal-container
three-part contract, and live-user-reproduction discipline. The phase
contributes 0 budget-counted deviations.

The full review report is saved to:

```
.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-7.7-review.md
```

It follows the three-section spine (Code Findings / Lesson Recommendations
/ Template Catalogue Recommendations) and appends five phase-specific
appendices (Refactor Cleanup Verdict / Three-Outcome Diagnostic Audit /
ifm-7.7-3 Triage Verdict / Live Regression Fixture Intactness / Deviation
Budget Reconciliation) AFTER Section 3 and BEFORE the Recommendation.

## Verdict: APPROVE

All validation gates green; all three architectural-discipline audits
clean; one Medium finding (non-blocking, documentation-grade); two Low
findings (documentation nits).

## Validation Results (re-confirmed by reviewer)

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | tsc -b --noEmit clean |
| `npm run lint` | PASS | eslint . clean |
| `npm run test` | PASS | 1964/1964 across 123 test files |
| `npm run build` | PASS | premium bundle clean; massMigrationAdmin-Yy5cHByw.js at 36.64 kB |
| PHP tests (per ifm-7.7-2 evaluator) | PASS | free 416/416 + premium 239/239 = 655/655 (with new regression test) |
| Playwright (per ifm-7.7-1 evaluator) | PASS | 31/31 spot-check-premium; Test 10 (content-type scope) passed |
| Agent-browser (ifm-7.7-2) | PASS | Live premium site: 5 pending change(s) for content-type:main |

## Section 1 — Code Findings

### Critical / High

None.

### Medium

- **M1: Stale `SectionHandleSelect` error-message string in
  `tests/e2e/premium/migrations-recursive-descent.spec.ts:98`** — the
  inline-copied `selectSectionHandle` helper's error message still reads
  "SectionHandleSelect is in empty state (no sections indexed)" while the
  component class no longer exists. Diagnostic-string-only (no functional
  consequence), but per `cross-spec-test-helper-duplication-silent-drift`
  (weight 4) the divergence is exactly the named hazard. Recommendation:
  one-line edit OR defer to the cross-spec helper extraction follow-up
  already flagged in ifm-7.6-review M1.

### Low

- **L1: Dead-text comment in `src/admin/mass-migration/ScopeHandleSelect.tsx`
  lines 188-192** — references a non-existent `resetFetch` alternative
  from an earlier draft. One-line edit; not blocking.
- **L2: Lesson misattribution in
  `src/admin/mass-migration/MassMigrationPage.tsx` lines 425-427** — cites
  `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) for
  the `key={scopeType}` pattern, but the relevant constraint is the ESLint
  `react-hooks/set-state-in-effect` rule, not the lesson cited. One-line
  edit; not blocking.

### Process Observations

- **Common friction**: evaluator prompt path indirection
  (`prompts/<step>.md` vs `<step>/prompt.md`) — three consecutive evaluator
  reflections cite this. Docker preflight needs to document `make up
  SITE=free` alongside `SITE=premium` — Playwright globalSetup requires
  BOTH sites. `docker exec` sandbox denial blocks `--testdox` discovery —
  fallback to grep + suite-count cross-reference is sound.
- **Effective patterns**: inline pre-flight greps in the generator prompt
  (R3 fix-cycle paid off); the no-op outcome explicitly framed as
  legitimate (ifm-7.7-3); the `## Outcome decision: A/B/C` heading as a
  structural-contract anchor read by the evaluator by name; working-tree
  user-repro preservation as the live fixture.

## Section 2 — Lesson Recommendations

Prescribed-vs-applied analysis: clean match across all three tasks. ifm-
7.7-2's prescribed-but-not-exercised lessons (cross-source-schema-parity,
section-callsites-must-mirror-reconciliations-recursive-descent) were
correctly NOT exercised because Outcome A was PHP-only post-enumeration
gap; this is a valid outcome.

### Suggested Actions

1. **Promote `architectural-question.md` from static-context (T-rec-1) to a
   praxis lesson** — three consecutive successful applications (ifm-7.6-3,
   ifm-7.7-1, ifm-7.7-2). Proposed lesson id:
   `three-outcome-diagnostic-framework`, weight 4, category process.

2. **Promote `regression-target.md`'s explicit no-op legitimacy framing**
   — fold into `out-of-scope-validation` (weight 5) as a sub-clause OR
   stand alone as `regression-not-reproducible-is-a-valid-outcome`. Defer
   to a small create-lesson task.

3. **Bump `refactors-replace` weight from 3 to 4** — three consecutive
   successful cross-task contract-shift applications (ifm-6-review M1/M2
   birthed it; ifm-7-1 Single-Apply scaffold removal; ifm-7.7-1
   SectionHandleSelect generalisation). Weight increment per the
   lesson-evolution heuristic.

4. **Re-affirm `live-user-reproductions-belong-to-agent-browser-not-
   playwright`** — Phase 7.5 birthed it; ifm-7.7-2 applied it cleanly. No
   weight change needed.

5. **No new lessons recommended beyond #1 and #2** — Phase 7.7's three
   tasks did not surface a genuinely new pattern absent from the existing
   corpus.

## Section 3 — Template Catalogue Recommendations

Task design assessment: all three Phase 7.7 task-creation prompts are
excellent. The architectural-question framework + refactor-discipline
static-context (ifm-7.7-1), the diagnostic-first three-outcome shape
(ifm-7.7-2), and the explicit-no-op-legitimacy framing (ifm-7.7-3) all
produced clean iterations. The deliberate php-test omission as a
decision-surfacer (ifm-7.7-1) worked exactly as designed.

### Specific Recommendations

1. **Medium**: Document the dual-recording requirement explicitly in
   `templates/generator/architectural-question.md` — outcome MUST appear
   BOTH as `## Outcome decision: A/B/C` heading AND as `deviations[0]`
   with `pre_approved: true, budget_counted: false`.

2. **Low**: Add "make up SITE=free" to the evaluator-prompt template's
   Docker preflight section.

3. **Low**: Align the prompt-path indirection (`prompts/<step>.md` vs
   `<step>/prompt.md`).

4. **Medium**: Generalise `templates/generator/refactor-discipline.md`'s
   four-sweep checklist beyond `SectionHandleSelect`-specific examples
   ([OldSymbolName] placeholder + N=3 examples table). Three consecutive
   applications justify the abstraction.

## Phase 7.7-Specific Appendices (Summary)

### Appendix A — Refactor Cleanup Verdict (ifm-7.7-1)

CLEAN with one Medium finding (M1 above). Four-sweep audit re-run
independently: 0 living callers / imports / dist references. Portal-
container three-part contract intact. Architectural-decision (Outcome C)
correctly recorded and implemented.

### Appendix B — Three-Outcome Diagnostic Audit (ifm-7.7-2)

CLEAN. Diagnostic-protocol discipline followed exactly. Outcome A selected
with concrete evidence; rejected outcomes named with rationale; fix scope
EXACTLY matches chosen outcome (PHP-only); cross-source parity correctly
NOT applied; live-user-reproduction discipline honoured (agent-browser,
not Playwright); working-tree `main.yaml` repro preserved.

### Appendix C — ifm-7.7-3 Triage Verdict

CLEAN no-op outcome. Legitimate per `regression-target.md` guidance.
Independent reviewer re-verification: `[&]:border-b` modifier intact at
HEAD, accordion primitive unchanged, regression-guard test passing
(1964/1964 green), multi-instance coverage via component-level assertion,
scope contained (only handoff index file in diff).

### Appendix D — Live Regression Fixture Intactness

INTACT. `main.yaml` working-tree changes (handle rename + delete
migration) preserved. Phase 7.5 / 7.6 fixtures (`header-5.yaml`, posts
222/224) untouched by Phase 7.7 implementation tasks.

### Appendix E — Deviation Budget Reconciliation

0 budget-counted deviations across three tasks. Expected at 3-per-10
rate: ~1. Observed: 0. The architectural-question framework's
`pre_approved: true, budget_counted: false` convention is correctly
preventing outcome decisions from polluting the budget signal.

## Recommendation: APPROVE

Phase 7.7 is ready to close. All validation gates green; all three
architectural-discipline audits clean; the one Medium finding is non-
blocking documentation work; the two Low findings are one-line nits.

After human-decision step processes the three section gates (Code
Findings / Lessons / Templates), proceed to documentation step to record
the review session. The next phase action is **ifm-final-2** (redo
active → completed move after Phase 7.7 closes).

## Findings Index (for human-decision step convenience)

### Section 1 decisions (Code Findings)

- **M1** (stale SectionHandleSelect error string in
  `migrations-recursive-descent.spec.ts:98`) — recommend ACCEPT-with-fix
  as a one-line follow-up edit, OR DEFER to the cross-spec helper
  extraction follow-up (ifm-7.6-review M1 T-rec route).
- **L1** (dead-text in `ScopeHandleSelect.tsx:188-192`) — recommend
  DEFER (one-line cosmetic nit).
- **L2** (lesson misattribution in `MassMigrationPage.tsx:425-427`) —
  recommend DEFER (one-line cosmetic nit).

### Section 2 decisions (Lessons)

- Suggestion 1 (promote `three-outcome-diagnostic-framework` lesson) —
  recommend ACCEPT; create a small create-lesson task post-Phase 7.7
  closure.
- Suggestion 2 (promote no-op-legitimacy framing) — recommend ACCEPT or
  DEFER; small create-lesson task.
- Suggestion 3 (bump `refactors-replace` weight 3 → 4) — recommend
  ACCEPT; lessons/index.yaml + lessons/refactors-replace.md tiny edit.
- Suggestion 4-5 (re-affirmations / no-new-lessons) — informational only.

### Section 3 decisions (Templates)

- Recommendation 1 (dual-recording in architectural-question.md) —
  recommend ACCEPT; modest template edit.
- Recommendation 2 (Docker preflight free-site note) — recommend ACCEPT;
  one-line edit.
- Recommendation 3 (prompt-path indirection alignment) — recommend
  TRACK as a praxis follow-up (probably out-of-scope for ifm-7.7-review).
- Recommendation 4 (generalise refactor-discipline.md four-sweep
  checklist) — recommend ACCEPT; modest template edit.
