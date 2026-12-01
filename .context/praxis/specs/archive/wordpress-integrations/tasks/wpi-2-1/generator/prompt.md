# Generator — wpi-2-1: Extract SectionRenderService class from PreviewController inline render logic

You are a generator performing a PHP service-extraction refactor. The existing `PreviewController` class in the free `wp-component-editor` plugin holds the section-fragment rendering logic inline. You extract that logic into a new `SectionRenderService` class so the controller becomes a thin dispatch + auth + nonce-check layer that forwards the per-section render work to the service. You also add a higher-level entry point on the service — `render(int $postId, array $valuesRecord): string` — that walks the post's resolved config tree via recursive descent and returns concatenated section-body HTML. This higher-level entry point is what the new `POST /wce/v1/render-content/{postId}` REST route (authored by `wpi-2-2`) consumes.

Per lesson `refactors-replace` (weight 4), the old inline render logic is REMOVED, not kept alongside the service. Per lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), the new service walks the config tree via field-`type` discriminators — it does NOT enumerate fixed paths or implement a path-find-then-loop walker.

## Working Directory

All file operations and commands run from this working directory:

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd (e.g., `make test`). Do not silently omit the literal prefix.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context to Read First

Read these in this order before opening any source file you intend to edit:

1. **`generator/current-state.md`** in this task folder — the verbatim API surface of every file you will touch or mirror (`PreviewController.php`, `SectionRenderer.php`, `ConfigLoader.php`, the premium plugin's `SectionDescent.php` as the recursive-descent reference). Pin reality from this file; the project plan's "lines 37-100" snapshot is stale.
2. `.context/praxis/lessons/index.yaml` and the detail files for the two prescribed lessons (`refactors-replace.md`, `section-callsites-must-mirror-reconciliations-recursive-descent.md`).
3. `.context/praxis/specs/wordpress-integrations/spec.md` — the Requirements section's "Section render service (Phase 2)" subsection, and the Architecture Overview anchor 1 ("Render-spine consolidation").
4. `.context/praxis/specs/wordpress-integrations/project-plan.md` Phase 2 — the file:line references, Gotchas, and the explicit reminder that `SectionRenderer.php` is the data loader, NOT a renderer (the new service is a sibling class, not a replacement).
5. `.context/praxis/diagrams/preview/initial-load-sequence.md` and `.context/praxis/diagrams/preview/live-update-cycle.md` — the two diagrams in this task's `diagrams` array; the documentation step will evaluate them, but reading them now helps you preserve the flows depicted.
6. The live code itself: `site/web/app/plugins/wp-component-editor/includes/PreviewController.php`, `SectionRenderer.php`, `ConfigLoader.php`, `wp-component-editor.php`. Open them with the Read tool; do not assume line numbers from this prompt or from the static context — those are pin-points for orientation, not authoritative for editing. Read the current file content before issuing any Edit.
7. The premium plugin's existing recursive descent reference at `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — open it and study `collectSectionInstances` + its private `descendFields` / `descendField` helpers. Your new walker mirrors this shape but lives inside the free plugin and is its own independent implementation. DO NOT import from `WCEPro\`.

## Predecessor Output

This is Phase 2's first task. It has no completed dependency-task predecessors. Phase 1 (Bedrock plugin install) landed CF7 and Yoast SEO into composer.json — it is upstream but is NOT a declared dependency for this task; nothing it produced informs your refactor.

The dependent task `wpi-2-2` will read your handoff at runtime to consume `SectionRenderService`'s public surface. Be specific in your handoff about:

- The exact constructor signature you settled on (`__construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)` or a deviation).
- The exact `render(int $postId, array $valuesRecord): string` signature (return type, what `$valuesRecord` looks like, edge cases).
- Whether you exposed any additional public methods (e.g., a per-section primitive that `PreviewController::renderFragments` calls into). If so, name each method's signature.
- Any deviation from the contract this prompt sets — `wpi-2-2`'s prompt instructs the executing agent to read your handoff and adapt to reality, but the contract surface MUST be clearly stated, not inferred.

## What This Task Accomplishes

The spec needs a shared section-rendering primitive that both `PreviewController` and a new `POST /wce/v1/render-content/{postId}` REST route can consume. Today `PreviewController::renderFragments()` renders per-section inline via `view($templatePath, ['data' => $values])->render()`. The new REST route (in `wpi-2-2`) needs to render the same per-section work for a whole post's worth of sections, in a way that:

- Reuses the rendering primitive (not re-derive it).
- Walks the post's config tree the same way `reconcileFields` does in TS — driven by field-`type` discriminators, agnostic to wrapper nesting.
- Returns concatenated sections-body HTML (no theme wrap, no `<html>` envelope) for Yoast's content-analysis pipeline (Phase 4) and downstream consumers.

Extracting the service up-front (Phase 2) gives Phases 3, 4, and 6 a clean shared dependency.

## The New Class

Create the file:

```
site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php
```

In the `WCE\` namespace. The class is NOT static-only — it is constructor-injected with collaborators and instantiated once at Bootstrap. Required dependencies:

- `\WCE\ConfigLoader` — for `getConfigForPostType($postType)` to resolve the config tree.
- `\WCE\SectionRenderer` — for `getData($postId)` fallback (when the caller passes no override) AND for `isAllowedPath($templatePath)` (which is a static method on `SectionRenderer` and can be called without an instance, but keeping the instance is harmless and matches the dependency-injection pattern used elsewhere in the codebase).

### Required public surface

At minimum:

```php
namespace WCE;

class SectionRenderService
{
    public function __construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer);

    /**
     * Render all section instances in the post's values record into concatenated
     * section-body HTML (no theme wrap, no <html> envelope).
     *
     * Walks the resolved post-type config tree via recursive descent, driven by
     * each field's `type` discriminator. At every section-instance encountered,
     * resolves the section's templatePath and values from the values record,
     * gates on SectionRenderer::isAllowedPath(), and calls
     * `view($templatePath, ['data' => $values])->render()` for the inner HTML.
     * Disallowed paths and render exceptions surface as inline wce-preview-error
     * divs in the concatenated output (same error-decoration shape as
     * PreviewController::renderFragments() emits today; the precise wrap may
     * differ slightly — record the decision in your handoff).
     *
     * @param int   $postId       The post whose config drives the descent.
     * @param array $valuesRecord The post's values tree (typically the React
     *                            editor's current state OR the stored _wce_data
     *                            from the database).
     * @return string Concatenated section-body HTML.
     */
    public function render(int $postId, array $valuesRecord): string;
}
```

You have design latitude on whether to expose a per-section primitive as an additional public method (e.g., `renderSection(string $templatePath, array $values): string`) for `PreviewController::renderFragments()` to call into, vs. inlining the per-section call sites inside `render()` and refactoring `renderFragments()` to call the same internal primitive through some other surface. **Decide once, document the decision in your handoff under Deviations (if you depart from a single `render(...)` entry point) or under "What was implemented" (if you stay with the single entry point).** The `wpi-2-2` task will adapt to whichever surface you ship.

### Recursive descent contract

The descent walks the resolved post-type config (`ConfigLoader::getConfigForPostType($post->post_type)`) and the values record in lockstep. At each field with `type === 'sections'`, iterate the section instances from the corresponding values path; for each instance, look up the matching section config (by `handle`), resolve its `templatePath` from the values entry, render it, and append the result to the accumulator. Section instances may contain nested `sections` / `children` / `tabs` fields — descend into those the same way.

Mirror the visited-set behaviour of `wp-component-editor-pro/includes/Migrations/SectionDescent.php` so the new walker visits the same section instances given the same `(config, valuesRecord)` tuple. The walker code is independent (do NOT import from `WCEPro\`), but the visited-set is symmetric.

If `ConfigLoader::getConfigForPostType` returns `null` (post type has no config), `render()` returns an empty string (no error; this is a legitimate state for posts without sections). If a section instance's `handle` does not resolve to a known section config (orphan), skip it silently (the same behaviour as `SectionDescent`'s `if ($sectionConfig === null) { continue; }` pattern). If `templatePath` is disallowed by `SectionRenderer::isAllowedPath()`, emit the inline error div for that instance and continue.

## The Existing PreviewController Refactor

`PreviewController::renderFragments(int $postId, array $sections, bool $includeEnvelope = false)` must consume the new service for the per-section render work. The exact mechanism depends on the service surface you ship:

- **If you expose a per-section primitive** (e.g., `renderSection($templatePath, $values)`): rewrite the inner loop of `renderFragments()` to call `$this->service->renderSection($templatePath, $values)` and keep the per-id `<div data-section-id="...">` wrap + the `wce-preview-error` decoration in the controller. Then DELETE `renderFragmentView` (its body moved to the service).
- **If you keep only the single `render(...)` entry point**: refactor `renderFragments()` to either (a) construct a synthetic minimal values record from the input `$sections` array and call `$service->render($postId, $syntheticRecord)`, or (b) keep the inner loop in the controller but route the `view(...)->render()` call through a private method on the service that takes `(templatePath, values)` and is accessible to the controller via some other public seam. Option (a) requires careful synthesis to preserve per-id error handling and is the more conservative choice if the React client's `$sections` ordering matters for the keyed return shape; option (b) is cleaner but expands the service's public surface.

Pick the option you find cleaner. Document the choice in your handoff. The acceptance criterion is: after the refactor, `renderFragments()` MUST NOT contain a direct `view($templatePath, ['data' => $values])->render()` call. Per lesson `refactors-replace`, that inline call is removed; the equivalent render work happens via the service. Verify with `rg -F "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returning zero hits after your edits.

`renderFullPage()` and `renderPopupPage()` continue to call `renderTemplate($post)` (line 359), which performs the full Sage template render via `view('page')->render()` or `view('single')->render()`. **Do NOT route this full-theme render through the service.** The service is for section-body HTML only. Verify with `rg -F "view('page')" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` and `rg -F "view('single')" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` each returning the existing hits unchanged.

The auth + nonce + JSON-body logic in `handleTemplateRedirect()` stays in PreviewController. The service does NOT duplicate it.

## What Stays — Explicit "Keep" List

Per the refactor template's What Stays discipline, these survive intact:

- `PreviewController::handleTemplateRedirect()` — dispatch + auth + nonce + JSON body. Stays in the controller.
- `PreviewController::renderFullPage()` — full Sage page render. Stays in the controller. Continues to call `setupPostContext` + `SectionRenderer::setOverride` + `renderTemplate` + `injectPreviewScripts`. The render-template path is theme-aware and out of scope for the service.
- `PreviewController::renderPopupPage()` + `patchSectionInRecord` + `patchSectionRecursive` — popup single-section full-template render with patched record. Stays in the controller. Same reason as `renderFullPage` — theme wrap is out of scope.
- `PreviewController::renderTemplate()` — the full `view('page')->render()` / `view('single')->render()` call. Stays in the controller.
- `PreviewController::renderEnvelope()` — `wp_head()` + `wp_footer()` capture. Stays in the controller.
- `PreviewController::injectPreviewScripts()` — preview-reload script injection. Stays in the controller.
- `PreviewController::setupPostContext()` / `sendHeader()` / `readInput()` / `terminate()` / `getNonceHeader()` — utilities. Stay in the controller.
- `PreviewController::registerRewriteRule()` / `registerQueryVars()` / `onActivation()` — rewrite/route registration. Stays in the controller.
- `SectionRenderer` — the data loader. NOT replaced by the service; the service depends on it for `getData()` + `isAllowedPath()`. Do not modify `SectionRenderer`.
- All existing PHPUnit tests in `site/web/app/plugins/wp-component-editor/tests/` MUST pass byte-identical after the refactor. Per the spec's acceptance criterion: "Existing PHPUnit preview-controller suite continues to pass without modification." If a test breaks, the refactor has a behaviour regression — fix the production code, not the test.

## What's Being Removed

- `PreviewController::renderFragmentView()` (lines 423-426) — its one-line body moves into the service. Mark this method for deletion in your "Files changed" handoff entry. Git-tracking status: tracked (use Edit to remove the method block, no `git rm` needed since the file persists).
- The direct `view($templatePath, ['data' => $values])->render()` call site inside `PreviewController::renderFragments()` — replaced by a service call. Same git-tracking treatment.

No file deletions outside `PreviewController.php` (everything stays except the two surgically removed methods/lines).

## Bootstrap Wiring

Edit `site/web/app/plugins/wp-component-editor/wp-component-editor.php`:

1. After the `$sectionRenderer = new \WCE\SectionRenderer();` line (currently line 28), instantiate the service: `$sectionRenderService = new \WCE\SectionRenderService($configLoader, $sectionRenderer);`
2. Update the `$previewController = new \WCE\PreviewController();` line (currently line 29) to pass the service: `$previewController = new \WCE\PreviewController($sectionRenderService);`
3. Add a constructor to `PreviewController` that accepts and stores the service: `public function __construct(private SectionRenderService $sectionRenderService) {}` (or the explicit form, your call). Existing methods access the service via `$this->sectionRenderService`.

The instantiation order matters: `$configLoader` must exist before `$sectionRenderService`, which must exist before `$previewController`. The current ordering (line 24 → 28 → 29) supports this without reordering.

## Testing

Author a new file:

```
site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php
```

In the `WCE\Tests\` namespace, extending `\WP_UnitTestCase`. Required test methods at minimum:

1. **`test_render_returns_empty_string_for_post_with_no_sections_field`** — instantiate the service against a stub `ConfigLoader` returning a config with no `sections`-type field; assert the result is an empty string.
2. **`test_render_concatenates_section_html_for_top_level_sections`** — the simplest shape: a post with a top-level `sections` field containing two instances; assert the result is the concatenated rendered HTML of both, in order.
3. **`test_render_recurses_into_tabs_wrapper`** — the `page_tabs.content_tab.content[]` shape (the canonical real-page shape per lesson `section-callsites-must-mirror-reconciliations-recursive-descent`); assert the deeply-nested sections are rendered and concatenated.
4. **`test_render_recurses_into_children_wrapper`** — sections nested inside a `children`-type field; assert the descent visits them.
5. **`test_render_skips_orphan_section_instances`** — a section instance whose `handle` does not resolve to a known section config in the resolved post-type config; assert the instance is silently skipped (no error, no missing-handle div).
6. **`test_render_emits_error_div_for_disallowed_template_path`** — a section instance whose `templatePath` does NOT start with `blocks.` or `sections.`; assert an inline `wce-preview-error` div appears in the result for that instance.
7. **`test_render_loads_post_meta_when_values_record_is_empty`** — call `render($postId, [])` and assert it falls back to `SectionRenderer::getData($postId)` reading from the post's `_wce_data` post-meta (if your design supports that fallback) OR assert it returns an empty string (if the design treats an empty record as "no sections"). State which semantic you implemented and pin it in the test.
8. **`test_render_returns_sections_body_html_only_with_no_theme_wrap`** — the spec's acceptance criterion (spec.md line 90) requires that `render()` returns "rendered HTML (sections body only, no theme wrap)". Pin this contract with explicit negative assertions against the result: assert the result does NOT contain `<html`, does NOT contain `<head`, does NOT contain `<body`, and does NOT contain `wp_head` / `wp_footer` artefacts (e.g., `<link rel="stylesheet"` from theme enqueues, `<script src="` from Vite asset tags, opening `<!DOCTYPE html>`). Use a fixture with at least one section that renders successfully so the result is non-empty; then assert the four absence properties. This is the load-bearing test for the spec's render-spine consolidation invariant — Yoast (Phase 4) and any future consumer relies on this contract.

If you exposed a per-section primitive (`renderSection`), add a test for it: `test_renderSection_calls_view_and_returns_html` (mocking `view()` is tricky in `\WP_UnitTestCase`; if the test needs a real Blade view, lean on the Sage `blocks.*` templates available in the test theme). If that mocking proves hairy, skip the standalone test for the primitive and rely on the integration coverage from tests 2-4.

**Existing `PreviewControllerTest.php` MUST pass without modification.** Re-run it via `make test` (the php-evaluator's mandatory preflight runs `make up && make isAccessible` first). If `PreviewControllerTest`'s existing assertions fail after your refactor, that is a behaviour regression in the production code — diagnose and fix. Do NOT modify `PreviewControllerTest.php` to make it pass.

## Lessons Applied — Enumeration Discipline

The task's `lessons` array contains two entries. Your handoff's "Lessons applied" section MUST enumerate each by id verbatim:

1. **`refactors-replace`** (weight 4). Explain how it influenced your changes — specifically, point to the removed `renderFragmentView()` method and the removed inline `view($templatePath, ['data' => $values])->render()` call inside `renderFragments()`. Cite the `rg -F` verification grep showing zero remaining inline render calls. Per the lesson's "delete the old approach, do not keep both paths" framing, the old path is GONE — not commented out, not behind a flag, not retained as a fallback.
2. **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5). Explain how the new service's walker is config-driven (descends through `type`-discriminated fields) rather than path-and-loop. Cite where in `SectionRenderService.php` the discriminator is read (the `descendFields` or equivalent method). Cite the test methods that exercise the tabs / children / orphan paths (tests 3-5 in the list above).

Do NOT open the section with "No lessons were prescribed". Both lessons apply and both must be enumerated.

## Boundaries

- You do NOT touch `SectionRenderer.php` (data loader stays as-is).
- You do NOT touch `RestController.php` — that is `wpi-2-2`'s deliverable.
- You do NOT touch the premium plugin's `SectionDescent.php` or anything under `wp-component-editor-pro/`.
- You do NOT touch any TypeScript / React file. This is a PHP-only refactor.
- You do NOT modify existing tests in `tests/` (only add `SectionRenderServiceTest.php`).
- You do NOT update the Assumption Validation Log in `spec.md` — the documentation step audits assumptions and writes its conclusions. (Assumption A1 — "PreviewController is the only consumer of section-render logic" — is the one this task can validate; flag the conclusion in your handoff's deviations or observations section, and the documentation step picks it up.)
- You do NOT modify diagrams. The documentation step evaluates them and updates as needed.
- You do NOT run `git add` / `git commit`. The orchestrator owns commits.
- You do NOT run validation (`make test`, etc.) for verdict purposes — the evaluator does that. You MAY run `make test` once as a smoke check before declaring done; capture its output for your handoff but do not gate on it (the evaluator will re-run).
- You do NOT spawn sub-agents.

## Deliverable Contract

After your work, the project state must satisfy all of:

- New file `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` exists with the `WCE\SectionRenderService` class and the required public surface.
- New file `site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php` exists with the required test methods.
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` is modified: constructor added; `renderFragments()` rewritten to consume the service; `renderFragmentView()` deleted; inline `view($templatePath, ['data' => $values])->render()` call removed from the fragments path.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` is modified: `SectionRenderService` instantiated; passed to `PreviewController`.
- `git status` shows the four files above as modified or new, plus the task folder's handoff. No other files outside the task folder should be modified.
- `rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returns zero hits (refactors-replace verification).
- `rg -Fn "view('page')" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returns the same hits as before your edits (full-theme render path preserved).
- `rg -Fn "view('single')" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` returns the same hits as before your edits.
- A smoke run of `cd /data/projects/wp-component-editor/ && make test` does not error on `PreviewControllerTest`; if it does, the refactor has a behaviour regression — fix the production code (not the test).

## Self-Containment Check (Before Finishing)

Run these locally before writing your handoff:

```
cd /data/projects/wp-component-editor/ && rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php
cd /data/projects/wp-component-editor/ && rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && rg -Fn "class SectionRenderService" site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php
cd /data/projects/wp-component-editor/ && rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && git status
```

Expected:

- First grep: zero hits (the inline view call is gone from PreviewController).
- Second grep: zero hits (the method is deleted entirely, including any stray references).
- Third grep: at least one hit (the new class exists).
- Fourth grep: zero hits (no cross-plugin imports from premium into free).
- `git status`: shows the four expected modifications and the task folder handoff. Nothing else.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the current iteration, starting at 1) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include at minimum:

- **What was implemented** — one or two paragraphs describing the service-extraction shape, the public surface you settled on, the descent strategy, and the PreviewController refactor approach.
- **Files changed** — list each file with absolute path from project root. For modifications, name the methods added/removed/refactored with file:line cites against the post-edit state.
- **Service API surface** — a verbatim quote of `SectionRenderService.php`'s constructor + `render()` method signature + any additional public methods. This is the contract `wpi-2-2`'s generator will read at runtime.
- **Walker behaviour notes** — describe the recursive descent strategy in 2-3 sentences. Cite the field-`type` discriminators handled (`sections`, `children`, `tabs`, others). Confirm the walker matches `SectionDescent`'s visited-set semantics for the canonical descent shapes (top-level, tabs, children, nested-instance) — name which test methods exercise each shape.
- **Deviations** — "None." if you followed the prompt exactly. If you departed (added a `renderSection` primitive vs. inlined; chose a different error-decoration shape; semantically different empty-record handling; etc.), name what changed and why. Record any departure from the contract surface this prompt prescribed.
- **Lessons applied** — enumerate `refactors-replace` and `section-callsites-must-mirror-reconciliations-recursive-descent` verbatim (per Lessons Applied — Enumeration Discipline above).
- **Assumption A1 observation** — the spec's assumption-validation log row A1 states "PreviewController is the only consumer of section-render logic". This task is the validation point. Did a codebase grep (`rg -F "view(" site/web/app/plugins/wp-component-editor/includes/ -g '*.php'` plus search for any other `view()->render()` invocation against `blocks.*` / `sections.*` paths) surface any other consumer outside PreviewController? Note your finding for the documentation step to log.
- **Smoke-test note** — if you ran `make test` as a smoke check before finishing, report the verdict (passed / failed-which-tests). The evaluator re-runs authoritatively.

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edits, Docker bring-up hiccups, retries against `make test`. Do not describe what you implemented — that belongs in the generator result.
