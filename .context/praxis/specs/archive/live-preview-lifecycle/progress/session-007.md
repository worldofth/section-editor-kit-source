## Session 007 - 2026-07-16T20:00:00Z

### Task: lpl-3-1 - Rewrite preview.ts as set-based mutations with the lifecycle contract
**Status**: passed
**Complexity**: 4hr (two iterations)

### What was done

**Iteration 1 (Generator):** Rewrote `src/preview/preview.ts` from single-element-per-id `outerHTML`-swap model to a set-based model where a section is an ordered set of direct children of `[data-sek-sections]` carrying the section id. Implemented the public theme-JS lifecycle contract: `window.sekInit`/`window.sekDestroy` hooks, `sek:init`/`sek:destroy` CustomEvents with bubbling `detail.container`, temporary in-place wrapper containers, batch ordering (all destroys → all inserts → all inits → reorder), jQuery `post-load` rider on mutating batches, tracked-id removal scoped to ids that were seeded from container children and grown from message payloads (unknown anchors never removed). Rewrote `src/preview/preview.test.ts` comprehensively: kept four generic describe blocks (`initPreview`, `origin validation`, `type prefix filtering`, `navigation prevention`), rewrote `sek:update handling` and `section topology management`, added six new describe blocks covering multi-root sections, lifecycle contract (attachment state during hook invocation, hook-argument-is-wrapper-not-container, batch ordering, CustomEvent bubbling, hooks-absent no-op), tracked-id removal scoping, fallback-fragment handling, post-load rider, and warnings consumption. Updated `MassMigrationPreviewDialog.test.tsx` popup fixtures to place anchors on template root elements rather than plugin wrapper divs, matching the post-inversion contract. All mechanical checks passed (type-check, lint, test at 62 passed); full Vitest and Playwright suites were scoped to evaluator.

**Iteration 1 Evaluator:** Confirmed all mechanical checks and most browser checkpoints passed. Identified live drag-reorder failure: drag-swapping two sections caused `__sekLog` to show 2 destroy + 2 init instead of zero. Root-caused to `src/hooks/usePreview.ts`'s array-index-based dirty-tracking, which is out-of-scope for lpl-3-1. The evaluator correctly stated that `preview.ts`'s own reorder-only code path (empty fragments case) is directly unit-tested and passing. Recommended explicit scope decision rather than treating as a normal iterate-and-fix loop.

**Iteration 2 Surface Amendment (Human Decision):** The human approved amendment to allow `src/hooks/usePreview.ts` and `src/hooks/usePreview.test.ts` changes for exactly one behavioural change: dirty-tracking must be keyed by section id (compare against previous values held per-id), not by array index.

**Iteration 2 (Generator):** Replaced `usePreview.ts`'s index-based dirty-tracking with id-keyed baseline: `previousValuesByIdRef` (useRef<Map<string, unknown>>) seeded at the first `sek:status ready` message before any edit (using `extractSections` walk), reseeded immediately on full reload trigger, compared and rebuilt on every non-reload `sendUpdate` pass via `sectionValuesEqual` (=== fast path + JSON.stringify content-equality fallback). When array positions change (reorder), both endpoints are flagged dirty by the mocked history engine, but the id-keyed comparison produces an empty `sections` array for content-identical endpoints, allowing `preview.ts`'s already-correct, already-tested reorder-only path to run with zero lifecycle hooks. Replaced `walkSectionArrays` import with `extractSections` for cleaner topology walk. Updated `usePreview.test.ts`: seven existing tests constructed genuinely different or genuinely unchanged `values` objects per scenario; added three new tests per the amendment's acceptance points (reorder-only, mixed reorder+edit, unchanged-content-but-flagged-dirty via JSON.stringify fallback). All 101 targeted tests passed (53 preview + 9 MassMigrationPreviewDialog + 39 usePreview); both builds succeeded with same chunk hash as iter-1 for `preview-DEXbx2ST.js`.

**Iteration 2 Evaluator:** All green. Phase 1: type-check clean, lint clean, 2076 tests passed (131 files; +3 net-new usePreview tests from iter-1's 2073), free and premium builds at `preview-DEXbx2ST.js` (same iter-1 hash for preview chunk), PHP tests 476+261 assertions all OK. Phase 2 browser: login and editor load confirmed; anchor placement on template roots (no plugin wrappers) confirmed; lifecycle instrumentation (destroy-before-init on edit, single init on add, single destroy on delete) confirmed; **drag-reorder critical re-check PASSED** — DOM order matches sidebar, `__sekLog` empty array (zero entries), fragments POST body `{"sections":[]}`, `response {"fragments":[]}` — definitive proof that id-keyed dirty-tracking produces empty `sections` array for reorder, closure of iter-1's sole reported finding. Playwright spot-check re-run: `spot-check-live-preview-fragment-update.spec.ts` passed unedited (2/2, 9.5s). Phase 3 (first full pass for this task, covering both iter-1 and iter-2 surfaces): code review confirmed old-model removal sweeps clean (zero `outerHTML`, `firstElementChild`, bare-selector `querySelectorAll`), tracked-id semantics correct (seeded from direct children, grown from `allSectionIds` + fragment keys, removal set is tracked-and-absent only), lifecycle correctness verified (insert/destroy wrapper mechanics, batch ordering, optional-chained hook calls, unconditional CustomEvent dispatch, post-load feature-detected, reorder-only never fires lifecycle), both-shapes handling confirmed (innerHTML + unwrap works identically for single/multi-root), warnings consumption `for (const warning of data.warnings ?? [])` with `[SEK Preview]` prefix verified, contract survival confirmed (`sek-preview-error` consumer untouched, zero `include_envelope` hits), test quality verified (lifecycle-order tests capture attachment state INSIDE callbacks, multi-root covers all four paths, untracked-anchor survival tests both late-added and nested cases, reorder test asserts node identity, new usePreview tests construct actual distinct/identical values).

### Shipped lifecycle contract

- **Hook signatures**: `window.sekInit?.(container: HTMLElement)` and `window.sekDestroy?.(container: HTMLElement)` — optional; absence is silent no-op. Mirrored unconditionally by CustomEvents `sek:init`/`sek:destroy` with `{ detail: { container }, bubbles: true }` on the same container.
- **Container is the temp wrapper, never the outer `[data-sek-sections]` container.** Insert: fresh `<div>` inserted at target position, `wrapper.innerHTML = html` set, `sekInit`/`sek:init` fire while wrapper (and children) are attached, then `wrapper.replaceWith(...wrapper.childNodes)` unwraps. Destroy: fresh `<div>` inserted before outgoing group, group MOVED into wrapper (attached to document), `sekDestroy`/`sek:destroy` fire on wrapper, then wrapper removed (or kept one beat as position placeholder on update path before being discarded).
- **Batch ordering**: Phase 1 all destroys (both plain-removal and update-path outgoing sets fire while still attached; plain-removal wrapper torn down immediately, update's kept as placeholder), Phase 2 all inserts (new content inserted before update's placeholder, then placeholder discarded; brand-new insert positioned via live sibling search over `allSectionIds`), Phase 3 all inits and unwraps, Phase 4 reorder without hooks. jQuery `post-load` fires once per batch if Phase 1–3 mutated (not reorder-only).
- **Tracked-id seeding rule**: Set<string> seeded at `initPreview()` from container's direct-child anchor ids (covers user's first deletion). Grown on every `sek:update` with every id in `allSectionIds` and every key of `data.fragments`. Never shrunk. Removal candidates are `trackedIds − allSectionIds`; unknown (never-seeded) anchors structurally unreachable by `:scope > [data-section-id="…"]` queries, never removal candidates.
- **Multi-root and fallback-wrapped fragments parse identically**: both are "whatever direct children of temp wrapper after `innerHTML` set, carrying the id via `data-section-id`"; no client-side shape discrimination needed.
- **`post-load` firing**: `typeof (window as SekWindow).jQuery !== 'undefined'` feature-detection (never imported); `window.jQuery(document.body).trigger('post-load')` fires exactly once per batch with at least one destroy/insert/update — never for reorder-only, silent no-op when jQuery absent.
- **`warnings` consumption (FR5 fragments channel live)**: each entry in `data.warnings` (optional) logged via `console.warn('[SEK Preview] ' + warning.message)`.
- **`executeScroll` container-scoped and group-first-element-targeting** via `queryOwnSet(container, sectionId)[0]`.

### Decisions Made

- **Position-capture mechanism for update path (mechanism-level interpretation)**: Instead of capturing a `Node` reference (`nextElementSibling` or `index`), the destroy-side wrapper itself is kept attached as a live position placeholder until replacement content is inserted immediately before it. This sidesteps staleness issues when multiple sections are destroyed/updated in the same batch — a captured sibling can go stale if that sibling is itself destroyed, but the placeholder-wrapper approach is a dedicated node nothing else touches. This is an interpretation of the brief's "e.g." example-strategies, not a deviation.

- **Equality check shape for id-keyed dirty-tracking (iter-2)**: Implemented `sectionValuesEqual` as `===` fast path + `JSON.stringify` content-equality fallback rather than pure reference equality. Reference equality alone is sufficient for production data flow (immer's structural-sharing), but making the fix depend silently on that invariant forever holding felt like the wrong contract. The fallback is exercised by test and mirrors the deep-clone pattern already used in `sectionsDataLayer.ts:duplicateSectionRecipe`.

- **Reload-reseed addition (iter-2)**: Amendment text names id-keyed comparison; reseeding on full-reload trigger is not literally named but is in-scope: without it, a reload leaves `previousValuesByIdRef` stale, and the next unrelated fragment update would spuriously re-include all sections whose `values` reference differs from pre-reload snapshot, a correctness gap introduced BY this fix.

### Validations

- Type-check: PASS (clean, zero errors)
- Lint: PASS (clean, zero errors/warnings)
- Test (targeted Vitest): PASS (iter-1: 62/62 from two files; iter-2: 101/101 from three files including new usePreview tests)
- Build: PASS (iter-1: `npm run build:free` and `npm run build:premium`, same chunk hash iter-2 for preview chunk)
- PHP-test: PASS (both iter-1 and iter-2: 476 free assertions + 261 premium, all OK)
- Browser (iter-2 critical re-check): PASS (drag-reorder shows zero lifecycle hooks, empty sections array, correct DOM reordering)
- Playwright (A9 evidence): PASS (spot-check-live-preview-fragment-update.spec.ts, 2/2, unedited, 9.5s)

### Issues encountered and fixed

**Iter-1 browser checkpoint failure**: Drag-reorder of two sections caused lifecycle hooks to fire when zero were expected.
  - Why it happened: Root cause was `src/hooks/usePreview.ts` array-index-based dirty-tracking flagging both swapped endpoints as "dirty" due to position shift, regardless of content equality. `preview.ts` correctly honored "if server returned fragments, render them with full lifecycle" contract, so the lifecycle fired as specified.
  - How fixed: Human approved surface amendment; iter-2 generator implemented id-keyed baseline in `usePreview.ts` so reorder-only batches (no content change, index shift only) produce empty `sections` array, allowing `preview.ts`'s already-correct, already-tested reorder-only path (zero hooks) to run.
  - Learning: Lifecycle correctness depends on accurate upstream dirty-tracking. The client's contract ("if I got a fragment, it's a real change") is sound; the upstream filter must match that guarantee.

### Learnings

- **Set-based mutation model fits preview granularity naturally**: top-level sections as element SETS (multiple roots possible, same id on each) maps cleanly to the existing fragment system's addressing of top-level instance rows only. Nested children inherit their parent's lifecycle and need no separate handling.
- **Temporary wrapper unwrap via `replaceWith(...childNodes)` is robust**: preserves attached-state guarantees (synchronous, child listeners survive, event handlers stay bound), works identically for single/multi-root, solves the position-placeholder problem for concurrent updates without needing to capture node references.
- **Feature-detected optional hooks + unconditional CustomEvents strike the right balance**: hooks are a progressive-enhancement pattern for theme JS; CustomEvents are the explicit contract for observers and testing. Unconditional dispatch even when hooks undefined makes the events always trustworthy for integration testing.
- **Dirty-tracking as applied at the data-structures level (usePreview), not the client (preview.ts)**: the client cannot distinguish "content changed" from "array shuffled" if the server tells it "here's a fragment for this id." The fix belongs upstream in the source-of-truth mutable state layer, not as dedup logic in the renderer.
- **JSON.stringify for content-equality fallback is defensible**: section `values` are already treated elsewhere in the codebase (duplicateSectionRecipe) as JSON-safe data; no new dependency required; adds a safety net against accidental reference-stability regressions.

### Lessons Applied

- **`refactors-replace`** (weight 4) — Iter-1: old-model sweeps clean (zero `outerHTML`, `firstElementChild`, bare-selector `querySelectorAll`). Iter-2: old dirtySectionIndices/offset-tracking block deleted outright, id-keyed comparison is the only selection mechanism.
- **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5) — Iter-1: `trackedIds`, `queryOwnSet`, every mutation path operate on container's direct children only; `:scope > ` scoping structurally enforced, boundary intentional per spec's "Recursive descent contract note." Iter-2: `extractSections`/`walkSectionArrays` still drive topology at same granularity; id-keyed baseline adds no deeper addressing.
- **`handoff-runtime-read`** (weight 5) — Iter-1: Step 0 executed first; both lpl-2-1 and lpl-2-2 handoffs read in full (fragments payload shape, fallback-wrapper byte shape, warnings-entry shape sourced from handoffs, not brief); lpl-2-2 confirmed all in-repo templates single-root today. Iter-2: evaluator-result-1.md read in full before any implementation (root cause, boundary conditions, lpl-2-2 content used to understand dirty-tracking baseline).
- **`string-rename-breaks-value-asserting-e2e-specs`** (weight 3) — Iter-1: no user-facing string values changed; one fixture-shape change (anchor moved from wrapper to root) is unit-test-internal, no e2e coupling. Iter-2: no string-value changes; only `sections` array contents differ from what was sent.
- **`playwright-concurrent-dispatch-shared-docker-race`** (weight 2) — Informational only: four value-asserting fragment specs re-run sequentially against shared Docker containers (not concurrently), per lesson prescription.

### Lessons Not Applicable

- **`test-failures-never-out-of-scope`** — No test failures to fix; all gates green end-to-end by iter-2.
- **`agent-git-discipline`** — No git operations by documentation step; commit message handed to orchestrator.
- **`fix-all-errors`** — Not among this task's prescribed lessons; no bundled findings carried forward.

### Next action

- Update task status and index fields per Step 3 of the documentation prompt
- Run Assumption Validation Log audit and edit spec.md rows per mechanical rules
- Evaluate diagram and update status if needed
- Write process reflection
- Write documentation-result handoff to orchestrator

---
