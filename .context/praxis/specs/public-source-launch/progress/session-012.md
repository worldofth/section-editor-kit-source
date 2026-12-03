## Session 12 - 2026-11-25T13:55:04Z DEVIATION SESSION

### Task: psl-2-5 - Rename slice 4: REST namespaces (sekeditor/v1, Pro split to sekeditorp/v1), script/style handles, admin page slugs and screen ids, preview route and query vars, window globals (wcp* dropped or renamed)
**Status**: passed
**Complexity**: 8hr
**Deviations**: 4 (D2 counted against budget; D1, D3 and D4 pre-approved, not counted)

The documentation step followed `documentation/deviation.md`, because the union of the generator's Deviations sections (one iteration, `generator-result-1.md`) lists D1 to D4.

### What was done

The generator completed all 73 `assigned_task: psl-2-5` rows of `scripts/prefix-rename/mapping.yaml`, plus one row it added (`theme-starterkit-composer-name`, so 74), taking each to zero hits. The method was the one psl-2-3 and psl-2-4 used: a throwaway scratchpad script imported the checker's own `loadContract`, `listDomainFiles` and `findLineHits` and replaced exactly the span of every `psl-2-5` hit with the row's `new` form, so the checker's longest-match resolution and allowlist (CSS classes, `data-sek-*`, DOM ids, `sek:*` events) carried over. The cross-check over the 107 owned files found 580 distinct case-insensitive `sek|wcp` forms before and 579 after, with every new form containing `sekeditor` and no `wcp` form left outside tooling. The change set is 112 tracked files in the monorepo (1261 insertions, 1302 deletions) and one in `docs-site`. At documentation time the monorepo shows 119 changed files in `git diff --stat` (1294 insertions, 1315 deletions), the difference being this step's five diagram headers, the flipped session-008 note and the handoff files.

**REST split.** The free `RestController` keeps the namespace `sekeditor/v1` for `/clipboard`, `/clipboard/{id}`, `/render-content/{postId}` and `/shortcodes/registered`. The Pro `RestController` moves to `sekeditorp/v1` for `/usage/rebuild`, `/usage/sections-ranked`, `/usage/content-types-ranked`, `/sections/{handle}/usage`, `/migrations/preview`, `/migrations/apply`, `/migrations/apply-all` and `/global-sections` with `/resolve`, `/{id}` and `/{id}/usage`. The bare `rest-sek-v1` row resolves by plugin path (Pro files take `sekeditorp/v1`, everything else `sekeditor/v1`), and every caller moved in the same edit set: `src/` apiFetch calls and free tests on `sekeditor/v1`; `pro/src` islands, Pro tests, Pro `AdminPages` `restRoot` joins and `tests/e2e/premium` on `sekeditorp/v1`. The evaluator confirmed no free route sits under `sekeditorp/v1` and no Pro route under `sekeditor/v1`, and that `/sek/v1/clipboard` and `/sekeditor/v1/global-sections` both answer `rest_no_route`.

**Handles.** Free `AssetLoader` registers `sekeditor-editor-script`, `sekeditor-editor-style` (and `-style-{n}`), `sekeditor-fonts`, `sekeditor-admin-chrome` and `sekeditor-yoast-integration`; Pro registers `sekeditorp-editor-script/-style`, `sekeditorp-admin-chrome` and the four island handles (`sekeditorp-global-sections-list`, `-global-sections-edit`, `-section-usage-list`, `-sections-list-usage-button`, `-mass-migration-admin`, `-usage-rebuild`). Pro's dequeue of free's `sekeditor-editor-script` and `-style` still hits (one module bundle on the premium editor page, `main-J_BPAy3B.js`), and the two ESM `script_loader_tag` filters compare the new handles. PHPUnit method names `test_sekpro_` became `test_sekeditorp_`.

**Slugs, screen ids and help tabs.** `sek-config`, `-content-types`, `-edit`, `-settings`, `sek-help-resources`, `sek-starter-install` became `sekeditor-*`; Pro's `sek-global-sections(-edit)`, `sek-mass-migration`, `sek-pro-section-usage` and `sek-pro-licence` became `sekeditorp-global-sections(-edit)`, `sekeditorp-mass-migration`, `sekeditorp-section-usage` and `sekeditorp-licence` (the Freemius `menu.slug` and parent-slug uses included). Screen ids and their `load-<screen id>` hooks moved with the slugs (`toplevel_page_sekeditor-config`, `config-editor_page_sekeditorp-*`, `admin_page_sekeditor-*`), as did the help-tab ids (`sekeditor-docs-*`, `sekeditorp-docs-*`). Live, every renamed page loads at its new slug with the expected body class and every old slug answers "Sorry, you are not allowed to access this page."

**Preview route and query vars.** `PreviewController` now registers `sekeditor-preview/(\d+)/(full|fragments|popup)` redirecting to `index.php?sekeditor_preview_post_id=$matches[1]&sekeditor_preview_mode=$matches[2]`, with the matching `registerQueryVars`, fragment URL and JS callers (`PreviewPanel.tsx`, `MassMigrationPreviewDialog.tsx`), and `_sek_r` became `_sekeditor_r`. The rule only appears after reactivation, so the generator reactivated both sites (free: deactivate and activate `section-editor-kit`; premium: deactivate Pro, deactivate free, activate free, activate Pro) rather than running `wp rewrite flush`. `wp rewrite list` then showed the new rule on both sites, and the evaluator's own `wp eval-file` check read `new=1 old=0` on both, with the rule still present after the Playwright runs.

**Window globals.** `sekCurrentValues` became `sekeditorCurrentValues` (writer `src/App.tsx`, reader `src/integrations/yoast/index.ts`), `__sekPreviewCleanup` became `__sekeditorPreviewCleanup`, and `wcpMassMigration` became `sekeditorpMassMigration` (writer Pro `AdminPages::enqueueMassMigrationScript`, reader `MassMigrationPreviewDialog.tsx`, 30 e2e hits, and `TIER_A_IDENTIFIERS` in `scripts/check-package.mjs:156`). The test locals `WCP_GLOBAL` and `setupWcpMassMigration` became `SEKEDITORP_GLOBAL` and `setupSekeditorpMassMigration`.

**Dropped `wcp*` localizations.** The three `wp_localize_script` calls for `wcpGlobalSectionsList`, `wcpSectionUsageList` and `wcpSectionsListUsageButton` were deleted outright from Pro `AdminPages.php`, each with its inline three-key `$cmsData` array (`restRoot`, `nonce`, `adminUrl`) and comment (46 lines). The proof they were unused is that a tree-wide search found the three names only on those three calls, no reader exists in `pro/src/`, `src/`, `tests/e2e/`, PHPUnit or either `dist/`, and the three islands still mount and fetch live because they take REST context from `wpApiSettings` via `wp-api-fetch`.

**Tier A change and `check:free-source` re-measure.** The `TIER_A_IDENTIFIERS` entry became `sekeditorpMassMigration`. The `orphaned` exclusion evidence in `scripts/check-free-source.mjs` (22 whole-identifier hits in 14 free files) was re-measured by both the generator and the evaluator as 22 and 14, every hit being generic reconciliation or `lostValues` prose, so the evidence string needed no edit. `npm run check:free-source` exits 0 (277 files scanned, 0 hits). One precision note: the generator's handoff says `scripts/check-package-pro.test.ts` moved with the Tier A entry, but its one-line diff is the Freemius `menu.slug` fixture (`sek-pro-licence` to `sekeditorp-licence`), not the identifier; no test file names `wcpMassMigration` or its replacement.

**Starterkit Composer package name.** A maker decision of 2026-11-25 added the mapping row `theme-starterkit-composer-name` (`sek/starterkit` to `sekeditor/starterkit`, `psl-2-5`) and deleted the `starterkit-composer-name` allowlist rule. `site/web/app/themes/starterkit/composer.json` line 2 now names `sekeditor/starterkit`, and `composer.lock` carries only the new `content-hash` (`44f6...` to `f7e0...`); see D1 and D2.

**docs-site manifest.** `docs-site/src/assets/screenshots/manifest.yaml` changed 12 lines (nine `source.url` values plus three comment or description mentions): `sek-config` x3, `sek-config-edit`, `sek-pro-section-usage`, `sek-mass-migration` x4, `sek-global-sections`, `sek-global-sections-edit`, `sek-starter-install`, all to their new slugs. This is a nested-repo edit, committed by the orchestrator as `[psl-2-5]: chore - Rename admin page slugs in screenshot manifest`. No capture shows a URL bar: the generator opened `config-editor-section-list.png` and `premium-mass-migration-admin.png` and found page content only, and the slugs appear only as capture-source URLs and YAML comments. No recapture is needed. With `--include-docs`, `--slice psl-2-5` shows no hit in `manifest.yaml`; five hits remain in `RECIPE.md:166`, `render-pipeline.mdx:27` and `mass-migration.mdx:35,67,82`, which are psl-5-1's pages.

### Deviations from Plan

**Expected approach:** a purely mechanical, row-driven rename over the 73 mapping rows, with `reconcile.mjs` regenerating `reconciliation.md` and a composer lock refresh limited to the `content-hash` line.

**Reality required:**
- D1 (pre-approved, not counted): the starterkit Composer-name row was added and `reconciliation.md` hand-edited because `reconcile.mjs` was not to be run. The hand edits were the `sek/starterkit` line (now `row:theme-starterkit-composer-name`), the Disposition summary (`allow` 467, `row` 470) and one dated sentence; the file's header "Do not edit by hand" line is untouched and the Baseline tables stay psl-2-1's. The evaluator's total arithmetic reads 74 `psl-2-5` rows.
- D2 (runtime, counted): `composer update --lock --no-install` (Composer 2.9.5 in the free `php-cli` container) changed `vlucas/phpdotenv` v5.7.0's `source.url` and `dist.url` to `github.com/phpdotenv/phpdotenv` besides the hash, a Packagist metadata drift with no version moved. The prompt called any change beyond `content-hash` (and `plugin-api-version`) a stop, so the generator restored the lock with `git checkout -- composer.lock` and hand-applied only the composer-computed hash. `composer validate --no-check-publish` exits 0 and the diff is exactly one line.
- D3 (pre-approved, not counted): the Pro `RestController` docblock was rewritten by hand, because the mechanical substitution produced "does NOT introduce a sekeditorp/v1 parallel namespace", which is false after the split. It now reads that Pro's routes live in their own `sekeditorp/v1` namespace, split from the free plugin's `sekeditor/v1` (spec decision D6). The `rest-sek-pro-v1` row's note sanctioned it.
- D4 (pre-approved, not counted): docs-site pages other than the screenshot manifest were left at old names (five `--include-docs` hits), as the prompt assigned them to psl-5-1.

**Why the deviation:**
- The maker's 2026-11-25 decision pulled the starterkit Composer name into this slice, and the prompt instructed the hand edit of `reconciliation.md` (D1).
- A third-party metadata change in Packagist surfaced during the lock refresh and was outside what the prompt allowed (D2).
- The split of the namespace made a docblock sentence false (D3), and docs-site is a nested repo outside this slice's domain (D4).

**What assumption was wrong:**
That a `composer update --lock --no-install` touches only the `content-hash` line. Packagist metadata drifted for an unrelated package, so a lock refresh is not self-contained any more.

**What this teaches us:**
- The row-driven checker reuse keeps scope exact: the generator's cross-check held at 580 to 579 forms with every new form containing `sekeditor`, so the rename added nothing a stricter sweep would reject.
- A refresh tool's output must be read as a diff, not trusted by its exit code, and a hand-applied computed hash is an acceptable fallback when `composer validate` still passes.

**Impact on remaining tasks:**
- psl-2-6 owns the six whole-domain hits left (five in `operations/release-wporg-svn.md` and one `wp/v2/sek_global` in `tests/e2e/premium/kitchen-sink.spec.ts:1355`), the two preview diagrams, `commands.json` prose and the kit ZIP rebuild, and it must find the three theme paths committed and clean before it builds the ZIP.
- psl-5-1 owns the five docs-site hits.
- No plan or spec edit is needed.

### Disposition Shifts

**Reinforced patterns:**
- Reusing the checker's own span resolution (not a blanket regex) for a rename slice holds up across a fourth slice with a wire contract.
- Cross-source parity tables (route, handle, slug, global) with live proof on both sites catch a mismatched pair faster than a unit suite.

**Challenged patterns:**
- Treating a lockfile refresh as a one-line hash change (D2).

**New patterns emerged:**
- A generated artefact that says "do not edit by hand" can still be hand-edited under an explicit prompt instruction when the generator is not to be run, provided the session records exactly which lines changed.

### Validations

- `npm run check:prefix -- --slice psl-2-2 --slice psl-2-3 --slice psl-2-4 --slice psl-2-5`: exit 0 (`clean: 0 hits`, 1029 files scanned, 31 binary skipped). Whole domain `npm run check:prefix`: exit 1 by design with 6 hits in 2 files, all `psl-2-6` (1331 before this slice, of which 1325 were `psl-2-5`; the added composer row's one hit is now 0). `--include-docs --slice psl-2-5`: 5 hits in 3 files, none in `manifest.yaml`.
- Type-check, type-check:pro, lint: PASS. Vitest 135 files / 2468 tests and `test:pro` 17 files / 163 tests: PASS. `check:free-source`: PASS (277 files, 0 hits).
- `make test`: PASS (free 872 tests, 8280 assertions, 1 existing skip; Premium 342 tests, 1736 assertions). `make check-pot`, `check:schema`, `lint:config`, `lint:config:field-types`: PASS.
- `build:free`, `build:premium`, `release:free`, `release:pro` (run sequentially): PASS, both dists newer than the last source edit and content-grepped for the new tokens.
- Playwright (sequential): `spot-check-free` 25 passed, 2 skipped (the existing premium-only chains); `spot-check-premium` 33 passed. The 19 changed-value e2e files all lie under `tests/e2e/free` and `tests/e2e/premium`, which both ran whole.
- Browser (agent-browser, both sites, generator and evaluator): handles, globals, rewrite rule, save round trips (`_sekeditor_data` holds the edit, `_sek_data` empty), live-preview `POST /sekeditor-preview/{id}/fragments` returning 200 with the edited value in the body, every renamed page at its new slug and every old slug refused, the four Pro islands mounting and fetching `sekeditorp/v1`. The premium dev theme `starterkit` has no `global.yaml`, so Pro registers no `/global-sections` routes there (pre-existing gate); global-section checks ran under `sage` and the theme was restored.
- Evaluator verdict: pass, iteration 1, no errors or feedback entries.

### Issues encountered and fixed

- The Composer lock refresh drift (D2) was restored and re-applied as the single hash line.
- A comment-only docblock edit to Pro `RestController` came after gate 3; `php -l` and the `check:prefix` slice gate were re-run, and `make test` was not (recorded by the generator).

### Learnings

- Pattern discovered: take the scope of a rename slice from `assigned_task` in the live mapping, not from the prompt's examples; `sek-pro-licence`, `test_sekpro_` and `_sek_r` came from the mapping.
- Gotcha found: `wcp*` names were three dead localizations, so they were deleted, not renamed; only `wcpMassMigration` had a reader.
- Integration point: renaming the preview route needs reactivation of both plugins to flush the rewrite rule, and the premium site needs Pro deactivated before free.

### Lessons Applied

`string-rename-breaks-value-asserting-e2e-specs` — The generator swept `tests/e2e/` by the stable substring of every new value (19 files matched) and ran both Playwright projects whole (25 passed plus 2 skipped, 33 passed); the evaluator re-ran both.
`bundle-rebuild-precondition-for-typescript-regressions` — `build:free` and `build:premium` ran before any browser step, with no `src/` or `pro/src/` file newer than either dist, and the four island chunks were content-grepped for `sekeditorp/v1` present and `sek/v1` absent.
`negative-enqueue-assertion-discipline` — The renamed PHPUnit enqueue tests keep their paired positive and negative assertions (`AdminChromeEnqueueTest::test_nothing_enqueues_on_non_sekeditor_screen_edit_php`, Pro `AssetLoaderTest` `does_not_enqueue_on_non_sekeditor_hook`); the evaluator counted 131 added against 131 removed assertion lines across the test diff.
`cross-source-schema-parity` — Each wire name has its PHP and TS sides listed in the route, handle, slug and window-global tables and checked by `rg` plus live reads (the evaluator re-derived the route table independently).
`handoff-runtime-read` — The generator read psl-2-4's "State for psl-2-5" and the live `mapping.yaml` (73 rows), not the prompt's lists.
`sequential-single-file-reshape` — Files that earlier slices edited (both `AdminPages.php`, both `AssetLoader.php`, the Pro `RestController`, the main plugin files) were edited row-by-row so earlier slices' forms stayed untouched.
Universal lessons visible in the code: `test-failures-never-out-of-scope` (every red gate was fixed in-slice, including the one-line `RestController` docblock re-check) and `agent-git-discipline` (nothing staged or committed; the lock was restored with `git checkout -- composer.lock`, a path-scoped restore the prompt prescribed).

### Assumption Validation Log audit

`rg -n 'Assumption Validation Log' spec.md` returns `spec.md:88: ### Assumption Validation Log`, so the spec has an AVL (A1 to A8). The manifest and the task prompt name no row for this task. The prompt states that no row flips here (A3 is psl-2-7's). A1 is already Refined; A2 to A8 stay Pending, and this task's evidence (a zero-hit sweep for four of five rename slices, with psl-2-6 still to run) supports A3 only partially and the A3 row is closed by psl-2-7, so no cell is edited and `git diff -- spec.md` is empty by design.

### Diagram evaluation

All five listed diagrams were swept. `/mermaid-diagram` is not available in this dispatched step, so each header was marked outdated by editing `status` to `outdated`, `updated` to 2026-11-25 and appending a changelog entry (the same fields `update-status` writes). Render left to the main thread for all five diagrams (only the front matter changed; no Mermaid fence was touched).

- `architecture/overall-architecture.md`: sweep `rg -n -i '\bwce|wceCurrentValues|wp-component-editor\.php'` hit in changelog and body lines (`wce-sections.blade.php`, `wpce/v1`, `wce/v1/...`, `wcepro-*` handles, `wp_wce_section_usage`, `wce-config`). Decision: marked outdated with the prompt's reason (maker decision at task creation: mark, not rewrite).
- `architecture/crud-operations.md`: hit (`wce/v1/clipboard` participant, `GET /wce/v1/clipboard` and the `DELETE`/`POST` rows, `wce/v1/global-sections`). Marked outdated.
- `architecture/wordpress-integration-bridge.md`: hit (`wce-yoast-integration`, `window.wceCurrentValues`, the diagram prose). Marked outdated.
- `preview/initial-load-sequence.md`: sweep `rg -n 'sek-preview|sek_preview|__sekPreviewCleanup'` hit (participant, `POST /sek-preview/{postId}/full`). Marked outdated with a reason naming psl-2-6.
- `preview/live-update-cycle.md`: hit (participant, `POST /sek-preview/{postId}/full` and `/fragments`). Marked outdated with a reason naming psl-2-6.

### Coordination Notes

The register sweep `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md` found these open notes at the start of this step. One is addressed to psl-2-5 and is closed here; two address owners that already passed and are left as found; five address later owners and are re-carried below; the three duplicate copies under session-006 were left as the older copies of the session-007 originals.

Closed by this task, flipped in place at its source `progress/session-008.md:53` with the body verbatim and a resolved clause. Evidence per named item: the `TIER_A_IDENTIFIERS` entry reads `sekeditorpMassMigration` at `scripts/check-package.mjs:156` (the landed change keeps it true); the `orphaned` exclusion at `scripts/check-free-source.mjs:106` records 22 hits in 14 files, equal to the generator's and the evaluator's re-measure; `check:free-source` exits 0 with 277 files and 0 hits; no test file names the old or new Tier A identifier, so the note's "tests must follow the new entry" holds trivially (the one `check-package-pro.test.ts` edit is the `menu.slug` fixture).

COORDINATION-NOTE (closed: psl-2-5, from psl-2-1): [psl-2-1 → psl-2-5] scripts/check-package.mjs, scripts/check-free-source.mjs — `window-wcp-mass-migration` renames the `TIER_A_IDENTIFIERS` entry `wcpMassMigration` in `check-package.mjs`, which `check-free-source.mjs` imports (resolved: psl-2-5 renamed it to `sekeditorpMassMigration` and re-measured `orphaned` as 22 hits in 14 free files, evidence string unchanged)

Left as found, owners already passed (not closed by this task; see the handoff): the notes `[psl-2-2 → psl-2-3]` (`session-009.md:70`, `scripts/plugin-check.sh` MARK_RE, which now reads `section-editor-kit|SEKEditor\\|sekeditor_` at `scripts/plugin-check.sh:62`) and `[psl-2-2 → psl-2-4]` (`session-009.md:72`, `FREE/composer.lock` reference hash) still read open in their origin session.

Re-carried to later owners, origin tag and body verbatim from the origin session (copied from `session-007.md:144,146,148` and `session-010.md:117,119`).

COORDINATION-NOTE (closed: psl-4-2; re-addressed to psl-4-3): [psl-1-6, re-carried → psl-4-2] playwright.config.ts, tests/e2e/shared/global-setup.ts — the free-only-stack Playwright run is unproven: with Pro present, `--project=spot-check-free` still fails in `globalSetup` (`Premium Docker site is not accessible ... HTTP 404`) once the premium stack is down, because the setup keys on Pro's presence and cannot see the project selection (Playwright 1.59.1); only `playwright test --list --project=spot-check-free` was proven in a Pro-absent scratch copy (27 tests, no premium project). Task creation for psl-4-2 should add a `spot-check-free` Playwright run on a free-only stack (a clone with no Pro plugin and no `docker/premium-site/`, run with `SITE=free`, since the Makefile default is `SITE ?= premium`), a scope its plan does not carry today; psl-1-review confirmed psl-4-2 as owner (the maker accepted it in `human-decision-result-1.md`), so the run is required there (deferred: psl-4-2's gate is a clone, `npm ci`, the free build and a `dist/` byte-compare with no Playwright run, and psl-1-6 cannot prove a stack the export has not produced); original token at session-006.md:111 — re-addressed to psl-4-3 at session-030 by the maker task-creation decision (2026-11-27); see the open token [psl-1-6, re-addressed → psl-4-3] in session-030.md.

COORDINATION-NOTE (open): [psl-1-6, re-carried → psl-4-1] Makefile, docker/premium-site/ — the export must not carry `docker/premium-site/` (D12), and the Makefile default `SITE ?= premium` means every target (`make up`, `make check-pot`, `npm run check:pot`) then needs `SITE=free` or fails loudly in a free-only checkout; `docs-site/` is required by `check:docs-links` (exit 2 without it) and its two Vitest cases skip with a logged reason (deferred: the export manifest and the Makefile default belong to the Phase 4 export, outside this toolchain task); original token at session-006.md:116

COORDINATION-NOTE (closed: psl-5-1): [psl-1-review, re-carried → psl-5-1] docs-site/src/lib/field-reference/section.schema.json — psl-1-5 D1 removed `type: global-section` from free's committed schema (the free-schema loss is accepted, with no Pro-side schema extension, per M1 and the maker's decision), but the docs-site copy still lists it, which breaks the copy's byte-identical contract with free's schema; psl-5-1 refreshes it per the bullet added to `project-plan.md` (refresh the copy from free's committed schema, then `npm run generate:field-reference`; `global-sections-authoring.mdx` keeps documenting the type in prose) (deferred: docs-site is a nested repo this review's fixes did not touch, and the refresh belongs to the Phase 5 docs work; closes when psl-5-1's trace shows the docs-site copy equals free's schema)

COORDINATION-NOTE (closed: psl-5-1): [psl-2-3, re-carried → psl-5-1] `docs-site/src/content/docs/getting-started/demo-sections.mdx` pins the old `PAGE_PHP_REPLACEMENT` text including `$sek_out`, plus `defining-sections/render-sections-template-tag.mdx`, `defining-sections/render-pipeline.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`, `core-concepts/handles-and-blade.mdx` name the old function and filter names (`sek_render_sections`, `sek_text`, `sek_image`, `sek()`, `SEK_*`). A docs page showing a theme helper takes `starterkit_*` per row notes. `npm run check:docs-links` does not validate these pages, so the drift is out-of-scope for psl-2-3; docs-site is a nested repo owned by psl-5-1. (deferred: docs-site is a nested repo; psl-2-3 edits only the main repo)

COORDINATION-NOTE (closed: psl-2-6, from psl-2-3): [psl-2-3, re-carried → psl-2-6] `.context/praxis/config/commands.json` lines ~146–147 and ~165 (`sek_bootstrap()`, `sek()`, `sek_extension_registry()` under `wp-eval-bootstrap-globals`), and `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`, `plugin-main-file-is-not-global-scope.md` and others name `SEK_VERSION` and `SEK_PRO_REQUIRES_SEK_VERSION`. These are praxis files owned by psl-2-6's documentation sweep. (deferred: praxis config and lessons are out-of-scope for the main repo rename; psl-2-6 owns the praxis stratum) (closed for the commands.json items: lines 146, 147 and 165 now read sekeditor_bootstrap(), sekeditor() and sekeditor_extension_registry(); the lessons items are re-carried to psl-2-review in session-013)

Opened by this task, from the generator's out-of-scope findings.

COORDINATION-NOTE (closed: psl-5-1): [psl-2-5 → psl-5-1] docs-site/src/assets/screenshots/RECIPE.md:166 (`sek/v1/usage`), docs-site/src/content/docs/defining-sections/render-pipeline.mdx:27 (`sek/v1/render-content`), docs-site/src/content/docs/schema-evolution/mass-migration.mdx:35,67,82 (`sek/v1/migrations`) — five `check:prefix --include-docs --slice psl-2-5` hits still name the old REST namespace; the correct forms are `sekeditor/v1/render-content` and `sekeditorp/v1/usage` and `sekeditorp/v1/migrations` (deferred: docs-site pages other than the screenshot manifest are psl-5-1's by the prompt, D4)

COORDINATION-NOTE (closed: psl-2-6, from psl-2-5): [psl-2-5 → psl-2-6] .context/praxis/config/commands.json `browser-testing.sek-preview-payload-capture` — the snippet still names the old `sek-preview` route and `__sekCaptures` in prose, and it must name `sekeditor-preview` (deferred: commands.json prose is psl-2-6's stratum) (closed: commands.json lines 105 and 163 now name sekeditor-preview; the JSON key sek-preview-payload-capture and the snippet-local variable __sekCaptures are citation key and test-harness name, not product identifiers, and the checker passes)

COORDINATION-NOTE (closed: psl-2-6, from psl-2-5): [psl-2-5 → psl-2-6] site/web/app/themes/starterkit/composer.json, site/web/app/themes/starterkit/composer.lock, site/web/app/themes/starterkit-classic/inc/helpers.php — these three theme paths changed in this task and are committed with it; psl-2-6 confirms `git status --porcelain -- site/web/app/themes/` is empty before it builds the kit ZIP, and `composer.lock` carries only the `content-hash` line change while `vlucas/phpdotenv`'s Packagist URL drift (D2) is deliberately not applied (deferred: the kit ZIP build is psl-2-6's) (closed: git status --porcelain -- site/web/app/themes/ was empty before and after the psl-2-6 build:kit run)

No capture shows an old slug in a URL bar, so no `[psl-2-5 → psl-5-1]` retake note is emitted.

review-addressed, no token: the evaluator's remark that the "no capture shows a URL bar" claim was not re-verified for every PNG is informational only (only the slug text in YAML changed).

### AVL (Step 3a)

No row flips here. A3 is psl-2-7's.

### Next action

psl-2-6 runs next: slice 5 renames readmes, plugin docs, root docs, diagrams and `commands.json` prose, regenerates both `.pot` files and rebuilds the starter-kit ZIP. It starts with the theme trees committed and clean (three paths from this task) and carries the six whole-domain hits and the two outdated preview diagrams.

---
