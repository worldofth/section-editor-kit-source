## Session 11 - 2026-09-01T00:00:00Z

### Task: skt-3-2 - Branch SectionRenderService::callView to include a PHP file in classic mode
**Status**: passed
**Complexity**: 4hr

### What was done

The generator implemented a well-specified seam for branching per-section rendering to support classic (non-Blade) PHP themes. The implementation added three new methods to `SectionRenderService`:

1. **`renderMode(): string`** — a protected seam that delegates to `SectionRenderer::renderMode()`, following the same overridable-seam pattern used elsewhere in the codebase (`PreviewController::createAssetLoader()`). This allows test doubles to force classic mode without registering the WordPress filter.

2. **`callView()` branching** — the method that every per-section render funnels through now checks `if ($this->renderMode() === 'classic')` and routes to the new classic branch; otherwise, the Sage branch (`view($templatePath, $viewData)->render()`) is untouched and byte-identical to before this task.

3. **`includeClassicTemplate(string $templatePath, array $viewData): string`** — resolves `$templatePath` via `SectionRenderer::resolveTemplateFile()`, throws `\RuntimeException` on `null`, and `ob_start()`s an include inside a static closure receiving only `$data` and `$sekAttr` as named parameters. No `extract()` of the full array; no access to `$this` or other internals.

Files changed:
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — added renderMode() seam, branched callView(), added includeClassicTemplate() helper
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` — added four new tests plus test-double `ClassicModeSectionRenderService` and temp-theme-dir fixture helpers

### Decisions Made

**Seam pattern**: Used a protected overridable method (`renderMode()`) instead of wiring the WordPress filter directly into `callView()`. This mirrors the existing test-double pattern (`PreviewController::createAssetLoader()`, `TestableSectionRenderService`) and lets tests force classic mode without filter registration/teardown ceremony.

**Isolated-closure include**: The classic branch `include`s the resolved file inside a static closure that receives only `(string $__file, array $data, string $sekAttr)`. This enforces the same scope boundary that Blade's view already enforces — no access to `$this`, `$templatePath`, or other service internals. Prevents accidental coupling to private state.

**Error path**: Unresolvable paths throw `\RuntimeException` immediately; the caller (`renderSectionInstance()`) catches it with the pre-existing try/catch that already decorates it as a `sek-preview-error` div. No second error shape introduced; the classic and Sage paths produce identical error decoration.

### Validations

**Iteration 1 (generator):**
- Hand-traced all four new tests' control flow line-by-line
- Verified namespace-qualified `view()` call produces the oracle signal (undefined-function error) in test environment (no Acorn/Sage loaded)
- Confirmed only two files modified; no stray fixture corruption
- No syntax errors via `php -l`

**Iteration 1 (evaluator):**
- `make test` ran free suite: 508 tests total, 1 failure in the new Sage-mode-unchanged test
- Failure: regex assertion `/undefined function view\(\)/` couldn't match PHP's namespace-qualified `Call to undefined function SEK\view()` message
- Production-code source-shape checks passed: branch seam present, resolveTemplateFile called, ob_start/isolated-closure pattern intact, no extract() call
- Phase 3 (qualitative review) skipped per prompt gate (test failure)

**Iteration 2 (generator):**
- Replaced the failing regex assertion with a try/catch plus two substring checks (`assertStringContainsString('undefined function', ...)` and `assertStringContainsString('view()', ...)`)
- Substring approach tolerates the SEK\ namespace prefix PHP actually emits
- No production code changed; SectionRenderService.php carried forward byte-identical from iteration 1
- Verified syntax

**Iteration 2 (evaluator):**
- `make test` ran both suites end-to-end for the first time (free failure from iteration 1 cleared the gate)
- Free suite: 508 tests passing (1 skipped, pre-existing)
- Premium suite: 257 tests passing
- All four named skt-3-2 tests passed: classic-mode include-and-return, classic-mode unresolvable-path → error decoration, Sage-mode-unchanged (now fixed), render-walker end-to-end covering REST `/render-content`
- Phase 3 qualitative review passed: all six review dimensions checked (cross-source parity, scope isolation, path safety, Sage unchanged, blast radius, test isolation)

### Issues Encountered and Fixed

**Iteration 1 failure: Test assertion could not account for PHP namespace-qualified error message**

- **What broke**: The test `test_callView_sage_mode_is_unchanged_and_still_routes_to_view` asserted that an attempt to call the undefined global `view()` helper would throw `\Error` with a message matching `/undefined function view\(\)/`. However, since `SectionRenderService.php` declares `namespace SEK;`, PHP reports the namespaced form of the undefined function (`Call to undefined function SEK\view()`) in the error message, not the bare global form. The regex required `view()` to immediately follow `function `, so it could never match `SEK\view()`.
- **Why it happened**: The test's oracle strategy was sound — using the absence of the Acorn-provided `view()` helper as proof that the Sage branch was reached — but the assertion didn't account for PHP's namespace-qualified error reporting when looking up unqualified function calls from within a namespace.
- **How fixed**: Replaced the regex assertion with a try/catch and two substring checks. Both `'undefined function'` and `'view()'` are genuine substrings of `Call to undefined function SEK\view()` regardless of the namespace prefix, so the assertion now passes deterministically.
- **Learning**: Unqualified function calls inside a namespace that fail to resolve in both the current namespace and global scope produce an error message with the namespaced form (`SEK\view()`) not the bare form, and test assertions should account for this. Added inline comment to the test explaining this behavior for future maintainers.

### Lessons Applied

**`cross-source-schema-parity`** (weight 5) — The classic and Sage branches are observationally equivalent to their consumers at every parity point:
- *`$sekAttr` threading identical*: `includeClassicTemplate()` reads `$viewData['sekAttr']` and exposes it as `$sekAttr` to the included file, exactly as Blade reads it. Proved by `test_classic_mode_includes_resolved_file_and_returns_buffered_output`, where a classic template emitting `<section' . $sekAttr . '>...` produces `data-section-id="sec-99"` findable by the same needle `PreviewController::renderFragments()` checks.
- *Point B stays id-free*: Both `test_classic_mode_unresolvable_path_throws_and_caller_decorates_as_preview_error` and `test_classic_mode_end_to_end_via_render_walker_covers_rest_render_content_route` verify `$sekAttr = ''` is passed through `renderSectionInstance()` in classic mode (point B), so no `data-section-id` leaks into REST output.
- *Error decoration identical*: Unresolvable paths throw `\RuntimeException` which is caught by the same pre-existing `catch (\Throwable $e)` block that handles Sage-path errors — the identical `sek-preview-error` div is produced, no second error shape introduced.
- *Strict comparator*: Three of four new tests use `assertSame()` for exact string matches (not substring containment alone), proving the output shape is exactly right, not just approximately similar.

**`premium-suite-default-test`** (weight 2) — All four new tests live in the plugin's existing `SectionRenderServiceTest.php`, which the default `make test` (`php-test` validation) runs unconditionally. Both free (508) and premium (257) suites passed end-to-end, confirming the default-`make test` gate runs both. No test was gated behind an env var or `@group`. Nothing was added to the premium suite by this task (the classic branch is a free-plugin-only change; premium plugins were not touched).

### Coordination Notes

skt-3-1 left an open coordination note naming skt-3-2 as a consumer of `renderMode()`/`resolveTemplateFile()`. This task has now consumed that contract — the `renderMode()` seam delegates to `SectionRenderer::renderMode()` (added in skt-3-1) and `includeClassicTemplate()` calls `SectionRenderer::resolveTemplateFile()` (also added in skt-3-1). This consumption is complete and should be noted as closed (skt-3-2).

skt-3-2 does NOT emit a fresh coordination note to skt-3-3. The generator handoff for skt-3-3 contracts is clearly documented (mirror the same seam pattern on `PreviewController`, decide how classic page template receives data equivalent to `view()->share()`, confirm whether full-page unresolvable templates need error decoration).

### Next Action

Task is passed and ready for closure. The next pending task in Phase 3 is skt-3-3, which branches `PreviewController::renderTemplate()` for full-page preview using the same seam pattern established here.
