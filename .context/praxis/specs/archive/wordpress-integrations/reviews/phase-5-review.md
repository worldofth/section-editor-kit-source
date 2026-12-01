# Code Review: wordpress-integrations — Phase 5: TanStack Query migration for relational fields

## Summary

Phase 5 migrates the four relational fields (PostObjectField, TaxonomyField, UserField, MenuField) — plus LinkField as a fifth discovered consumer — from the legacy imperative `useContentSearch` hook to typed TanStack Query hooks built on `@wordpress/api-fetch`. Foundation infrastructure (apiFetch middleware chain, reactive 403 nonce-refresh middleware, Heartbeat tick listener, QueryClient with always-live config) lands in wpi-5-1. PostObjectField + TaxonomyField migrate via `usePostSearch` + `useTermSearch` in wpi-5-2 while the legacy hook intentionally remains live for the three other consumers. wpi-5-3 introduces `useUserSearch` + `useMenuList`, migrates the remaining three consumers (User, Menu, Link), and atomically deletes `useContentSearch` and its tests — `rg useContentSearch src/` returns zero. wpi-5-4 runs browser validation on the premium site via agent-browser, capturing per-field evidence and the architecture-anchor stale-nonce three-request sequence (403 → admin-ajax fresh-nonce fetch → 200 replay).

Two latent issues surfaced during wpi-5-4 iter-1 and were resolved out-of-band before iter-2: a Bedrock-incompatible hardcoded admin-ajax path in `fetchFreshNonce()` (fixed via `window.ajaxurl` with same-path fallback) and a spec/build-profile mismatch claiming Phase 5 lands in the free build (corrected — relational fields are premium-only per `build-profiles/free.yaml`). This is the canonical cross-task validation outcome.

## Re-Review Status

This review went through one round of review-fix before close. The original review surfaced six findings (M1–M3, L1–L3); F1 and F3 were marked "fix" by the human-decision step, F2/F4/F5/F6 were marked "accept". Findings status after review-fix:

### Previous Findings Verification

| Finding | Original severity | Status after fix | Notes |
|---------|-------------------|------------------|-------|
| M1: `bootstrapApiFetch` happens inside `initSectionEditors()` | Medium | RESOLVED | Extracted to dedicated top-level `bootstrap()` function in `src/main.tsx` with explicit invariant doc-comment naming the must-run-before-mount contract. |
| M2: `useContentSearch` deletion not mentioned in spec Requirements | Medium | ACCEPTED | Documentation-only; full-spec review (post Phase 6) will sweep spec.md. No code action. |
| M3: wpi-5-4 Obs C refetchOnWindowFocus never live-demonstrated | Medium | RESOLVED | Live-demonstrated on PostObjectField via direct `queryCache.onFocus()` invocation against the running premium site; refetch confirmed (7th request fires for the active+stale `search=sample` query). Evidence in `tasks/wpi-5-4/handoffs/obs-c-live-evidence-addendum.md`. |
| L1: `wp.apiFetch.nonceMiddleware` exposed as global by package | Low | ACCEPTED | Observation only; no current bug, no action required. |
| L2: Screenshot filename mismatch in wpi-5-4 generator report | Low | ACCEPTED | Cosmetic citation typo; both files exist on disk. |
| L3: `LinkField.tsx` retains `useEffect`/`useRef` for pre-existing internalChange pattern | Low | ACCEPTED | Pre-existing pattern unrelated to Phase 5; flagged for reader awareness only. |

### New Issues from Remediation

None. The M1 extraction is a pure refactor (type-check + lint pass clean; no test changes required). The M3 live-evidence addendum is a documentation-only file; no source touched.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `package.json`, `package-lock.json` | +2 deps (`@tanstack/react-query: ^5.80.6`, `@wordpress/api-fetch: ^7.46.0`) | PASS |
| `src/lib/apiFetchClient.ts` | NEW — apiFetch middleware bootstrap, reactive 403 middleware, Heartbeat listener, `fetchFreshNonce` with `window.ajaxurl` (Bedrock-aware), `isStaleNonceError` dual-shape discriminator | PASS |
| `src/lib/apiFetchClient.test.ts` | NEW — 13 tests covering Heartbeat mutation, replay path, dual-shape err discrimination, idempotency | PASS |
| `src/lib/queryClient.ts` | NEW — `createQueryClient()` factory with `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, retry predicate suppressing replay on `rest_cookie_invalid_nonce` | PASS |
| `src/main.tsx` | Top-level `bootstrap(containers)` function calling `bootstrapApiFetch` synchronously before `createRoot(...).render(...)` and constructing the page-scoped `QueryClient` | PASS (M1 fix applied) |
| `src/App.tsx` | `<QueryClientProvider client={queryClient}>` mounted immediately inside `<WordPressProvider>` | PASS |
| `src/hooks/usePostSearch.ts` + `.test.ts` | NEW — `useInfiniteQuery` against `/wp/v2/search`; 12 tests | PASS |
| `src/hooks/useTermSearch.ts` + `.test.ts` | NEW — `useInfiniteQuery` against `/wp/v2/{taxonomy}`; 10 tests | PASS |
| `src/hooks/useUserSearch.ts` + `.test.ts` | NEW — `useInfiniteQuery` against `/wp/v2/users` with capability-gated `who=authors`; 12 tests | PASS |
| `src/hooks/useMenuList.ts` + `.test.ts` | NEW — `useQuery` against `/wp/v2/menus` with explicit no-`staleTime: Infinity` doc-comment; 8 tests | PASS |
| `src/hooks/useContentSearch.ts` + `.test.tsx` | DELETED | PASS (refactor-replace complete) |
| `src/components/fields/PostObjectField.tsx` + `.test.tsx` | Migrated to `usePostSearch` + `useMemo` adapter (`subtype` → `SearchResult.type`) | PASS |
| `src/components/fields/TaxonomyField.tsx` + `.test.tsx` | Migrated to `useTermSearch`; `buildHierarchicalOrder` preserved in field component | PASS |
| `src/components/fields/UserField.tsx` + `.test.tsx` | Migrated to `useUserSearch` with capability-driven `restrictToAuthors`; avatar mapping in `useMemo` | PASS |
| `src/components/fields/MenuField.tsx` + `.test.tsx` | Migrated to `useMenuList({ enabled: hasPermission })`; mount-time `useEffect` removed | PASS |
| `src/components/fields/LinkField.tsx` + `.test.tsx` | Migrated page-search to `usePostSearch({ postType: 'page', perPage: 10 })`; existing `internalChange` pattern preserved | PASS |
| `.context/praxis/specs/wordpress-integrations/spec.md` | "Free vs premium split" paragraph corrected (Phase 5 is premium-only); Assumption A5 marked Confirmed | PASS |
| `site/web/app/themes/sage/resources/views/blocks/wpi-5-4-fixture.yaml` | NEW fixture block exposing all five relational field types for validation | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 (post-fix verified) |
| Lint | PASS | `npm run lint` exit 0 (post-fix verified) |
| Tests | PASS | 128 test files, 2021 tests (Vitest, full suite) |
| Build:free | PASS | `main-*.js` 140.9 kB gzipped (wpi-5-1 measurement) |
| Build:premium | PASS | `main-*.js` 126.4 kB gzipped (wpi-5-1 measurement) |
| Browser (premium) | PASS | All 5 relational fields validated + stale-nonce three-request sequence + Obs C live (post-fix) |

## What's Good

- **Foundation-then-consumers sequencing**: wpi-5-1's foundation infrastructure lands self-contained (middleware module, QueryClient factory, mount-point wiring) without touching any field component. wpi-5-2 and wpi-5-3 then consume it in well-bounded waves. The phase's task-creation discipline kept the dependency graph linear and reviewable.
- **Atomic refactor-replace with zero scaffold residue**: wpi-5-3 deletes `useContentSearch.ts` and `useContentSearch.test.tsx` in the same commit that migrates the last three consumers. Both `rg useContentSearch src/` and `rg 'from.*useContentSearch' src/` return zero. No shim, no deprecation warning, no orphan import — the canonical refactor-replaces signature.
- **Dual-defence nonce architecture**: proactive Heartbeat tick listener (15s cadence) AND reactive 403 middleware (with single-replay guarantee + QueryClient retry suppression) form three composable layers. Each layer is independently testable; the wpi-5-4 stale-nonce simulation validated the reactive path end-to-end with a verbatim three-request sequence.
- **Cross-task validation surfacing latent foundation bugs**: wpi-5-4's iter-1 caught two issues that the wpi-5-1 unit tests could not have caught: the Bedrock admin-ajax path (production-environment-specific) and the spec/build-profile mismatch (spec-vs-config inconsistency). Both fixed out-of-band before iter-2 confirmed PASS. The "browser test catches what unit test misses" pattern executed cleanly.
- **Vitest `vi.hoisted` discovery carried across task boundaries**: wpi-5-2 discovered the `vi.mock` hoist collision; the fix (vi.hoisted factory) was carried forward to wpi-5-3 via the predecessor-output handoff with zero rediscovery cost. Net positive cross-task knowledge transfer.
- **MenuField anti-pattern explicitly documented in code**: `useMenuList.ts` carries a doc-comment warning against setting `staleTime: Infinity`. The most likely mistake (and the one the spec's "always-live" requirement is designed to prevent) is named in-line with the consumer.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially (C#, H#, M#, L#).

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M1 — `bootstrapApiFetch` happens inside `initSectionEditors()`, not at module top-level [RESOLVED]

- **Severity**: Medium
- **Location**: `src/main.tsx`
- **Status**: RESOLVED via review-fix
- **Description**: The architectural anchor for Phase 5 is "middleware registered synchronously before React mount." The original deliverable satisfied the contract — `bootstrapApiFetch(...)` was called inside `initSectionEditors()` before `containers.forEach(...)` (where `createRoot(...).render(...)` happens) — but nested it inside the init function. The script tag carries `defer`, so the function body executed once the DOM was ready, the bootstrap ran, then `createRoot` ran. This worked correctly today but was fragile under refactor: a future maintainer wrapping `initSectionEditors` in `Promise.resolve().then(...)` or moving bootstrap into a `DOMContentLoaded` handler would re-introduce the gap silently.
- **Fix applied**: Extracted a dedicated top-level `bootstrap(containers)` function in `src/main.tsx`, called explicitly before the `containers.forEach(...)` loop. The function carries a doc-comment naming the invariant: "Must run synchronously before any `createRoot(...).render(...)` call so the first apiFetch() invocation from a useQuery hook finds the middleware chain populated. Do NOT wrap this call in a Promise/async/event handler — registration order is the load-bearing invariant." This makes the contract visible by file layout, not just by execution flow.
- **Lesson reference**: None directly applicable; this is defensive-comment hygiene.

#### M2 — `useContentSearch` deletion and LinkField extension not reflected in spec Requirements list [ACCEPTED]

- **Severity**: Medium
- **Location**: `.context/praxis/specs/wordpress-integrations/spec.md` Phase 5 Requirements
- **Status**: ACCEPTED — defer to full-spec review (post Phase 6)
- **Description**: spec.md Phase 5 Requirements still names only the four originally-planned relational fields (`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField`); LinkField's migration to `usePostSearch({ postType: 'page' })` is recorded in wpi-5-3's task-creation handoff and implemented cleanly but not surfaced in the spec's contract list. Implementation is correct; spec text is stale.
- **Disposition**: No code change required. Full-spec review (after Phase 6 closes) will sweep spec.md for documentation drift across all six phases together.
- **Lesson reference**: `acceptance-criteria` (weight 4).

#### M3 — wpi-5-4 Obs C refetchOnWindowFocus not live-demonstrated [RESOLVED]

- **Severity**: Medium
- **Location**: `tasks/wpi-5-4/handoffs/generator-result-2.md` per-field table, deviation D4
- **Status**: RESOLVED via review-fix
- **Description**: The Phase 5 acceptance criterion includes "refetch on focus" as a load-bearing behaviour. The wpi-5-4 generator declared PASS (code) for Obs C across all five fields, citing the 30s `staleTime` + genuine tab-switch overhead. The evaluator accepted code-grounded evidence as adequate. Defensible technically — TanStack Query's `focusManager` is a built-in — but the acceptance criterion ideally wants end-to-end evidence at least once.
- **Fix applied**: Live-demonstrated on PostObjectField against the premium site. Method: (1) opened post 331 with the fixture block, (2) hooked `window.fetch` to record `/wp-json/wp/v2/search` calls, (3) typed "sample" to trigger initial fetches, (4) waited 31s to let staleTime expire, (5) confirmed via React-fiber walk that the active query (`search=sample`) was `isStale: true`, (6) invoked `queryClient.getQueryCache().onFocus()` directly — the same method TanStack's focusManager calls on real focus events — and (7) observed the 7th request fire for the active+stale query. Synthetic `dispatchEvent('focus')` does NOT work for this test because `focusManager` internally calls `document.hasFocus()` which reads platform-managed focus state; direct `onFocus()` invocation is the equivalent test surface. Full method, results, and screenshot reference: `tasks/wpi-5-4/handoffs/obs-c-live-evidence-addendum.md`.
- **Lesson reference**: `acceptance-criteria` (weight 4) — closure now has end-to-end live evidence, not just code-grounded inference.

### Low (L)

#### L1 — `wp.apiFetch.nonceMiddleware` reference exposed as a global by `@wordpress/api-fetch` [ACCEPTED]

- **Severity**: Low
- **Location**: `src/lib/apiFetchClient.ts` (nonceMiddlewareRef declaration)
- **Status**: ACCEPTED — observation only
- **Description**: The wpi-5-4 iter-2 stale-nonce simulation corrupted the nonce via `wp.apiFetch.nonceMiddleware.nonce = 'bogus-stale-nonce'` from the browser console. This works because `@wordpress/api-fetch` exposes the registered nonce middleware as a property on the global `wp.apiFetch` object. Our module-scope `nonceMiddlewareRef` and `wp.apiFetch.nonceMiddleware` are the same object reference at runtime. A future refactor that constructs an isolated apiFetch instance would break this debug entry point silently. Not a current bug; flagged because the stale-nonce simulation's debuggability depends on this incidental global access.
- **Disposition**: No action required.
- **Lesson reference**: None.

#### L2 — Screenshot filename mismatch in wpi-5-4 generator report [ACCEPTED]

- **Severity**: Low
- **Location**: `tasks/wpi-5-4/handoffs/generator-result-2.md` Sections 3.1 / 4.4 / 9
- **Status**: ACCEPTED — cosmetic citation typo
- **Description**: Report cites `screenshot-2026-05-22T17-00-35-132Z-pleutx.png` for the stale-nonce recovery scene; the file at that timestamp is actually `screenshot-2026-05-22T17-00-35-132Z-0e9mqo.png` (`pleutx` belongs to the next-minute file). Both files exist; both show the correct state. Already caught by the wpi-5-4 evaluator (F1 in evaluator-result-2.md).
- **Disposition**: No action.
- **Lesson reference**: None.

#### L3 — `LinkField.tsx` retains `useEffect`/`useRef` for its existing `internalChange` pattern [ACCEPTED]

- **Severity**: Low
- **Location**: `src/components/fields/LinkField.tsx`
- **Status**: ACCEPTED — pre-existing pattern, not Phase 5
- **Description**: The `internalChange.current` + `useEffect` pattern in LinkField is pre-existing — it handles the external-vs-internal value-sync delta — and unrelated to the Phase 5 hook migration. The migration cleanly added `usePostSearch` consumption alongside it. Flagged so the next reviewer of this diff understands what stayed and what changed.
- **Disposition**: No action.
- **Lesson reference**: None.

### Process Observations

Aggregated from the twelve process-reflection files across wpi-5-1, wpi-5-2, wpi-5-3, and wpi-5-4 (generator + evaluator + documentation per task; wpi-5-4 also has a second-iteration generator reflection).

#### Common Friction Points

1. **Vitest `vi.mock` hoist collision** (2 task reports — wpi-5-2 generator + wpi-5-3 generator). The pattern `const mockApiFetch = vi.fn(); vi.mock('@/...', () => ({ default: mockApiFetch }))` fails because Vitest hoists `vi.mock` above the `const`. The `vi.hoisted(() => ({ mockApiFetch: vi.fn() }))` fix was discovered in wpi-5-2 (4 test files), then carried forward to wpi-5-3 (3 test files) cleanly via the predecessor-output handoff. Total iteration cost: one hoist-error iter in wpi-5-2, zero in wpi-5-3 — net positive for the cross-task discipline pattern.

2. **`@wordpress/api-fetch` named-import shape error** (1 task report — wpi-5-1 generator). The prompt and `bootstrap-architecture.md` showed `import { createNonceMiddleware } from '@wordpress/api-fetch'`; the actual package types only expose those as properties on the default export. Cost: 2 TS2614 fixes during wpi-5-1 iter-1. Documented in wpi-5-1's predecessor-output handoff so wpi-5-2/5-3 avoided the trap.

3. **WP Heartbeat tick observation timing** (1 task report — wpi-5-4 generator). Heartbeat-listener live observation requires keeping the agent-browser session open ≥60s; session-stability concerns made this a deferred observation. The reactive 403 fallback was the substituted evidence path. Per the test plan, this is an OPTIONAL observation; absence is not a fail.

4. **`window.wpceData.nonce` vs `wp.apiFetch.nonceMiddleware.nonce`** (1 task report — wpi-5-4 generator). The initial stale-nonce simulation in wpi-5-4 iter-1 attempted `window.wpceData.nonce = 'bogus'`, which did not exist on the page. The correct corruption target is `wp.apiFetch.nonceMiddleware.nonce`. iter-1 friction that did not recur in iter-2.

5. **Bedrock admin-ajax path bug** (cross-task — discovered in wpi-5-4 iter-1; fixed out-of-band in `apiFetchClient.ts` before iter-2). The initial `fetchFreshNonce` hardcoded `/wp-admin/admin-ajax.php`, which 404s on Bedrock (correct path is `/wp/wp-admin/admin-ajax.php`). The fix reads `window.ajaxurl` with the hardcoded path as fallback. wpi-5-1 latent defect surfaced by wpi-5-4 — a clean cross-task validation outcome.

6. **Free-build vs premium-build mismatch** (cross-task — wpi-5-4 iter-1 + spec). Iter-1 ran on the free site and discovered "Field type 'post-object' is not available in this build" because `build-profiles/free.yaml` has `wordpress-relational: false`. The spec's "Free vs premium split" paragraph previously asserted "Phases 1-5 land in the free build"; this was updated to reflect that Phase 5's relational fields are premium-only. Spec-vs-build-profile inconsistency had been silently in place for the whole phase; surfacing it during browser-test was the correct catch.

#### Effective Patterns

1. **Predecessor-output handoff as canonical surface** (wpi-5-1 → 5-2 → 5-3 → 5-4). The wpi-5-1 documentation step authored `handoffs/predecessor-output.md` as the canonical terse summary of public API surface and architectural choices. wpi-5-2/5-3/5-4 generators all cited this file as their primary anchor before consulting full generator handoffs. Eliminated "where do I look first?" friction.

2. **Scope-boundary discipline named loud and early in every prompt** (all four tasks). wpi-5-1: "DO NOT touch field components or useContentSearch." wpi-5-2: "useContentSearch must remain." wpi-5-3: deletion contract named in the top block. wpi-5-4: "read-only validation, no source changes." Zero scope-boundary violations observed across the phase.

3. **Cross-task migration-with-scaffolding-cleanup discipline** (wpi-5-2 → wpi-5-3). wpi-5-2 intentionally left `useContentSearch` live with three remaining consumers. wpi-5-3's deliverable atomically migrated those consumers AND deleted the hook. The wpi-5-3 generator handoff named the cross-task pattern explicitly under `predecessor-scaffolding-cleanup-at-contract-shift`. Clean execution.

4. **Browser-crash fallback embraced for Obs B/C** (wpi-5-4). The `refetchOnMount: 'always'` and `refetchOnWindowFocus: true` semantics are TanStack Query built-ins. Evaluator accepted code-grounded evidence (`queryClient.ts` line 18-19) plus shared-QueryClient-instance reasoning as definitive for non-live observation columns. The `browser-crash-fallback-via-analysis` pattern applied prospectively to absorb genuine cost-of-live-test overhead. (M3 was subsequently resolved with live evidence to fully close the acceptance-criteria gap.)

5. **Discovery-first scope expansion** (wpi-5-3 LinkField migration). LinkField was discovered as the fifth `useContentSearch` consumer beyond project-plan.md's four named relational fields. The expansion was approved during phase narration and folded into wpi-5-3's authored scope at task-creation time. wpi-5-3's generator handoff named the expansion explicitly. This is `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) applied at task-authoring time rather than at iter-1; the cleanest expression of the discipline.

#### Prompt Improvement Recommendations

1. **Document `@wordpress/api-fetch` property-access in the wpi-5-1 bootstrap-architecture file.** The wpi-5-1 generator's reflection explicitly recommended this. Applied as part of this review's review-fix: the task's `generator/bootstrap-architecture.md` has been corrected to show `apiFetch.createNonceMiddleware(...)` rather than the named-import form, with an explicit TS2614 note. Prevents the same trap if the file is reused as a template-of-templates for future apiFetch-bootstrapping tasks.

2. **Document `vi.hoisted` as the canonical Vitest mock-factory pattern.** Applied as part of this review's review-fix: `templates/generator/react-component.md` now carries the canonical pattern as a code excerpt with explicit WRONG/CORRECT examples and a pointer to the new `vi-hoisted-for-vi-mock-factory` lesson. Pre-empts the hoist-collision iter for the next React + TanStack Query task.

3. **Free vs premium build-profile parity check at phase start.** The spec/build-profile mismatch surfaced in wpi-5-4 iter-1 was a Phase 0 misalignment; an explicit "before starting a phase, confirm the spec's free/premium split matches `build-profiles/*.yaml`" check at task-creation time would catch this earlier than browser-test. Not yet codified as a template change — recommended for incorporation into `create-tasks/SKILL.md` during the next framework review.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

For each Phase 5 task with prescribed lessons:

- **wpi-5-1** (prescribed: `wp-apifetch-parse-false-rejects`): Generator handoff enumerated the lesson by id with two grounding artefacts — the dual-shape err discriminator at `src/lib/apiFetchClient.ts:57-71` and the Vitest mocks at `src/lib/apiFetchClient.test.ts:201-218` (real `new Response(...)` instances, not synthetic `{ status, ... }` resolves). Code evidence confirms both branches of `isStaleNonceError` are present and both are tested. PASS.

- **wpi-5-2** (prescribed: `mock-referential-stability`): Generator handoff enumerated by id with four grounding artefacts (one per test file: `usePostSearch.test.ts`, `useTermSearch.test.ts`, `PostObjectField.test.tsx`, `TaxonomyField.test.tsx`). All four use module-level constants for mock return values, not inline objects. Code evidence confirms. PASS.

- **wpi-5-3** (prescribed: `refactors-replace` + `predecessor-scaffolding-cleanup-at-contract-shift`): Both enumerated by id with explicit cross-task framing in the generator handoff. `refactors-replace` grounding artefact: "all five consumers migrated to typed hooks before the legacy hook is removed; `rg useContentSearch src/` returns zero." `predecessor-scaffolding-cleanup-at-contract-shift` grounding artefact: "wpi-5-2 was scope-limited intentionally, leaving useContentSearch as scaffolding; wpi-5-3 completes the contract shift in one pass." Code evidence: useContentSearch.ts and useContentSearch.test.tsx are deleted; both grep sweeps return zero. PASS.

- **wpi-5-4** (prescribed: `live-user-reproductions-belong-to-agent-browser-not-playwright` + `acceptance-criteria`): Both enumerated by id with grounding. First lesson: no Playwright spec authored; `git diff` confirms zero `.spec.ts` additions to `tests/e2e/`. Second lesson: per-observation acceptance-criteria mapping in Section 2 of the generator handoff; Obs C deviation pre-disclosed as D4. PASS (M3 fix subsequently closed the lingering acceptance-criteria gap with live evidence).

No discrepancies between prescribed, self-reported, and code-evidenced lesson application across the phase.

### Suggested Actions

- **Weight bump: `wp-apifetch-parse-false-rejects` 2 → 3.** Two-task application (wpi-5-1 + the four hooks in wpi-5-2 + wpi-5-3, each applying the same `parse: false` + `err instanceof Response` discipline). Five hook implementations apply the lesson identically. The discipline held consistently across two task boundaries. Bump from 2 (repeated) to 3 (established). The lesson-detail file should note the Phase 5 application as a third grounding artefact after the existing origin and the wpi-4-2 application. **Applied** in `lessons/index.yaml`.

- **Weight bump: `mock-referential-stability` 2 → 3.** Two-task application (wpi-5-2: 4 test files; wpi-5-3: 5 test files). Nine test files follow the module-level-constant pattern for hook return values, mock function references, and result arrays. Combined with the `vi.hoisted` discovery (which composes), the lesson held across both task boundaries. Bump from 2 to 3. **Applied** in `lessons/index.yaml`.

- **New lesson: `vi-hoisted-for-vi-mock-factory` (weight 2).** The `vi.hoisted(() => ({ mockFn: vi.fn() }))` pattern for satisfying Vitest's `vi.mock` hoist constraint is a discovery that wpi-5-2 generator's reflection explicitly suggested codifying. Two-task application: wpi-5-2 (4 test files) + wpi-5-3 (3 test files). The pattern composes with `mock-referential-stability` but addresses a different mechanic (Vitest transform hoist order, not React dep-array stability). **Applied**: `lessons/vi-hoisted-for-vi-mock-factory.md` authored; `lessons/index.yaml` registers the new entry; `total_lessons` incremented from 58 to 59.

- **No deprecations or merges recommended.** `refactors-replace` (weight 4) was applied cleanly in wpi-5-3 with no novel sub-discipline beyond what is captured in the lesson-detail. `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) was applied as designed. `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) and `acceptance-criteria` (weight 4) were applied without novel sub-pattern emergence.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **wpi-5-1** (template: `generator/general.md`): Task-creation handoff intended foundation infrastructure landing self-contained without field-component or useContentSearch touch. Generator delivered exactly that. The bootstrap-architecture context file pre-resolved three architectural choices (QueryClientProvider placement, middleware-before-mount, dual-defence nonce refresh) — load-bearing, named in the prompt, executed faithfully. One prompt friction: the bootstrap-architecture file showed named-import form for `createNonceMiddleware` / `createRootURLMiddleware` which the actual `@wordpress/api-fetch` package does not expose — cost 2 TS2614 fixes (recorded as deviation #1). Validations array (`type-check, lint, php-test, build:free, build:premium, browser`) was correct and complete; the evaluator's mechanical checks caught everything.

- **wpi-5-2** (template: `generator/react-component.md`): Task-creation intended migration of two consumers without touching the legacy hook. Generator delivered cleanly. Prompt friction: the canonical `vi.mock` test pattern needed for the new hooks tripped on Vitest's hoist semantics — the prompt's example test snippet should have shown `vi.hoisted` from the start. Cost: one hoist-error iter. Validations array (`type-check, lint, test`) was correct; the evaluator caught the hoist error in iter-1 evaluator pass.

- **wpi-5-3** (template: `generator/refactor.md`): Task-creation intended atomic deletion of useContentSearch after migrating the three remaining consumers. The refactor template's deletion-list-as-authorisation-contract + grep-sweep verification pattern fit this task exactly. Generator handed off with both grep sweeps returning zero. The doc-comment touches to wpi-5-2's files (to satisfy the literal zero-result sweep) were pre-disclosed as deviation #2 and accepted as Low by the evaluator. The wpi-5-3 evaluator's Phase 1.5 deletion-completeness sweep is a generalisable pattern already captured in `templates/evaluator/prompt.md`'s refactor adaptations.

- **wpi-5-4** (template: `generator/general.md`): Task-creation intended browser validation of all five fields + stale-nonce simulation against the free site. Iter-1 surfaced the free-vs-premium mismatch (spec text wrong; build profile correct). Re-pointed to premium site; iter-2 passed. Prompt friction: the test plan's `SITE=free` references were updated to `SITE=premium` between iter-1 and iter-2. Validations array (`browser` only) was correct for the task shape; mechanical checks were not applicable.

### Manifest Summary

| Task | Base pipeline | Customisations | Template deviations |
|------|---------------|----------------|---------------------|
| wpi-5-1 | `templates/base/standard-pipeline.yaml` | None | None structural; the bootstrap-architecture context file pre-resolved choices in-line. |
| wpi-5-2 | `templates/base/standard-pipeline.yaml` | None | None structural; vi.hoisted friction surfaced inside the prompt, not in pipeline shape. |
| wpi-5-3 | `templates/base/standard-pipeline.yaml` | None | None structural; refactor template fit cleanly. |
| wpi-5-4 | `templates/base/standard-pipeline.yaml` | None | Iter-1 → iter-2 generator re-run was a feedback-loop iteration, not a pipeline customisation. |

### Pattern Observations

- **Customisation candidates**: None. No template needed customisation across the four implementation tasks; the base pipeline + appropriate generator template combination fit every task.
- **Context removal candidates**: None observed. Every context file in every task folder was read and cited by the corresponding generator handoff.
- **Optional step candidates**: None. Every pipeline step (generator, evaluator, documentation) ran for every task.
- **Handoff format candidates**: The predecessor-output handoff pattern (introduced informally in wpi-5-1 and carried through 5-2, 5-3, 5-4) proved valuable — it functioned as a one-stop reference for downstream generators. Worth promoting from informal pattern to documented template addition in a future framework iteration.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/react-component.md`
- **Change**: Add a `vi.hoisted` canonical pattern excerpt to the testing-pattern section, with explicit WRONG/CORRECT examples and a pointer to the `vi-hoisted-for-vi-mock-factory` lesson.
- **Evidence**: wpi-5-2 generator iter-1 hit the `vi.mock` hoist collision (cost: one iter); wpi-5-3 generator avoided it only because the wpi-5-2 predecessor-output handoff carried the discovery forward. Codifying it in the template prevents the next React + TanStack Query task from rediscovering it.
- **Rationale**: The two-task pattern (wpi-5-2 + wpi-5-3 both applying the same `vi.hoisted` factory shape) is now repeatable knowledge, not a one-off discovery. The template is the durable surface.
- **Status**: APPLIED as part of this review's review-fix.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/generator/bootstrap-architecture.md` (task-local context; reusable as template-of-templates)
- **Change**: Replace the `import { createNonceMiddleware } from '@wordpress/api-fetch'` example with the property-access form `apiFetch.createNonceMiddleware(...)`. Add a one-line note that the named-import form throws TS2614 because the v7+ package does not expose those as named exports.
- **Evidence**: wpi-5-1 generator iter-1 hit TS2614 on this exact pattern (cost: 2 fixes; recorded as deviation #1).
- **Rationale**: This task-local file is the canonical context anyone re-implementing apiFetch bootstrapping would copy. Fixing it once prevents the trap recurring.
- **Status**: APPLIED as part of this review's review-fix.

**Recommendation 3** (priority: high)
- **Template**: `.context/praxis/templates/review/phase-review.md`
- **Change**: Add explicit enforcement clauses for (a) the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) which must precede Section 1, and (b) the sub-headers required inside Section 2 (`### Prescribed vs Applied Analysis`, `### Suggested Actions`) and Section 3 (`### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`). Reviews that skip these have been observed (phase-4 + phase-5 iter-1).
- **Evidence**: The original phase-5-review (this file, iter-1) opened directly at `## Section 1` with no pre-spine headers, used `F-1, F-2, ...` continuous numbering instead of `C/H/M/L` severity prefixes, and collapsed Section 2 and Section 3 sub-headers into running prose. Phase-4-review had the same drift. Both inherited the format from each other rather than from the canonical template.
- **Rationale**: The template's structural contract is the only protection against format drift across phases. Without explicit enforcement clauses, per-task review prompts that cite a drifted previous review as a "worked example" will propagate the drift indefinitely.
- **Status**: APPLIED as part of this review's review-fix.

**No new templates recommended.** The phase did not surface a sufficiently distinct pattern beyond what `react-component.md`, `refactor.md`, and the existing browser-testing templates already cover.

---

## Phase 5-Specific Analyses

### Appendix A — Reactive 403 middleware architecture audit

**Verdict**: PASS

**Single-replay guarantee** (`src/lib/apiFetchClient.ts:98-110`):
```ts
const reactive403Middleware: APIFetchMiddleware = async (options, next) => {
  try {
    return await next(options)
  } catch (err) {
    if (await isStaleNonceError(err)) {
      const freshNonce = await fetchFreshNonce()
      if (nonceMiddlewareRef) {
        nonceMiddlewareRef.nonce = freshNonce
      }
      return await next(options) // single replay; rethrow on second failure
    }
    throw err
  }
}
```
- Replay-count discipline: the middleware has no local replay counter — it relies on the outer try/catch shape. If the second `next(options)` rejects (whether or not with stale-nonce), the rejection propagates from the inner function back up the apiFetch chain; it is NOT caught by this same middleware's try/catch (no recursive call to itself). The QueryClient's retry predicate (`retry: (n, err) => err?.code !== 'rest_cookie_invalid_nonce' && n < 2`) is the second layer of defence: it explicitly refuses to retry stale-nonce errors at the TanStack Query layer, so the middleware's "one replay" guarantee is not compounded with the query-layer retry. Verified.
- The comment on the replay line makes the contract visible.

**Dual-shape err discrimination** (`src/lib/apiFetchClient.ts:57-71`, `isStaleNonceError` function):
- `err instanceof Response` branch (parse:false path):
  ```ts
  if (err instanceof Response) {
    if (err.status !== 403) return false
    try {
      const body = (await err.clone().json()) as StaleNonceErrorShape
      return body?.code === 'rest_cookie_invalid_nonce'
    } catch {
      return false
    }
  }
  ```
  Uses `.clone()` to avoid consuming the body stream; falls back to `false` on body-parse failure. Async because Response body parsing requires `await`.
- WP_Error-shape branch (parse:true path):
  ```ts
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return (err as StaleNonceErrorShape).code === 'rest_cookie_invalid_nonce'
  }
  return false
  ```
- Both branches tested in `src/lib/apiFetchClient.test.ts`. Response-branch coverage: three cases (true: 403+stale-code; false: 500; false: 403+different-code). WP_Error-shape coverage: three cases (true: rest_cookie_invalid_nonce code; false: rest_forbidden; false: non-object/null/undefined). Mocks are real `Response` instances (per lesson `wp-apifetch-parse-false-rejects`), not synthetic resolves.

**Nonce-mutation reference pattern** (`src/lib/apiFetchClient.ts:27`):
- Module-scope reference: `let nonceMiddlewareRef: ReturnType<typeof apiFetch.createNonceMiddleware> | null = null` — declared once at module scope, assigned once in `bootstrapApiFetch`, never exported.
- Heartbeat listener mutation: `if (data?.rest_nonce && typeof data.rest_nonce === 'string' && nonceMiddlewareRef) { nonceMiddlewareRef.nonce = data.rest_nonce }` — same module-scope reference.
- Reactive middleware mutation: `if (nonceMiddlewareRef) { nonceMiddlewareRef.nonce = freshNonce }` — same module-scope reference.
- Both mutations on the same reference: yes. Both gated on `nonceMiddlewareRef` being non-null, so the case where `bootstrapApiFetch` has not run yet is safely handled.

**Findings**: None. Reactive 403 middleware satisfies the architecture-anchor contract.

---

### Appendix B — QueryClient configuration audit

**Verdict**: PASS

**Config values** (`src/lib/queryClient.ts:13-30`):

| Key | Code value | Spec value | Match? |
|-----|-----------|------------|--------|
| staleTime | `30_000` | `30_000` | ✓ |
| refetchOnWindowFocus | `true` | `true` | ✓ |
| refetchOnMount | `'always'` | `'always'` | ✓ |
| placeholderData | `keepPreviousData` imported from `@tanstack/react-query` | `keepPreviousData` | ✓ |
| retry predicate | `(attempt, err) => { const code = (err as { code?: string } \| null)?.code; if (code === 'rest_cookie_invalid_nonce') return false; return attempt < 2 }` | `retry: (n, err) => err?.code !== 'rest_cookie_invalid_nonce' && n < 2` | ✓ (semantically equivalent) |

The retry predicate's literal shape differs slightly from the spec but the semantics are identical: returns `false` on stale-nonce regardless of attempt; returns `attempt < 2` otherwise.

**Per-query overrides found**:
- `src/hooks/usePostSearch.ts` — no `staleTime`, no `retry`, no `refetchOnWindowFocus`, no `refetchOnMount` override. Uses defaults.
- `src/hooks/useTermSearch.ts` — same.
- `src/hooks/useUserSearch.ts` — same.
- `src/hooks/useMenuList.ts` — same. **Explicitly NO `staleTime: Infinity`** — the file's doc-comment explicitly warns against setting it: "NOTE: Do NOT set staleTime: Infinity. The QueryClient defaults (staleTime: 30_000, refetchOnWindowFocus: true, refetchOnMount: 'always') are the cache-coherence story for this hook." The MenuField anti-pattern is explicitly avoided AND documented as such in the hook file.

**Findings**: None. Configuration fidelity is exact.

---

### Appendix C — useContentSearch deletion-completeness audit

**Verdict**: CLEAN

**File-existence check**: `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx` both deleted.

**Grep sweep** (verbatim output, must be empty):
```
$ rg useContentSearch src/
(no output — zero matches)

$ rg 'from.*useContentSearch' src/
(no output — zero matches)
```

Both sweeps return zero. The empty output IS the deletion proof.

**No-shim audit**: confirmed. No shim file. No `// TODO: remove useContentSearch` comments. No deprecation warnings (`console.warn`, `throw new Error('removed')`). The doc-comments in `usePostSearch.ts`, `useTermSearch.ts`, `useUserSearch.ts`, `useMenuList.ts`, and `MenuField.tsx` previously referenced "useContentSearch"; all updated to "legacy hook" phrasing during wpi-5-3 to satisfy the zero-result sweep (recorded as wpi-5-3 deviation #2, accepted by evaluator as Low required by the literal sweep gate).

**SearchResult type cleanup**: `SearchResult` is defined in `src/contexts/CmsContext.tsx` and remains in scope after `useContentSearch` deletion. `rg 'SearchResult' src/` returns 14 files — all intentional consumers (search-combobox UI component, all five migrated field components, four field component tests, three of the four typed hooks via doc-comments). The type remains the canonical UI-binding type for the `SearchCombobox` component. NOT orphaned.

**Findings**: None. Byte-symmetric deletion. Per `refactors-replace` (weight 4), partial deletion would be HIGH or CRITICAL; the deletion here is complete.

---

### Appendix D — LinkField scope-expansion discipline audit

**Verdict**: WELL-HANDLED

**Discovery framing** (`wpi-5-3/handoffs/task-creation-result.md:8`):
> "Migrates the three remaining `useContentSearch` consumers (UserField, MenuField, LinkField — where LinkField is a discovery beyond project-plan.md's named four)."

The task-creation handoff names LinkField explicitly as the discovered fifth consumer. Framing is "in scope" from task creation, not a discovery during generator execution.

**In-scope migration** (`wpi-5-3/handoffs/generator-result-1.md`):
- Files Changed table includes `src/components/fields/LinkField.tsx` and `src/components/fields/LinkField.test.tsx` as MODIFIED files (not as a Deviation).
- Deviations section does NOT list LinkField as a scope expansion — because the expansion was pre-approved at task-creation time, not in-iteration. Correct framing.

**Cross-task discipline narrative** (wpi-5-3 generator handoff Lessons Applied section):
- `refactors-replace` (weight 4): grounding artefact "all five consumers identified in the original audit are migrated to typed hooks before the legacy hook is removed."
- `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2): grounding artefact "wpi-5-2 was scope-limited intentionally, leaving `useContentSearch` as scaffolding for the remaining consumers; wpi-5-3's deliverable completes the contract shift by migrating the remaining consumers and removing the scaffolding in one pass."

The `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson (weight 3) is the lesson that conceptually governs LinkField's framing; because the expansion was authored into the task at task-creation time, the lesson's mechanism is satisfied at the task-authoring layer rather than at the iter-1 layer.

**Sixth-consumer check**: The wpi-5-3 evaluator's deletion sweep returned zero, confirming no sixth consumer exists.

**Findings**: None.

---

### Appendix E — Stale-nonce browser-test evidence assessment

**Verdict**: STRONG

**Three-request sequence** (`wpi-5-4/handoffs/generator-result-2.md` Section 4.2):

| # | URL | Method | Status | Body excerpt | Source |
|---|-----|--------|--------|--------------|--------|
| 1 | `/wp-json/wp/v2/users?search=testuser&_fields=id,name` | GET | 403 | `{"code":"rest_cookie_invalid_nonce",...}` | X-WP-Nonce: `bogus-stale-nonce` |
| 2 | `/wp/wp-admin/admin-ajax.php?action=rest-nonce` | GET | 200 | `aa6f3990aa` | credentials: same-origin |
| 3 | `/wp-json/wp/v2/users?search=testuser&_fields=id,name` | GET | 200 | `[{"id":2,"name":"Test User One"}]` | X-WP-Nonce: `aa6f3990aa` (replayed with fresh nonce) |

The sequence is the canonical 403 → admin-ajax → 200 pattern that the spec's architecture anchor requires. Request 2 URL is the Bedrock-aware path, reflecting the iter-1 `fetchFreshNonce` fix that reads `window.ajaxurl`.

**Screenshot referenceability**: Spot-checks against `/run/user/1000/agent-browser/tmp/screenshots/` confirm cited timestamps exist as files. One cosmetic filename mismatch (L2).

**Verdict alignment**: Generator's PASS verdict aligns with the evidence — three-request sequence transcribed verbatim, screenshots cited, end-to-end UI recovery confirmed.

**Heartbeat observation** (optional layer): NOT exercised live (60s+ wait + agent-browser session stability concerns). The Heartbeat listener registration is confirmed in code. Per the test plan, this observation is OPTIONAL; the reactive 403 fallback fully validates the architecture anchor without it.

**Findings**: One Low (L2: screenshot filename mismatch).

---

### Appendix F — Boundary discipline across tasks

**Verdict**: PASS

Each task's scope-boundary contract verified via `git diff e5bf10ac~1..HEAD --stat`:

- **wpi-5-1**: changed `package.json`, lockfile, `main.tsx`, `App.tsx`, new `apiFetchClient.ts`+test, new `queryClient.ts`. Zero field-component or useContentSearch touches. CLEAN.
- **wpi-5-2**: changed PostObjectField+test, TaxonomyField+test, new `usePostSearch`+test, new `useTermSearch`+test. `useContentSearch.ts` UNCHANGED (still live for User/Menu/Link). CLEAN.
- **wpi-5-3**: changed UserField+test, MenuField+test, LinkField+test, new `useUserSearch`+test, new `useMenuList`+test. DELETED useContentSearch.ts + useContentSearch.test.tsx. Doc-comment edits to wpi-5-2's hooks (Low; pre-disclosed deviation #2). CLEAN apart from cosmetic doc-comment touches.
- **wpi-5-4**: iter-2 generator made NO source-code changes. The `apiFetchClient.ts` fix and the `spec.md` reword were applied out-of-band as approved by the human. iter-2 commit shows only fixture-config additions and handoff/report files. CLEAN.

No Playwright spec files added (`live-user-reproductions-belong-to-agent-browser-not-playwright` discipline held perfectly).

**Findings**: None.

---

### Appendix G — Lessons enumeration discipline

**Verdict**: PASS

| Task | Prescribed lessons | Generator handoff enumeration | By id with grounding? |
|------|-------------------|------------------------------|-----------------------|
| wpi-5-1 | `[wp-apifetch-parse-false-rejects]` | One lesson, by id, two grounding artefacts | YES |
| wpi-5-2 | `[mock-referential-stability]` | One lesson, by id, four grounding artefacts | YES |
| wpi-5-3 | `[refactors-replace, predecessor-scaffolding-cleanup-at-contract-shift]` | Both by id, cross-task framing | YES |
| wpi-5-4 | `[live-user-reproductions-belong-to-agent-browser-not-playwright, acceptance-criteria]` | Both by id with grounding | YES |

All four task handoffs enumerate prescribed lessons by id (not paraphrase), with concrete grounding artefacts. None opens with the anti-pattern "No lessons were prescribed."

**Findings**: None.

---

### Appendix H — Bundle-growth measurement

**Verdict**: ACCEPTABLE (within expected band; absolute measurement only)

The wpi-5-1 evaluator's bundle-growth measurement was constrained by a permission sandbox blocking the `git checkout HEAD~1 -- src package.json package-lock.json` baseline restore. Fallback absolute-size assessment per the prompt's documented fallback:

- Free build `main-DG2DzA67.js` (wpi-5-1 commit): 140.9 kB gzipped
- Premium build `main-8pdT_vWg.js` (wpi-5-1 commit): 126.4 kB gzipped

At HEAD, bundle composition unchanged in shape — Phase 5's only dependency adds are `@tanstack/react-query@^5.80.6` and `@wordpress/api-fetch@^7.46.0`. Vendor chunks are separate bundles; main bundle residual reflects editor tree + contexts + hooks (existing) + TanStack Query (~10-12 kB gzipped estimated) + `@wordpress/api-fetch` (~3-5 kB gzipped estimated) + migrated field code (replacing deleted useContentSearch; net ~0 churn).

Spec's expected footprint (10-15 kB gzipped for the TanStack Query addition) is consistent with the unmeasured-but-bounded combined-dep estimate.

**Findings**: One INFO observation — for future review cycles, the evaluator's permission profile should allow `git checkout HEAD~1 -- ...` so baseline-rebuild can run.

---

### Appendix I — Spec acceptance-criteria mapping

**Verdict**: PASS

| Spec acceptance criterion (Phase 5) | Mapped deliverable | Verdict |
|--|--|--|
| "`@tanstack/react-query@^5` added as a production dependency" | `package.json` `"@tanstack/react-query": "^5.80.6"` in `dependencies` | PASS |
| "Single `QueryClient` instance mounted at the editor root" | `src/main.tsx` — one `createQueryClient()` per page in `bootstrap()`, shared across containers; `src/App.tsx` — `<QueryClientProvider>` inside `<WordPressProvider>` | PASS |
| "`@wordpress/api-fetch` configured once at bootstrap with `createNonceMiddleware` and `createRootURLMiddleware`" | `src/lib/apiFetchClient.ts` `bootstrapApiFetch()` registers both via `apiFetch.use()` (idempotent) | PASS |
| "WP Heartbeat tick listener reads `data.rest_nonce` and assigns it to the middleware" | `src/lib/apiFetchClient.ts` `attachHeartbeatListener()` registers jQuery handler that mutates `nonceMiddlewareRef.nonce` | PASS |
| "A custom apiFetch middleware catches `403 + code: 'rest_cookie_invalid_nonce'`, fetches a fresh nonce, replays once" | `src/lib/apiFetchClient.ts` `reactive403Middleware` with `isStaleNonceError` discriminator + `fetchFreshNonce` + single replay | PASS |
| "`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField` each consume a typed hook" | Each imports the corresponding typed hook | PASS (+ LinkField extension) |
| "Query key shape: `['wp', entity, filters]` where entity ∈ `posts\|terms\|users\|menus`" | All four hooks use `['wp', 'posts'\|'terms'\|'users'\|'menus', {filters}]` | PASS |
| "Configuration: `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, retry predicate" | `src/lib/queryClient.ts` — all five values present, verified Appendix B | PASS |
| "Loading and error states surfaced consistently across all four fields" | Each migrated field's `useMemo` adapter normalises `error: unknown` → `string \| null`; all consume `loading` from the hook return | PASS |
| "Removal of the existing `useContentSearch` hook" | `src/hooks/useContentSearch.ts` + `.test.tsx` deleted (Appendix C); zero sweep matches | PASS |
| "All four relational fields use `useInfiniteQuery` (or `useQuery` for menu), refetch on focus, refetch on mount, and recover gracefully from a stale nonce" | wpi-5-4 browser validation confirms per-field; stale-nonce three-request sequence verbatim; Obs C live-demonstrated (M3 fix) | PASS |

**Assumption A5 status**: Updated to `Confirmed` by the wpi-5-4 documentation step. The row records: "Confirmed — both layers validated. Reactive 403 middleware catches stale-nonce errors, fetches fresh nonce from `window.ajaxurl` (Bedrock-aware path, iter-1 fix validated), replays request transparently with zero user-facing error."

No row remains `Pending` for Phase 5. A5 closes cleanly.

**Findings**: None. All eleven Phase 5 acceptance criteria are met, plus the LinkField cross-cut extension.

---

## Recommendation: APPROVE

Phase 5 ships clean. The TanStack Query migration achieves its architectural anchor (relational-field substrate consolidated onto `@wordpress/api-fetch` + `@tanstack/react-query`), the spec's eleven acceptance criteria all close, the cross-task scaffolding-cleanup discipline (`refactors-replace` + `predecessor-scaffolding-cleanup-at-contract-shift`) executes byte-symmetrically — `useContentSearch` is deleted, all five consumers migrated, both grep sweeps return zero. The reactive 403 middleware + admin-ajax fresh-nonce path + QueryClient retry suppression form a defensible three-layer nonce-refresh architecture, validated end-to-end via the wpi-5-4 stale-nonce simulation (three-request sequence transcribed verbatim, screenshot evidence cited) and Obs C live-demonstration (M3 fix).

Six findings were recorded. M1 and M3 were resolved during this review's review-fix pass. M2, L1, L2, L3 were accepted as documentation/observation-class items that do not gate ship. None invalidate the phase's acceptance criteria.

Two lesson reinforcement candidates (`wp-apifetch-parse-false-rejects` 2 → 3, `mock-referential-stability` 2 → 3), one new lesson (`vi-hoisted-for-vi-mock-factory` at weight 2), three template updates (react-component.md, bootstrap-architecture.md task-local file, phase-review.md template enforcement clauses) — all APPLIED as part of review-fix.

Phase 6 (premium shortcode field) inherits a clean TanStack Query substrate as a dependency.
