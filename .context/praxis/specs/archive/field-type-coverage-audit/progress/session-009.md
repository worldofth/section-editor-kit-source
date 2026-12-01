## Session 9 - 2026-05-26T18:00:00Z

### Task: ftc-4-review — Phase 4 review (Loader Error Surfacing)
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 4 review (ftc-4-1's implementation of loader error surfacing) closed with a REQUEST_CHANGES verdict routed to review-fix. The review identified three corrective findings (two Medium severity, one Low) and four template catalogue recommendations, all of which were addressed during the review-fix pass. The phase now passes cleanly and crosses the phase-4 boundary. Current phase advances to 4; next task is ftc-5-1 (Migrate Premium YAMLs).

### Review Findings

**Medium severity:**
- **M1** (Collision notice copy describes merge direction backwards): The admin notice at `AdminPages.php:768-773` rendered "X defined in {premium} is shadowed by {free} (premium definition ignored)" but the merge logic makes premium override free. Additionally, both files rendered as `{handle}.yaml` due to `wp_basename` stripping, making the notice ambiguous. **Status**: Fixed. The review-fix swap the two file-path arguments in the sprintf (so `%s_2` is now the shadowed/free file and `%s_3` is the shadowing/premium file), changed the message to "(free definition ignored)", and removed the `wp_basename` wrappers to disambiguate by directory path. Added an inline comment at `AdminPages.php:764-775` naming the semantics and rationale.

- **M2** (Spec.md Assumption Validation Log row A3 still reads "Pending"): The ftc-4-1 documentation step narrated an A3 update to the Assumption Validation Log but never edited the table cell in `spec.md:64`. **Status**: Fixed. The review-fix edited the A3 row to change `Current Status` from `Pending` to `Confirmed`, updated `Validated When` to `Phase 4 (ftc-4-1)`, rewrote `Validation Method` to cite the Read evidence of `AdminPages.php:697-700` confirming `emitCollisionWarning()` is `error_log` only and that Phase 4 preserves the channel additively, and rewrote `Outcome` to confirm the assumption held and name Phase 4's additive admin-notice surfacing.

**Low severity:**
- **L1** (`scanFieldTypesDirectory()` has an unreachable validator-build fallback): The method at `AdminPages.php:564-567` included a fallback `if ($validator === null) { $validator = $this->buildSchemaValidator(); }` reachable only from the test reflection helper, not production. **Status**: Fixed. The review-fix applied Option 1 from the human-decision handoff: dropped the `= null` default on the `$validator` parameter (making it required), removed the fallback code, and added a `getValidatorForTest()` helper method on `TestableAdminPagesForLoaderTest` that uses reflection to build the validator. Updated all six PHPUnit tests to wire the shared validator from `setUp()` via `callScanFieldTypesDirectory()`, and all tests continue to pass.

### Human Decisions

The human approved all three findings for in-scope review-fix remediation:
- **Decision 1 (Code Findings)**: REQUEST_CHANGES — address all three findings (M1, M2, L1) with the specific remediation options listed.
- **Decision 2 (Lessons)**: Approve all (no lesson recommendations from the review; no new lessons to apply).
- **Decision 3 (Template Catalogue)**: Approve all four template recommendations (T1–T4).

### Remediation Applied

The review-fix step executed all three findings and all four template catalogue updates:

**Code fixes** (two files):
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — Updated collision notice rendering at lines 764–775; swapped file-path arguments, corrected direction copy, removed `wp_basename` wrappers, added explanatory comment.
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` — Added `getValidatorForTest()` helper on `TestableAdminPagesForLoaderTest`, modified `setUp()` to build and store the shared validator, updated `callScanFieldTypesDirectory()` to pass the validator field. All six test methods continue to pass.

**Meta-config fix** (one spec file):
- `.context/praxis/specs/field-type-coverage-audit/spec.md` — Updated row A3 of the Assumption Validation Log (line 64) from `Pending` to `Confirmed`. Added concrete validation method evidence (Read of `AdminPages.php:697-700` confirming existing `emitCollisionWarning()` is `error_log` only; `renderFieldTypeLoadErrors()` preserves the channel additively) and outcome narration.

**Template catalogue updates** (three template files; paragraph appends, no file additions/removals):
- `templates/documentation/standard.md` — Added "Post-audit `git diff -- spec.md` verification" paragraph after the Assumption Validation Log checklist (Step 3a), mandating a `git diff` audit after any narrated row edit. Cites M2 evidence.
- `templates/generator/general.md` — Added "Two-composer-stack architecture" paragraph naming the Bedrock root + plugin-level composer topology and when to update both for runtime PHP dependencies PHPUnit must autoload. Added "Opis JSON-Schema `$id`-must-be-absolute" paragraph documenting the in-memory `$id` override pattern and the pre-approved Deviation classification. Both paragraphs cite ftc-4-1 Deviations 1–2 as evidence.
- `templates/evaluator/prompt.md` — Added "`git diff` on untracked files returns empty output" paragraph in the Fast-Path section, naming the symptom and the Read-at-offset fallback resolution. Cites ftc-4-1 iter-2 evaluator evidence.

The review-fix confirmed no changes needed to `templates/composition-diagram.md` (the modified templates are pre-existing entries with documented sections; T1–T4 are paragraph appends, not structural changes).

### Validations

All gates passed:

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | exit 0, no output |
| `npm run lint` | PASS | exit 0, no output |
| `npm run test -- --run` | PASS | 130 test files, 2035 tests, all green; 20.72s wall-clock |
| `make test SITE=premium` | PASS | 243 tests, 1321 assertions, all green; 1.63s wall-clock; AdminPagesFieldTypeLoaderTest's six methods pass under the new validator-from-setUp shape |
| Browser (agent-browser) | Not re-run | M1 is a developer-facing copy edit; screen-gating, error-envelope, parse/schema/collision discrimination, and XSS hardening unchanged. Original phase-4-review's six-checkpoint pass remains valid. L1 is a pure refactor with no runtime-behaviour change. |
| Build | Not re-run | PHP + docs + spec diff; `src/` untouched |

### Assumption Log Audit

Per Step 4a of the documentation prompt:

Row **A3** ("Existing field-type loader collision warning is `error_log` only") was validated during ftc-4-1. The ftc-4-1 documentation step narrated the validation but did not update the A3 table cell. The review surfaced this as M2. The review-fix step corrected the cell (Pending → Confirmed), documenting the validation method and outcome inline.

All other A-rows (A1, A2, A4–A7) are out of scope for ftc-4-review and remain in their current state (noted in the documentation-result handoff for audit trail).

### Lessons Applied

The review report verified application of the two prescribed lessons from ftc-4-1:

- **`wp-cross-plugin-hook-contract` (weight 3)**: Existing `emitCollisionWarning()` at `AdminPages.php:697-700` is unchanged. New error-envelope surfacing added at `:521-526`. Iter-2 added `assertCount` + `assertSame` spy assertions at `AdminPagesFieldTypeLoaderTest.php:297-299`. New `admin_notices` hook at default priority 10. No `plugins_loaded` priorities changed. The lesson's principle of preserving cross-plugin contracts while adding capability was followed.

- **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**: Ftc-4-1 recorded two pre-approved in-scope Deviations (plugin-level composer split, opis `$id` override), both latent infrastructure directly unblocking the primary task. Neither affected the budget counter. The lesson's boundary-clarity principle was validated.

No new lessons were recommended by the review.

### Phase Boundary Crossed

The ftc-4-review task's pass marks the completion of Phase 4 and the crossing of the phase-4 boundary. The phase number advances from 3 to 4 in the top-level task index. This is the canonical phase-crossing event per the task-index discipline: phase reviews, when they pass, advance the `current_phase` field.

### Next Action

Phase 5 begins with ftc-5-1: "Migrate 11 premium field-type YAMLs from free to pro plugin directory." This task moves the 11 misplaced premium YAML files from `wp-component-editor/configs/field-types/` to `wp-component-editor-pro/configs/field-types/`, pre-migration grep for hardcoded paths, and agent-browser validation on both free and premium Docker sites.

---
