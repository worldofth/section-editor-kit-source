# Review Result — ftc-8-review (Phase 8)

## Verdict: APPROVE

Phase 8 closed the largest coverage gap in the spec — kitchen-sink absence for 37 in-scope field types across both tiers — without violating any load-bearing disciplines. The full review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-8-review.md`.

---

## Summary of Findings

- **Critical (C)**: 0
- **High (H)**: 0
- **Medium (M)**: 3
- **Low (L)**: 2

### Medium Findings

| # | Description | Disposition |
|---|---|---|
| M1 | Recipe-file schema drift persists in `field-type-yaml-recipes.md` (3 inaccuracies in ftc-8-1) + briefing-inaccuracy in `fixture-instance-registration.md` (uuid vs unique_id in ftc-8-2) | Aspirational improvement; recoverable via `handoff-runtime-read` (weight 5) at runtime; recommend Option (c) — replace static-context restatement with thin pointer to canonical live source. Not a blocker. |
| M2 | Two stale file-path references in ftc-8-2's generator prompt forced `Bash find` discovery loops (FieldRenderer.tsx + kitchen-sink-premium.blade.php) | Bounded prompt-content fix; recommend path-reference verification at task-creation time (R2). Not a blocker. |
| M3 | global.yaml fixture-topology collision (kitchen-sink-premium + `type: global-section` triggers "globals of globals" guard) consumed one full Playwright dispatch cycle to surface | Resolved via iteration-2 Fix 1; recommend `regression-net-chain-pair-and-reachability` (weight 4) sharpening with fixture-topology preflight sub-discipline (Section 2 Action 2). Not a blocker. |

### Low Findings

| # | Description | Disposition |
|---|---|---|
| L1 | `sections_field` and `children_field` ship with empty array values — type-coverage only, not nesting-depth coverage | Defensible per kitchen-sink-as-coverage-not-as-depth discipline; flagged for future spot-check task if regression surfaces |
| L2 | ftc-8-2 Deviation 3 (Chain 4.3 relational IDs = null) is classified `pre_approved: false, budget_counted: false`; borderline — diverges from prompt's explicit "mirror Chain 4" instruction with clear in-handoff justification | Defensible; stricter audit trail would mark as `budget_counted: true, pre_approved: true` |

---

## Phase-Specific Verdicts (Appendices A–E)

| Appendix | Verdict | Highlight |
|---|---|---|
| A — Cross-Task Pattern Consistency | All MATCH (Chain 1 shape, chain-split, helper reuse); zero SILENT-DIVERGE | The "mirror by default" contract worked at intended steady-state |
| B — Kitchen-Sink Coverage Verdict | 37/37 MATCH (27 free + 10 premium); 4 INTENTIONAL-ABSENCE; zero MISS, zero FAIL | The phase closes every in-scope ❌ cell |
| C — Mu-Plugin Extension Audit | All 5 disciplines PASS (env-gate, getenv, no-namespace, function_exists, idempotency) | Discipline-clean |
| D — Reachability-Annotation Audit | All PASS — six structural-gap annotations correctly placed per `out-of-scope-validation` (weight 5) shape | Annotation discipline canonical |
| E — Test-Failures-Never-Out-of-Scope | All PASS — zero `baseline:true` passed through; ftc-8-1 fixed 2 pre-existing in scope; ftc-8-2 resolved 2 in iteration 2 | Discipline honoured |

---

## Mechanical Validation (re-run at review time)

| Check | Status |
|---|---|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test` | PASS (2037 tests / 130 files / 21.22s) |
| `npm run build` | PASS (premium profile built in 2.85s) |
| `npm run lint:config` | PASS (11 + 3 files, 0 failed) |
| `npm run lint:config:field-types` | PASS (29 + 10 files, 0 failed) |

Playwright dispatch results inherited from evaluator handoffs:
- `kitchen-sink-free`: 25 passed, 2 premium-only skips (27,014 ms)
- `kitchen-sink-premium`: 32 passed (42,261 ms; iteration 2)

---

## Lesson + Template Catalogue Recommendations

### Lessons (Section 2)

- **Action 1**: No weight changes recommended. Phase-8 application set well-aligned with current weights.
- **Action 2**: Sharpen `regression-net-chain-pair-and-reachability` (weight 4) with a fixture-topology preflight sub-discipline (covers M3).
- **Action 3**: Author a new lesson `recipe-file-staleness-vs-runtime-read-canonical-source` (weight 3, category process) at next compact-lessons cycle. Frames the prevention pattern (shape-reference-not-shape-duplication) for static-context briefings. Covers M1 and the cross-spec recurrence.

### Templates (Section 3)

- **R1** (priority medium): Add "Static-Context Drift Discipline" sub-section to `templates/generator/playwright-kitchen-sink.md` framing recipe-files as thin pointers, not parallel restatements.
- **R2** (priority medium): (a) Add "Fixture Topology Preflight" sub-discipline to `playwright-kitchen-sink.md` Reachability Check section. (b) At task-creation time, run `git ls-files | rg -F <path>` on every file-path reference in the prompt's Step 1 reading list.
- **R3** (priority low): Extract `playwright-kitchen-sink-with-fixture.md` (two-template combination) and/or `playwright-kitchen-sink-with-mu-plugin.md` (three-template combination) as new catalogue entries codifying the joint-deliverable patterns.

---

## Lesson Prescription Verification

All four shared lessons (ftc-8-1) + all five prescribed lessons (ftc-8-2) demonstrably fired in the diffs and handoffs. No prescribed lesson was claimed-but-not-applied. No non-prescribed lesson was clearly violated. The lesson prescription quality is high — the prescribed set covers exactly the disciplines that ended up being load-bearing during execution.

Additional lessons applied not in prescribed list:
- `handoff-runtime-read` (weight 5) — both tasks
- `cross-source-schema-parity` (weight 5) — both tasks (3-way for free, 4-way for premium)
- `out-of-scope-validation` (weight 5) — ftc-8-2
- `test-failures-never-out-of-scope` (weight 5) — ftc-8-1 (2 pre-existing fixes)
- `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) — both tasks
- `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) — ftc-8-2

---

## Output Files

- **Review report**: `.context/praxis/specs/field-type-coverage-audit/reviews/phase-8-review.md`
- **This handoff**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-review/handoffs/review-result-1.md`
- **Process reflection**: `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-8-review/handoffs/process-reflection-review.md`

---

## Next Actions

Phase 8 is APPROVE-ready. The phase can be marked passed; Phase 9 (`ftc-9-1` data-refresh dropdown spot-check) is unblocked (depends on `ftc-7-1` only, not on Phase 8). Phase 10 (`ftc-10-1` coverage table re-walk + audit closure) has every dependency met and is ready when the orchestrator advances.

Recommendation: route the Medium and Low findings to a future compact-lessons / template-catalogue maintenance pass; they do not require an inline review-fix iteration for Phase 8 closure.
