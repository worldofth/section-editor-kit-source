# Review Handoff: ce-2-review (Phase 2)

## Report location

Full phase review report written to:
`/data/projects/wp-component-editor/.claude/specs/config-editor/reviews/phase-2-review.md`

## Verdict

**REQUEST_CHANGES**

Phase 2 is structurally sound — the React editor mounts correctly on the new admin pages, the DOM contract matches `MetaBox` (minus the `data-cms` tag as intended), asset enqueuing is correct on both post-editor and config-editor screens, and the screenshot evidence is real. 204/204 PHP tests pass and all five browser checkpoints pass.

However, the save path has two independent blockers that neither the unit tests nor the browser checkpoints exercised:

1. **H1 — `ConfigFormHandler` still uses `edit_themes`.** Iteration 2 of ce-2-1 correctly switched all six sites in `AdminPages.php` from `'edit_themes'` to `'manage_options'` in response to the evaluator's iteration-1 finding about `DISALLOW_FILE_EDIT` stripping the capability. But the fix was not extended to `ConfigFormHandler.php:29`, which handles the `admin_post_wce_save_config` action the new form posts to. On the dev environment (which defines `DISALLOW_FILE_EDIT=true` in `config/application.php`), clicking "Save Config" on the new edit/create page will trigger `wp_die('Insufficient permissions.')`. Unit tests pass because `WP_UnitTestCase` does not load `config/application.php`.

2. **H2 — `wce_config_action` hidden field is never emitted.** `renderEditorPage()` outputs `action`, `wce_config_type`, and `wce_config_path` hidden inputs but omits `wce_config_action`. `ConfigFormHandler::handleSubmission()` reads `$_POST['wce_config_action']` and defaults to `'update'` when missing, so every submission from the new create page will fall through the wrong branch and ultimately call `writeFile('', ...)` which fails path validation. The user sees an unrecoverable error.

Neither blocker was caught because the browser-test scenarios stopped at "editor mounts and hidden input syncs" — nobody clicked Save Config and verified the round-trip.

## Top findings summary

- **C**: None
- **H**: 2 (H1 `ConfigFormHandler` capability, H2 missing `wce_config_action`)
- **M**: 4 (M1 dead `renderCreatePage()`, M2 double `urldecode`, M3 non-idiomatic submenu title, M4 hardcoded test config with no Phase 3 anchor)
- **L**: 4 (brittleness, duplicate filter registration, `admin_notices` allowlist gap, structural test-assertion improvements)

## Blocking fixes required before Phase 3

1. `ConfigFormHandler.php:29`: change `'edit_themes'` → `'manage_options'`
2. `AdminPages.php` `renderEditorPage()`: emit `<input type="hidden" name="wce_config_action" value="{create|update}">`
3. Add a browser-test scenario that submits the form end-to-end (fill → click Save → verify success notice → verify YAML written to disk)

Recommended to also fold in M1 (remove dead `renderCreatePage()`) and M2 (remove double `urldecode`) during the same review-fix pass — both are cheap and both remove real footguns.

## Validation during this review

- `make test`: 204/204 PHPUnit tests passing (538 assertions) — confirmed.
- Type-check / lint / build: N/A for this phase (no TypeScript changes).
- Re-examined the five browser-checkpoint screenshots at `tasks/ce-2-1/handoffs/screenshots/` — render mount is genuine, save path is absent from coverage.

## Key files read as source of truth

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (the subject)
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` (cross-cutting consumer missed by the fix)
- `site/web/app/plugins/wp-component-editor/includes/MetaBox.php` (DOM contract reference)
- `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (ESM module enqueue reference)
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (hook wiring)
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (test coverage)
- `site/web/app/plugins/wp-component-editor/tests/ConfigFormHandlerTest.php` (confirms edit_themes check still tested but not under DISALLOW_FILE_EDIT conditions)
- Task handoffs: generator-result-1, evaluator-result-1, generator-result-2, evaluator-result-2, documentation-result-1, task-creation-result
- Progress: session-005.md
- Phase 1 review report: `reviews/phase-1-review.md` (to confirm which prior-phase recommendations remain unactioned)

## Cross-phase observations

- Two of the Phase 1 review's Section 3 recommendations remain unactioned and have now been repeated for Phase 2: (a) create a PHP-specific evaluator template variant that strips TypeScript checks by default, and (b) update the evaluator template to instruct `git status` + direct file reads in worktree scenarios. Both friction points recurred verbatim in ce-2-1. These should be resolved before Phase 3 begins.
- The architecture diagram at `.claude/diagrams/architecture/overall-architecture.md` was correctly updated by the documentation step with a parallel mount path node and a 2026-04-09 changelog entry.
- Progress tracking is current: session-005.md written, `progress/index.yaml` updated to `total_sessions: 5`, `tasks/index.yaml` shows `ce-2-1: passed`. No bookkeeping gaps.
