# Generator: psl-1-5 — Move Pro's TypeScript to `pro/src/`, give Pro its own build, collapse to one build profile

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator implementing a restructure that moves files and removes the old build profile and flag. This adapts `.context/praxis/templates/generator/refactor.md`: read its sections "What's Being Removed — Annotate Git-Tracking Status", "Directory `git mv` Mechanics", "Deletion List as Authorisation Contract" and "Interface-Extension Pre-Sweep" before you start; they govern this task. The old layout must not survive.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`, `PRO_SRC` = `pro/src` (root; you create it).

## Why this task exists

Spec requirement (Source split): "Free `src/` contains no Pro code: no Pro modules, no Pro-only strings, no Pro-only type members, no flag that exists only to gate Pro", and "Pro builds from `pro/src/` plus free `src/` as one module graph, and keeps its current behaviour: the Global Sections tab, the global-section field, orphan reconciliation, the four admin islands and the upsell path." Plan decision P2 deletes the upsell (Pro is unsold), so "the upsell path" becomes "no tab when global sections are off". Plan decision P1 collapses the build profiles: once global sections register at runtime, `free.yaml` and `premium.yaml` differ by nothing.

## Predecessor output: read live before you plan

Glob each predecessor's `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and read the highest number, plus its progress session (lesson `handoff-runtime-read`):

- **psl-1-4** (authoritative for the registries): its `## Registry API` section (exact signatures and module paths of `registerFieldComponent`, `registerSelectorTab`, `registerSectionList`, `registerEditorEffect`, `isRegisteredSectionConfig`, `getSectionLists`, `initSectionEditors` in `src/editor/bootstrap.tsx`), the contents of `src/globalSections/register.ts`, and the **temporary flag-gated import** of it in `src/main.tsx`, which you delete.
- **psl-1-3**: the `extensions` record and the typed narrow helper beside the global-sections modules (its handoff names the path and export); it moves with them. psl-1-3 left `vite-plugins/feature-flags.ts`'s `writeBundle` and the packagers' `dist/feature-flags.json` requirement for you; nothing reads that file at runtime any more (all three data-cms producers stopped emitting `featureFlagsUrl` in psl-1-3; confirm with `rg -n "feature-flags\.json" site/web/app/plugins -g '!**/vendor/**' -g '!**/dist/**'`).
- **psl-1-2 and psl-1-3 in Pro's PHP**: psl-1-2 edited `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` and Pro's main file; psl-1-3 edited `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` (Pro's own `$cmsData`), the same file whose manifest keys you repoint. Read both handoffs before editing those files.
- **psl-1-1**: its tests may sit in files you neutralise.

Read the current state of every file below before changing it. Line numbers here are advisory; locate by identifier.

## Read first (runtime-read list)

- Build: `vite.config.ts` (`resolveOutDir()`, `isFreeBuild()`, the `define` block with `__FEATURE_GROUP_GLOBAL_SECTIONS__` and `__FEATURE_FIELD_GLOBAL_SECTION__`, the four `src/admin/…` inputs behind `!isFreeBuild()`, `manualChunks`, the `test` block's `include` and `exclude`), `vite-plugins/feature-flags.ts` (the `'global-sections'` group, the default profile `build-profiles/premium.yaml`, `writeBundle`), `vite-plugins/feature-flags.d.ts` (the two global-section declarations; `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` is declared but absent from `vite.config.ts`'s `define`), `vite-plugins/feature-flags.test.ts`, `build-profiles/free.yaml`, `build-profiles/premium.yaml`, `tsconfig.json`, `tsconfig.app.json` (`include: ["src", "vite-plugins/feature-flags.d.ts"]`), `tsconfig.node.json` (includes `vite.config.ts`, `scripts/*.test.ts`, `vite-plugins/**/*.ts`), `eslint.config.js` (`files: ['**/*.{ts,tsx}']`), `src/index.css` (the `@source "../src"` allow-list and its comment), `package.json` scripts.
- Packaging: `scripts/package-free.mjs` (`assertFinalTree()`'s `required` list includes `dist/feature-flags.json`), `scripts/package-pro.mjs` (`PRO_SOURCE_STATUS_PATHS`, `DISCOVERABLE_CONFIG_PATHSPECS`, its own `required` list with `dist/feature-flags.json`, the comments that say Pro reads `feature-flags.json` and that `premium.yaml` decides the islands), `scripts/check-package-pro.mjs` (the freshness rule runs `npm run build:premium`), `scripts/package-pro.test.ts`, `scripts/check-package-pro.test.ts` (it writes `dist/feature-flags.json` into a fixture).
- Pro PHP manifest keys: `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` (`$this->manifest['src/main.tsx']`; the preview key `src/preview/preview.ts` stays), `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` (`src/admin/global-sections-list/index.tsx`, `src/admin/section-usage-list/main.tsx`, `src/admin/sections-list/main.tsx`, `src/admin/mass-migration/main.tsx`, and four `src/main.tsx` reads), `site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php` (asserts manifest keys). Find all with `rg -n "src/main\.tsx|src/admin/" site/web/app/plugins/section-editor-kit-pro tests/e2e`.
- Moving modules (from psl-1-4's state): `src/globalSections/register.ts`; `src/components/GlobalSectionsTab.tsx`; `src/components/fields/GlobalSectionField.tsx`; `src/lib/globalSectionConfig.ts`; `src/lib/globalSectionsApi.ts` (delete its dead `create()`); `src/hooks/useGlobalSectionOrphanReconciliation.ts`; psl-1-3's helper; each with its test; all of `src/admin/**` (26 tracked files in four folders).
- Strings: `src/strings/editor.ts` (`globalSectionsTabLabel`, the `// GlobalSectionsTab` block; `loadingEllipsis` stays, ClipboardTab uses it), `src/strings/fields.ts` (the `// GlobalSectionField` block).
- Types: `src/types/index.ts` (`'global-section'` in the `FieldType` union and the `SectionConfigField` union member `BaseFieldConfig & { type: 'global-section' }`; `SectionDescentPath`, whose only consumer is the mass-migration admin; any other type only Pro modules consume: `MassMigrationPage` and `section_path` appear here today).
- Tests in free that exercise Pro: `src/components/ComponentSelectorModal.test.tsx` (the global-sections block), `src/contexts/ConfigContext.test.tsx` and `src/lib/sectionsDataLayer.test.ts` (the `__global_wrapper__` cases). Enumerate with `rg -ln "__global_wrapper__|GLOBAL_SECTION_WRAPPER_CONFIG|globalSectionsApi|GlobalSectionsTab|GlobalSectionField" src --glob '*.test.*'`.
- `.context/praxis/lessons/build-input-set-is-what-the-toolchain-reads.md` and `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md`.

## What to build

### 1. Moves (`git mv`, so history follows)

Global sections to `PRO_SRC` (`register.ts`, the tab, the field, the wrapper config, the API client, the orphan hook, psl-1-3's helper, each with its test); `src/admin/**` to `PRO_SRC/admin/**` (file `global-sections-list/UsageListPopup.tsx` and its test under a usage folder, per `.context/praxis/research/pro-free-source-split.md` §1, and update its importers). Choose a layout under `PRO_SRC` and record it. After each directory move, check for an empty stub directory and remove it. Then repoint imports: Pro modules import free code through `@/…` and Pro code through `@pro/…`; free code never imports `@pro`. Before moving, run the interface-extension pre-sweep for every moved module (`rg -l "<module stem>" src pro tests`), including `vi.mock` paths in tests, which break silently when a module moves.

Strings: the GlobalSectionsTab and GlobalSectionField blocks and `globalSectionsTabLabel` move to `PRO_SRC/strings/globalSections.ts`.

Types: `'global-section'` leaves free's unions. Pro extends the field-type set through an exported free interface (for example `FieldTypeExtensions`, with free's `FieldType = CoreFieldType | keyof FieldTypeExtensions`, which Pro augments by declaration merging), or, if merging cannot type the `SectionConfigField` discriminated union cleanly, free's union keeps a generic string-keyed extension member. Try the merging form first; record the choice and why. `SectionDescentPath` and every other type whose only consumers are Pro modules move to `PRO_SRC`; enumerate candidates by consumer (`rg -l "<TypeName>" src pro`), not by name guess.

### 2. Deletions (the authorisation list; all `tracked` → `git rm`)

Per P2: `src/components/GreyedOutTab.tsx`, `src/components/GreyedOutTab.test.tsx`, `src/strings/upsell.ts` (and its test if one exists; check `git ls-files`). Per P1: `build-profiles/premium.yaml`. From psl-1-4: the temporary flag-gated import of `register.ts` in `src/main.tsx` (lesson `predecessor-scaffolding-cleanup-at-contract-shift`). From the flag: every `__FEATURE_FIELD_GLOBAL_SECTION__` and `__FEATURE_GROUP_GLOBAL_SECTIONS__` reference in free code, `define` and the `.d.ts`, plus the `'global-sections'` group in `feature-flags.ts`. Delete nothing else that merely looks unused.

### 3. Pro's build

- `pro/src/main.tsx`: imports `./index.css` (Pro's stylesheet) first, then `./globalSections/register` (or your path), then `initSectionEditors` from `@/editor/bootstrap`, then calls it, with the same "registration before init" comment psl-1-4 wrote.
- `pro/vite.config.ts`: Vite root at the repo root, so manifest keys read `pro/src/main.tsx`, `pro/src/admin/…` and `src/preview/preview.ts`; aliases `@` → `src`, `@pro` → `pro/src`; inputs main, preview and the four islands (today's `vite.config.ts` inputs, repointed); `outDir` the Pro plugin's `dist`; the same `manualChunks`; the same `envDir` rule and feature-flags plugin; its own `test` block (`include` `pro/src/**/*.test.{ts,tsx}`, setup file `src/test/setup.ts`). Put what both configs share (`manualChunks`, `envDir`, the feature-flags plugin, `define`) in a module in free's tree, for example `vite-plugins/shared-config.ts` (already covered by `tsconfig.node.json` and inside `check:free-source`'s scope), and import it from `pro/vite.config.ts`, never the reverse. The shared module names nothing Pro: `@pro`, the island inputs and Pro's `outDir` stay in `pro/vite.config.ts`. Free's `vite.config.ts` must build with `pro/` deleted (psl-1-6 proves it). Record the module.
- `pro/tsconfig.json`: paths for `@/*` and `@pro/*`; includes Pro's `src`, `../src`, `../vite-plugins/feature-flags.d.ts`; and `pro/vite.config.ts` is type-checked somewhere (here or in `tsconfig.node.json`).
- `pro/src/index.css`: `@import` free's `src/index.css`, plus its own `@source "."` line. Free's `@source "../src"` resolves relative to free's file and does not reach `pro/src` (lesson `build-input-set-is-what-the-toolchain-reads`); `src/index.css`'s allow-list comment asks for one source line per product tree, so add Pro's in Pro's file and update the comment if it names the trees. **Prove it:** pick a utility class used only in a Pro island (search `pro/src/admin` for one absent from `src`), and show it is present in Pro's built CSS and absent from free's.
- `package.json`: `build:free` keeps producing the free build; `build:premium` becomes `tsc -p pro/tsconfig.json --noEmit && vite build --config pro/vite.config.ts`; add `test:pro` (`vitest --config pro/vite.config.ts`) and `type-check:pro` (`tsc -p pro/tsconfig.json --noEmit`). Make `npm run test -- --run` and `npm run test:pro -- --run` both work non-interactively.
- `.context/praxis/config/commands.json`: add validation tokens `test-pro` (`npm run test:pro --`) and `type-check-pro` (`npm run type-check:pro`), and rewrite `notes.build-profiles` (one profile; `npm run build` is the free build into the free dist; `build:premium` is Pro's config). The task index notes say psl-1-5 creates these tokens; psl-1-6's evaluator uses `test-pro`.

### 4. Free's build

- `vite.config.ts`: `resolveOutDir()` returns the free dist always; delete `isFreeBuild()` and the four island inputs; drop the two global-section constants from `define`; add the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` to `define` (lesson `feature-flag-constants-live-in-two-places`: a constant lives in both the `.d.ts` and `define`); add `pro/**` to `test.exclude`.
- P1: delete `build-profiles/premium.yaml`; the default profile in `vite-plugins/feature-flags.ts` becomes `build-profiles/free.yaml`; remove the `'global-sections'` group and its `.d.ts` lines; remove `writeBundle` (the `dist/feature-flags.json` emit) and `dist/feature-flags.json` from both packagers' `required` lists (`package-free.mjs` `assertFinalTree()` and `package-pro.mjs`), updating the comments that say Pro reads it; update `vite-plugins/feature-flags.test.ts` and `scripts/check-package-pro.test.ts`'s fixture. Keep the 21 remaining `__FEATURE_FIELD_*__` field flags (22 today, less `__FEATURE_FIELD_GLOBAL_SECTION__`, which this task deletes; P1 keeps the mechanism for future tiers). Also remove `global-sections: false` and the `# global-sections:        global-section` comment line from `build-profiles/free.yaml`: the feature-flags plugin's `config()` throws `unknown group` for any profile key missing from its group map.
- After P1, `npm run build` with no env var is the free build into the free dist. Check every consumer that assumed otherwise: `rg -n "build:premium|SEK_BUILD_PROFILE|premium\.yaml" scripts tests/e2e operations package.json .context/praxis/config/commands.json`; update code and comments that are now false (e2e spec comments telling you to run `build:premium` before a premium dispatch stay true).

### 5. Pro PHP and packaging

- Every Pro manifest key `src/main.tsx` and `src/admin/…` becomes `pro/src/…`; the preview key stays `src/preview/preview.ts` (confirm by building and reading `site/web/app/plugins/section-editor-kit-pro/dist/.vite/manifest.json`). Update `site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php` and any e2e spec that reads the keys.
- `scripts/package-pro.mjs` `PRO_SOURCE_STATUS_PATHS` gains `pro/` and Pro's discoverable config names (`pro/vite.config.*`, `pro/tsconfig*.json`); the root `vite.config.ts` and `src/index.css` stay inputs (Pro's CSS imports free's). Update `scripts/package-pro.test.ts` if it pins the list.

### 6. Free tests that exercise Pro

The global-sections describe block in `ComponentSelectorModal.test.tsx` becomes a registered-tab test with a neutral fixture (a fake tab id and label); the `__global_wrapper__` cases in `ConfigContext.test.tsx` and `sectionsDataLayer.test.ts` use a neutral registered list name and handle (the handle `__global_wrapper__` is a Pro identifier). The Pro-specific versions of those cases move to `PRO_SRC`. Comments in free that name Pro history may stay (spec D4); comments that describe Pro behaviour as free behaviour are corrected. The free build is unminified, so a comment kept inside a retained object literal ships in the free dist: today `main-*.js` carries `// Shared "Loading…" … used by ClipboardTab and GlobalSectionsTab` from `src/strings/editor.ts` (the `loadingEllipsis` comment). Reword every comment left in `src/strings/*.ts` that names a moved module, and check the free dist for moved module names after `npm run build:free`.

## Gates you run yourself

This task changes both release packagers, so `generator/general.md`'s self-run exception applies. Run sequentially (never two packaging commands at once) and record each with exit code and counts in a `## Gates` section:

1. `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free`.
2. `npm run type-check:pro`, `npm run test:pro -- --run`, `npm run build:premium`.
3. `make up SITE=free && make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`, then `make test`.
4. `npm run release:free`, then `npm run release:pro`.
5. The source sweep: `rg -n "globalSection|GlobalSection|global-section|__global_wrapper__|isPremiumActive|upsell|GreyedOutTab|__FEATURE_FIELD_GLOBAL_SECTION__|__FEATURE_GROUP_GLOBAL_SECTIONS__" src vite.config.ts vite-plugins build-profiles; echo "SWEEP_DONE exit=$?"`. Disposition every hit in a table (only comments naming history may remain).
6. The bundle sweep (lesson `bundle-rebuild-precondition-for-typescript-regressions`, source-map clause): `rg -uu -g '!*.map' -c "__global_wrapper__|globalSectionsTabLabel|installProCta|massMigrationAdmin|globalSectionsList" site/web/app/plugins/section-editor-kit/dist; echo "SWEEP_DONE exit=$?"` → `exit=1`; the same pattern over `site/web/app/plugins/section-editor-kit-pro/dist` hits (positive control).
7. One `vendor-react` chunk in `site/web/app/plugins/section-editor-kit-pro/dist/.vite/manifest.json` (a single React instance across the main entry and the islands).
8. The Pro-only CSS class proof from §3.

## Browser checks you run yourself

On the premium site (`make up` both sites; `agent-browser close` then `--ignore-https-errors` on the first `open`; log in per `commands.json` → `browser-testing.wp-login-flow`; the theme gate, only `sage` ships `global.yaml`, switch and restore; `_sek_data` readback with `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp post meta get <id> _sek_data`): the editor loads; the Global Sections tab shows; insert a global section between sections, save, read back, reload; each of the four Pro admin islands mounts and fetches (`admin.php?page=sek-global-sections`; `admin.php?page=sek-pro-section-usage`; the usage button injected into free's sections list at `admin.php?page=sek-config`; `admin.php?page=sek-mass-migration`; confirm the slugs in `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php`'s `add_submenu_page` calls); live preview renders. Island freshness is checked on each island chunk's content hash, not `main-*.js` (the island-chunk discriminator in lesson `bundle-rebuild-precondition-for-typescript-regressions`). On the free site, the editor loads and a section round-trips. Screenshots go to `handoffs/screenshots/` with absolute paths.

## Boundaries

- Free code never imports `@pro`. Pro still builds one bundle that includes free's source (Option A); no runtime extension bundle.
- Do not change the test infrastructure for a Pro-absent checkout (Playwright global setup, the Makefile, `export-docs-links`, `lint:config:field-types`): psl-1-6 owns that.
- No `git add` beyond what `git mv` and `git rm` stage themselves; no commit; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[refactors-replace, predecessor-scaffolding-cleanup-at-contract-shift, build-input-set-is-what-the-toolchain-reads, feature-flag-constants-live-in-two-places, bundle-rebuild-precondition-for-typescript-regressions, ts-export-visibility-discipline, handoff-runtime-read, test-failures-never-out-of-scope]`. Read each detail file. `ts-export-visibility-discipline` matters after the move: a free export whose only consumer moved to Pro may still be needed by Pro, so narrow an export only after checking both trees and any registry dispatch by string key.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: the move table (old path → new path), the deletion table (path, tracking status, command), the `FieldType` extension choice with its reason, the `PRO_SRC` layout, the `## Gates` section with both sweeps' disposition tables, the CSS proof, the browser results, a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`), and Lessons applied with each lesson id verbatim and the concrete edit or check that applied it. psl-1-6 builds `check:free-source` on your layout and reads this handoff.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
