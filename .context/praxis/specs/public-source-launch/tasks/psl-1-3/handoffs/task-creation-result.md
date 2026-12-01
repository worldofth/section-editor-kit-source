# Task Creation Result: psl-1-3

## Task overview

psl-1-3 replaces free's Pro detection with a generic extension seam. Free's data-cms producers apply a `sek/editor_extensions` filter and pass the answer to the editor as an `extensions` record. Pro answers with `globalSections: { enabled, editContext }`. The fields `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl`, the `is_plugin_active` calls and the `SEK_PRO_PLUGIN_URL` reads all go. `ConfigLoader::getGlobalContentTypeConfig()` moves to Pro, and the FeatureFlags context chain is deleted (plan decision P1). This delivers the spec requirement that free PHP learns about extensions only through the registry and an editor-data filter.

## Template catalogue patterns referenced

The generator adapts `generator/refactor.md` (replace, then delete the old approach; lesson `refactors-replace`). A cross-source key table, the parity artefact from lesson `cross-source-schema-parity`, is a required handoff section. It reuses general.md's self-run-gates exception because the task changes a release-checker list and a cross-plugin producer. The evaluator adapts `evaluator/prompt.md`: the full mechanical set plus `php-test` with the Docker preflight and `--testdox`, a parity phase that re-derives the key table, browser data-cms reads on four screens, and a global-section save round trip with readback. Documentation uses `documentation/standard.md` on haiku and evaluates `overall-architecture.md`.

## Validations rationale

The array is unchanged: `[php-test, type-check, lint, test, build:free, build:premium, release-free, browser]`. The task touches PHP in both plugins (`php-test`), TypeScript contexts and components (`type-check`, `lint`, `test`), both bundles (both builds, since the free and premium sites each read the new record), the checker allowlist (`release-free`) and the editor's visible behaviour (`browser`). All tokens exist.

## Prompt design choices

The live tree showed three data-cms producers, not the plan's two. Pro's global-section edit page builds its own `$cmsData`, so free's filter never reaches it, and the prompt makes Pro write `extensions` there directly. The live tree also showed that `postId === 0` hides the Global Sections tab in free's config editor as well as on Pro's page. The maker approved preserving that: Pro's filter returns `editContext: true` for `screen: 'config-editor'`. The move of `getGlobalContentTypeConfig` is specified against free's public API (`getPostTypeConfig('global')`, `getConfigForPostType('global')`) plus a Pro copy of the private globals-of-globals walk, because `assemblePostType()` and `validateNoGlobalSectionTypes()` are private. An enumeration command with a per-row disposition makes the move auditable, including `getPostTypeHandles()`' `'global'` exclusion. The prompt keeps `writeBundle` and the packagers' `dist/feature-flags.json` out of scope, since psl-1-5 owns the build split.

## Concerns and risks

The TS narrow helper lives in free's tree until psl-1-5 moves it. It is the one free-tree reader of the `extensions.globalSections` key, and the prompt asks for its path to be recorded for psl-1-4 and psl-1-5. The Pro test for "`global.yaml` absent" needs the theme directory pointed at fixtures, and the prompt leaves the mechanism to the generator. The browser step on the config editor may not offer a sections field from which to open the modal; the evaluator then records the data-cms value only.

## Revisions after review

Round 1 corrected the range of `ConfigLoaderTest` cases to move (to about `:1212`, plus one assertion near `:1317`; the global-validator-not-invoked test stays in free), narrowed the boundary to what the task adds (the existing `DocsLinks.php` docs keys named `globalSections` are out of scope), noted that `CmsContextValue` never carried `featureFlagsUrl`, allowed `git rm` for the deletions, and added `data-layer-context-flow` to the lessons for the evaluator's save round trip.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
