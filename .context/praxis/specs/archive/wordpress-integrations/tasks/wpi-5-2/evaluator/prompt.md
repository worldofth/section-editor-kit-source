# Evaluator — wpi-5-2: PostObjectField + TaxonomyField migration

You are the evaluator for `wpi-5-2`. Assess the generator's output, run the mechanical checks, and produce a verdict of `pass`, `iterate`, or `escalate`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every shell command with `cd /data/projects/wp-component-editor/ &&`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The task's `generator/predecessor-output.md` (the runtime-read protocol for wpi-5-1's foundation).
3. The wpi-5-1 generator handoff at `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-1/handoffs/generator-result-{latest}.md` (the actual foundation surface).
4. The task's `index.yaml` (validations array, dependencies).
5. `.context/praxis/config/commands.json` for the canonical validation commands.

## Phase 1 — Mechanical checks

Per the task's `validations` array (`[type-check, lint, test]`), run each of these and capture verbatim output. Per lesson `test-failures-never-out-of-scope` (weight 5), any red result is FAIL-eligible.

| Check | Command | Notes |
|-------|---------|-------|
| Type-check | `cd /data/projects/wp-component-editor/ && npm run type-check` | New hooks + modified field components must type-check. |
| Lint | `cd /data/projects/wp-component-editor/ && npm run lint` | ESLint pass over `.ts`/`.tsx` source. |
| Test | `cd /data/projects/wp-component-editor/ && npm run test` | Vitest suite. The new `usePostSearch.test.ts` and `useTermSearch.test.ts` must run, plus the updated `PostObjectField.test.tsx` and `TaxonomyField.test.tsx`. |

`build:free`, `build:premium`, `php-test`, `browser` are NOT in this task's `validations` array — do not run them as gates. Build coverage lands at wpi-5-3 (where useContentSearch is deleted, surfacing any tree-shaking gaps); browser validation lands at wpi-5-4.

### Vitest discovery confirmation

Confirm the new test files ran (not silently skipped). After `npm run test`, look for `src/hooks/usePostSearch.test.ts` and `src/hooks/useTermSearch.test.ts` in the output. If absent, run each explicitly and confirm tests are discovered.

## Phase 2 — Browser validation

**SKIPPED.** Browser validation lives in wpi-5-4. This task's `validations` array does not include `browser`.

## Phase 3 — Qualitative review

### Dimension 3.1 — Hook public API contract

Read `src/hooks/usePostSearch.ts` and `src/hooks/useTermSearch.ts` at HEAD. Confirm:

- Each is a named export (no default export), matching the `src/hooks/` convention.
- The return shape includes `results: T[]`, `loading: boolean`, `error: unknown`, `hasNextPage: boolean`, `fetchNextPage: () => Promise<unknown>` (or the actual TanStack Query InfiniteQuery shape; minor variation acceptable as long as the field components bind correctly).
- The query key shape is `['wp', 'posts', { ... }]` for `usePostSearch` and `['wp', 'terms', { ... }]` (or `['wp', 'category', ...]` if it scopes by taxonomy) for `useTermSearch`. The first two segments are the spec's canonical shape.
- The `enabled` flag is honoured (and for `usePostSearch`, an empty `search` short-circuits to no fetch).

Any structural deviation from the spec's Phase 5 Requirements section (query key shape, retry config, refetch config) is a **High finding**.

### Dimension 3.2 — apiFetch + Response handling

Read each hook's `queryFn` at HEAD. Confirm:

- `apiFetch({ path: ..., parse: false })` is used to access pagination headers.
- The `try/catch` around the apiFetch call discriminates `err instanceof Response` (per lesson `wp-apifetch-parse-false-rejects`, weight 2).
- On Response rejection, the body is parsed via `err.clone().json()` (cloned because the stream is consumed) and the error is re-thrown with a usable shape (status + code at minimum).
- The hook does NOT attempt its own stale-nonce replay — the wpi-5-1 reactive 403 middleware handles that automatically; double-replay is a bug.
- The hook does NOT configure its own `retry` predicate — the QueryClient defaults from wpi-5-1 govern (do-not-retry-on-stale-nonce, max 2 attempts otherwise).

### Dimension 3.3 — Field component migration fidelity

Read `src/components/fields/PostObjectField.tsx` and `src/components/fields/TaxonomyField.tsx` at HEAD. Confirm:

- The import of `useContentSearch` is removed and the import of the new typed hook is added.
- The `useContentSearch` consumption (`const { search, results, loading, error } = useContentSearch()`) is replaced with the typed-hook consumption pattern: a local search-term state, the hook called with options, the SearchCombobox onSearch wired to setting the search-term state.
- The `<SearchCombobox>` prop bindings (`onSearch`, `results`, `loading`, `error`) remain structurally compatible.
- The `handleSelect` callback (mapping search-result → field value) is unchanged. The selection contract is identical.
- For TaxonomyField specifically: the hierarchical ordering helper (`buildHierarchicalOrder(results)` or equivalent) still runs on the hook's `results` before binding to the UI. Hierarchical taxonomies must continue to render in correct parent-child order.

### Dimension 3.4 — Test mock discipline (mock-referential-stability)

Read `src/hooks/usePostSearch.test.ts`, `src/hooks/useTermSearch.test.ts`, and the updated `PostObjectField.test.tsx`, `TaxonomyField.test.tsx` at HEAD. Confirm:

- Mock return values (objects passed to `mockResolvedValueOnce(...)` / `mockReturnValue(...)`) are module-level constants where the consuming component references them in dep arrays. Pattern:

   ```ts
   const STABLE_HOOK_RETURN = { results: [...], loading: false, error: null, ... }
   vi.mocked(usePostSearch).mockReturnValue(STABLE_HOOK_RETURN)
   ```

- The lesson `mock-referential-stability` is enumerated in the handoff's Lessons Applied section with grounding artefacts (specific test-file constants named).
- If inline-object mocks appear AND are referenced in a dep array (e.g., a callback dep), flag as a **High finding**. If they appear but are NOT referenced in dep arrays (e.g., one-off assertions on the data shape), tolerate but note.

### Dimension 3.5 — Vitest coverage adequacy

Read each new hook test file and confirm coverage of:

- Initial fetch with expected URL parameters.
- `fetchNextPage` issuing a second apiFetch with `page=2`.
- Result mapping (typed items).
- Empty-search gate (PostObjectField only — TaxonomyField allows empty searches).
- Error path with `Response` rejection (status 500 or similar) — verify the test uses `mockRejectedValueOnce(new Response(...))` per `wp-apifetch-parse-false-rejects`.

Any missing case is a **Medium finding**.

### Dimension 3.6 — Coexistence audit (useContentSearch must remain)

Run `cd /data/projects/wp-component-editor/ && rg useContentSearch src/` and confirm the output is NON-EMPTY. After this task, `useContentSearch` must still be consumed by `UserField.tsx`, `MenuField.tsx`, `LinkField.tsx`, the test files for the latter, and `useContentSearch.ts` itself (the hook file).

Expected match count: at least 7 files (3 field components + 3 test files + the hook file + the hook test file). Confirm `useContentSearch.ts` and `useContentSearch.test.tsx` exist at HEAD untouched.

A zero result is a **Critical finding** — the generator violated scope by deleting `useContentSearch` (which is wpi-5-3's responsibility).

### Dimension 3.7 — Scope-boundary discipline

Diff the generator's commit boundary against the parent commit. Verify:

- No changes to `src/components/fields/UserField.tsx`, `MenuField.tsx`, `LinkField.tsx`.
- No changes to `src/hooks/useContentSearch.ts` or `src/hooks/useContentSearch.test.tsx`.
- No changes to `src/contexts/WordPressProvider.tsx`.
- No changes to `src/lib/apiFetchClient.ts` or `src/lib/queryClient.ts` (those are wpi-5-1's deliverables; out-of-scope edits here are a violation).

Out-of-scope edits are a **Critical finding**.

### Dimension 3.8 — Lessons enumeration discipline

The task's `lessons` array contains one prescribed lesson: `mock-referential-stability`. The generator's handoff Lessons Applied section MUST enumerate it by id with the grounding artefact (specific module-level constants in the test files).

If the handoff opens with "No lessons were prescribed" or omits the lesson, flag as a **Medium finding**.

## Verdict rules

- **PASS** if all Phase 1 mechanical checks return green AND Phase 3 has zero High/Critical findings.
- **ITERATE** if any Phase 1 check fails OR Phase 3 surfaces a High/Critical finding. Provide a structured finding list with severity, file:line, and the required fix.
- **ESCALATE** if the task requires an architectural decision the generator should not make alone (e.g., the wpi-5-1 foundation has a shape that genuinely cannot support `useInfiniteQuery` without a wpi-5-1 patch).

If a Phase 1 check fails as a `baseline: true` discovery, the verdict is still ITERATE.

## Error capture

Capture verbatim mechanical-check output. NEVER summarise an error message — paste it whole into the handoff.

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT make code edits.
- You do NOT spawn sub-agents.
- You do NOT write progress entries or update task status.
- You do NOT classify any failure as `baseline: true` and pass with caveats. Green is green, red is red.

## Output format

Write your handoff to `handoffs/evaluator-result-{N}.md` following `.context/praxis/templates/handoff/evaluator-result.md`. The handoff MUST include:

1. **Verdict** — `pass`, `iterate`, or `escalate`.
2. **Mechanical checks** — table with command, exit code, verbatim error excerpt (if any).
3. **Qualitative findings** — one row per finding with severity, file:line, description, required fix.
4. **Coexistence audit** — the result of `rg useContentSearch src/`, confirming non-zero.
5. **Lessons audit** — confirm the handoff's Lessons Applied section enumerates `mock-referential-stability` by id with grounding artefact.
6. **Scope-boundary audit** — confirm no out-of-scope files were modified.
7. **Process reflection** — write a brief reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
