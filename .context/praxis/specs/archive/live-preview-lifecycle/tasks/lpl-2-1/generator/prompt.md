# Generator — lpl-2-1: Invert the anchor contract in both render engines

You are a generator inverting the live-preview anchor contract on the server side. Today the plugin
decorates theme markup with wrapper `<div data-section-id>` elements — string-concatenated around
fragments in `PreviewController::renderFragments`, and emitted by the Sage partial
`sek-section.blade.php` on full-page/popup renders. After this task, no render path emits a wrapper:
every section-template render receives a `$sekAttr` view variable (` data-section-id="{id}"` in
preview context, `''` otherwise), a detection-with-fallback mechanism keeps unmarked templates
functional, and the dead `renderEnvelope`/`include_envelope` code is gone. Templates themselves
migrate in the NEXT task (lpl-2-2) — this task must leave the preview working against entirely
unmigrated templates via the fallback.

This is a refactor in the `refactors-replace` sense: the wrapper emission and the envelope code are
REMOVED, not kept alongside the new path. No compatibility flags, no dual emission, no "just in
case" fallbacks beyond the one detection fallback the spec designs.

The working directory is `/data/projects/wp-component-editor/`.

## Read these files first (runtime-read list)

Read every file below at session start. Line references are verified at task-creation time
(2026-07-16) but may drift — locate by identifier, not line number, and treat the live file as
authoritative over anything quoted here.

- `.context/praxis/research/live-preview-lifecycle/render-threading-map.md` — the definitive
  four-entry-point map (§1), the top-level-only granularity ruling (§2), the predicate
  recommendation and preview-signal truth table (§3), and the detection-seam locations (§4). This
  is your ground truth for WHERE to thread; read it in full (78 lines).
- `.context/praxis/research/live-preview-lifecycle/blast-radius.md` — the per-file
  wrapper-assumption inventory, including every PHPUnit assertion line this task rewrites
  (§PHP, §TESTS). Read in full (123 lines).
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — primary target.
  Key sites: `include_envelope` dispatch (around lines 113–114), `renderFullPage` (:129, detection
  seam after `renderTemplate` at :146, before `injectPreviewScripts` at :147), `renderPopupPage`
  (:185), `injectPreviewScripts` (:296–323 — the script-injection idiom your full-page warnings
  reuse), `renderFragments` (:373–425; success wrapper concat at :398–400; error divs at :389–392
  and :402–405 which already carry `data-section-id` directly and keep it), `renderFragmentView`
  (:445–455), `renderEnvelope` (:457–496, dead code to remove).
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — threading points
  A and B. `renderSection()` (:61–63, point A — fragments; caller supplies the attr) and
  `renderSectionInstance()` (:151–172, point B — REST render-content walker; always `''`). The
  error divs in `renderSectionInstance` intentionally carry NO `data-section-id` (documented
  :79–82) — leave them that way; only `renderFragments`' own error divs carry ids.
- `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — the override mechanics
  the predicate hangs off: `private static array $overrides` (:11), `setOverride(int $postId,
  array $valuesRecord)` (:13–16), `clearOverride(?int $postId = null)` (:18–25). NOTE the method
  is `clearOverride` (singular) — the project plan says `clearOverrides`, which is plan drift;
  the live file wins.
- `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` — threading point C
  (20 lines; read in full). The `__global_wrapper__` recursion (:1–11), the template branch with
  the wrapper div (:12–15), the error branch (:16–19).
- `site/web/app/themes/sage/resources/views/partials/sek-sections.blade.php` — read-only context
  (5 lines): the `[data-sek-sections]` container at :1 STAYS (it is the client's insertion root).
  Expect zero diff here unless variable plumbing genuinely requires it.
- `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php` — the PHPUnit rewrite
  surface (~1340 lines). Key regions: full-page assertions (:194, :289–290, :313), fragment
  wrapper assertions (:338, :365–366, :389, :418), error-fragment class assertions (:390–391,
  :419–420, :451–452 — these survive), envelope tests (:519–574 and the :1038 negative assertion),
  popup assertions (:1040, :1116, :1118), `TestablePreviewController` (:1150–1244; the
  `renderTemplate` stub at :1188–1212 hardcodes the old wrapper at :1204; `callRenderFragments`
  with the `$includeEnvelope` param at :1219–1222; the `renderFragmentView` stub at :1229–1232;
  the `renderEnvelope` stub at :1237–1243).
- `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` — extend, not
  rewrite. The `sek-preview-error` assertions at :269 and :304 survive.
- `site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php` — the existing
  override-mechanics coverage; the natural home for the `isPreviewContext()` unit truth table.
- `src/lib/valuesRecord.ts` — read-only: `walkSectionArrays` (:29–46) is the granularity contract
  your PHP detection helper mirrors (recurse into plain objects; on a section array, visit and
  STOP — never descend into a section instance's own values).
- `.context/praxis/specs/live-preview-lifecycle/spec.md` — FR2 (threading), FR4 (wrapper removal),
  FR5 (detection with fallback), FR8 (dead-code hygiene), and the Data Models section (the
  `$sekAttr` string contract: leading space included).

## Predecessor output

Phase 1 (lpl-1-1) flipped `features.live-preview: true` in `build-profiles/free.yaml` and touched
only test files otherwise — it reported zero deviations, and none of the files this task edits
were touched. Two of its evaluator's findings are load-bearing facts for anyone verifying this
task in a browser (they are baked into the evaluator prompt; you only need them if you self-check
in a browser, which you should not — that is the evaluator's job):

- `main` is NOT a registered post type — it is the `ConfigLoader::getConfigForPostType` fallback
  config key (`ConfigLoader.php:80–93`). The built-in `page` post type inherits `main.yaml`'s
  `preview: true` through the fallback. Browser targets are `post_type=page` entries.
- The preview iframe has NO `src` attribute: `PreviewPanel.tsx:75–109` POSTs to
  `/sek-preview/{id}/full` and writes the response into `iframe.contentDocument` via
  `document.open/write/close`.

Read the current state of every file in the reading list before making changes — do not assume
original contents.

## Deliverable 1 — `SectionRenderer::isPreviewContext()`

Add a static predicate next to the existing override mechanics in `SectionRenderer.php`:

```php
public static function isPreviewContext(): bool
{
    return !empty(self::$overrides);
}
```

The override state is set precisely around `renderTemplate` for full-page
(`PreviewController.php:143`) and popup (:214) and cleared in `finally` blocks (:150, :221), so
the predicate is true exactly during full-page and popup preview renders and false for fragments
and live pages (fragments never call `setOverride`). It is a pure static call the Blade partial
can make directly — the partial already calls `\SEK\SectionRenderer::isAllowedPath(...)` at
line 12.

## Deliverable 2 — `$sekAttr` threading at the four entry points

The attr string contract (spec Data Models): either `''`, or ` data-section-id="{escaped-id}"`
with the LEADING SPACE included, so templates write `<section class="…"{!! $sekAttr !!}>`. Build
the non-empty form identically in both engines — `' data-section-id="' . esc_attr($id) . '"'` —
so the two render paths emit byte-identical attributes (lesson `cross-source-schema-parity`; a
`{{ }}`-escaped Blade interpolation and an `esc_attr` concat can differ on edge characters, so
use `esc_attr` in the partial's `@php` block too, not Blade interpolation).

- **Point A — `SectionRenderService::renderSection()`**: add a `string $sekAttr = ''` parameter
  and pass `'sekAttr' => $sekAttr` in the view data. The fragments caller supplies the populated
  value; the default keeps any other caller id-free.
- **Point B — `SectionRenderService::renderSectionInstance()`**: pass `'sekAttr' => ''` in the
  view data unconditionally. This is the REST `render-content` walker (Yoast consumer) and must
  stay id-free. Do not add a parameter — there is no legitimate caller that would populate it.
- **Point C — `sek-section.blade.php`**: compute the attr once at the top of the partial, letting
  an explicitly passed-in value win (needed for the global recursion):

  ```blade
  @php
    $sekAttr = $sekAttr ?? (\SEK\SectionRenderer::isPreviewContext()
        ? ' data-section-id="' . esc_attr($section['id'] ?? '') . '"'
        : '');
  @endphp
  ```

  Then: remove the wrapper div around the template `@include` (:13–15) and pass
  `'sekAttr' => $sekAttr` into the include's data array. The `__global_wrapper__` recursive
  re-entry (:9–11) passes `'sekAttr' => ''` explicitly into each child include — resolved global
  children NEVER carry anchors, even in preview (spec A5; threading a real id into the recursion
  reintroduces the removal hazard this spec closes). The error branch (:17–19) keeps its div, its
  `sek-preview-error` class, and its inline styles, but its unconditional
  `data-section-id="{{ … }}"` becomes the preview-gated attr (`{!! $sekAttr !!}` on the error
  div) — on live pages error divs carry no id.
  Blade `@include` inherits parent-scope variables, so verify with the PHPUnit/browser evidence
  that the `??` override chain behaves as intended across the recursion (an explicitly passed
  `''` survives because `??` only fires on null).
- **Point D — plugin-owned error fragments** (`renderFragments` :389–392 and :402–405): these
  already carry `data-section-id` directly on the error div plus the `sek-preview-error` class —
  that shape is exactly FR4's requirement. Keep them; the fragments endpoint is inherently
  preview context.

`sek-sections.blade.php` needs no change — the partial computes the attr itself.

## Deliverable 3 — wrapper removal + detection with fallback in `renderFragments`

Remove the success-path wrapper concat (:398–400). The fragment value becomes the raw
`renderFragmentView` output with `$sekAttr = ' data-section-id="' . esc_attr($id) . '"'` threaded
through: give `renderFragmentView(string $templatePath, array $values, string $sekAttr)` the
third parameter and pass it to `renderSection`. (`renderFragmentView` is the protected test hook —
the PHPUnit stub must mirror the new signature; see Deliverable 5.)

**Per-id detection, after each successful render**: check
`str_contains($html, 'data-section-id="' . esc_attr($id) . '"')` (no HTML parsing — the spec's
rejected-alternatives analysis rules out a parser in the render hot path). The detection needle
is built with the SAME `esc_attr` escaping as the attr itself — a raw-`$id` needle would mismatch
any id containing an escaped character and trigger a spurious fallback + warning; build both
strings from one shared expression if that keeps them provably identical. On a miss — the template did not emit its marker — apply the legacy
fallback: wrap that fragment in `'<div data-section-id="' . htmlspecialchars($id) . '">' … '</div>'`
(the exact pre-existing wrapper shape) AND record a warning naming the template path and the fix.

**Warning channel (fragments), pre-pinned design decision**: append the warnings to a new optional
top-level `warnings` array in the JSON payload — `{ fragments: {...}, warnings: [ { sectionId,
templatePath, message } ] }` — emitted only when non-empty. A `<script>` tag inside fragment HTML
would NOT execute (the client inserts fragments via innerHTML/outerHTML, which never runs
scripts), so the payload is the only viable fragments channel. The current (pre-Phase-3) client
ignores unknown payload keys harmlessly; Phase 3's client rewrite consumes the array and
`console.warn`s each entry. Write the message so it names the template and the fix, e.g.
`Section template "blocks.cta-1" does not emit its data-section-id anchor — add {!! $sekAttr !!}
to its top-level element. Falling back to a legacy wrapper div (preview fidelity degraded for
this section).` Document this payload extension prominently in your handoff — it is a fragment-
shape fact Phase 3 consumes.

**Full-page detection** in `renderFullPage`, after `renderTemplate` returns and before
`injectPreviewScripts`: derive the expected ids from the values record via a small private helper
(e.g. `collectTopLevelSectionIds(array $record): array`) that MIRRORS `walkSectionArrays`'
granularity (`src/lib/valuesRecord.ts:29–46`): recurse into plain associative arrays; when a list
whose entries look like section instances (arrays carrying an `id`) is found, collect each entry's
id and do NOT descend into the entries' own `values`. Do NOT enumerate paths like
`page_tabs.content_tab.content[]` and do NOT introduce a find-paths-then-loop walker — this is the
named exception ridden by lesson `section-callsites-must-mirror-reconciliations-recursive-descent`:
the feature rides the existing preview granularity, nothing deeper. **Exclude instances whose
`handle` is `'__global_wrapper__'`** — they render through the premium resolution action with no
template of their own and their children deliberately carry `''`, so no element ever bears their
id; an unexceptioned scan would emit a false warning on every page using globals
(maker-approved decision, 2026-07-16). The full-page scan uses the same `esc_attr($id)`-built
needle as the fragments detection. For each remaining expected id missing from the rendered
HTML, inject a `<script>console.warn("…");</script>` tag before `</body>` using the same
`str_replace('</body>', …)` idiom as `injectPreviewScripts` (these DO execute — the full document
is loaded via `document.write`). No wrapping on full pages — warnings only (FR5). Live pages are
untouched by detection: nothing scans, nothing warns, nothing is emitted.

## Deliverable 4 — dead-code removal

Remove, completely (lesson `refactors-replace` — deletion, not deprecation):

- `renderEnvelope()` (:457–496) including its docblock.
- The `include_envelope` request handling (:113–114) and the `$includeEnvelope` parameter on
  `renderFragments` plus its envelope block (:417–422) and the ifm-7.5-review NEW-1 comment.
- In `PreviewControllerTest.php`: both envelope tests
  (`test_fragments_mode_returns_envelope_when_requested`,
  `test_fragments_mode_omits_envelope_by_default`, :519–574), the `"envelope"` negative assertion
  at :1038 (delete just that assertion if the surrounding popup test survives), the
  `renderEnvelope` stub (:1237–1243), and the `$includeEnvelope` parameter on
  `callRenderFragments` (:1219–1222).

The superseding mechanism (popup mode, ifm-7.6-6) already exists — nothing replaces the envelope;
it is simply gone.

## Deliverable 5 — PHPUnit updates

- **`TestablePreviewController::renderTemplate` stub** (:1188–1212): it hardcodes the OLD wrapper
  (`<div data-section-id="…">` at :1204). Update it to mirror the NEW production shape: simulate a
  migrated template root that self-emits the marker — build the attr exactly as production does
  (`setOverride` has been called by `renderFullPage` before the stub runs, so
  `SectionRenderer::isPreviewContext()` is true; compute
  `' data-section-id="' . esc_attr($id) . '"'` and emit `'<section' . $attr . '>…</section>'`
  rather than a wrapper div). Stubs must mirror production, never pin the old shape.
- **`renderFragmentView` stub** (:1229–1232): gains the `string $sekAttr` parameter. The default
  stub should behave like a MIGRATED template — embed the attr in its returned markup (e.g.
  `'<section' . $sekAttr . '><!-- ' . htmlspecialchars($templatePath) . ' --></section>'`) so the
  happy-path fragment tests assert the id arrives via threading with no wrapper. Add a stub
  variant (subclass or flag) that IGNORES `$sekAttr` — an unmarked template — to drive the
  detection tests.
- **Fragment assertions** (:338, :365–366, :389, :418): rewrite to the new contract — the id is
  present via the threaded attr (happy path, no `<div data-section-id` wrapper prefix) or via the
  fallback wrapper (unmarked-stub path). Error-fragment tests keep asserting both the
  `sek-preview-error` class and the direct `data-section-id`.
- **New detection/fallback/warning tests**: fragment from an unmarked template → response carries
  the legacy-wrapped fragment AND a `warnings` entry naming the template and the marker fix;
  fragment from a marked template → raw output, no wrapper, no warnings key (or empty); full-page
  render with a missing marker → a `console.warn` script tag is injected before `</body>` naming
  the template; full-page with a `__global_wrapper__` instance in the record → NO warning for the
  wrapper's id (the exclusion); live-path render (no override set) → nothing emitted, nothing
  warned.
- **`isPreviewContext()` truth table**: unit-level in `SectionRendererTest.php` (false with no
  overrides; true after `setOverride`; false again after `clearOverride`), plus context-integration
  assertions where natural in `PreviewControllerTest.php` (full: attrs present; popup: attrs
  present — popup calls `setOverride`, settled harmless per A4; fragments: predicate not consulted,
  ids arrive by explicit threading; live: empty attr).
- **Full-page/popup assertions** (:194, :289–290, :313, :1040, :1116, :1118): update to the
  marker-on-root shape the revised `renderTemplate` stub emits. The popup single-section scoping
  assertions (:1116 present / :1118 absent) keep their meaning.
- **`SectionRenderServiceTest.php`**: EXTEND — verify `renderSection` forwards a supplied
  `$sekAttr` into the view data and defaults to `''`, and `renderSectionInstance` always passes
  `''` (follow the file's existing stub/override approach for observing view data). The
  `sek-preview-error` assertions at :269/:304 survive untouched.

## Boundaries — what this task does NOT do

- **No template migrations.** The six theme blades under `views/blocks/` and the two e2e fixture
  blades are lpl-2-2's frozen inventory. After this task every one of them is an "unmarked
  template" and the preview MUST keep working through the fallback — that intermediate state is
  the design, not a defect. Equally: kitchen-sink's hardcoded `data-section-id` on line 1 (the
  latent double-emission) is lpl-2-2's fix — leave it.
- **No client changes.** `src/preview/preview.ts`, `preview.test.ts`, `usePreview.ts`,
  `PreviewPanel.tsx`, and `MassMigrationPreviewDialog.tsx`/`.test.tsx` are Phase 3's surface. The
  dialog's Vitest fixtures are static mock strings, so `npm run test` stays green without edits.
  The old client keeps working against the new server contract: every fragment arrives fallback-
  wrapped (single wrapper element per id) until templates migrate.
- **`[data-sek-sections]` stays** (`sek-sections.blade.php:1`) — it is the insertion root.
- **`sek-preview-error` is a stable cross-layer contract** (consumed by
  `MassMigrationPreviewDialog.tsx:197` and e2e specs) — never rename it.
- **`data-sek-sections-list-row`** (`AdminPages.php`) is a false positive for any `data-sek-`
  grep — different attribute, do not touch.
- **`RestController.php` is untouched** — `handleRenderContent` flows through
  `renderSectionInstance`, whose unconditional `''` does the work.
- No new HTML parser, no `DOMDocument`, no output buffering tricks — detection is `str_contains`
  only.

## Acceptance-gate self-checks

Before declaring done, run these and include the outcomes in your handoff:

1. Removal sweeps (must-be-zero; the marker makes silence auditable):
   `rg -Fn 'renderEnvelope' site/web/app/plugins/section-editor-kit/; echo "SWEEP_DONE exit=$?"`
   `rg -Fn 'include_envelope' site/web/app/plugins/section-editor-kit/ src/ tests/; echo "SWEEP_DONE exit=$?"`
   Both must print `SWEEP_DONE exit=1`. (The client never sent `include_envelope` — the research
   confirms it — but sweep `src/` and `tests/` anyway.)
2. Threading audit: `rg -n 'sekAttr' site/web/app/plugins/section-editor-kit/includes/ site/web/app/themes/sage/resources/views/partials/`
   must show all four points (renderSection, renderSectionInstance, renderFragments →
   renderFragmentView, and the partial) and nothing unexpected.
3. Wrapper-concat check: `rg -n 'data-section-id' site/web/app/plugins/section-editor-kit/includes/PreviewController.php`
   — remaining hits must be exactly: the two error-div concats, the fallback wrapper, and the
   detection/`warnings` sites. No success-path wrapper.
4. Descent-shape check: `rg -n 'content_tab|page_tabs' site/web/app/plugins/section-editor-kit/includes/; echo "SWEEP_DONE exit=$?"`
   must print `SWEEP_DONE exit=1` — the detection helper carries no hardcoded paths.
5. Targeted validation: `make test` (run `make up SITE=free`, `make up SITE=premium`,
   `make isAccessible` first if the stack is down), `npm run type-check`, `npm run lint`. All
   green. The full Vitest suite, both builds, and the browser phase belong to the evaluator — do
   not run them here.
6. Surface containment: `git status` must show exactly `PreviewController.php`,
   `SectionRenderService.php`, `SectionRenderer.php`, `sek-section.blade.php`,
   `PreviewControllerTest.php`, `SectionRenderServiceTest.php`, `SectionRendererTest.php` (if the
   truth table lives there), plus task-bookkeeping artifacts. Any blade under `views/blocks/`, any
   `src/` file, or any e2e file in the status is a containment failure.

## Lessons applied

Three lessons are prescribed; record in your handoff how each shaped the work:

- `refactors-replace` (weight 4): the wrapper emission, the envelope code, and their tests are
  deleted in this same diff — the old approach does not survive alongside the new one.
- `cross-source-schema-parity` (weight 5): the two render engines (fragment concat path and Blade
  partial path) must emit byte-identical attr strings — same `esc_attr` construction, same leading
  space. The evaluator re-greps this; build it symmetric from the start.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5): the full-page
  detection helper mirrors `walkSectionArrays`' stop-at-section-array granularity — the named
  intentional exception to full descent. No path enumeration, no deeper addressing.

## Process reflection

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/`) using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — failed
Edit matches, drift between this brief and the live files, Blade-scoping surprises — not on what
you implemented.

## Output format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description, what and why. State the fragments payload
   shape explicitly (`{ fragments, warnings? }`) and the exact attr contract — Phase 3's client
   rewrite reads this handoff as its fragment-shape ground truth (lesson `handoff-runtime-read`).
2. **Files changed** — each path with a brief description of the change.
3. **Deviations** — whether you deviated from this brief (including any drift between the cited
   line references and the live files), and why.
4. **Lessons applied** — how each of the three prescribed lessons influenced your decisions.

You do not run git commands that modify state (no staging, no commits) — the orchestrator owns
git. You do not write progress entries or update task status. You do not spawn sub-agents.
