# Implementation Plan: Starter Kit Themes

**Spec**: `.context/praxis/specs/starterkit-themes/spec.md`
**Created**: 2026-08-31
**Complexity**: ~78hr across 9 phases (incl. Phase 6.5 + Phase 8), Phase 7 optional (~6hr), Phase 8
live-deployment capstone (~9hr, added post-Phase-7)

## Approach

We build one canonical twelve-section "Fieldwork" vocabulary and render it through two engines,
sitting on three pieces of enabling plugin work. The order front-loads the plugin foundations (field
re-tiering, runtime Maps key, theme-agnostic preview) and the shared assets, then builds the Sage kit
(which validates the commented-template convention against an already-working preview), then the
classic kit (which is simultaneously the first live conformance test of the preview refactor), then
the optional importer.

We branch rather than fork the preview path because the Blade coupling is exactly two seams
(`SectionRenderService::callView` and `PreviewController::renderTemplate`); the classic path is
additive and selected by an explicit theme-registered filter. We re-tier fields by flipping build
profile groups and relocating picker YAMLs because eight of nine are clean WP-core-backed flips. We
seed demo content programmatically with placeholder tokens because no import framework remaps IDs
inside the `_sek_data` meta JSON.

Both starter kits are **new themes**, distinct from the existing `site/web/app/themes/sage` dev/test
theme. The classic kit keeps its render loop visible *in the theme* (mirroring how Sage keeps the
loop in `partials/sek-section.blade.php`) rather than calling a plugin render primitive — the visible
loop is part of what the kit teaches.

### Alternatives Considered

- **Generate one theme's templates from the other**: Rejected — teaching comments must be idiomatic
  to each engine, and generation is exactly the machinery this kit is meant to avoid. Parity is held
  by sharing the config/design/content source, not the rendered templates.
- **Sniff `function_exists('view')` for render mode**: Rejected — Acorn can be loaded under a classic
  theme, so the signal is ambiguous. Use an explicit theme-registered `sek/render_mode` filter
  (precedent: the existing `sek/theme_directory` filter).
- **Classic theme calls a plugin `sek_render_sections()` primitive**: Considered — less duplication,
  but hides the descent the kit exists to teach. Preferred: visible in-theme loop (revisit if drift
  cost proves high).
- **WXR / OCDI importer**: Rejected — neither remaps IDs inside post-meta JSON; a custom remap pass
  is required regardless.
- **Ship a Google Maps key in the free build**: Rejected (user decision) — the key is read from a
  runtime global fed by an editable setting; the showcase renders the map statically from stored
  coordinates so no key is needed at render.

## Implementation Phases

### Phase 1: Field re-tiering

**Goal**: The nine showcased gated field types become usable on the free build. **Complexity**: ~4hr.
**Dependencies**: None.

**Tasks**:
1. **skt-1-1**: Flip the owning groups in `build-profiles/free.yaml` and sync the stale type
   declarations.
   - Files: `build-profiles/free.yaml:33` (`compound-fields-premium`), `:35` (`wordpress-relational`),
     `:36` (`wordpress-content`), `:37` (`google-maps`), `:41` (`wordpress-shortcodes`) → all `true`;
     `vite-plugins/feature-flags.d.ts:5-40` (add the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__`
     declaration).
   - Pattern: group→const production in `vite-plugins/feature-flags.ts:141-165`; multi-group AND at
     `feature-flags.ts:54-75` (why both `google-maps` and `compound-fields-premium` matter).
   - Validation: `npm run build:free` (confirm the fields' chunks are no longer tree-shaken out),
     `npm run type-check`, `npm run lint`.
   - Generator: `coding/general.md` — YAML/TS config change, no JSX.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `build-profiles/free.yaml` — the profile to edit (canonical field→group map in its comments).
     - `build-profiles/premium.yaml` — the all-true mirror to match.
     - `vite-plugins/feature-flags.ts` — how group booleans become `define` constants.
     - `vite-plugins/feature-flags.d.ts` — the stale declaration file to sync.

2. **skt-1-2**: Relocate the nine picker YAMLs from the pro plugin into the free plugin so the
   editor's "add field" menu lists them on a free-only install.
   - Files: move `site/web/app/plugins/section-editor-kit-pro/configs/field-types/{address,map,location,menu,oembed,post-object,shortcode,taxonomy,user}.yaml`
     → `site/web/app/plugins/section-editor-kit/configs/field-types/`. Leave `global-section.yaml` in
     pro.
   - Pattern: the overlay + collision logic in `AdminPages.php:491-529` (free scan `:491`, pro overlay
     `:497-503`, collision warning `:515`, `:521-526`) — **move, don't copy**, or duplicated handles
     emit collision warnings when pro is active.
   - Validation: `npm run lint:config:field-types` (validates both dirs), `make test`, browser: on the
     free site (`free.sek.dev.tom-hopkins.com`) the field picker lists all nine.
   - Generator: `coding/general.md` — YAML relocation + PHP overlay awareness.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `loadFieldTypes()` overlay
       + collision path (`:468-536`).
     - `site/web/app/plugins/section-editor-kit-pro/configs/field-types/post-object.yaml` — a picker
       YAML example to relocate.

3. **skt-1-3**: Port the `/sek/v1/shortcodes/registered` REST route into the free `RestController` so
   the shortcode field's dropdown populates on free.
   - Files: `site/web/app/plugins/section-editor-kit/includes/RestController.php:51-107` (add route
     within `register()`); source to port: `section-editor-kit-pro/includes/RestController.php:454-458`
     (route), `:1275` (`handleGetRegisteredShortcodes()`), `:686` (`editPostsPermission`).
   - Validation: `make test` (both suites), browser: shortcode field dropdown populates on free.
   - Generator: `coding/general.md` — PHP REST route.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/RestController.php` — the free controller to
       extend (route registration pattern).
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — the route + handler
       + permission to port.

**Gotchas**: `vite.config.ts:30-65` hard-codes all field/group consts to `'true'` for dev/test, so the
freeing is only observable via `build:free` — do not expect dev/test behaviour to change. Free build
produces ~3 JS files vs premium's ~21 (tree-shaking check).

### Phase 2: Runtime Google Maps key

**Goal**: The Maps key is read from a runtime global fed by an editable setting; no key is shipped.
**Complexity**: ~4hr. **Dependencies**: None.

**Tasks**:
1. **skt-2-1**: Add a Google Maps API key setting (WP option + a small settings field) and emit its
   value (plus map id) into the editor's runtime config payload.
   - Files: `site/web/app/plugins/section-editor-kit/includes/MetaBox.php:57-73` (build `$cmsData`),
     `:75` (emit `data-cms`); mirror the emit in `AdminPages.php`'s content-type editor `data-cms`; a
     settings surface (new option, register/settings field).
   - Pattern: the existing `featureFlagsUrl` field threaded through `$cmsData` (`MetaBox.php:70-72`).
   - Validation: `make test`, browser: set a key in settings, confirm it reaches the page's `data-cms`.
   - Generator: `coding/general.md` — PHP settings + payload emit.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — the `$cmsData` emit pipeline.
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — the second `data-cms` emit.

2. **skt-2-2**: Read the key/map-id from runtime `CmsData` instead of the build-time `import.meta.env`.
   - Files: `src/contexts/CmsContext.tsx:68` (add `googleMapsKey`/`googleMapsMapId` to `CmsData`,
     alongside `featureFlagsUrl:80`); `src/components/maps/GoogleMapsProvider.tsx:5` (replace
     `import.meta.env.VITE_GOOGLE_MAPS_KEY`); `src/components/fields/MapField.tsx:37` and
     `src/components/fields/LocationField.tsx:68` (replace `VITE_GOOGLE_MAPS_MAP_ID`); read path
     `src/main.tsx:151-159` / `src/App.tsx:55,202-208`.
   - Validation: `npm run type-check`, `npm run test --`, `npm run build`, browser: map field renders
     with a runtime-set key and shows the "add your key" placeholder when unset.
   - Generator: `coding/react-component.md` — `.tsx` provider/field changes consuming runtime config.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `src/components/maps/GoogleMapsProvider.tsx` — the build-time read to replace.
     - `src/contexts/CmsContext.tsx` — the `CmsData` contract to extend.
     - `src/main.tsx` — where `data-cms` is read and parsed.
     - `src/components/fields/MapField.tsx` — map-id consumer + placeholder pattern.

**Gotchas**: the map fields don't read the key directly — it only flows through `GoogleMapsProvider`;
the map-id is a separate const in both `MapField` and `LocationField`. `bundle-rebuild-precondition`
applies before browser-verifying (`build:free`/`build:premium` after the `.tsx` edit).

### Phase 3: Theme-agnostic live preview

**Goal**: Live preview works under a classic (non-Acorn) theme at parity with Sage. **Complexity**:
~12hr. **Dependencies**: None (foundational). **Review trigger fires after this phase.**

**Tasks**:
1. **skt-3-1**: Add the render-mode discriminator (an overridable, theme-registered `sek/render_mode`
   filter → `sage`|`classic`, default `sage`) and the classic `templatePath`→PHP-file resolver with
   traversal hardening.
   - Files: `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php:7`
     (`ALLOWED_PREFIXES`), `:43` (`isAllowedPath`) — add a resolver + hardening; discriminator as an
     overridable protected method (mirror `createAssetLoader()` overridability).
   - Hardening: allow-prefix gate + reject `..`/leading-slash/null-byte + `realpath()`-under-theme-base
     assertion + is-regular-file + `.php`-only.
   - Validation: `make test` (new unit tests: dotted-path→`.php` resolution, traversal rejection).
   - Generator: `coding/general.md` — PHP.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — the allow-gate to extend.
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the `sek/theme_directory`
       filter precedent (`:25`) and Bootstrap wiring.

2. **skt-3-2**: Branch `SectionRenderService::callView` to `include` the resolved PHP file (ob_start +
   extract `$data`/`$sekAttr` + include) in classic mode, preserving the Sage `view()` path; cover the
   REST `/render-content` blast radius.
   - Files: `SectionRenderService.php:201` (`callView`), `:72`/`:162` (callers), tests
     `tests/SectionRenderServiceTest.php:597` (`ViewDataCapturingSectionRenderService` overriding
     `callView`).
   - Validation: `make test` (both suites).
   - Generator: `coding/general.md` — PHP.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — the `callView`
       seam and its two callers.
     - `site/web/app/plugins/section-editor-kit/tests/SectionRenderServiceTest.php` — the callView
       override test pattern.

3. **skt-3-3**: Branch `PreviewController::renderTemplate` full-page rendering to WP-native
   `locate_template`/`load_template` under an output buffer in classic mode; keep
   `injectDetectionWarnings`/`injectPreviewScripts` (already theme-agnostic).
   - Files: `PreviewController.php:364` (`renderTemplate`), `:128`/`:186` (callers), `:297`/`:484`
     (injectors — unchanged), tests `tests/PreviewControllerTest.php:1204` (`TestablePreviewController`
     override pattern).
   - Validation: `make test` (both suites).
   - Generator: `coding/general.md` — PHP.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — the render/inject
       lifecycle.
     - `site/web/app/plugins/section-editor-kit/tests/PreviewControllerTest.php` — the renderTemplate
       override pattern.

**Gotchas**: `callView` also serves the non-preview REST `/render-content` route — tests must cover it.
Injection silently no-ops if a theme omits a literal `</body>`. Blade's view-finder previously provided
path safety for free; the raw `include` must re-add it. Live conformance is deferred to Phase 6.

### Phase 4: Canonical vocabulary + shared assets

**Goal**: One canonical section vocabulary + demo content, a Tabler sprite, pinned demo images, and a
documented comment convention. **Complexity**: ~6hr. **Dependencies**: None.

**Tasks**:
1. **skt-4-1**: Formalize the twelve sections into canonical field definitions, stored `_sek_data`
   shapes, and Fieldwork demo content — reworking block 12 (callout) to drop `global-section` (keep
   `sections` + `shortcode` + `link`).
   - Files: source `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`
     and the twelve `playground/src/components/sections/starterkit/*.astro`; data shapes from
     `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`. Output: a canonical
     vocabulary reference under the spec's research/context dir.
   - Validation: lightweight (markdown/config lint).
   - Generator: `coding/general.md` — markdown/config authoring (not praxis infra).
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`
       — the field-to-section map + demo copy.
     - `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — the stored data
       shape of every field type.

2. **skt-4-2**: Repoint `build-icons.mjs` to Tabler outline SVGs, fix the fill-stamp bug, add the dep,
   and curate a ~12-icon manifest.
   - Files: `scripts/build-icons.mjs:37` (`ICONS_DIR`), `:39` (`FA_DIR` → Tabler outline dir), `:56`
     (`symbolAttrs: { fill: 'currentColor' }` → preserve `fill="none"` + `stroke="currentColor"`);
     `playground/src/icons/manifest.json` (curate ~12); `package.json` (add `@tabler/icons`, pin version).
   - Validation: `npm run design:icons`, confirm the sprite renders outline (not flood-filled) icons.
   - Generator: `coding/general.md` — build script + dep.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `scripts/build-icons.mjs` — the svgstore pipeline + the fill-stamp line.
     - `playground/src/icons/manifest.json` — the manifest shape.
     - `playground/src/components/elements/Icon.astro` — the `<use href="…#icon-{name}">` contract.

3. **skt-4-3**: Pin the demo image set (Picsum `/id/{id}/{w}/{h}.jpg` for determinism) and bundle into
   a shared theme fixtures location for later sideloading/screenshots.
   - Validation: lightweight (files present, deterministic URLs recorded).
   - Generator: `coding/general.md`.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/research/starterkit-themes-research.md` — the importer/media findings (§4).

4. **skt-4-4**: Document the commented-template convention (header comment: config link + field/data
   shape list + inline threading; terse, accurate, not verbose).
   - Validation: lightweight.
   - Generator: `coding/general.md`.
   - Evaluator: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` — a current block to contrast
       (uncommented) against the new convention.

### Phase 5: Sage/Blade starter kit

**Goal**: A new Sage-based downloadable theme rendering the twelve-section showcase, each template
commented per convention. **Complexity**: ~13hr. **Dependencies**: Phase 1, Phase 4.

**Tasks**:
1. **skt-5-1**: Scaffold the new Sage starter-kit theme — theme headers, `.sek.yml`, `config/post-types`,
   layout, Vite/Tailwind, asset enqueue, the render-loop partials, and the `icon()`/`sek_image*`/static-map
   helpers.
   - Pattern: `site/web/app/themes/sage/.sek.yml`; render loop `partials/content-page.blade.php:4-9`,
     `partials/sek-sections.blade.php:2-4`, `partials/sek-section.blade.php:6-26` (incl.
     `__global_wrapper__` recursion `:10-20`, allow-gate `:21`, `@include($templatePath,…)` `:22`);
     helpers `themes/sage/app/helpers.php:16-30`.
   - Validation: `npm run lint:config`, `make test`, browser: theme activates and renders an empty page.
   - Generator: `coding/general.md` — theme scaffold (Blade/PHP/config).
   - Evaluator: `evaluator/prompt.md`.
   - Context files: the four render-loop partials above; `themes/sage/app/helpers.php`;
     `themes/sage/.sek.yml`; `scripts/build-icons.mjs` (sprite consumption).

2. **skt-5-2**: Hero block — establishes the commented-template convention (Blade template + YAML
   config + demo values). Pattern: `playground/src/components/sections/starterkit/Hero.astro`.
   1hr. `coding/general.md`.
3. **skt-5-3**: Sections 2–4 (feature-highlights, showreel, testimonial). 2hr. `coding/general.md`.
4. **skt-5-4**: Sections 5–7 (team, pricing, job-listing). 2hr. `coding/general.md`.
5. **skt-5-5**: Sections 8–10 (event, faq, related-articles). 2hr. `coding/general.md`.
6. **skt-5-6**: Sections 11–12 (find-us with static-map render, callout reworked). 2hr. `coding/general.md`.

   For skt-5-2..5-6 — Context files each: the matching `playground/src/components/sections/starterkit/*.astro`
   design, the canonical vocabulary doc (skt-4-1), the convention doc (skt-4-4), and one existing
   block (`blocks/cta-1.blade.php`) for the helper-usage pattern. Validation: `npm run lint:config`,
   browser (agent-browser on the free site): add the section in the editor, verify preview + rendered
   output match the pinned design; screenshots captured. Evaluator: `evaluator/prompt.md`.

**Gotchas**: every top-level block element must print `{!! $sekAttr !!}` or preview fragment-swap
breaks. `oembed` front-end resolution is the theme's job (`wp_oembed_get`). For `@foreach` over field
values, confirm the stored shape against the React field component (lesson `sweep-table-in-handoff`).

### Phase 6: Classic PHP starter kit

**Goal**: A new classic (non-Blade) downloadable theme rendering the same showcase in plain PHP — and
the first live conformance test of Phase 3. **Complexity**: ~16hr. **Dependencies**: Phase 1, 3, 4, 5.
**Review trigger fires after this phase.**

**Tasks**:
1. **skt-6-1**: Scaffold the classic theme + plain-PHP render loop + helpers + build-optional Tailwind
   (shipped pre-built assets) + register `sek/render_mode` → `classic`. Drive the live preview against
   it and fix latent plugin bugs in scope.
   - Files: new theme (`style.css` header, `functions.php`, `.sek.yml`, `config/post-types`,
     `page.php`/`index.php`, the PHP render loop, own `sek_image`/`sek_image_url`/`sek_resolve_attachment_id`/`sek_url`/`icon()`
     helpers, `wp_enqueue_*`, Tailwind build + shipped assets, static-map render).
   - Pattern: mirror `partials/sek-section.blade.php` descent in PHP (incl. `__global_wrapper__`
     recursion via `do_action_ref_array('sek/render_global_section',…)`, `isAllowedPath` gate,
     `$sekAttr` emission); plugin helpers `includes/helpers.php:34,85` come free, theme image helpers
     must be redefined (`themes/sage/app/helpers.php:16-30`).
   - Validation: `make test`, browser (agent-browser on free site): render + live preview parity with
     Sage; traversal attempts rejected.
   - Generator: `coding/general.md` — PHP theme.
   - Evaluator: `evaluator/prompt.md`.
   - Context files: `themes/sage/resources/views/partials/sek-section.blade.php` (descent to mirror);
     `themes/sage/app/helpers.php`; `includes/helpers.php`; `includes/ConfigLoader.php:13-47`;
     `includes/SectionRenderService.php` (the classic branch it drives).

2. **skt-6-2..6-5**: Per-section PHP templates mirroring Sage in PHP idiom, clustered (1–3, 4–6, 7–9,
   10–12), each ~2hr, `coding/general.md`. Context files each: the matching Sage Blade block (skt-5-*),
   the canonical vocabulary doc, the convention doc. Validation: `make test`, browser render/preview
   parity + screenshots.

**Gotchas**: this phase exercises Phase 3 live — expect and fix discovered preview bugs in scope
(deviation-budget-heavy). TypeScript-layer fixes need a bundle rebuild before browser re-check.
Use agent-browser (not Playwright) for the live conformance gate.

### Phase 6.5: Teaching-voice header comments

**Goal**: The twelve section templates' header comments (and the themes' non-section comment surfaces)
teach an end-user reading and copying the kit, not a reader of the praxis build history.
**Complexity**: ~7hr. **Dependencies**: Phase 6. **Inserted after the Phase 6 review** (not in the
original plan): the Phase 6 review confirmed the comments were *accurate* (assumption A6) but they were
authored in a praxis-build voice — narrating task ids, iterations, `<Name>Field.tsx` build-verification
citations, and assumption notes — which teaches a kit *builder's* archaeology, not a kit *user's*
mental model.

**Approach**: One foundation task tightens the commented-template convention with an explicit
no-build/decision-narration rule, a keep-vs-cut razor (cut build archaeology, keep load-bearing
teaching facts, never regress accuracy), and the live callout comment as a worked over-narrated
anti-example. Four section-cluster tasks then rewrite the thirteen section comments (twelve sections +
`cta`) in both themes — Blade and classic rewritten independently and converged on identical content,
since the two engines are not byte-parallel today. A final task sweeps the non-section surfaces (render
loop, helpers, functions, envelope), where more technical prose is load-bearing and is kept rather than
cut. This is a voice-quality refinement layered on the already-confirmed A6 accuracy; it closes no new
assumption.

**Tasks**:
1. **skt-6.5-1**: Tighten the convention (no-build-narration rule + keep-vs-cut razor + callout
   anti-example). Markdown; `validations: []`.
2. **skt-6.5-2**: Rewrite sections 1–3 (hero, feature-highlights, showreel), both themes — the worked
   exemplar cluster the rest mirror. `[browser]`.
3. **skt-6.5-3**: Sections 4–6 (testimonial, team, pricing), both themes. `[browser]`.
4. **skt-6.5-4**: Sections 7–9 (job-listing, event, faq), both themes. `[browser]`.
5. **skt-6.5-5**: Sections 10–12 + cta (related-articles, find-us, callout, cta), both themes — the
   heaviest cluster (callout is the anti-example). `[browser]`.
6. **skt-6.5-6**: Sweep the non-section comment surfaces, both themes. `[browser]`.

**Validation**: each rewrite/sweep task pairs a deterministic residual-build-narration grep gate + PHP
parse-safety (`php -l`) with a narrow agent-browser render-regression guard (the page still renders
identically post-edit — a comment edit must not change output). Use agent-browser (not Playwright).
**Review trigger**: a routine phase-boundary review (skt-6.5-review), not a spec-designated trigger.

### Phase 7 (optional): Demo-content importer

**Goal**: An optional one-click seeder that makes the showcase content real and removable.
**Complexity**: ~6hr. **Dependencies**: Phase 1, 5, 6.

**Tasks**:
1. **skt-7-1**: `SEK_Demo_Importer` service + placeholder-token fixtures + media sideload + token→ID
   remap over the `_sek_data` JSON.
   - Files: new importer service + theme fixtures; media via `download_url()` + `media_handle_sideload()`
     from the bundled images (skt-4-3); remap tokens (`@@att:`/`@@post:`/`@@term:`/`@@user:`/`@@menu:`)
     then write once through the canonical writer `PostMeta.php:47` (`update_post_meta(_sek_data, wp_slash(...))`).
   - Validation: `make test`, browser: run import, verify the showcase renders with real data.
   - Generator: `coding/general.md`. Evaluator: `evaluator/prompt.md`.
   - Context files: `includes/PostMeta.php` (canonical `_sek_data` writer);
     `.context/praxis/research/starterkit-themes-research.md` (§4 importer technique);
     `includes/SectionRenderService.php` (the descent shape the remap walks).

2. **skt-7-2**: Admin button (capability + nonce) + idempotency markers + opt-in "remove demo content"
   action, wired for both themes. 2hr. `coding/general.md`. Evaluator: `evaluator/prompt.md`.

### Phase 8: Live starter-kit deployment + showcase

**Goal**: Actually stand up both starter kits on the two live dev URLs with demo content persisted — a
real, screenshot-ready, demonstrable deployment, not the ephemeral test-and-restore activations of
Phases 5–7. Added post-Phase-7 (not in the original plan): the Phase 7 review confirmed every prior
theme activation and demo seed was deliberately torn down for fixture isolation, so no standing
deployment ever existed on either URL. **Complexity**: ~9hr. **Dependencies**: Phase 7 (the importer
must exist and be reviewed).

**Naming decision (settled at phase-creation time)**: rename the themes `fieldwork`→`starterkit` and
`fieldwork-classic`→`starterkit-classic`, so the download artifact name matches the product's "download
starterkit" action directly — the clever "Fieldwork" pun needed extra context to explain what you'd
downloaded. The demo *sample-content* brand ("Fieldwork Studio", `fieldwork.studio` emails/URLs) stays
as realistic filler copy — it is the fictional demo company, not the product.

**Site→kit assignment**: `starterkit-classic` (no build, ships compiled assets) → the free site
(`free.sek.dev.tom-hopkins.com`, free plugin only); `starterkit` (Sage — requires a theme build) → the
premium site (`sek.dev.tom-hopkins.com`, free + pro). Both kits use only free-plugin vocabulary, so
either renders on either site; the split showcases the flagship Sage kit on the main domain and the
no-build classic kit on the free subdomain.

**Clean-slate DBs**: each site gets a fresh, dedicated database (`wordpress_free_showcase` /
`wordpress_premium_showcase`), created empty, with `docker/<site>-site/.env` `DB_NAME` repointed and a
fresh `wp core install`. The old test DBs stay intact/recoverable in the same MySQL volume. The `.env`
files are gitignored — the DB repoint is a local deployment change, not a repo commit.

**Tasks**:
1. **skt-8-1**: Rename both themes across product code + build/config — theme dirs, `style.css` Theme
   Name + Text Domain, Sage `composer.json` name, PHP text-domain calls, the `DemoImporter` fixture
   filename + `FIXTURE_PATH` + `SHOWCASE_PAGE_SLUG` (`fieldwork-showcase`→`starterkit-showcase`), the
   `DemoImporter*Test` theme-dir paths + slug assertions, `site/.gitignore` theme negations, root
   `package.json` `lint:config` block-dir globs, and theme-slug references in the active spec docs. NOT
   the historical progress/handoff records (audit trail). Keep the fictional demo-company sample copy.
   - Validation: `make test` (both suites), `npm run lint:config`. `coding/general.md`. Evaluator:
     `evaluator/prompt.md`. Pre-pin: rename-completeness `rg` sweep (only intentional sample copy may
     remain); confirm git history follows the dir renames.
2. **skt-8-2**: Provision the free site — create `wordpress_free_showcase`, repoint `.env`, recreate
   containers, `wp core install`, activate `section-editor-kit` + `starterkit-classic`, pretty
   permalinks, run the demo importer, verify all twelve sections render live. **Leaves it running** (no
   cleanup — inverts the fixture-isolation discipline; a standing showcase is the goal). 3hr.
   `coding/general.md`. Evaluator: `evaluator/prompt.md`. Browser-gate: **agent-browser** (not
   Playwright) on `https://free.sek.dev.tom-hopkins.com`.
3. **skt-8-3**: Provision the premium site — create `wordpress_premium_showcase`, repoint `.env`,
   `wp core install`, activate free + pro + `starterkit` (Sage), **run the Sage build** (composer +
   `npm run build` in `themes/starterkit` — not the Makefile `themes/sage` target), permalinks, run the
   demo importer, verify all twelve sections render **styled** live. **Leaves it running.** 3hr.
   `coding/general.md`. Evaluator: `evaluator/prompt.md`. Browser-gate: **agent-browser** on
   `https://sek.dev.tom-hopkins.com`.

**Gotchas**: `wp db query` fails on this Docker env with a TLS self-signed-cert error (`--skip-ssl`
unsupported) — read DB state via `wp eval`/`$wpdb` or the mysql container directly (root pw from
`docker/<site>-site/.env`, never hardcoded). Plugin-bootstrap top-level globals (`$configLoader`) are
not visible inside `wp eval`/`wp eval-file` — re-instantiate `DemoImporter` with the same constructor
args, and prefer `docker cp` + `wp eval-file` over multi-line `make wp-cli CMD=`. The two orphan
`themes/starterkit*` dirs from an earlier aborted rename attempt must be absent before skt-8-1 runs (the
`git mv` target must not pre-exist). **Review trigger**: a routine phase-boundary review (skt-8-review),
plus the "3+ tasks deviate" trigger may independently apply for live-ops; the next and final
spec-designated trigger after this is the full-spec review at close (`skt-review-full`).

## Diagram Impact

- `.context/praxis/diagrams/architecture/field-type-coverage.md` — Phase 1 (nine types move to free).
- `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` — Phase 1 (flags), Phase 2
  (runtime config payload), Phase 3 (preview render path).
- `.context/praxis/diagrams/architecture/overall-architecture.md` — Phase 3 (theme-agnostic render),
  Phases 5/6 (two-theme render contract).
- `.context/praxis/diagrams/preview/initial-load-sequence.md` and `preview/live-update-cycle.md` —
  Phase 3 (classic preview path parity).
- `.context/praxis/diagrams/architecture/crud-operations.md` — Phase 7 (importer writes `_sek_data`).

(create-tasks assigns exact diagram paths per task.)

## Lesson Suggestions

- **Phase 1**: `premium-suite-default-test` (both PHPUnit suites must run for the picker/REST changes);
  `fix-all-errors`.
- **Phase 2**: `bundle-rebuild-precondition-for-typescript-regressions` (browser-verify after rebuild);
  `mock-referential-stability` (provider tests).
- **Phase 3**: `cross-source-schema-parity` (the classic render/preview path must mirror the Sage path
  the parity fixtures assert); `premium-suite-default-test`; `test-failures-never-out-of-scope`.
- **Phase 4**: `schema-generation-invariant` (run `design:icons`, don't hand-edit the sprite artefact).
- **Phase 5**: `sweep-table-in-handoff` (`@foreach` over field values — confirm stored shape against
  the React field component).
- **Phase 6**: `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5 — the
  plain-PHP render loop must recurse the config tree, not enumerate paths);
  `discovery-first-scope-expansion-vs-phase-boundary-deferral` (fix discovered preview bugs in scope);
  `live-user-reproductions-belong-to-agent-browser-not-playwright`;
  `bundle-rebuild-precondition-for-typescript-regressions`.
- **Phase 7**: `section-callsites-must-mirror-reconciliations-recursive-descent` (the token→ID remap
  walks the `_sek_data` tree at arbitrary nesting); `handoff-runtime-read`.
- **Phase 8**: `cross-source-schema-parity` (skt-8-1 rename must keep importer const / fixture / tests
  mutually consistent); `live-user-reproductions-belong-to-agent-browser-not-playwright` (skt-8-2/8-3
  verify live deployments via agent-browser, not Playwright); `handoff-runtime-read` (skt-8-2/8-3 read
  skt-8-1's rename carry-forward + the commands.json live-crucible gotchas).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from the actual codebase (pinned via exploration).
- [x] No placeholders or TODOs in implementation steps.
- [x] Every task has an executable validation command (`make test`, `npm run build:free`, agent-browser
      on the free/premium sites per `commands.json`).
- [x] Integration points mapped to specific files (callView `:201`, renderTemplate `:364`, free.yaml
      `:33-41`, GoogleMapsProvider `:5`, MetaBox `$cmsData` `:57-75`, PostMeta writer `:47`).
- [x] Gotchas documented with mitigations (dev-define masks free-flag effect; move-not-copy picker
      YAMLs; `</body>` injection anchor; `$sekAttr` emission; fill-stamp flood-fill).
- [x] External dependencies versioned (`@tabler/icons` — pin the version; svgstore `^3.0.1` already
      present; `@vis.gl/react-google-maps` `^1.7.1` already present).
- [x] Edge cases listed (traversal rejection, missing-file→error-div parity, unset Maps key placeholder,
      unmigrated-template detection warning, importer idempotency/re-run).
- [x] Template selections have rationale (react-component only where `.tsx` JSX is touched — skt-2-2;
      general everywhere else).
- [x] Context files reference actual codebase paths (all listed paths verified present).

## Codebase Patterns Identified

- **Render seam**: single choke points — `SectionRenderService::callView:201`,
  `PreviewController::renderTemplate:364`; branch, don't fork.
- **Runtime config contract**: PHP emits `<script type="application/json" data-cms>`
  (`MetaBox.php:75`), React reads it (`main.tsx:151-159`) into `CmsData` (`CmsContext.tsx:68`) — the
  channel to thread the Maps key.
- **Feature flags**: YAML profile → `feature-flags.ts` define consts → `FieldRenderer.tsx` lazy
  imports; `vite.config.ts:30-65` is a separate dev-only all-true override.
- **Section descent**: `sek-section.blade.php` (theme) + `SectionRenderService::descendFields:230`
  (PHP) — the reference walkers the classic loop and importer remap must mirror.
- **`_sek_data` writer**: `PostMeta.php:47` is the single canonical writer.
- **Icon sprite**: svgstore pipeline `build-icons.mjs` → external `sprite.svg` + cache-bust token,
  consumed via `<use href>` (`Icon.astro:34`).

## Deviation Budget

**Expected deviations**: ~6–9 across the ~24 tasks (2–4 per 10), weighted toward Phase 6.
**Reasoning**: Phase 6 is the first live exercise of the Phase 3 preview refactor and will surface
latent plugin bugs to fix in scope; block 12's rework (A8, low confidence) may force a small redesign;
the Maps-key runtime wiring (A7) has unknowns. Phases 1, 4 are low-deviation (mechanical).

## Dependencies & Integration Points

**External dependencies**: `@tabler/icons` (new — pin the version; older releases embed a transparent
bounding rect). Existing: `svgstore@^3.0.1`, `@vis.gl/react-google-maps@^1.7.1`, `astro@6.4.8` (playground).

**Integration points**: `SectionRenderService.php:201`, `PreviewController.php:364`,
`SectionRenderer.php:43`, `section-editor-kit.php:25-36` (Bootstrap wiring), `MetaBox.php:57-75`,
`GoogleMapsProvider.tsx:5`, `CmsContext.tsx:68`, `AdminPages.php:468-536`, `RestController.php` (free
`:51-107` / pro `:454`), `PostMeta.php:47`, `build-icons.mjs:56`.

## Risk Assessment

**High risk**: Phase 3 preview surgery on a heavily-tested subsystem — mitigate by branching (not
forking), keeping every Sage-path test green, and making the discriminator an overridable protected
seam. Phase 6 classic conformance may surface deep bugs — mitigate by treating them as in-scope
deviations, not deferrals, with agent-browser as the gate.

**Unknown complexity**: the Maps-key runtime channel (build-time→runtime) and whether a settings field
suffices (A7); block 12's viability without `global-section` (A8); the exact classic full-page path
across page/single/custom post types. Each is reality-tested in its phase.

## Success Criteria

- [ ] Free build lists and uses all nine freed field types; `global-section` stays premium.
- [ ] Maps key read from a runtime global fed by an editable setting; no key shipped; placeholder when
      unset.
- [ ] Classic PHP theme renders + previews at parity with Sage; traversal rejected.
- [ ] Both themes render the twelve-section showcase; templates commented per convention; classic runs
      from shipped assets with no build.
- [ ] Tabler sprite + `icon()` helper render icon fields in both themes.
- [ ] Optional importer seeds a screenshot-ready showcase with remapped references and removes cleanly.
- [ ] All validations green across both PHPUnit suites, type-check, lint, build.
- [ ] No regression in existing Sage preview functionality.
