# Task Creation Result: psl-1-4

## Task overview

psl-1-4 builds the editor seam that Option A (spec D3) depends on. It adds four module-level registries in `src/editor/registries.ts` (field components, selector tabs, section lists, editor effects), a shared `isRegisteredSectionConfig` helper for every `onSelect` caller, and a bootstrap split (`src/editor/bootstrap.tsx` exporting `initSectionEditors()`, with `src/main.tsx` as the free entry). It converts global sections to register through these, still inside `src/` and behind a temporary flag-gated import that psl-1-5 deletes. The hard-coded `'global-section'` entries in FieldRenderer, the Global Sections tab in the modal, both `__globalWrapper` enrichments and the flag-gated orphan hook call all go.

## Template catalogue patterns referenced

The task combines `generator/refactor.md` (replace hard-coded paths with registries and delete the old ones) with `generator/react-component.md`'s conventions (direct imports, rules of hooks, provider order). Refactor is the backbone because the plan's route criteria put refactor ahead of react-component. The generator model is opus, matching the task index's `default_model` for an 8hr refactor of the editor entry and data-layer ordering; this departs from the route's sonnet default on purpose. The evaluator adapts `evaluator/prompt.md`. It adds a refactor-completeness phase (five self-signalling sweeps, named ordering and stub tests, no new descent, toast ordering with a real `Toaster`, a free-dist sweep with a premium positive control) and five browser flows with readback. Documentation uses `documentation/standard.md` on sonnet, for six diagram judgements and the possible closure of psl-1-1's note.

## Validations rationale

The array is unchanged: `[type-check, lint, test, build:free, build:premium, browser]`. This is TypeScript across the editor entry, the data layer and components. Both builds matter because the free build must drop the global-sections modules while the premium build keeps them. `browser` is required because lesson `data-layer-context-flow` says only browser round trips catch silent loss of global-section references. No PHP changes, so `php-test` is excluded. All tokens exist.

## Prompt design choices

The prompt states a behaviour change the plan described as "as today". Today the free build includes `GLOBAL_SECTION_WRAPPER_CONFIG` without any flag check (both enrichments are unconditional), so a saved wrapper currently reconciles on a free site. After this task it becomes a preserved lost-value stub. The maker approved recording this as a pre-approved, uncounted deviation, proven by a Vitest save round trip. The prompt pins the registration-before-reconcile argument (ES modules evaluate imports before the importing body) and asks for it as a comment. It keeps recursive descent untouched by routing the section-list registry through the existing fallbacks (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`). It requires the selector-tab `isVisible` to receive the modal mode, so psl-1-1's possible multi-select rule moves into the registered tab. It also flags a syntax trap: a static import cannot sit inside a compile-time branch, so the temporary import's shape must be chosen and recorded.

## Concerns and risks

This is the largest change in the phase, and several outputs feed psl-1-5 directly (the registry API, the temporary import). The handoff's `## Registry API` section is mandatory for that reason. Orphan reconciliation in the browser needs a global section created and deleted on the dev site; the prompt asks for one created specifically for the check. The orphan-toast test must render the real `Toaster`, because a mocked sonner module hides the effect-ordering trap (lesson `module-store-subscribe-before-publish-effect-ordering`).

## Revisions after review

Round 1 showed the original free-dist sweep could not pass: `globalSectionsTabLabel` is a property of the live `editorStrings` object and the strings-block comments ship in the unminified free build until psl-1-5 moves them. The sweep now checks only tokens this task removes, with a Pro-dist positive control, and states the expected leftovers.

Review rounds: `task-creation-review-1.md` (full, REQUEST_CHANGES: 9 H, 11 M, 10 L), `task-creation-review-2.md` (delta, REQUEST_CHANGES: 2 H, 2 L), `task-creation-review-3.md` (delta, APPROVE: 3 L, fixed at the maker's request), `task-creation-review-4.md` (Lows-only, APPROVE: 3 L carried as reviewer notes in psl-1-6 and psl-1-review).
