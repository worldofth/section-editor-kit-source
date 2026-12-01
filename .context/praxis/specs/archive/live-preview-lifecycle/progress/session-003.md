## Session 3 - 2026-07-16T14:00:00Z

### Task: lpl-2-1 - Invert the anchor contract in both render engines
**Status**: passed
**Complexity**: 4hr

### What was done

**Server-side anchor inversion**: Inverted the fragment and full-page preview anchor contract so sections carry their own marker via a `$sekAttr` view variable instead of a plugin-owned wrapper div.

**Four threading points** (all implementing the `$sekAttr` parameter):
- Point A — `SectionRenderService::renderSection()` (fragments engine): gained `string $sekAttr = ''` parameter, forwarded into view data
- Point B — `SectionRenderService::renderSectionInstance()` (REST `render-content` / Yoast consumer): unconditionally passes `'sekAttr' => ''`
- Point C — `sek-section.blade.php` (full-page, popup, live pages, recursive `__global_wrapper__`): computes `$sekAttr` once at top via preview-context gate, threads into include data
- Point D — Plugin-owned fragment error divs: unchanged (already carry `data-section-id` directly)

**`SectionRenderer::isPreviewContext()` predicate**: Static method returns `true` exactly during full-page and popup preview renders (when `$overrides` is set), `false` for fragments and live pages.

**Detection with fallback** (`renderFragments`): After rendering, checks if `data-section-id="{id}"` appears in output. On miss, wraps fragment in legacy `<div data-section-id>` and appends warning to `warnings` array.

**Full-page detection warnings** (`renderFullPage`): After rendering, detects expected section ids and injects `console.warn()` tags for missing ones (excluding `__global_wrapper__` instances by design).

**Fragments payload shape** (Phase 3 ground truth): `{ fragments: Record<sectionId, html>, warnings?: Array<{ sectionId, templatePath, message }> }`. Warnings present only when non-empty.

**Attr contract ground truth**: 
- Full contract: `' data-section-id="' . esc_attr($id) . '"'` (leading space included) when in preview context
- Empty string `''` for REST render-content and resolved global-section children
- Live pages render empty string (no marker emitted)

**Dead-code removal**: `renderEnvelope()` method and `include_envelope` request-handling branch deleted (per `refactors-replace` lesson).

**Test coverage**: Three new test stubs drive detection/fallback scenarios; `TestablePreviewController` rewritten to mirror migrated-template production shape; `isPreviewContext()` truth table covers full/popup/fragments/live transitions.

### Intermediate State Disposition
- **Templates**: All still unmarked until lpl-2-2 (task deliberately left them unchanged)
- **Fragment delivery**: Fallback-wrapped when unmarked (detection catches missing marker, auto-wraps with warning)
- **Full-page previews**: Warn per template via console.warn() injection before `</body>`
- **Live pages**: Anchor-free (render empty `''` via `isPreviewContext()` gate)
- **Error divs**: Retain `sek-preview-error` class; carry preview-gated `{!! $sekAttr !!}` (empty on live pages)

### Decisions Made

- **Testability seam needed**: Added protected `callView()` method to `SectionRenderService` because `view()` helper is undefined in plugin-only PHPUnit bootstrap (Sage theme never loads). This seam was necessary to test "renderSection forwards a supplied `$sekAttr`" without a hand-rolled substitute. It is a pure pass-through to the same `view()` call and changes no production behavior.

- **Fallback shape unchanged**: The legacy wrapper div emitted by detection uses the pre-existing `htmlspecialchars($id)` form (not the new `esc_attr($id)` form), preserving byte-identical fallback output when templates remain unmarked.

- **Global-wrapper exclusion by name**: Detection explicitly excludes `__global_wrapper__` instances because they render through premium-resolution action with no template of their own; their children carry `$sekAttr = ''` by design.

- **Substring detection only**: Used `str_contains()` not DOM parsing. Detection needle and marker both built from identical `esc_attr($id)` expression (via shared local `$escapedId`), guaranteeing structural parity.

### Validations
- PHP-test (free suite): 476 tests / 1438 assertions / 1 pre-existing skip — PASS
- PHP-test (premium suite): 261 tests / 1369 assertions — PASS
- Type-check: PASS
- Lint: PASS
- Test (Vitest): 131 test files / 2054 tests — PASS
- Build (free): `tsc -b && vite build` — PASS
- Build (premium): `tsc -b && vite build` — PASS
- Browser: Scenario A.1–6 (login, two-column editor, iframe POST confirmation, preview structure validation, console warnings capture, fragment swap verification) — PASS
- Browser: Scenario B (unauthenticated live-page fetch, `data-section-id` sweep = 0 hits, `data-sek-sections` = 1 hit) — PASS
- Browser: Scenario C (engine parity, full-page vs. fallback-wrapped fragment structure byte-identical except for wrapper presence) — PASS

### Issues Encountered and Fixed

**Pre-existing test flake in `AdminPagesTest`**: `test_handle_create_config_redirects_with_error_on_file_write_failure` fails only when running `--filter AdminPagesTest` directly (PHP-CLI as root, `chmod 0555` simulation bypassed). Confirmed identical failure on unmodified `main` via `git stash`. Not introduced by this diff; invisible to canonical `make test` gate.

**Pre-existing fixture-data issue in showcase section**: Evaluator discovered `templatePath: sections.showcase` has no corresponding physical Blade view. Unconditional error-div emission on both live and preview sides pre-existed this diff; the only change in this task was the attr computation from unconditional `data-section-id` to preview-gated `{!! $sekAttr !!}`, which correctly renders empty on live pages.

### Learnings

- **Payload shape evolution**: Fragments now carry optional `warnings` array alongside `fragments` record. Phase 3 client rewrite will key on fragment ids *and* capture warning metadata for display.

- **Symmetry across render engines**: Both `PreviewController::renderFragments` and `sek-section.blade.php` build the attr string identically via `esc_attr($id)`, confirming cross-source parity at both the character-level (same escaper, same spacing) and structural level (shared escaped-id local).

- **Detection-fallback stability**: Legacy wrapper shapes are byte-identical to pre-diff output; live pages gain zero visible change (empty attr only); detection warnings provide clear template-fixing guidance, making unmarked templates immediately visible during preview work.

- **Bootstrap environmental caveat**: Plugin-only PHPUnit never loads Sage theme's `view()` helper. Pattern of stubbing callsites rather than globally mocking the helper is baked into this test suite and was extended downward (existing `renderSectionInstance()` stubs → new `callView()` seam).

### Lessons Applied

- **`refactors-replace`** (weight 4) — `renderEnvelope()`, `include_envelope` handling, wrapper-div emission in success path, and four test references (two envelope tests, one envelope stub, one negative assertion) are deleted, not deprecated or flagged. The detection-driven legacy fallback is a *designed degraded mode*, not a kept-old-path.

- **`cross-source-schema-parity`** (weight 5) — Both render engines build the non-empty attr identically: `' data-section-id="' . esc_attr($id) . '"'` in `PreviewController::renderFragments` and in `sek-section.blade.php` (both using `esc_attr()`, not mixed escaper forms; detection needle reuses exact same `esc_attr($id)` via shared `$escapedId` local for structural parity, not just textual).

- **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5) — `collectTopLevelSectionIds()` mirrors `walkSectionArrays` exactly: recurses into plain associative arrays, stops and collects at duck-typed section arrays, never descends into collected entries' own `values`. `__global_wrapper__` exclusion is a named, spec-approved exception layered on identical granularity.

### Next Action

Phase 2 proceeds to lpl-2-2 (template migration). This task inverted the server-side contract; lpl-2-2 migrates all section templates to place `{!! $sekAttr !!}` on their top-level elements, completing the move from wrapper-based to marker-based anchor ownership.
