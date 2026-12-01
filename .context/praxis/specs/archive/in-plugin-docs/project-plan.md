# Implementation Plan: In-Plugin Docs

**Spec**: `.context/praxis/specs/in-plugin-docs/spec.md`
**Created**: 2026-09-18
**Complexity**: ~16hr total across 6 tasks / 5 phases

## Approach

We build a single doc-link substrate in the free plugin (one changeable base URL, one URL-joining helper with a filter, one static path registry), then hang orientation onto each admin surface through WordPress's native Help-tab API and two inline PHP echo edits. The whole feature is PHP-only: the React bundle is never touched, so `dist/` stays byte-identical and no build runs.

We're using a **static-class path registry (`\SEK\DocsLinks`) + a `function_exists`-wrapped global helper (`sek_docs_url()`)** because:
- It mirrors the existing `Strings.php` static-method convention (`Strings.php:32` DOMAIN + `public static function` methods) so contributors meet a familiar shape and a post-rewrite slug rename is a one-method edit.
- The helper mirrors the existing `sek_text()` shape exactly (`helpers.php:63-91`): `function_exists` guard on the outside, an `apply_filters()` override inside the body (`helpers.php:89`), so a self-hosting site can repoint docs.
- Premium consumes both directly behind the **already-existing** cross-plugin version gate (`section-editor-kit-pro.php:64-72` priority-10 autoload-safety + `:79-102` priority-20 deactivation) — bumping `SEK_PRO_REQUIRES_SEK_VERSION` to the free version that introduces the helper makes that gate the existence guard, so no new guard code is written.

We attach help tabs by **capturing the hook suffix returned by `add_submenu_page`/`add_menu_page` and hooking `load-{suffix}`**, then calling `get_current_screen()->add_help_tab()` in that callback, rather than string-matching `screen->id`. The two hidden edit pages resolve to `admin_page_*` ids that are already hardcoded elsewhere in the codebase, so we hook those directly.

### Alternatives Considered

- **Associative-array registry instead of a static class**: Rejected — a static class gives convention parity with `Strings.php` and greppable per-target methods. (Spec Architecture Overview.)
- **Inline "Learn more" inside the config-editor field descriptions**: Rejected — those descriptions are React-rendered via the `data-config` JSON blob (`AdminPages.php:327-403`), so editing them would breach the no-React boundary. The config editor is covered by its Help tab instead.
- **A "?" affordance inside the React editor toolbar for editor discoverability**: Rejected — violates no-React. The MetaBox help tab is accepted, with the discoverability limitation recorded as assumption A5.
- **A new premium existence guard for `sek_docs_url()`**: Rejected — the existing priority-10/20 version gate already fails premium closed when free is missing/old; a version bump reuses it. We mirror, not consolidate, the deliberately-duplicated `version_compare` predicate.
- **Consolidating the duplicate `version_compare`**: Rejected — the duplicate-by-design comment (`section-editor-kit-pro.php:41-63`) forbids it; consolidating re-introduces the autoload fatal.

## Cross-Spec Dependency Status

Phases 2–5 depend on `docs-voice-remediation` landing first (so link targets and voice settle). **That spec is now closed** (commit `15b98c3e`, "Close docs-voice-remediation, record session-018"), so **all five phases are unblocked**. The spec's hard review trigger — re-verify every `DocsLinks` slug against `docs-site/astro.config.mjs` after the docs-voice rewrite — is folded into Phase 1 (slugs authored now against the settled docs source) and re-run at each content phase's review (see Review Triggers).

## Implementation Phases

### Phase 1: Doc-link substrate

**Goal**: Ship the reusable doc-link infrastructure (constant, helper, filter, registry) in the free plugin and bump the premium version gate to consume it. Independent of docs-site content; unblocked from the start.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **ipd-1-1**: Add `SEK_DOCS_BASE_URL` constant + `sek_docs_url()` helper + `sek_docs_url` filter + `\SEK\DocsLinks` static registry class, and bump the version gate.
   - Files:
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php:23` — add `define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` beside `SEK_VERSION`; **bump `SEK_VERSION` `'1.0.0'` → `'1.1.0'`** (the version that introduces the helper).
     - `site/web/app/plugins/section-editor-kit/includes/helpers.php` — add `sek_docs_url($path): string` at end, `function_exists`-wrapped like `sek_text` (`helpers.php:63`), joining `SEK_DOCS_BASE_URL` + `ltrim($path, '/')` and returning `apply_filters('sek_docs_url', $url, $path)` (mirrors the in-body filter at `helpers.php:89`). `helpers.php` is already required at `section-editor-kit.php:19`.
     - `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` (new) — `namespace SEK;` `class DocsLinks` with one `public static function` per docs target returning a **path string only** (no domain), plus `fieldTypeAnchor(string $type): string` returning `reference/field-types-catalogue/#{sanitized-$type}`. Autoloaded by the existing PSR-4 `vendor/autoload.php` (`section-editor-kit.php:18`) — confirm the composer autoload namespace maps `SEK\` to `includes/`.
     - `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php:26` — bump `SEK_PRO_REQUIRES_SEK_VERSION` `'1.0.0'` → `'1.1.0'` to match; also bump the `SEK requires at least:` / `SEK tested up to:` header lines (`section-editor-kit-pro.php:13-14`) for consistency.
   - DocsLinks method slugs (author against the settled docs source, then re-verify — see gotchas):
     - `defining-sections/sek-yml` (confirmed: `docs-site/src/content/docs/defining-sections/sek-yml.mdx`)
     - `reference/field-types-catalogue` (confirmed: `.../reference/field-types-catalogue.mdx`)
     - `defining-sections/config-editor`, `defining-sections/config-and-yaml`, `defining-sections/field-types`
     - `editing/editing-values`, `editing/history-and-clipboard`, `editing/live-preview`, `editing/lost-values`, `editing/composing-pages`
     - `schema-evolution/mass-migration`, `core-concepts/global-sections`, `reference/configuration`
   - Pattern: helper mirrors `helpers.php:63-91`; registry mirrors `Strings.php` static-method shape (`Strings.php:32-40`).
   - Validation: `make test` (both PHPUnit suites — see `premium-suite-default-test`). PHPUnit asserts: `sek_docs_url('foo')` returns `http://localhost:4321/foo`; a `sek_docs_url` filter override changes the result; leading-slash paths don't double-slash; each `DocsLinks` method returns its expected slug; `fieldTypeAnchor('map')` returns `reference/field-types-catalogue/#map`; `SEK_PRO_REQUIRES_SEK_VERSION === '1.1.0'` and `SEK_VERSION === '1.1.0'`. Confirm `git diff --stat -- '**/dist'` is empty.
   - Generator template: `coding/general.md` — PHP utility/registry code, no JSX, not a refactor.
   - Evaluator template: `evaluator/prompt.md` — single consolidated evaluator; runs `make test` for PHP changes.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/helpers.php` — the `function_exists` + in-body-filter pattern the helper must mirror
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — constant placement + `require helpers.php` + PSR-4 autoload wiring
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — static-method convention `DocsLinks` mirrors
     - `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — the duplicate-by-design version gate the bump reuses (do NOT consolidate)
     - `docs-site/astro.config.mjs` — the sidebar slug list to verify `DocsLinks` targets against
     - `.frameworks/praxis/references/task-folder-schema.md` — task-folder output schema

**Gotchas**:
- **Version-bump is load-bearing for an acceptance criterion.** "New premium against pre-helper free self-deactivates with the existing version-guard notice" only holds if the free version that introduces the helper is strictly greater than the old `1.0.0` and premium requires the new value. Bump BOTH `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION` to `1.1.0` in the same task, or the guard test is untestable.
- **Per-field-type anchors are provisional.** The catalogue page (`field-types-catalogue.mdx`) currently exposes *category* headings (`## Text & input`, `## Media (WordPress)`, …), not per-field-type `#{type}` anchors — those depend on how the embedded `_generated/*.mdx` field partials render their own headings. Verify `fieldTypeAnchor()`'s `#{type}` scheme against the *built* catalogue anchors (or the `_generated` partial heading ids), not against the visible category headings. Record the disposition; this is exactly the review-trigger the spec names.
- **`http://localhost:4321/` is a deliberate placeholder** (local Astro dev server). Do not "fix" it to a real domain — swapping it is a pre-publish review trigger.

### Phase 2: Free admin help tabs + inline links

**Goal**: Orient the four free config screens with Help tabs, and add inline "Learn more" links to the two PHP-rendered surfaces. `docs` voice register.
**Complexity**: 4hr
**Dependencies**: Phase 1 (+ docs-voice-remediation — satisfied)

**Tasks**:

2. **ipd-2-1**: Free help-tab registrar + four admin Help tabs (Sections, Content Types, Config Edit, Google Maps).
   - Files:
     - `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` (new) — free-plugin help-tab registrar. Capture the hook suffixes returned by the free `registerMenu()` (`AdminPages.php:40-86`) and `Settings::registerMenu()` (`Settings.php:72-82`), and hook `load-{suffix}`. For the hidden edit page use the already-known id `admin_page_sek-config-edit` (`AdminPages.php:101`). Each callback calls `get_current_screen()->add_help_tab([...])`.
     - Attach points (grounded): Sections list `toplevel_page_sek-config` (confirmed `pro/AdminPages.php:698`); Content Types `config-editor_page_sek-config-content-types`; Config Edit `admin_page_sek-config-edit` (`AdminPages.php:101`); Google Maps `config-editor_page_sek-config-settings` (settings slug `Settings.php:21`).
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — wire the new registrar on `admin_menu` (after menu registration) or `current_screen`, mirroring the existing `admin_menu` wiring at `section-editor-kit.php:78-80`.
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — add help-copy methods (one orienting paragraph + "Full guide →" label per tab), each `__('literal', self::DOMAIN)`; escape at the output site.
   - Help copy: one short orienting paragraph per screen + a "Full guide →" anchor whose href is `sek_docs_url(DocsLinks::…())`. `docs` voice register. Obey brand bans (no component/block/solution/easy/simple/powerful/seamless/effortless as claims; no em dashes).
   - Pattern: menu-suffix capture per Architecture Overview; `Strings` + `__()` per `Strings.php:32-40`.
   - Validation: `make test` (both suites). PHPUnit: each help tab registers on its target screen AND is absent on a representative non-target screen (paired positive/negative — see `negative-enqueue-assertion-discipline`); help strings use `section-editor-kit` domain. agent-browser: open each screen's Help dropdown, assert the tab title, the orienting paragraph, and a resolving "Full guide →" link. Voice grep over new strings. `git diff --stat -- '**/dist'` empty.
   - Generator template: `coding/general.md` — PHP class + hook wiring + strings, no JSX.
   - Evaluator template: `evaluator/prompt.md` — runs `make test`; browser scenarios in evaluator context.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `registerMenu()` slugs + hidden-edit screen id
     - `site/web/app/plugins/section-editor-kit/includes/Settings.php` — settings menu slug + hook prefix
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — string convention + domain
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — hook-wiring precedent (`:78-80`)
     - `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — PHPUnit patterns for admin-screen assertions
     - the surface-to-voice-register map in `spec.md` (Data Models) — tone per screen

3. **ipd-2-2**: Inline "Learn more" links on the empty-state panel and the Google Maps settings description.
   - Files:
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php:800` — the empty-state intro `<p>` in `renderEmptyState()`. Append an anchor built as `'<a href="' . esc_url(sek_docs_url(DocsLinks::yourFirstSection())) . '">' . esc_html(Strings::…()) . '</a>'` — `esc_url()` on href, `esc_html()` on label at the output site; do NOT wrap the whole markup in `esc_html()`.
     - `site/web/app/plugins/section-editor-kit/includes/Settings.php:105-108` — the `renderSectionDescription()` `<p>`; same anchor-building pattern pointing at the Google Maps / `map` field docs.
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — add the two link-label strings.
   - Pattern: the existing escaped-echo sites (`AdminPages.php:800`, `Settings.php:107`); anchor escaping per Architecture Overview.
   - Validation: `make test`. agent-browser: load the empty-state screen (a theme with no `.sek.yml`) and the Google Maps settings screen; assert each inline link renders and resolves. Voice grep. `git diff --stat -- '**/dist'` empty.
   - Generator template: `coding/general.md` — small PHP echo edits + strings.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `renderEmptyState()` echo site (`:796-832`)
     - `site/web/app/plugins/section-editor-kit/includes/Settings.php` — `renderSectionDescription()` (`:105-108`)
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — string convention

**Gotchas**:
- The empty-state panel only renders when the theme is **not** yet configured (`AdminPages.php:141-144`). The agent-browser check for ipd-2-2 needs an unconfigured theme/site, or it will never hit the empty-state branch (`config-enablement`).
- Content Types and Google Maps hook suffixes derive from the parent menu **title** ("Config Editor"); confirm the exact `config-editor_page_*` string in-browser before asserting on it (the codebase already relies on this exact prefix at `pro/AdminPages.php:432/503/599/792`).

### Phase 3: Editor MetaBox help tab

**Goal**: Editor-facing tips Help tab on SEK-configured post-edit screens only. `onboarding`/`support`/`handover` voice register.
**Complexity**: 3hr
**Dependencies**: Phase 1 (+ docs-voice-remediation — satisfied)

**Tasks**:

4. **ipd-3-1**: MetaBox tips Help tab gated on `hasConfig()`.
   - Files:
     - `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` (extend) or a small dedicated method — hook `current_screen` (post-edit screens have no fixed hook suffix) and gate on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)`. `hasConfig()` is the existing single gate (`MetaBox.php:120`), the same one reused by the metabox takeover (`section-editor-kit.php:117-126`) and the enqueue gate (`section-editor-kit.php:163-168`). Capability is the post type's own edit capability, not `manage_options`.
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — wire the tips tab; the `$metaBox` global is already constructed at `section-editor-kit.php:27` and passed into hooks via `use ($metaBox)` (`section-editor-kit.php:117,128,136`).
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — curated editor-tips copy drawn from the `editing/*` docs: saving a section half-finished, recovering Inactive Fields, undo/redo, source view, the section clipboard. Short curated set, NOT an exhaustive manual.
   - Pattern: `hasConfig()` gate (`MetaBox.php:44-51,120-123`); `current_screen` hook.
   - Validation: `make test`. PHPUnit: tips tab present on a SEK-configured post type AND absent on a non-configured one (paired positive/negative — `negative-enqueue-assertion-discipline`). agent-browser: open the Help dropdown on a configured post-edit screen (confirm tab + resolving links) and on a non-SEK post type (confirm absent). Voice grep (onboarding/support/handover register). `git diff --stat -- '**/dist'` empty.
   - Generator template: `coding/general.md` — PHP hook + gate + strings.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — `hasConfig()` gate + render context
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — how `$metaBox` is wired into admin hooks (`:117-195`)
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — string convention
     - `.context/praxis/config/commands.json` — WordPress site + login + a configured post type for the browser gate
     - the surface-to-voice-register map in `spec.md` (Data Models)

**Gotchas**:
- The browser check needs a real registered SEK-configured post type (a `page` with `main.yaml`/per-type config) AND a genuinely non-configured post type on the same site to prove the negative case; the enablement coordinate must resolve to a real post-type slug / post id, not a config-registry fallback key (`config-enablement`).

### Phase 4: Premium admin help tabs

**Goal**: Help tabs on the four premium screens (Section Usage, Mass Migration, Global Sections list + edit). `docs` register. Premium owns its help copy in its own text domain.
**Complexity**: 4hr
**Dependencies**: Phase 1 (+ docs-voice-remediation — satisfied)

**Tasks**:

5. **ipd-4-1**: Premium help-tab registrar + four premium Help tabs.
   - Files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php` (new) — premium help-tab registrar mirroring the free registrar's suffix-capture pattern. Attach points (grounded): Section Usage `config-editor_page_sek-pro-section-usage` (`pro/AdminPages.php:432,599`); Mass Migration `config-editor_page_sek-mass-migration` (`:792`); Global Sections list `config-editor_page_sek-global-sections` (`:503`); Global Sections edit (hidden) `admin_page_sek-global-sections-edit` (`:457`).
     - `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php:138-148` — register the premium help tabs alongside the existing `add_action('admin_menu', [$adminPages, 'registerMenu'])` wiring. **Register the two Global Sections help hooks inside the `$globalConfig !== null` gate** (mirroring `pro/AdminPages.php:69-97`) so they harmlessly never fire when `global.yaml` is absent/invalid.
     - `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — help copy in the **premium** domain `section-editor-kit-pro` (`pro/Strings.php:24`). Links route through the free plugin's `sek_docs_url()`/`DocsLinks` (consumed behind the version gate; no new guard).
   - Docs targets: Section Usage → `schema-evolution/mass-migration` or a usage doc; Mass Migration → `schema-evolution/mass-migration`; Global Sections (both) → `core-concepts/global-sections` / `defining-sections/global-sections-authoring`.
   - Pattern: free registrar (ipd-2-1); gated registration per `pro/AdminPages.php:69-97`; premium consumes free helper behind existing gate (`wp-cross-plugin-hook-contract`).
   - Validation: `make test` (BOTH suites unconditionally — `premium-suite-default-test`). PHPUnit: each premium tab registers on its target screen; Global Sections tabs register only when `globalConfig !== null` and are absent when null (paired positive/negative). agent-browser on the premium site: open each Help dropdown, assert tab + resolving link; confirm Global Sections tabs present only with a valid `global.yaml`. Voice grep (premium domain). `git diff --stat -- '**/dist'` empty.
   - Generator template: `coding/general.md` — PHP class + gated hook wiring + strings.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — the four premium screen slugs + exact hook suffixes + the `globalConfig` gate
     - `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — `registerMenu` wiring + the `$globalConfig` gate signal (`:80-98,138-148`)
     - `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — premium string convention + domain
     - `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` (from ipd-1-1) — the registry premium consumes
     - `site/web/app/plugins/section-editor-kit-pro/tests/AdminPagesTest.php` — premium admin-page test patterns

**Gotchas**:
- The two Global Sections screens exist only when `global.yaml` is valid (`pro/AdminPages.php:70-72`). Register their help hooks inside the same gate so they never fire otherwise — do not register unconditionally and rely on the screen never appearing.
- Premium help copy uses the **premium** text domain; the free help copy uses the free domain. Each plugin owns its own strings. The string-free `sek_docs_url()` helper lives in free and is domain-neutral.

### Phase 5: Help & Resources hub

**Goal**: A new front-door submenu under `sek-config` (free plugin) rendering a static link-out page plus the editor-tips list. Mixed-orientation register.
**Complexity**: 3hr
**Dependencies**: Phase 1 (+ docs-voice-remediation — satisfied)

**Tasks**:

6. **ipd-5-1**: "Help & Resources" hub submenu.
   - Files:
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — add an `add_submenu_page('sek-config', …, 'sek-help-resources', [$this, 'renderHelpResourcesPage'])` in `registerMenu()` (mirror the existing submenu registrations at `AdminPages.php:60-67`), plus a `renderHelpResourcesPage()` static-echo method (mirror `renderContentTypesPage()` shape `AdminPages.php:208-265`, but pure link-outs — no list-table data). Capability `manage_options`.
     - The page renders: grouped "Full guide →" link-outs through `sek_docs_url(DocsLinks::…())`, plus the same curated editor-tips list surfaced in ipd-3-1 (extract the tips into a shared `Strings` method reused by both if the list is non-trivial — `shared-helper-vs-inline-decision-rationale`).
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — hub page title + section headings + intro copy.
   - Pattern: existing `add_submenu_page` + render-method shape (`AdminPages.php:60-67,208-265`); anchor escaping per Architecture Overview.
   - Validation: `make test`. PHPUnit: the `sek-help-resources` submenu registers under `sek-config`; the render method emits the expected link-outs (via `sek_docs_url`). agent-browser: open the hub page, assert the link-out list + editor-tips list render and links resolve. Voice grep. `git diff --stat -- '**/dist'` empty.
   - Generator template: `coding/general.md` — PHP submenu + static render + strings.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — submenu registration + render-method pattern
     - `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` (from ipd-1-1) — the registry the hub links through
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — string convention
     - the ipd-3-1 handoff — the curated editor-tips list to reuse (`handoff-runtime-read`)

**Gotchas**:
- The hub submenu's own hook suffix (`config-editor_page_sek-help-resources`) is a new attach point — it does not itself need a Help tab, so no `load-{suffix}` capture is required here, only the `add_submenu_page` + render callback.
- If the editor-tips list is reused verbatim from ipd-3-1, factor it into one `Strings` method rather than copy-pasting (`shared-helper-vs-inline-decision-rationale`; N=2 here — borderline, factor if non-trivial).

## Diagram Impact

No existing diagram models the doc-link substrate or the admin help-tab surface:
- `architecture/wordpress-integration-bridge.md` models integrations with **external** WordPress plugins (Yoast content-analysis bridge); help tabs are internal admin chrome, not an external-plugin bridge — out of scope for it.
- `architecture/overall-architecture.md` is internal React context/data-flow; this feature is PHP-only and touches no React tree.

**Optional** (create-plan step 14, not prescribed): a small new `architecture/doc-link-substrate.md` flowchart (base URL → `sek_docs_url()` filter → `DocsLinks` registry → per-surface Help tab / inline link) could document the substrate for future deep-link consumers. Given the feature's size, this is likely over-documentation; leave to the documentation step's discretion at Phase 1 close.

## Lesson Suggestions

- **Phase 1 (ipd-1-1)**:
  - `spec-assumption-verification` (weight 3) — the `DocsLinks` slugs and `fieldTypeAnchor` scheme are spec-author assumptions; verify them against the live `docs-site` source at authoring time, and (two-level sub-pattern) the substrate is itself consumed by future agents, so the plan embeds a runtime re-verification review trigger.
  - `verify-framework-specifics-against-installed-source` (weight 3) — verify docs slugs/anchors against ground truth (`astro.config.mjs`, built catalogue anchors, `_generated/*.mdx`), not memory or a prose docs page.
  - `wp-cross-plugin-hook-contract` (weight 3) — the `SEK_PRO_REQUIRES_SEK_VERSION` bump touches the deliberately-duplicated `version_compare`; the lesson names why not to consolidate.
- **Phase 2 (ipd-2-1, ipd-2-2)**:
  - `negative-enqueue-assertion-discipline` (weight 3) — help tabs are screen-gated; assert present-on-target AND absent-on-non-target (WP_UnitTestCase does not reset screen state between tests — dequeue/reset in `setUp()`).
  - `detector-must-not-contain-its-own-token` (weight 3) — the voice-ban grep must encode the em dash / banned words via escape, not the literal glyph, or the detector self-passes while carrying the token.
- **Phase 3 (ipd-3-1)**:
  - `negative-enqueue-assertion-discipline` (weight 3) — tips tab present on configured post type, absent on non-configured; the load-bearing gate test.
  - `config-enablement` (weight 1) — the browser gate needs a real configured post type + a real non-configured one; the enablement coordinate must resolve to a runtime handle.
- **Phase 4 (ipd-4-1)**:
  - `wp-cross-plugin-hook-contract` (weight 3) — premium consumes the free helper behind the existing version gate; gated Global Sections registration.
  - `premium-suite-default-test` (weight 2) — `make test` must run BOTH suites unconditionally; premium-touching defects hide otherwise.
  - `negative-enqueue-assertion-discipline` (weight 3) — Global Sections tabs register only when `global.yaml` valid.
- **Phase 5 (ipd-5-1)**:
  - `shared-helper-vs-inline-decision-rationale` (weight 3) — the editor-tips list reused between ipd-3-1 and the hub; factor once if non-trivial (N=2 borderline).
  - `handoff-runtime-read` (weight 5) — reuse the exact tips list from ipd-3-1's handoff, since `AdminPages.php` line numbers drift across the sequential edits in ipd-2-2 and ipd-5-1.

Applies throughout (baseline disciplines, not phase-specific): `test-failures-never-out-of-scope` (weight 5) and `out-of-scope-validation` (weight 5) — a red `make test` (even "baseline") fails the task; `agent-git-discipline` (weight 3) — subagents never `git commit`.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (helpers.php:63-91, Strings.php:32, AdminPages.php:800, Settings.php:105-108, MetaBox.php:120, section-editor-kit-pro.php:26/64-102, pro/AdminPages.php:432/457/503/698/792).
- [x] No placeholders or TODOs in implementation steps (the one deferred detail — per-field-type anchor scheme — is an explicit verify-at-authoring-time gotcha with a fallback, not a TBD).
- [x] Every task has an executable validation command (`make test`; `git diff --stat -- '**/dist'`; agent-browser Help-dropdown checks with named screens).
- [x] Integration points mapped to specific files (constant → section-editor-kit.php:23; helper → helpers.php; registrars → new DocsHelpTabs.php wired at section-editor-kit.php:78-80 / Bootstrap.php:138-148; inline links → AdminPages.php:800, Settings.php:107; hub → AdminPages.php registerMenu).
- [x] Gotchas documented with mitigation (version-bump load-bearing; anchor-scheme provisional; empty-state needs unconfigured theme; premium domain separation; gated Global Sections registration).
- [x] External dependencies have versions (none — PHP-only, no new deps; the only version change is the internal `1.0.0 → 1.1.0` plugin bump).
- [x] Edge cases listed with test approaches (unconfigured theme for empty-state; non-SEK post type for MetaBox negative; absent `global.yaml` for premium Global Sections negative; filter override for `sek_docs_url`).
- [x] Template selections have rationale (all `coding/general.md` — PHP, no JSX, not refactors; all `evaluator/prompt.md`).
- [x] Context files reference actual codebase paths (verified to exist during exploration).

## Codebase Patterns Identified

- **Global helper convention**: `function_exists`-wrapped functions outside the `SEK` namespace in `includes/helpers.php`, with an `apply_filters()` override inside the body (`sek_text` → `helpers.php:63-91`).
- **User-facing strings**: `Strings` static class, `private const DOMAIN`, `public static function` returning `__('literal', self::DOMAIN)`, escaped at the output call site (free `Strings.php:32`; premium `pro/Strings.php:24`).
- **Admin menu registration**: `add_menu_page` + `add_submenu_page` under slug `sek-config`; hidden edit pages via `null` parent → `admin_page_{slug}` screen ids (free `AdminPages.php:40-86`; premium `pro/AdminPages.php:47-97`).
- **Hook-suffix capture**: premium already computes admin-page hook suffixes as `config-editor_page_{slug}` / `admin_page_{slug}` for enqueue gating (`pro/AdminPages.php:432,457,503,698,792`) — the exact strings help-tab attach uses.
- **Cross-plugin version gate**: duplicate-by-design `version_compare` at priority 10 (autoload-safety) + 20 (deactivation notice) — the existence guard premium reuses (`section-editor-kit-pro.php:41-102`).
- **PHPUnit**: per-class test files under each plugin's `tests/` (free `AdminPagesTest.php`; premium `AdminPagesTest.php`, `BootstrapTest.php`), run via `make test`.

## Deviation Budget

**Expected deviations**: 1–2 across 6 tasks (below the 2–4-per-10 baseline).
**Reasoning**: The spec is unusually prescriptive (attach points grounded against source, architecture decided, alternatives pre-rejected) and the surface is small, well-isolated PHP. The likeliest deviation is the per-field-type anchor scheme (ipd-1-1) resolving differently than assumed; the second is a hook-suffix string (`config-editor_page_*`) differing from the derived form and needing an in-browser confirm.

## Dependencies & Integration Points

**External dependencies**: None. PHP-only; no new Composer/npm packages. The only version change is the internal plugin bump `1.0.0 → 1.1.0`.

**Cross-spec**: `docs-voice-remediation` (closed `15b98c3e`) — satisfied; unblocks phases 2–5.

**Integration points**:
- `section-editor-kit.php:19,21-23` — `require helpers.php`, constant placement.
- `section-editor-kit.php:78-80` — `admin_menu` wiring precedent for the free registrar + hub submenu.
- `Bootstrap.php:138-148` — `admin_menu` wiring for the premium registrar.
- `AdminPages.php:800`, `Settings.php:105-108` — the two inline-link echo sites.
- `MetaBox.php:120` — the `hasConfig()` gate reused for the MetaBox tips tab.
- `section-editor-kit-pro.php:26,64-102` — the version gate the bump reuses.

## Risk Assessment

**High-risk areas**:
- **Version-bump correctness** (ipd-1-1): getting only one of the two version constants bumped breaks the self-deactivation acceptance test silently. Mitigation: bump both in the same task; PHPUnit asserts both values.
- **Voice compliance** (phases 2–5): banned-word / em-dash regressions in new help copy. Mitigation: evaluator confirmatory grep per task, with the detector encoded via escape (`detector-must-not-contain-its-own-token`).

**Unknown complexity**:
- **Per-field-type anchor rendering** (ipd-1-1): whether the built catalogue exposes `#{type}` anchors or only category anchors. Mitigation: verify against the built page / `_generated` partials at authoring time; the `DocsLinks` registry absorbs any correction in one method.
- **Help-tab discoverability** (A5): accepted limitation under the no-React boundary; not a code risk, a UX one recorded in the spec.

## Success Criteria

- [ ] Every listed admin screen shows a Help tab that orients in one short paragraph and links onward to the correct docs page.
- [ ] The content editor sees a tips tab only on SEK-configured post-edit screens (present-on-configured / absent-on-non-configured both proven).
- [ ] Every doc link routes through `sek_docs_url()`; zero hardcoded docs URLs (the domain literal appears only at `SEK_DOCS_BASE_URL`).
- [ ] The base URL is changeable in exactly one place; each slug in exactly one `DocsLinks` method.
- [ ] The empty-state and Settings inline links resolve; the hub submenu exists with link-outs + the editor-tips list.
- [ ] New strings pass the voice-bans grep and use the correct per-plugin text domain.
- [ ] Both PHPUnit suites are green (`make test`).
- [ ] `dist/` is unchanged (no React or bundle changes).
- [ ] New premium against pre-helper free self-deactivates with the existing version-guard notice.
