## Session 12 - 2026-09-01T00:00:00Z DEVIATION SESSION

### Task: skt-3-3 - Branch PreviewController::renderTemplate full-page path to WP-native load_template
**Status**: passed
**Complexity**: 4hr

### What was done

`PreviewController::renderTemplate()` now dispatches on render mode to branch full-page rendering:
- Added `renderMode()` seam delegating to `SectionRenderer::renderMode()`, mirroring skt-3-2's idiom exactly
- Added `renderClassicTemplate()` helper that uses `ob_start()`, `load_template()`, and `ob_get_clean()` to buffer classic theme output
- Added `locateClassicTemplateFile()` seam wrapping `locate_template()` to enable isolated testability
- Sage path (`view()->share('_sek_data', ...) + view($template)->render()`) remains byte-identical
- Five new tests cover: classic mode routing, Sage mode unchanged, both injectors still run in classic mode, popup mode still skips injectors in classic, and missing template returns empty string
- All tests use temp `.php` fixture files isolated to `sys_get_temp_dir()`, wired through `createTempClassicTemplateFile()` and `tearDownClassicTemplateFileFixtures()`

### Deviations from Plan

**Expected approach:**
The task prompt's recommended-design code block called `locate_template()` directly within `renderClassicTemplate()`, with no intermediate seam.

**Reality required:**
The generator added a protected `locateClassicTemplateFile(array $templates): string` seam wrapping the bare `locate_template()` call.

**Why the deviation:**
`locate_template()` resolves against WordPress's real active-theme globals (`STYLESHEETPATH`/`TEMPLATEPATH`), which cannot be cheaply repointed the way `SectionRenderer::resolveTemplateFile()`'s `sek/theme_directory` filter allows for the classic per-section branch. Without a seam, the five named coverage bullets would all depend on whatever theme happens to be active in the WP test-suite fixture, and the "missing template returns empty string" case would very likely be unreachable (nearly every real theme ships an `index.php` fallback). The seam is a single-line passthrough in production (`return (string) locate_template($templates);`) with no behavioural change, mirroring the existing `createAssetLoader()` overridable-seam precedent on this same class.

**What assumption was wrong:**
The prompt assumed `locate_template()` could be directly called and tested against the fixture environment the way `SectionRenderer::resolveTemplateFile()` is tested via the `sek/theme_directory` filter. The underlying assumption is false: `locate_template()` has no plugin-owned equivalent filter; it uses WordPress's own internal globals exclusively.

**What this teaches us:**
Testability seams are justified when a hard-to-fixture WordPress global sits at the critical path of a unit-test decision point. The seam is not architectural drift — it is a thin, behaviour-preserving delegation that exercises MORE real production code (the full `renderClassicTemplate()` body, the `ob_start()`/`load_template()` buffering pattern, the page/single template-hierarchy logic) than the alternative overrides (which would have stubbed out the entire method or required a disposable theme on disk).

**Impact on remaining tasks:**
The classic starter-kit theme's `page.php`/`single.php` (skt-6-1) inherits two obligations from this branch: (1) emit `wp_footer()` before a literal `</body>` for the injectors to anchor, and (2) render sections via the plugin's render primitive (`sek()->getData()` / `SectionRenderService`), reading whichever `setOverride()` value is active at render time. Both are unchanged plumbing skt-3-1 already established. The phase 3 spec is unaffected; the deviation does not shift any downstream scope or plan.

### Disposition Shifts

**Reinforced patterns:**
- Overridable seams for testability (the `createAssetLoader()` precedent) are the right shape when a WordPress global cannot be cheaply fixtured; using them does not introduce architectural drift.
- Cross-source schema parity is achieved when both branches (Sage and classic) dispatch at a single point (`renderTemplate()` here, `callView()` in skt-3-2), use identical seam names and signatures (`renderMode()` byte-for-byte), and return equivalent shapes on all paths (early returns on unresolvable paths, buffered output on success).
- Test isolation via temp files under `sys_get_temp_dir()` with unconditional cleanup in `tearDown()` scales to multi-fixture scenarios (five tests, each with its own `.php` file).

**Challenged patterns:**
None. The deviation validated existing patterns rather than challenging them.

**New patterns emerged:**
- When a WordPress global (`locate_template()`, `load_template()`) blocks fixture repointing via the normal `sek/` filter mechanism, a seam that preserves production behaviour (one-line passthrough) is preferable to alternative workarounds (override the method, create a throwaway theme on disk) because it exercises more real code while remaining test-isolated.

### Validations

- Free plugin suite: 513 tests, 1602 assertions — all passed, including the 5 new tests
- Premium plugin suite: 257 tests, 1342 assertions — all passed (popup path exercised and not regressed)
- Syntax check: `docker exec -i sek_free_php_cli php -l` — "No syntax errors detected" for both `PreviewController.php` and `PreviewControllerTest.php`
- Branch-shape grep: `renderMode()` seam, classic branch dispatch, WP-native primitives all present exactly once
- Injector-untouched grep: `git diff` shows 89 insertions, 0 deletions — no changes to `injectPreviewScripts()` or `injectDetectionWarnings()` bodies

### Lessons Applied

- `cross-source-schema-parity` — The classic and Sage full-page branches are observationally equivalent at every parity point: `renderMode()` seam mirrors skt-3-2's idiom byte-for-byte; `ob_start()` + isolated-render pattern mirrors skt-3-2's `includeClassicTemplate()`; both branches return `''` on unresolvable path; classic output contains literal `</body>` for injectors to anchor (proved by `test_renderFullPage_classic_mode_still_runs_both_injectors`); popup path stays asymmetric identically in both modes.

- `premium-suite-default-test` — All five new tests live in the existing `PreviewControllerTest.php` which the default `make test` already runs unconditionally. No test is gated behind an env var or `@group`. The change is entirely free-plugin-scoped.

- `handoff-runtime-read` — Re-read skt-3-1's and skt-3-2's handoffs at runtime rather than trusting the task prompt's line-number references, and cross-checked skt-3-2's "Contract for skt-3-3" prose against the LIVE `SectionRenderServiceTest.php` body, which surfaced the exact namespace-prefix assertion shape needed for the Sage-mode oracle before any test was run.

- `fixture-isolation-for-round-trip-tests` — Every classic-mode `.php` template file used by the new tests lives under `sys_get_temp_dir()` (a fresh `uniqid()`-suffixed `.php` file per fixture call), created via `createTempClassicTemplateFile()` and deleted unconditionally in `tearDownClassicTemplateFileFixtures()` (called from `tearDown()`). No committed theme directory is ever touched.

### Coordination Notes

`COORDINATION-NOTE (closed: phase-6-review): [skt-3-3] site/web/app/themes/[classic-theme]/page.php — Classic full-page render requires `wp_footer()` before a literal `</body>` so injectors anchor; must emit `wp_footer()` in skt-6-1 for detection warnings and live-reload script injection to fire (deferred: skt-6-1 owns the theme file)` — RESOLVED by skt-6-1: the envelope was split header.php/footer.php (recorded deviation); `footer.php` emits `wp_footer()` then the literal `</body>` (with an inline no-reformat warning), and the skt-6-1 evaluator live-confirmed exactly one `</body>` with both preview injectors fired.

### Next action

- Phase 3 review awaits (skt-3-review is the next pending task, unblocked by skt-3-3's passage)
- All three Phase 3 tasks (skt-3-1, skt-3-2, skt-3-3) are now complete and ready for phase-level review
