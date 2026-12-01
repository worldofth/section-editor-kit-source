# Evaluator — wpi-5-1: TanStack Query + apiFetch bootstrap

You are the evaluator for `wpi-5-1`. Assess the generator's output against the task's acceptance criteria, run the mechanical checks, and produce a verdict of `pass`, `iterate`, or `escalate`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every shell command with `cd /data/projects/wp-component-editor/ &&`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The task's `generator/bootstrap-architecture.md` (the three architectural choices the generator was supposed to honour).
3. The task's `index.yaml` (validations array, dependencies).
4. `.context/praxis/config/commands.json` for the canonical validation commands.

## Phase 1 — Mechanical checks

Per the task's `validations` array (`[type-check, lint, test, build:free, build:premium]`), run each of these and capture verbatim output. Per lesson `test-failures-never-out-of-scope` (weight 5), any red result is FAIL-eligible. Do NOT classify failures as `baseline: true` and roll forward — green is green, red is red.

| Check | Command | Notes |
|-------|---------|-------|
| Type-check | `cd /data/projects/wp-component-editor/ && npm run type-check` | New `src/lib/apiFetchClient.ts` and `src/lib/queryClient.ts` must type-check cleanly. The `@wordpress/api-fetch` types must resolve. |
| Lint | `cd /data/projects/wp-component-editor/ && npm run lint` | ESLint pass over the new `.ts` source. |
| Test | `cd /data/projects/wp-component-editor/ && npm run test` | Vitest suite must pass. The new `src/lib/apiFetchClient.test.ts` must be present and run. |
| Build:free | `cd /data/projects/wp-component-editor/ && npm run build:free` | Must succeed. Capture the new `main-*.js` filename hash and gzipped size. |
| Build:premium | `cd /data/projects/wp-component-editor/ && npm run build:premium` | Must succeed. |

`php-test`, `browser`, `lint-config` are NOT in this task's `validations` array — do not run them as gates. The task is foundation infrastructure with no PHP changes and no user-facing UI surface; browser validation is wpi-5-4's responsibility.

### Vitest discovery confirmation

Confirm the new test file ran (not silently skipped). After `npm run test`, look for `src/lib/apiFetchClient.test.ts` in the output (Vitest prints per-file lines). If absent, run `npm run test src/lib/apiFetchClient.test.ts` explicitly and confirm it discovers tests.

### Bundle-size growth check

Measure the foundation's bundle footprint via a deterministic, branch-isolated procedure. The goal is to confirm `@tanstack/react-query` + `@wordpress/api-fetch` together added ~10–15 KB gzipped to the free build — outside that band suggests tree-shaking failure or unexpected transitive deps.

Run this exact sequence (it does NOT modify the generator's working state — uses `git stash` + `git worktree`-style isolation via stashes):

```bash
# 1) Capture POST-CHANGE size first (do this before any git mutation so the generator's working state is what you actually measure):
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && POST_SIZE=$(gzip -c site/web/app/plugins/wp-component-editor/dist/assets/main-*.js | wc -c) && echo "POST_SIZE=$POST_SIZE bytes gzipped"

# 2) Capture PRE-CHANGE size by checking out HEAD~1's source-tree (not dist/) and rebuilding:
cd /data/projects/wp-component-editor/ && git stash push --include-untracked --message "wpi-5-1-evaluator-baseline-stash"
cd /data/projects/wp-component-editor/ && git checkout HEAD~1 -- 'src/**' 'package.json' 'package-lock.json' 2>/dev/null || git checkout HEAD~1 -- src package.json package-lock.json
cd /data/projects/wp-component-editor/ && npm install --silent
cd /data/projects/wp-component-editor/ && npm run build:free
cd /data/projects/wp-component-editor/ && PRE_SIZE=$(gzip -c site/web/app/plugins/wp-component-editor/dist/assets/main-*.js | wc -c) && echo "PRE_SIZE=$PRE_SIZE bytes gzipped"

# 3) Restore the generator's working state EXACTLY:
cd /data/projects/wp-component-editor/ && git checkout HEAD -- src package.json package-lock.json
cd /data/projects/wp-component-editor/ && git stash pop  # restores any untracked files the generator added
cd /data/projects/wp-component-editor/ && npm install --silent  # restore the generator's lockfile state
cd /data/projects/wp-component-editor/ && npm run build:free  # final rebuild to leave dist/ matching HEAD

# 4) Compute delta:
cd /data/projects/wp-component-editor/ && echo "Delta: $((POST_SIZE - PRE_SIZE)) bytes gzipped (expected: 10000-15000)"
```

**Verdict rule for the delta**:
- 5_000–18_000 bytes (≈5–18 KB): PASS — within expected band (some leeway on either side for build-flag drift).
- 18_001–35_000 bytes: Medium finding — investigate whether `@wordpress/api-fetch` pulled unexpected transitive deps, or whether `keepPreviousData` import is not tree-shaking.
- > 35_000 bytes: High finding — significant unexpected bloat; do not pass.
- < 5_000 bytes: Medium finding — suspiciously small; likely indicates the deps are not actually being bundled (e.g., marked external by accident).

**If the baseline rebuild fails** (e.g., HEAD~1 source-tree doesn't build with the current node_modules state), fall back to an absolute-size assertion: the post-change `main-*.js` gzipped size SHOULD be roughly the prior phase's main bundle size + 10–15 KB. Read the wpi-4-2 evaluator handoff (`tasks/wpi-4-2/handoffs/evaluator-result-*.md`) for the most recent recorded gzipped size; if absent, use 80–120 KB as a rough absolute budget for the post-wpi-5-1 main bundle. Surface the fallback in the findings.

**Idempotency note**: this measurement procedure stashes and restores generator state. Always run it BEFORE any other phase-3 dimension that depends on git state being clean (e.g., the scope-boundary diff in Dimension 3.7). If the stash-pop fails (merge conflict), the post-measurement state is suspect — abort the evaluator run and surface to the orchestrator.

## Phase 2 — Browser validation

**SKIPPED.** This task has no browser validation in its `validations` array. The TanStack Query bootstrap has no user-visible UI surface (no field migrations happen here); browser validation of the relational fields is wpi-5-4's responsibility.

If the generator nonetheless ran browser tests and reports findings, note them as informational. Do not gate the verdict on browser outcomes.

## Phase 3 — Qualitative review

### Dimension 3.1 — QueryClientProvider placement

Read `src/App.tsx` at HEAD. Confirm:

- `<QueryClientProvider>` is the direct child of `<WordPressProvider>`, wrapping `<FeatureFlagsProvider>` and everything below it.
- The `client` prop is set to a QueryClient instance (either passed as a prop from `src/main.tsx` or constructed via `useMemo` inside `App`).
- The QueryClient is NOT constructed inline in the JSX (e.g., `<QueryClientProvider client={new QueryClient()}>` — that constructs a fresh client on every render and breaks query identity).

**Anti-placement** (FAIL): `<QueryClientProvider>` mounted INSIDE `<AppContent>` or any provider below `WordPressProvider`. The relational field hooks (which arrive in wpi-5-2 / wpi-5-3) consume `useCms()` from `WordPressProvider`, so the QueryClient must wrap children of WordPressProvider, not the other way around.

### Dimension 3.2 — Middleware registration BEFORE React mount

Read `src/main.tsx` at HEAD. Confirm:

- The call to `bootstrapApiFetch(...)` (or whatever entry point the generator chose) appears BEFORE `createRoot(...).render(...)`.
- The middleware registration is a synchronous module-level side effect, NOT inside a React effect or callback.
- The nonce passed to `createNonceMiddleware` is `cmsData.nonce` (the localised value), not a hardcoded string.

**Anti-placement** (FAIL): middleware registration inside a `useEffect` hook in `App` or any component. By the time effects fire, the first render's queries (none in this task, but future ones via wpi-5-2/5-3) may have already fired unauthenticated.

### Dimension 3.3 — Nonce middleware reference mutation

Read `src/lib/apiFetchClient.ts` at HEAD. Confirm:

- The nonce middleware reference (from `createNonceMiddleware(nonce)`) is held at module scope, not function scope.
- The Heartbeat tick listener and the reactive 403 middleware both reassign `.nonce` on that same module-scope reference.
- The reference is NOT exported in a way that allows external code to swap it out (it's an implementation detail of the middleware module).
- The `bootstrapApiFetch` function is idempotent — calling twice does not double-register middleware. (Check by reading the implementation for a guard.)

### Dimension 3.4 — Reactive 403 middleware shape

Read the `reactive403Middleware` (or whatever the generator named it) in `src/lib/apiFetchClient.ts` at HEAD. Confirm:

- The middleware awaits `next(options)` and catches rejection.
- On rejection, it calls the stale-nonce discriminator (async, since Response body parsing requires `await`).
- On stale-nonce: fetches a fresh nonce, reassigns `nonceMiddlewareRef.nonce`, replays `next(options)` exactly ONCE, returns the replay result.
- On non-stale-nonce error: rethrows immediately without calling `fetchFreshNonce`.
- The middleware does NOT recurse indefinitely (no loop; exactly one replay attempt).

Per lesson `wp-apifetch-parse-false-rejects` (weight 2), the `isStaleNonceError(err)` discriminator MUST handle BOTH `err instanceof Response` AND `err` being a plain WP_Error-shaped object. Read its body and confirm both branches are present. Either-branch-missing is a **High finding**.

### Dimension 3.5 — QueryClient configuration

Read `src/lib/queryClient.ts` at HEAD. Confirm the `defaultOptions.queries` block contains:

- `staleTime: 30_000` (or `30000` — literal)
- `refetchOnWindowFocus: true`
- `refetchOnMount: 'always'`
- `placeholderData: keepPreviousData` (imported from `@tanstack/react-query`)
- `retry: (attempt, err) => ...` with a predicate that returns `false` when `err?.code === 'rest_cookie_invalid_nonce'` AND `attempt < 2` for the non-stale-nonce case.

Any missing value is a **High finding**: the spec's Phase 5 Requirements section names these explicitly.

### Dimension 3.6 — Vitest coverage adequacy

Read `src/lib/apiFetchClient.test.ts` at HEAD. Confirm the test file covers ALL of:

1. Heartbeat listener mutation (data.rest_nonce reassigns `.nonce`).
2. Reactive 403 middleware happy path (stale → fresh → replay → resolve).
3. Reactive 403 middleware non-stale-nonce rejection (rethrows immediately).
4. `isStaleNonceError(Response)` true case (status 403, body has rest_cookie_invalid_nonce).
5. `isStaleNonceError(Response)` false case (status 403, different code OR status 500).
6. `isStaleNonceError(WPErrorShape)` true case (plain object with rest_cookie_invalid_nonce code).
7. `isStaleNonceError(WPErrorShape)` false case (plain object with different code).
8. `bootstrapApiFetch` idempotency (second call does not double-register).

Any case missing is a **Medium finding**.

Mock pattern check: per the implicit application of `mock-referential-stability`, confirm mock return values are module-level constants, not inline objects. Inline-object mocks for the apiFetch module are tolerable if not consumed in effect/callback dep arrays; flag only if you see an inline mock that's referenced multiply in the same test.

### Dimension 3.7 — Scope-boundary discipline

Run a diff between the generator's commit boundary and the parent commit. Verify:

- No changes to `src/components/fields/PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`, `LinkField.tsx`.
- No changes to `src/hooks/useContentSearch.ts` or `src/hooks/useContentSearch.test.tsx`.
- No changes to `src/contexts/WordPressProvider.tsx` (the existing `apiFetch` implementation must remain).
- No new files outside `src/lib/` for the middleware/queryClient (some shape of file at that location, perhaps with the generator's preferred naming).

Out-of-scope edits in this task are a **Critical finding** — scope discipline is the architectural anchor that makes wpi-5-2 / wpi-5-3 / wpi-5-4 sequencing tractable.

### Dimension 3.8 — Lessons enumeration discipline

The task's `lessons` array contains one prescribed lesson: `wp-apifetch-parse-false-rejects`. The generator's handoff Lessons Applied section MUST enumerate it by id with the grounding artefact (the dual-shape discrimination in `isStaleNonceError` + the Vitest mocks using `mockRejectedValueOnce(new Response(...))`).

If the handoff opens with "No lessons were prescribed" or omits the lesson, flag as a **Medium finding**.

### Dimension 3.9 — Dependency add discipline

Read `package.json` at HEAD. Confirm:

- `@tanstack/react-query` is in `dependencies` (not `devDependencies`) at `^5` or a major-locked range.
- `@wordpress/api-fetch` is in `dependencies` at the latest version.
- The lockfile (`package-lock.json` or `pnpm-lock.yaml`) was updated alongside `package.json` — git status shows both as modified together.

A lockfile that is stale relative to `package.json` is a **High finding**.

## Verdict rules

- **PASS** if all Phase 1 mechanical checks return green AND Phase 3 has zero High/Critical findings.
- **ITERATE** if any Phase 1 check fails OR Phase 3 surfaces a High/Critical finding. Provide a structured finding list with severity, file:line, and the required fix.
- **ESCALATE** if the docker stack is unreachable for the build step, OR the task requires an architectural decision the generator should not make alone (e.g., the WP Heartbeat doesn't emit `rest_nonce` and a PHP filter add is needed — that's a deviation but not an escalation; flag it as a deviation finding and proceed).

If a Phase 1 check fails as a `baseline: true` discovery (red at HEAD before the diff), the verdict is still ITERATE, not PASS. Per lesson `test-failures-never-out-of-scope` (weight 5), the task owner inherits the broken-baseline cleanup.

## Error capture

Capture verbatim mechanical-check output. NEVER summarise an error message — paste it whole into the handoff. Summarised errors make the iterate cycle slower because the generator can't see the exact line/column/symbol the tool flagged.

## What you do NOT do

- You do NOT run `git commit` or stage files.
- You do NOT make code edits. Only the generator does that (on iterate retries).
- You do NOT spawn sub-agents.
- You do NOT write progress entries or update task status — the documentation step does that.
- You do NOT classify any failure as `baseline: true` and pass with caveats. Green is green, red is red.

## Output format

Write your handoff to `handoffs/evaluator-result-{N}.md` following `.context/praxis/templates/handoff/evaluator-result.md`. The handoff MUST include:

1. **Verdict** — `pass`, `iterate`, or `escalate`.
2. **Mechanical checks** — table with command, exit code, verbatim error excerpt (if any), and a flag for any baseline-suspicious result.
3. **Bundle-growth note** — main-bundle gzipped size delta vs HEAD~1 (or absolute size + budget assessment if delta is impractical).
4. **Qualitative findings** — one row per finding with severity (Critical/High/Medium/Low), file:line, description, required fix.
5. **Lessons audit** — confirm the handoff's Lessons Applied section enumerates `wp-apifetch-parse-false-rejects` by id with grounding artefact.
6. **Scope-boundary audit** — confirm no out-of-scope files were modified.
7. **Process reflection** — write a brief reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns (e.g., bundle-growth measurement methodology, lockfile-diff noise, StrictMode dev double-bootstrap diagnostics).
