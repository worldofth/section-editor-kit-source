# Human Decision Result — ftc-4-review

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES**

Address all three findings:
- **M1** — Fix the collision notice copy. Current message at `AdminPages.php:768-773` describes the wrong direction (says premium is shadowed by free, but the merge logic makes premium override free). Also fix `wp_basename` stripping the directory so both files render as `{handle}.yaml` (need to disambiguate which is which).
- **M2** — Update `spec.md:64` Assumption Validation Log row A3 from "Pending" to "Confirmed" (with the validation summary the documentation step narrated in `documentation-result-1.md` but never persisted).
- **L1** — Apply Option 1: drop the optional `$validator` parameter on `scanFieldTypesDirectory()`, make it required, and have the test helper build the validator in setUp (e.g., via a `getValidatorForTest()` helper). Update `callScanFieldTypesDirectory()` in `AdminPagesFieldTypeLoaderTest.php` accordingly.

## Decision 2: Lessons

**Verdict: Approve all** — No lesson recommendations from the review (none to apply). Proceeding.

## Decision 3: Template Catalogue

**Verdict: Approve all four template recommendations.**

- **T1** — Approve. Add a `git diff -- spec.md` audit step to `documentation/standard.md` so documentation agents verify table edits they narrate as performed actually land.
- **T2** — Approve. Extend the Bedrock composer sidebar in `generator/general.md` to name the two-composer-stack architecture (Bedrock root vs plugin-level) and instruct the generator to update both when adding a runtime PHP dependency PHPUnit must autoload.
- **T3** — Approve. (Opis `$id`-must-be-absolute pre-approved-Deviation note for any future task that consumes a generated JSON schema via opis.)
- **T4** — Approve. (For untracked-file targeted-fix iterations, note that `git diff` produces no output for untracked files — evaluator fast-path must fall back to Read-at-offset.)

## Routing

- Decision 1 REQUEST_CHANGES → review-fix step runs for code remediation (M1 + M2 + L1).
- Decision 2 → no lesson edits.
- Decision 3 Approve all → review-fix applies T1, T2, T3, T4 template catalogue updates.
