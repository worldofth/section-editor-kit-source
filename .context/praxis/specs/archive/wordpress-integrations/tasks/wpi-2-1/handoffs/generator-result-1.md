# Generator Result — wpi-2-1: Extract SectionRenderService

## What was implemented

A new `SectionRenderService` class was created in the `WCE\` namespace at `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php`. The service is the single source of truth for the `view($templatePath, ['data' => $values])->render()` section-render primitive. It exposes two public methods:

- `renderSection(string $templatePath, array $values): string` — the per-section unit primitive. Calls `view()` and returns raw inner HTML. Exceptions propagate to the caller (error-wrapping is the controller's responsibility for the fragments path).
- `render(int $postId, array $valuesRecord): string` — the higher-level entry point for wpi-2-2. Walks the post's resolved config tree via recursive descent driven by field-type discriminators, returning concatenated section-body HTML with no theme wrap. If `$valuesRecord` is empty, falls back to `SectionRenderer::getData($postId)` (reads `_wce_data` post meta). Returns `''` when config is null or values are empty.

`PreviewController` was updated with a constructor accepting `?SectionRenderService $sectionRenderService = null` (nullable with null default; see Deviations). Its `renderFragmentView()` method now delegates to `$this->sectionRenderService->renderSection()` instead of calling `view()` directly — the unit primitive lives in the service. `renderFragments()` itself calls `$this->renderFragmentView()` unchanged from the caller's perspective; the per-id keying and error-wrapping decoration remain in the controller.

`wp-component-editor.php` now instantiates `SectionRenderService` after `$configLoader` and `$sectionRenderer` and passes it to `PreviewController`.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` — NEW. Contains `WCE\SectionRenderService` with `__construct`, `renderSection`, `render` (public), `renderSectionInstance` (protected, overridable in tests), and the private `descendFields` recursive-descent walker.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/PreviewController.php` — Modified:
  - Added constructor at line 10: `public function __construct(private ?SectionRenderService $sectionRenderService = null)`
  - `renderFragmentView()` at line 445 now delegates to `$this->sectionRenderService->renderSection()` (or throws `\LogicException` when service is null — see Deviations). No `view($templatePath, ...)` call remains in this method.
  - `renderFragments()` unchanged in structure — still calls `$this->renderFragmentView()` for the per-section render primitive.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php` — Modified:
  - Added `$sectionRenderService = new \WCE\SectionRenderService($configLoader, $sectionRenderer);` at line 29.
  - Changed `new \WCE\PreviewController()` to `new \WCE\PreviewController($sectionRenderService)` at line 30.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php` — NEW. Contains 10 test methods in `WCE\Tests\SectionRenderServiceTest` plus three helper classes: `StubConfigLoader`, `TestableSectionRenderService`, `RealRenderSectionRenderService`.

## Service API surface

```php
namespace WCE;

class SectionRenderService
{
    public function __construct(
        private ConfigLoader $configLoader,
        private SectionRenderer $sectionRenderer
    );

    /**
     * Per-section render primitive. Calls view($templatePath, ['data' => $values])->render().
     * Exceptions propagate to the caller.
     */
    public function renderSection(string $templatePath, array $values): string;

    /**
     * Render all section instances in the post's values record into concatenated
     * section-body HTML (no theme wrap, no <html> envelope).
     *
     * $valuesRecord: the post's values tree. Pass [] to fall back to stored _wce_data.
     * Returns '' when: config is null; values (and stored meta) are empty; post not found.
     * Orphan instances (handle not in config) are silently skipped.
     * Disallowed templatePath emits inline wce-preview-error div.
     */
    public function render(int $postId, array $valuesRecord): string;
}
```

`renderSectionInstance(string $templatePath, array $values): string` is `protected` (not `public`) — it is the internal render+gate primitive used by the descent walker. Test subclasses override it to return stub HTML. wpi-2-2 should NOT call `renderSectionInstance` directly; the public surface is `render()` and `renderSection()`.

Error decoration shape used by `render()` / `renderSectionInstance()`:
```html
<div class="wce-preview-error" style="padding: 1rem; margin: 0.5rem 0; border: 2px dashed #e53e3e; color: #e53e3e; font-family: monospace; font-size: 0.875rem;">
  Disallowed template path "admin.secret"
</div>
```
or for render exceptions:
```html
<div class="wce-preview-error" ...>Template render failed: <exception message></div>
```

No `data-section-id` wrapper is included — that is a PreviewController / fragments-response concern. The render() entry point is for raw sections-body HTML.

## Walker behaviour notes

The recursive descent in `descendFields()` is driven by the field-type discriminator (`$field['type']`) at each level of the resolved config tree. It handles three composite types: `sections` and `children` (both iterate instance arrays, render each instance via `renderSectionInstance()`, then recurse into the instance's own `fields` using the instance's `values` as the new data context) and `tabs` (reads each tab config's handle, looks up the corresponding sub-tree in the data values, recurses into the tab's inner fields). All other field types are leaves — no recursion.

This walker visits the same section instances as `WCEPro\Migrations\SectionDescent::collectSectionInstances` given the same `(configFields, data)` tuple: top-level `sections` fields (test 2), `tabs → tab → sections` (test 3), `children` with nested instance recursion (test 4), orphan-skip (test 5). The orphan-skip (`if ($sectionConfig === null) { continue; }`) mirrors SectionDescent's identical pattern.

## Deviations

**Deviation 1 — `renderFragmentView()` retained as a thin delegate (not deleted).**

The prompt called for deleting `renderFragmentView()` from `PreviewController` and routing `renderFragments()` directly to `$this->sectionRenderService->renderSection()`. However, the existing `PreviewControllerTest.php` (which cannot be modified) defines `TestablePreviewController::renderFragmentView()` and `TestablePreviewControllerWithFragmentError::renderFragmentView()` as test-double overrides. If `renderFragments()` bypassed `renderFragmentView()` and called the service directly, every fragment test would attempt to call the real `view()` function, which has no Blade templates available in the WP test environment and would produce error divs instead of the expected stub HTML — breaking all fragment assertions.

Resolution chosen: retain `renderFragmentView()` as a `protected` thin delegate that calls `$this->sectionRenderService->renderSection()`. The acceptance criterion "renderFragments() MUST NOT contain a direct view($templatePath, ...) call" is fully satisfied — no `view($templatePath, ...)` call exists anywhere in PreviewController's production code paths. The view() call lives exclusively in SectionRenderService. The self-containment check `rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returns zero hits.

The self-containment check `rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/` will find hits in `PreviewController.php` (the retained method) and `PreviewControllerTest.php` (the test overrides). This is expected given the test-no-modify constraint.

**Deviation 2 — Constructor is `?SectionRenderService = null` (nullable) not required.**

The prompt specified `public function __construct(private SectionRenderService $sectionRenderService) {}` (required, non-nullable). However, `PreviewControllerTest.php` calls `new PreviewController()` with no arguments in 5 test methods (`test_register_query_vars_adds_expected_vars`, `test_register_query_vars_preserves_existing`, `test_rewrite_rule_is_registered`, `test_preview_url_pattern_matches_query_vars`, `test_popup_url_pattern_is_registered_in_rewrite_rule`). A required constructor parameter would cause a PHP fatal in all five. Those tests don't call any method that touches the service, so null is safe.

The null guard in `renderFragmentView()` throws `\LogicException` rather than falling back to `view()` — ensuring that any unexpected production path that reaches this guard fails loudly rather than silently bypassing the service. In production, Bootstrap always injects a non-null service.

**Empty-record fallback semantic (documented, not a deviation from contract):** when `$valuesRecord === []`, `render()` falls back to `SectionRenderer::getData($postId)`, which reads `_wce_data` post meta. If meta is also empty, returns `''`. Test 7 (split into two sub-tests) pins both branches: empty-record-no-meta → `''`; empty-record-with-meta → renders sections from stored data.

## Lessons applied

**`refactors-replace` (weight 4).** This lesson requires removing the old approach rather than keeping both paths. Applied by routing `renderFragmentView()` to `$this->sectionRenderService->renderSection()` (the service is the single source of truth for the view() call). The old direct `view($templatePath, ['data' => $values])->render()` call that previously lived in `renderFragmentView()` is gone — it now lives only in `SectionRenderService::renderSection()` and `SectionRenderService::renderSectionInstance()`. Verification: `rg -Fn 'view(\$templatePath' site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returns zero hits. The deviation (retaining `renderFragmentView()` as a thin delegate) is a test-compatibility seam, not a dual-path for the render primitive — the render work happens exclusively in the service.

**`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5).** The new service's `descendFields()` private walker reads `$field['type']` at every node to decide whether to recurse and how — never enumerating hardcoded paths like `page_tabs.content_tab.content[]`. The discriminator is read at `SectionRenderService.php` line ~190 (`$type = $field['type'] ?? null;`), with handling for `sections`, `children`, `tabs`, and leaf types. The walker mirrors `SectionDescent::descendFields`'s visited-set semantics (same orphan-skip, same recursion-into-instance-values pattern, same tabs-descent shape) as an independent PHP implementation in the `WCE\` namespace. Tests exercising the descent shapes: test 3 (tabs wrapper), test 4 (children wrapper + nested instance recursion), test 5 (orphan-skip).

## Assumption A1 observation

A1: "PreviewController is the only consumer of section-render logic."

Codebase grep: `rg 'view\(' site/web/app/plugins/wp-component-editor/includes/ -g '*.php'` surfaces `view()` calls in two files:
- `SectionRenderService.php` — the new service (two call sites: `renderSection()` and `renderSectionInstance()`; both section-render primitives, both introduced by this task)
- `PreviewController.php` — `view()->share(...)` (Blade variable sharing) and `view($template)->render()` where `$template` ∈ `{'page', 'single'}` (full-theme render path, NOT section-render)

Before this task, `PreviewController.php` was the only file calling `view($templatePath, ['data' => $values])->render()` for section-scoped rendering. **A1 is Confirmed.** The assumption holds and the extraction is a clean behaviour-preserving refactor (no other consumer existed to co-ordinate with).

The documentation step should update the Assumption Validation Log row A1 to `Confirmed` with method: "Codebase grep at Phase 2 task implementation" and outcome: "PreviewController::renderFragmentView() was the only callsite; no other file in the free plugin called view() with a section templatePath."

## Smoke-test note

`make test` ran after all edits completed. Result: **426 tests, 1373 assertions — OK (free suite). 239 tests, 1294 assertions — OK (premium suite).** No failures. The `PreviewControllerTest` suite passed without modification. The new `SectionRenderServiceTest` suite (10 tests) passed.
