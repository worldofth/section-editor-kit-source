# Implementation Plan: String & Value Registry Reshape + PHP 8.2 Floor

**Spec**: `.context/praxis/specs/string-registry-and-php-floor/spec.md`
**Created**: 2026-09-22
**Complexity**: 4hr (largest single task) across ~10 tasks / 6 phases

## Approach

We reshape two PHP string-registry classes (`SEK\Strings`, `SEK\DocsLinks`, `SEKPro\Strings`) from one-static-method-per-value into keyed arrays retrieved through a single shared strict getter, and independently declare a PHP/WP version floor that closes a latent activation-fatal gap. The transformation is one shape applied at three scales, sequenced smallest-and-safest first.

We're using a **shared trait in `sek-core`** (`SEK\Core\Support\ArrayRegistry`) for the getter because:
- `sek-core` (`packages/sek-core/src/`, namespace `SEK\Core\`) is the package both plugins already depend on (`section-editor-kit/composer.json:20`, `section-editor-kit-pro/composer.json:10`) and consume across the namespace boundary (`SEK\Core\Contracts\ExtensionRegistry` is used by pro's Bootstrap). It is the only place a trait can live that both `SEK\Strings` and `SEKPro\Strings` can `use` without one plugin reaching into the other's autoloader.
- A trait with an abstract `entries()` supplier keeps the lookup + closure-resolution + loud-on-missing logic written once, and lets each registry class own only its data.

We're using **arrays with closures for the parameterized/plural minority** (proven `make-pot`-safe including `_n()` at spec time — see `.context/praxis/research/string-registry-spec-time-verification.md`) because a single variadic getter `Strings::get('key', ...$args)` then serves constants and computed strings through one uniform call form, and the strict getter guards every key including the parameterized ones.

We build the array **inside a method (never a `const`/static default)** because closures are not constant expressions in PHP, and because a file-load-time `__()` array constant trips WP 6.7's `_doing_it_wrong` early-translation notice and returns untranslated text. Returning the array from a method defers evaluation past `init`.

### Alternatives Considered

- **Backed enums (research's original DECIDED item for `DocsLinks`)**: Rejected by the user in favour of arrays-both — enums can't hold translatable strings anyway (so `Strings` is forced to arrays), and copying the array shape to `DocsLinks` gives one mental model at the cost of compile-time key safety, which the loud getter mitigates.
- **Keeping parameterized strings as separate named functions (a hybrid)**: Rejected — closures-in-array keep every call site on the one `get(...)` form and fold the strict-getter safety net over the parameterized minority too.
- **Memoizing `entries()`**: Deliberately avoided for locale-switch correctness (a memo would freeze translated bytes at first call; `switch_to_locale()` mid-request would then serve stale strings). Per-call rebuild of small arrays is negligible for admin-page render paths.
- **Adding a `phpunit.xml` to the pro plugin**: Unnecessary — `make test` (Makefile:101-117) already runs the pro suite via the free plugin's phpunit binary with `WP_TESTS_LOAD_SEK_PRO=1` against `../section-editor-kit-pro/tests`.

## Implementation Phases

### Phase 1: Compatibility Floor

**Goal**: Declare the PHP/WP version floor in both plugins and close the latent "PHP 7.4 activates → fatal" gap. Independent of the registry work.
**Complexity**: 1hr
**Dependencies**: None

**Tasks**:
1. **srf-1-1**: Add version-floor headers + `readme.txt` to both plugins; reconcile the stale free `Version` header.
   - Files:
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — add `Requires PHP: 8.2` and `Requires at least: 6.7` header lines after the `Text Domain:` line (line 11); change `Version:     1.0.0` (line 6) → `1.1.0` to agree with `SEK_VERSION` (line 23).
     - `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — add `Requires PHP: 8.2` and `Requires at least: 6.7` after `Text Domain:` (line 11); add a one-line comment distinguishing the core headers from the existing custom `SEK requires at least:` / `SEK tested up to:` headers (lines 13-14) so the two header families aren't conflated.
     - New file `site/web/app/plugins/section-editor-kit/readme.txt` and `site/web/app/plugins/section-editor-kit-pro/readme.txt` — standard WP plugin readme headers with `Stable tag`, `Requires PHP: 8.2`, `Requires at least: 6.7`, `Tested up to:` (current WP), matching each plugin's `Version`.
   - Pattern: WP plugin header block (existing headers at `section-editor-kit.php:2-12`); standard `readme.txt` header format (developer.wordpress.org readme standard — no in-repo precedent exists, this is net-new).
   - Validation: `make test` (both suites; confirms no parse/activation regression). Note `tests/DocsLinksTest.php:116` already asserts `SEK_VERSION === '1.1.0'`, unaffected by the header edit.
   - Generator template: `generator/general.md` — PHP header + text/config edits, no JSX, not a migration.
   - Evaluator template: `evaluator/prompt.md` — single evaluator; runs the PHP suite gate.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — header block + `SEK_VERSION` constant to reconcile.
     - `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — header block + custom SEK headers to sit alongside.
     - `.context/praxis/research/string-and-value-registry-management-research.md` — floor decision rationale (8.2 + graceful gating) and the double-gate resolution.

**Gotchas**:
- The pro plugin's `SEK requires at least:`/`SEK tested up to:` are custom, non-core headers (WP core ignores them); the new `Requires PHP`/`Requires at least` are real core headers. Comment the distinction so a future reader doesn't "consolidate" them.
- `Requires PHP` is enforced by WP core `validate_plugin_requirements()` only from WP 5.2+; on older WP it's informational. Acceptable — a PHP 8.2 site implies a modern stack.

### Phase 2: i18n Safety-Net + Getter Scaffolding

**Goal**: Establish the shared strict getter, the `.pot` baseline + tooling, and the naming convention — all before any reshape churn.
**Complexity**: 2hr (largest task)
**Dependencies**: Phase 1

**Tasks**:
1. **srf-2-1**: Build the shared `ArrayRegistry` trait in `sek-core`.
   - Files:
     - New `packages/sek-core/src/Support/ArrayRegistry.php` — trait `SEK\Core\Support\ArrayRegistry` providing `public static function get(string $key, ...$args): string` and requiring `protected static function entries(): array` (returns `array<string, string|\Closure>`, built at call time).
     - New `site/web/app/plugins/section-editor-kit/tests/Support/ArrayRegistryTest.php` — unit tests via a small fixture class that `use`s the trait (sek-core has no test harness of its own; test through the free plugin's suite).
   - `get()` behaviour to implement: look up `$key` in `static::entries()`; if absent, be LOUD — `throw new \OutOfBoundsException("Unknown registry key: {$key}")` when `defined('WP_DEBUG') && WP_DEBUG`, else `error_log(...)` and `return $key` (a visible non-empty sentinel — never silent-empty); if present, `return $v instanceof \Closure ? $v(...$args) : $v`.
   - Pattern: existing sek-core class/interface layout (`packages/sek-core/src/Contracts/ExtensionRegistry.php`, `src/ValueObjects/FieldTypeImpl.php`) for file placement, namespace, and `declare(strict_types=1)` style.
   - Validation: `make test` (the new `ArrayRegistryTest` runs in the free suite).
   - Generator template: `generator/general.md` — PHP utility trait, no JSX, not a migration of existing code.
   - Evaluator template: `evaluator/prompt.md`.
   - Edge cases to test: constant entry returns verbatim; closure entry resolves with args (`get('k', 'a', 'b')`); unknown key throws under `WP_DEBUG` and returns the key (with an `error_log`) when `WP_DEBUG` is false; `_n()`-style closure returns correct singular/plural for count 1 vs 2.
   - Context files:
     - `packages/sek-core/src/Contracts/ExtensionRegistry.php` — sek-core file/namespace/style pattern.
     - `packages/sek-core/composer.json` — confirms `SEK\Core\` PSR-4 root at `src/`.
     - `site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` — WP_UnitTestCase test-method pattern to mirror for the trait test.

2. **srf-2-2**: Add make-pot tooling + commit the first `.pot` baseline for both plugins.
   - Files:
     - `site/web/app/plugins/section-editor-kit/composer.json` — add a top-level `"scripts"` block after `autoload-dev` (currently ends line 36) with a `make-pot` entry running `wp i18n make-pot . languages/section-editor-kit.pot --domain=section-editor-kit --skip-audit`.
     - `site/web/app/plugins/section-editor-kit-pro/composer.json` — same, after `autoload-dev` (ends line 30), domain `section-editor-kit-pro`.
     - A root `Makefile` target (mirror the in-container-exec shape of the existing `test` target at `Makefile:101-117`) that runs make-pot for both plugins inside the `php-cli` container, plus generates `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` and `.../section-editor-kit-pro/languages/section-editor-kit-pro.pot`.
     - New committed `languages/*.pot` baseline files for both plugins.
   - Pattern: Sage's translate scripts (`site/web/app/themes/sage/package.json:12` — `wp i18n make-pot . ./resources/lang/sage.pot --include=...`); in-container exec pattern from `Makefile:101-117`.
   - Validation: run the new make-pot target; assert `section-editor-kit.pot` contains ~108 msgids and `section-editor-kit-pro.pot` ~28 (the current string counts) and includes the `_n()` plural pairs (msgid + msgid_plural). `make test` stays green.
   - Generator template: `generator/general.md` — config + tooling + generated artefact.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/themes/sage/package.json` — the make-pot command precedent (lines 11-16).
     - `Makefile` — the `test` target (lines 101-117) as the in-container-exec pattern.
     - `.context/praxis/research/string-registry-spec-time-verification.md` — the container/WP-CLI mechanics already proven (runs in `sek_premium_php_cli`, WP-CLI 2.12.0).

3. **srf-2-3**: Author the string-key naming-convention doc.
   - Files:
     - New `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`.
   - Content: name keys by role/slot/intent, never by wording; per-domain group provides the namespace; flat camelCase; worked before/after examples drawn from the real strings (e.g. `insufficientPermissionsToPerformAction()` → key `permissionDeniedForAction`; `saveConfigButton()` → `saveButton` within the editor group). Include the forbidden-pattern reminder (no bare-literal-wrapped-in-a-loop) and the rename-ledger requirement.
   - Pattern: mirror the format of `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` (title, "This document defines the X convention:" opener, Scope note, `---`, worked-example section).
   - Validation: `evaluator/prompt.md` lightweight review (markdown deliverable — no runtime).
   - Generator template: `generator/general.md` — markdown convention doc (not praxis skill infra).
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — format to mirror.
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — the real strings to draw before/after rename examples from.

**Gotchas**:
- Do NOT let the getter memoize translated values (locale-switch staleness). Rebuild `entries()` per call.
- The `.pot` baseline must be generated from CURRENT (pre-reshape) code so Phases 4-5 have a true "before" to diff against.

### Phase 3: DocsLinks → Keyed Array

**Goal**: Convert the smallest, non-i18n registry as the pattern-setter for the getter + array shape.
**Complexity**: 2hr
**Dependencies**: Phase 2 (consumes the `ArrayRegistry` trait)

**Tasks**:
1. **srf-3-1**: Convert `DocsLinks` to the array + trait shape; keep existing keys; update all consumers.
   - Files:
     - `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — `use SEK\Core\Support\ArrayRegistry;`; implement `protected static function entries(): array` returning the 15 keys — 14 constant slugs plus `'fieldTypeAnchor' => fn(string $type) => 'reference/field-types-catalogue/#' . $type`; remove all 15 `public static function` methods.
     - Call sites (container swap, keys unchanged): `includes/AdminPages.php` (e.g. `:296`, `:865`), `includes/DocsHelpTabs.php` (e.g. `:63`, `:78` — `DocsLinks::fieldTypeAnchor('map')` → `DocsLinks::get('fieldTypeAnchor', 'map')`), `includes/Settings.php`, and pro `includes/DocsHelpTabs.php` (~4) — rewrite `DocsLinks::method()` → `DocsLinks::get('method')`.
     - `includes/Strings.php` — update the 11 docblock references `/** Link label for DocsLinks::sekYml(). */` (lines 714-778) to `DocsLinks::get('sekYml')` form.
     - `tests/DocsLinksTest.php` — rewrite the 15 registry `assertSame('literal', DocsLinks::method())` assertions (lines 39-109) to `DocsLinks::get('method')` / `DocsLinks::get('fieldTypeAnchor', 'map')`. The 3 `sek_docs_url()` tests and the version-constant test (line 116) are unaffected.
   - Pattern: `sek_docs_url()` at `includes/helpers.php:106-110` (how a slug becomes a URL — unchanged); the trait built in srf-2-1.
   - Validation: `make test` (both suites). Confirm the `.pot` baselines are unchanged (DocsLinks is non-i18n — a diff would indicate an accidental gettext wrap).
   - Generator template: `generator/refactor.md` — "convert/replace", old method-per-value removed, not preserved.
   - Evaluator template: `evaluator/prompt.md`.
   - Completeness check: after the sweep, `rg -nP 'DocsLinks::(?!get\b)\w+\(' -g '*.php'` returns zero (no old-form call survives), across free + pro (the `-P` flag is required — the negative look-ahead is PCRE2).
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — the registry to convert.
     - `packages/sek-core/src/Support/ArrayRegistry.php` — the trait (from srf-2-1) it consumes.
     - `site/web/app/plugins/section-editor-kit/includes/helpers.php` — `sek_docs_url()` consumer contract.
     - `site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` — the value-guard test to update.

**Gotchas**:
- `fieldTypeAnchor` is the only computed entry — it must be a closure, not a string.
- The 11 docblock refs inside `Strings.php` are comments, not call sites, but drift if not updated; include them in the sweep.

### Phase 4: Strings Reshape — Free

**Goal**: Convert the free plugin's 108 strings to per-domain grouped arrays + closures, role-renamed, in green-throughout vertical slices.
**Complexity**: 4hr (srf-4-1), 3hr (srf-4-2), 4hr (srf-4-3)
**Dependencies**: Phase 3 (pattern proven on DocsLinks)

Split into three vertical slices by string-domain cluster. Each slice moves its groups' entries into `entries()`, removes those methods, rewrites those call sites, updates those tests, and appends rename-ledger rows — leaving un-migrated groups as intact static methods so every intermediate state stays green.

**Tasks**:
1. **srf-4-1**: Free `Strings` scaffold + AdminPages chrome clusters.
   - Files:
     - `includes/Strings.php` — `use SEK\Core\Support\ArrayRegistry;`; add per-group array methods and wire `protected static function entries(): array` to `array_merge()` them; convert and remove the methods for: menu/page titles (lines 38-63), capability/security (69-94), list tables (100-169), editor titles + Save (175-198), empty-state form (204-240, incl. the parameterized `directoryPath*` at 259-282), notices (288-307), field-type-load-errors (313-331, incl. the `sprintf` methods).
     - `includes/AdminPages.php` — rewrite the corresponding `Strings::method()` call sites (this file holds 88 of the 140 free call sites; e.g. `:44` `add_submenu_page` arg, `:159` `esc_html(Strings::sectionsLabel())`, `:206` `esc_js(Strings::confirmDeleteConfig())`) → `Strings::get('...')` / `Strings::get('...', $arg)`.
     - `tests/AdminPagesTest.php` — update name-coupled `Strings::method()` references; literal-text render assertions (`'Add New'`, `'Save Config'`, `'Create Configuration'`) survive untouched.
     - Rename ledger: `.context/praxis/specs/string-registry-and-php-floor/conventions/rename-ledger-free.md` (append rows old-method → new-key).
   - Pattern: the `ArrayRegistry` trait; closure shape for `sprintf` entries — `'directoryPathEmpty' => fn(string $fieldLabel) => sprintf(__('%s must not be empty.', self::DOMAIN), $fieldLabel)`.
   - Validation: `make test`; regenerate `section-editor-kit.pot` and diff against the srf-2-2 baseline — must be byte-identical.
   - Generator template: `generator/refactor.md` — migration, old methods removed.
   - Evaluator template: `evaluator/prompt.md`.
   - Notes: fold the targeted render coverage for the **capability/security message family** (lines 69-94 — currently only `wp_die`-fired is asserted, no message-text coverage) into this task's tests, per the Test Planning guideline.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — the source of truth for the strings + banner groups.
     - `packages/sek-core/src/Support/ArrayRegistry.php` — the trait.
     - `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — the heaviest call-site file.
     - `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` — governs every new key.

2. **srf-4-2**: Config/error-prefix family + ConfigFormHandler + AssetLoader + MetaBox.
   - Files:
     - `includes/Strings.php` — convert + remove: the `'Section Editor Kit: '` error-prefix family (lines 341-375, incl. `failedToParse*`, `duplicateSectionHandle`, `migrationConflict` sprintf closures), ConfigFormHandler group (381-399, incl. `invalidJsonData` sprintf), AssetLoader (405), MetaBox (417).
     - Call sites: `includes/ConfigLoader.php`, `includes/ConfigFileManager.php`, `includes/ConfigFormHandler.php`, `includes/AssetLoader.php`, `includes/MetaBox.php`.
     - `tests/ConfigFileManagerTest.php` — the error-prefix assertions at lines 653-655, 700-702, 747-749 assert the composed OUTPUT literal via `esc_html(...)`, so they survive the rename untouched; confirm still green (they now flow through the reshaped getter).
   - Pattern: closure shape for the sprintf error-prefix entries; `ArrayRegistry` trait.
   - Validation: `make test`; `.pot` diff byte-identical vs baseline.
   - Generator template: `generator/refactor.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Notes: fold targeted render coverage for the **error/notice message family** here (the `failedToParse*` family is already output-pinned by ConfigFileManagerTest; add coverage for any error/notice surface still unasserted).
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php`
     - `site/web/app/plugins/section-editor-kit/tests/ConfigFileManagerTest.php` — the output-pinned error-prefix guard (lines 650-749).
     - `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`

3. **srf-4-3**: Settings + demo-content (incl. `_n` plurals) + DocsHelpTabs + Learn-more + Help & Resources hub.
   - Files:
     - `includes/Strings.php` — convert + remove: Google Maps settings (429-462), demo-content (468-550, incl. the two `_n()` plural methods `demoContentImported` at 505 and `demoContentRemoved` at 530 as closures), DocsHelpTabs dev-tab + editor-tips copy (557-657), Learn-more labels (664-673), Help & Resources hub incl. the 11 `docsHub*LinkLabel` (680-778).
     - Call sites: `includes/Settings.php`, `includes/DemoContentHandler.php`, `includes/DocsHelpTabs.php`, `includes/AdminPages.php` (hub rendering).
     - Tests: `tests/SettingsTest.php` (`:111` `esc_html(Strings::learnMoreMapFieldLabel())` → getter form), `tests/DocsHelpTabsTest.php`.
   - Pattern: `_n()` closure shape — `'demoContentImported' => fn(int $n) => sprintf(_n('Demo content imported: %d item created.', 'Demo content imported: %d items created.', $n, self::DOMAIN), $n)` (preserve the existing `/* translators: */` comment).
   - Validation: `make test`; `.pot` diff byte-identical (the plural pairs must still extract as msgid/msgid_plural — proven safe at spec time).
   - Generator template: `generator/refactor.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php`
     - `packages/sek-core/src/Support/ArrayRegistry.php`
     - `site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php` — help-tab value-flow test pattern.
     - `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`

**Gotchas**:
- Sequential edits to `Strings.php` across srf-4-1/-4-2/-4-3 make task-prompt line numbers go stale — each successor must re-read the predecessor's generator handoff for the current file state, not trust the plan's line numbers.
- The `_n()` plural closures must keep BOTH literals inline and the `/* translators: */` comment; a variable or a wrapped-later literal silently breaks extraction (the `.pot` diff catches it).
- Migrating a group means removing its old methods AND rewriting its call sites in the same task, or the removed method fatals a stale caller. The completeness sweep (`rg 'Strings::(?!get\b)\w+\(' -g '*.php'` scoped to the migrated group's consumer files) must be zero for the migrated group.

### Phase 5: Strings Reshape — Pro

**Goal**: Apply the identical shape to the pro plugin's 28 strings.
**Complexity**: 3hr
**Dependencies**: Phase 4 (mirrors the free pattern)

**Tasks**:
1. **srf-5-1**: Convert `SEKPro\Strings` to the array + trait shape.
   - Files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — `use SEK\Core\Support\ArrayRegistry;`; per-group array methods + `entries()` (7 banner groups at lines 26-28, 38-40, 53-55, 62-64, 85-87, 103-105, 152-154, 177-179); convert the 27 constant methods and the one parameterized method `versionGuardNotice(string $required)` (lines 30-36) → `'versionGuardNotice' => fn(string $required) => sprintf(__('...%s...', self::DOMAIN), $required)`; keep the `globalSectionsDisabledNotice()` trailing-colon note (line 47). Remove all 28 methods.
     - Call sites (~39): pro `includes/*.php` plus `section-editor-kit-pro.php:91` `\SEKPro\Strings::versionGuardNotice($required)` → `\SEKPro\Strings::get('versionGuardNotice', $required)`.
     - Tests: `site/web/app/plugins/section-editor-kit-pro/tests/DocsHelpTabsTest.php` (7 refs) + any other pro `Strings::` refs.
     - Rename ledger: `.context/praxis/specs/string-registry-and-php-floor/conventions/rename-ledger-pro.md`.
   - Pattern: the completed free `Strings.php` from Phase 4 (mirror its group/entries/closure shape exactly); the `ArrayRegistry` trait.
   - Validation: `make test` (the pro suite runs via `WP_TESTS_LOAD_SEK_PRO=1` — Makefile:101-117); regenerate `section-editor-kit-pro.pot` and diff against the srf-2-2 baseline — byte-identical.
   - Generator template: `generator/refactor.md`.
   - Evaluator template: `evaluator/prompt.md`.
   - Completeness sweep: `rg 'Strings::(?!get\b)\w+\(' -g '*.php'` in the pro tree returns zero.
   - Context files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — the pro registry.
     - `site/web/app/plugins/section-editor-kit/includes/Strings.php` — the completed free pattern to mirror (post-Phase-4).
     - `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — the `versionGuardNotice` call site at line 91.
     - `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`

**Gotchas**:
- The `versionGuardNotice` call site (`section-editor-kit-pro.php:91`) fires inside the version-compat deactivation guard — a wrong key here surfaces only when the free plugin is missing/old, an easy-to-miss path. Verify the getter form resolves.
- Pro `Strings` uses `declare(strict_types=1)` and namespace `SEKPro` — the trait (namespace `SEK\Core\Support`) is reached via `use`, not a namespace-relative reference.

### Phase 6: Harden + Verify

**Goal**: Add the `.pot` freshness guard and confirm the two-suite gate; final parity verification.
**Complexity**: 2hr
**Dependencies**: Phase 5

**Tasks**:
1. **srf-6-1**: Add a `.pot` freshness check and confirm the full gate.
   - Files:
     - A `check-pot` command (mirror the freshness-check pattern of `npm run check:schema` / `check:tokens` — `.context/praxis/config/commands.json:17-18`) that regenerates both `.pot` files and fails if they differ from the committed baselines, so future string drift is caught.
     - Wire `check-pot` into the validation command set (`.context/praxis/config/commands.json`) and/or the Makefile alongside `pot`.
   - Confirmation (no new code): document that `make test` already runs both suites (Makefile:101-117) — the premium-suite-default-test invariant is satisfied by the existing mechanism; no pro `phpunit.xml` is needed.
   - Validation: run `check-pot` (passes against committed baselines); `make test` green; final regenerate-and-diff of both `.pot` files vs the Phase 2 baselines confirms zero net i18n change across the whole reshape.
   - Generator template: `generator/general.md` — script + config wiring.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/config/commands.json` — the `check-schema`/`check-tokens` freshness-check precedent to mirror (lines 17-18).
     - `Makefile` — the `test` (101-117) target + any `pot` target added in srf-2-2.
     - `package.json` (repo root) — the `check:schema` script shape to mirror for `check:pot`.

**Gotchas**:
- The freshness check must regenerate into a temp path and diff, not overwrite the committed baseline in place (mirror `check:schema`, which fails without mutating).

## Diagram Impact

None. A grep of `.context/praxis/diagrams/` for `DocsLinks`, `Strings.php`, `i18n`, `make-pot`, and `text domain` returns zero matches — these registries are internal PHP not represented in any architecture, preview, or flow diagram.

## Lesson Suggestions

- **Phase 2**: `schema-generation-invariant` (weight 3) — srf-2-2 commits a script-generated artefact (`.pot`) that srf-6-1 guards with a freshness test; the lesson's "run the generator, don't hand-edit the artefact" discipline applies directly.
- **Phase 3**: `refactors-replace` (weight 4) — the DocsLinks conversion removes the old method-per-value shape, not preserves it alongside. `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — the call-site sweep claims exhaustive coverage; reconcile via an inventory-independent `rg 'DocsLinks::(?!get\b)\w+\('` returning zero, landing the check in the greppable sweep, not just prose.
- **Phase 4**: `refactors-replace` (weight 4) — group-by-group method removal. `handoff-runtime-read` (weight 5) — srf-4-1/-4-2/-4-3 edit `Strings.php` sequentially; successors must re-read predecessor handoffs because plan line numbers go stale. `enumerate-then-reconcile-for-completeness-contracts` (weight 3) + `sweep-table-in-handoff` (weight 3) — the rename ledger IS the greppable completeness artefact; the per-group call-site sweep needs a candidate/decision/reason table. `test-failures-never-out-of-scope` (weight 5) — the `.pot` diff and both suites are hard gates; a red gate fails the task even if "baseline".
- **Phase 5**: `cross-source-schema-parity` (weight 5) — pro `Strings` must mirror the free `Strings` shape (grouping, `entries()`, closure form, key convention) byte-symmetrically; the free class is the canonical source the pro reshape re-reads. `refactors-replace` + `handoff-runtime-read` also apply.
- **Phase 6**: `schema-generation-invariant` (weight 3) — the `.pot` freshness check is the generate-and-diff invariant. `premium-suite-default-test` (weight 2) — confirms the default gate covers both suites (already satisfied; the lesson frames why it must).
- **Phase 1**: None — a header/readme edit with no matching risk pattern.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase — e.g. `AdminPages.php:159/206/865`, `helpers.php:106-110`, `ConfigFileManagerTest.php:653-749`, `Strings.php:505/530` (plurals), `section-editor-kit-pro.php:91`, `Makefile:101-117`, `sage/package.json:12`.
- [x] No placeholders or TODOs — every task names concrete files, line ranges, and the exact new shape (closure/array forms given inline).
- [x] Every task has an executable validation command — `make test` (both suites) plus the `.pot` byte-diff for reshape tasks; the trait test runs in the free suite.
- [x] Integration points mapped — trait home `packages/sek-core/src/Support/ArrayRegistry.php`; `sek_docs_url()` consumer at `helpers.php:106-110`; pro suite wiring at `Makefile:101-117` + `tests/bootstrap.php:44-53`.
- [x] Gotchas documented with mitigations — locale-switch memo hazard, stale line numbers (re-read handoffs), `_n()` extraction fragility (`.pot` diff catches it), removed-method-fatals-stale-caller (same-task sweep).
- [x] External dependencies have versions — none new; WP-CLI 2.12.0 in-container (proven), `php >=8.2` already pinned in all composer files.
- [x] Edge cases listed with test approaches — constant vs closure resolution, `_n()` count 1 vs 2, unknown-key throw-vs-log, `.pot` plural-pair extraction.
- [x] Template selections have rationale — `refactor.md` for the reshapes (old shape removed), `general.md` for headers/tooling/util/docs, `evaluator/prompt.md` throughout.
- [x] Context files reference actual codebase paths — every task lists real files.

## Codebase Patterns Identified

- **String registry (current)**: one `public static function name(): string` returning `__('literal', self::DOMAIN)`; parameterized via `sprintf(__('%s...'), $arg)`; plural via `sprintf(_n(...), $count)`. `SEK\Strings` (`includes/Strings.php`, DOMAIN line 32), `SEKPro\Strings` (`section-editor-kit-pro/includes/Strings.php`, DOMAIN line 24, `declare(strict_types=1)`).
- **Consumption/escaping**: escaping happens at call sites — `esc_html(...)`, `esc_attr(...)`, `esc_js(...)` (AdminPages.php:159/206), or raw as menu args (AdminPages.php:44). DocsLinks slugs → `sek_docs_url()` → `esc_url()` in `href` (AdminPages.php:865).
- **Shared package**: `sek-core` (`packages/sek-core/src/`, namespace `SEK\Core\`) holds contracts consumed across the free/pro boundary — the trait's home.
- **Testing**: `WP_UnitTestCase` suites; free `phpunit.xml.dist` (bootstrap `tests/bootstrap.php`); pro suite run from `Makefile:101-117` via the free binary + `WP_TESTS_LOAD_SEK_PRO=1`; value guards assert on rendered output/returned bytes (`DocsLinksTest`, `ConfigFileManagerTest`).
- **Generated-artefact freshness**: `check:schema` / `check:tokens` (commands.json:17-18) regenerate-and-diff — the pattern for `check:pot`.

## Deviation Budget

**Expected deviations**: 3-4 per 10 tasks (slightly above the 2-4 baseline).
**Reasoning**: The reshape is mechanically well-understood and toolchain-proven, but the 108+28 role-based renames are judgment calls (A4/A5 are still MEDIUM-confidence assumptions) — a naming collision the per-domain namespace doesn't cleanly resolve, or a real-codebase `make-pot` audit warning (A6) surfacing in srf-2-2, are the likely deviation sources. The call-site rewrites themselves are low-risk (sweep-verifiable).

## Dependencies & Integration Points

**External dependencies**: none new. WP-CLI (in-container, 2.12.0) for make-pot; `php >=8.2` already pinned.

**Integration points**:
- `packages/sek-core/src/Support/ArrayRegistry.php` (new) — `use`d by `SEK\Strings`, `SEK\DocsLinks`, `SEKPro\Strings`.
- `includes/helpers.php:106-110` (`sek_docs_url`) — DocsLinks consumer, contract unchanged.
- `section-editor-kit-pro.php:91` — the `versionGuardNotice` call site inside the deactivation guard.
- `Makefile:101-117` + `tests/bootstrap.php:44-53` — the both-suite gate.

## Risk Assessment

**High risk areas**:
- The free `Strings.php` reshape (Phase 4) is the largest churn — 108 entries, 140 call sites, concentrated in `AdminPages.php` (88). Mitigation: vertical-slice tasks that stay green, per-group completeness sweeps, and the byte-identical `.pot` diff as the objective net-zero-change proof.
- Missed call site after method removal → runtime fatal/blank UI. Mitigation: the loud getter (throws under `WP_DEBUG`) plus the `rg 'Strings::(?!get\b)\w+\('` zero-baseline sweep per migrated group.

**Unknown complexity**:
- Whether the real-codebase `make-pot` run (srf-2-2) is clean or surfaces audit warnings — resolved the moment srf-2-2 runs, before any reshape. Final role-key names — governed by the convention, settled during execution.

## Success Criteria

- [ ] Both plugin headers declare `Requires PHP: 8.2` + `Requires at least: 6.7`; both have a `readme.txt`; free `Version` agrees with `SEK_VERSION` and readme.
- [ ] Every registry entry retrieved through `::get(...)`; no `public static function`-per-string remains; class names retained; `rg 'Strings::(?!get\b)\w+\('` and `rg 'DocsLinks::(?!get\b)\w+\('` return zero across free + pro.
- [ ] The strict getter throws under `WP_DEBUG` and logs otherwise on an unknown key; no silent-empty path.
- [ ] Every `Strings` key role-named per the convention; renames recorded in the free/pro ledgers; `DocsLinks` keys unchanged.
- [ ] Post-reshape `.pot` for each domain has an msgid/msgid_plural set identical to the Phase 2 baseline (the reshape relocates literals, churning `#:` lines — the msgid set is the net-zero signal; regenerating over unchanged code stays byte-identical modulo the pinned `POT-Creation-Date`, the invariant `check-pot` enforces); the `check-pot` freshness guard is wired.
- [ ] `make test` (both suites) green at every phase boundary; targeted render coverage added for the permission/notice/error message family.
- [ ] No regression in existing functionality.
