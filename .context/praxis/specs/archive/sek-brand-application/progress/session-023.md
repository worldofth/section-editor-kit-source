## Session 23 - 2026-07-13T00:00:00Z DEVIATION SESSION

### Task: sba-6-2 - PHP admin chrome: Bitter 500 page titles, Google Fonts enqueue gated to SEK screens, functional-register body touch
**Status**: passed
**Complexity**: 2hr (estimate met)

### What was done

The PHP admin chrome layer was implemented across both plugins' `AssetLoader.php` and bootstrap wiring to enqueue Google Fonts (Bitter:wght@500;600) and a new static stylesheet (`admin-chrome.css`) on SEK admin screens only. The enqueue gating pattern ensures fonts and chrome are absent from non-SEK pages (WordPress native posts, dashboard, etc.), confirmed by both PHPUnit test assertions and live agent-browser verification.

**Implementation surface:**
- Extracted `enqueueFonts()` helper in both plugins' `AssetLoader.php` to deduplicate the `sek-fonts` handle definition (URL, version, `display=swap` parameter)
- Added `enqueueAdminChrome()` method to both plugins, calling `enqueueFonts()` then enqueuing the new `admin-chrome.css` stylesheet
- Free plugin (`section-editor-kit`): extended the `admin_enqueue_scripts` closure with conditional branches for Sections list, Content Types list, and config-editor screens; post-edit screen deliberately excluded
- Premium plugin (`section-editor-kit-pro`): registered `enqueueAdminChromeForHook()` via `add_action('admin_enqueue_scripts', ...)`, matching four premium screen hook-suffixes
- Both `admin-chrome.css` files: new static stylesheets with rules for Bitter 500 page titles (`.wrap > h1`), body-touch functional-register links (green), description text (warm grey), and notice-success border retint

**Screen-ID inventory table (from generator handoff):**

| # | Screen / hook ID | Plugin | Page | Fonts today? | Fonts after? | Chrome stylesheet after? |
|---|---|---|---|---|---|---|
| 1 | `toplevel_page_sek-config` | free | Sections list | No | Yes | Yes |
| 2 | `config-editor_page_sek-config-content-types` | free | Content Types list | No | Yes | Yes |
| 3 | `admin_page_sek-config-edit` | free | Config editor | Yes | Yes (unchanged) | Yes (new) |
| 4 | `post.php` / `post-new.php` | free | Post-edit metabox arena | Yes | Yes (unchanged) | **No** (deliberate) |
| 5 | `config-editor_page_sek-pro-section-usage` | pro | Section Usage | No | Yes | Yes |
| 6 | `config-editor_page_sek-mass-migration` | pro | Mass Migration | No | Yes | Yes |
| 7 | `config-editor_page_sek-global-sections` | pro | Global Sections list | No | Yes | Yes |
| 8 | `admin_page_sek-global-sections-edit` | pro | Global Sections edit | Yes | Yes (unchanged) | Yes (new) |
| 9 | Any other admin screen | either | Non-SEK | No | No | No |

Screen 4 (post-edit) is the load-bearing exception: the `.wrap > h1` on that screen is WordPress's own ("Edit Page"/"Add New Page"), not SEK's. SEK's markup begins at `edit_form_after_title`. Bitter must not reach WP's own title per rules.json scope (PHP-admin-titles-only, SEK screens only). The chrome stylesheet is never enqueued on screen 4, but fonts (Manrope, pre-existing for the editor) remain present.

**Body-touch record (functional-register rules):**

Three rules applied identically in shape across both plugins' `admin-chrome.css`:
1. **Link colour** — `.wrap a:not(.button):not(.page-title-action)` → brand green (`#486455`). Row-action links styled; WP-native button chrome excluded.
2. **Muted description text** — `.wrap .description, .wrap p.description` → warm grey (`#7D7669`), replacing WP's default cool grey.
3. **Notice accent** — `.wrap .notice-success` border-left retinted to brand green (no blue/`notice-info` emits on these screens per grep across both plugins' `admin_notices` call sites).

**Var-vs-hex approach per file:**
- **Free plugin**: literal hex (`#486455`, `#7D7669`) with `/* --sek-color-* */` provenance comments throughout. Rationale: free-only installs on Sections/Content-Types lists do not load the token layer; hex works uniformly across all three free screens without depending on `var()` resolution.
- **Premium plugin**: `var(--sek-color-*)` throughout. Rationale: every premium screen already loads the main Tailwind CSS bundle unconditionally via existing enqueue fallback logic, guaranteeing token-layer presence.

Neither file enqueues the full editor CSS just to resolve three variables.

### Deviations from Plan

**Expected approach:**
The prompt inventoried seven SEK screens per the free/pro plugins' registered menus and `AssetLoader::enqueue()` screen gates, assuming all hook-names could be derived by pattern-matching against the `menu_title` (e.g., `sek-config` parent with `"Config Editor"` menu title → `config-editor` prefix).

**Reality required:**
One hook-name required live verification instead of pattern-derivation: the Content Types list screen (`sek-config-content-types` child page under `sek-config`). The parent slug `sek-config`'s hook-name prefix is derived from `menu_title` ("Config Editor" → `config-editor`), not from the slug itself. A naive guess of `sek-config_page_sek-config-content-types` would have been wrong; the correct hook is `config-editor_page_sek-config-content-types`.

**Evidence:**
- Generator added a throwaway `$this->fail()` assertion to a copy of `AdminPagesTest.php`, ran it via `vendor/bin/phpunit --filter`, captured the real `get_plugin_page_hookname()` output after `registerMenu()` ran, then reverted the scratch assertion before finishing
- Verified via `git status --short` that `AdminPagesTest.php` has zero diff in the final submission (the assertion was fully removed)
- This matters because the Content Types list screen would have silently gotten no fonts or chrome if the hook-name was wrong, with no test failure to catch it (the screen would just render unstyled)

**Why the deviation:**
The prompt's inventory instruction ("enumerate, then reconcile") combined with `handoff-runtime-read`'s spirit (live files win) meant the generator could not responsibly guess this hook name from pattern-matching alone. Live verification was necessary to ensure the deliverable (fonts + chrome on this screen) was correctly wired.

**Disposition Shifts**

**Reinforced patterns:**
- **handoff-runtime-read discipline**: reading sba-6-1's handoff confirmed the `.sek-admin` scope exception (generator left it open for this task, not needed here; no overlap to reconcile). Reading sba-5-1's handoff cross-verified the `sek-fonts` handle/URL/version byte-identical to the live AssetLoader files.
- **test-failures-never-out-of-scope**: mid-implementation, the first `make test` run surfaced failures caused by cross-test `$wp_styles` global pollution in the new tests. Fixed in scope by adding `setUp()` dequeue guards for the exact handles under test; final run is fully green (467 + 261 tests, 0 failures).
- **negative-enqueue discipline**: every SEK-screen-positive assertion in the new tests is paired with an explicit non-SEK-screen negative assertion (`edit.php`, dashboard, `post.php`), not assumed from positive case alone.

**New patterns emerged:**
- **Hook-name derivation under plugin-hierarchy boundaries**: the parent slug's hook-name prefix does not follow the slug itself; it derives from `menu_title`. When inventorying screens, live verification is mandatory for child pages under renamed parent menus to avoid silent chrome loss. The prompt's own "enumerate, then reconcile" discipline surfaced this at the right moment.

### Assumption Validation Log Audit

**A3 — Google Fonts acceptable in wp-admin, SEK screens only**

- **Previous status**: Refined (positive check done in sba-5-1; negative check deferred to sba-6-2)
- **Action**: Walked the Assumption Validation Log row. The evaluator's browser checkpoints confirmed the negative check passed: fonts and chrome stylesheet both absent on non-SEK pages (Posts list on both sites, Dashboard on premium site), verified via both DOM-absence assertions and `outerHTML.includes()` substring checks
- **Update applied**: 
  - Current Status → Confirmed
  - Validated When → Phase 6 (sba-6-2)
  - Validation Method → Positive browser assertions (fonts enqueued on rows 1–3, 5–8) + negative browser assertions (fonts/chrome absent on row 9 non-SEK screens, confirmed on free Posts list, premium Dashboard, premium Posts list)
  - Outcome → Google Fonts (Manrope/Roboto Mono/Bitter) enqueue confirmed on SEK screens via screen-gated AssetLoader calls with cache-busting and swap-optimisation. Negative check confirmed: fonts and chrome stylesheet both absent on non-SEK admin pages (WordPress Posts list, Dashboard), verified via browser DOM assertions and full-source substring checks on both free and premium sites.

**A7 — Amber resolves by absence**

- **Previous status**: Pending (accruing evidence Phase 5–6)
- **Action**: No amber (`--sek-color-tertiary` / tertiary reserve) was introduced in this task. Ledger rows touched only: `AssetLoader.php` (both plugins), `section-editor-kit.php`, `Bootstrap.php`, new `admin-chrome.css` files (both), new/edited test files. No colour tokens added; no Tailwind utilities remapped.
- **Evidence**: Consistent with sba-5-2 pattern (no amber in component remaps) and sba-6-1 pattern (only semantic token usage, no tertiary). No evidence of amber surface in the app. Deferred to Phase 8 live-render with maker per A7's own terms; documentation records "no amber evidence accrued this task" without status change.

### Validations

- Type-check: not-applicable (no `.ts`/`.tsx` files touched)
- Lint: not-applicable (no `.ts`/`.tsx` files touched)
- Tests: PASS — Free 467 tests / 1413 assertions / 1 pre-existing skip; Premium 261 tests / 1369 assertions / 0 failures (both suites fully green; `make test` exit 0)
- Build: not-applicable (no `.ts`/`.tsx` files touched)
- Browser: PASS — 10 checkpoints across free/premium sites: 8 positive (fonts/chrome on SEK screens, h1 font-family/weight verified), 2 negative (fonts/chrome absent on non-SEK pages), 1 doorframe (post-edit screen h1 untouched, fonts present but chrome absent as designed)

### Lessons Applied

**Universal lessons (binding across all tasks):**
- **handoff-runtime-read** (weight 5): read sba-6-1 and sba-5-1 handoffs in full before any edit (Step 0 of generator's own documented approach); cross-verified the `sek-fonts` handle/URL/version against the live `AssetLoader.php` files rather than trusting the prompt's own excerpt. This was load-bearing: the prompt's own advisory line numbers had drifted by small amounts in both plugins; the actual file content matched but live files won.
- **test-failures-never-out-of-scope** (weight 5): mid-implementation, the first `make test` run surfaced 2 failures caused by cross-test enqueue-state pollution in the new tests. The `WP_UnitTestCase` global `$wp_styles`/`$wp_scripts` were not reset between tests. Fixed in scope by adding `setUp()` dequeue guards scoped to the exact handles this task's tests assert on, not a global reset. Second and final run fully green (467 + 261 tests, 0 failures).
- **The negative-enqueue discipline** (weight 5): the prompt named a regression precedent (premium-AssetLoader missing-screen-gate). Applied by ensuring every SEK-screen-positive assertion in the new tests is paired with an explicit non-SEK-screen negative assertion (`edit.php`, dashboard, `post.php`), not assumed from positive case alone.

**No prescribed lessons** were listed for this task; the three universals above are the load-bearing applications.

### Next action

Both Phase 6 implementation tasks (sba-6-1 + sba-6-2) are now complete. The next pending task is `sba-6-review` (dependencies satisfied). `current_phase` stays 6.
