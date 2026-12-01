# Task Creation Result: psl-1-5

## Task overview

psl-1-5 completes the physical split. It moves global sections and all four admin islands to `pro/src/` with `git mv`, gives Pro its own entry, Vite config, tsconfig, Vitest config and stylesheet, and collapses the build profiles (P1: `premium.yaml`, the `global-sections` group and the `feature-flags.json` emit go; `npm run build` becomes the free build). It deletes the upsell (P2) and psl-1-4's temporary import, moves Pro-only strings and types out of free, takes `'global-section'` out of free's unions through an extension point Pro augments, and repoints Pro's PHP manifest keys to `pro/src/…`.

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` and points at four of its sections that govern this task: git-tracking annotation, directory `git mv` mechanics, the deletion list as authorisation contract, and the interface-extension pre-sweep (for `vi.mock` paths and importers of moved modules). The deletion list is explicit and annotated as tracked. The generator model is opus (task `default_model`), a deliberate departure from the route default. general.md's self-run exception is cited because both release packagers change. The evaluator adapts `evaluator/prompt.md` with all eleven validation tokens run sequentially, a restructure-completeness phase and browser checks across the editor, the islands (island-chunk freshness) and live preview. Documentation uses `documentation/standard.md` on sonnet for four diagram judgements and records A1's psl-1-5 share under a named heading.

## Validations rationale

The array is unchanged: `[type-check, lint, test, build:free, build:premium, test-pro, type-check-pro, php-test, release-free, release-pro, browser]`. `test-pro` and `type-check-pro` do not exist yet. This task creates them, as the task index's meta notes say, and the evaluator confirms they exist and treats their absence as a High finding. `php-test` covers `AssetLoaderTest.php`'s manifest keys. Both release gates run because both packagers' required lists change.

## Prompt design choices

Reading the live tree added several facts the plan did not list. `package-pro.mjs` also requires `dist/feature-flags.json` and its comments claim Pro reads it (psl-1-3 removed the last readers). `check-package-pro.test.ts` writes that file into a fixture. `PRO/tests/AssetLoaderTest.php` pins manifest keys. `src/types/index.ts` carries Pro-only types beyond `SectionDescentPath` (`MassMigrationPage`, `section_path`), so Pro-only types are enumerated by consumer. `tsconfig.app.json` includes only `src`, so `pro/vite.config.ts` needs a type-check home. Root ESLint lints `**/*.{ts,tsx}`, so `pro/` is linted. Root Vitest's include would pick up `pro/**` unless excluded. The evaluator prompt warns that the evaluator template's "npm run build only rebuilds the premium profile" note is false from this task on, and the phase review is seeded to fix the template. The Pro-only CSS class proof and the single `vendor-react` chunk are required evidence, from lesson `build-input-set-is-what-the-toolchain-reads` and assumption A1.

## Concerns and risks

The `FieldType` declaration-merging form is the plan's named unknown, and its fallback is allowed. Merging across a discriminated union may push type errors into free code that narrows on `type`. The task is large, with about 40 file moves plus two build configs, and every later rename slice in Phase 2 depends on its layout. The browser check of four islands needs each island's chunk hash checked separately, because `main-*.js` alone false-passes.

## Revisions after review

Round 1 added three things the build needs: removing `global-sections` from `free.yaml` (the plugin throws on an unknown group), placing the shared Vite module in free's tree so free builds with `pro/` deleted, and rewording comments that name moved modules, since they ship in the unminified free dist. The flag count is 21 after this task, and the predecessor section now names psl-1-3's edit to Pro's `AdminPages.php`.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
