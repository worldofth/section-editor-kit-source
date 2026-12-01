# Generator: psl-1-3 — Replace free's Pro detection with an editor-extensions filter and a CMS `extensions` record

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator implementing a refactor across a PHP producer and a TypeScript consumer. This adapts `.context/praxis/templates/generator/refactor.md`: the new contract replaces the old fields entirely, and the old approach is deleted, not kept beside the new one (lesson `refactors-replace`).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec D4 and the Source split requirement: free must not contain Pro-aware logic. Today free PHP detects Pro with `is_plugin_active('section-editor-kit-pro/…')`, reads `SEK_PRO_PLUGIN_URL`, and computes `globalSectionsEnabled` with `ConfigLoader::getGlobalContentTypeConfig()`, a Pro-only method living in free. The editor then reads `isPremiumActive`, `globalSectionsEnabled` and the `postId === 0` sentinel. This task replaces all of that with one generic seam: free applies a filter that extensions answer, and passes the answer to the editor as `extensions`.

## Predecessor output: read live before you plan

- **psl-1-2** edited `FREE/includes/AdminPages.php` (the field-type loader: `isPremiumPluginActive()` and `getPremiumFieldTypesDirectory()` are gone, replaced by a registry seam), `PRO/includes/Bootstrap.php` (the `sek/register_extensions` listener moved to an early entry point), `PRO/section-editor-kit-pro.php` and `scripts/check-package.mjs` (`TIER_B_ALLOWLIST` now has three entries). Find its latest generator result by globbing `.context/praxis/specs/public-source-launch/tasks/psl-1-2/handoffs/generator-result-*.md` and reading the highest number, and read its session in `progress/`. Use the seam and method names it records, not the plan's (lesson `handoff-runtime-read`).
- **psl-1-1** may have changed `src/components/InsertionPoint.tsx` and, if the section-picker probe showed a wrong write, one multi-select condition in `src/components/ComponentSelectorModal.tsx`. Read its `## Outcome decision:` heading before editing the modal.

Read the current state of every file below before changing it. Line numbers here are advisory; locate by identifier.

## Read first (runtime-read list)

PHP producers (there are three, not two):

- `FREE/includes/MetaBox.php` `render()`: `$isPremiumActive = is_plugin_active(...)`, the `$globalSectionsEnabled` block calling `getGlobalContentTypeConfig()`, and `$cmsData` with `isPremiumActive`, `globalSectionsEnabled`, `featureFlagsUrl` (a `SEK_PRO_PLUGIN_URL` ternary).
- `FREE/includes/AdminPages.php` `renderEditorPage()`: the same three fields in its `$cmsData` (`'postId' => 0`, the config editor), and the comment explaining that `postId: 0` hides the Global Sections tab in the config editor too.
- `PRO/includes/AdminPages.php`: Pro's global-section edit page builds its **own** `$cmsData` (`'postId' => 0`, `'isPremiumActive' => true`, `'globalSectionsEnabled' => $this->globalConfig !== null`, `'featureFlagsUrl' => SEK_PRO_PLUGIN_URL . …`). Free's filter never runs there.

Global config:

- `FREE/includes/ConfigLoader.php`: `getGlobalContentTypeConfig()` (uses `getPostTypeConfig('global')`, the `sections`-field check, the private `assemblePostType()` and the private `validateNoGlobalSectionTypes()`), `getConfigForPostType()` (public; assembles, and falls back to `main` only when the raw config is null), `getPostTypeHandles()` (excludes `'global'`).
- `FREE/tests/ConfigLoaderTest.php`: every test calling `getGlobalContentTypeConfig()` (19 `rg` hits at authoring: 18 from the block header at `:716` to `:1212`, plus the global assertion at `:1317` inside `test_default_loader_resolves_svg_path_in_every_getter` (`:1302`), of which you move only that assertion). Enumerate with `rg -n getGlobalContentTypeConfig site/web/app/plugins/section-editor-kit/tests`. `test_get_config_for_post_type_global_does_not_invoke_global_validator` (around `:1031`) stays in free: it pins why your Pro helper needs its own validator copy. The tests that stay (around `:998` and `:1031`) carry comments naming the deleted `validateNoGlobalSectionTypes` / `getGlobalContentTypeConfig()` (around `:995-996`, `:1028`, `:1036`, `:1051`); reword them (lesson `refactors-replace`), since the completeness sweep covers only `includes/`.
- `PRO/includes/Bootstrap.php`: where Pro builds its own `ConfigLoader` and calls `getGlobalContentTypeConfig()`, and passes `$globalConfig` to `AdminPages`, `RestController`, `DocsHelpTabs`.

TypeScript consumer:

- `src/contexts/CmsContext.tsx` (`CmsData`, `CmsContextValue`), `src/contexts/WordPressProvider.tsx` (the `useMemo` that builds the context value and its dependency list), `src/test/TestCmsProvider.tsx` (default value and props).
- `src/components/ComponentSelectorModal.tsx` (`isPremiumActive`, `globalSectionsEnabled`, `isGlobalSectionEditContext`, the `global-sections` trigger and content), `src/components/GlobalSectionsTab.tsx` (docblock names `isPremiumActive`).
- `src/contexts/FeatureFlagsContext.tsx`, `src/lib/featureFlags.ts` (its only consumers are the context and the context's test), `src/App.tsx` (`FeatureFlagsProvider` import and wrapper).
- Tests that name the old fields: `rg -ln "isPremiumActive|globalSectionsEnabled|featureFlagsUrl|FeatureFlags" src --glob '*.test.*'` (at task creation: `CmsContext`, `WordPressProvider`, `FeatureFlagsContext`, `ComponentSelectorModal`, `GlobalSectionsTab`, `GlobalSectionField`, `useGlobalSectionOrphanReconciliation`), and the PHP tests `FREE/tests/MetaBoxTest.php` (`test_render_emits_isPremiumActive_key`, `test_render_emits_featureFlagsUrl_key`) and `FREE/tests/AdminPagesTest.php` (the data-cms key-list test with `$expectedKeys`).
- `.context/praxis/lessons/cross-source-schema-parity.md`.

## The contract

**Filter.** Name `sek/editor_extensions` (Phase 2 renames it). Both free producers call:

```php
$extensions = apply_filters('sek/editor_extensions', [], ['screen' => 'post', 'post_id' => $post->ID]);      // MetaBox
$extensions = apply_filters('sek/editor_extensions', [], ['screen' => 'config-editor', 'post_id' => 0]);    // AdminPages::renderEditorPage
```

and write `'extensions' => (object) (is_array($extensions) ? $extensions : [])` into `$cmsData`, so an empty answer serialises as `{}` and a non-array answer from a third party degrades to `{}`. Remove `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl` from both arrays, with the `is_plugin_active` calls, their `require_once … plugin.php` lines where nothing else needs them, and both `SEK_PRO_PLUGIN_URL` ternaries. Update the `postId: 0` comment in `renderEditorPage` so it no longer says `postId` hides the tab.

**Pro's answer.** Pro hooks the filter in its priority-10 wiring and returns, for every screen:

```php
['globalSections' => ['enabled' => <global.yaml present and valid>, 'editContext' => <bool>]]
```

merged into whatever earlier callbacks returned. `editContext` replaces the `postId === 0` sentinel and must reproduce today's behaviour exactly (maker decision at task creation, 2026-11-24): `true` on `screen === 'config-editor'` (free's config editor hides the tab today) and on Pro's own global-section edit page; `false` on a post screen. Pro's own edit page writes the same `extensions` value directly into its own `$cmsData` (it is not a free producer), and drops its `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl` keys.

**`getGlobalContentTypeConfig` moves to Pro.** Before moving, enumerate every free reference to global post-type handling and disposition each row in the handoff (`keep: generic`, `move: Pro`, `delete`):

```bash
cd /data/projects/wp-component-editor/ && rg -n "'global'|global\.yaml|getGlobalContentTypeConfig|validateNoGlobalSectionTypes" site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro packages -g '!**/vendor/**' -g '!**/node_modules/**' -g '!**/dist/**' -g '!**/languages/**'
```

Implement the same behaviour as a Pro-owned helper (null when `global.yaml` is absent, `RuntimeException` when it is invalid) using free's public API: `getPostTypeConfig('global')` for the raw config and its null check, the `sections`-field check, `getConfigForPostType('global')` for the assembled tree (the raw config exists, so no `main` fallback), and a Pro copy of the globals-of-globals walk (`validateNoGlobalSectionTypes`, including its message). Delete the method and the private walk from free's `ConfigLoader`, and move the `ConfigLoaderTest` cases for it into a Pro test file against the Pro helper. Free-side validation that is generic to any post type stays. Disposition `getPostTypeHandles()`'s `'global'` exclusion explicitly (it serves Pro's mass-migration endpoint; keep it as generic reserved-handle behaviour or move it, and say why).

**TypeScript.**

- `CmsData` loses `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl`; `CmsContextValue` loses `isPremiumActive` and `globalSectionsEnabled` (it never had `featureFlagsUrl`); both gain `extensions: Record<string, unknown>`. `WordPressProvider` passes `cmsData.extensions ?? {}` through (and fixes its `useMemo` dependency list). `TestCmsProvider` gets an `extensions` prop defaulting to `{}`.
- A typed narrow helper beside the global-sections modules (for example `src/lib/globalSectionsExtension.ts`, next to `src/lib/globalSectionConfig.ts`) reads `extensions.globalSections` and returns `{ enabled: boolean, editContext: boolean }`, defaulting to `{ enabled: false, editContext: false }` for anything malformed. psl-1-5 moves it to Pro; name it in the handoff.
- `ComponentSelectorModal` and `GlobalSectionsTab` read the helper. The tab trigger shows when the flag is on and `!editContext`; the content renders `GlobalSectionsTab` when `enabled`, else the existing `GreyedOutTab` (P2 deletes the upsell in psl-1-5, not here). Keep any multi-select condition psl-1-1 added.
- Per plan decision P1, delete `FeatureFlagsProvider`, `src/contexts/FeatureFlagsContext.tsx` and its test, `src/lib/featureFlags.ts` if the context was its only consumer, and the `featureFlagsUrl` prop chain in `App.tsx`. Do not touch `vite-plugins/feature-flags.ts`'s `writeBundle` or `scripts/package-free.mjs`'s required `dist/feature-flags.json`: psl-1-5 owns the build split and removes both.

**Parity.** Write a key table in the handoff (lesson `cross-source-schema-parity`): one row per key (`extensions`, `globalSections`, `enabled`, `editContext`, and each removed key), one column per source (free MetaBox, free AdminPages, Pro global edit page, Pro filter callback, `CmsData`, the TS helper, `TestCmsProvider`), each cell `present`, `absent` or the value shape. Every producer must agree with the consumer key for key.

**Release checker.** Remove the two remaining `$isPremiumActive = is_plugin_active(...)` rows (MetaBox, AdminPages) from `TIER_B_ALLOWLIST` in `scripts/check-package.mjs`; the `assets/admin-chrome.css` comment row stays (comments naming Pro are allowed, D4). Update both length assertions in `scripts/check-package.test.ts` (`expect(TIER_B_ALLOWLIST).toHaveLength(…)` and `expect(…allowlisted).toHaveLength(…)`, both 3 after psl-1-2) to 1, and check that the tests using `const [first] = TIER_B_ALLOWLIST` still make sense when `first` is the CSS comment entry.

## Tests

- PHP: `MetaBoxTest` and the `AdminPagesTest` data-cms key-list test assert the new key set (`extensions` present; the three old keys absent) and that a filter callback's value arrives (add the callback, render, remove it; the `HelpersTest.php` add/remove pattern). A Pro test asserts the filter output on a post screen (`editContext: false`), on `screen: config-editor` (`editContext: true`), Pro's own edit page's data-cms, and `enabled: false` with `global.yaml` absent.
- Vitest: `CmsContext.test.tsx`, `WordPressProvider.test.tsx` (the context carries `extensions` through), `ComponentSelectorModal.test.tsx` (tab hidden on `editContext`, live tab on `enabled`, upsell otherwise), and every other test from the sweep above updated to `extensions`.

## Gates you run yourself

`generator/general.md`'s self-run exception applies (a release-checker list and a cross-plugin producer). Run sequentially and record each command, exit code and count in a `## Gates` section:

1. `make up SITE=free && make up SITE=premium`; `make isAccessible SITE=free`; `make isAccessible SITE=premium`.
2. `make test`.
3. `npm run type-check`, `npm run lint`, `npm run test -- --run`.
4. `npm run build:free`, then `npm run build:premium`.
5. `npm run release:free`.

## Completeness sweeps (record each with a `SWEEP_DONE exit=$?` marker)

```bash
cd /data/projects/wp-component-editor/ && rg -n "isPremiumActive|globalSectionsEnabled|featureFlagsUrl|FeatureFlagsProvider|useFeatureFlags|isGlobalSectionEditContext" src site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/tests site/web/app/plugins/section-editor-kit-pro/includes site/web/app/plugins/section-editor-kit-pro/tests; echo "SWEEP_DONE exit=$?"
cd /data/projects/wp-component-editor/ && rg -n "is_plugin_active|SEK_PRO_|getGlobalContentTypeConfig" site/web/app/plugins/section-editor-kit/includes; echo "SWEEP_DONE exit=$?"
```

Expected: no hits in the first sweep except comments that name history (list each). The second sweep's only acceptable hits are `is_plugin_active` uses unrelated to Pro (list each with its purpose). `src/admin/**` docblocks that mention `isPremiumActive` historically may stay; list them.

## Boundaries

- Do not move global-sections modules out of `src/`, build registries, or change the Vite config, build profiles or packager (psl-1-4 and psl-1-5).
- The filter is a generic extension seam: free code you add or change names no extension (no new `globalSections` in free PHP). The existing `DocsLinks.php` keys `globalSections` / `globalSectionsAuthoring` are docs-link data that Pro's `DocsHelpTabs` reads; they are out of scope here, so list them in the handoff. The TS helper is the only free-tree reader of the `extensions.globalSections` key, and it sits with the modules psl-1-5 moves (other `src` files that name global sections today, such as the strings and admin islands, are psl-1-5's).
- Delete tracked files with `git rm` (the one staging command allowed in this task; a plain `rm` leaves them in the index). No other `git add`, no commit, no sub-agents.

## Lessons to apply

The task's `lessons` array is `[refactors-replace, cross-source-schema-parity, premium-suite-default-test, bundle-rebuild-precondition-for-typescript-regressions, data-layer-context-flow]`. Read each detail file. In short: the old fields go entirely; the key table proves the three producers and the consumer agree; `make test` runs the Pro suite and the new Pro test is confirmed by `--testdox`; rebuild both bundles before any browser check; the global-section save round trip ends in a `_sek_data` readback.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: files changed (including deletions, each annotated tracked/`git rm`); the global-handling disposition table; the key table; the helper's path and export name; the `## Gates` section; the two sweeps with their output; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete edit that applied it.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
