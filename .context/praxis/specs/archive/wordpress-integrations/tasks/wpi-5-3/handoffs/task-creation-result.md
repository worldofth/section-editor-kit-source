# Task Creation Result — wpi-5-3

## Task overview

- **ID**: wpi-5-3
- **Title**: Migrate UserField, MenuField, LinkField to typed hooks; delete useContentSearch
- **Phase**: 5 — TanStack Query migration for relational fields
- **What it accomplishes in context**: Completes the relational-field migration started in wpi-5-2. Introduces two new typed hooks (`useUserSearch`, `useMenuList`) following the pattern wpi-5-2 established. Migrates the three remaining `useContentSearch` consumers (UserField, MenuField, LinkField — where LinkField is a discovery beyond project-plan.md's named four). Deletes `useContentSearch.ts` and its test. After this task, `rg useContentSearch src/` returns zero.

## Template catalogue patterns referenced

- **Generator**: `templates/generator/refactor.md` (advisory). The defining shape: introduce new, then delete old, then verify removal. refactor.md's deletion-list-as-authorisation-contract + grep-sweep verification + new-symbol-leak inverse audit are all load-bearing. The template's discipline on shim-avoidance and partial-deletion prohibition is anchored to the prescribed lessons.
- **Static context**: `generator/predecessor-output.md` captures the runtime-read protocol for both wpi-5-1 and wpi-5-2, plus the deletion contract. The wpi-5-2 hook pattern is the canonical template the new hooks mirror.
- **Evaluator**: `templates/evaluator/prompt.md` (base). Adapted: removed Phase 2 browser section; added a Phase 1.5 deletion-completeness sweep as a mechanical gate (not qualitative); added an inline anti-pattern check (`useMenuList` setting `staleTime: Infinity` defeats the focus refetch); added scope-boundary audit.
- **Documentation**: `templates/documentation/deviation.md`. Four likely deviations: LinkField scope expansion (already pre-approved during narration); UserField capability-gate placement (hook option vs call site); MenuField staleTime decision (must NOT be Infinity); SearchResult type cleanup (whether the legacy type ships or gets deleted).

## Validations rationale

`validations: [type-check, lint, test]` per `tasks/index.yaml`.

- **type-check** — the deletion of `useContentSearch` may surface stale imports; type-check catches them.
- **lint** — ESLint pass over modified files.
- **test** — Vitest covers the new hooks + updated field-component tests.

NOT in scope (and rationale):

- **build:free, build:premium** — the project-plan.md lists `[type-check, lint, test]` for wpi-5-3 specifically; build coverage lives at wpi-5-1 (foundation) and wpi-5-4 (browser surface). However, the deletion-completeness check is also implicitly a tree-shake check: if any `useContentSearch` reference survived, the build would either fail (TypeScript error) or ship a phantom symbol. Type-check catches the surviving reference before build does.
- **browser** — wpi-5-4's exclusive scope.
- **php-test** — no PHP changes.

Config commands confirmed in `.context/praxis/config/commands.json`.

## Prompt design choices

1. **Deletion contract named in the top block** — the prompt opens by stating the four post-conditions (file deleted, test deleted, two grep sweeps return zero). This is the architectural anchor; everything else is in service of it.

2. **LinkField scope expansion called out explicitly** — the prompt explains the discovery, the scope expansion, and the rationale (refactor-replaces violation if left unresolved). The generator is told to migrate LinkField in scope (and discover any sixth consumer via `discovery-first-scope-expansion-vs-phase-boundary-deferral`).

3. **MenuField staleTime anti-pattern named loud** — the most likely mistake on `useMenuList` is `staleTime: Infinity` (the natural-instinct choice for "this rarely changes"). The prompt explicitly forbids it and explains why (defeats `refetchOnWindowFocus`). The evaluator's Dimension 3.1 audits.

4. **Hook patterns inherited from wpi-5-2** — the prompt does not re-derive the hook pattern; it points the generator at `usePostSearch.ts` and `useTermSearch.ts` as the canonical templates. wpi-5-2's evaluator already enforced their quality.

5. **Capability-gate placement as deviation candidate** — `restrictToAuthors` vs `roles` is a genuine design choice. The prompt names both shapes, recommends one (`restrictToAuthors`), and lets the generator choose with rationale.

6. **Cross-task narrative for `predecessor-scaffolding-cleanup-at-contract-shift`** — the lesson's anchor is that the cleanup of wpi-5-2's scaffolding (`useContentSearch` left live) is wpi-5-3's deliverable, not a follow-on review-fix. The prompt names this discipline explicitly so the generator's handoff frames the deletion correctly.

## Concerns and risks

- **Scope expansion creep** — LinkField is the known fifth consumer. If a sixth consumer exists (a non-field consumer of `useContentSearch`), the generator must migrate it in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral`. The most likely candidate would be a test utility or a mock; the grep sweep will catch it.

- **SearchResult type orphaning** — `useContentSearch` imported `SearchResult` from `CmsContext`. After the deletion, if `SearchResult` has no other consumer, leaving it in CmsContext is dead code. The prompt names this and asks the generator to assess. The risk is the generator leaves the orphan; the evaluator's Dimension 3.4 catches via `rg 'SearchResult' src/`.

- **MenuField behaviour regression**: the existing field fetches on mount via a `useEffect`. The new `useMenuList` fires on mount via `useQuery` (with `enabled: hasPermission`). The two paths should be behaviourally identical for a fresh page load, but if MenuField's `hasPermission` value flickers (e.g., capability check resolves async), the new path may re-fire whereas the old `useEffect` had a stale `hasPermission` closure. The browser test in wpi-5-4 will catch this.

- **`useUserSearch` empty-search behaviour**: like `usePostSearch`, the recommended shape gates on `search.trim().length > 0`. UserField may currently show "default users" when the dropdown opens without a search; after migration, the dropdown will show empty until the user types. This is a UX change; the prompt notes it. If the existing UserField behaviour is to show first-10-users on mount, the generator may choose to drop the empty-search gate for UserField specifically and record as a deviation.

- **`@wordpress/api-fetch` apiFetch shape drift**: wpi-5-1 may have chosen `bootstrapApiFetch(...)` or a slightly different entry name. wpi-5-3's new hooks must import from `@wordpress/api-fetch` directly (the wpi-5-1 module just registers middleware; consumers still call `apiFetch` via the default export). The runtime-read protocol in `predecessor-output.md` is the safeguard.

## Post-review revisions

After the initial phase review, the predecessor-output static-context file was updated to point at wpi-5-1's canonical `handoffs/predecessor-output.md` (emitted by wpi-5-1's documentation step) as the primary anchor for the foundation surface. wpi-5-2's generator-result handoff continues to be the primary anchor for the hook pattern (usePostSearch, useTermSearch); the wpi-5-1 canonical handoff covers the apiFetch + QueryClient foundation. This split clarifies which predecessor anchor governs which scope of the wpi-5-3 deliverable.
