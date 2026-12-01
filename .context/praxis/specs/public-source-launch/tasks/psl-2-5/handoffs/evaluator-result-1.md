# Evaluator Result: psl-2-5 (iteration 1)

```yaml
status:
  typecheck: passed   # type-check, type-check:pro
  lint: passed
  test: passed        # vitest 135 files / 2468 tests; pro 17 files / 163 tests; make test free 872 tests (1 existing skip) + premium 342 tests OK
  build: passed       # build:free, build:premium, release:free, release:pro
  browser: passed
  overall: passed
verdict: pass
iteration: 1
```

No `errors` and no `feedback` entries.

## Phase 1: mechanical checks (each exit read off its own command)

| # | Command | Exit | Note |
|---|---|---|---|
| 1a | `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4 --slice psl-2-5` | 0 | `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| 1b | `npm run check:prefix` | 1 (expected) | 6 hits in 2 files, all `psl-2-6` (`operations/release-wporg-svn.md` x5, `tests/e2e/premium/kitchen-sink.spec.ts:1355` `wp/v2/sek_global`); psl-2-2/3/4/5 each 0 |
| 2 | `type-check`, `type-check:pro`, `lint`, `test -- --run`, `test:pro -- --run`, `check:free-source` | 0 each | free-source: 277 files, 0 hits |
| 3 | `make test` | 0 | free `Tests: 872, Assertions: 8280, Skipped: 1`; premium `OK (342 tests, 1736 assertions)`, no premium skip |
| 3 | `make check-pot` / `check:schema` / `lint:config` / `lint:config:field-types` | 0 each | both `.pot` up to date |
| 4 | `build:free`, `build:premium` | 0, 0 | rebuilt by me; dists fresher than any src edit |
| 5 | `release:free`, then `release:pro` (sequential) | 0, 0 | `OK: every rule passed` each |

The remaining 6 whole-domain hits are the psl-2-6 rows only, which matches the generator's recorded figure (1331 minus 1325 for psl-2-5) and its note that the new composer row added one psl-2-5 hit that is now 0.

## Phase Sw: sweep verification

- Sw1/Sw2: `check:prefix --include-docs --slice psl-2-5` shows 5 hits in 3 files (`docs-site/.../RECIPE.md:166`, `render-pipeline.mdx:27`, `mass-migration.mdx:35,67,82`), **none in `manifest.yaml`**. These are psl-5-1's pages (informational).
- Independent literal sweep: token file of 56 `psl-2-5` literal rows plus the 3 drop rows' old names (`wcp*`), run with `rg -n -F -f` over the checker's domain (`DOMAIN_ROOTS` less `EXCLUDED_PATHS`, 1060 tracked files): **0 hits**. Regex rows (15 patterns, run via `rg -n -P -f`): 1 hit, `pro/src/admin/mass-migration/MassMigrationPage.tsx:365 className="sek-mass-migration"`, covered by the `css-classes` allowlist rule (D5 keeps CSS classes; the rule names this exact line as its example). Fine.
- Dist sweep (`rg -uu -g '!*.map'` over both plugin `dist/` trees): the same className hit in `section-editor-kit-pro/dist/assets/massMigrationAdmin-BNmhs-2i.js:799` (the CSS class in the built island, allowlisted, not a stale name). Positive control: `sekeditorp/v1` occurs 19 times in Pro dist. No stale bundle.
- Sw4 confounders untouched: `sek-preview-error`, `data-sek-*`, `sek:*` events, CSS classes and DOM ids `sek-editor`, `sek-editor__root`, `sek-mass-migration-admin`, `sek-pro-rebuild-button` still present and loaded live; dataset keys `sekGlobalSectionsRow` / `sekSectionsListRow` still in Tier A.
- Sw5 cross-check (re-run, HEAD version vs worktree over `git diff --name-only`, 113 files): 1701 distinct case-insensitive `sek|wcp` forms before, 1828 after; `comm -13 before after` forms lacking `sekeditor`: **none**; `wcp` survives only in `scripts/prefix-rename/{allowlist.yaml,mapping.yaml,reconciliation.md}` (tooling). docs-site diff: `manifest.yaml` only; the 12 changed lines are slugs/URLs and two comments, nothing else.
- Sw6: `mapping.yaml` row `theme-starterkit-composer-name` present (`sek/starterkit` to `sekeditor/starterkit`, `assigned_task: psl-2-5`); `allowlist.yaml` has no `starterkit-composer-name` rule; `reconciliation.md` diff is exactly the `sek/starterkit` line (now `row:theme-starterkit-composer-name`), `allow` 468 to 467, `row` 469 to 470, and one dated hand-edit sentence. `composer.json` names `sekeditor/starterkit`; `composer.lock` diff is only the `content-hash` line (`44f6...` to `f7e0...`, no `plugin-api-version` change; D2 recorded). `composer validate --no-check-publish` in the free `php-cli` container: `./composer.json is valid`, exit 0.

## Phase 2a: wire names on both sides

Route table (PHP `register_rest_route` namespace; callers checked with `rg` over `src/`, `pro/src/`, Pro and free plugin trees, `tests/`):

| Routes | Namespace (PHP) | Callers |
|---|---|---|
| `/clipboard`, `/clipboard/{id}`, `/render-content/{postId}`, `/shortcodes/registered` (free `RestController`, `NAMESPACE = 'sekeditor/v1'`) | `sekeditor/v1` | all on `sekeditor/v1`, including `tests/e2e/premium/kitchen-sink.spec.ts` clipboard calls (free route used from the premium site, correct) |
| `/usage/rebuild`, `/usage/sections-ranked`, `/usage/content-types-ranked`, `/sections/{handle}/usage`, `/migrations/preview|apply|apply-all`, `/global-sections` (+ `/resolve`, `/{id}`, `/{id}/usage`) (Pro `RestController`, `NAMESPACE = 'sekeditorp/v1'`) | `sekeditorp/v1` | all on `sekeditorp/v1`; `AdminPages.php` `restRoot` = `rest_url('sekeditorp/v1/')` |

`rg` for a free route under `sekeditorp/v1` and a Pro route under `sekeditor/v1`: 0 hits each. The only `sekeditor/v1` mention in Pro plugin source is the docblock sentence. Live: `wp.apiFetch('/sekeditorp/v1/global-sections')` returns the one global section; `/sek/v1/clipboard` and `/sekeditor/v1/global-sections` both return `rest_no_route`.

Handles: free `AssetLoader` registers `sekeditor-editor-script`, `sekeditor-editor-style(-n)`, `sekeditor-fonts`, `sekeditor-admin-chrome`, `sekeditor-yoast-integration`; Pro `AssetLoader` dequeues `sekeditor-editor-script`, `sekeditor-editor-style` and `sekeditor-editor-style-{n}` (exact match) and re-enqueues `sekeditor-fonts`; free ESM `script_loader_tag` compares `sekeditor-editor-script` / `sekeditor-yoast-integration`; Pro main-file filters compare `sekeditorp-editor-script`, `-global-sections-list`, `-section-usage-list`, `-sections-list-usage-button`, `-mass-migration-admin`.

Window globals: `sekeditorCurrentValues` written in `src/App.tsx:80`, read in `src/integrations/yoast/index.ts:96` (both declare the type); `__sekeditorPreviewCleanup` declared, set and cleared consistently in `src/preview/preview.ts`; `sekeditorpMassMigration` written by Pro `AdminPages.php:871` (`wp_localize_script`), read by `MassMigrationPreviewDialog.tsx:147` (type at :57), in Tier A (`scripts/check-package.mjs:156`). The three dead `wcp*` localizations and `wcpMassMigration`, `sekCurrentValues`, `__sekPreviewCleanup`, `WCP_GLOBAL` return 0 hits over the whole tree outside `scripts/prefix-rename` and `.context`; the three `wp_localize_script` calls are deleted from `AdminPages.php` (diff shows the removed lines).

Tier A / `check:free-source`: `orphaned` re-measure `rg -o -w -F orphaned src | wc -l` = 22, `rg -l -w -F orphaned src | wc -l` = 14, equal to the `EXCLUDED_TOKENS` evidence string (22 hits in 14 files). `TIER_A_IDENTIFIERS` has `sekeditorpMassMigration`, not `wcpMassMigration`.

Rewrite rule (`wp eval-file`, copied with `docker cp`, removed afterwards, both sites): `new=1 old=0`, the rule `sekeditor-preview/(\d+)/(full|fragments|popup) => index.php?sekeditor_preview_post_id=$matches[1]&sekeditor_preview_mode=$matches[2]` on both free and premium; `wp rewrite list` on premium after the Playwright runs (containers recreated) still shows it.

Screen ids: `rg -F -e 'config-editor_page_sek-' -e 'admin_page_sek-'` over both plugins and `tests` returns nothing. Live body classes: `toplevel_page_sekeditor-config`, `config-editor_page_sekeditor-config-{content-types,settings}`, `config-editor_page_sekeditor-help-resources`, `admin_page_sekeditor-starter-install`, `admin_page_sekeditor-config-edit`, `config-editor_page_sekeditorp-{global-sections,section-usage,mass-migration,licence}`.

Theme edits: three paths changed and nothing else (`starterkit/composer.json`, `starterkit/composer.lock`, `starterkit-classic/inc/helpers.php` docblock prose `sek_url()` to `starterkit_classic_url()`), all listed in the generator's "State for psl-2-6". Uncommitted by design (the commit step follows).

## Phase 2: Playwright and browser

Playwright, sequential, post-run cleanup read after each:
- `npx playwright test --project=spot-check-free --output test-results/psl-2-5-eval-free`: exit 0, 25 passed, 2 skipped (the existing premium-only chains).
- `npx playwright test --project=spot-check-premium --output test-results/psl-2-5-eval-premium`: exit 0, 33 passed.
- Cleanup: `git status site/web/app/mu-plugins` clean, `ls mu-plugins` has no leftover test plugin (`bedrock-autoloader.php`, `bedrock-disallow-indexing`, `sek-dev-hide-fs-activation-notice` are pre-existing), `git status site/web/app/themes` shows only the three intended psl-2-5 edits. The 19 changed-value e2e files named in the generator's sweep all sit under `tests/e2e/free` and `tests/e2e/premium`, both dispatched whole.

agent-browser (`close`, `--ignore-https-errors`, login `admin`/`admin`, `admin.php?page=` URLs quoted); throwaway pages 556 (free) and 1005 (premium) created from existing `_sekeditor_data` and deleted afterwards:
- Free editor (post 556): enqueued ids `sekeditor-editor-style-css`, `sekeditor-fonts-css`, `sekeditor-editor-script-js`, no `sek-` handle id. `typeof window.sekeditorCurrentValues === 'object'` (keys `page_tabs`), `typeof window.sekCurrentValues === 'undefined'`. With the iframe's `contentWindow.fetch` patched, editing Headline POSTed `https://free.sek.dev.tom-hopkins.com/sekeditor-preview/556/fragments`, status 200, response contained the new text. Save Draft: `_sekeditor_data` contains the edit, `_sek_data` is 0 bytes.
- Free admin pages: every renamed slug loads with the expected body class and no old `sek-` handle; `sek-config`, `sek-starter-install`, `sek-help-resources` return "not allowed".
- Premium editor (theme switched to `sage` for global sections, restored to `starterkit` afterwards, confirmed by `wp theme list`): ids `sekeditor-fonts-css`, `sekeditorp-editor-style-css`, `sekeditorp-editor-script-js`, exactly one module bundle (`main-J_BPAy3B.js`, plus an inline module), so Pro's dequeue of free's handle works; `sekeditorCurrentValues` object, `sekCurrentValues` undefined. Preview POST to `https://sek.dev.tom-hopkins.com/sekeditor-preview/1005/fragments`, 200, `{"fragments":{...}}` HTML of the CTA section; request body carried `"text":"PSL25 second"` (the cta-1 fragment output does not echo that field's text, so a response-text match was not used). Save: `_sekeditor_data` holds `PSL25 eval ptxt`, `_sek_data` 0 bytes.
- Premium admin pages: all renamed slugs load; the Pro islands mount (Global Sections list shows "PSL diagnostic global" with Edit | Usage | Delete; Section Usage and Mass Migration fetch `sekeditorp/v1/usage/sections-ranked`; Mass Migration reads `window.sekeditorpMassMigration` = object; the usage button script `sekeditorp-sections-list-usage-button-js` loads on the config list). Old slugs `sek-config`, `sek-global-sections`, `sek-pro-section-usage`, `sek-mass-migration`, `sek-pro-licence` return "Sorry, you are not allowed to access this page."
- Restored: premium theme `starterkit`, pages deleted, browser closed, `make isAccessible SITE=premium` 200. Screenshots in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-2-5/handoffs/screenshots/`: `eval-free-editor-preview.png`, `eval-free-config-edit.png`, `eval-premium-editor-preview.png`, `eval-premium-sekeditorp-global-sections.png`, `eval-premium-sekeditorp-section-usage.png`, `eval-premium-sekeditorp-mass-migration.png`, `eval-premium-sekeditor-config.png` (the global-sections one viewed).

## Phase 3: qualitative review

- PHPUnit enqueue tests keep paired positive and negative assertions (Pro `AssetLoaderTest` `...does_not_enqueue_on_non_sekeditor_hook` and `...on_post_edit_hook`); across the test, spec and TS diff, added and removed assertion lines balance 131 to 131, so no assertion was weakened.
- No compatibility routes, alias handles or duplicate window globals: old names return `rest_no_route` / `not allowed` / `undefined` live and 0 source hits.
- docs-site manifest edit is limited to slugs and two comment mentions; the generator records that no capture shows a URL bar. Not independently re-verified for every PNG (informational; only the slug text in YAML changed).
- The Pro `RestController` docblock was rewritten to be true after the split (D3).
- Informational residuals for later slices: `commands.json` `sek-preview-payload-capture` still names the old route and `__sekCaptures` (psl-2-6); five docs-site `--include-docs` hits (psl-5-1). Deviations D1 to D4 are as recorded by the generator and are consistent with the evidence.

## Verdict

pass (iteration 1).
