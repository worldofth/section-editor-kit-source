# Generator Result — sba-6-2: PHP Admin Chrome

## Step 0 — Predecessor runtime read

Read `sba-6-1/handoffs/generator-result-1.md` (only iteration) in full before any edit. Its load-bearing note for this task: the four premium admin islands (Mass Migration, Section Usage, Global Sections list, Sections list) received `.sek-admin` scoping via **client-side `classList.add()`/`.className =`** in their JS entries — no PHP file was touched, and sba-6-1 explicitly flagged that the `AdminPages.php` class-attribute exception was available but not exercised, left open for this task. This task does not need the `.sek-admin` scope at all (the admin-chrome stylesheet's scoping mechanism is the enqueue gate itself, per this task's own prompt), so there was no overlap to reconcile — noted for completeness, no conflict found.

Also read sba-5-1's `handoffs/generator-result-1.md` (only iteration) for the fonts contract: the `sek-fonts` handle, `null` version, `display=swap`, and the Google Fonts URL already carrying `Bitter:wght@500;600` — confirmed live in both `AssetLoader.php` files (free line ~70 pre-edit, pro line ~113 pre-edit) to be byte-identical to sba-5-1's description. Neither the handle, the URL, nor the version argument was changed by this task.

Live files won over the prompt's own advisory line numbers throughout (both `AdminPages.php` files had drifted slightly from the prompt's `~144`/`~218`/`~301`/`~784` and `~157`/`~188`/`~216`/`~391` references by small amounts — content matched, line numbers were approximate as the prompt itself warned).

## What was implemented

### (a) Screen-ID inventory (enumerated, then reconciled)

Enumerated every SEK admin screen from the live `registerMenu()` methods in both plugins' `AdminPages.php`, the two `AssetLoader::enqueue()` screen gates, and the `admin_enqueue_scripts` closure in `section-editor-kit.php`. One hook-suffix derivation (`config-editor_page_sek-config-content-types`) was **live-verified** rather than assumed: I added a throwaway `$this->fail(...)` assertion to a copy of `AdminPagesTest.php`, ran it once via `vendor/bin/phpunit --filter`, captured `HOOKNAME=config-editor_page_sek-config-content-types PREFIX=config-editor` from the real `get_plugin_page_hookname()` call after `registerMenu()` ran, then reverted the scratch assertion before finishing (confirmed via `git status` showing zero diff on `AdminPagesTest.php`). This matters because the parent slug `sek-config`'s hook-name prefix is derived from `menu_title` ("Config Editor" → `config-editor`), not from the slug itself — a naive guess of `sek-config_page_...` would have been wrong and the Content Types list screen would have silently gotten neither fonts nor chrome.

| # | Screen / hook ID | Plugin | Page | Fonts today? | Fonts after? | Chrome stylesheet after? |
|---|---|---|---|---|---|---|
| 1 | `toplevel_page_sek-config` | free | Sections list (+ setup/empty-state when unconfigured) | No | Yes | Yes |
| 2 | `config-editor_page_sek-config-content-types` | free | Content Types list (+ setup/empty-state) | No | Yes | Yes |
| 3 | `admin_page_sek-config-edit` | free | Config editor (section / content-type edit form) | Yes | Yes (unchanged) | Yes (new) |
| 4 | `post.php` / `post-new.php`, `$screen->base === 'post'`, `hasConfig($postType)` true | free | Post-edit metabox arena | Yes | Yes (unchanged) | **No — deliberate.** The `.wrap > h1` on this screen is WordPress's own ("Edit Page"/"Add New Page"), not SEK's. SEK's own markup only starts below the title, at `edit_form_after_title`. Bitter must not reach WP's own title (rules.json `_global`: Bitter is PHP-admin-titles-only, and even there only on SEK's own pages), so the chrome stylesheet is never enqueued on this screen even though fonts (Manrope, for the editor itself) already load there. |
| 5 | `config-editor_page_sek-pro-section-usage` | pro | Section Usage | No | Yes | Yes |
| 6 | `config-editor_page_sek-mass-migration` | pro | Mass Migration | No | Yes | Yes |
| 7 | `config-editor_page_sek-global-sections` | pro | Global Sections list | No | Yes | Yes |
| 8 | `admin_page_sek-global-sections-edit` | pro | Global Sections edit | Yes (via pro's own `enqueue()` `$isEditorScreen` gate) | Yes (unchanged) | Yes (new) — unlike row 4, this page's `.wrap h1` is entirely SEK's own PHP output (`AdminPages::renderGlobalSectionsEditPage()`), not a WordPress-native edit screen, even though it also mounts a `.sek-editor` React root. The shared-arena judgement in row 4 does not apply here. |
| 9 | Any other admin screen (`edit.php`, `dashboard`, `options-general.php`, etc.) | either | Non-SEK | No | No | No |

Every SEK screen (rows 1–3, 5–8) now gets both fonts and chrome. Row 4 is the one SEK screen that intentionally keeps chrome absent while fonts stay present — the "shared arena" carve-out named in the prompt. Row 9 is the explicit negative case, verified by PHPUnit (see below) and by the sweep commands.

### (b) The body-touch record

Rules.json `php-admin-pages`: DO "Bitter 500 page titles; bodies on the functional register." Applied as three rules, identical in shape across both plugins' stylesheets:

1. **Link colour** — `.wrap a:not(.button):not(.page-title-action)` → brand green (`--sek-color-primary` / `#486455`). Anchors styled as buttons (row actions rendered as plain text links — Edit/Duplicate/Delete — get the colour; `.button`/`.page-title-action` anchors are excluded so WP's own button chrome is untouched).
2. **Muted description text** — `.wrap .description, .wrap p.description` → warm grey (`--sek-color-outline` / `#7D7669`), replacing WP's default cool grey on form-table field descriptions and empty-state copy.
3. **Notice accent** — `.wrap .notice-success` border-left retinted to the brand green. I checked every `admin_notices`/inline-notice call site across both plugins' `includes/` (`rg -n 'notice-info|notice-warning|notice-success|notice-error'`) before writing this rule: SEK emits only `notice-success` and `notice-error` on these screens — never `notice-info`/blue. The prompt's candidate ("notice accents off the stock blue where the notice is SEK-emitted") has no live target to act on, so I substituted the closest applicable judgement — WP's default success green (`#00a32a`) differs from the brand green, so the success-notice accent is retinted to read as ours. `notice-error` is left at WP's stock red; it already satisfies "error red only for consequence" as shipped.

**Var-vs-hex approach, stated per file:**
- **Free plugin's `admin-chrome.css` uses literal hex** with a `/* --sek-color-* */` provenance comment on every colour rule, throughout the whole file — including on the config-editor screen (row 3), even though that screen's `tokens.generated.css` is reliably loaded there. The Sections list and Content Types list screens (rows 1–2) are NOT guaranteed to have the token layer present on a free-only install (no React root, no CSS bundle loads there today), so a single shared stylesheet enqueued identically across all three free screens has to work without depending on `var()` resolving. Literal hex works uniformly across all three; `var()` would silently no-op on rows 1–2 on a free-only site.
- **Premium plugin's `admin-chrome.css` uses `var(--sek-color-*)`** throughout. Every premium screen it is enqueued on (rows 5–8) already loads the main Tailwind CSS bundle unconditionally via its own existing hook-gated enqueue method's "load main CSS if not already enqueued" fallback (Section Usage, Mass Migration, Global Sections list) or the full editor bundle (Global Sections edit) — so the token layer is guaranteed present every time, and `var()` is safe and simpler than hex-with-provenance.

Neither file enqueues the full editor CSS just to resolve three variables — the free file avoids the need entirely via hex; the premium file relies on CSS the premium plugin was already loading for other reasons.

The title rule (`.wrap > h1 { font-family: Bitter, Georgia, serif; font-weight: 500; }`) needs no var/hex distinction — no colour is involved. Note the fallback stack is `Bitter, Georgia, serif` (the prompt's literal pin), distinct from `tokens.generated.css`'s own `--sek-font-family-display: Bitter, serif` (no Georgia) — these are two different surfaces (PHP-admin-titles vs the React app's Tailwind theme token) with independently-authored fallback stacks; no drift to reconcile since the PHP surface never consumes the token.

### (c) Stylesheet paths and enqueue wiring per plugin

**Free (`section-editor-kit`):**
- `assets/admin-chrome.css` — new static file (not Vite-built).
- `AssetLoader.php` — extracted the existing inline `sek-fonts` enqueue into a private `enqueueFonts()` helper (called from both `enqueue()` and the new method, avoiding a second copy of the handle/URL). Added `public function enqueueAdminChrome(): void` — calls `enqueueFonts()` then `wp_enqueue_style('sek-admin-chrome', SEK_PLUGIN_URL . 'assets/admin-chrome.css', [], SEK_VERSION)`.
- `section-editor-kit.php` — extended the single `admin_enqueue_scripts` closure: added `$isSectionsListScreen`/`$isContentTypesListScreen` checks that call `$assetLoader->enqueueAdminChrome()` and return early (no bundle — these screens mount no `.sek-editor` root); added a call to `$assetLoader->enqueueAdminChrome()` guarded on `$isConfigEditorScreen` immediately after the existing `$assetLoader->enqueue()` call, so the config-editor screen gets chrome in addition to its pre-existing fonts+bundle, while the post-edit branch (which shares the same `$assetLoader->enqueue()` call) does not.

**Premium (`section-editor-kit-pro`):**
- `assets/admin-chrome.css` — new static file (not Vite-built), byte-similar to the free file (see its header comment for the one axis of intentional divergence — var vs hex).
- `AssetLoader.php` — same `enqueueFonts()` extraction. Added `public function enqueueAdminChrome(): void` (fonts + `sekpro-admin-chrome` handle, `SEK_PRO_VERSION`) and `public function enqueueAdminChromeForHook(string $hook): void` — a hook-suffix string match against the four screen IDs in inventory rows 5–8, calling `enqueueAdminChrome()` on match.
- `Bootstrap.php` — registered `add_action('admin_enqueue_scripts', [$assetLoader, 'enqueueAdminChromeForHook'])` at default priority (no interaction with the existing priority-11 script dequeue/substitute dance, so no ordering concern).

Chosen handle names are **distinct per plugin** (`sek-admin-chrome` / `sekpro-admin-chrome`, matching the `sekpro-*` convention already used for every other premium-only handle) rather than sharing one handle the way `sek-fonts` is shared — the two plugins' admin-chrome screens never overlap (verified: the free closure's chrome branches and the premium hook-list are mutually exclusive screen IDs), so there is no dedup benefit to a shared handle, and a shared handle across two different file URLs (one per plugin) would be a more confusing invariant to maintain than the small cost of two names.

## Deviations

1. **Hook-suffix live-verification for `config-editor_page_sek-config-content-types`** — not explicitly instructed, but necessary: the prompt's inventory instruction ("enumerate, then reconcile") combined with `handoff-runtime-read`'s spirit (live files win) meant I could not responsibly guess this hook name from pattern-matching alone, since a wrong guess would silently break the Content Types list screen's chrome/fonts with no test failure to catch it (the screen would just render unstyled, and a hand-authored test using the wrong string would pass against itself). Verified via a throwaway PHPUnit assertion, reverted before completion (`git status` confirms `AdminPagesTest.php` is unmodified in the final diff). `pre_approved: true`, `budget_counted: false` — this is squarely inside the inventory's own "enumerate, then reconcile" instruction, not a scope expansion.
2. **Distinct chrome-handle names per plugin (`sek-admin-chrome` vs `sekpro-admin-chrome`)** — the prompt only pinned the `sek-fonts` handle as shared; it did not specify whether the new chrome handle should be shared or distinct. Chose distinct, per the reasoning in the enqueue-wiring section above.
3. **Notice-accent substitution** — the prompt's own candidate ("notice accents off the stock blue where the notice is SEK-emitted") has no live target (SEK never emits a blue/`notice-info` notice on these screens, confirmed by grep across every `admin_notices`/inline-notice call site in both plugins). Substituted the closest applicable judgement (retint `notice-success`'s accent to brand green) rather than either fabricating a rule for a selector that never matches, or silently doing nothing about notices. Documented in "What was implemented" (b).
4. **PHPUnit coverage for the post-edit-with-config chrome-absence case is code-read only, not test-exercised** — the plugin bootstrap's global `$metaBox`/`ConfigLoader` are constructed once, at plugin-load time, against the unfiltered `get_template_directory()`; a `sek/theme_directory` filter registered from inside a test runs too late to redirect that already-constructed instance, and writing a fixture config into the real default theme's on-disk directory to force `hasConfig()` true would be an invasive, cross-suite side effect for a single assertion. This sub-case is verified by direct code read (the `if ($isConfigEditorScreen)` chrome-enqueue gate in `section-editor-kit.php` structurally does not include the post-edit branch — there is no code path by which chrome could reach it) and is named explicitly for the evaluator's live agent-browser pass on a real post-edit screen with a real SEK config. This is the prompt's own named escape hatch ("If the existing bootstrap genuinely cannot simulate a screen, document why and lean on the browser negative check").
5. **`wp_dequeue_style('sek-fonts')` etc. added to test `setUp()` in both new/touched test files** — discovered mid-implementation that `WP_UnitTestCase` does not reset the `$wp_styles`/`$wp_scripts` globals between tests within one process; earlier tests in the same file/suite enqueuing `sek-fonts` (etc.) directly leaked a false-positive "enqueued" state into this task's negative assertions. Fixed by dequeuing the exact handles under test in `setUp()` — a minimal, surgical fix scoped to the handles this task's tests assert on, not a global reset. `pre_approved: true, budget_counted: false` per the in-scope-fix-for-a-latent-bug-touching-this-task's-own-verification-target allowance (Boundaries).

No rules.json conflict was found beyond what's already resolved above (the notice-accent substitution).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AssetLoader.php` — extracted `enqueueFonts()`; added `enqueueAdminChrome()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php` — extended the `admin_enqueue_scripts` closure with the Sections-list/Content-Types-list branch and the config-editor chrome call.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/admin-chrome.css` — new static stylesheet (literal hex + provenance comments).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php` — new test file: 3 positive screen tests (Sections list, Content Types list, config editor) + 2 negative tests (`edit.php`, dashboard), firing the real registered closure end to end via `set_current_screen()` + `do_action('admin_enqueue_scripts')`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — extracted `enqueueFonts()`; added `enqueueAdminChrome()` and `enqueueAdminChromeForHook()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — registered `enqueueAdminChromeForHook` on `admin_enqueue_scripts`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/assets/admin-chrome.css` — new static stylesheet (`var(--sek-color-*)`).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php` — added `setUp()` dequeue guard (test-isolation fix, see Deviation 5); added a data-provider positive test over the 4 premium chrome hooks + 2 negative tests (`edit.php`, `post.php`).

No copy/string was changed anywhere (verified — every `Strings::` call site in both `AdminPages.php` files is untouched).

## Sweep table

| Sweep | Command | Result |
|---|---|---|
| Bitter reaches React app | `rg -n 'Bitter' src/` | One hit: `src/styles/tokens.generated.css:62` (`--sek-font-family-display: Bitter, serif`) — pre-existing from sba-5-1, git-clean (`git status --short src/styles/tokens.generated.css` empty), and unconsumed anywhere reachable (`rg -n 'Bitter' src/ -g '!tokens.generated.css'` and `rg -n 'font-family-display' src/ --glob '*.{ts,tsx,css}'` both return zero hits). The prompt's sweep command literally returns exit=0 (not the expected exit=1) because of this one pre-existing, inert token definition — not a regression from this task. |
| Chrome/fonts wired in both plugins | `rg -n 'admin-chrome\|sek-fonts' site/web/app/plugins/section-editor-kit/includes/ site/web/app/plugins/section-editor-kit-pro/includes/` | exit=0, hits in both `AssetLoader.php`/`Bootstrap.php` files as expected. |
| Google Fonts URL not duplicated | `rg -n 'fonts.googleapis' site/web/app/plugins/ --glob '*.php'` | exit=0, exactly the two pre-existing `AssetLoader.php` enqueue lines (unchanged URLs) — no new occurrence. |
| Hookname `config-editor_page_sek-config-content-types` | throwaway `$this->fail()` assertion in a copy of the real `registerMenu()`+`get_plugin_page_hookname()` call, reverted after | Confirmed live; see Deviation 1. |
| `make test` | full suite, twice (once mid-implementation to catch the dequeue-pollution bug, once final) | Free: 467 tests, 1 pre-existing skip (unrelated `WPSEO_VERSION` process-constant test, present before this task). Premium: 261 tests, all green. `make test` exits 0. |
| Scratch verification artefact reverted | `git status --short` | `AdminPagesTest.php` (free) does not appear in the diff — the throwaway assertion used for Deviation 1's verification was fully removed. |

## Lessons applied

No lessons are prescribed in this task's `lessons` array. Binding universals:

- **`handoff-runtime-read`** (weight 5): read `sba-6-1/handoffs/generator-result-1.md` and `sba-5-1/handoffs/generator-result-1.md` in full before any edit (Step 0 above); cross-verified the `sek-fonts` handle/URL/version against the live `AssetLoader.php` files rather than trusting the prompt's own excerpt.
- **`test-failures-never-out-of-scope`** (weight 5): mid-implementation, the first `make test` run surfaced 2 failures caused by cross-test enqueue-state pollution in my own new tests (Deviation 5). Fixed in scope (added `setUp()` dequeue guards in both touched test files) rather than weakening the assertions or reporting a red `make test`; the second and final run is fully green (467 + 261 tests, 0 failures).
- **The negative-enqueue discipline named inline in the prompt** (the premium-AssetLoader missing-screen-gate regression precedent): every SEK-screen-positive assertion in the new tests is paired with an explicit non-SEK-screen negative assertion (`edit.php`, dashboard, `post.php`), not assumed from the positive case alone.

## Boundaries confirmation

`make test` completed successfully (exit 0) as the Boundaries-sanctioned smoke check — both suites green (467 + 261 tests). `git status --short` shows exactly the eight files enumerated above (2 new `AssetLoader.php` edits, 1 `section-editor-kit.php` edit, 1 `Bootstrap.php` edit, 2 new `assets/admin-chrome.css` files, 1 new test file, 1 edited test file); no `.tsx`/`.ts` file, `src/index.css`, strings store, or Playwright spec was touched; no `dist/` artefact is tracked; no git staging/commit command was run; no progress entry or task-status update was written; no sub-agent was spawned; the browser gate was not run (evaluator's job).
