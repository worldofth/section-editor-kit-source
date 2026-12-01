## Session 4 - 2026-06-29T00:00:00Z

### Task: bsh-2-review - Phase 2 review — Free-plugin config-load surfacing
**Status**: passed
**Complexity**: 1hr

### What was done

The Phase 2 review cycle completed with REQUEST_CHANGES remediation and validation, then documentation.

**Review execution:**
- Reviewed the single Phase 2 task `bsh-2-1` (commit `bffdf593`): mirror of `ConfigLoader::addAdminNotice` into `ConfigFileManager` with surfacing of three silent `ParseException` swallows and three free-suite regression tests.
- Full report: `.context/praxis/specs/boundary-safety-hardening/reviews/phase-2-review.md`

**Verdicts by dimension:**
- Mirror fidelity: PASS — byte-exact structural match (lines 430–435 in ConfigFileManager vs. lines 467–472 in ConfigLoader)
- Over-surfacing guardrail: PASS — all three composed messages use `basename()`, no absolute paths concatenated
- Three-site completeness: PASS — constructor `.wce.yml`, `listSections()`, and `listPostTypes()` all surfaced; `readFile`/`duplicateFile` correctly ruled out as re-throw sites
- Validation gate: PASS — both PHP suites green (Free: 462 tests / 1398 assertions; Premium: 254 tests / 1353 assertions)
- Test assertion strength: PASS — each test asserts callback registration and captures basename in output; would fail against unfixed code
- Fixture isolation: PASS — malformed YAML in throwaway tmp dir, no tracked config mutated

### Findings

| Severity | Count | Status |
|---|---|---|
| Critical | 0 | — |
| High | 0 | — |
| Medium | 0 | — |
| Low | 1 | Fixed |

**L1 — Over-surfacing guardrail lost automated regression pin**
- Status: REQUEST_CHANGES (fixed)
- Iteration-2 generator correctly removed the `assertStringNotContainsString($this->themeDir, $out)` assertion because Symfony's `ParseException` text embeds an absolute path outside our control.
- However, the guardrail was then verified only by positive `assertStringContainsString(<basename>)`, which would pass even if the prefix regressed from `basename($absolutePath)` to `$absolutePath`.
- Remediation: Added explicit prefix-shape assertions to all three H3 tests (`test_malformed_wce_yml_triggers_admin_notice`, `test_malformed_section_yaml_triggers_admin_notice`, `test_malformed_post_type_yaml_triggers_admin_notice`) asserting the composed basename-form prefix string, esc_html'd to match rendered output.
- Implementation file: `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php`
- Examples of applied assertions:
  - `assertStringContainsString(esc_html('WP Component Editor: Failed to parse ".wce.yml"'), $out)`
  - `assertStringContainsString(esc_html('WP Component Editor: Failed to parse section config "bad-section.yaml"'), $out)`
  - `assertStringContainsString(esc_html('WP Component Editor: Failed to parse post-type config "bad-type.yaml"'), $out)`

### Human Decisions

All three decision gates resolved:

**Decision 1 — Code Findings**: REQUEST_CHANGES
- Approved: L1 remediation (automated prefix-shape regression pin per scope)
- Scope constraint: Do NOT re-introduce `assertStringNotContainsString($absolutePath, $out)`; assert the operator-facing composed prefix instead

**Decision 2 — Lessons**: No recommendations
- The `has_action()` boolean-vs-count test bug in iteration-1 is homed as a template improvement (Decision 3), not a lesson

**Decision 3 — Template Catalogue**: Approve R1 + R2
- **R1**: In `templates/generator/general.md` (admin-notice / hook-registration guidance), note that `has_action(string $tag)` returns boolean, not a count; prescribe `$GLOBALS['wp_filter'][$tag]->callbacks` traversal or `do_action` + output-capture as registration proof
- **R2**: In `templates/evaluator/prompt.md` (over-surfacing guardrail guidance), note that `assertStringNotContainsString(<absolutePath>, $out)` is inadequate when the notice includes `$e->getMessage()`; assert the composed basename-form prefix instead (esc_html'd form when applicable)

### Remediation applied

**Code changes (L1):**
- File: `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php`
- Modified three test methods to add esc_html'd prefix-shape assertions pinning the composed basename-form prefix

**Template catalogue changes (R1, R2):**
- File: `.context/praxis/templates/generator/general.md` — Added Admin-notice / hook-registration sub-block under Malformed-input edge-case tests guidance, documenting `has_action()` boolean return and prescribing reliable registration-proof methods
- File: `.context/praxis/templates/evaluator/prompt.md` — Added Over-Surfacing Guardrail Audit subsection under Phase 3 Qualitative Code Review, documenting inadequacy of negative-path assertions when error messages embed absolute paths
- File: `.context/praxis/templates/composition-diagram.md` — Updated Generator Templates and Evaluator Templates subsections to sync composition metadata with the two new subsections

### Deferred findings

None. L1 was fully remediated per decided scope.

### Lessons applied

Per Decision 2, no new lessons were recommended and no existing lessons were modified. The review-fix step did not apply any lesson changes. `lessons/index.yaml` remained untouched.

### Validation

Gate: `make test` (both PHP suites per `config/commands.json` → `php-test`).

- Free suite: `OK, but incomplete, skipped, or risky tests! Tests: 462, Assertions: 1401, Skipped: 1.`
  - Assertion count rose from baseline 1398 to 1401 — exactly the three new prefix-pin assertions
  - The 3 H3 tests pass with the new assertions; esc_html'd-prefix comparison matches rendered notice output
- Premium suite: `OK (254 tests, 1353 assertions)`
- Exit 0 — GREEN across both suites

The template edits (R1, R2, composition-diagram) are markdown-only and do not affect the PHP suite.

### Assumption Validation Log audit

The spec's Assumption Validation Log contains three rows:
- **A1** (error_log / [WCE] sink): Phased to Phase 1 — not in scope for Phase 2
- **A2** (H4 log signal/noise): Phased to Phase 3 — not in scope for Phase 2
- **A3** (sectionPath / PreviewFailure cluster): Marked `Confirmed` at spec authoring — no audit needed

No edits made to the AVL; the log was walked and confirmed no row applies to Phase 2.

### Follow-on tasks

None carried forward. The review-fix step fully addressed all requested remediation and template improvements. Re-review was recommended by the review-fix step and is implicit in standard phase-review closure.

### Next action

Phase 2 is clean. The next pending task is `bsh-3-1` (H4 upgrade), which has no dependencies and is now eligible for dispatch.

---
