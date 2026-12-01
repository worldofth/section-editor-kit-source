# Evaluator Result: psl-1-5 (iteration 1)

```yaml
status:
  typecheck: passed        # npm run type-check exit=0
  lint: passed             # npm run lint exit=0
  test: passed             # npm run test -- --run exit=0 (132 files, 2356 tests; zero pro/src files in output)
  build: passed            # build:free exit=0, build:premium exit=0
  type-check-pro: passed   # npm run type-check:pro exit=0
  test-pro: passed         # npm run test:pro -- --run exit=0 (17 files, 163 tests)
  php-test: passed         # make test exit=0 (free 872 tests/8280 assertions/1 skipped pre-existing; Pro 342 tests/1736 assertions)
  release-free: passed     # exit=0, "OK: every rule passed", no BYPASSED
  release-pro: passed      # exit=0, "PASS freshness", "OK: every rule passed"
  browser: passed
  overall: passed

verdict: pass
iteration: 1
```

No errors section: every mechanical check exited 0.

## Phase 1: mechanical checks (exit read off each command, logs in scratchpad)

| # | Token | Command | Exit | Evidence |
|---|---|---|---|---|
| 1 | type-check | `npm run type-check` | 0 | clean |
| 2 | lint | `npm run lint` | 0 | covers pro/ |
| 3 | test | `npm run test -- --run` | 0 | `Test Files 132 passed (132)`, `Tests 2356 passed (2356)`; `rg -c "pro/src"` over the log: exit=1 (zero Pro test files picked up) |
| 4 | build:free | `npm run build:free` | 0 | free `main-DlaXrt3o.js`, `main-6kuS8NaD.css` |
| 5 | type-check-pro | `npm run type-check:pro` | 0 | token exists in commands.json |
| 6 | test-pro | `npm run test:pro -- --run` | 0 | `Test Files 17 passed (17)`, `Tests 163 passed (163)`; token exists |
| 7 | build:premium | `npm run build:premium` | 0 | Pro `main-8zTo6zdq.js` |
| 8 | php-test | preflight: `make up SITE=free` 0, `make up SITE=premium` 0, `isAccessible` free and premium both HTTP 200; `make test` | 0 | free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1`; Pro `OK (342 tests, 1736 assertions)`. `AssetLoaderTest.php` run alone via `--testdox` in `sek_premium_php_cli`: `OK (13 tests, 25 assertions)`, with `pro/src/main.tsx` manifest keys at lines 48, 69, 80, 96 |
| 9 | release-free | `npm run release:free` | 0 | `OK: every rule passed`, no BYPASSED |
| 10 | release-pro | `npm run release:pro` | 0 | `PASS freshness`, `OK: every rule passed` |

Commands run sequentially, never two packaging commands at once.

## Phase 2: restructure completeness

- **Moves with history.** `git status --porcelain` shows 40 `R` entries and `git ls-files pro` gives 40. `git ls-files` over the old globs (`src/lib/globalSection*`, `src/hooks/useGlobalSection*`, `src/components/GlobalSection*`, `src/components/fields/GlobalSection*`, `src/admin`, `src/globalSections`) prints nothing, and `find src/admin src/globalSections` prints nothing (no stub dirs).
- **Deletion list.** `git status --porcelain | rg '^ ?D|^D'` gives exactly `build-profiles/premium.yaml`, `src/components/GreyedOutTab.tsx`, `src/components/GreyedOutTab.test.tsx` and `src/strings/upsell.ts`. That matches the table, with nothing extra deleted.
- **Source sweep (re-run).** `rg -n "globalSection|GlobalSection|global-section|__global_wrapper__|isPremiumActive|upsell|GreyedOutTab|__FEATURE_FIELD_GLOBAL_SECTION__|__FEATURE_GROUP_GLOBAL_SECTIONS__" src vite.config.ts vite-plugins build-profiles` printed `SWEEP_DONE exit=1`, so the disposition table is empty. `rg -n "global-section" src/types` gave `SWEEP_DONE exit=1`. `rg -n "@pro/|from ['\"]\.\./\.\./pro" src` gave `SWEEP_DONE exit=1`.
- **Bundle sweep (re-run after both builds).** Free dist, with `-uu -g '!*.map'`, gave `SWEEP_DONE exit=1`. The Pro dist positive control hit 5 files (`manifest.json:5`, `globalSectionsList-YOmkRhDX.js:22`, `UsageListPopup-hYJxx0sz.js:6`, `massMigrationAdmin-CID8Ci0K.js:1`, `main-8zTo6zdq.js:4`) with `SWEEP_DONE exit=0`.
- **New-symbol leak check.** The free `dist/assets` sweep gave `SWEEP_DONE exit=1`, with no leak of any moved symbol. The pattern covered GlobalSectionsTab, GlobalSectionField, globalSectionConfig, globalSectionsApi, globalSectionsExtension, useGlobalSectionOrphanReconciliation, GreyedOutTab, upsellStrings, UsageListPopup, MassMigration, SectionUsageList, SectionsListUsageButton, SectionDescentPath, global-section, `sek-mass-migration` and `sek-global-sections`.
- **One React instance.** The Pro manifest has one vendor-react chunk (`_vendor-react-D9evxmuK.js`). `pro/src/main.tsx` and each of the four `pro/src/admin/**` islands import `assets/vendor-react-D9evxmuK.js`.
- **Flags in two places.** `diff` of the sorted `__FEATURE_*__` names, `.d.ts` against `shared-config.ts` plus both Vite configs, gave exit=0 (identical).
- **Profiles collapsed.** `build-profiles/` holds only `free.yaml`. `writeBundle` and `feature-flags.json` have no live reference. The one hit is a history comment in `scripts/package-free.mjs:42` saying the build no longer emits it. `rg -n "premium\.yaml" scripts vite-plugins vite.config.ts pro package.json` gave `SWEEP_DONE exit=1`.
- **CSS input set.** With `rg -o -F | wc -l`: `.divide-y` free=0, Pro=1. `.max-h-\[300px\]` free=0, Pro=1. `.max-h-\[400px\]` free=0, Pro=1. `pro/src/index.css` carries `@import '../../src/index.css'; @source ".";`. Free's `src/index.css:27` pins only `@source "../src"`.
- **Manifest keys.** Pro manifest entries are `pro/src/main.tsx`, `pro/src/admin/{global-sections-list,mass-migration,section-usage-list,sections-list}/…`, `src/preview/preview.ts` and `src/integrations/yoast/index.ts`. `rg -n "'src/main\.tsx'|'src/admin/" .../section-editor-kit-pro/includes` gave `SWEEP_DONE exit=1`.
- **Tokens and notes.** `commands.json` parses and has `validation.test-pro` (`npm run test:pro --`) and `validation.type-check-pro`. `notes.build-profiles` truthfully describes one profile, the free default and Pro's own build.

## Phase 3: browser (agent-browser, Chrome, `--ignore-https-errors`)

Both dists were freshly rebuilt by me in Phase 1. Page scripts confirmed: premium `section-editor-kit-pro/dist/assets/main-8zTo6zdq.js`, free `section-editor-kit/dist/assets/main-DlaXrt3o.js`. Island chunk hashes were unchanged (`globalSectionsList-YOmkRhDX`, `sectionUsageList-BbKACGTR`, `sectionsListUsageButton-DrqNf2E8`, `massMigrationAdmin-CID8Ci0K`). That is the deterministic-hash case, because the compiled JS is identical. The earlier freshness proof (source maps list `pro/src/admin/…`) is the generator's. Theme was `starterkit`, switched to `sage` for the run and restored; `make isAccessible SITE=premium` gave HTTP 200 afterwards and `git status -- site/web/app/themes` is empty. My own test pages (premium 736, free 420) were force-deleted afterwards. The generator's pages 734 and 418 were left alone.

Screenshots are in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-5/handoffs/screenshots/`.

| Check | Result | Evidence |
|---|---|---|
| Premium editor loads, no console error, Global Sections tab shows | passed | Modal tabs: Sections, Global Sections, Clipboard. Console has only JQMIGRATE logs, the React DevTools info line and the iframe-sandbox warning. `eval-01-premium-modal-tabs.png` |
| Insert global section at position 2, save, read back, reload | passed | `wp post meta get 736 _sek_data` gives `content = [cta "EVAL first CTA", __global_wrapper__ {reference:{unique_id:"bdec56db-676c-4b78-9a98-8ef73728d7a3"}}, cta "EVAL second CTA"]`. After reload the `sek_data` hidden input handles are `[cta, __global_wrapper__, cta]` and it contains the `bdec56db` unique_id. `eval-02-premium-global-tab.png`, `eval-03-premium-saved.png`, `eval-04-premium-after-reload.png` |
| Islands mount and fetch | passed | `sek-global-sections` (`globalSectionsList-YOmkRhDX.js`): 1 row with a Usage button. `sek-pro-section-usage` (`sectionUsageList-BbKACGTR.js`): `#sek-section-usage-list` mounted, 2 data rows. `sek-config` (`sectionsListUsageButton-DrqNf2E8.js`): 11 rows and 11 Usage buttons injected. `sek-mass-migration` (`massMigrationAdmin-CID8Ci0K.js` with `massMigrationAdmin-BJriPcAw.css`): `#sek-mass-migration-admin` mounted, handle select populated. Screenshots `eval-island-sek-*.png`. The network log accumulates across the session, so the per-page fetch isolation is by rendered data, not a cleared log. |
| Live preview renders | passed | The "Live Preview" iframe `contentDocument` body text contains `PSL global hero` (the global section) and, after typing a `cta-1` heading, `EVAL preview heading`. Network: `POST …/sek-preview/736/full`, then `POST …/sek-preview/736/fragments` x3, and `GET …/section-editor-kit/dist/assets/preview-DEXbx2ST.js`. `eval-05-premium-live-preview.png`. Sage has no template for `cta`, so those two CTAs do not render in the preview; that is a theme fact, not a regression. |
| Free: editor loads, no Global Sections tab, section round-trips | passed | Modal tabs: Sections, Clipboard only (`eval-06-free-modal-tabs.png`). A Hero with headline "EVAL free headline" was saved. `wp post meta get 420 _sek_data` (free compose) holds `"headline":"EVAL free headline"`, and after reload the hidden input contains it (`eval-07-free-after-reload.png`). The only console error is Chrome's "Blocked attempt to show a 'beforeunload' confirmation panel for a frame that never had a user gesture". It came from navigating away after the save, and the data had already round-tripped. I did not investigate it further. |

## Phase 4: qualitative review

- **Shared config.** `vite.config.ts` and `pro/vite.config.ts` both spread `sharedViteConfig(command)` and import `manualChunks` and `sharedTestConfig` from `vite-plugins/shared-config.ts`. The aliases are the only per-tree difference (`@`, plus `@pro` for Pro), so there is no copy drift. Pro adds `root`, `outDir` and the island inputs. OK.
- **FieldType.** `src/types/index.ts` declares an empty `FieldTypeExtensions` (the lint disable is justified) and `FieldType = CoreFieldType | keyof FieldTypeExtensions`. `'global-section'` enters the union only through `declare module '@/types/index'` in `pro/src/types.ts`. `type-check:pro` and the generator's mutant demonstrate that it narrows. Sound.
- **Export narrowing.** The `git diff` shows `export` removals only on moved files. No free export that is still consumed lost its `export`. OK.
- **Predecessor scaffolding.** psl-1-4's temporary import and comment are gone from `src/main.tsx`. `pro/src/main.tsx` imports `./globalSections/register` before `initSectionEditors()`. OK.
- **Comments.** Free's comments that mention Pro are history or pre-existing:
  - `useMigrationFailureDrain.ts:30` and `lib/migrations/failures.ts:9` name the Pro plugin path.
  - `useRegisteredShortcodes.ts:4` says "premium plugin's endpoint", pre-existing and untouched by this task.
  - These are minor and not caused by this task.
- **Scope.** `git status` shows no Playwright global-setup, Makefile, `export-docs-links` or `lint:config:field-types` change (`rg -i` over the status gave exit=1). OK.

## Findings (non-blocking)

```yaml
feedback:
  - issue: "D1: free's shipped JSON schemas no longer describe `type: global-section`"
    why: "Pro-authored theme YAML using `type: global-section` now fails free's schema in VS Code validation and the `sek` CLI. docs-site's copied `section.schema.json` still lists the type, so docs and schema disagree. The generator disclosed it as D1 (pre_approved: false). It was forced by the schema-freshness test, and `lint:config` plus `lint:config:field-types` stay green."
    suggestion: "Decide in psl-1-6 or a follow-up between a Pro-side schema extension and accepting the loss. Refresh `docs-site/src/lib/field-reference/section.schema.json` in the same pass."
    files: ["site/web/app/plugins/section-editor-kit/schemas/section.schema.json", "site/web/app/plugins/section-editor-kit/schemas/post-type.schema.json", "site/web/app/plugins/section-editor-kit/schemas/field-type.schema.json", "docs-site/src/lib/field-reference/section.schema.json"]
```

The verdict is `pass`. Every validation token is green, every completeness sweep returned its expected marker, and the browser checks passed on both sites. The only finding is the disclosed D1 schema consequence, which is a decision for psl-1-6 and does not block this task.
