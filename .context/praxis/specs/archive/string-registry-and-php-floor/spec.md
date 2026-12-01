# Feature: String & Value Registry Reshape + PHP 8.2 Floor

## Problem Statement

The plugin centralizes user-facing strings in a `Strings` class using one `public static function` per string, each body a single `return __('literal', 'section-editor-kit')`. A second registry, `DocsLinks`, copies that exact shape for non-translatable docs-site path slugs. The triggering discomfort was that individual strings live as *functions* — a heavyweight container for what is really data — producing a 779-line free class (108 methods) plus a 228-line pro class (28 methods) and a 135-line `DocsLinks` (15 methods) that read as a textbook "Large Class" smell. Research confirmed a related, documented i18n pitfall the original design also carries: naming a container after its *content* couples the identifier to the wording, so a copy change tempts a rippling rename. This spec reshapes both registries from methods-as-containers into keyed arrays retrieved through a single strict getter, with role-based key naming, while preserving translation correctness exactly.

Riding alongside — trigger-linked but mechanically independent — is a latent compatibility bug the research surfaced: the shipped code already uses PHP 8.0 language features (constructor promotion, `match`, union return types) while declaring **no** `Requires PHP` header, so a site on PHP 7.4 can activate the plugin and fatal. `composer.json` already pins `>=8.2` but composer constraints gate Composer installs only, not the normal WordPress zip/admin install. Declaring the floor in the plugin headers closes that gap gracefully.

The two halves share only the research that surfaced them; neither depends on the other. The reshape needs nothing beyond PHP 5-era syntax, and the floor is a must-do regardless of any registry work.

## Epistemic Humility

### What We Know (HIGH confidence)

- The array-plus-closure retrieval shape is `wp i18n make-pot` extraction-safe, including `_n()` plurals (which produce a correct `msgid`/`msgid_plural` pair) and `esc_html__`/`esc_attr__` wrappers. Proven by two smoke-tests run in the real `sek_premium_php_cli` container (WP-CLI 2.12.0), not by reasoning alone. See the companion research note.
- Lazy evaluation of `__()` is mandatory and, since WordPress 6.7, actively enforced by a `_doing_it_wrong` notice that fires when a text domain loads before `init`. A file-load-time array constant of `__()` pairs would both trip that notice and return untranslated text. The array must therefore be built at call time (returned from a method), which is exactly why the original method-per-string design deferred.
- The new `Requires PHP: 8.2` header and the pro plugin's existing runtime version gate (against free `SEK_VERSION >= 1.1.0`) are orthogonal on every axis — one enforced by WP core at activation before any plugin code runs, the other at `plugins_loaded` runtime — and cannot conflict or double-gate. A user only ever sees one gate's message at a time.
- Counts, verified against live source on 2026-09-22: 136 translatable strings (108 free, 28 pro); 15 `DocsLinks` entries; roughly 208 `Strings::` call sites (~179 code, ~29 test) and ~59 real `DocsLinks::` call sites plus 11 docblock references living *inside* `Strings.php`. Zero registry call sites in Blade templates; zero dynamic dispatch (`__callStatic`, variable method names) anywhere.
- Silent-empty on an unknown key is a real blank-UI hazard: 93 call sites feed string results straight into escaped echo (86× `esc_html`, 4× `esc_attr`, 3× `esc_js`). The strict getter must fail loudly.
- No `.pot`, `.po`, `.mo`, `languages/` directory, or make-pot script exists in either plugin today. The only make-pot precedent in the repo is the Sage theme.
- Of the 136 strings, most are plain `return __('literal', DOMAIN)` constants; the exceptions that must remain callable are the parameterized `sprintf(__())` methods (17 free + 1 pro `versionGuardNotice`) and the 2 `_n()` plural methods (free demo-content counts).

### What We're Assuming (MEDIUM confidence)

- Per-domain grouping namespaces the role-based keys well enough that renames introduce no collision the grouping cannot resolve.
- Targeted render/output coverage of the permission/notice/error message family (the only surface family with zero output-text coverage today) is proportionate protection, rather than needing broader coverage across all call sites.
- The single strict getter serves both a non-translatable path registry and a translatable string registry without ergonomic friction.
- Reconciling the stale free `Version: 1.0.0` header against the `SEK_VERSION = '1.1.0'` constant has no downstream consumer we have not seen.

### What We Don't Know (Questions to resolve)

- Whether a make-pot run over the *real* 136-string codebase comes back clean, or surfaces audit warnings (missing translator comments, ambiguous `_x` contexts, plural-form edge cases) that the synthetic probes could not reveal.
- The final role-key names for each string — an implementation detail governed by the naming-convention artefact, settled during create-tasks/implementation, not now.
- Whether the pro plugin's missing `phpunit.xml` masks other suite-wiring gaps beyond the known reliance on the free harness.

### How We'll Learn

- Phase 2 runs make-pot against the real code to establish the `.pot` baseline before anything is touched — surfacing any real-codebase extraction warnings at the earliest, cheapest point.
- Every reshape phase gates on a byte-identical `.pot` diff (proves no literal was mangled, dropped, or pulled out of a `__()`) plus a full run of *both* PHPUnit suites (proves values still reach their surfaces).
- Review triggers fire after Phase 3 (first reshape — reality-test the pattern on the small no-i18n case) and if 3+ tasks deviate.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Array+closure shape is make-pot extraction-safe, incl. `_n()` plurals | Assumed (high) | Confirmed | 2026-09-22 (spec time) | Two container smoke-tests via `wp i18n make-pot` | Passed; plural pair extracted, variable-arg trap correctly skipped |
| A2 | Lazy eval required; file-load `__()` array constant is the trap | Assumed (high) | Confirmed | 2026-09-22 (spec time) | WP 6.7 dev-note research + negative-control probe | Confirmed; 6.7 `_doing_it_wrong` enforces it |
| A3 | New `Requires PHP` header does not double-gate the pro version guard | Assumed (medium) | Confirmed | 2026-09-22 (spec time) | Codebase gate audit + `validate_plugin_requirements()` docs | Orthogonal; no conflict |
| A4 | Per-domain grouping resolves all role-name collisions | Assumed (medium) | Confirmed | Phase 4 (srf-4-1, srf-4-2, srf-4-3) + srf-4-review closure | All 108 free `Strings` methods migrated with role-based renaming across three slices (49 + 11 + 48); srf-4-review independently re-ran global key-uniqueness via `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" Strings.php \| sort \| uniq -d` (empty) and distinct-key count (`sort -u \| wc -l` = 108 == 108 ledger rows); role-not-wording spot-check across 8 sampled keys passed; full ledger recorded in rename-ledger-free.md (108 rows). | Confirmed. Flat role-key uniqueness holds at the full 108-key scale with no cross-group collision and no off-convention disambiguation forced. Read against the mechanical reality (flat `array_merge`, group-unqualified `get()`), A4's premise is precisely "role-naming produced globally-unique keys with no unresolved collision" — Confirmed (not Refined; no collision forced an exception). srf-4-review is the certification boundary the srf-4-3 documentation step deferred to; Appendix A of review-result-1 is the record. The naming-convention artefact's rule 2 was amended (group-local → global uniqueness) in the srf-4-review review-fix to match this mechanical reality before Phase 5 mirrors the pattern. |
| A5 | Targeted render coverage (message family) is proportionate | Assumed (medium) | Confirmed | Phase 4 (srf-4-1, srf-4-2) + srf-review-full closure | Permission/capability/security/error message coverage from srf-4-1 (composed-output assertions on `permissionDeniedForPageAccess`, nonce/privilege exceptions via `expectExceptionMessage()`); extended in srf-4-2 with 6 new composed-output-text assertions for surfaces lacking prior coverage — `invalidJsonData`, `missingConfigData`, `configFileAlreadyExists`, `configSavedSuccessfully` (ConfigFormHandlerTest), `yoastVersionNotice` (AssetLoaderTest), `duplicateSectionHandle` (ConfigLoaderTest). Total surfaces with literal-text regression coverage: 11/136 Strings entries. srf-review-full performed the closing proportionate-coverage audit (23 `Strings::get(` references across the four message-family test files at HEAD, spanning composed-output and name-coupled assertions). | Confirmed. The ~11 targeted composed-output assertions cover the one surface family the spec named as the coverage gap — permission/capability/security/error/notice, the 93 escaped-echo blank-UI hazard — not an arbitrary subset. Proportionate for the family because two backstops protect the remaining ~125 surfaces: (a) the strict getter's loud-on-missing behaviour (a mis-keyed lookup throws under `WP_DEBUG`, otherwise logs and returns the key itself as a visible sentinel — never blank), and (b) the `.pot` msgid-set net-zero across both domains (byte-level proof no literal was changed, dropped, or mangled). Broader per-call-site output-text coverage would be disproportionate given these backstops. Confirmed (not Refined — the targeted approach held as assumed; no exception was forced). The phase reviews deliberately deferred A5's final disposition to the full-spec review (srf-4-review left it Pending for the Phase 6 coverage build + full-spec review; srf-6-review reinforced but declined to flip it); srf-review-full is the certification boundary. The residual getter-internal branch note (the `WP_DEBUG`-false non-throwing arm) is a getter-coverage item tracked separately and does not reopen A5. |
| A6 | Real-codebase make-pot run is clean | Assumed (medium) | Refined | Phase 2 (srf-2-2) | Diagnostic make-pot run against real source with and without --skip-audit; msgid counts match spec inventory exactly; audit warnings surfaced but are non-blocking i18n polish opportunities | Real-codebase audit surfaced 23 non-blocking warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment). Extraction correctness confirmed: msgid population matches spec exactly (108 free, 28 pro), plural pairs correctly extracted. Warnings document i18n polish opportunities (adding translators: comments, positional placeholders) for Phase 4/5/6 consideration, but do not indicate extraction failure. Assumption refined: audit run is non-blocking with documented polish opportunities, not silent-clean. |

## Implementation Phases

**Planning status:** `project-plan.md` created 2026-09-22 — all six phases broken into ~10 sequential tasks with complexity estimates, template/context-file suggestions, and lesson prescriptions. Ready for `create-tasks`.

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Compatibility floor | Declare `Requires PHP: 8.2` + `Requires at least: 6.7` in both plugin main-file headers; add net-new `readme.txt` (with `Stable tag`) for both free and pro; reconcile the stale free `Version` header against `SEK_VERSION`. Independent must-fix closing the latent "7.4 activates → fatal" gap (general PHP/config; full-suite eval to confirm the activation path still works) | pending | - | - |
| 2 | i18n safety-net + getter scaffolding | Add a make-pot script; generate and commit the first `.pot` baseline for both plugins from current code; author the role-based naming-convention doc; build the shared variadic strict-getter utility (loud on unknown key) that Phases 3–5 consume (config + doc authoring + PHP util; lightweight eval, but make-pot must run clean against the real code) | pending | - | - |
| 3 | `DocsLinks` → keyed array | Convert the non-i18n path registry to the keyed-array + strict-getter shape (`fieldTypeAnchor` becomes a closure entry); update every real call site, the 11 docblock references inside `Strings.php`, and `DocsLinksTest`. Pattern-setter for the larger reshape (refactor with old-approach removal; full-suite eval) | pending | 2 | - |
| 4 | `Strings` reshape — free | Convert the free plugin's strings to per-domain grouped array methods (constants as literals, the parameterized/plural minority as closures), role-based rename with a rename ledger, rewrite every code and test call site; gate on byte-identical `.pot` diff + value guards (large refactor; full-suite eval + `.pot`-diff guard) | pending | 3 | - |
| 5 | `Strings` reshape — pro | Same transformation for the pro plugin (`section-editor-kit-pro` domain), including the `versionGuardNotice` closure; gate on pro `.pot` diff + pro suite (refactor; full-suite eval) | pending | 4 | - |
| 6 | Harden + verify | Add targeted render/output coverage for the permission/notice/error message family; ensure the default test gate runs *both* PHPUnit suites (pro has no `phpunit.xml`); add a `.pot` freshness check (generate-and-diff invariant) so drift is caught going forward (testing + config; full-suite eval) | pending | 5 | - |

## Requirements

Both plugins move together on every change (free and pro). All work preserves translation correctness byte-for-byte: no user-facing literal changes wording as a result of the reshape.

The compatibility floor declares `Requires PHP: 8.2` and `Requires at least: 6.7` in both plugin headers, introduces `readme.txt` for both plugins with a coherent `Stable tag`, and reconciles the free plugin's stale `Version: 1.0.0` header so header, `SEK_VERSION` constant, and readme agree. The pro plugin's custom `SEK requires at least` / `SEK tested up to` headers are non-core and documentary; the new core headers sit alongside them with a clarifying comment so the two header families are not conflated.

Both registries expose a single variadic strict getter as their retrieval surface — `Strings::get('key', ...$args)` and `DocsLinks::get('key', ...$args)` — that returns the stored literal for constant entries and invokes the stored closure with the supplied arguments for parameterized/plural entries. The getter throws under `WP_DEBUG` and logs otherwise on an unknown key; it never returns silent-empty. The class names `Strings` and `DocsLinks` are retained.

`Strings` groups its entries into per-domain array methods (mirroring the existing banner grouping by consuming class/surface). Keys are flat camelCase role names *within* each group — named by the slot/intent the string fills, never by its wording — governed by the naming-convention artefact. Constant strings are stored as `'roleKey' => __('literal', DOMAIN)` literals; the parameterized `sprintf(__())` and `_n()` plural entries are stored as closures whose bodies keep the gettext literal inline. The array is always built inside a method (never a `const`/static default — closures are not constant expressions, and the constant entries must stay lazy), so evaluation defers past `init`.

`DocsLinks` takes the same array + strict-getter shape but keeps its existing role-ish keys (a container swap, not a semantic rename), with `fieldTypeAnchor` stored as a closure entry.

## Architecture Overview

The reshape is one transformation applied at two scales: method-per-value becomes a keyed array behind a strict getter. `DocsLinks` (15 entries, no i18n) is the pattern-setter; `Strings` (136 entries, i18n-constrained) applies the same shape with per-domain grouping and role-based keys.

The load-bearing i18n constraints, both proven at spec time: `wp i18n make-pot` extracts a literal only when it sits directly inside a gettext call (`__`, `_n`, `esc_html__`, …) carrying the correct text domain, and this holds equally inside array literals and inside closure bodies; and translation calls must not evaluate before `init` (WP 6.7 enforces this), so the array is returned from a method rather than stored as a file-load constant. Closure bodies are doubly deferred and cannot trip the early-load notice at all. The forbidden pattern, and the one thing the spec explicitly prohibits, is storing bare literals in an array and wrapping them in a later loop (`foreach ($labels as $l) __($l, …)`) — that silently produces zero extractable strings.

The strict getter is a shared utility (a trait or base consumed by both registry classes) so the lookup + closure-resolution + loud-on-missing behaviour is written once. Role-based renaming is invisible to translators because `.po`/`.mo` catalogs key on the source literal plus text domain, not on the PHP identifier — so keys can be renamed freely without touching a single translation file.

This feature does not consume section data, so the recursive-descent contract does not apply. It is a leaf-level refactor of two registries plus a header/readme change; its correctness surface is the call-site rewrite and the translation-extraction pipeline, not the config tree.

## Data Models

Two registries, each a map from a stable role-based key to either a translated/constant string literal or a closure that computes one from arguments.

`Strings` (per plugin, per text domain — `section-editor-kit` for free, `section-editor-kit-pro` for pro): entries grouped into per-domain array methods that mirror the existing banner groups (admin pages, capability/security messages, list tables, settings, demo content, help tabs, etc.). Constant entries are `string`; parameterized entries (the `sprintf(__())` family) and plural entries (the `_n()` family) are `Closure` values resolved with call-site arguments. The array value type is therefore `array<string, string|Closure>`; the getter always returns `string`.

`DocsLinks` (free plugin only; pro consumes the free registry): a flat map of 15 keys to non-translatable path-slug strings, with `fieldTypeAnchor` a `Closure(string $type): string` that concatenates the anchor onto the catalogue path.

The rename ledger — old method name → new role-key, per plugin — is a working artefact produced during Phases 4–5 that drives the mechanical call-site and name-coupled-test updates and serves as the audit trail for the renaming.

## Testing Strategy

Two guards protect the reshape against two distinct failure modes, complemented by the strict getter as a runtime third layer.

The `.pot` before/after diff is the extraction-integrity guard: generate the baseline from current code in Phase 2, and after each reshape regenerate and diff — the extracted msgid set must be identical, because the reshape relocates literals (churning their `#:` source-location references, which make-pot emits) but never changes one. (Regenerating over *unchanged* code is byte-identical modulo the pinned `POT-Creation-Date` header — the idempotence invariant the Phase 6 `check-pot` freshness guard enforces; the *cross-reshape* comparison keys on the msgid/msgid_plural set precisely because the relocated literals legitimately churn the `#:` lines.) This guard is rename-agnostic (it keys on the literal, not our identifier), so it survives role-based renaming untouched and catches any literal that got mangled, dropped, or pulled out of its gettext call.

The value/render tests are the right-string-right-place guard, catching the failure the `.pot` diff cannot see — a call site wired to the wrong (but still valid) key. Existing coverage is reused where it exists: `DocsLinksTest` pins all 15 slug values by byte; `ConfigFileManagerTest` pins the composed error-prefix literals; both `DocsHelpTabsTest` files, `SettingsTest`, and a few `AdminPagesTest` literal assertions tie specific entries to rendered surfaces. Name-coupled tests (those that write `Strings::oldMethod()` / `DocsLinks::oldMethod()`) are updated mechanically from the rename ledger; literal-text render assertions survive untouched. Phase 6 adds targeted new output-text coverage for the permission/notice/error message family, which has none today.

The default test gate must run *both* PHPUnit suites unconditionally; the pro plugin has no `phpunit.xml` of its own and relies on the free harness, so Phase 6 ensures both suites are covered. `type-check`/`lint`/`build` and full suites must be green at every phase boundary — a red gate fails the task regardless of whether it is classified as pre-existing.

No browser testing is warranted: the change is a PHP-layer refactor with no new user-facing UI flow, and the surfaces it touches render server-side and are covered by the PHPUnit render assertions above. The one non-automatable check — that `Requires PHP` gracefully blocks activation on an out-of-floor runtime — is reasoned from `validate_plugin_requirements()` semantics rather than exercised, since local PHP-version-gating is impractical to drive.

## Acceptance Criteria

- Both plugin headers declare `Requires PHP: 8.2` and `Requires at least: 6.7`; both plugins have a `readme.txt` with a coherent `Stable tag`; the free `Version` header agrees with `SEK_VERSION` and the readme.
- Every entry in both registries is retrieved through the single strict getter; no `public static function`-per-string remains; the class names `Strings` and `DocsLinks` are retained.
- The strict getter throws under `WP_DEBUG` (and logs otherwise) on an unknown key; no call path can return silent-empty.
- Every `Strings` key is a role-based name governed by the naming-convention artefact; every rename is recorded in the rename ledger; `DocsLinks` keeps its existing keys.
- The `.pot` generated after the full reshape has an msgid/msgid_plural set identical to the Phase 2 baseline for each plugin's domain (the reshape relocates literals, so `#:` source-location lines legitimately churn; the extracted msgid set is the net-zero signal). Regenerating over unchanged code remains byte-identical modulo the pinned `POT-Creation-Date` header — the idempotence invariant the `check-pot` freshness guard enforces.
- The forbidden bare-literal-wrapped-in-a-loop pattern appears nowhere; every gettext literal sits directly inside its `__`/`_n`/`esc_*__` call.
- Both PHPUnit suites run under the default test gate and pass; targeted output-text coverage exists for the permission/notice/error message family; a `.pot` freshness check guards against future drift.

## Review Triggers

- After Phase 3 (first reshape completed — reality-test the array+getter pattern on the small, no-i18n `DocsLinks` case before applying it at scale).
- When 3+ tasks deviate from the plan.
- After each of Phases 4 and 5 (the large free and pro reshapes).
- User request.
