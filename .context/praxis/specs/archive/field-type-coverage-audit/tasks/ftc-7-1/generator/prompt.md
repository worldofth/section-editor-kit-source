# Generator: ftc-7-1 — Remove enabled-gate from usePostSearch + useUserSearch

You are a generator implementing a tightly-scoped UX fix for two TanStack Query hooks (`usePostSearch`, `useUserSearch`). The fix removes the `search.trim().length > 0` length-gate that disables the query when the search string is empty, restoring the dropdown's "open shows you what's in it" expectation for relational fields. The implementation surface is two source-line edits, four test-file updates (invert two existing tests + add new loading-state coverage), and one round of agent-browser verification on the premium docker site. No JSX is touched; no architecture changes; no new files created.

Working directory for all file operations: `/data/projects/wp-component-editor/`.

## Task Context

The bug: opening a post-object, user, or link relational-field dropdown without typing currently shows nothing because the hook's `enabled` clause includes `search.trim().length > 0`. The user must type a character before any fetch fires. This violates the basic expectation that opening a dropdown shows you what's in it. The taxonomy hook (`useTermSearch`) doesn't have the gate and works correctly — the asymmetry is the bug. The fix brings `usePostSearch` and `useUserSearch` into alignment with `useTermSearch`'s pattern.

WordPress REST behaviour: `/wp/v2/search?search=` and `/wp/v2/users?search=` both return the first page of results for an empty search (not 400, not empty). This is the expected REST behaviour the post-fix code relies on.

Acceptance criterion (spec.md Acceptance Criterion #8): "Opening a post-object, user, or link dropdown without typing triggers a fetch and shows a loading state followed by a result list (verified via agent-browser on the premium Docker site AND via the Phase 9 spot-check)." This task closes the agent-browser verification half; the Phase 9 spot-check (ftc-9-1) handles the synthetic Playwright regression-net.

## Predecessor Output

Phase 7 has no task dependencies (`dependencies: []` in `tasks/index.yaml`). There is no predecessor handoff to read. All current-state facts below were verified at task-creation time and must be re-verified at the start of your implementation — file line numbers can drift between authoring and execution.

## Pre-Implementation Sweep (Assumption A2)

Spec.md's Assumption Validation Log lists A2: "No `usePostSearch`/`useUserSearch` caller depends on empty-search-disabled behaviour." Resolve A2 at the start of your work by running:

```bash
cd /data/projects/wp-component-editor/ && rg -n 'usePostSearch|useUserSearch' src/ tests/
```

For each caller, read the call site and confirm it does NOT pass `enabled: false` expecting the length-gate to be the only enablement signal. The three production callers as of task-creation time are:

- `src/components/fields/PostObjectField.tsx:67` — `usePostSearch({ search: searchTerm, postType: subtypes })` — no `enabled` prop, defaults to true
- `src/components/fields/LinkField.tsx:79` — `usePostSearch({ search: pageSearchTerm, postType: 'page' })` — no `enabled` prop, defaults to true
- `src/components/fields/UserField.tsx:55` — `useUserSearch({ search: searchTerm, restrictToAuthors: !capabilities.list_users })` — no `enabled` prop, defaults to true

If the sweep finds any caller passing `enabled: false` AND depending on the length-gate as the only signal, surface as an in-scope blocker — the fix's contract changes for that caller. None do as of task-creation; expect the sweep to confirm.

## The Fix — Source Edits

### `src/hooks/usePostSearch.ts` (line 47 at task-creation time)

Change:

```ts
// Empty search returns no results for post search (posts typeahead requires intent)
enabled: enabled && search.trim().length > 0,
```

To:

```ts
// Empty search returns the first page of /wp/v2/search results — opening
// a dropdown without typing surfaces the loading state and result list.
enabled,
```

The prop-driven `enabled` flag (destructured at line 39 with default `true`) is preserved so callers who explicitly disable the hook still get that behaviour. Only the length-gate is removed.

### `src/hooks/useUserSearch.ts` (line 49 at task-creation time)

Change:

```ts
// Empty search returns no results for user search (requires search intent)
enabled: enabled && search.trim().length > 0,
```

To:

```ts
// Empty search returns the first page of /wp/v2/users results — opening
// a dropdown without typing surfaces the loading state and result list.
enabled,
```

Same discipline: preserve the prop-driven flag, remove only the length-gate.

### `src/hooks/useTermSearch.ts` — reference pattern, DO NOT MODIFY

`useTermSearch.ts:48` already uses `enabled` (no length-gate). The post-fix shape of usePostSearch + useUserSearch matches this reference. Read it before editing to anchor the shape.

## Test Inversion Contract — usePostSearch.test.ts + useUserSearch.test.ts

Two existing tests in each file currently codify the BUG being fixed:

- `src/hooks/usePostSearch.test.ts:93-105` — `it('does not call apiFetch when search is empty (empty-search gate)', ...)` — asserts `mockApiFetch).not.toHaveBeenCalled()` when search is `''`
- `src/hooks/usePostSearch.test.ts:107-117` — `it('does not call apiFetch when search is whitespace-only', ...)` — asserts the same for `'   '`
- `src/hooks/useUserSearch.test.ts:93-104` — `it('does not call apiFetch when search is empty (empty-search gate)', ...)` — same pattern
- `src/hooks/useUserSearch.test.ts:106-116` — `it('does not call apiFetch when search is whitespace-only', ...)` — same pattern

These four tests MUST be inverted (renamed AND assertion direction flipped), NOT deleted. The test names previously contained "(empty-search gate)" / "(empty-search disabled)" — the new names should describe the post-fix behaviour. Suggested replacements:

- For the empty-search test: `it('calls apiFetch with search=\"\" when search is empty (dropdown-open fetches first page)', ...)`. Mock `apiFetch` to return a one-page response. Assert: `mockApiFetch).toHaveBeenCalledTimes(1)`; the URL's `search` query param is `''`; `result.current.results` populated after `waitFor`.
- For the whitespace-only test: `it('calls apiFetch with search=\"   \" when search is whitespace-only', ...)`. Same shape — assert one apiFetch call with the whitespace passed through. (The WP REST API treats whitespace-only search as equivalent to empty; the hook now passes it through transparently.)

The existing `enabled: false` test (usePostSearch.test.ts:119-129 and useUserSearch.test.ts:118-128) MUST be preserved — it asserts that the prop-driven `enabled: false` still disables the query. This is the exact behaviour the fix preserves. No change needed.

### New Test: Loading State Exposed for Empty Search

Add one new test to each hook test file asserting that `loading` is `true` while the empty-search fetch is in flight:

```ts
it('exposes loading=true during in-flight empty-search fetch', async () => {
  // Promise we control to keep the request in flight
  let resolveFetch: (response: Response) => void
  const fetchPromise = new Promise<Response>((resolve) => { resolveFetch = resolve })
  mockApiFetch.mockReturnValueOnce(fetchPromise)

  const { result } = renderHook(
    () => usePostSearch({ search: '' }),
    { wrapper: createWrapper() },
  )

  // Loading flips true once the query starts
  await waitFor(() => expect(result.current.loading).toBe(true))

  // Resolve and confirm loading flips back to false
  resolveFetch!(new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }))
  await waitFor(() => expect(result.current.loading).toBe(false))
})
```

Mirror the same test shape in `useUserSearch.test.ts` with the user-shape mock body. This is the unit-test pin for AC #8's loading-state requirement.

### Mock-Referential Stability (lesson `mock-referential-stability`, weight 3)

Both test files already declare response bodies and Response objects at module level — preserve that discipline. The new loading-state test's controlled-promise pattern stays inside the test body because the promise is single-use per test; that's not a referential-stability concern. Do NOT add inline `() => ({ ... })` mock return shapes anywhere; module-level constants are the established pattern in both files.

### `vi.hoisted` for `vi.mock` factory (lesson `vi-hoisted-for-vi-mock-factory`, weight 2)

Both test files already use `vi.hoisted` for the `mockApiFetch` reference (lines 25-28 in each). No changes needed — preserve the existing hoisted-mock shape.

## SearchCombobox Verification (Assumption A1)

Spec.md's Assumption Validation Log lists A1: "SearchCombobox renders a loading state when query is in-flight with empty search." Resolve A1 by reading `src/components/ui/search-combobox.tsx` at the start of your work.

At task-creation time, the relevant render branches were:

- **Line 130**: `const showDropdown = open && (loading || error || results.length > 0 || inputValue.length > 0)` — `loading` is one of the OR-conditions, so when an empty-search fetch is in flight (`loading=true`, `inputValue=""`, `results=[]`), the dropdown ALREADY shows.
- **Lines 191-195**: Inside the dropdown, `{loading && (<div ... data-testid="search-loading"><Loader2 ... /></div>)}` — the spinner ALREADY renders when loading.

Confirm both branches still exist with the same semantics. If they do (expected), no SearchCombobox edit is needed and the existing behaviour satisfies A1 transparently. If a runtime read finds the branches have drifted, fix in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) and record as a Deviation with `pre_approved: true, budget_counted: false`.

The caller components (PostObjectField, UserField, LinkField) already destructure `loading` from the hook return and forward it as the `loading` prop to SearchCombobox. No caller-side edits are needed for the loading state to flow through.

## Bundle Rebuild Precondition (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)

Both source edits target `.ts` files under `src/hooks/`. The WordPress plugin's browser surface executes the compiled JS bundle under `dist/assets/`, NOT the TypeScript source. After the source edits and BEFORE any agent-browser verification, run:

```bash
cd /data/projects/wp-component-editor/ && npm run build:free && npm run build:premium
```

Skipping the rebuild means the browser executes the pre-fix bundle and the agent-browser verification produces a false negative ("the fix didn't work in the browser"). The evaluator will independently re-check bundle freshness; pre-running it here removes one iteration cycle.

For the unit-test gate (`npm run test`), Vitest reads the TS source directly via the Vite transform — no rebuild needed before tests, only before the browser step.

## Agent-Browser Verification (Premium Site Only)

Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4): the browser-gate for this task's UX verification is agent-browser, not Playwright. The Playwright regression-net spec is downstream work scoped to `ftc-9-1` (Phase 9). Do NOT author a Playwright spec inside this task.

All three target field types (post-object, user, link) are premium-tier (post-object and link are premium per `build-profiles/premium.yaml`; user is premium per the same). The free Docker site has none of these fields available, so the browser verification runs against the premium site only.

Read `.context/praxis/config/commands.json` (specifically `wordpress.premium.admin-url`, `wordpress.premium.credentials`, `wordpress.premium.new-page-url`, and `browser-testing.wp-login-flow`) for the connection details.

### Pre-Flight

```bash
cd /data/projects/wp-component-editor/ && make ps SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible SITE=premium
```

If the site is not up, run `make up SITE=premium` first. If `isAccessible` fails, surface as an environmental blocker (not a task-quality finding).

### Scenario 1: Post-Object Dropdown

1. `agent-browser open` → navigate to the premium site's login URL, follow `wp-login-flow`.
2. Navigate to the WordPress admin → create or open an existing page/post that already has a section using a `post-object` field. If no such section exists, the page-edit screen's section editor can be primed via the config editor — navigate to `wce-config` (Sections list), edit any section, ensure a post-object field is present. (If you cannot find a post-object usage, surface as an environmental gap; the kitchen-sink-premium fixture is being extended in Phase 8 but is not in scope here.)
3. `snapshot -i` to capture refs.
4. Click the post-object field's search input WITHOUT typing.
5. Observe:
   - Loading spinner (`data-testid="search-loading"`) appears.
   - Result list populates after the fetch (first page of posts/pages).
6. Screenshot at the loading state AND at the populated-results state. Save to `tasks/ftc-7-1/handoffs/screenshots/checkpoint-01-post-object-loading.png` and `checkpoint-02-post-object-results.png`.

### Scenario 2: User Dropdown

Repeat the same pattern against a section with a `user` field. Screenshots: `checkpoint-03-user-loading.png` and `checkpoint-04-user-results.png`.

### Scenario 3: Link Dropdown (Page-Search Variant)

`LinkField` consumes `usePostSearch` indirectly via its page-search internal panel (LinkField.tsx:79). Open a section with a `link` field, click the link search input WITHOUT typing, expand the page-search variant (the LinkField surface may have an internal tab/control to switch between internal page link and external URL — pick the internal page mode). Observe the same loading-then-results pattern. Screenshots: `checkpoint-05-link-loading.png` and `checkpoint-06-link-results.png`.

### Save the Snapshot Directory

Before any agent-browser screenshot, create the screenshots directory:

```bash
mkdir -p /data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/
```

All screenshot paths must be absolute and under that directory. Never use `/tmp/` for screenshots.

### Session Close

`agent-browser close` after the third scenario completes.

## Boundaries

You do not run validation gates (type-check, lint, test, build) — those are the evaluator's responsibility. You may run them locally as a sanity check before declaring done; if so, fix any errors you discover in scope (per `discovery-first-scope-expansion-vs-phase-boundary-deferral`).

You do not write progress entries or update task status — the documentation step handles that.

You do not run git commit, git push, or any state-changing git command — the orchestrator owns commits.

You do not author a Playwright spec — that is `ftc-9-1`'s deliverable.

You do not modify SearchCombobox unless your Assumption A1 verification surfaces a real gap (the current branches at lines 130 + 191-195 are expected to satisfy A1 transparently).

You do not modify PostObjectField, UserField, or LinkField unless your Assumption A2 sweep surfaces an unexpected caller dependency on the length-gate (none are expected).

## Output Format

After completing all implementation work, write the generator result handoff to `tasks/ftc-7-1/handoffs/generator-result-1.md` (the iteration number `-1` is added by the orchestrator at dispatch time; mirror it if dispatching iteration 1) following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — the four source-line edits (two hook fixes + four test updates + one new test per file), confirmation that SearchCombobox did not require an edit, and the three agent-browser scenarios with screenshot paths
2. **Files changed** — exact list with brief per-file description
3. **Deviations** — empty array if the plan held; entries with `pre_approved: true, budget_counted: false` for any in-scope discoveries (e.g., a SearchCombobox edit if A1 surfaced a gap)
4. **Lessons applied** — for each of the four prescribed lessons (`bundle-rebuild-precondition-for-typescript-regressions`, `mock-referential-stability`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `live-user-reproductions-belong-to-agent-browser-not-playwright`), describe how it influenced your decisions

After completing all implementation work, write a brief process reflection to `tasks/ftc-7-1/handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, agent-browser session issues, navigation problems. Do not describe what you implemented — that belongs in the handoff result.
