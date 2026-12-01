# Review Fix: Phase 4

## Complexity Assessment

Inline fix path. Three findings (M1, M2, L1) plus four approved template catalogue updates (T1–T4). All code changes are contained to two files (`AdminPages.php`, `AdminPagesFieldTypeLoaderTest.php`) plus one spec.md cell edit and three template-file edits. No architectural changes, no test rewrites beyond the small L1 helper adjustment.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: Collision notice copy describes the merge direction backwards | Medium | Fixed | Swapped the two file-path arguments in the sprintf (so `%s_2` is the shadowed/free file and `%s_3` is the shadowing/premium file), changed "(premium definition ignored)" to "(free definition ignored)", and removed the `wp_basename(...)` wrappers on both file arguments so users can distinguish premium vs free by the directory path (both files share the `{handle}.yaml` basename). Added a four-line inline comment naming the file/otherFile semantics and the rationale for rendering the full path. `AdminPages.php:764-775`. |
| M2: Spec.md Assumption Validation Log row A3 still reads "Pending" | Medium | Fixed | Edited `spec.md:64` A3 row. `Current Status` changed from `Pending` → `Confirmed`. `Validated When` changed from `Phase 4 iter-1` → `Phase 4 (ftc-4-1)`. `Validation Method` rewritten to cite the Read evidence of `AdminPages.php:697-700` confirming `emitCollisionWarning()` is `error_log` only and that `renderFieldTypeLoadErrors()` preserves the channel additively. `Outcome` rewritten to confirm the assumption held and to name Phase 4's additive admin-notice surfacing. |
| L1: `scanFieldTypesDirectory()` has a fallback validator-build path no production caller exercises | Low | Fixed | Applied Option 1 from the human-decision handoff. Dropped the `= null` default on the `$validator` parameter (making it required), removed the four-line `if ($validator === null) { $validator = $this->buildSchemaValidator(); }` fallback inside the method body, and refreshed the docblock to describe the null-validator-skips-schema semantics. Added a `getValidatorForTest()` method to `TestableAdminPagesForLoaderTest` (uses reflection to call the private `buildSchemaValidator()`), wired the test fixture's `setUp()` to build the shared validator once via that helper, stored it on a new `private ?\Opis\JsonSchema\Validator $validator` field, and updated `callScanFieldTypesDirectory()` to pass the field through. All six PHPUnit tests still pass. |

## Deferred Findings

None. The human-decision handoff selected all three findings (M1, M2, L1) for the in-scope review-fix; no findings were skipped.

## Lesson Changes Applied

None. The human-decision handoff approved Decision 2 with "No lesson recommendations from the review (none to apply). Proceeding." The phase-4-review report explicitly recommended no new lessons and no weight adjustments (Section 2's "No new lessons recommended" plus "neither prescribed lesson needs a weight change").

## Template Catalogue Changes Applied

- **T1** (`templates/documentation/standard.md` Step 3a) — Appended a "Post-audit `git diff -- spec.md` verification" paragraph after the four-step Assumption Validation Log checklist. The paragraph mandates a `git diff -- {spec_path}/spec.md` after any narrated row update and instructs the documentation agent to perform the Edit if the diff is empty. Cites ftc-4-review M2 as the originating evidence. The verification is positioned BEFORE the Step 4 boundary so it gates the audit-log step's completion.
- **T2** (`templates/generator/general.md` Bedrock composer sidebar) — Appended a "Two-composer-stack architecture (Bedrock root + plugin-level)" paragraph immediately after the existing Bedrock composer sidebar. The new paragraph names the two-composer topology, enumerates both files that require updating when a runtime PHP dependency must be autoloaded by PHPUnit, names the failure mode (`Class "Vendor\Package\..." not found`), and cites ftc-4-1 Deviation 1 as the originating evidence. Provides the canonical docker-exec invocation shape for regenerating the plugin-level lockfile (with the explicit container-name lookup via `make ps SITE=<site>`).
- **T3** (`templates/generator/general.md` after the T2 paragraph) — Appended an "Opis JSON-Schema `$id`-must-be-absolute (pre-approved Deviation for opis-consuming tasks)" paragraph immediately after T2. The new paragraph names the relative-vs-absolute `$id` mismatch between this project's `npm run generate:schema` output and the opis library's `SchemaResolver`, gives the canonical in-memory-override snippet, names the `pre_approved: true, budget_counted: false` Deviation classification, and cites ftc-4-1 Deviation 2 as the originating evidence. Explicitly instructs generators NOT to modify the generated schema's `$id` to be absolute (the AJV-based `lint:config` chain depends on the relative form).
- **T4** (`templates/evaluator/prompt.md` Fast-Path for Targeted-Fix Iterations section) — Appended a "`git diff` on untracked files returns empty output — fall back to Read-at-offset" paragraph inside the fast-path section. The paragraph names the symptom (empty `git diff` despite iteration-N delta), names the resolution (Read at line ranges the iteration-N handoff cites), points to `git status` as the up-front check, and cites ftc-4-1 iter-2 evaluator as the originating evidence. Complements the existing "Iteration N>1 — untracked files in newly-created directories" subsection further down in the Viewing Generator Changes section by naming the issue at fast-path entry rather than only at diff-viewing time.

### Composition Diagram Sync

`templates/composition-diagram.md` reviewed; no changes needed. All three modified template files (`documentation/standard.md`, `generator/general.md`, `evaluator/prompt.md`) are pre-existing entries in the catalogue with documented sections — the T1–T4 changes are paragraph appends inside existing sections, not new files, renames, removals, or material purpose changes. The Template Reference list and per-category subsections in `composition-diagram.md` continue to agree on which templates exist.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | exit 0, no output |
| `npm run lint` | PASS | exit 0, no output |
| `npm run test -- --run` | PASS | 130 test files, 2035 tests, all green; 20.72s wall-clock |
| `make test SITE=premium` | PASS | 243 tests, 1321 assertions, all green; 1.63s wall-clock. AdminPagesFieldTypeLoaderTest's six methods continue to discover and pass under the new validator-passed-from-setUp shape. |

Browser (agent-browser) not re-run — the M1 fix changes only the notice message text (a developer-facing copy edit). The screen-gating, error-envelope structure, parse/schema/collision discrimination, and XSS hardening from Phase 4 are unchanged; the original phase-4-review's agent-browser verification across all six checkpoints remains valid. The L1 fix is a pure code-refactor with no runtime-behaviour change (production callers all already pass a non-null validator; the test fixture now builds its own).

Build not re-run — PHP-only diff plus spec.md and template files; `src/` untouched.

## New Findings Discovered During Remediation

None. The L1 refactor surfaced no new latent issues — the `buildSchemaValidator()` private method was reachable via reflection from the test fixture cleanly, and the `getValidatorForTest()` helper is a one-line wrapper.

## Re-Review Recommendation

Recommend a re-review of Phase 4 to confirm the three findings are remediated. The diff surface is small (six files, all surgical edits) and the validation stack is fully green; a fast-path re-review focused on M1/M2/L1 verification plus T1–T4 template-text-read should be sufficient.

## Handoff Fields

```yaml
review_fix_status: complete
findings_addressed:
  M1: fixed
  M2: fixed
  L1: fixed
findings_deferred: []
template_changes_applied:
  - T1: documentation/standard.md
  - T2: generator/general.md
  - T3: generator/general.md
  - T4: evaluator/prompt.md
composition_diagram_sync: reviewed, no changes needed
lesson_changes_applied: []
validations:
  type_check: pass
  lint: pass
  js_test: pass
  php_test: pass
  browser: not re-run (developer-facing copy edit only; original review's six-checkpoint pass remains valid)
  build: not re-run (PHP + docs + spec diff; src/ untouched)
re_review_recommended: true
re_review_blocking: false
files_changed:
  - site/web/app/plugins/wp-component-editor/includes/AdminPages.php
  - site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php
  - .context/praxis/specs/field-type-coverage-audit/spec.md
  - .context/praxis/templates/documentation/standard.md
  - .context/praxis/templates/generator/general.md
  - .context/praxis/templates/evaluator/prompt.md
```
