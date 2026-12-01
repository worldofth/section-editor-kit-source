# Implementation Plan: Live Preview Lifecycle & Free-Tier Enablement

**Spec**: `.context/praxis/specs/live-preview-lifecycle/spec.md`
**Created**: 2026-07-15
**Complexity**: ~17.5hr total (Phase 1 ≈ 30min, Phase 2 ≈ 6hr, Phase 3 ≈ 5hr, Phase 4 ≈ 4hr, Phase 5 ≈ 2hr)

All line references verified at commit c2febb3b (HEAD at planning time). The four research artefacts under `.context/praxis/research/live-preview-lifecycle/` were produced against the same commit and are the ground-truth inventory this plan draws on; every generator task should treat them as primary static context and re-locate sites by identifier when line numbers drift.

## Approach

The spec settles the architecture; this plan sequences it into seven tasks across the five spec phases. The governing implementation principle is **graceful intermediate states**: the detection-with-fallback mechanism (FR5) is built in the same task that removes the wrapper emission, so at every commit boundary between tasks the preview keeps functioning — unmarked templates degrade to the legacy wrapper with a console warning rather than breaking. This is what makes a two-task split of Phase 2 (engines first, templates second) safe, and what makes the Phase 2 → Phase 3 seam safe (the old client still finds one id-bearing element per single-root section after the server inverts the contract).

We land the server-side contract before the client rewrite because the client's set-based model is meaningless until fragments stop arriving pre-wrapped, and because the Phase 2 review trigger ("reality-test the anchor inversion before the client rewrite builds on it") demands a working full-page preview on the new contract as its evidence.

Key implementation choices, with reasoning:

- **`SectionRenderer::isPreviewContext()` as a static predicate over `$overrides`** — the override state is set precisely around `renderTemplate` for full-page (`PreviewController.php:143`) and popup (`:214`) and cleared in `finally` blocks (`:150`, `:221`); the Blade partial already makes static calls on this class (`\SEK\SectionRenderer::isAllowedPath(...)` at `sek-section.blade.php:12`), so the predicate is Blade-readable with zero new plumbing and inherits existing unit-test coverage of the override mechanics (per `render-threading-map.md` §3).
- **`$sekAttr` threaded explicitly through every include, never a global** — every template using `{!! $sekAttr !!}` fatals on undefined variable if an entry point forgets to pass it; explicit threading makes the four entry points (A: `SectionRenderService::renderSection` `:63`; B: `renderSectionInstance` `:165`; C: the `sek-section.blade.php:14` include; D: plugin-owned error fragments) auditable by grep.
- **Detection by `str_contains`, not HTML parsing** — per the spec's rejected-alternatives analysis, a parser in the render hot path breaks byte-fidelity or costs real machinery; the per-id substring check plus legacy-wrapper fallback achieves function without fidelity claims for the offending section only.
- **Lifecycle via temporary in-place wrapper containers** — insert wrapper → `innerHTML` → `sekInit(wrapper)` → `replaceWith(...childNodes)` unwrap, mirrored on destroy. Event listeners survive node moves (`insertBefore`/`replaceWith` relocate without re-serialisation), and the sequence is synchronous so no paint occurs during the wrapped state (spec Epistemic Humility, HIGH-confidence items).

### Recursive descent contract (named exception)

This feature consumes section data but deliberately does **not** introduce a new recursive descent. It rides the existing preview granularity: `usePreview.ts:143-176` builds `allSectionIds`/`msg.sections` exclusively from `walkSectionArrays` (`src/lib/valuesRecord.ts:29-46`), which stops at section arrays — nested child sections render inside their parent's fragment. The render-side descent is the Blade partial's recursion (including the `__global_wrapper__` re-entry at `sek-section.blade.php:1-11`), and `$sekAttr` threading flows through it automatically. The spec's Architecture Overview names this contract explicitly ("Recursive descent contract note"). Lesson `section-callsites-must-mirror-reconciliations-recursive-descent` is prescribed for Phases 2 and 3 so the generators treat the boundary as a named, intentional exception — no task may enumerate paths to section instances, and no task may deepen the addressing below top-level sections. If fragment granularity ever deepens, the anchor and lifecycle contracts must be re-reviewed together (spec Review Triggers).

### Alternatives Considered

- **Single monolithic Phase 2 task (engines + templates together)**: Rejected. The change surface spans PHP string-concat (`PreviewController.php:398-400`), a Blade partial, six theme section blades, two e2e fixture blades, and two PHPUnit files — one task would exceed the practical iteration budget, and the fallback mechanism makes the two-task intermediate state safe by design.
- **Splitting Phase 3's client rewrite from the lifecycle contract**: Rejected. The lifecycle sequencing (destroys → inserts → inits) is woven into the same mutation paths the set-based rewrite replaces; two tasks would each rewrite `preview.ts`'s update loop, guaranteeing merge friction and a stale-handoff hazard.
- **A separate "write tests" task for the Vitest rewrite**: Rejected per the Test Planning Guideline — the generator writes tests as part of each task; `preview.test.ts`'s rewrite is inseparable from `preview.ts`'s rewrite.
- **Folding the A8 global-wrapper diagnostic into the Phase 3 rewrite task**: Rejected. A8's outcome ("does editing a `__global_wrapper__` reference produce a usable fragment at all?") may resolve to "broken", which triggers a human scope decision (spec Review Triggers) — burying that inside a 4hr implementation task would couple a diagnostic verdict to an implementation iteration loop. It gets its own audit-shaped task with the three-outcome framework.
- **Playwright spec for the Phase 4 road test**: Rejected per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` — the spec names agent-browser as the browser-gate; any new Playwright regression spec is a separate downstream task outside this spec's scope.

## Implementation Phases

### Phase 1: Free-tier enablement

**Goal**: The free build renders the preview panel for post types with `preview: true`; the full gate set is green.
**Complexity**: 30min
**Dependencies**: None

**Tasks**:

1. **lpl-1-1**: Flip the `live-preview` flag in the free build profile and update the manifest assertion.
   - Files:
     - `build-profiles/free.yaml` — `features.live-preview: false` → `true` (the `features:` block is the only feature entry in the file).
     - `vite-plugins/feature-flags.test.ts:272` — `expect(manifest.features['live-preview']).toBe(false)` → `.toBe(true)` (free-profile manifest-shape test, block starts line 216; line 213 asserts premium `true` and is untouched).
     - `src/integrations/yoast/index.test.ts` — add one coverage case for the debounce rider: `__FEATURE_LIVE_PREVIEW__` stubbed `true` → `DEBOUNCE_WINDOW_MS` 500ms (existing L28 stubs `false`, L243 asserts 1000ms; the rider constant is `src/integrations/yoast/index.ts:77`).
   - Pattern: the flag's consumers are `src/App.tsx:107` (hooks block guard) and `:146` (two-column preview layout guard); `feature-flags.d.ts` + the `vite.config.ts` `define` block already declare the constant in both required places — this task changes only the YAML value, no constant declarations.
   - Validation: `npm run type-check && npm run lint`; `npm run test -- vite-plugins/feature-flags.test.ts src/integrations/yoast/index.test.ts`; full `npm run test`; `npm run build:free && npm run build:premium`; `make test`; `npm run lint:config`. Browser smoke via agent-browser on the free site (`free.sek.dev.tom-hopkins.com` per `commands.json` `wordpress.free.*`): edit a `main` post-type entry (config already sets `preview: true` at `site/web/app/themes/sage/config/post-types/main.yaml:1`) and verify the two-column preview layout renders and the iframe loads `/sek-preview/{id}/full`.
   - Generator template: `coding/config-file-edit.md` — surgical config edits with exact old/new literal shapes inlined above; the full-gate validation set is a documented deviation from the variant's usual `[type-check, lint]` because the flag un-tree-shakes `App.tsx` editor branches into the free bundle.
   - Evaluator template: `evaluator/prompt.md` — single consolidated evaluator; runs the full suite plus the browser smoke.
   - Context files:
     - `.context/praxis/research/live-preview-lifecycle/free-tier-surface.md` — the complete enablement inventory: exact change list, all `__FEATURE_LIVE_PREVIEW__` guard sites, tests asserting current state, and the confirmation that no PHP-side gating exists.
     - `build-profiles/free.yaml` — the target file (also documents the field-group mapping conventions).
     - `vite-plugins/feature-flags.test.ts` — the target assertion and the free-profile manifest test block shape.
     - `src/integrations/yoast/index.ts` — the debounce rider at line 77.

**Gotchas**:
- The runtime `feature-flags.json` manifest value is inert (nothing reads `flags.features` — `free-tier-surface.md` confirms zero call sites); do not add consumers, and do not treat the manifest as a second gate to flip.
- Both the flag AND per-post-type `preview: true` are required for the panel (`App.tsx:111` `previewEnabled = !!config.preview`); the browser smoke must target the `main` post type, which is already opted in.
- The Yoast debounce tightening (1000ms → 500ms in free) is an accepted, documented behaviour change (FR1) — do not "fix" it back.

### Phase 2: Server anchor contract

**Goal**: All four render entry points thread `$sekAttr`; no plugin-emitted wrapper divs anywhere; detection-with-fallback keeps unmarked templates functional; all section templates carry the marker; live pages are byte-clean.
**Complexity**: 6hr
**Dependencies**: Phase 1

**Tasks**:

1. **lpl-2-1**: Invert the anchor contract in both render engines: predicate, threading, wrapper removal, detection + fallback, dead-code removal, PHPUnit updates.
   - Files:
     - `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — add `'sekAttr'` to the view data at `renderSection()` (`:63`, fragments path — value supplied by caller) and `renderSectionInstance()` (`:165`, REST render-content path — always `''`). Error divs at `:158-161`/`:167-171` already use `sek-preview-error` without an id wrapper (documented `:79-82`) — unchanged.
     - `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — add static `isPreviewContext(): bool` returning `!empty(self::$overrides)` next to the existing override mechanics (`setOverride`/`clearOverrides` used at `PreviewController.php:143`, `:214`, cleared in `finally` at `:150`, `:221`).
     - `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — `renderFragments` (`:373-425`): remove the success wrapper concat at `:398-400`; pass `$sekAttr = ' data-section-id="' . esc_attr($id) . '"'` into `renderFragmentView` (`:445`); add per-id detection after render (`str_contains($html, 'data-section-id="' . $id . '"')`), on miss wrap that fragment in the legacy `<div data-section-id="…">` and append a console warning naming the template and the fix (delivered through the preview iframe's existing status/script channel — see `injectPreviewScripts` ~`:296-323` for the script-injection idiom). Error fragments (`:389-392` disallowed-path, `:402-405` render-fail) keep the `sek-preview-error` class and carry `data-section-id` directly on the error div (FR4). Remove `renderEnvelope` (`:468`) and every `include_envelope` reference (`:373`, `:417` region) — dead code superseded by popup mode (ifm-7.6-6). Full-page detection: after `renderTemplate` returns in `renderFullPage` (`:146`, before `injectPreviewScripts` at `:147`), scan for each expected id from the values record and report per-section warnings through the same console channel (no wrapping on full pages).
     - `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` — remove the wrapper div (`:13-15`); pass `'sekAttr'` into the `@include` at `:14`, gated on `\SEK\SectionRenderer::isPreviewContext()` (` data-section-id="{{ id }}"` escaped, else `''`); thread `$sekAttr = ''` into the `__global_wrapper__` recursive re-entry (`:9-11`) so resolved global children never carry anchors (FR2, closes the removal hazard); the error branch (`:17-19`) keeps its div, `sek-preview-error` class, and gains the same preview-gated anchor attribute directly on the error div.
     - `site/web/app/themes/sage/resources/views/partials/sek-sections.blade.php` — the `[data-sek-sections]` container at `:1` **stays** (insertion root); no wrapper change, only whatever variable plumbing the per-section include needs.
     - `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php` — rewrite fragment-wrapper assertions (`:338`, `:365-366`, `:389`, `:418` assert the wrapper `renderFragments` adds today) to assert the id arrives via `$sekAttr` threading or the fallback; update the `TestablePreviewController::renderTemplate` stub (`:1188-1212`, hardcodes the old wrapper at `:1204`) to mirror the new production shape; update full-page (`:194`, `:289-290`, `:313`) and popup (`:1040`, `:1116`, `:1118`) assertions; add the `isPreviewContext()` truth table (full/popup/fragments/live), detection + fallback + warning emission cases, and error-fragment shape cases; remove envelope tests with the dead code. Error-fragment `sek-preview-error` assertions (`:390-391`, `:419-420`, `:451-452`) survive.
     - `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` — extend (not rewrite): verify both render paths supply `$sekAttr` (`''` for render-content), `sek-preview-error` assertions at `:269`/`:304` survive.
   - Pattern: preview-context signal inventory and seam analysis in `render-threading-map.md` §3-4; the popup path (`renderPopupPage` `:185`) calls `setOverride` so the predicate is true there — popup emits anchors, settled as harmless (A4).
   - Validation: `make test` (both suites); `npm run type-check && npm run lint && npm run test && npm run build:free && npm run build:premium` (must stay green — no TS change expected, but `test-failures-never-out-of-scope` applies); agent-browser check on the premium site: full-page preview renders with anchors on template roots absent (fallback wrappers appear, warnings name each unmarked template — templates migrate in lpl-2-2), live page emits no `data-section-id`.
   - Generator template: `coding/refactor.md` — the wrapper emission and envelope code are removed, not preserved alongside the new path; `refactors-replace` is the load-bearing discipline.
   - Evaluator template: `evaluator/prompt.md` — full suite (blades + PHP + PHPUnit; TS gates run to prove no regression); evaluator-time cross-source parity check that the two render engines (fragment path and Blade-partial path) emit identical root markup for the same section.
   - Context files:
     - `.context/praxis/research/live-preview-lifecycle/render-threading-map.md` — the definitive four-entry-point map, caller chains, predicate recommendation, and detection-seam locations.
     - `.context/praxis/research/live-preview-lifecycle/blast-radius.md` — per-file wrapper-assumption inventory including every PHPUnit assertion line.
     - `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — primary target (re-locate by identifier).
     - `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` — the partial being inverted (20 lines; read in full).
     - `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php` — the stub-shape pattern (`TestablePreviewController`) that must mirror production.

2. **lpl-2-2**: Migrate every section template to `{!! $sekAttr !!}` and re-run the value-asserting e2e fragment specs.
   - Files:
     - Theme section blades (all under `site/web/app/themes/sage/resources/views/blocks/`): `content-22.blade.php`, `cta-1.blade.php`, `feature-layout-3.blade.php`, `header-5.blade.php`, `kitchen-sink.blade.php`, `mass-migration-test.blade.php` — add `{!! $sekAttr !!}` to each top-level element (multi-root templates: every root, same id).
     - `kitchen-sink.blade.php:1` — replace the hardcoded `data-section-id="{{ $data['sectionId'] ?? '' }}"` on the top-level div with the marker (this is the double-emission fix). Do NOT touch lines 8-11, which display an unrelated hidden *field* named `sectionId`.
     - E2E fixture blades: `tests/e2e/fixtures/views/blocks/kitchen-sink-free.blade.php` and `kitchen-sink-premium.blade.php` — add the marker to their top-level element (neither currently emits `data-section-id`; without the marker the client has no id-bearing element before fallback). `_test-data-dump.blade.php` is an included partial (see `kitchen-sink-free.blade.php:39`), not a section root — no marker.
   - Pattern: `<section class="…"{!! $sekAttr !!}>` — the attribute string carries its own leading space (spec Data Models); templates receive `$sekAttr` from the lpl-2-1 threading, so an unmigrated template renders fine (empty string on live, fallback in preview).
   - Validation: `make test`; `npm run lint:config`; then the four value-asserting e2e specs, **sequentially, never concurrently** (shared Docker race), each with its own output dir:
     - `npx playwright test tests/e2e/free/kitchen-sink.spec.ts --project=spot-check-free --output test-results/free-kitchen-sink`
     - `npx playwright test tests/e2e/premium/kitchen-sink.spec.ts --project=spot-check-premium --output test-results/premium-kitchen-sink`
     - `npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --project=spot-check-premium --output test-results/mass-migration-admin`
     - `npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview`
     (Fragment-shape coupling points: `free/kitchen-sink.spec.ts:502-559`, `premium/kitchen-sink.spec.ts:790-806`, `mass-migration-admin.spec.ts:719-839` + `:1012-1087`; none asserts the wrapper opening tag literally, so A9 risk is moderate — re-run regardless, edit only if shape assertions actually shift.) Agent-browser check: preview now shows zero fallback warnings; live page for a migrated template is byte-identical to raw template output apart from nothing (no anchors, no wrappers).
   - Generator template: `coding/refactor.md` — the hardcoded kitchen-sink anchor is replaced by the marker, and the migration must be total across the enumerated inventory (closest to the ledger-authorised sweep variant: the file list above is frozen at task creation).
   - Evaluator template: `evaluator/prompt.md` — uses the Playwright-Dispatch Variant for the sequential e2e re-runs plus agent-browser fidelity checks.
   - Context files:
     - `.context/praxis/research/live-preview-lifecycle/blast-radius.md` — fixture and e2e coupling inventory (§CLIENT/§E2E).
     - `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — the double-emission site and the `sectionId`-field red herring at lines 8-11.
     - `handoffs from lpl-2-1` (dynamic) — the exact attr shape and threading contract the markers consume.

**Gotchas**:
- The two render engines (PHP concat at point A, Blade partial at point C) must emit identical root markup — migrate in lockstep within lpl-2-1 and verify parity at evaluator time (lesson `cross-source-schema-parity`).
- `{!! $sekAttr !!}` fatals on undefined variable if any entry point forgets to thread it — lpl-2-1 must land all four points in one commit; lpl-2-2's grep check is `rg -F '{!! $sekAttr !!}'` across `views/blocks/` and the fixture tree (8 files expected).
- Resolved global children get `$sekAttr = ''` **even in preview** — only the tracked `__global_wrapper__` instance carries an anchor (A5); threading a real id into the recursion reintroduces the removal hazard.
- `sek-preview-error` is a stable cross-layer contract (consumed by `MassMigrationPreviewDialog.tsx:197` and multiple e2e specs) — never rename it.
- `data-sek-sections-list-row` (admin sections-list, `AdminPages.php:185`) is a false positive for any `data-sek-` grep — different attribute, do not touch.
- The old client (`preview.ts` pre-Phase-3) still runs against the new server contract in the Phase 2 → 3 window: single-root sections keep working (one id-bearing root per id after the kitchen-sink fix); this is the deliberate intermediate state the Phase 2 review reality-tests.

### Phase 3: Client rewrite + lifecycle

**Goal**: `preview.ts` treats a section as an ordered element set; lifecycle hooks fire in the specified order; removal only ever targets tracked ids; A8 is exercised and recorded.
**Complexity**: 5hr
**Dependencies**: Phase 2

**Tasks**:

1. **lpl-3-1**: Rewrite `preview.ts` mutation paths as set-based operations with the full lifecycle contract; rewrite the affected Vitest blocks.
   - Files:
     - `src/preview/preview.ts` (~250 lines) — rewrite: Step-1 removal (`:113-122`) becomes tracked-id-only (remove only ids present in `allSectionIds`-known state or fragment keys — unknown anchors are never removed, FR6); Step-2 insert/update (`:124-155`, the `el.outerHTML = html` swap at `:128` and single-element `firstElementChild` assumption at `:131-134`) becomes: capture position → destroy lifecycle → remove all elements of the id → insert new set at position via temporary wrapper → init lifecycle; Step-3 reorder (`:157-175`) moves element groups preserving intra-section order, without re-init; `executeScroll` (`:24-31`) targets the group's first element; batch ordering all destroys → all inserts → all inits, then `jQuery(document.body).trigger('post-load')` per batch when jQuery is present. Lifecycle mechanics per FR7: insert-side temp wrapper (`insert → innerHTML → window.sekInit?.(wrapper) + CustomEvent('sek:init', {detail:{container}, bubbles:true}) → replaceWith(...wrapper.childNodes)`), destroy-side symmetric (move outgoing elements into a temp wrapper while attached, fire `sekDestroy`/`sek:destroy`, then remove). Fallback-wrapped fragments (FR5) arrive as the legacy single-wrapper shape for that section only — handle both shapes. `[data-sek-sections]` container lookup (`:110`) stays. Preserve the `sek-preview-error` handling and the `sek:update`/`sek:scroll`/`sek:status` postMessage contract unchanged.
     - `src/preview/preview.test.ts` (~1020 lines) — rewrite the `sek:update handling` (`:210`) and `section topology management` (`:409`) describe-blocks to the set-based model (per-test inventory in `blast-radius.md` §TESTS, incl. the `createSectionElement` helper at `:19-25`); rework `sek:scroll handling` (`:690`, 6 tests) onto the new insertion model; keep `initPreview` (`:50`), `origin validation` (`:124`), `type prefix filtering` (`:163`), `navigation prevention` (`:930`) as-is. New cases: multi-root-per-id across all four mutation paths, lifecycle invocation order (destroy-before-removal-while-attached, init-after-insertion-while-attached, batch ordering), CustomEvent dispatch + `detail.container` shape, tracked-id removal scoping (unknown anchors survive), fallback-fragment handling, `post-load` fired per batch when a jQuery stub is present, both hooks absent → silent no-op.
     - `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` — update popup fixtures (`POPUP_HTML_HAPPY` `:63`, `POPUP_HTML_ERROR` `:64`, the `:227` fixture) and the srcdoc assertion (`:202`) to the new marker-emitted shape (popup is preview context, anchors present on template roots; error div carries the anchor directly).
   - Pattern: prior-art timing rules in `lifecycle-prior-art.md` §2-3 (synchronous post-insert init; container-scoped queries per htmx's `onLoad(content)` model); `src/preview/types.ts` and `usePreview.ts`/`usePreview.test.ts` are payload-only and untouched.
   - Validation: `npm run test -- src/preview/preview.test.ts src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`; full `npm run type-check && npm run lint && npm run test && npm run build:free && npm run build:premium`; `make test` unaffected but must stay green; agent-browser on the premium site: edit a field → widgetless DOM updates in place, anchors match template roots, no fallback warnings; sequential re-run of `spot-check-live-preview-fragment-update.spec.ts` (command as in lpl-2-2).
   - Generator template: `coding/refactor.md` — the outerHTML-swap model and single-element assumptions are removed wholesale, not kept alongside the set-based model; takes priority over the TS-utility default per the rewrite/replace criterion (spec phase note "general TypeScript" describes the technology, and `preview.ts` has no JSX or hooks — `react-component.md` patterns would be carried noise).
   - Evaluator template: `evaluator/prompt.md` — full suite + browser phase; bundle-freshness check before browser dispatch (the preview script is its own Rollup entry — verify the `preview` chunk's hash moved, not `main-*`).
   - Context files:
     - `.context/praxis/research/live-preview-lifecycle/blast-radius.md` — per-line rewrite inventory for `preview.ts` and per-test inventory for `preview.test.ts`.
     - `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — timing rules, container-scoped-query pattern, idempotency rationale.
     - `src/preview/preview.ts` — the rewrite target (read in full).
     - `src/hooks/usePreview.ts` — read-only: the payload producer (`:143-176`) whose `allSectionIds`/fragment-keys are the tracked-id universe.
     - `handoffs from lpl-2-1 and lpl-2-2` (dynamic) — the exact fragment shape (raw multi-root template output; fallback single-wrapper shape) the client consumes.

2. **lpl-3-2**: Exercise and record the global-wrapper fragment path (A8) — three-outcome diagnostic.
   - Files: deliverable only — `.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md`; plus the spec's Assumption Validation Log row A8 (update Current Status / Outcome).
   - Procedure: on the premium Docker site, place a `__global_wrapper__` reference on a `main` post-type page, open live preview, edit the global reference (and separately a sibling section) and observe the fragment path. Ground truth: the fragment path renders by `templatePath` (`PreviewController::renderFragmentView` `:445` → `SectionRenderService::renderSection` `:63`), which a global wrapper does not straightforwardly have; the resolution handler is `section-editor-kit-pro/includes/Bootstrap.php:116-127` (`sek/render_global_section` → `GlobalSectionsRepository::find`). Record exactly one outcome — A: works / B: degraded / C: broken — with verbatim evidence (request/response payloads, DOM state), reject the other two with one-sentence rationales, record the choice as a named handoff heading `## Outcome decision: A/B/C` and as `deviations[0]` with `pre_approved: true`. Outcome C triggers the spec's Review Trigger (human scope decision on fixing the global-wrapper fragment path) — the task records, it does not fix (no-fix discipline).
   - Validation: no code gates (no diff expected); evidence-completeness of the findings document; `git status` confirms a clean tree apart from the deliverable and spec AVL edit.
   - Generator template: `coding/audit.md` — the deliverable IS the markdown findings document; no-fix discipline is load-bearing given the possible pre-existing premium gap. Compose with the `three-outcome-categorisation-context.md` static-context template for the A/B/C framing.
   - Evaluator template: `evaluator/prompt.md` — internally takes the markdown-only path (no runtime diff) plus verification that the recorded outcome's evidence is reproducible.
   - Context files:
     - `.context/praxis/templates/generator/three-outcome-categorisation-context.md` — the diagnostic framing contract (heading + pre-approved deviation recording).
     - `.context/praxis/research/live-preview-lifecycle/render-threading-map.md` — the global-section re-entry mechanics and the "renders by templatePath" gap statement.
     - `.context/praxis/config/commands.json` — premium-site URLs, credentials, login flow for agent-browser.

**Gotchas**:
- jsdom (Vitest) has no layout engine — lifecycle-order tests assert call sequencing and attachment state (`document.contains(el)` at hook-fire time), not measurements; measurement reality (A3) is Phase 4's road test.
- The client must handle **both** fragment shapes: raw multi-root template output (normal) and the legacy single-wrapper fallback (FR5) — the wrapper-vs-flat shape discrimination must copy the server's discriminator semantics (anchor present in payload vs fallback-wrapped).
- Reorder does **not** re-init (FR6) — embedded iframes reloading on reorder is an accepted, documented limitation, not a bug to engineer around.
- `window.sekInit`/`sekDestroy` are entirely net-new (zero repo references today, `blast-radius.md`) — both hooks optional, absence is a silent no-op; do not add a reference implementation in this phase (that is lpl-4-1, in the theme).
- Interactive widget state resets on every fragment swap of its own section — accepted limitation, assert it is NOT treated as a defect in tests.

### Phase 4: Reference implementation + live validation

**Goal**: A real interactive widget survives all four mutation paths on the Docker site; A3, A6, A7 validated; e2e fragment specs green on the final contract.
**Complexity**: 4hr
**Dependencies**: Phase 3

**Tasks**:

1. **lpl-4-1**: Reference `sekInit`/`sekDestroy` in Sage `app.js` + interactive kitchen-sink widget + agent-browser road test.
   - Files:
     - `site/web/app/themes/sage/resources/js/app.js` — currently an asset-glob stub (3 lines); add the reference implementation: `window.sekInit = (container) => {…}` / `window.sekDestroy = (container) => {…}` using container-scoped queries (`container.querySelectorAll('.js-sek-widget')`) and the idempotency-marker pattern (`if (el.dataset.sekInitialized) return; el.dataset.sekInitialized = '1'`), plus a `sek:init` CustomEvent listener demonstrating the event idiom, and document/window-level cleanup in `sekDestroy` (the GC-unreachable vectors: timers, observers, window listeners).
     - `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (and `kitchen-sink.yaml` if a config field is needed) — add a small interactive, **measuring** widget (e.g. a vanilla slider/carousel that reads container width at init) so A3 is exercised by a widget whose broken state is visible.
   - Road test (agent-browser, the browser-gate; premium site per `commands.json`, main-thread execution per the browser-testing memory patterns): all four mutation paths against the widget — update (edit a field in the widget's section: destroy → swap → re-init, listeners live), insert (add a section: init fires once), remove (delete: destroy fires while attached), reorder (drag: no re-init, widget state survives); measurement sanity during init (A3 — widget width equals container content width); double-invocation tolerance via `post-load` + `sekInit` (A6); deliberately unmark one template (temporary edit — revert before handoff), verify the fallback wrapper + console warning naming the template and fix (A7); sibling-selector CSS fidelity (`.a + .b` margin rule renders identically in preview and live). Update AVL rows A1, A3, A6, A7 with outcomes.
   - Validation: `npm run build:free && npm run build:premium` before any browser step (and theme asset build if Sage bundles `app.js` separately — verify the built theme asset hash moves, not the plugin `main-*`); `make test`; full TS gate set; sequential re-run of the four e2e specs (commands as in lpl-2-2); the agent-browser scenario transcript is the primary evidence.
   - Generator template: `coding/general.md` — vanilla theme JavaScript + a Blade/YAML fixture edit; no React, no refactor (net-new reference code).
   - Evaluator template: `evaluator/prompt.md` — browser phase carries the road-test scenarios; Playwright-Dispatch Variant for the sequential spec re-runs.
   - Context files:
     - `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — the idempotency-marker pattern and container-scoped-query idiom the reference implementation demonstrates.
     - `site/web/app/themes/sage/resources/js/app.js` — the target stub.
     - `.context/praxis/config/commands.json` — site URLs, login flow, docker preflight (`make up`, `make isAccessible`).
     - `handoffs from lpl-3-1` (dynamic) — the exact hook-invocation semantics (temp-wrapper container, batch ordering) the reference implementation is written against.

**Gotchas**:
- If A3 or A7 is challenged by the road test, the spec's Review Trigger fires — revisit init-container mechanics / the fallback decision **before** Phase 5; the task records the challenge rather than improvising a redesign.
- The deliberate-unmarking check mutates a tracked template — restore byte-identical before handoff and verify with `git status` (audit restore discipline).
- Theme `app.js` is built by the Sage theme's own pipeline, not the plugin's Vite build — confirm how the theme bundle rebuilds on the Docker site before trusting browser results (stale-bundle false-negatives; same discipline as lesson `bundle-rebuild-precondition-for-typescript-regressions`, different build).
- agent-browser: always `snapshot -i` first and interact via `@ref`; `agent-browser close` before restarting; screenshots land in `/run/user/1000/agent-browser/tmp/screenshots/`.

### Phase 5: Documentation

**Goal**: Theme authors can adopt the contract from the docs alone; diagrams reflect the new sequences; spec closes.
**Complexity**: 2hr
**Dependencies**: Phase 4

**Tasks**:

1. **lpl-5-1**: Theme-author guide, README update, preview-diagram refresh, spec closure.
   - Files:
     - `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` (new; first file in a new `docs/` directory under the free plugin — location decided by the maker at create-tasks time, see decision note below) — the guide: the `{!! $sekAttr !!}` marker convention (each top-level element, leading-space attr), the `data-sek-sections` container attribute ("place it on an element your layout already has"), the lifecycle contract (`sekInit`/`sekDestroy` signatures, `sek:init`/`sek:destroy` events, `post-load` rider, batch ordering), the idempotency-marker pattern with the at-least-once framing, the zero-integration story for Alpine/Stimulus themes (their MutationObservers pick up swaps automatically) with the Interactivity-API caveat, and the documented limitations list (widget state resets on own-section swaps; iframes reload on reorder; top-level text nodes can't carry anchors; GC-based cleanup with `sekDestroy` for document/window vectors).
     - `README.md` — add/adjust the live-preview section: free-tier availability, per-post-type `preview: true` opt-in, link to the guide.
     - `.context/praxis/diagrams/preview/live-update-cycle.md` — replace the `element.outerHTML = fragment` step (`:114`) and the wrapper-swap narrative (`:140`) with the set-based sequence: tracked-id removal, destroy → insert (temp wrapper) → init batches, lifecycle events, fallback path.
     - `.context/praxis/diagrams/preview/initial-load-sequence.md` — update the full-page render narrative: `isPreviewContext()` gate, marker emission, no wrapper divs, per-section detection warnings.
     - `.context/praxis/specs/live-preview-lifecycle/spec.md` — final AVL sweep (all nine assumption rows carry outcomes), phases table statuses, closure disposition note recording any spec-trajectory decisions (A8 outcome and any A3/A7 challenge resolutions) in the spec's durable record.
   - Validation: `npm run lint` (markdown untouched by it, but gate hygiene); mermaid syntax renders (both diagram files' code fences parse); evaluator two-pass audit — Pass 1 enumerates every claim in the guide against FR2/FR3/FR7 and the lpl-3-1/lpl-4-1 handoffs, Pass 2 independently re-reads the shipped code to confirm each documented signature/event/order matches the implementation verbatim.
   - Generator template: `coding/general.md` — markdown deliverables documenting shipped product behaviour (not praxis infrastructure, so not `skill-implementation.md`); diagram edits follow the existing files' frontmatter + mermaid conventions.
   - Evaluator template: `evaluator/prompt.md` — takes the non-runtime path internally; the two-pass acceptance audit is the substance.
   - Context files:
     - `.context/praxis/diagrams/preview/live-update-cycle.md` and `initial-load-sequence.md` — current diagrams (frontmatter conventions, existing narrative to update rather than replace).
     - `.context/praxis/research/live-preview-lifecycle/lifecycle-prior-art.md` — the zero-integration and idempotency rationale the guide condenses.
     - `handoffs from lpl-3-1 and lpl-4-1` (dynamic) — authoritative shipped signatures and road-test outcomes the guide must match.

**Gotchas**:
- The guide documents the contract **as shipped**, not as specced — where Phase 4 outcomes refined mechanics (A3/A7), the handoffs win over spec prose.
- Decision note (flagged at planning time, RESOLVED at create-tasks time 2026-07-15): the plan originally proposed a new top-level `docs/` directory; the maker decided the guide lives under the free plugin tree instead — `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md`, with the README link pointing there. The content contract is unchanged.

## Diagram Impact

- `.context/praxis/diagrams/preview/live-update-cycle.md`: invalidated by lpl-2-1 (fragment shape, detection/fallback) and lpl-3-1 (set-based mutations, lifecycle batches) — refreshed by lpl-5-1.
- `.context/praxis/diagrams/preview/initial-load-sequence.md`: invalidated by lpl-2-1 (no wrappers, `isPreviewContext()` gate, marker emission) — refreshed by lpl-5-1.
- No other diagram carries the wrapper contract: a `data-section-id` grep across `.context/praxis/diagrams/` matches only these two files; the `architecture/*` matches for "wrapper" are the unrelated `__global_wrapper__`/compound-wrapper concepts, whose semantics this spec does not change.

## Lesson Suggestions

- **Phase 1**: `config-enablement` — the browser smoke needs a `preview: true` post type; the brief must cite `site/web/app/themes/sage/config/post-types/main.yaml:1` so no browser cycle is burned discovering enablement state.
- **Phase 2**: `refactors-replace` (wrapper emission and `renderEnvelope` are removed, never kept alongside); `cross-source-schema-parity` (the two render engines must emit identical root markup — parity checked at authoring and evaluator time); `section-callsites-must-mirror-reconciliations-recursive-descent` (the named-exception framing: ride the Blade partial's existing descent, never enumerate section locations); `string-rename-breaks-value-asserting-e2e-specs` + `playwright-concurrent-dispatch-shared-docker-race` (lpl-2-2's mandatory sequential re-run of the four fragment-asserting specs even though none is diff-touched).
- **Phase 3**: `refactors-replace` (old mutation paths removed in lpl-3-1); `section-callsites-must-mirror-reconciliations-recursive-descent` (client stays at `walkSectionArrays` granularity — the named exception); `three-outcome-diagnostic-framework` (lpl-3-2's A/B/C recording contract); `handoff-runtime-read` (lpl-3-1 consumes the exact fragment/fallback shapes from Phase 2 handoffs, not from the plan's line numbers); `string-rename-breaks-value-asserting-e2e-specs` + `playwright-concurrent-dispatch-shared-docker-race` (spot-check re-run).
- **Phase 4**: `live-user-reproductions-belong-to-agent-browser-not-playwright` (agent-browser is the browser-gate; any Playwright regression spec is a separate downstream task); `bundle-rebuild-precondition-for-typescript-regressions` (rebuild both plugin bundles AND confirm the theme's own `app.js` build before trusting browser results; the preview script is its own entry — check that chunk's hash, not `main-*`); `config-enablement` (road-test brief must include the kitchen-sink page + widget setup steps).
- **Phase 5**: `two-pass-acceptance-audit` (the guide is a markdown deliverable whose claims must be independently re-verified against shipped code); `spec-trajectory-decisions-in-spec-durable-records` (A8's outcome and any A3/A7 challenge decisions get written into spec.md's durable record in the same session, not left in task handoffs).

Not prescribed anywhere: `test-failures-never-out-of-scope`, `out-of-scope-validation`, `agent-git-discipline` (weight-5 index-read staples that apply universally without per-phase prescription); `feature-flag-constants-live-in-two-places` (both touchpoints already exist — Phase 1 changes only a YAML value); `mock-referential-stability`/`vi-hoisted-for-vi-mock-factory` (`preview.test.ts` drives DOM + message events, not hook mocks).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from the actual codebase, verified at c2febb3b (render entry points, guard sites, test assertion lines, blade line numbers).
- [x] No placeholders or TODOs in implementation steps (the one open decision — `docs/` location — is flagged with a concrete default, not left blank).
- [x] Every task has executable validation commands (exact `npm`/`make`/`npx playwright` invocations, sequential dispatch with `--output` dirs).
- [x] Integration points mapped to specific files (four `$sekAttr` threading points; `[data-sek-sections]` root; `sek-preview-error` consumers; `Bootstrap.php:116-127` global handler).
- [x] Gotchas documented with mitigations (undefined-variable fatal, double-emission fix vs `sectionId` field red herring, global-children `''` rule, both-fragment-shapes handling, theme-bundle freshness, restore discipline for the A7 unmarking).
- [x] External dependencies: none added — the lifecycle uses native DOM APIs and an optional jQuery presence check; no new packages.
- [x] Edge cases listed with test approaches (multi-root sets, unknown-anchor survival, fallback shape, hook-absence no-op, double-invocation idempotency, reorder-without-reinit).
- [x] Lesson suggestions target genuine risk patterns (per-phase rationale above; universal staples deliberately not prescribed).
- [x] Template selections have rationale (each task names why its generator variant fits and why neighbours don't).
- [x] Context files reference actual codebase paths (research artefacts + verified source/test paths).

## Codebase Patterns Identified

- **Preview override mechanics**: `SectionRenderer::$overrides` set via `setOverride` (`PreviewController.php:143`, `:214`), cleared in `finally` (`:150`, `:221`) — the predicate hangs off existing state; the Blade partial already makes static calls on this class (`sek-section.blade.php:12`).
- **Error-fragment contract**: `sek-preview-error` class emitted by both engines and consumed by `MassMigrationPreviewDialog.tsx:197` and e2e specs — a cross-layer string contract that survives the redesign unchanged.
- **Test stub mirroring**: `TestablePreviewController::renderTemplate` (`PreviewControllerTest.php:1188-1212`) hardcodes production's output shape — stubs must be updated to mirror the new shape rather than pinning the old one (the `renderFragmentView` stub at `:1229-1232` returns `<!-- path -->`, making fragment tests direct wrapper tests today).
- **Sequential Playwright dispatch**: `tests/e2e/shared/global-setup.ts` force-recreates both php_fpm containers per invocation — projects `spot-check-free`/`spot-check-premium` run one at a time with per-run `--output test-results/<name>` dirs.
- **Compile-time feature flags**: `build-profiles/*.yaml` → `vite-plugins/feature-flags.ts` → `__FEATURE_*__` constants, declared in both `feature-flags.d.ts` and the `vite.config.ts` define block; the runtime manifest is currently unconsumed.

## Deviation Budget

**Expected deviations**: 2-3 across 7 tasks.
**Reasoning**: within the healthy 2-4-per-10 band but at its upper edge proportionally, because three assumptions ride on live-browser reality (A3 measurement sanity, A7 fallback acceptability, A8 global-wrapper fragment behaviour) and each can force mid-task adaptation. lpl-3-2's A/B/C outcome decision is pre-approved (`pre_approved: true`, `budget_counted: false`) and does not consume budget. A8 resolving to "broken" or an A3/A7 challenge triggers a spec Review Trigger (human decision), which is a pause, not a deviation.

## Dependencies & Integration Points

**External dependencies**: none new. jQuery is feature-detected at runtime (`typeof jQuery !== 'undefined'`), never imported.

**Integration points**:
- `SectionRenderService.php:63` / `:165` — `'sekAttr'` view-variable injection (points A and B).
- `sek-section.blade.php:14` — `'sekAttr'` in the `@include` (point C); `:9-11` — `''` into the global recursion; `:17-19` — anchor on the error div.
- `PreviewController.php:398-400` — wrapper concat removal + detection seam (`:396-407`); `:146-147` — full-page detection before `injectPreviewScripts`; `:468` — `renderEnvelope` removal.
- `RestController.php:260` (`handleRenderContent`) — unchanged caller whose path must keep receiving `''` (Yoast stays id-free).
- `src/preview/preview.ts:110` — `[data-sek-sections]` root (stays); `:113-175` — the three mutation steps being replaced.
- `section-editor-kit-pro/includes/Bootstrap.php:116-127` — global-section resolution handler (read-only; A8's ground truth).
- `src/App.tsx:107` / `:146` — the flag guards Phase 1 un-tree-shakes.

## Risk Assessment

**High risk areas**:
- **The two-engine lockstep** (fragment concat vs Blade partial): divergent root markup between initial render and incremental updates is the classic silent failure — mitigated by migrating both in lpl-2-1 with an evaluator-time parity check (identical section, both engines, byte-compared root markup).
- **Client removal scoping**: nested id-bearing elements inside a section (kitchen-sink's latent double emission proves the case exists in the wild) — mitigated by tracked-id-only removal plus Vitest cases where unknown anchors survive every mutation path.
- **Live-page behaviour change** (A2): any real site keyed on `data-section-id`/wrapper divs breaks — mitigated by a repo-wide grep in Phase 2 and a release-note callout in Phase 5; out-of-repo consumers are unknowable by design.

**Unknown complexity**:
- A8 (global-wrapper fragment path) may be broken today in premium — lpl-3-2 exists precisely to convert that unknown into a recorded outcome and, if broken, a human scope decision.
- A3 (temp-wrapper measurement fidelity for flex/grid contexts) — learned only in lpl-4-1's road test with a deliberately measuring widget.

## Success Criteria

- [ ] Free build renders the preview panel for a `preview: true` post type; full gate set green (type-check, lint, Vitest, both builds, both PHPUnit suites, config lint).
- [ ] Live page output for every migrated template contains no `data-section-id` and no plugin wrapper divs, byte-identical to raw template output; preview differs only by anchor attributes + injected preview scripts.
- [ ] Every section blade under `views/blocks/` and both e2e fixture blades carry `{!! $sekAttr !!}` on each top-level element; the sibling-selector CSS case renders identically in preview and live.
- [ ] All four mutation paths work against multi-root and single-root sections in the road test; listeners survive updates; `sekInit`/`sekDestroy`/events/`post-load` fire in the specified order; unknown anchors are never removed.
- [ ] An unmarked template yields a functioning fallback-wrapped preview plus a console warning naming the template.
- [ ] `renderEnvelope`/`include_envelope` and their test references are gone; `sek-preview-error` consumers unbroken.
- [ ] Theme-author documentation exists; both preview diagrams reflect the new sequences; all nine AVL rows carry outcomes.
- [ ] All validations passing; no regression in existing functionality.
