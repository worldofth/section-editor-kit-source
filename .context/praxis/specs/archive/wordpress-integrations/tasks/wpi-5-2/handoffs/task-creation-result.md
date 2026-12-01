# Task Creation Result — wpi-5-2

## Task overview

- **ID**: wpi-5-2
- **Title**: Migrate PostObjectField and TaxonomyField to typed hooks (usePostSearch + useTermSearch)
- **Phase**: 5 — TanStack Query migration for relational fields
- **What it accomplishes in context**: Migrates the first two of five `useContentSearch` consumers (PostObjectField, TaxonomyField) onto the wpi-5-1 foundation. Introduces two new typed hooks (`usePostSearch`, `useTermSearch`) built on `useInfiniteQuery` with the canonical `['wp', entity, filters]` query-key shape. The SearchCombobox UI binding is preserved — only the data-fetch substrate changes. `useContentSearch` remains live for UserField, MenuField, and LinkField (deletion lands in wpi-5-3).

## Template catalogue patterns referenced

- **Generator**: `templates/generator/react-component.md` (advisory). Adapted for hook-introduction + field-component migration shape. The template's hook-pattern discipline, colocated test discipline, and test-failures-never-out-of-scope embedding are all load-bearing. The template's section on primitive-availability is not relevant (no new Radix primitives) — stripped from the adapted prompt.
- **Static context**: `generator/predecessor-output.md` is a new file capturing the runtime-read protocol for wpi-5-1's foundation. The wpi-5-1 generator had latitude on bootstrap-entry naming and QueryClientProvider placement; the wpi-5-2 generator must runtime-read the actual surface before drafting imports.
- **Evaluator**: `templates/evaluator/prompt.md` (base). Adapted: removed Phase 2 browser section (no browser validation in this task); added the coexistence audit dimension (`rg useContentSearch src/` must return non-zero); added scope-boundary audit covering UserField/MenuField/LinkField/useContentSearch.
- **Documentation**: `templates/documentation/standard.md`. The task is well-specified (hook shape and query key both come from spec.md's Phase 5 Requirements section); deviation is not expected. If material deviation arises during iterate cycles, the documentation step can be re-pointed at `deviation.md`.

## Validations rationale

`validations: [type-check, lint, test]` per `tasks/index.yaml`.

- **type-check** — new hooks add typed exports; field components consume them.
- **lint** — new `.ts`/`.tsx` files need ESLint clearance.
- **test** — Vitest covers the new hooks (initial fetch, pagination, error path, mock stability) plus the updated field-component tests.

NOT in scope:

- **build:free, build:premium** — added at wpi-5-3 (where `useContentSearch` is deleted, surfacing any tree-shaking gaps) and wpi-5-4 (where full Phase 5 surface is browser-tested).
- **browser** — wpi-5-4's exclusive scope.
- **php-test** — no PHP changes.

Config commands confirmed in `.context/praxis/config/commands.json`.

## Prompt design choices

1. **Scope boundary called out explicitly** — UserField/MenuField/LinkField/useContentSearch are the four out-of-scope surfaces. The prompt names them in a top-level block AND in the closing "What you do NOT do" list AND in the evaluator's Dimension 3.7 audit. The most-likely scope drift is the generator deciding to migrate LinkField "since its shape is similar to PostObjectField"; the prompt heads that off explicitly.

2. **Predecessor runtime-read mandatory** — wpi-5-1 chose bootstrap-entry naming and QueryClientProvider placement; the predecessor-output static context names the verification steps before any import is drafted. This is the canonical handoff-runtime-read pattern (lesson weight 5, even though not in this task's prescribed lessons).

3. **Hook shape pre-resolved** — the prompt embeds reference TypeScript shapes for `usePostSearch` and `useTermSearch` rather than asking the generator to derive them. This pre-resolution prevents iter-1 burn on architectural choices (e.g., does the hook return `data` flattened or as TanStack Query's nested `pages` array?). The reference shape returns flattened `results` for SearchCombobox-binding compatibility.

4. **parse: false discipline embedded** — pagination requires reading `X-WP-TotalPages`, which requires `apiFetch({ parse: false })`. The prompt names the try/catch + `err instanceof Response` discipline explicitly. The wpi-5-1 reactive 403 middleware handles stale-nonce 403s automatically; the hook's own catch handles 500s and network drops.

5. **Test-mock stability discipline embedded** — `mock-referential-stability` is the one prescribed lesson; the prompt embeds a concrete code pattern (module-level constants) and the evaluator dimension 3.4 audits for inline-object violations.

6. **Hierarchical sort kept in field, not hook** — the spec's existing `buildHierarchicalOrder()` helper lives in TaxonomyField; the hook returns raw terms with `parent` field, and the field component applies hierarchical sort. This separation lets TaxonomyField's UI logic stay independent of the data-fetch substrate.

## Concerns and risks

- **MenuField mount-time fetch** — wpi-5-3, not this task. Calling out here because MenuField's data-fetch shape differs from PostObject/Taxonomy: it fetches on mount with no search query, returning all menus. The migration to `useMenuList` (a `useQuery`, not `useInfiniteQuery`) lives in wpi-5-3.

- **LinkField cross-cut** — discovered during phase context-loading; folded into wpi-5-3. wpi-5-2 explicitly does NOT touch LinkField. The evaluator confirms via `rg useContentSearch src/`.

- **Test-suite breakage risk** — the existing `PostObjectField.test.tsx` and `TaxonomyField.test.tsx` mock `useContentSearch`; these mocks must be updated to mock the new typed hooks. The evaluator's Dimension 3.5 audits coverage adequacy. If the generator updates tests but leaves an assertion targeting the old hook's `search()` imperative call, the test will fail; the iterate cycle will catch this.

- **TanStack Query render-wrapper boilerplate** — `useInfiniteQuery` requires a `QueryClientProvider`-wrapping test wrapper. The prompt embeds the standard pattern (`createWrapper()` + `renderHook` + `waitFor`). If the project's other Vitest tests reach for `@testing-library/react`'s `renderHook` (which they do per existing hook tests), the patterns compose cleanly.

- **Empty-search gate semantics** — PostObjectField's `useContentSearch` always fired (300ms debounce); the new `usePostSearch` only fires on non-empty search via the `enabled` flag. This is a behaviour change: pressing the dropdown without typing now returns an empty list instead of "default" results. For PostObjectField this is fine (no default results were ever meaningful). TaxonomyField allows empty search by design (taxonomies are typically small, full list is useful). The prompt names this distinction.

## Post-review revisions

After the initial phase review, the predecessor-output static-context file was updated to point at wpi-5-1's canonical `handoffs/predecessor-output.md` as the primary anchor for the foundation surface. The wpi-5-1 generator-result handoff remains the fallback for any detail not covered by the canonical handoff. This change reduces ambiguity about which artefact is the source-of-truth for the foundation API.
