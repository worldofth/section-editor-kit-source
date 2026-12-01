# Review Fix Result — bsh-2-review (Phase 2): Free-plugin config-load surfacing (H3)

Inline execution. Decided scope from `handoffs/human-decision-result-1.md`: REQUEST_CHANGES on L1
(code), Approve template edits R1 + R2, no lessons. All four items addressed.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1 — over-surfacing guardrail has no automated regression pin | Low | Fixed | Added a positive basename-form-prefix assertion to all three H3 tests in `ConfigFileManagerTest.php`. Did NOT re-introduce the removed `assertStringNotContainsString($absolutePath, $out)` check. |

### L1 fix detail

File: `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php`

Each of the three H3 tests now captures the rendered `admin_notices` output and asserts the
deliverable's composed basename-form prefix is present. Because the notice is `esc_html`'d before
output (`ConfigFileManager::addAdminNotice`, line 433: `echo '…' . esc_html($message) . '…'`), the
literal prefix contains `"` characters that WordPress escapes in the rendered HTML. Asserting the raw
literal would spuriously fail, so the assertion compares against `esc_html(<expected prefix>)` — pinning
the exact composed shape the deliverable produces:

- `test_malformed_wce_yml_triggers_admin_notice` →
  `assertStringContainsString(esc_html('WP Component Editor: Failed to parse ".wce.yml"'), $out)`
- `test_malformed_section_yaml_triggers_admin_notice` →
  `assertStringContainsString(esc_html('WP Component Editor: Failed to parse section config "bad-section.yaml"'), $out)`
- `test_malformed_post_type_yaml_triggers_admin_notice` →
  `assertStringContainsString(esc_html('WP Component Editor: Failed to parse post-type config "bad-type.yaml"'), $out)`

Source prefixes verified against `includes/ConfigFileManager.php` lines 39 / 114 / 162. The pin fails if
the prefix regresses from `basename($absolutePath)` to `$absolutePath`, and does NOT collide with
Symfony's trailing absolute-path text embedded in `$e->getMessage()` (the assertion only checks the
basename-d prefix our code composes, not the full message). The pre-existing positive
`assertStringContainsString('<basename>', $out)` checks are retained as the basename-present proof; the
new assertions are the prefix-shape pin layered on top.

## Deferred Findings

None. The single Low finding was fully remediated per the decided scope.

## Lesson Changes Applied

None. Decision 2 recorded no lesson recommendations (the `has_action`-boolean misstep is homed as the
R1 template edit, not a lesson). `lessons/index.yaml` untouched; `total_lessons` unchanged.

## Template Catalogue Changes Applied

Both approved edits applied inline, plus the `composition-diagram.md` sync (subsection + Template
Reference entry) for each.

- **R1 — `.context/praxis/templates/generator/general.md`**: Added an **Admin-notice / hook-registration
  assertions** sub-block to the existing "Malformed-input edge-case tests" guidance. States
  `has_action(string $tag)` returns boolean (or a specific callback's integer priority), never a callback
  count, so it cannot back a before/after registration delta. Prescribes two reliable proofs: (1) a
  `$GLOBALS['wp_filter'][$tag]->callbacks` count delta (noting `WP_Hook::count()` is unavailable in this
  WP version — traverse `->callbacks` directly); (2) `do_action` + output capture, which doubles as the
  over-surfacing-guardrail proof. Cites bsh-2-1 iteration-1.

- **R2 — `.context/praxis/templates/evaluator/prompt.md`**: Added an **Over-Surfacing Guardrail Audit
  (Error-Notice / Path-Disclosure Tasks)** subsection under Phase 3 (Qualitative Code Review). States
  `assertStringNotContainsString(<absolutePath>, $out)` is NOT an adequate over-surfacing assertion when
  the notice embeds `$e->getMessage()` (third-party messages such as Symfony's
  `ParseException::getMessage()` embed the absolute path the deliverable does not control); the meaningful
  check is positively asserting the basename-form composed prefix (esc_html'd form when escaped). Flags a
  test relying solely on the negative-path assertion as an unpinned guardrail. Cites bsh-2-review L1.

- **Composition-diagram sync — `.context/praxis/templates/composition-diagram.md`**: Updated the
  `generator/general.md` subsection (under Generator Templates) and its Template Reference list entry to
  note the new Admin-notice / hook-registration sub-block; updated the `evaluator/prompt.md` subsection
  (under Evaluator Templates) and its Template Reference list entry to note the new Over-Surfacing
  Guardrail Audit subsection. Both with the bsh-2-review provenance.

## Validation

Gate: `make test` (both PHP suites, per `config/commands.json` → `php-test`). Run AFTER the test edits.

- **Free suite**: `OK, but incomplete, skipped, or risky tests! Tests: 462, Assertions: 1401, Skipped: 1.`
  Assertion count rose from the review's baseline 1398 to 1401 — exactly the three new prefix-pin
  assertions. The 3 H3 tests pass with the new assertions, confirming the esc_html'd-prefix comparison
  matches the actual rendered notice output.
- **Premium suite**: `OK (254 tests, 1353 assertions)`.
- Exit 0. GREEN across both suites.

The template edits (R1, R2, composition-diagram) are markdown-only and do not affect the PHP suite; no
re-run required after them.

## Recommendation

Re-review to verify the remediation. L1 is closed at the source (the guardrail now has an automated
prefix-shape pin in all three H3 tests) and the gate is green across both suites. R1/R2 are future-task
prompt refinements with composition-diagram parity maintained.

## Boundaries Honoured

No `git add`/`git commit` run (orchestrator owns commits). No progress session written and no task status
updated (documentation step owns those). Only read-only git (`git status`/`make ps`) used.
