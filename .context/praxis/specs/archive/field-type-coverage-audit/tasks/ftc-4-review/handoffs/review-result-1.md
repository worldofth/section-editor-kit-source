# Review Result — ftc-4-review (Phase 4 review)

## Verdict

**APPROVE** with three follow-up findings (two Medium, one Low) — non-blocking for phase closure.

## Report Location

Full review report saved to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md`.

## Summary

Phase 4 (Loader Error Surfacing) closes Spec Acceptance Criterion #5 cleanly. The implementation:

- Replaces silent-skip in `AdminPages::scanFieldTypesDirectory()` with a typed three-variant capture-and-surface envelope (`parse | schema | collision`).
- Renders captured errors as screen-gated admin notices via a new `renderFieldTypeLoadErrors()` method on the three config-editor pages (`wce-config`, `wce-config-content-types`, `wce-config-edit`).
- Preserves the existing `emitCollisionWarning()` cross-plugin contract verbatim and adds the new error-envelope as additive surface.
- Adds `opis/json-schema:^2.4` as a runtime composer dependency at both Bedrock-root and plugin levels.
- Ships six PHPUnit tests (parse / non-array / schema-validation / collision / malformed-premium-skip / clean-load baseline), all discovered and passing via `--testdox`.

Two iterations: iter-1 landed the production behaviour; iter-2 fixed two evaluator findings (spy-not-asserted, `sanitize_key` → `sanitize_text_field`).

## Validation Results

All five gates pass:

| Check | Status |
|-------|--------|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test --` (JS) | PASS (130 files, 2035 tests) |
| `make test SITE=premium` (PHP) | PASS (243 tests, 1321 assertions) |
| Browser (evaluator) | PASS (6/6 checkpoints) |

Build not re-run (PHP-only diff; `src/` untouched).

## Findings

### Medium

- **M1**: Collision notice copy describes the merge direction backwards. `AdminPages.php:768-773` renders "X defined in {premium} is shadowed by {free} (premium definition ignored)" — but the merge logic at `:528` makes premium override free. Also, `wp_basename` strips the directory so both files render as `{handle}.yaml`, making the notice ambiguous. Fix: swap the two `wp_basename(...)` arguments in the sprintf and change `(premium definition ignored)` to `(free definition ignored)`.

- **M2**: Spec.md Assumption Validation Log row A3 still reads "Pending". The documentation step (`documentation-result-1.md:32-36`) described an A3 update narratively but never edited the table cell. `git diff 3fbd101f~1..3fbd101f -- spec.md` returns empty. Fix: edit `spec.md:64` A3 row to `Current Status: Confirmed`, `Validated When: Phase 4 (ftc-4-1)`, with the validation method + outcome narrated in `documentation-result-1.md`.

### Low

- **L1**: `scanFieldTypesDirectory()`'s fallback `if ($validator === null) { $validator = $this->buildSchemaValidator(); }` (`AdminPages.php:564-567`) is unreachable from production callers — only the test reflection helper hits it. Either drop the optional parameter or add an inline comment naming the test-only caller.

## Critical and High

None.

## Phase-Specific Concern Verdicts (Appendix A)

| Verification | Verdict |
|--------------|---------|
| A.1 Loader Error Envelope Audit | PASS structurally (M1 is rendering-copy, not envelope-shape) |
| A.2 Screen-Gating Audit | PASS (byte-for-byte parity with `ConfigFormHandler::renderAdminNotice`) |
| A.3 XSS Hardening Audit | PASS (every dynamic value `esc_html`-wrapped pre-composition) |
| A.4 Cross-Plugin Contract Preservation | PASS (`emitCollisionWarning` preserved; new hook at default priority 10; no `plugins_loaded` priority changes) |
| A.5 Spec Acceptance Closure (AC #5) | MET |
| A.6 Spec Assumption A3 Status Update | FAIL → routed to M2 |

## Lessons Verification

Both prescribed lessons applied with code evidence:

- **`wp-cross-plugin-hook-contract` (weight 3)**: existing `emitCollisionWarning()` at `AdminPages.php:697-700` is unchanged; new error-envelope is additive at `:521-526`; iter-2 added `assertCount`+`assertSame` spy assertions at `AdminPagesFieldTypeLoaderTest.php:297-299`. New `admin_notices` hook at default priority 10. No `plugins_loaded` priorities changed.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**: two in-scope-override Deviations recorded on ftc-4-1 (plugin-level composer split + relative `$id` override); both pre-approved, neither budget-counted; meta-counter correctly at 0.

No new lessons recommended.

## Template Catalogue Recommendations (priority order)

1. **Medium** — `documentation/standard.md`: add a mandatory `git diff -- spec.md` audit after the Assumption Validation Log step claims to have updated a row. Evidence: M2 (narrative described but edit not performed).
2. **Medium** — `generator/general.md` Bedrock composer sidebar: extend to name the two-composer-stack architecture (Bedrock root + plugin-level) when adding a runtime PHP dependency that PHPUnit must autoload. Evidence: ftc-4-1 Deviation 1 (`Class "Opis\JsonSchema\Resolvers\SchemaResolver" not found` on first `make test`).
3. **Low** — `evaluator/prompt.md` Large Output Handling: name line-count-first-Read pattern for line-based persisted output. Evidence: process-reflection-evaluator iter-1 wasted-offset-guess.
4. **Low** — `evaluator/prompt.md` fast-path section: note that `git diff` produces empty output for untracked files; suggest Read-at-offset instead. Evidence: process-reflection-evaluator iter-2 addendum.

## Re-Review Status

N/A — this is the original review. No prior `phase-4-review.md` existed.

## Recommendation

**APPROVE**. The three findings (M1, M2, L1) are corrective rather than blocking — phase closure can proceed and the findings can be addressed in a focused review-fix pass.

## Handoff Fields

```yaml
review_status: APPROVE
findings:
  critical: 0
  high: 0
  medium: 2
  low: 1
report_file: .context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md
validations:
  type_check: pass
  lint: pass
  js_test: pass
  php_test: pass
  browser: pass (per evaluator handoffs; not re-run by reviewer)
phase_specific_verdicts:
  A1_envelope_audit: pass
  A2_screen_gating: pass
  A3_xss_hardening: pass
  A4_cross_plugin_contract: pass
  A5_acceptance_closure: met
  A6_assumption_log_update: fail
lessons_verified:
  - wp-cross-plugin-hook-contract: applied with code evidence
  - discovery-first-scope-expansion-vs-phase-boundary-deferral: applied with code evidence
follow_up_review_fix_recommended: true
follow_up_blocking: false
```
