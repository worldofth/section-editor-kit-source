# Feature: In-Plugin Docs

## Problem Statement

The Section Editor Kit plugin ships no contextual documentation of any kind: there are no WordPress Help tabs, no orienting descriptions on the admin screens, and no bridge from the admin UI out to reference material. A comprehensive Astro/Starlight documentation site (30 pages, authored in the SEK brand voice) was just completed and exists to be linked to.

We want brief, in-plugin orientation on every admin surface, plus tips for the content editor, each pointing outward to the docs-site. The governing division is orientation in the plugin, reference on the site: the plugin answers "what is this screen, how do I begin, where do I go for depth" and hands off to the docs-site for everything reference-grade. All outbound links route through a single changeable base URL so that when the docs domain is purchased, exactly one value changes.

The whole feature is PHP-only. The React editor bundle is never touched, so `dist/` is unchanged and no bundle rebuild is required.

## Epistemic Humility

### What We Know (HIGH confidence)

- The nine admin surfaces and their exact `load-{hook}` attach points are grounded against source. All submenus sit under the "Config Editor" top-level menu, so they carry the `config-editor_page_` hook prefix. The two hidden null-parent edit pages resolve to fragile `admin_page_{slug}` ids (`admin_page_sek-config-edit`, `admin_page_sek-global-sections-edit`), already hardcoded in the plugin, so we hook `load-admin_page_*` rather than string-matching `get_current_screen()->id`.
- The post-edit MetaBox has no fixed hook suffix (its screen id is the post-type slug), so its help tab gates on the existing `MetaBox::hasConfig($screen->post_type)` method, the same single gate already reused for the metabox takeover, block-editor disable, and asset enqueue. Capability is the post type's own edit capability, not `manage_options`.
- The helper `sek_docs_url()` belongs in the free plugin's `includes/helpers.php`, wrapped in `if (! function_exists(...))`, mirroring the existing `sek_text` and `sek_compose_shortcode_value` helpers. The base-URL constant sits beside `SEK_VERSION` in `section-editor-kit.php`; the filter override lives inside the helper body, mirroring the existing `apply_filters('sek_text_value', ...)`.
- Premium needs no new existence guard. Everything premium reaches sits behind the existing `plugins_loaded` priority-10/20 `version_compare` gate against `SEK_PRO_REQUIRES_SEK_VERSION`; bumping that constant to the free version that introduces the helper makes the existing gate the existence guard. The codebase deliberately keeps that version predicate duplicated (a "duplicate-by-design" comment forbids consolidation), so we mirror the pattern rather than refactor it.
- The config-editor field descriptions (File Path, Migrations) are React-rendered via a `data-config` JSON blob, not PHP-rendered, so they are excluded from inline links. The config editor is covered by its Help tab instead. The empty-state onboarding panel (`AdminPages.php:800`) and the Google Maps settings section description (`Settings.php:107`) are pure PHP echoes and are the only inline-link targets.
- All 30 docs-site slugs are confirmed against real backing files. The per-field-type anchors (`#wysiwyg`, `#map`, etc.) are schema-stable, generated from the `type.const` values in `section.schema.json`, so they only move if the schema itself renames a field type.
- Admin strings follow the `Strings.php` convention: `public static` methods calling `__('literal', self::DOMAIN)` inline, escaped at the output site. The free plugin uses text domain `section-editor-kit`; premium uses its own domain. Each plugin owns its own help copy in its own domain; the string-free URL helper lives in free.
- The two premium Global Sections screens only exist when `global.yaml` is valid, so their help hooks harmlessly never fire otherwise; no extra guarding is needed.

### What We're Assuming (MEDIUM confidence)

- Docs-site slugs are provisional until the docs-voice-remediation spec lands and may be renamed. The `DocsLinks` registry absorbs any renames in one place.
- The docs-voice rewrite reorganises voice, not the page set wholesale, so the information architecture stays broadly stable.
- Help-tab prose describing the React UI will not drift badly, because it describes behaviours and concepts rather than exact button labels.
- A real docs domain will exist before plugin publish, so the current base-URL value (`http://localhost:4321/`, the local Astro dev server) is a temporary placeholder used for development testing.
- Help-tab discoverability is acceptable for the admin screens, with the content editor reached via the MetaBox help tab. This is a known limitation of the no-React-changes boundary.

### What We Don't Know (Questions to resolve)

- The final docs-site domain (not purchased; Netlify not yet tied to an account).
- The exact post-rewrite slugs, and whether the rewrite merges or splits any page the registry points at.

### How We'll Learn

- The `DocsLinks` registry centralises every target so post-rewrite reconciliation is a one-file edit.
- A hard review trigger re-verifies every registry slug against `docs-site/astro.config.mjs` after the docs-voice rewrite completes and before any content phase is marked done (per the `spec-assumption-verification` lesson: verify targets against the live source, not the frozen snapshot).
- agent-browser opens each Help dropdown to confirm the tab renders and its link resolves.
- The base URL is swapped to the real purchased domain before publish.

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Docs-site slugs are provisional until the docs-voice rewrite lands; renames are absorbed by the `DocsLinks` registry in one place | Assumed (medium confidence) | Pending | Phase 1 (ipd-1-1) — partial; Phase 2 (ipd-2-2) — partial; Phase 4 (ipd-4-1) — partial; Phase 5 (ipd-5-1) — final | `DocsLinks` class created with 14 methods; every slug verified byte-for-byte against live `astro.config.mjs`; ipd-2-2 consumed `DocsLinks::sekYml()` (empty-state inline link) and `DocsLinks::fieldTypeAnchor('map')` (Google Maps inline link) — both targets verified end-to-end in browser and tests. Phase 4 (ipd-4-1) added the first premium consumers of the registry via `sek_docs_url()`: `DocsLinks::massMigration()` (reused for both the Section Usage and Mass Migration help tabs — no dedicated Section Usage page exists in the live sidebar, so no new method was invented), `DocsLinks::globalSections()` (Global Sections list), and `DocsLinks::globalSectionsAuthoring()` (Global Sections edit); all four premium slugs re-verified against live `astro.config.mjs` and the tabs render live on the premium site with resolving links. Phase 5 (ipd-5-1) is the final content phase, adding the Help & Resources hub as the last free-surface consumer: all 11 link-outs verified byte-for-byte against live `astro.config.mjs`, grouped link-outs render live in-browser, shared editor-tips factoring reuses `DocsHelpTabs::editorTips()` (the same static method consumed by the MetaBox help tab), and both PHPUnit suites green | Registry centralises every docs target in one file; 5 content surfaces now consuming it (free admin help tabs + inline links, editor MetaBox tips, premium admin help tabs, Help & Resources hub), all verified against live docs-site; docs-voice rewrite already completed, no post-rewrite slug rename has tested the absorb-in-one-place path. All content phases complete — centralisation mechanism proven fully operational across free and premium surfaces; the rename-absorption scenario remains untested but the mechanism is architected and ready. Stays Pending (structure + multi-surface verification complete, rename scenario untested) |
| A2 | The docs-voice rewrite reorganises voice, not the page set, so the IA stays broadly stable | Assumed (medium confidence) | Pending | - | - | - |
| A3 | Help-tab prose describing behaviours/concepts (not exact labels) will not drift badly as the React UI evolves | Assumed (medium confidence) | Pending | Phase 2 (ipd-2-1) — partial; Phase 3 (ipd-3-1) — partial; Phase 5 (ipd-5-1) — partial | Four help tabs authored against `docs` voice register (behaviour/concept, not exact labels); verified in-browser at rendered, unescaped HTML level on Sections list and Google Maps settings; escaping/rendering path confirmed correct end-to-end. Phase 3 (ipd-3-1) added five editor tips in the `onboarding`/`support`/`handover` voice register (behaviours/concepts, not exact labels), verified in-browser at rendered, unescaped HTML level on a configured post-edit screen. Phase 5 (ipd-5-1) added the Help & Resources hub, a new descriptive-prose surface in the `docs` register: an orienting intro paragraph, three group headings (Defining sections / Reference / Editing), and 11 concept/topic-oriented link labels (e.g. "The Config Editor admin UI", "Editing field values and conditional visibility") that describe behaviours and concepts rather than exact React UI labels — all rendered live in-browser on the free site with resolving links; the shared five editor tips (unchanged `onboarding`/`support` register) render identically via `DocsHelpTabs::editorTips()` | Help prose describing behaviours (not exact labels) rendered correctly unescaped; A3 holds for Phase 2's four tabs — stays Pending, not overclaimed to full MetaBox/hub/premium lifecycle. Phase 3: nine help-tab instances now span two voice registers (`docs` + `onboarding`/`support`/`handover`), behaviours (not exact labels) holding in all cases — stays Pending, not overclaimed to premium/hub lifecycle. Phase 5: the hub adds a further descriptive-prose surface whose intro, group headings, and 11 link labels track concepts/behaviours (not exact React labels) — the drift-resistance A3 tracks, holding again here — stays Pending, NOT overclaimed to Confirmed because no post-docs-rewrite or post-React-UI-change drift event has yet exercised the assumption |
| A4 | Premium needs no new guard; bumping `SEK_PRO_REQUIRES_SEK_VERSION` behind the existing priority-10/20 gate is sufficient for `sek_docs_url()` | Assumed (high confidence) | Pending | Phase 1 (ipd-1-1) — partial; Phase 4 (ipd-4-1) — partial | `SEK_PRO_REQUIRES_SEK_VERSION` bump confirmed (`section-editor-kit-pro.php`); no new guard code added; both PHPUnit suites green. Phase 4 (ipd-4-1) is the first phase where premium code actually consumes the free substrate: the premium help tabs call `\sek_docs_url()` and `\SEK\DocsLinks::x()` fully-qualified with no new existence guard, relying solely on the existing `plugins_loaded` priority-10/20 version-compat gate (`SEK_PRO_REQUIRES_SEK_VERSION` = `1.1.0`); premium tabs render live on the premium site with resolving substrate-built links, both PHPUnit suites green | Version-gate pattern confirmed sufficient for infrastructure; live self-deactivation proof deferred to the agent-browser gate (spec testing strategy) — stays Pending (plumbing proven, live interaction truth-test deferred). Phase 4: premium-consumption of the free `sek_docs_url()` / `\SEK\DocsLinks` substrate now proven live (matched-version happy path, links resolve in-browser) — stays Pending, NOT overclaimed to Confirmed, because the self-deactivation half (new premium against pre-helper free) is still not exercised by this task |
| A5 | The MetaBox help tab is acceptable editor-facing discoverability under the no-React boundary | Assumed (medium confidence) | Pending | Phase 3 (ipd-3-1) — partial; Phase 5 (ipd-5-1) — partial | Editor tips tab renders gated on `hasConfig()` && `base === 'post'`; five curated tips render unescaped with resolvable `Full guide →` links via `sek_docs_url(DocsLinks::x())`; three-way PHPUnit gate green (positive on a configured post-edit screen + non-configured post-type negative via a no-`main.yaml` temp theme + non-post-base negative); one confirmatory browser screenshot on `post-new.php?post_type=page`. Phase 5 (ipd-5-1) adds a second editor-tips surface: the Help & Resources hub, a front-door submenu page under the visible Config Editor menu, reuses the same five-tip array via the shared `DocsHelpTabs::editorTips()` static method, renders all five tips with identical markup to the MetaBox tab, and renders live in-browser with resolvable links | Positive render branch proven live (browser) and in PHPUnit; the absent branch is proven only in PHPUnit (unreachable live on the shipped `main.yaml`-catch-all themes). Phase 5 adds a second discovery path to the same five tips, more discoverable (visible admin menu vs. MetaBox dropdown). Two surfaces now surface the same curated tips via one shared source, proving editor-discoverability is not a blocker under the no-React boundary — stays Pending (two discovery surfaces operational, mechanism proven multi-surface, but no direct editor user feedback on acceptability as discovery vehicles yet) |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

Phases 2 through 5 additionally depend on the docs-voice-remediation spec completing (a cross-spec dependency, recorded so the plan honours the "run that first" ordering). Phase 1 is deliberately carved to be unblocked, since the doc-link substrate is indifferent to docs-site content.

Planning complete 2026-09-18 (`project-plan.md`). The cross-spec dependency `docs-voice-remediation` is now closed (commit `15b98c3e`), so phases 2-5 are unblocked. Six tasks: ipd-1-1; ipd-2-1, ipd-2-2; ipd-3-1; ipd-4-1; ipd-5-1.

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Doc-link substrate | `SEK_DOCS_BASE_URL` constant + `sek_docs_url()` helper + `sek_docs_url` filter + `DocsLinks` registry class + `SEK_PRO_REQUIRES_SEK_VERSION` bump (with `SEK_VERSION` `1.0.0` → `1.1.0`). General PHP; lightweight eval; independent of docs rewrite | planned | - | project-plan.md |
| 2 | Free admin help tabs + inline links | Help tabs on Sections, Content Types, Config Edit, Google Maps; inline "Learn more" on the empty-state panel and Settings description. `docs` voice register; browser Help-dropdown spot-check | planned | 1 (docs-voice-remediation satisfied) | project-plan.md |
| 3 | Editor MetaBox help tab | Content-editor tips on SEK-configured post-edit screens, gated via `hasConfig()`. `onboarding`/`support`/`handover` voice register | planned | 1 (docs-voice-remediation satisfied) | project-plan.md |
| 4 | Premium admin help tabs | Section Usage, Mass Migration, Global Sections list + edit (latter two only when `global.yaml` valid) | planned | 1 (docs-voice-remediation satisfied) | project-plan.md |
| 5 | Help & Resources hub | New front-door submenu under `sek-config`: link-outs + editor tips list | planned | 1 (docs-voice-remediation satisfied) | project-plan.md |

## Requirements

The substrate (phase 1) provides three things. A `SEK_DOCS_BASE_URL` constant, defined beside `SEK_VERSION` in the free plugin entry, defaulting to `http://localhost:4321/` for local development testing against the Astro dev server. A `sek_docs_url($path)` helper in `includes/helpers.php`, `function_exists`-wrapped, that joins the base URL and the given path and passes the result through a `sek_docs_url` filter so a self-hosting or enterprise site can repoint docs. And a namespaced `\SEK\DocsLinks` static class whose methods return path strings (for example `DocsLinks::sekYml()` returning `defining-sections/sek-yml`, or `DocsLinks::fieldTypeAnchor($type)` returning `reference/field-types-catalogue/#{type}`), consumed by both plugins through `sek_docs_url()`. Premium's use requires the `SEK_PRO_REQUIRES_SEK_VERSION` bump only.

The content phases attach orientation to each surface. Every admin screen listed in the phase table gets a WordPress Help tab that orients in one short paragraph and links onward to the correct docs page with a "Full guide →" affordance. The content editor gets a tips help tab on the post-edit screen, present only on post types that have a SEK config (gated via `MetaBox::hasConfig()`), carrying a short curated set of editor tips drawn from the `editing/*` docs (saving a section half-finished, recovering Inactive Fields, undo/redo, source view, the section clipboard) rather than an exhaustive manual. Inline "Learn more" links attach to the two PHP-rendered surfaces only (the empty-state panel and the Settings section description). A new "Help & Resources" hub submenu provides a front-door landing page of link-outs plus the editor tips list.

All help copy obeys the SEK voice: the surface-to-register map assigns the `docs` register to the developer-facing config screens, and the `onboarding`/`support`/`handover` registers to the editor MetaBox surface. The brand's hard bans apply to all new strings (no "component", "block", "solution", "easy", "simple", "powerful", "seamless", "effortless" as claims; no em dashes). New strings follow the `Strings.php` static-method + `__()` convention, each in its own plugin's text domain.

## Architecture Overview

The design is a set of doorways: each surface orients and points onward, and no in-plugin surface tries to be reference material. The unit test for any paragraph is whether it does more than orient-and-point; if it does, it belongs on the docs-site behind a link.

The substrate lives in the free plugin. The `SEK_DOCS_BASE_URL` constant sits beside `SEK_VERSION` in `section-editor-kit.php`. The `sek_docs_url()` helper goes in `includes/helpers.php`, `function_exists`-wrapped exactly like `sek_text`, applying a `sek_docs_url` filter inside its body. The `\SEK\DocsLinks` static class is the single registry of path strings, mirroring the `Strings.php` static-method convention so contributors meet a familiar shape and so a post-rewrite slug rename is a one-method edit. This substrate is reusable infrastructure beyond these five surfaces: admin notices, validation errors, and future features can all deep-link through the same helper with the same one-place-to-change guarantee.

Premium consumes the helper and registry directly, behind the existing cross-plugin version gate. We bump `SEK_PRO_REQUIRES_SEK_VERSION` to the free version that introduces the helper and mirror, rather than consolidate, the deliberately-duplicated `version_compare` predicate.

Each plugin owns a help-tab registrar. The robust attach pattern is to capture the hook suffix returned by `add_submenu_page`/`add_menu_page` and hook `load-{suffix}`, then call `get_current_screen()->add_help_tab()` in that callback, rather than string-matching `screen->id`. The hidden edit pages use `load-admin_page_sek-config-edit` and `load-admin_page_sek-global-sections-edit`. The MetaBox path has no fixed suffix; it hooks `current_screen` (or `add_meta_boxes`) and gates on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)`. Help copy is wrapped in each plugin's own `Strings` class and text domain.

Inline links extend the two PHP echo sites: the empty-state panel intro paragraph in `AdminPages.php` and the Settings section description in `Settings.php`. They are built as anchors with `esc_url()` on the href and `esc_html()` on the label at the output site, not by wrapping the whole markup in `esc_html()`.

The hub is a new `add_submenu_page` under `sek-config` in the free plugin, rendering a static PHP link-out page plus the editor tips list.

Alternatives considered and rejected: an associative-array registry (chose a static class for convention parity with `Strings.php`); inline "Learn more" links inside the config-editor field descriptions (React-rendered, would violate the no-React boundary); a "?" affordance inside the React editor toolbar for better editor discoverability (violates no-React; the MetaBox help tab is accepted instead, with the discoverability limitation recorded as A5); and a dormant-links-until-domain mechanism (over-engineering, since the constant is swapped once before publish).

This feature does not consume section data, so the recursive-descent contract does not apply. The only section-shaped touch is `MetaBox::hasConfig()`, which is an existing gate we reuse rather than a new tree walk.

## Data Models

`SEK_DOCS_BASE_URL`: a string constant, the scheme-and-host (plus trailing slash) prefix for all docs links. Single source of truth for the domain. Default `http://localhost:4321/`.

`sek_docs_url($path): string`: joins the base URL and a registry-supplied path, runs the result through the `sek_docs_url` filter, and returns an absolute URL. The single source of truth for how a path becomes a URL.

`\SEK\DocsLinks`: a static class of path-returning methods, one per docs target the plugin links to, plus `fieldTypeAnchor($type)` for schema-stable field anchors. Path strings only, no domain. The single source of truth for which docs page a given surface points at.

Surface-to-voice-register map (an authoring artefact carried in this spec and the content-phase task briefs): developer-facing config screens use the `docs` register; the editor MetaBox surface uses the `onboarding`/`support`/`handover` registers; the hub is mixed-orientation. This map is what the content author reads to pick tone per screen and what the evaluator checks against.

## Testing Strategy

PHPUnit runs across both suites unconditionally (per the `premium-suite-default-test` lesson): the helper returns the expected absolute URL and honours the `sek_docs_url` filter; `DocsLinks` methods return the expected slugs; help tabs register on the correct screens; and the `SEK_PRO_REQUIRES_SEK_VERSION` bump is present.

agent-browser is the live-render gate (per the recorded agent-browser patterns: `snapshot -i` first, absolute screenshot paths, `agent-browser close` before restart). It opens each admin screen's Help dropdown and verifies the tab title, the orienting paragraph, and a resolving "Full guide →" link; verifies the editor tips tab appears on a SEK-configured post type and is absent on a non-SEK one; and verifies the two inline links and the hub page.

A voice gate runs as an evaluator confirmatory grep over new help strings for the banned words (component, block, solution, easy, simple, powerful, seamless, effortless) and for em dashes, plus a check that each new string uses its plugin's correct text domain.

Explicitly, no bundle rebuild is performed and `dist/` must be unchanged; a diff check on `dist/` is part of the gate. The free-versus-premium version guard is manually reality-tested: new premium against pre-helper free self-deactivates with the existing version-guard notice; matched versions work.

## Acceptance Criteria

Every listed admin screen shows a Help tab that orients in one short paragraph and links onward to the correct docs page. The content editor sees a tips tab only on SEK-configured post-edit screens. Every doc link routes through `sek_docs_url()` with zero hardcoded docs URLs (greppable: the domain literal appears only at the constant). The base URL is changeable in exactly one place, and each slug in exactly one `DocsLinks` method. The empty-state and Settings inline links resolve. The hub submenu exists with link-outs and the editor tips list. New strings pass the voice-bans grep and use the correct per-plugin text domain. Both PHPUnit suites are green. `dist/` is unchanged (no React or bundle changes). New premium against pre-helper free self-deactivates with the existing version-guard notice.

## Review Triggers

- After the docs-voice rewrite completes and before any content phase (2-5) closes: re-verify every `DocsLinks` slug against `docs-site/astro.config.mjs`.
- Before plugin publish: swap `SEK_DOCS_BASE_URL` from the `http://localhost:4321/` placeholder to the real purchased domain.
- After first implementation (reality-test assumptions).
- When 3+ tasks deviate from plan.
- Full-spec review at completion.
- User request.

## Closure Disposition

The spec closed on 2026-09-22 following `ipd-review-full`'s **APPROVE** verdict (see `reviews/full-spec-review.md`, whose Appendix A — "Spec Closure & Deferred Review-Trigger Disposition" — is the authoritative source for everything transcribed below). All nine Acceptance Criteria were re-affirmed MET at closure: every listed admin screen shows an orienting Help tab; the editor tips tab appears only on SEK-configured post-edit screens; every doc link routes through `sek_docs_url()` with a free-plugin hardcoded-URL sweep returning exactly one legitimate hit (the `SEK_DOCS_BASE_URL` definition itself) and the premium plugin returning zero hits; the base URL is changeable in one place and each slug lives in exactly one `DocsLinks` method; the empty-state, Settings, and hub links all resolve; new strings pass the voice-ban sweep; both PHPUnit suites are green (free 594 tests/1905 assertions/1 skipped; premium 281 tests/1382 assertions); and `dist/` is unchanged (byte-identical — no React or bundle changes).

**Assumption Validation Log closure disposition.** All five AVL rows (A1-A5) close **Pending-by-design**: each mechanism is architected and proven operational across the surfaces that consume it, but none has yet been exercised by the lived event that would justify flipping it to Confirmed.

- **A1** (registry centralisation absorbs renames) — the `DocsLinks` single-file centralisation is proven: five surfaces (free admin tabs, inline links, editor MetaBox tips, premium admin tabs, the hub) all consume it identically. What has not happened is a post-rewrite *slug rename* actually exercising the one-place-to-fix path — the mechanism is ready, not yet battle-tested.
- **A2** (docs-voice rewrite reorganises voice, not the page set; IA stays stable) — untouched by implementation; no docs-site page-set reorganisation event has occurred, so this row correctly carries no partial evidence at all.
- **A3** (help prose describing behaviours, not exact labels, won't drift) — the drift-resistant, behaviour-not-label prose convention holds across four admin tabs, five editor tips, and the hub, all verified rendered. What has not happened is a React-UI-drift event testing whether the prose actually survives a UI change.
- **A4** (version bump suffices; no new premium guard needed) — the version-gate mechanism is proven for the matched-version happy path (premium tabs render live with resolving substrate links) and the enabling code is present and unit-asserted (`SEK_VERSION`/`SEK_PRO_REQUIRES_SEK_VERSION` both `1.1.0`, duplicate-by-design `version_compare` gate intact, `VersionGateTest` green). What has not happened is a live self-deactivation exercise of new-premium-against-pre-helper-free — that half of the Testing Strategy's acceptance criterion is deliberately deferred to manual reality-testing, not automated.
- **A5** (the MetaBox tips tab is acceptable editor-facing discoverability) — two discovery surfaces (the MetaBox tab and the hub) now surface the same five curated tips through one shared source, proving the mechanism operates multi-surface. What has not happened is real editor-user feedback on whether this discoverability is actually acceptable in practice.

No row is overclaimed to Confirmed on mechanism alone; each stays Pending until its named lived event occurs.

**Open pre-publish review trigger.** `SEK_DOCS_BASE_URL` is still `http://localhost:4321/` — the local Astro dev server placeholder (`section-editor-kit.php:29`) — not yet the real purchased domain (which has not been bought). Swapping it is a deliberate, explicit pre-publish review trigger that remains **open** at closure and must be honoured before the plugin ships. This is the single load-bearing carry-forward for any future reader of this spec: the domain literal is correct by design as the one-place-to-change value, but it is still pointing at a local dev server, not production.
