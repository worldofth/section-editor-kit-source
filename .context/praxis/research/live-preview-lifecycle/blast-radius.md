# Blast Radius: Live-Preview DOM Contract Redesign (wrapper divs → `$sekAttr` + lifecycle hooks)

Research artefact for spec `live-preview-lifecycle`, Phase 2 (create-spec research). Produced 2026-07-15 by a codebase-exploration agent. Line references are as of commit c2febb3b.

## Executive summary

The current contract has **two coupled halves**: (1) preview fragments are wrapped server-side in `<div data-section-id="...">` by string concatenation, and full/popup pages get the identical wrapper from the Sage `sek-section` partial; (2) the iframe client (`preview.ts`) does per-id `outerHTML` swaps and treats each id as **exactly one** DOM element. The redesign inverts both: no wrappers, templates self-emit `{!! $sekAttr !!}` on their top-level element(s), and the client switches to remove-all-then-insert-set with `window.sekInit`/`window.sekDestroy` hooks.

Two important discoveries up front:

- **`window.sekInit` / `window.sekDestroy` / `$sekAttr` are entirely net-new** — zero references anywhere in the repo (theme `app.js` is an empty asset-glob stub; there is no section-lifecycle JS today).
- **Hidden double-emission bug already latent**: `blocks/kitchen-sink.blade.php` line 1 *already* emits its own `data-section-id` on its top-level `<div>` (sourced from a section field value literally named `sectionId`). So today `container.querySelectorAll('[data-section-id]')` in `preview.ts` matches **both** the server wrapper **and** kitchen-sink's inner div — the exact "multiple elements per id" case the current client assumes cannot happen. The rewrite must handle this deliberately.

## (a) Complete file list by layer

### CLIENT (TypeScript)

**`src/preview/preview.ts`** — core rewrite target (~250 lines). Wrapper/single-element assumptions:
- L24–31 `executeScroll`: `document.querySelector('[data-section-id=...]')` — assumes one element per id.
- L110 container lookup `[data-sek-sections]` (insertion root — this stays).
- L113–122 Step 1 removal: `container.querySelectorAll('[data-section-id]')`, reads id, `el.remove()`.
- L124–155 Step 2 insert/update: **L128 `el.outerHTML = html`** (the outerHTML swap being replaced); L131–134 `template.innerHTML` + `firstElementChild` — assumes fragment HTML is a single wrapper element; L136–153 sibling-insertion positioning by id.
- L157–175 Step 3 reorder: queries `[data-section-id]`, `appendChild` per id — single-element assumption.
- No `sekInit`/`sekDestroy` calls exist; these must be added around insertion/removal.

**`src/preview/types.ts`** — `PreviewSectionData` / message shapes are payload-only; **no wrapper assumption**. Likely unchanged.

**`src/hooks/usePreview.ts`** — builds `sek:update` `{sections, allSectionIds}` purely from editor state (L158–178). **Does not touch DOM or wrappers** — no change needed. Include for completeness only.

**`src/components/PreviewPanel.tsx`** — L29 builds `/sek-preview/{postId}/full`; exposes `reload()`/`sendMessage()` handle (parent side of postMessage). Not wrapper-coupled; no change.

**`src/admin/mass-migration/MassMigrationPreviewDialog.tsx`** — popup consumer. L197 gates on `popupHtml.includes('sek-preview-error')` (string survives redesign). Renders returned popup HTML in an iframe `srcdoc`. Coupled to popup DOM shape (see test below).

### PHP

**`site/web/app/plugins/section-editor-kit/includes/PreviewController.php`** — emits the fragment wrapper via string concat in `renderFragments` (L373–425):
- L389–392 disallowed-path error wrapper: `<div data-section-id=... class="sek-preview-error" ...>`.
- **L398–400 success wrapper**: `'<div data-section-id="'.htmlspecialchars($id).'">' . $html . '</div>'` — the core wrapper to remove; replace by passing `$sekAttr` into the fragment view.
- L402–405 render-fail error wrapper (same shape).
- Full-page (`renderFullPage` L129) and popup (`renderPopupPage` L185) render through Sage templates, so **their** wrapper lives in the blade partial, not here.

**`site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php`** — section render entry points that will need to pass a `sekAttr` view var (else templates using `{!! $sekAttr !!}` throw "undefined variable"):
- L61–64 `renderSection()`: `view($templatePath, ['data' => $values])->render()` — must add `'sekAttr' => ...`.
- L151–172 `renderSectionInstance()`: L165 `view($templatePath, ['data' => $values])` — same; this is the live-page/REST `/sek/v1/render-content` path where `$sekAttr` must render empty.
- Error divs (L158–161, L167–171) use `sek-preview-error` **without** a `data-section-id` wrapper already (documented L79–82).

### THEME (Sage)

**`site/web/app/themes/sage/resources/views/partials/sek-sections.blade.php`** — L1 `<div data-sek-sections>` container (**stays** as insertion root) wrapping a `@foreach` that `@include`s `partials.sek-section`. Must compute/pass `$sekAttr` down per section.

**`site/web/app/themes/sage/resources/views/partials/sek-section.blade.php`** — the main theme change:
- L13–15 wrapper `<div data-section-id="{{ $section['id'] }}">` around `@include($section['templatePath'], ['data' => ...])` — remove wrapper; pass `'sekAttr' => ...` into the include.
- L17–19 error-branch wrapper (same data-section-id div).
- L1–11 `__global_wrapper__` branch recurses into `partials.sek-section` — `$sekAttr` plumbing must flow through resolved global sections too.

**`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`** — L1 top-level `<div class="section_kitchen_sink" data-section-id="{{ $data['sectionId'] ?? '' }}">`. Under the new contract this becomes `{!! $sekAttr !!}` on the top-level element. **Hidden coupling**: today it double-emits data-section-id. Note L8–11 also renders a *field* named `sectionId` — unrelated display of a hidden field value; do not conflate with the wrapper id.

**`site/web/app/themes/sage/resources/js/app.js`** — empty asset-glob stub. `window.sekInit`/`sekDestroy` reference implementation will most plausibly land here (or a new module). Net-new.

### TESTS (unit / component — Vitest / PHPUnit)

**`src/preview/preview.test.ts`** (~1020 lines) — heaviest rewrite. Wrapper-dependent helpers/blocks:
- L19–25 helper `createSectionElement` builds `div[data-section-id]`.
- `describe('sek:update handling')` L210: `'replaces DOM elements with fragment HTML'` L285 (fragments are `<div data-section-id>` strings, asserts outerHTML swap); `'skips DOM replacement for unknown section IDs'` L318.
- `describe('section topology management')` L409: `'removes DOM elements not in allSectionIds'` L410; `'inserts a new section…'` L446; `'inserts a new section before an existing sibling'` L486; `'inserts into an empty container'` L524; `'reorders DOM elements to match allSectionIds'` L561; `'does not reorder when order already matches'` L598 (spies `appendChild`); `'handles combined add, remove, and reorder…'` L639. All assume one wrapper element per id + firstElementChild/outerHTML semantics — **all need rewriting** to remove-all-then-insert-set; new tests needed for multi-top-level-element per id and for `sekInit`/`sekDestroy` invocation.
- `describe('sek:scroll handling')` L690 (6 tests): conceptually survive but rely on `[data-section-id]` element existence created by fragment insertion — rework to the new insertion model.
- **Keep largely as-is** (wrapper-independent): `describe('initPreview')` L50, `describe('origin validation')` L124, `describe('type prefix filtering')` L163, `describe('navigation prevention')` L930.

**`src/hooks/usePreview.test.ts`** (~1070 lines) — pure message-payload assertions; **no wrapper/DOM coupling**. Do not touch.

**`src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`** — popup path, value-asserting on wrapper:
- L63 `POPUP_HTML_HAPPY` embeds `<div data-section-id="section-abc">`; L64 `POPUP_HTML_ERROR` embeds `data-section-id="section-abc" class="sek-preview-error"`.
- L202 `expect(iframe srcdoc).toContain('data-section-id="section-abc"')`.
- L227 another `<div data-section-id="section-def">` fixture.
- These break if popup output no longer carries the wrapper. Decision (settled in spec): popup IS preview context and emits ids via the marker; assertions update to the new shape.

**`site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php`** — many wrapper assertions:
- Full-page: L194, L289–290, L313 assert `data-section-id="…"` in output — these come from the `TestablePreviewController::renderTemplate` **stub** at L1188–1212, which itself hardcodes the `<div data-section-id>` wrapper at L1204 — update the stub to mirror the new production shape.
- Popup: L1040, L1116, L1118 assert `data-section-id` in popup HTML.
- **Fragments (the real wrapper-under-test)**: L338, L365–366, L389, L418 assert `data-section-id="…"` inside fragment strings; the fragment inner HTML comes from the `renderFragmentView` stub (L1229–1232) returning `<!-- path -->`, so these assertions **directly test the wrapper** `renderFragments` adds → rewrite to assert the id lands via `$sekAttr` (or fallback). Error-fragment tests still assert `sek-preview-error` class (L390–391, L419–420, L451–452) which survives.
- Envelope / script-injection / rewrite-rule / auth tests unaffected (envelope tests get removed with the dead code).

**`site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php`** — L269 asserts absence, L304 asserts presence of `sek-preview-error` (survives). Verify render paths still supply `$sekAttr` (extend, not rewrite).

### E2E (Playwright) — value-asserting on fragment payload shape

No e2e spec asserts on the live-page `data-section-id` **DOM**; all coupling is via the fragments JSON endpoint or the postMessage contract:
- **`tests/e2e/free/kitchen-sink.spec.ts`** L502–559: POSTs `/sek-preview/{id}/fragments`, asserts `fragments[sectionId]` **inner** content (`class="test-data-dump"`, `data-test-data=`). Wrapper-agnostic but reads the fragment string — reverify after wrapper removal.
- **`tests/e2e/premium/kitchen-sink.spec.ts`** L790–806: same fragment-POST pattern.
- **`tests/e2e/premium/mass-migration-admin.spec.ts`** L719–839 and L1012–1087: fragment-POST assertions — HTTP 200, `fragments` keyed by sectionId, HTML non-empty, `sek-preview-error` present/absent (L838–839, L1086–1087). All survive in principle.
- **`tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts`**: asserts the `sek:*` postMessage contract only — independent of the wrapper change; safe.
- Per lesson *string-rename-breaks-value-asserting-e2e-specs*: the four fragment-asserting specs must be **re-run** even though none assert a leading `<div data-section-id` literally — risk is moderate, not certain.

**Fixtures affected**: `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` and `kitchen-sink-premium.blade.php` do **not** currently emit `data-section-id`. Under the new contract they need `{!! $sekAttr !!}` on their top-level element or the client has no id-bearing element to target (before the fallback kicks in).

## (b) Test suites: rewrite vs extend

**Rewrite:** `preview.test.ts` (`sek:update handling` + `section topology management` blocks ≈9 tests, plus scroll rework; new lifecycle + multi-element tests). `PreviewControllerTest.php` (fragment-wrapper assertions, stub shape, full/popup assertions). `MassMigrationPreviewDialog.test.tsx` (popup fixtures + srcdoc assertion).

**Extend:** `SectionRenderServiceTest.php` ($sekAttr plumbing verification). E2E fragment specs (re-run/verify; edit only if shape assertions actually shift).

**Untouched:** `usePreview.test.ts`, `PreviewPanel.test.tsx`, preview.test.ts init/origin/prefix/navigation blocks, `spot-check-live-preview-fragment-update.spec.ts`.

## (c) Surprises / hidden couplings

1. **Double-emitted `data-section-id` (latent)**: kitchen-sink L1 already carries its own top-level `data-section-id`, so today two elements per id exist in the DOM. The redesign both fixes this and must tolerate the general case.
2. **`sectionId` field-name collision**: kitchen-sink reads a hidden *field* named `sectionId` (L8–11) — unrelated to the wrapper id; easy to conflate during rewrite.
3. **`$sekAttr` as a required view variable**: every template using `{!! $sekAttr !!}` fatals on undefined variable if any render entry point forgets to pass it. Four distinct entry points to keep in sync.
4. **`window.sekInit`/`sekDestroy` are net-new with no owner** — theme `app.js` is empty; the spec defines where these live and what they receive.
5. **Popup mode flows through `sek-section.blade.php`** — removing the partial wrapper changes popup output; popup counts as preview context (settled).
6. **`sek-preview-error` string is a stable cross-layer contract** consumed by `MassMigrationPreviewDialog.tsx` L197 and multiple e2e specs — preserve it.
7. **`data-sek-sections-list-row`** (admin sections-list, `AdminPages.php` L185, `main.tsx`, `SectionsListUsageButton.tsx`) is a **false positive** — different attribute, unrelated. Do not touch.
8. **`[data-sek-sections]` container stays**; removal logic must scope queries so it doesn't nuke id-bearing elements *inside* a section (real risk given point 1) — resolved in spec by tracked-id-only removal.

## (d) Change-surface size assessment

**Medium-large, concentrated in ~11 files across 5 layers, with the bulk in two test files.**

- **Client**: 1 core file rewrite (`preview.ts`) + 1 large test rewrite (`preview.test.ts`).
- **PHP**: 2 source edits (`PreviewController::renderFragments`, `SectionRenderService`) + 1 test file with ~12 assertion updates and a stub-shape update.
- **Theme**: 3 blade files + `app.js`/new module for hooks + 2 e2e fixture blades.
- **E2E**: 0–4 files, verification-only.
- **Cross-cutting risk**: the four render entry points must all thread `$sekAttr`, and the client remove/insert logic must be hardened against nested id-bearing elements — the two most likely regression sites.
