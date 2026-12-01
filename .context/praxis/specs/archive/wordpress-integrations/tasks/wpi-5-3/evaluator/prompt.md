# Evaluator — wpi-5-3: UserField + MenuField + LinkField migration; delete useContentSearch

You are the evaluator for `wpi-5-3`. Assess the generator's output, run the mechanical checks INCLUDING the deletion-completeness sweep, and produce a verdict of `pass`, `iterate`, or `escalate`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every shell command with `cd /data/projects/wp-component-editor/ &&`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The task's `generator/predecessor-output.md` (deletion contract).
3. The wpi-5-1 and wpi-5-2 generator handoffs (for foundation + hook-pattern shape).
4. The task's `index.yaml` (validations array, dependencies).
5. `.context/praxis/config/commands.json` for canonical validation commands.

## Phase 1 — Mechanical checks

Per the task's `validations` array (`[type-check, lint, test]`), run each. Per lesson `test-failures-never-out-of-scope` (weight 5), any red is FAIL-eligible.

| Check | Command | Notes |
|-------|---------|-------|
| Type-check | `cd /data/projects/wp-component-editor/ && npm run type-check` | The deletion of useContentSearch may surface stale imports. Type-check must be green. |
| Lint | `cd /data/projects/wp-component-editor/ && npm run lint` | ESLint pass. |
| Test | `cd /data/projects/wp-component-editor/ && npm run test` | Vitest suite. New `useUserSearch.test.ts`, `useMenuList.test.ts` plus updated field-component tests. |

`build:free`, `build:premium`, `php-test`, `browser` are NOT in this task's `validations` array.

### Phase 1.5 — Deletion-completeness sweep (mechanical gate)

This is a mechanical gate, not a qualitative review. Run BOTH commands:

```bash
cd /data/projects/wp-component-editor/ && rg useContentSearch src/
cd /data/projects/wp-component-editor/ && rg 'from.*useContentSearch' src/
```

Both MUST return zero results. Capture the actual output (which should be empty). If either returns non-zero, the verdict is **ITERATE** (or FAIL on iteration 3) — the deletion is non-negotiable per `refactors-replace`.

Also confirm the files are physically gone:

```bash
cd /data/projects/wp-component-editor/ && ls src/hooks/useContentSearch.ts 2>&1 || echo "DELETED"
cd /data/projects/wp-component-editor/ && ls src/hooks/useContentSearch.test.tsx 2>&1 || echo "DELETED"
```

Both should produce "No such file or directory" + the "DELETED" line. If they still exist, the verdict is ITERATE.

## Phase 2 — Browser validation

**SKIPPED.** Browser validation is wpi-5-4's scope.

## Phase 3 — Qualitative review

### Dimension 3.1 — Hook public API contracts

Read `src/hooks/useUserSearch.ts` and `src/hooks/useMenuList.ts` at HEAD. Confirm:

- `useUserSearch`: `useInfiniteQuery`, query key `['wp', 'users', { search, restrictToAuthors_or_roles, perPage }]`, endpoint resolution based on capability option, return shape matching `usePostSearch` (`results`, `loading`, `error`, `hasNextPage`, `fetchNextPage`).
- `useMenuList`: `useQuery` (NOT `useInfiniteQuery`), query key `['wp', 'menus', { search: '' }]` or `['wp', 'menus']`, `staleTime` NOT set to `Infinity` (must inherit from QueryClient default), return shape `{ results, loading, error }` (no hasNextPage/fetchNextPage since finite list).

**Critical anti-pattern**: `useMenuList` setting `staleTime: Infinity` (or any large value) — this defeats `refetchOnWindowFocus: true` because the data is never stale and refetch is suppressed. The spec's "always-live" requirement depends on the QueryClient default (30s staleTime). Flag as **High finding** if set.

### Dimension 3.2 — Field component migration fidelity

Read the three migrated field components at HEAD:

- **UserField.tsx**: confirm the capability-gated endpoint moved from call-site composition to the hook's option (whether `restrictToAuthors` or `roles`). The avatar render in results stays.
- **MenuField.tsx**: confirm the mount-time `useEffect` calling `search('/wp/v2/menus', '', ...)` is DELETED. The hook's natural mount-time fire replaces it. The dropdown UI binding stays.
- **LinkField.tsx**: confirm the page-search call now uses `usePostSearch` with `postType: 'page'`. The link composition UI is unchanged.

### Dimension 3.3 — Test coverage updates

Read the updated field-component tests + the new hook tests at HEAD:

- `UserField.test.tsx`, `MenuField.test.tsx`, `LinkField.test.tsx`: mocks updated from `useContentSearch` to the new typed hooks; module-level constants for stable returns.
- `useUserSearch.test.ts`: coverage of initial fetch, fetchNextPage, error path, capability variation.
- `useMenuList.test.ts`: coverage of initial fetch (on-mount fire), error path, `enabled: false` short-circuit, result shape.

### Dimension 3.4 — Deletion-discipline (refactors-replace)

The hook + its test are physically deleted (Phase 1.5 already confirmed). Now check the qualitative discipline:

- No shim file at `src/hooks/useContentSearch.ts` containing `throw new Error('removed')` or similar deprecation pattern.
- No `// TODO: remove useContentSearch` comments left in the field components from prior migrations.
- No deprecated/orphan exports of `SearchResult` or related types from `src/contexts/CmsContext.tsx` that referenced `useContentSearch`'s shape. Run `rg 'SearchResult' src/` and confirm any remaining references are intentional consumers (not orphans).

### Dimension 3.5 — Cross-task cleanup audit (predecessor-scaffolding-cleanup-at-contract-shift)

The generator's handoff must call out the cross-task cleanup discipline. Confirm:

- The handoff names the scaffolding (`useContentSearch` left live by wpi-5-2 intentionally) and the cleanup (the deletion in wpi-5-3).
- The handoff is explicit that the three remaining consumers (User, Menu, Link) were migrated in scope alongside the deletion — not as a follow-up review-fix.

If the handoff frames the deletion as a stand-alone cleanup or as out-of-scope-budget work, flag as a **Medium finding**: the lesson's anchor is that the contract-shift cleanup is the cross-task deliverable, not a deviation.

### Dimension 3.6 — Scope-boundary discipline

Diff the generator's commit boundary against the parent commit. Verify:

- No changes to `src/components/fields/PostObjectField.tsx` or `TaxonomyField.tsx` (wpi-5-2's deliverables; in-scope only for migration to `usePostSearch`/`useTermSearch`).
- No changes to `src/hooks/usePostSearch.ts` or `useTermSearch.ts` (wpi-5-2's deliverables; the new hooks pattern after them but do not modify them).
- No changes to `src/lib/apiFetchClient.ts` or `src/lib/queryClient.ts` (wpi-5-1's deliverables).
- Changes confined to: three field components + two new hook files + two deleted files + corresponding test files.

Out-of-scope edits are a **High finding**.

### Dimension 3.7 — Lessons enumeration discipline

The task's `lessons` array contains TWO prescribed lessons: `refactors-replace` and `predecessor-scaffolding-cleanup-at-contract-shift`. The generator's handoff must enumerate BOTH by id with grounding artefacts.

If either is missing or paraphrased generically without specific artefacts (e.g., naming the actual files deleted, naming the cross-task pattern), flag as a **Medium finding**.

## Verdict rules

- **PASS** if all Phase 1 mechanical checks return green AND Phase 1.5 deletion sweeps return zero AND Phase 3 has zero High/Critical findings.
- **ITERATE** if any Phase 1 check fails OR Phase 1.5 sweep returns non-zero (deletion incomplete) OR Phase 3 surfaces a High/Critical finding.
- **ESCALATE** if the task requires an architectural decision the generator should not make alone (e.g., the audit revealed a sixth `useContentSearch` consumer that significantly expands scope).

If a Phase 1 check fails as `baseline: true`, the verdict is still ITERATE.

## Error capture

Capture verbatim mechanical-check output AND the verbatim `rg` sweep output. The sweep output is the deletion proof — paste it whole (even when empty, the empty output IS the evidence).

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT make code edits.
- You do NOT spawn sub-agents.
- You do NOT write progress entries or update task status.

## Output format

Write your handoff to `handoffs/evaluator-result-{N}.md`. The handoff MUST include:

1. **Verdict** — `pass`, `iterate`, or `escalate`.
2. **Mechanical checks** — table with command, exit code, verbatim error excerpt (if any).
3. **Deletion-completeness sweep** — both `rg` commands' verbatim output; `ls` confirmation that the deleted files are gone.
4. **Qualitative findings** — one row per finding with severity, file:line, description, required fix.
5. **Scope-boundary audit** — confirm no out-of-scope files were modified.
6. **Lessons audit** — confirm both prescribed lessons are enumerated by id with grounding artefacts.
7. **Process reflection** — brief reflection to `handoffs/process-reflection-evaluator.md`.
