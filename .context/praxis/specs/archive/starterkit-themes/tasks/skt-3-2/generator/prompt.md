# Generator — skt-3-2: Branch SectionRenderService::callView to include a PHP file in classic mode

You are a generator adding the per-section classic-render branch. In classic mode, instead of Blade's `view($templatePath, ...)->render()`, the service resolves the section's `templatePath` to a `.php` file and `include`s it inside an output buffer with the section data in scope. The Sage path is preserved unchanged. This is PHP + WordPress only. This template adapts `generator/general.md`.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

`SectionRenderService::callView()` is the single choke point through which every per-section render funnels — both `renderSection()` (point A, fragments/popup, threads a populated `$sekAttr`) and `renderSectionInstance()` (point B, the `render()` walker for the REST `/render-content` route). Branching `callView()` once therefore makes ALL per-section rendering theme-agnostic. skt-3-1 built the two primitives you consume (`SectionRenderer::renderMode()` and `SectionRenderer::resolveTemplateFile()`); this task wires the classic branch into `callView()`. skt-3-3 handles the separate full-page seam next.

## Predecessor Output — read skt-3-1's handoff at runtime

This task depends on skt-3-1, which added `renderMode()` and `resolveTemplateFile()` to `SectionRenderer`. **Before editing, read `.context/praxis/specs/starterkit-themes/tasks/skt-3-1/handoffs/generator-result-*.md` (latest iteration).** It carries the EXACT shipped signatures under its "Contract for skt-3-2 / skt-3-3" heading — take them from there, not from this prompt's assumptions, because skt-3-1 had design latitude on placement and may have deviated (a different class, a helper function, a slightly different signature). If the handoff records a departure, wire against what skt-3-1 ACTUALLY shipped. The pinned-default signatures skt-3-1 was asked to ship are:

- `\SEK\SectionRenderer::renderMode(): string` → `'sage'` | `'classic'`, default `'sage'`.
- `\SEK\SectionRenderer::resolveTemplateFile(string $templatePath): ?string` → absolute `.php` path, or `null` on any rejection (allow-prefix, traversal, non-file, non-`.php`).

skt-3-1 also noted that the consuming tasks add their OWN overridable protected `renderMode()` seam — that instruction is for you (see below). Line numbers in any file:line citation here are advisory; re-locate by identifier (`handoff-runtime-read`, weight 5).

## The seam you branch

Read `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` in full first. The single method to branch:

```php
protected function callView(string $templatePath, array $viewData): string
{
    return view($templatePath, $viewData)->render();
}
```

`$viewData` is always `['data' => $values, 'sekAttr' => $sekAttr]` (both callers build it that way). This method is `protected` precisely so test subclasses override it (see `ViewDataCapturingSectionRenderService` in the test file) — preserve that overridability.

## Recommended classic branch

Add an overridable protected render-mode seam and branch `callView()`:

```php
protected function renderMode(): string
{
    return SectionRenderer::renderMode();
}

protected function callView(string $templatePath, array $viewData): string
{
    if ($this->renderMode() === 'classic') {
        return $this->includeClassicTemplate($templatePath, $viewData);
    }

    return view($templatePath, $viewData)->render();
}
```

The classic include (extract the view data into scope, buffer, include the resolved file):

```php
protected function includeClassicTemplate(string $templatePath, array $viewData): string
{
    $file = SectionRenderer::resolveTemplateFile($templatePath);
    if ($file === null) {
        throw new \RuntimeException('Unresolvable classic template path "' . $templatePath . '"');
    }

    // Expose $data and $sekAttr to the included template, mirroring the Blade
    // view-data contract exactly (same keys the Sage template reads).
    $data   = $viewData['data']   ?? [];
    $sekAttr = $viewData['sekAttr'] ?? '';

    ob_start();
    (static function (string $__file, array $data, string $sekAttr): void {
        include $__file;
    })($file, is_array($data) ? $data : [], (string) $sekAttr);
    return (string) ob_get_clean();
}
```

Notes and rationale:
- **Isolate the include scope.** Include inside a small closure (or an extracted method) that receives only `$data` and `$sekAttr`, so the template cannot see `$this`, `$templatePath`, or other service internals — the Blade view has no access to those either. Do NOT `extract()` an arbitrary array into the method's own scope; pass exactly `$data` and `$sekAttr` by name (these are the two keys the Sage template already reads, so the classic template author writes against the identical contract).
- **`resolveTemplateFile()` already hardened the path** (skt-3-1). Do not re-validate here beyond the `null` check; a `null` means the path failed the allow-prefix/traversal/`.php` gate, so throwing is correct — the existing callers already wrap `callView()` exceptions in `sek-preview-error` divs: `renderSectionInstance()`'s own try/catch (in this same `SectionRenderService`) decorates the point-B path, and `PreviewController::renderFragments()` decorates the point-A fragments path (`renderFragmentView()` itself only throws — the decoration is in its caller). A throw here therefore surfaces as the SAME error decoration the Sage path produces on a bad path. Confirm that by reading both call sites.
- **Keep the Sage branch byte-identical** to what exists now (`view($templatePath, $viewData)->render()`).

## cross-source-schema-parity — the classic branch must mirror the Sage contract (lesson, weight 5)

This is the load-bearing discipline for this task. The classic `include` path and the Sage `view()` path must be observationally equivalent to their consumers — same inputs produce the same contract-level output:

- **`$sekAttr` threading is identical.** Both paths receive `['data' => ..., 'sekAttr' => ...]`; the classic template reads `$sekAttr` and emits it on its top-level element exactly as the Blade template emits `{!! $sekAttr !!}`. The fragments detection needle (`data-section-id="..."`) must still be found in classic output for a migrated template (read `PreviewController::renderFragments()` to see the needle check + legacy-wrapper fallback — the classic path must be able to satisfy that needle the same way Sage does).
- **Error decoration is identical.** A bad path throws from `callView()` and is decorated by the SAME caller-side `sek-preview-error` markup in both modes (you do not add a second error shape). Point B (`renderSectionInstance()`) always threads `$sekAttr = ''` regardless of mode — preserve that; the classic branch must not leak an id into the REST/Yoast walker's output.
- **Author against the strict comparator.** The PHPUnit assertions use `assertSame` (order-sensitive, exact-string); write the classic branch so its output string matches what the tests assert, not merely "looks equivalent".

The premium `SEKPro\Migrations\SectionDescent` is the parity reference for the DESCENT walker (already mirrored inside `render()`), not for this branch — but the same discipline applies: cross-check the two render paths at authoring time and make them symmetric.

## PHPUnit coverage

Validations are `[php-test]`; both suites run under the default `make test` (lesson `premium-suite-default-test` — do NOT gate any test behind an env var or `@group`). Extend `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php`. Read it first — it already carries the override patterns you need:

- `ViewDataCapturingSectionRenderService` overrides `callView()` to capture the exact view-data array without a Blade environment.
- `TestableSectionRenderService` / `RealRenderSectionRenderService` override `renderSectionInstance()` for the descent tests.

Add coverage that forces classic mode via the new `renderMode()` seam (override it in a small test subclass to return `'classic'`, OR register `add_filter('sek/render_mode', fn() => 'classic')` and remove it in teardown). Cover, by name:

- **Classic mode includes the resolved file and returns its buffered output.** Point a test subclass's classic branch at a temp `.php` file that echoes `$data`/`$sekAttr` (write it to a throwaway dir + register `sek/theme_directory`, clean up in teardown — never write into the committed Sage theme, `fixture-isolation-for-round-trip-tests`), assert the returned HTML contains the echoed values and the threaded `$sekAttr`.
- **Classic mode on an unresolvable path throws, and the caller decorates it as `sek-preview-error`.** Drive it through `renderSectionInstance()` (point B) with an **allow-prefixed but unresolvable** path (e.g. `blocks.nonexistent` — it PASSES `isAllowedPath` so it is not short-circuited by the pre-existing allow-gate, but `resolveTemplateFile()` returns `null`, so the classic branch throws). Assert the returned string is the `sek-preview-error` div with `$sekAttr = ''` (id-free). Note the decoration text differs by cause: a genuinely *disallowed* path (e.g. `partials.secret`) is caught by `renderSectionInstance()`'s own `isAllowedPath` gate BEFORE `callView` and yields the `"Disallowed template path"` div (that path never exercises your classic branch); an allow-prefixed-but-unresolvable path reaches the classic branch, throws, and is caught into the `"Template render failed:"` div. Test the latter to cover the classic branch; both share `class="sek-preview-error"` and are the SAME shapes the Sage path yields.
- **Sage mode is unchanged.** With no classic filter, `callView()` still routes to `view()` (assert via the existing `ViewDataCapturingSectionRenderService` capture that the view-data array is unchanged and no include happens).
- **Blast radius — the REST `/render-content` walker.** `render()` → `descendFields()` → `renderSectionInstance()` → `callView()` also serves the non-preview REST route (the Yoast consumer). Add/confirm a `render()`-level test that exercises classic mode end-to-end (a values record + config producing concatenated section HTML) so the REST path is covered, not just the fragments path.

## Runtime-read list

- `.context/praxis/specs/starterkit-themes/tasks/skt-3-1/handoffs/generator-result-*.md` — the predecessor contract (read FIRST).
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — the `callView` seam and its two callers (`renderSection` point A, `renderSectionInstance` point B).
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — the `renderMode()`/`resolveTemplateFile()` primitives skt-3-1 shipped.
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — the caller-side error decoration (`renderFragments` needle + `sek-preview-error`) the classic path must remain parity with; READ, do not edit (that is skt-3-3's file).
- `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` — the `callView`/`renderSectionInstance` override patterns and house style to mirror.

## Coordination note for skt-3-3

Record in your handoff, under a "Contract for skt-3-3" heading, how you structured the classic branch (the `ob_start` + isolated-include shape, the `renderMode()` protected seam) so skt-3-3 mirrors the same idiom in `PreviewController::renderTemplate` for full-page parity.

## Boundaries

You do not run `make test` — the evaluator does. You do not edit `PreviewController::renderTemplate` (skt-3-3 owns it) or `SectionRenderer` (skt-3-1 owns the primitives; consume them, do not modify). You do not edit any `.tsx`/React source. You do not write progress entries, update task status, or `git commit`. You do not spawn sub-agents.

Read before writing (a `cat`/`rg` inspection does not satisfy the Edit read-precondition). `grep` is aliased to `rp`; use the Grep tool or `rg`. If you must syntax-check PHP: `docker exec -i sek_free_php_cli php -l < <abs-path>`.

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per the process-reflection template (tool-call friction only). Under `predecessor_reads`, record reading skt-3-1's generator-result handoff and note any offset between its stated signatures and the live `SectionRenderer` code.

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the classic `callView` branch, the `renderMode()` protected seam, the classic-include helper; the new test coverage.
2. **Files changed** — absolute paths (`SectionRenderService.php`, extended `SectionRenderServiceTest.php`).
3. **Deviations** — any departure from the recommended branch shape, and why; "none" if you followed it.
4. **Lessons applied** — enumerate `cross-source-schema-parity` (how you made the classic/Sage paths observationally equivalent — the specific parity points) and `premium-suite-default-test` (both suites run the new tests via the default gate) by id.
5. **Contract for skt-3-3** — the classic-branch idiom for skt-3-3 to mirror.
