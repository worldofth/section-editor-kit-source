# Code Review: field-type-coverage-audit - Phase 4: Loader Error Surfacing

## Summary

Phase 4 closes Spec Acceptance Criterion #5: the field-type YAML loader now catches parse and schema-validation failures per-file and surfaces them as admin notices on the three config-editor admin pages. The implementation introduces a typed error envelope (`parse | schema | collision`) accumulated into a new `$fieldTypeLoadErrors` private property on `AdminPages`, rendered by a new `renderFieldTypeLoadErrors()` admin_notices callback. A new composer dependency (`opis/json-schema:^2.4`) was added at both the Bedrock root and the plugin level. Six PHPUnit tests in a new `AdminPagesFieldTypeLoaderTest` class cover all three error variants plus malformed-skip and clean-load baselines.

The phase ran two iterations on ftc-4-1: iter-1 landed all production behaviour cleanly; iter-2 fixed two evaluator findings (spy-present-but-never-asserted in the collision test; `sanitize_key` vs `sanitize_text_field` divergence from the canonical pattern in `ConfigFormHandler::renderAdminNotice`). Both prescribed lessons (`wp-cross-plugin-hook-contract`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`) were applied with code evidence. Two in-scope-override deviations were recorded (plugin-level composer.json + relative `$id` override) — both pre-approved, neither budget-counted.

The implementation is mostly correct and well-tested. Three findings surfaced during review: one Medium (collision notice copy describes the merge direction backwards), one Medium (spec.md A3 row was assessed but the table cell itself was not updated from `Pending` to `Confirmed`), and one Low (the per-iteration validator-rebuild path in `scanFieldTypesDirectory` when the `$validator` argument is null is now unreachable from production callers — dead branch worth deleting or commenting).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/composer.json` | +1/-0 (add opis/json-schema:^2.4) | PASS |
| `site/composer.lock` | regenerated (3 new packages) | PASS |
| `site/web/app/plugins/wp-component-editor/composer.json` | +1/-0 (plugin-level opis dep) | PASS — deviation 1 |
| `site/web/app/plugins/wp-component-editor/composer.lock` | regenerated | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +180/-15 approx | PASS-with-findings (M1, L1) |
| `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | +1/-0 (admin_notices hook) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` | +357/-0 (new) | PASS |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | 0 / 0 (NO update) | WARN — A3 row should have been updated; see M2 |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | exit 0 — TS unaffected by PHP-only edits |
| Lint (`npm run lint`) | PASS | exit 0 — eslint clean |
| Tests (JS, `npm run test --`) | PASS | 130 files, 2035 tests, all green |
| Tests (PHP, `make test SITE=premium`) | PASS | 243 tests, 1321 assertions; `AdminPagesFieldTypeLoaderTest` discovered with 6/6 passing (28 assertions verified by evaluator `--testdox` in iter-2) |
| Build (`npm run build`) | NOT RUN | PHP-only diff — `src/` untouched; per general.md the build is only required when `src/` changes pair with `browser` validation |

Browser scenario (evaluator-led, not re-run): all six checkpoints passed in both iterations — baseline-clean / parse-error-visible / after-restore / schema-error-visible / after-second-restore / screen-gating-verified. Screenshots archived under `tasks/ftc-4-1/handoffs/screenshots/`.

## What's Good

- **Capture-and-surface envelope discipline**: the three error variants are well-typed with a `type` discriminator. The shape is documented inline at the property declaration (`AdminPages.php:18-25`) so future readers see the contract without grep.
- **Cross-plugin hook contract preservation is verified by test, not by comment**: the iter-2 fix added explicit `assertCount` + `assertSame` assertions on `collisionWarningsEmitted` in `test_loadFieldTypes_captures_collision`. This is a textbook application of `wp-cross-plugin-hook-contract` weight 3 — the existing protected `emitCollisionWarning()` channel is preserved AS-IS and the new error-envelope is additive.
- **Screen-gating mirrors `ConfigFormHandler::renderAdminNotice()` byte-for-byte (post-iter-2)**: `$_GET['page']` extraction with `sanitize_text_field(wp_unslash(...))`, three-slug `in_array(..., true)` whitelist, early-return shape. The convergence on the canonical pattern across two admin_notices callbacks is exactly the consistency the prompt asked for.
- **XSS hardening is consistent**: every dynamic value interpolated into the notice HTML (file paths, error messages, JSON-Pointer paths, handles, other-file paths) passes through `esc_html()` before composition. `wp_basename()` is applied to file paths to avoid leaking server-side directory layout. The final `echo` of `$message` is safe because every sprintf argument was pre-escaped.
- **Test class follows the canonical PHPUnit + WP_UnitTestCase shape**: `namespace WCE\Tests; class ... extends \WP_UnitTestCase`, per-test temp directory creation, `tearDown()` cleanup, no leakage into real configs dirs. The `TestableAdminPagesForLoaderTest` subclass uses the established override-via-subclass + reflection-wrapper pattern (matches `getFieldTypesDirectory`, `isPremiumPluginActive` extracted-to-protected discipline).
- **JSON-schema validator built once per sweep**: `loadFieldTypes()` builds the validator before the directory scans and passes it to both, avoiding the per-file re-init O(n²) trap.
- **Composer dependency added at both layers**: Bedrock-root and plugin-level. The plugin's vendor tree is what PHPUnit's bootstrap loads at test time — without this discovery the test class would not load. Recorded transparently as Deviation 1.
- **In-scope-override discipline applied transparently**: both deviations (composer split + relative `$id` override) were recorded with full rationale, `pre_approved: true, budget_counted: false`, and the meta-counter was correctly left at 0. The handoff narrative pre-traces the chain of reasoning for future readers.
- **Six explicit PHPUnit test cases**: `parse_failure` / `non_array_yaml` / `schema_validation_failure` / `collision` / `skips_malformed_premium_yaml` / `returns_empty_errors_for_clean_load` — exactly matches the task brief and the evaluator's `--testdox` audit.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M1: Collision notice copy describes the merge direction backwards (Phase 4 concern: loader error capture correctness)

`AdminPages.php:768-773` renders the collision notice as:

```php
$message = sprintf(
    'Field-type handle collision: %s defined in %s is shadowed by %s (premium definition ignored)',
    esc_html($error['handle'] ?? ''),
    esc_html(wp_basename($error['file'] ?? '')),       // = premium file
    esc_html(wp_basename($error['otherFile'] ?? ''))   // = free file
);
```

The envelope (lines 521-526) sets `'file' => $premiumFilePath` and `'otherFile' => $freeFilePath`. The merge logic at line 528 is `$byHandle[$handle] = $entry;` where `$entry` is the premium entry — so PREMIUM overrides FREE.

The rendered text however reads "X defined in {premium} is shadowed by {free} (premium definition ignored)". This is the opposite of what actually happens: free is shadowed by premium, and the *free* definition is the one ignored, not premium.

Additionally, `wp_basename()` strips the directory component, and both premium and free files use the same filename (`{handle}.yaml`). So in practice users see "defined in my-field.yaml is shadowed by my-field.yaml" — totally ambiguous AND backwards in claim.

This is a developer-facing notice copy bug. The merge behaviour is correct; only the user-facing message is wrong.

**Fix**: Swap the two `wp_basename(...)` arguments in the sprintf so `%s_2` is the *shadowed* (free) file and `%s_3` is the *shadowing* (premium) file, then change `(premium definition ignored)` to `(free definition ignored)`. Alternatively, render the full directory path (without `wp_basename`) for both files so users can distinguish premium vs free by the path itself.

**Severity rationale**: Medium per the prompt's "loader error capture correctness" concern. The envelope shape is correct; the human-readable surface is wrong.

#### M2: Spec.md Assumption Validation Log row A3 still reads "Pending" (Phase 4 concern: assumption validation log)

The documentation step on ftc-4-1 inspected A3 and reasoned about it in `documentation-result-1.md`:

> A3 (Field-type loader collision warning channel): RESOLVED in ftc-4-1. Read of AdminPages.php confirmed `emitCollisionWarning()` at line 697 is `error_log()` only. ... **Update**: `Current Status: Confirmed`, `Validated When: Phase 4 (ftc-4-1)`, `Validation Method: Read of AdminPages.php:697-700 confirmed...`

But the actual `spec.md` table row was NOT edited. `spec.md:64` still reads:

```
| A3 | Existing field-type loader collision warning is `error_log` only | Assumed (medium confidence) | Pending | Phase 4 iter-1 | Read `AdminPages.php:498-577` + grep for any surfacing call | project-plan.md |
```

`git diff 3fbd101f~1..3fbd101f -- spec.md` returns no output. The documentation step described the update narratively but never performed the table edit.

**Fix**: Edit the A3 row in `spec.md`'s Assumption Validation Log table to:

- Current Status: `Confirmed`
- Validated When: `Phase 4 (ftc-4-1)`
- Validation Method: `Read of AdminPages.php:697-700 confirmed emitCollisionWarning() is error_log only with no admin surfacing; renderFieldTypeLoadErrors() preserves the channel and adds notice-based surfacing as new capability.`
- Outcome: `Existing collision-warning channel is error_log only as assumed; Phase 4 added admin-notice surfacing without modifying the existing channel.`

**Severity rationale**: Medium per the base review template's "Assumption validation log" dimension — "An unchanged 'Pending' row for a now-validated assumption is a finding ... Surface this as a Medium finding when it occurs; the fix is a small edit to spec.md, not a code change." The prompt's Appendix A.6 also calls this out explicitly.

### Low (L)

#### L1: `scanFieldTypesDirectory()` has a fallback validator-build path that no production caller exercises

`AdminPages.php:564-567`:

```php
// Build the shared validator once if not passed in.
if ($validator === null) {
    $validator = $this->buildSchemaValidator();
}
```

The only production caller is `loadFieldTypes()`, which always passes a non-null `$validator`. The test suite invokes `scanFieldTypesDirectory()` directly via reflection (the `callScanFieldTypesDirectory()` helper, see `AdminPagesFieldTypeLoaderTest.php:192-197`) without passing a validator — which is what currently exercises this branch.

This is a low-grade smell: production code paths exist solely to support a test-suite reflection call. Two cleaner shapes:

1. Drop the optional parameter — make `$validator` required, and have the test helper build one in setUp (e.g., via a `getValidatorForTest()` helper).
2. Keep the optional parameter but add an inline comment naming the test-only caller, so future readers don't wonder which production call site uses the null path.

Either change is one-line. Option 2 is the cheaper fix and preserves the test-as-written.

**Severity rationale**: Low per "minor optimizations / documentation improvements" — the branch is harmless, just slightly underexplained.

### Process Observations

#### Common Friction Points

Single-task phase, so no cross-task pattern is available. Within ftc-4-1, the three notable friction points (from `process-reflection-generator.md`):

1. **Bedrock vs plugin vendor split** — the task prompt named only `site/composer.json`, but the plugin's own vendor tree is what the PHPUnit bootstrap consumes. Discovered at `make test` time after `Class "Opis\JsonSchema\Resolvers\SchemaResolver" not found`. One round-trip cost.
2. **Opis relative-`$id` rejection** — schema's `$id` was relative, opis requires absolute. Required reading six opis source files to understand the resolution flow. Two-attempt round-trip.
3. **`loadFieldTypes()` private — test reflection-wrapper needed** — three test methods initially called `$this->adminPages->loadFieldTypes()` directly and hit a PHP fatal. One round-trip cost.

All three were resolved cleanly and recorded transparently — two as Deviations, one as an internal test-design refinement.

#### Effective Patterns

- **Parallel context-loading at session start** — five reads (prompt + lessons index + progress index + ftc-3-1 generator + ftc-3-1 evaluator handoffs) all resolved in a single message without friction.
- **Docker preflight check for `make test` and `agent-browser`** — both succeeded first-try; the prompt's named container `wce_premium_php_cli` matched live state.
- **YAML malform/restore Edit-then-`git status` cycle** — auditable in diff; both deliberate-malform browser checkpoints restored cleanly with no leakage.
- **PHPUnit `--testdox` verification** — confirmed all six test methods were discovered and the assertion count rose from 26 to 28 between iter-1 and iter-2, exactly matching the iter-2 fix surface.

#### Prompt Improvement Recommendations

1. **Add the two-composer-stack note to `generator/general.md` (or wherever the Bedrock composer sidebar lives)**. Supporting evidence: `process-reflection-generator.md` suggestion 1. The current sidebar mentions only `site/composer.json` and `make composer update SITE=premium`; it should additionally name the plugin-level `composer.json` and instruct the generator to update both when adding a runtime PHP dependency that PHPUnit must autoload. Estimated prompt diff: 2-3 sentences.

2. **Add an opis-`$id`-must-be-absolute pre-approved-Deviation note to any future task that consumes a generated JSON schema via opis**. Supporting evidence: `process-reflection-generator.md` suggestion 2. The discovery cost two attempts. Specifically: in any spec where `lint:config:field-types` (or equivalent) is followed by a runtime opis consumer, the task brief should anticipate the relative-`$id` mismatch and pre-approve the in-memory override.

3. **Update the documentation template (or the documentation-result handoff template) to explicitly require a `git diff -- spec.md` audit when the documentation step claims to have updated the Assumption Validation Log**. Supporting evidence: this M2 finding. The narrative in `documentation-result-1.md` described the update; the actual edit was never performed. A trailing `git diff -- spec.md` check would have surfaced the gap before commit.

4. **For untracked-file targeted-fix iterations, note that `git diff` produces no output for untracked files**. Supporting evidence: `process-reflection-evaluator.md` (iter-2 addendum) suggestion 1. The fast-path evaluator had to fall back to Read-at-offset to verify iter-2's two new spy assertions.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**Prescribed for ftc-4-1**:
- `wp-cross-plugin-hook-contract` (weight 3)
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)

**Reported as applied** (per session-008's `### Lessons Applied` section and progress index `lessons_applied: [wp-cross-plugin-hook-contract, discovery-first-scope-expansion-vs-phase-boundary-deferral]`).

**Code evidence verifies both**:

- **`wp-cross-plugin-hook-contract`**: The existing `emitCollisionWarning()` protected method (`AdminPages.php:697-700`) is preserved verbatim — the iter-1 generator kept the `error_log(...)` line untouched and added the new collision error-envelope as an *additive* line immediately after. The iter-2 fix added explicit `assertCount` + `assertSame` assertions on the `collisionWarningsEmitted` spy in `test_loadFieldTypes_captures_collision`, moving the contract-preservation claim from code-review-confidence to test-evidence. The new `add_action('admin_notices', ...)` is hooked at default priority 10 (no explicit priority arg in `wp-component-editor.php:73`) — consistent with the consumer-registers-at-10 discipline. No `plugins_loaded` priority changes (confirmed via `rg -F "add_action('plugins_loaded'"` returning the two pre-existing entries at priority 5 and default).

- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`**: Both deviations on ftc-4-1 follow the In-Scope Override clause exactly. Each is bounded (one composer.json entry + lockfile regen; one `$id` override in `buildSchemaValidator()` with inline comment), each directly blocks the primary verification target (`make test`), and each is recorded with `pre_approved: true, budget_counted: false`. The meta-counter `meta.deviation_tracking.current_count` correctly remains at 0.

Both lessons were demonstrably effective: the prescriptions prevented known failure modes (a careless contributor would have removed `emitCollisionWarning` thinking it's redundant; a strict-scope contributor would have deferred the composer split and `$id` override to Phase 5).

### Suggested Actions

**No new lessons recommended** — the two prescribed lessons applied cleanly; no new patterns surfaced that warrant codification.

Two minor considerations, neither rising to a new-lesson threshold:

- The two-composer-stack discovery (Bedrock root + plugin) is project-specific operational knowledge, better captured as a sidebar in `generator/general.md` than as a portable lesson. See Section 1 Prompt Improvement Recommendation 1.
- The opis-`$id`-absolute requirement is a third-party library quirk, not a transferable architectural pattern. Better captured as a pre-approved-Deviation note in tasks that consume opis. See Section 1 Prompt Improvement Recommendation 2.

**Weight adjustments**: neither prescribed lesson needs a weight change. `wp-cross-plugin-hook-contract` (weight 3) demonstrated its value on this PHP task as it has on prior premium-architecture work; the test-evidence-vs-code-review-evidence sub-pattern (iter-2's fix) is already captured by lesson `acceptance-criteria` (weight 4) and need not be duplicated. `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) applied cleanly twice in one task — its weight-3 status is reaffirmed.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**Prompt effectiveness**: ftc-4-1's task prompt produced the intended structural deliverable: the generator built the three-variant error envelope, the screen-gated notice renderer, the six PHPUnit tests, and the opis composer dependency exactly as the task author described in `task-creation-result.md`. The two surprises (Bedrock vs plugin composer split, relative `$id` override) were both pre-anticipated by the In-Scope Override clause and resolved cleanly as Deviations. The screen-gating mirror pattern landed with one iter-2 fix (`sanitize_key` → `sanitize_text_field`), which the evaluator caught.

**Prompt issues**: One ambiguity surfaced — the prompt named `site/composer.json` as the composer target but did not mention the plugin-level `composer.json`. This is a project-specific friction that a generator following the prompt literally would have missed. The In-Scope Override clause absorbed the discovery cleanly, but the prompt could be sharpened (see Section 1 Prompt Improvement Recommendation 1).

**Template catalogue usage**: `generator/general.md` was the right base template — the deliverable was a PHP capture-and-surface implementation, not a refactor / React component / Playwright spec / skill implementation / REST endpoint. The six customisations recorded in the manifest held up at execution time:

1. Predecessor Output section citing ftc-3-1's `field-type.schema.json` — generator runtime-read ftc-3-1's generator+evaluator handoffs at session start, confirmed via process-reflection-generator's `predecessor_reads` block.
2. Bedrock composer sidebar with `make composer update opis/json-schema SITE=premium` invocation — generator used the correct invocation; the plugin-level composer was an addition, not a substitution.
3. In-Scope Override clause — fired twice cleanly with pre-approved-Deviation classification.
4. Cross-plugin contract preservation reminder for `emitCollisionWarning` — preserved verbatim.
5. Structural-marker citations (function names, identifiers) rather than bare line numbers — held up; no line-drift retries reported.
6. Six explicit PHPUnit test cases — all six discovered and passing via `--testdox`.

**Validations accuracy**: `[type-check, lint, test, php-test, browser]` was the correct array. The task author's documented decision to *extend* the validations from the global tasks index's `[type-check, lint, test, browser]` to include `php-test` was load-bearing — without it, the evaluator would have skipped `make test` and the new PHPUnit class would have been a silent ghost. The `--testdox` discovery verification caught the assertion-count delta between iter-1 (26) and iter-2 (28), proving the spy-assertion fix landed.

The deliberate-malform browser scenario surfaced exactly what it was designed to: the screen-gating fix (checkpoint 6) verified the three-slug whitelist, the parse-error and schema-error checkpoints verified the envelope-to-notice pipeline end-to-end. No browser checkpoint produced a false positive or false negative.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-4-1 | `templates/base/standard-pipeline.yaml` | 6 customisations | None structural — all customisations layered cleanly into `generator/general.md` + `evaluator/prompt.md` + `documentation/standard.md` |
| ftc-4-review | `templates/base/review-pipeline.yaml` | 6 customisations (per prompt template's adaptation appendix) | None — phase-review template's Appendix A pattern held up |

### Pattern Observations

Single-task phase, so n=1 for pattern detection. The observations below are flagged as candidate signals — actionable if they recur in another phase, not yet a basis for template change.

- **Customisation candidates**: none. The six customisations on `generator/general.md` were all task-specific (Predecessor Output, In-Scope Override, structural-marker citations) and don't generalise to other PHP tasks without context-specific tuning.
- **Context removal candidates**: n/a — no static context files were placed in the task folder (per the canonical-file-runtime-read pattern in `general.md`). Verified by `ls tasks/ftc-4-1/context/` returning nothing.
- **Optional step candidates**: none — all three pipeline steps (generator, evaluator, documentation) fired and produced load-bearing output.
- **Handoff format candidates**: the documentation handoff's "I described the spec.md update but never edited the file" pattern (see M2) is a single-instance candidate; if it recurs in a future phase review, the documentation template should add a trailing `git diff -- spec.md` audit step.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/standard.md` (Step 3a Assumption Validation Log audit clause)
- **Change**: After the documentation step claims to have updated an Assumption Validation Log row in spec.md, add a mandatory `git diff -- spec.md` audit step. If the diff is empty, the documentation step has not actually performed the edit and must do so before declaring the step complete.
- **Evidence**: ftc-4-1 documentation step described an A3 update narratively in `documentation-result-1.md` but never performed the `spec.md` table edit. The Phase 4 review (M2) surfaced the gap.
- **Rationale**: The Assumption Validation Log is the spec's contract with future readers — an unchanged "Pending" row for a now-validated assumption silently erodes that contract. The fix is mechanical and one-line in the documentation template.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/generator/general.md` (Bedrock composer sidebar)
- **Change**: Extend the Bedrock composer sidebar to name the two-composer-stack architecture (Bedrock root at `site/composer.json` + plugin-level at `site/web/app/plugins/<plugin>/composer.json`). When adding a runtime PHP dependency that PHPUnit must autoload, both files require updating and both lockfiles regenerating.
- **Evidence**: ftc-4-1 generator hit `Class "Opis\JsonSchema\Resolvers\SchemaResolver" not found` on the first `make test` run, then discovered and fixed the plugin-level composer.json. Recorded as Deviation 1.
- **Rationale**: This is project-specific operational knowledge that every future PHP-runtime-dependency-adding task in this project will encounter. Naming it up-front saves one iteration and prevents the same Deviation from recurring.

**Recommendation 3** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` (Large Output Handling section)
- **Change**: When persisted-to-file output is line-based (vs byte-based), suggest the evaluator first do a `Read(<path>, limit=1)` to get the total line count, then offset to ~total-30 for the trailing summary. The current "near-eof" guidance is ambiguous.
- **Evidence**: `process-reflection-evaluator.md` iter-1 reported one wasted offset-guess (offset=1500 on a 475-line file).
- **Rationale**: Minor tool-friction reduction; saves one round-trip per affected evaluation.

**Recommendation 4** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` (fast-path / targeted-fix section)
- **Change**: When a fast-path iteration's primary deliverable file is new (untracked), note that `git diff` produces no output for untracked files and direct the evaluator to Read at specific line ranges instead.
- **Evidence**: `process-reflection-evaluator.md` iter-2 addendum reported one round-trip cost from running `git diff` on the untracked test file before falling back to Read.
- **Rationale**: Minor friction; preserved as a candidate for batch-update in the next evaluator template refresh.

---

## Phase 4-Specific Analyses

### Appendix A — Loader Error Surfacing Verifications

#### A.1 Loader Error Envelope Audit

The three error variants in the code:

- **`parse`** (`AdminPages.php:578` and `:584`): `['file' => $filePath, 'type' => 'parse', 'error' => $message]` — matches `{file, type, error}`. PASS.
- **`schema`** (`AdminPages.php:611-616`): `['file' => $filePath, 'type' => 'schema', 'error' => $message, 'path' => $pointer]` — matches `{file, type, error, path}` with JSON-Pointer in `path`. PASS.
- **`collision`** (`AdminPages.php:521-526`): `['file' => $premiumFilePath, 'type' => 'collision', 'handle' => $handle, 'otherFile' => $freeFilePath]` — matches `{file, type, handle, otherFile}` structurally. PASS structurally.

**Verdict: PASS** for envelope structure. The collision envelope's semantic interpretation of which file is "the loser" surfaces backwards in the rendered notice — see M1. The envelope shape itself is correct.

**Evidence**: cited file:line for each envelope above.

**Findings routed to Section 1**: M1 (collision notice copy describes the merge direction backwards).

#### A.2 Screen-Gating Audit

`AdminPages::renderFieldTypeLoadErrors()` (`AdminPages.php:734-741`):

```php
$configPages = ['wce-config', 'wce-config-content-types', 'wce-config-edit'];
$page = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
if (!in_array($page, $configPages, true)) {
    return;
}
```

`ConfigFormHandler::renderAdminNotice()` (`ConfigFormHandler.php:103-107`):

```php
$configPages = ['wce-config', 'wce-config-content-types', 'wce-config-edit'];
$pageParam = isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '';
if (!in_array($pageParam, $configPages, true)) {
    return;
}
```

Side-by-side parity is exact: same `$_GET['page']` source, same `sanitize_text_field(wp_unslash(...))` chain, same three-slug whitelist, same `in_array(..., true)` strict comparison, same early-return shape. The only divergence is the local variable name (`$page` vs `$pageParam`), which is cosmetic.

Browser checkpoint 6 confirmed the gate works in practice: a parse-failure malform applied to `text.yaml` did NOT produce a notice on WP Dashboard (`/wp/wp-admin/index.php`), only on the three config-editor pages.

**Verdict: PASS**

**Evidence**: `AdminPages.php:737-741` and `ConfigFormHandler.php:103-107` (side-by-side comparison).

**Findings**: none.

#### A.3 XSS Hardening Audit

`renderFieldTypeLoadErrors()` (`AdminPages.php:751-779`) emission lines:

- `AdminPages.php:757`: `esc_html(wp_basename($error['file'] ?? ''))` — escaped + basenamed.
- `AdminPages.php:758`: `esc_html($error['error'] ?? '')` — escaped.
- `AdminPages.php:763`: `esc_html(wp_basename($error['file'] ?? ''))` — escaped + basenamed.
- `AdminPages.php:764`: `esc_html($error['error'] ?? '')` — escaped.
- `AdminPages.php:765`: `esc_html($error['path'] ?? '/')` — escaped (JSON-Pointer is the dynamic value).
- `AdminPages.php:770`: `esc_html($error['handle'] ?? '')` — escaped.
- `AdminPages.php:771`: `esc_html(wp_basename($error['file'] ?? ''))` — escaped + basenamed.
- `AdminPages.php:772`: `esc_html(wp_basename($error['otherFile'] ?? ''))` — escaped + basenamed.

The final `echo '<div class="notice notice-error is-dismissible"><p>' . $message . '</p></div>';` (`AdminPages.php:778`) emits `$message` without an additional escape — but every sprintf input was pre-escaped, so the composite string is safe. The literal `<div>` / `<p>` markup is static.

`wp_basename()` strips directory components from file paths — defence-in-depth against accidental information disclosure.

**Verdict: PASS**

**Evidence**: file:line citations above for each emission.

**Findings**: none (XSS-wise). M1 is a copy-correctness finding, not an XSS finding.

#### A.4 Cross-Plugin Contract Preservation Audit

- **Collision-warning emission preserved**: `AdminPages.php:697-700`:
  ```php
  protected function emitCollisionWarning(string $handle): void
  {
      error_log('[WCE] Premium field-type "' . $handle . '" overrides free plugin field-type with same handle');
  }
  ```
  Pre-Phase-4 and post-Phase-4 are identical (no `git diff` hunks on this method). `loadFieldTypes()` line 515 calls `$this->emitCollisionWarning($handle);` BEFORE adding the new error-envelope. The new envelope is additive; the existing channel is untouched.

- **Collision-warning verified by test**: `AdminPagesFieldTypeLoaderTest.php:297-299` (iter-2 addition):
  ```php
  $this->assertCount(1, $this->adminPages->collisionWarningsEmitted, 'emitCollisionWarning must fire for collision');
  $this->assertSame('my-field', $this->adminPages->collisionWarningsEmitted[0], 'emitCollisionWarning must receive the colliding handle');
  ```

- **`plugins_loaded` priorities unchanged**: `rg -F "add_action('plugins_loaded'" site/web/app/plugins/wp-component-editor/` returns two pre-existing entries (priority 5 + default) in `wp-component-editor.php:81-106`. Phase 4 added neither, and the git diff for this file shows only the one new `admin_notices` line at line 73.

- **New `admin_notices` hook at default priority 10**: `wp-component-editor.php:73`:
  ```php
  add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors']);
  ```
  No explicit priority argument — defaults to 10. Consistent with `wp-cross-plugin-hook-contract`'s consumer-registers-at-10 discipline.

**Verdict: PASS**

**Evidence**: `AdminPages.php:697-700` (emission preserved); `AdminPages.php:515` (call site preserved); `wp-component-editor.php:73` (new hook at default priority); `AdminPagesFieldTypeLoaderTest.php:297-299` (test evidence).

**Findings**: none.

#### A.5 Spec Acceptance Closure

Spec Acceptance Criterion #5: "The field-type loader catches parse and schema-validation failures per-file and surfaces them as admin notices on the config-editor admin page (verified via agent-browser by deliberately malforming a YAML)."

- **Per-file capture**: `AdminPages::scanFieldTypesDirectory()` (`AdminPages.php:555-631`) iterates files, wraps `Yaml::parseFile()` in `try/catch (ParseException)` (line 575-580), checks for non-array result (line 583-586), then runs JSON-schema validation when `$validator` is non-null (line 589-619). Each failure path appends to `$errors[]` and `continue`s — never throws.
- **Admin notice rendering**: `AdminPages::renderFieldTypeLoadErrors()` (`AdminPages.php:734-780`) iterates `$this->fieldTypeLoadErrors`, builds a type-specific message via sprintf, and emits one `notice notice-error is-dismissible` div per entry.
- **Hook registration**: `wp-component-editor.php:73` registers the method on `admin_notices`.
- **agent-browser verification**: evaluator handoffs `evaluator-result-1.md` (iter-1) and `evaluator-result-2.md` (iter-2) both record all six checkpoints (baseline-clean / parse-error-visible / after-restore / schema-error-visible / after-second-restore / screen-gating-verified) as PASS. Screenshots archived at `tasks/ftc-4-1/handoffs/screenshots/`.
- **Screen-gating**: three-slug whitelist `['wce-config', 'wce-config-content-types', 'wce-config-edit']` at `AdminPages.php:737`.

**Verdict: MET**

**Evidence**: cited above.

**Findings**: none routed from this appendix. The two findings M1 (collision copy backwards) and M2 (spec A3 unchanged) are routed from A.1 and A.6 respectively.

#### A.6 Spec Assumption A3 Status Update

Read `.context/praxis/specs/field-type-coverage-audit/spec.md:64`:

```
| A3 | Existing field-type loader collision warning is `error_log` only | Assumed (medium confidence) | Pending | Phase 4 iter-1 | Read `AdminPages.php:498-577` + grep for any surfacing call | project-plan.md |
```

`git diff 3fbd101f~1..3fbd101f -- spec.md` returns empty. The A3 row is unchanged.

`documentation-result-1.md` lines 32-36 describe the intended update but never perform it.

**Verdict: FAIL**

**Evidence**: `spec.md:64` (current state, unchanged); `git diff 3fbd101f~1..3fbd101f -- spec.md` (empty output); `documentation-result-1.md:32-36` (described intent).

**Findings routed to Section 1**: M2 (spec.md A3 row still reads "Pending").

---

## Recommendation: APPROVE

The Phase 4 deliverable is sound. Spec Acceptance Criterion #5 is met (verified via agent-browser across six checkpoints). The error envelope is correctly typed; screen-gating mirrors the canonical pattern byte-for-byte; XSS hardening is consistent; the cross-plugin collision-warning contract is preserved verbatim with test evidence. All five mechanical validations (type-check, lint, JS test, PHP test, browser) pass cleanly.

Two Medium findings (M1 collision notice copy backwards; M2 spec A3 row not updated) and one Low finding (L1 dead fallback branch) are non-blocking — they are corrective improvements, not safety or correctness gates. The phase can proceed to Phase 5 dependencies (ftc-5-1 depends on ftc-2-1 and ftc-4-1, both now passed), and the three findings can be addressed in a focused review-fix pass when bandwidth allows.

- **APPROVE**: changes are sound; the three Medium/Low findings can be addressed as a follow-up review-fix without blocking phase closure.
