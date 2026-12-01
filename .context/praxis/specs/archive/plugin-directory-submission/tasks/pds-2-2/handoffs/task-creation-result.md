# Task Creation Result — pds-2-2

## Task overview

pds-2-2 makes the free plugin renderable on a stock classic theme. It has four parts. It flips `SectionRenderer::renderMode()`'s default from `sage` to `classic` (D2); the two Sage themes opt in through `sek/render_mode`, and `starterkit-classic`'s now-redundant filter is removed. It adds `SectionRenderService::renderPage()` together with the theme-facing `sek_render_sections()` template tag that pds-2-3's custom page template and optional `page.php` edit will call. And it makes the classic full-page preview honour a page's assigned page template. Because the flip touches every render path, the task is gated by both Playwright spot-check projects and a two-site browser regression that includes a live-preview edit.

## Template catalogue patterns referenced

The generator combines `generator/refactor.md` and `generator/general.md`. refactor.md is the backbone for the replacement and the removal: delete the old approach, verify removal with sweeps, honour the test-subclass override advisory, and keep a "what stays" list (`render()` and the theme's own loop). general.md supplies the runtime-read list, the Docker preflight and the shell hazards for the additive parts. The test-inversion contract is borrowed from `generator/react-component.md` § Non-JSX Edge Cases, as the plan prescribed. The evaluator adapts `evaluator/prompt.md` rather than `php-evaluator.md`, because only the general evaluator carries the Playwright-Dispatch Variant. The PHP review dimensions are pulled from php-evaluator. Documentation uses `documentation/deviation.md`.

## Validations rationale

`[php-test, check-pot, build:free, build:premium, browser]`, all present in `commands.json`. `php-test` covers the inversion, the real-service Sage-path tests, `TemplateTagTest` and the preview page-template cases. `check-pot` guards against accidental strings. `build:free` and `build:premium` are prerequisites for the Playwright projects, which exercise Sage rendering end to end. `browser` covers both Playwright projects (sequential) plus an agent-browser regression on both sites with a live-preview fragment-swap edit. `type-check`, `lint` and `test` are excluded because no TypeScript changes, and the evaluator verifies that with a diff sweep.

## Prompt design choices

Task-creation verification found two plan defects on the render path, and the maker approved fixing both inside this task. First, the plan's `sek_render_sections()` → `render()` delegation was wrong in two ways. `render()` is the Point B content-extraction walker: it renders a section and then also appends that section's nested instances, which double-renders on a page. It also passes `sekAttr => ''` with no `data-sek-sections` wrapper, so the preview client (`src/preview/preview.ts`) could never apply a fragment swap. The prompt therefore specifies a separate `renderPage()` whose output contract is the theme loops' contract, while `render()` stays byte-identical for its consumers. Second, the classic full-page preview resolved only `page.php`/`singular.php`/`index.php`, so the install's custom page template would have previewed as an empty page. The prompt puts `get_page_template_slug()` first.

The maker also declined a public `sek_render_service()` accessor to keep the prefix inventory small, in favour of an explicit `$GLOBALS` slot (lesson `plugin-main-file-is-not-global-scope`). The sage-default sweep was widened to case-insensitive, because the plan's regex misses the main docblock.

The prompt is optimised for three risks. One is the old default surviving somewhere, covered by sweeps and the sweep table. Another is tests silently deleted rather than inverted, covered by the three-audit inversion check. The third is `renderPage()` drifting from the theme loops' contract, which the qualitative review checks line by line against both loops. A nested-children test proves the no-double-render property directly.

## Concerns and risks

This is now the largest task in the phase (8hr), and it changes behaviour on every render path at once. The Playwright projects and the premium-site browser pass are the safety net for Sage themes, which now depend on their opt-in filter. The free site's active theme is unknown at authoring time (Docker was down); the evaluator records it and adapts rather than seeding data. `renderPage()` is a second walker beside `descendFields()`. The lesson permits that only with a documented visited-set delta; the reviewer should confirm it does not become a silent fork. The docs-site render-pipeline page will describe the old default until its coordination note lands.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

renderPage() now returns the empty <div data-sek-sections></div> wrapper for empty values in preview context, and '' only on the live page. This matches starterkit-classic/page.php, which prints the wrapper during preview so the preview client has a container to insert the first section into (M4). A TemplateTagTest case and an evaluator contract bullet cover it. The evaluator's global-slot sweep now counts code hits only and classifies comment mentions (L2).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Theme-facing wording now says the tag returns '' without SEK data outside preview, and the empty wrapper in preview (N5).
