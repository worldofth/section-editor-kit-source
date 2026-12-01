# Generator result 1: psl-1-5

## What was implemented

Pro's TypeScript now lives in `pro/src/`, and Pro builds from its own Vite config as one module graph over `pro/src` and free's `src` (Option A). Free's `src/` carries no Pro module, string, type member or flag.

- **Moves.** 40 tracked files were moved with `git mv`: the global-sections modules (register, tab, field, wrapper config, API client, orphan hook, psl-1-3's `globalSectionsExtension` helper, each with its test) and all 26 files of `src/admin/**`. Empty stub directories (`src/globalSections`, `src/admin`) were removed with `rmdir`. Imports were repointed: Pro reaches free through `@/…` and Pro through `@pro/…`. Free never imports `@pro` (sweep below). Every `vi.mock` path that named a moved module was repointed (`RowActions.test.tsx`, `SectionUsageList.test.tsx`, `SectionsListUsageButton.test.tsx`).
- **Entries.** `src/main.tsx` is now `./index.css` and then `initSectionEditors()`. psl-1-4's temporary `import '@/globalSections/register'` and its comment are gone. `pro/src/main.tsx` imports `./index.css`, then `./globalSections/register`, then `initSectionEditors` from `@/editor/bootstrap`, and calls it under the same "registration before reconcile" comment. `register.ts` lost its `if (__FEATURE_FIELD_GLOBAL_SECTION__)` wrapper and registers unconditionally.
- **Strings.** The `globalSectionsTabLabel` entry, the `// GlobalSectionsTab` block (5 keys) and the `// GlobalSectionField` block (6 keys) moved, under their original key names, to `pro/src/strings/globalSections.ts` (`globalSectionsStrings`). `loadingEllipsis` stays in free; its comment now reads "used by ClipboardTab and by registered selector tabs". Every comment in `src/strings/*.ts` that named a moved module or key was reworded.
- **Types.** See the `FieldType` choice below. `SectionDescentPath` moved to `pro/src/types.ts`, and free's `Path` and `SectionFailurePath` docblocks no longer name it.
- **Deletions.** See the deletion table. Also deleted: `globalSectionsApi.create()` and the two types only it used (`GlobalSectionRow`, `CreateGlobalSectionInput`), with its four tests (prompt: "delete its dead `create()`").
- **Build.** P1 collapses the build to one profile. `vite-plugins/feature-flags.ts` defaults to `build-profiles/free.yaml`, loses the `'global-sections'` group, and loses `writeBundle` (the `dist/feature-flags.json` emit) along with its now-unused `resolveProfileName` and `writeFileSync`. `free.yaml` lost `global-sections: false` and its `# global-sections:` mapping line. `premium.yaml` is deleted. Free's `vite.config.ts` always writes the free dist. `isFreeBuild()`, `resolveOutDir()` and the four island inputs are gone, and the config adds `pro/**` to `test.exclude`.
- **Shared Vite module.** `vite-plugins/shared-config.ts` holds `sharedViteConfig(command)` (`base`, the `envDir` rule, the plugins `react`, `tailwindcss` and feature-flags-on-build, the `define` defaults, `server.watch`), `manualChunks` and `sharedTestConfig`. It names nothing Pro. Free's `vite.config.ts` and `pro/vite.config.ts` both import it. The `define` defaults drop the two global-section constants and add the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__`. That leaves 21 `__FEATURE_FIELD_*__` and 10 `__FEATURE_GROUP_*__` constants, plus `__FEATURE_LIVE_PREVIEW__`.
- **Pro build.** `pro/vite.config.ts` sets `root` to the repo root and aliases `@pro` → `pro/src` and `@` → `src`. Its inputs are main, preview, yoastIntegration (kept as today) and the four islands. `outDir` is the Pro plugin `dist`, with the same `manualChunks`. Its test block includes `pro/src/**/*.{test,spec}.{ts,tsx}` and uses setup file `src/test/setup.ts`. `pro/tsconfig.json` extends `../tsconfig.app.json`, adds paths `@/*` and `@pro/*`, and includes `src`, `../src` and `../vite-plugins/feature-flags.d.ts`. `pro/vite.config.ts` is type-checked by the root `tsconfig.node.json`. A probe showed that a missing literal include entry is ignored by `tsc` (exit 0), so free's type-check still runs with `pro/` deleted.
- **package.json.** `build:free` is now `npm run build`. `build:premium` is `tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts`. New scripts: `type-check:pro` and `test:pro`.
- **commands.json.** New tokens `test-pro` (`npm run test:pro --`) and `type-check-pro` (`npm run type-check:pro`). `notes.build-profiles` is rewritten. The `package-pro` note now names `pro/` and the Pro discoverable globs, and both packaging notes say "runs tsc and Vite".
- **Pro PHP.** Every `src/main.tsx` and `src/admin/…` manifest key is now `pro/src/…`: 1 in `AssetLoader.php`, and 4 island keys plus 4 `pro/src/main.tsx` keys in `AdminPages.php`. The preview key `src/preview/preview.ts` is unchanged, and the built manifest confirms it. `AssetLoaderTest.php` uses the new key. Three stale comments were reworded: two in `AdminPages.php` ("Vite builds exclude it from free profiles") and one in `AssetLoader.php`.
- **Packagers.** `dist/feature-flags.json` was removed from both `required` lists and from the comments that said Pro or free read it. `PRO_SOURCE_STATUS_PATHS` gains `pro`. A new frozen `PRO_DISCOVERABLE_CONFIG_PATHSPECS` (`pro/vite.config.*`, `pro/tsconfig*.json`) joins the snapshot. Both doc comments were rewritten for one profile and `shared-config.ts`. `package-pro.test.ts` was updated (expected set plus `pro`; new tests for `pro`/`src`/`vite.config.ts` membership and the Pro globs), and the `check-package-pro.test.ts` fixture no longer writes `dist/feature-flags.json`.
- **Free tests that exercised Pro.** These now use a neutral fixture: handle `__probe_wrapper__`, list `__probeList`, a `text` reference field. The affected tests are `ConfigContext.test.tsx`, `sectionsDataLayer.test.ts` (both blocks), `editor/bootstrap.test.tsx`, `FieldRenderer.test.tsx` (`probe-extension-field`) and `WordPressProvider.test.tsx` (`probeExtension`). The `ComponentSelectorModal.test.tsx` block was already neutral (psl-1-4), so only its comment changed. The Pro-specific originals moved to `pro/src/globalSections/savedWrapper.test.tsx` (the psl-1-4 D1 bootstrap round trip with the real `GLOBAL_SECTION_WRAPPER_CONFIG`) and `pro/src/globalSections/wrapperLists.test.tsx` (`getSectionConfig('__global_wrapper__')` and the reconcile cases).
- **Comments now false.** These were fixed: `README.md` (build lines and the profile sentence), `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` (it cited `premium.yaml`), `src/contexts/CmsContext.tsx` (the `postId` doc), `src/lib/sectionsDataLayer.ts` (the form-less list), and `src/index.css` (the allow-list comment now says a tree whose stylesheet imports this one adds its own line there). The e2e comments that say to run `build:premium` before a premium dispatch stay; they are still true.

## FieldType extension choice

**Declaration merging (the preferred form). It works.** In `src/types/index.ts`:

```ts
type CoreFieldType = | 'text' | … | 'migration-path' | 'shortcode'   // 'global-section' removed
export interface FieldTypeExtensions {}                                // eslint-disable no-empty-object-type (verified needed)
export type FieldType = CoreFieldType | keyof FieldTypeExtensions
/** … @hidden */
type ExtensionFieldConfig = { [K in keyof FieldTypeExtensions]: BaseFieldConfig & { type: K } & FieldTypeExtensions[K] }[keyof FieldTypeExtensions]
export type SectionConfigField = … | ExtensionFieldConfig
```

Pro augments it in `pro/src/types.ts` with `declare module '@/types/index' { interface FieldTypeExtensions { 'global-section': Record<never, never> } }`.

Why: the merge types the discriminated union cleanly, and a mutant proves it. Renaming Pro's key to `'probe-only'` made `tsc -p pro/tsconfig.json` fail (exit 2) at every `type: 'global-section'` literal, and the error listed `"probe-only"` inside the `SectionConfigField` union. With Pro's key in place, the narrowing `fieldConfig.type === 'global-section'` in `useGlobalSectionOrphanReconciliation.ts` compiles. In free, the key set is empty, so `ExtensionFieldConfig` is `never` and the union is unchanged.

The `@hidden` tag exists because ts-json-schema-generator failed on the mapped member: `TSJ-106 Cannot find discriminator keyword "type"`. The generator reads a hidden type as `never`, which drops it from the union, so free's schemas describe the built-in types only (see D1).

## PRO_SRC layout

```
pro/
  tsconfig.json             (extends ../tsconfig.app.json; @/* and @pro/*)
  vite.config.ts            (root = repo root; imports ../vite-plugins/shared-config)
  src/
    main.tsx                (index.css → globalSections/register → initSectionEditors())
    index.css               (@import '../../src/index.css'; @source ".")
    types.ts                (FieldTypeExtensions augmentation; SectionDescentPath)
    strings/globalSections.ts
    globalSections/         register.ts (+test), orphanEffect.test.tsx, GlobalSectionsTab (+test),
                            GlobalSectionField (+test), globalSectionConfig.ts, globalSectionsApi (+test),
                            globalSectionsExtension (+test), useGlobalSectionOrphanReconciliation (+test),
                            savedWrapper.test.tsx (new), wrapperLists.test.tsx (new)
    admin/
      global-sections-list/ index.tsx, RowActions (+test), DeleteWithUsageDialogue (+test), strings.ts
      usage/                UsageListPopup.tsx (+test)
      mass-migration/       (10 files, unchanged)
      section-usage-list/   (4 files)
      sections-list/        (4 files)
```

`UsageListPopup` keeps importing its four strings from `@pro/admin/global-sections-list/strings`, the module they were written in. That module's cross-bundle comment was updated to say so.

## Move table (old → new, all `git mv`, history follows)

| Old path | New path |
|---|---|
| src/globalSections/register.ts | pro/src/globalSections/register.ts |
| src/globalSections/register.test.tsx | pro/src/globalSections/register.test.tsx |
| src/globalSections/orphanEffect.test.tsx | pro/src/globalSections/orphanEffect.test.tsx |
| src/components/GlobalSectionsTab.tsx | pro/src/globalSections/GlobalSectionsTab.tsx |
| src/components/GlobalSectionsTab.test.tsx | pro/src/globalSections/GlobalSectionsTab.test.tsx |
| src/components/fields/GlobalSectionField.tsx | pro/src/globalSections/GlobalSectionField.tsx |
| src/components/fields/GlobalSectionField.test.tsx | pro/src/globalSections/GlobalSectionField.test.tsx |
| src/lib/globalSectionConfig.ts | pro/src/globalSections/globalSectionConfig.ts |
| src/lib/globalSectionsApi.ts | pro/src/globalSections/globalSectionsApi.ts |
| src/lib/globalSectionsApi.test.ts | pro/src/globalSections/globalSectionsApi.test.ts |
| src/lib/globalSectionsExtension.ts | pro/src/globalSections/globalSectionsExtension.ts |
| src/lib/globalSectionsExtension.test.ts | pro/src/globalSections/globalSectionsExtension.test.ts |
| src/hooks/useGlobalSectionOrphanReconciliation.ts | pro/src/globalSections/useGlobalSectionOrphanReconciliation.ts |
| src/hooks/useGlobalSectionOrphanReconciliation.test.tsx | pro/src/globalSections/useGlobalSectionOrphanReconciliation.test.tsx |
| src/admin/global-sections-list/{index.tsx, RowActions.tsx, RowActions.test.tsx, DeleteWithUsageDialogue.tsx, DeleteWithUsageDialogue.test.tsx, strings.ts} | pro/src/admin/global-sections-list/(same names) |
| src/admin/global-sections-list/UsageListPopup.tsx | pro/src/admin/usage/UsageListPopup.tsx |
| src/admin/global-sections-list/UsageListPopup.test.tsx | pro/src/admin/usage/UsageListPopup.test.tsx |
| src/admin/mass-migration/* (10 files) | pro/src/admin/mass-migration/* |
| src/admin/section-usage-list/* (4 files) | pro/src/admin/section-usage-list/* |
| src/admin/sections-list/* (4 files) | pro/src/admin/sections-list/* |

`git ls-files pro` (staged renames) gives 40. New untracked files: `pro/src/{main.tsx,index.css,types.ts,strings/globalSections.ts}`, `pro/src/globalSections/{savedWrapper,wrapperLists}.test.tsx`, `pro/{vite.config.ts,tsconfig.json}` and `vite-plugins/shared-config.ts`. Nothing beyond what `git mv` and `git rm` stage themselves was staged, and nothing was committed.

## Deletion table (authorisation list)

| Path / identifier | Tracking | Command |
|---|---|---|
| src/components/GreyedOutTab.tsx | tracked | `git rm` |
| src/components/GreyedOutTab.test.tsx | tracked | `git rm` |
| src/strings/upsell.ts | tracked (no test exists: `git ls-files src/strings`) | `git rm` |
| build-profiles/premium.yaml | tracked | `git rm` |
| psl-1-4's temporary `import '@/globalSections/register'` and its comment in src/main.tsx | tracked file, lines | Edit |
| `__FEATURE_FIELD_GLOBAL_SECTION__`, `__FEATURE_GROUP_GLOBAL_SECTIONS__` (define, .d.ts, register.ts body, tests) | tracked, lines | Edit |
| `'global-sections'` group in vite-plugins/feature-flags.ts | tracked, line | Edit |
| `writeBundle` (feature-flags.json emit) in feature-flags.ts, plus the unused `resolveProfileName` | tracked, lines | Edit |
| `globalSectionsApi.create()`, `GlobalSectionRow`, `CreateGlobalSectionInput`, the 4 create tests | tracked (moved), lines | Edit |

Preserved-identifier check: `loadingEllipsis` is still used by `src/components/ClipboardTab.tsx:95` and by Pro's tab. The other 21 field flags are still declared in the `.d.ts`, defaulted in `shared-config.ts` and pinned by `feature-flags.test.ts` (an exhaustive key list). The `check-package.mjs` Tier A/B denylist entries for `GreyedOutTab` and `upsellStrings` stay: they are release-gate tokens, not consumers.

## Gates

All gates ran sequentially from `/data/projects/wp-component-editor/` on the final source.

1. `npm run type-check` exit=0. `npm run lint` exit=0. `npm run test -- --run` exit=0: `Test Files 132 passed (132)`, `Tests 2356 passed (2356)`. The `[export-docs-links] FAILED:` lines are the expected negative-path output. `npm run build:free` exit=0: `main-qTD1cW6w.js` → `main-DlaXrt3o.js`, CSS `main-6kuS8NaD.css`, and no `feature-flags.json` in dist.
2. `npm run type-check:pro` exit=0. `npm run test:pro -- --run` exit=0: `Test Files 17 passed (17)`, `Tests 163 passed (163)`. `npm run build:premium` exit=0: `main-CYOAAHrM.js` → `main-8zTo6zdq.js`, CSS `main-UC53HLDg.css`.
3. `make up SITE=free` exit=0. `make up SITE=premium` exit=0. `make isAccessible SITE=free` returned HTTP 200, and `SITE=premium` returned HTTP 200. `make test` exit=0. Free: `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8280, Skipped: 1` (a pre-existing skip). The assertion count is 15 lower than psl-1-3's 8295, because the schema-variant guard no longer iterates a `global-section` variant (D1). Pro: `OK (342 tests, 1736 assertions)`.
4. `npm run release:free` exit=0. Every rule passed (`premium-denylist`, `source-parity`, `freshness`, …). The run printed the expected not-from-a-commit WARNING, `dist: 36 kept, 35 stripped`, and zip sha256 `fb363857950302ca7a635c9661a59511e5dab90ad119925a2d2864890dd34263`. `npm run release:pro` exit=0. Its 14 rules passed (`freshness`, `source-parity`, `vendor-tree`, `secret-value`, …), with `dist: 46 kept, 44 stripped`, sha256 `f118f6a3e99019fbf7fe7f89e251a0c545bfacfe6d7b0cb06503cca907f025fb`, and "release-input git status unchanged by packaging".
5. Source sweep: `rg -n "globalSection|GlobalSection|global-section|__global_wrapper__|isPremiumActive|upsell|GreyedOutTab|__FEATURE_FIELD_GLOBAL_SECTION__|__FEATURE_GROUP_GLOBAL_SECTIONS__" src vite.config.ts vite-plugins build-profiles` gave `SWEEP_DONE exit=1`, rerun after the final edit. There are zero hits, so the disposition table has no rows. The extra sweep `rg -n "@pro" src vite.config.ts vite-plugins` also gave exit=1.
6. Bundle sweep, free: `rg -uu -g '!*.map' -c "__global_wrapper__|globalSectionsTabLabel|installProCta|massMigrationAdmin|globalSectionsList" site/web/app/plugins/section-editor-kit/dist` gave `SWEEP_DONE exit=1`. The Pro positive control hit `manifest.json:5`, `globalSectionsList-YOmkRhDX.js:22`, `UsageListPopup-hYJxx0sz.js:6`, `main-8zTo6zdq.js:4` and `massMigrationAdmin-CID8Ci0K.js:1` (exit=0).
   - Extra free-dist sweep for moved module names (`GlobalSectionsTab|GlobalSectionField|globalSectionConfig|globalSectionsApi|globalSectionsExtension|useGlobalSectionOrphanReconciliation|GreyedOutTab|upsellStrings|UsageListPopup|MassMigration|SectionUsageList|SectionsListUsageButton|SectionDescentPath|global-section`) gave exit=1. A case-insensitive `global.?section` text sweep over the free dist found no lines, so the old `loadingEllipsis` comment no longer ships.

   | Sweep | Hit | Disposition |
   |---|---|---|
   | source (gate 5) | none | n/a |
   | free bundle (gate 6) | none | n/a |
   | Pro bundle (control) | 5 files | expected: Pro code |
7. Pro `manifest.json` has exactly one vendor-react entry, `_vendor-react-D9evxmuK.js`. The main entry and all four islands import that same chunk. The manifest has 42 entries. Its entry keys are `pro/src/main.tsx`, `pro/src/admin/global-sections-list/index.tsx`, `pro/src/admin/section-usage-list/main.tsx`, `pro/src/admin/sections-list/main.tsx`, `pro/src/admin/mass-migration/main.tsx`, `src/preview/preview.ts` and `src/integrations/yoast/index.ts`. The free manifest's entries are `src/main.tsx`, `src/preview/preview.ts` and `src/integrations/yoast/index.ts`.
8. CSS proof: see the next section.

Extra checks: `npm run check:schema` reports "Schemas are up to date". `npm run lint:config` checked 6 files and all passed. `npm run lint:config:field-types` checked 38 + 1 files and all passed, including Pro's `global-section.yaml`. `vitest run vite-plugins/feature-flags.test.ts` passed 11 tests.

## CSS proof (lesson build-input-set-is-what-the-toolchain-reads)

The classes used only in `pro/src/admin` (absent from `src/`) are `divide-y` (UsageListPopup, DeleteWithUsageDialogue), `max-h-[300px]` (DeleteWithUsageDialogue) and `max-h-[400px]` (UsageListPopup). Counts with `rg -o -F | wc -l`:

| Selector | free `main-6kuS8NaD.css` | Pro `main-UC53HLDg.css` |
|---|---|---|
| `.divide-y` | 0 | 1 |
| `.max-h-\[300px\]` | 0 | 1 |
| `.max-h-\[400px\]` | 0 | 1 |
| `.flex` (control, a free class) | 6 | 6 |

Negative probe: I deleted the `@source ".";` line from `pro/src/index.css` (after a `cp -p` backup) and rebuilt with `vite build --config pro/vite.config.ts`. Pro's CSS came out as `main-6kuS8NaD.css`, byte-for-byte the free CSS's content hash, with `.divide-y` and `.max-h-\[300px\]` both at 0. I restored the file (`cmp` identical) and rebuilt with `npm run build:premium`, which gave `main-UC53HLDg.css` again. So Pro's source line is the only thing that adds Pro's classes, and free's `@source "../src"` does not reach `pro/src`.

## Browser results

Premium site: `agent-browser close`, then open with `--ignore-https-errors`, then the login flow. The theme was `starterkit`. I switched it to `sage` for the run and restored `starterkit` afterwards. `make isAccessible SITE=premium` returned 200 after the restore, and `git status --porcelain -- site/web/app/themes` is empty. Screenshots are in `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-5/handoffs/screenshots/` and readbacks in `handoffs/`.

1. **Editor loads: PASS.** Page 734 "PSL-1-5 generator" was created with `wp post create`. Its only SEK script tag is `section-editor-kit-pro/dist/assets/main-8zTo6zdq.js`, the fresh Pro main.
2. **Global Sections tab shows: PASS.** The "Add a section" modal tabs read Sections, Global Sections, Clipboard (`gen-01-premium-modal-tabs.png`).
3. **Insert between sections, save, read back, reload: PASS.** I added two Call to Action sections, then used "Insert section at position 2", the Global Sections tab and "PSL diagnostic global" (`gen-02-premium-insertion-global-tab.png`). The card resolved the name, and I clicked Save Draft (`gen-03-premium-global-inserted.png`). `readback-premium-insert.json` reads `content[0] cta 'PSL15 first CTA'`, `content[1] __global_wrapper__ {reference: {unique_id: bdec56db-676c-4b78-9a98-8ef73728d7a3}}`, `content[2] cta 'PSL15 second CTA'`. After a reload the hidden input still holds the `unique_id` (`true`), and `readback-premium-insert-reload.json` is `cmp`-identical (`gen-04-premium-after-reload.png`).
4. **Live preview renders: PASS.** The "Live Preview" iframe rendered the page, including the global section's content "PSL global hero". Sage has no blade template for `cta`, so I added the `cta-1` Call to Action and typed the heading "PSL15 preview heading". Within about 3 s the preview iframe's HTML contained it (`true`; `gen-05-premium-live-preview.png`). After saving, the four sections read back `[cta, __global_wrapper__ {unique_id bdec56db…}, cta, cta-1 'PSL15 preview heading']`.
5. **Islands. All four mount and fetch: PASS.** Freshness: the island chunk hashes are unchanged from before the task (`globalSectionsList-YOmkRhDX`, `sectionUsageList-BbKACGTR`, `sectionsListUsageButton-DrqNf2E8`, `massMigrationAdmin-CID8Ci0K`). That is the deterministic-hash case of lesson `bundle-rebuild-precondition-for-typescript-regressions`, because the compiled JS content is identical. Freshness is proven by content instead: each island's source map `sources` now lists only `../…/pro/src/admin/<island>/…` paths, and the files carry the 18:25 rebuild mtime.
   - `admin.php?page=sek-global-sections` loads `globalSectionsList-YOmkRhDX.js`. The row's Usage button opened the popup, and it fetched "Usage for "PSL diagnostic global"", listing two pages (`gen-06-island-global-sections-usage.png`).
   - `admin.php?page=sek-pro-section-usage` loads `sectionUsageList-BbKACGTR.js`. The table rendered fetched rows: "PSL diagnostic global, Global, 2" and "hero, Regular, 1" (`gen-07-island-section-usage.png`).
   - `admin.php?page=sek-config` loads `sectionsListUsageButton-DrqNf2E8.js`. Usage buttons were injected on the rows, and one opened the popup with the fetched answer "This section is not used on any page." (`gen-08-island-sections-list-usage.png`).
   - `admin.php?page=sek-mass-migration` loads `massMigrationAdmin-CID8Ci0K.js` with `massMigrationAdmin-BJriPcAw.css` and Pro's `main-UC53HLDg.css`. It shows "Last indexed: 2026-11-24 17:57:06", and the section-handle select holds `hero`, which came from the ranked-usage fetch (`gen-09-island-mass-migration.png`).
   - The slugs come from `AdminPages.php` `add_submenu_page` (`sek-pro-section-usage`, `sek-mass-migration`, `sek-global-sections`). The Usage button is injected on free's `sek-config` page.
6. **Free site: PASS.** On page 418 "PSL-1-5 free smoke", the editor loads `main-DlaXrt3o.js`, and the modal tabs are Sections and Clipboard only (`gen-10-free-modal-tabs.png`). I added a Hero with Headline "PSL15 free smoke headline" and saved. `readback-free-smoke.json` holds the hero. After a reload the hidden input contains the headline, and `readback-free-smoke-reload.json` is `cmp`-identical (`gen-11-free-after-reload.png`).

Dev data left in place: premium page 734 and free page 418.

## Files changed

All paths are under `/data/projects/wp-component-editor/`.

- Build and config: `vite.config.ts`, `vite-plugins/shared-config.ts` (new), `vite-plugins/feature-flags.ts`, `vite-plugins/feature-flags.d.ts`, `vite-plugins/feature-flags.test.ts` (rewritten: an exhaustive constant list, the default-profile test, the `SEK_BUILD_PROFILE` mechanism, an unknown-group throw, no `writeBundle`), `build-profiles/free.yaml`, `tsconfig.node.json`, `package.json`, `pro/vite.config.ts` (new), `pro/tsconfig.json` (new).
- Pro source: `pro/src/main.tsx`, `pro/src/index.css`, `pro/src/types.ts` and `pro/src/strings/globalSections.ts` (all new), the moved files (import, string and comment repoints), and `pro/src/globalSections/{savedWrapper,wrapperLists}.test.tsx` (new).
- Free source: `src/main.tsx`, `src/index.css`, `src/types/index.ts`, `src/strings/editor.ts`, `src/strings/fields.ts`, `src/contexts/CmsContext.tsx` (comment), `src/lib/sectionsDataLayer.ts` (comment).
- Free tests: `src/editor/bootstrap.test.tsx`, `src/contexts/ConfigContext.test.tsx`, `src/lib/sectionsDataLayer.test.ts`, `src/components/fields/FieldRenderer.test.tsx`, `src/contexts/WordPressProvider.test.tsx`, `src/components/ComponentSelectorModal.test.tsx` (comment).
- Schemas (regenerated with `npm run generate:schema`): `site/web/app/plugins/section-editor-kit/schemas/{section,post-type,field-type}.schema.json`. Each lost only the `global-section` variant (−90 lines each).
- PHP: `site/web/app/plugins/section-editor-kit-pro/includes/{AssetLoader,AdminPages}.php`, `.../section-editor-kit-pro/tests/AssetLoaderTest.php`, `.../section-editor-kit/tests/ConfigTransformerTest.php`.
- Packaging: `scripts/package-free.mjs`, `scripts/package-pro.mjs`, `scripts/package-pro.test.ts`, `scripts/check-package-pro.test.ts`.
- Docs and config: `.context/praxis/config/commands.json`, `README.md`, `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` (comment).

Implementation notes (not deviations):
- `build:free` was simplified to `npm run build`, because the profile is now the default.
- `yoastIntegration` stays a Pro input, as in today's premium build; the prompt said "today's `vite.config.ts` inputs, repointed".
- `create()`'s two types were deleted with it, since `create()` was their only consumer.
- UsageListPopup's strings stay in the global-sections-list strings module.

## Deviations

- D1: I regenerated free's three JSON schemas (`npm run generate:schema`; lesson `schema-generation-invariant`), so the `global-section` variant is gone from each. Removing `'global-section'` from free's unions failed the schema-freshness Vitest test (`scripts/lint-config.test.ts`). The generator also could not process the new mapped extension member until `ExtensionFieldConfig` was tagged `@hidden`. Two consequences follow:
  - `ConfigTransformerTest::test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input` builds its variant list from the schema, so its expected form-less list was reduced to `['auto-uuid','migration-path','section-picker']`. The `'global-section'` entries in `configWithFormLessFieldsAndHandleReferences()` still cover the save path for that type.
  - User-visible effect: a theme YAML that uses `type: global-section` no longer validates against free's shipped schema. That affects VS Code YAML validation, `sek` CLI `add-section`, and `npm run lint:config` if a linted theme ever used the type (none does today; `lint:config` passes). The plan did not anticipate this. A Pro-side schema extension, or a decision to accept it, is a follow-up. The docs-site field-reference copy (`docs-site/src/lib/field-reference/section.schema.json`, refreshed by hand per README) still lists `global-section`, and I did not touch it.
  - pre_approved: false
  - budget_counted: true

In-scope fixes forced by gates: the `eslint-disable-next-line @typescript-eslint/no-empty-object-type` on the empty `FieldTypeExtensions` interface. Removing it gives a lint error, so it is needed.

## Coordination notes

- psl-1-6 (`check:free-source` and the Pro-absent checkout) inherits these facts:
  - Free's tree now names `pro/` in three config places: `vite.config.ts` `test.exclude` (`'pro/**'` and a comment), `tsconfig.node.json` include (`pro/vite.config.ts`), and `scripts/package-pro.mjs`, which is a Pro script.
  - `tsc` ignores the missing `pro/vite.config.ts` include (probed). `eslint .` lints `pro/**` from the root config.
  - Free comments that name Pro history (e.g. "psl-1-4 D1" in Pro tests only) are confined to `pro/`. The free source sweep is clean.
- psl-1-6 or a follow-up: D1's schema consequence. Pro-authored `type: global-section` YAML no longer validates against free's schema, and docs-site's copied field-reference schema still lists it.
- The evaluator template's note that "npm run build only rebuilds premium" is now false: a bare `npm run build` is the free build (commands.json `notes.build-profiles` says so).

## Lessons applied

- `refactors-replace`: no dual path survives. `isFreeBuild()`, `resolveOutDir()`, the island inputs in free's config, the flag gate in `register.ts`, `writeBundle`, `premium.yaml`, the upsell files and the dead `create()` are deleted, not kept behind a switch. The final source sweep (gate 5) and the `@pro` sweep both exit 1.
- `predecessor-scaffolding-cleanup-at-contract-shift`: psl-1-4's temporary `import '@/globalSections/register'` and its comment were deleted from `src/main.tsx`. Its "Temporary (psl-1-4)" docblock in `register.ts` was replaced, and psl-1-3's `feature-flags.json` producer and both packagers' `required` entries were removed together with the fixture in `check-package-pro.test.ts`.
- `build-input-set-is-what-the-toolchain-reads`: Pro's stylesheet carries its own `@source "."`. The negative probe (drop the line, rebuild) produced exactly the free CSS (`main-6kuS8NaD.css`) with the Pro-only selectors at 0, and the restored build has them at 1. `PRO_SOURCE_STATUS_PATHS` gained `pro`, and `PRO_DISCOVERABLE_CONFIG_PATHSPECS` names Pro's config globs.
- `feature-flag-constants-live-in-two-places`: the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` was added to the `define` defaults (`shared-config.ts`), and the two global-section constants were removed from both places. `feature-flags.test.ts` pins the exact constant set the plugin defines (32 names).
- `bundle-rebuild-precondition-for-typescript-regressions`: both bundles were rebuilt before the browser run, and the page script tags were confirmed (`main-8zTo6zdq.js` premium, `main-DlaXrt3o.js` free). Island freshness used the island chunks, not `main-*`. Their hashes are byte-identical (the deterministic-hash sub-case), so their source maps were checked for `pro/src/admin/...` paths. Both bundle sweeps exclude `*.map`.
- `ts-export-visibility-discipline`: Pro-only types were enumerated by consumer across every free export (a script over 286 exported symbols), not by name. Only `SectionDescentPath` was Pro-only, and it moved. The registries' exports stay, because Pro now consumes them across the tree boundary. No free export was narrowed. `CoreFieldType` and `ExtensionFieldConfig` are module-private because nothing imports them.
- `handoff-runtime-read`: I read psl-1-4's `generator-result-1.md` (Registry API, the temporary-import section, and the coordination list of files to move), psl-1-3's `generator-result-1.md` (helper path `src/lib/globalSectionsExtension.ts`, the `feature-flags.json` coordination note, its Pro `AdminPages.php` edits) and psl-1-2's `generator-result-1.md` (Pro `Bootstrap.php` and main-file edits). I located the manifest keys by identifier, not by the prompt's line numbers.
- `test-failures-never-out-of-scope`: the schema-freshness failure that the type change caused was fixed in scope by regeneration (D1), and so was the PHP schema-variant test it implied. Every gate in sections 1 to 4 finished green.
