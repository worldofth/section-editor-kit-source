# Human Decision — Phase 5 Review

This script pauses the pipeline for human review of Phase 5. The orchestrator (running in the main conversation thread, not a subagent) presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-5-review.md` carries:
- Section 1 — Code Findings (severity-categorised)
- Section 2 — Lesson Recommendations
- Section 3 — Template Catalogue Recommendations
- Phase 5-Specific Analyses (Appendix A: Cross-Source Parity Audit; Appendix B: Premium-Suite-Default Verification; Appendix C: Free/Premium Boundary Audit)
- Final Recommendation

The orchestrator should present the three appendices' PASS/FAIL tallies alongside Decision 1 — the appendices are the load-bearing audit of Phase 5's central risk (TS↔PHP parity drift) and any FAIL in Appendix A is Critical-equivalent regardless of Section 1's severity categorisation.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Present Phase 5-Specific Analyses appendix verdicts:**

- **Appendix A — Cross-Source Parity Audit**: [PASS / FAIL tally; AC-7 status MET/UNMET/PARTIAL]
- **Appendix B — Premium-Suite-Default Verification**: [PASS / FAIL tally]
- **Appendix C — Free/Premium Boundary Audit**: [PASS / FAIL tally; A4 row update status]

A FAIL in Appendix A's per-case parity check, the canonical-source pin verification, or the AC-7 status is Critical-equivalent. A FAIL in Appendix B's `--testdox` discovery is High-equivalent. A FAIL in Appendix C's free/premium-boundary check is Critical-equivalent.

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix for code and proceeds to documentation. AC-7 ("PHP/TS parity byte-identical") is closed.

Use when:
- All three appendices PASS
- No critical or high-severity findings exist in Section 1
- All findings are minor and can be addressed in future work
- The cross-source-schema-parity discipline held end-to-end

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- Appendix A reports per-case parity drift (the load-bearing concern)
- Appendix B reports per-class env-var gating on RunnerTest (premium-suite-default-test discipline broken)
- Appendix C reports a free/premium boundary violation
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Canonical-source pin missing at all three locations (parity discipline fundamentally broken)
- PHP runner produces non-closed-enum reason strings AND the test layer doesn't catch it (parity proof itself defective)
- Free plugin imports a `WCEPro\` namespace (inverted dependency direction)
- The fixture file is modified by ifm-5-2 (canonical-pin single-source-of-truth violated; ifm-5-1's work corrupted)
- Write-path code present in the runner (scope violation; ifm-6-3 territory invaded)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, M3, and Appendix A drift on case 11b")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2, or "None"]

Specific to Phase 5: the `cross-source-schema-parity` lesson is at weight 5 (fundamental) and Phase 5 is the canonical use case at N=3 source axes (fixture, TS test, PHP test). If the review finds the lesson held end-to-end with zero drift, recommend it stay at weight 5. If drift surfaced at any axis, recommend a specific wording strengthening to prevent recurrence. The `premium-suite-default-test` and `host-vs-container-path-discipline` lessons surface as applied (not prescribed) lessons; if they held, consider weight increases.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3, or "None"]

Specific to Phase 5, three candidates are likely:

1. **Promote `cross-source-parity-table.md` to a first-class generator-template-catalogue entry** under `templates/generator/`. Both ifm-5-1 and ifm-5-2 used the same structure as a per-task static-context file; promotion to a reusable template would let future cross-source-parity tasks reference it by file path rather than re-deriving.

2. **Extend `templates/documentation/deviation.md`** with a "Cross-language encoding edge cases" section listing the canonical shapes (PHP `{}` vs `[]` distinguishability, `array_key_exists` vs `isset`, integer-vs-string segment coercion). ifm-5-2's task-creation-result already articulated these inline.

3. **Add an evaluator template variant** for "PHP-only with cross-source parity grep checklist" — `templates/evaluator/php-cross-source-parity.md`. Both ifm-5-1's and ifm-5-2's evaluator prompts include a grep-checklist phase that could be lifted into a variant.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits (typically a weight bump or summary rewrite)
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs after the human-decision step regardless of the verdict path — it records the review outcome, writes the progress session, updates the task status, and proposes the commit message.
