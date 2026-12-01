# Documentation — wpi-5-1

You are the documentation agent for `wpi-5-1`. The task has authoring latitude on three architectural choices (QueryClientProvider placement, the cmsData passing mechanism, the WP Heartbeat PHP filter addition if needed) — so this documentation prompt uses the `deviation.md` shape. Capture each landed choice as a deviation entry with rationale.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The evaluator's handoff: `handoffs/evaluator-result-{N}.md` (latest iteration).
3. The handoff index: `handoffs/index.yaml`.
4. The progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
5. The global tasks index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` where `{NNN}` is the next available session number (zero-padded to 3 digits).

Session content captures:

- **Task ID + title**: `wpi-5-1` — Add @tanstack/react-query + @wordpress/api-fetch; mount QueryClient; nonce-refresh middleware
- **Phase**: 5
- **Verdict**: per the evaluator's handoff
- **Summary** (2–3 paragraphs): what was implemented (new `src/lib/apiFetchClient.ts`, `src/lib/queryClient.ts`, middleware registration in `src/main.tsx`, `QueryClientProvider` mounted inside `WordPressProvider`); the chosen QueryClientProvider placement; whether the WP Heartbeat already emits `rest_nonce` or a PHP filter was added; the Vitest coverage shape (which test cases land where).
- **Files changed**: paste the generator's "Files changed" table verbatim.
- **Deviations**: paste the generator's deviations section. Each deviation should have `pre_approved`, `budget_counted`, and `reason` fields. Pull each into the task's `deviations` array in `tasks/index.yaml`.
- **Lessons applied**: enumerate `wp-apifetch-parse-false-rejects` (weight 2) with the grounding artefact the generator named (the dual-shape discrimination in `isStaleNonceError`). Confirm the audit-trail matches the evaluator's lessons-audit dimension.
- **Bundle-size delta**: paste the evaluator's bundle-growth measurement. Note whether it landed in the 10–15 KB band or surfaced an outlier.
- **Phase 5 progress signal**: this task is the first Phase 5 task. After it passes, `wpi-5-2` becomes the next pending task; that task migrates `PostObjectField` and `TaxonomyField` against the foundation this task establishes.

### (2) Update progress index

Append a session entry to `.context/praxis/specs/wordpress-integrations/progress/index.yaml`:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-5-1
  type: implementation
  verdict: passed   # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-5-1` entry:

- Set `status` to `passed` or `failed`.
- Update `failure_count` and `last_failure_reason` per the iterate cycle.
- Append landed deviations to the `deviations` array with `pre_approved`, `budget_counted`, and `reason` fields. Increment `meta.deviation_tracking.current_count` if applicable.

### (4) Update next_task pointer

After `wpi-5-1` passes, `next_task` becomes `wpi-5-2`. Edit the top-level `next_task` field in `tasks/index.yaml`.

### (4b) Emit downstream predecessor-output handoff

Write `handoffs/predecessor-output.md` — a canonical, terse summary of the public-API surface and architectural choices that wpi-5-2, wpi-5-3, and wpi-5-4 will runtime-read. This file is the load-bearing source-of-truth for downstream tasks; their generator prompts already direct them to `tasks/wpi-5-1/handoffs/generator-result-*.md` for predecessor reads, but a dedicated predecessor-output document collapses that into a single canonical artefact.

Pull content from the generator's handoff (the Public API Surface and Deviations sections) and structure it as:

```markdown
# Predecessor Output — wpi-5-1 (for wpi-5-2 / wpi-5-3 / wpi-5-4)

## Public API Surface

### `src/lib/apiFetchClient.ts`
- `bootstrapApiFetch(nonce, restUrl): void` — registers middleware before React mount; idempotent.
- (Plus any other exports the generator added: `isStaleNonceError`, `fetchFreshNonce`, etc.)

### `src/lib/queryClient.ts`
- `createQueryClient(): QueryClient` — factory with the QueryClient config from the spec.

### `src/main.tsx` modification
- Middleware registration happens at line NN (pre-`createRoot` call).

### `src/App.tsx` modification
- `<QueryClientProvider>` mounts immediately inside `<WordPressProvider>` (between `WordPressProvider` and `FeatureFlagsProvider`).

## Architectural Choices Landed

- QueryClientProvider placement: <inside WordPressProvider | at React root>
- WP Heartbeat shape: <emits rest_nonce by default | PHP filter added in wp-component-editor.php>
- cmsData passing mechanism: <existing parser | new earlier-parse>

## Deviations Recorded

<list each deviation from the generator's handoff with id, description, pre_approved status, reason>

## What Downstream Tasks Should Read

- `src/lib/apiFetchClient.ts` for the actual middleware chain.
- `src/lib/queryClient.ts` for the QueryClient defaults — downstream hooks do NOT override these.
- This file for the bootstrap function name and middleware-registration shape.
- The generator handoff for full implementation detail.
```

Write this file VERBATIM to `tasks/wpi-5-1/handoffs/predecessor-output.md`. The wpi-5-2 / wpi-5-3 / wpi-5-4 generators read this as their primary predecessor anchor; the generator-result handoff is the fallback for unclear details.

### (5) Diagram update assessment

Read `.context/praxis/diagrams/architecture/overall-architecture.md`. The spec's Diagram Impact section names `architecture/overall-architecture.md` as affected by `wpi-5-1` (the QueryClient + apiFetch middleware are new top-level infrastructure that future relational-field tasks build on).

Update the diagram if its abstraction level shows this surface:

- Add a `QueryClientProvider` node inside the WordPressProvider boundary.
- Add an `apiFetchMiddleware` node at the bootstrap level with edges to the nonce middleware, root-URL middleware, and reactive 403 middleware.
- Note the WP Heartbeat tick edge feeding `nonceMiddlewareRef.nonce`.

If the diagram's abstraction is too high (only shows top-level subsystems), document the decision NOT to update with a rationale; the phase review may surface a recommendation for a future diagram refresh.

### (6) Commit type signal

Recommend a commit message body for the orchestrator:

```
[wpi-5-1]: feat - Add TanStack Query + apiFetch foundation with nonce-refresh middleware

- Add @tanstack/react-query and @wordpress/api-fetch as dependencies
- New src/lib/apiFetchClient.ts: nonce + root URL + reactive 403 middleware
- New src/lib/queryClient.ts: QueryClient factory with refetchOnWindowFocus + retry predicate
- Middleware registers in src/main.tsx before React mount (StrictMode-safe idempotent guard)
- QueryClientProvider mounts inside WordPressProvider in src/App.tsx
- WP Heartbeat tick listener proactively refreshes nonce; reactive middleware replays
  one stale-nonce 403 with a freshly-fetched nonce from admin-ajax.php?action=rest-nonce
- Vitest coverage for middleware module: Heartbeat mutation, replay path, dual-shape
  discrimination (Response vs WP_Error), idempotency

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type `feat` because the QueryClient foundation is a new capability (even though no user-visible UI ships in this task). If the verdict is FAIL or iterated to non-pass, use `chore` or `fix` per standard rules.

## Phase boundary signalling

After this task passes, the next pending task is `wpi-5-2`, which migrates `PostObjectField` and `TaxonomyField`. Note this in the session:

> The TanStack Query foundation is in place. The next pending task is wpi-5-2, which migrates PostObjectField and TaxonomyField from useContentSearch to typed hooks (usePostSearch + useTermSearch) built on this foundation.

## What you do NOT do

- You do NOT write code. Only the generator does that.
- You do NOT re-run validations. Only the evaluator does that.
- You do NOT run `git commit`. The orchestrator owns commits.
- You do NOT spawn sub-agents.

## Output format

Write your handoff to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. The handoff MUST include:

1. **Session reference**: the path to the new `session-NNN.md`.
2. **Progress-index update**: the appended YAML snippet.
3. **Tasks-index update**: the YAML diff (status, failure_count, deviations array, next_task, meta.deviation_tracking.current_count).
4. **Diagram outcome**: updated (with the change summary), not-updated-with-rationale, or deferred.
5. **Recommended commit message**: the full body for the orchestrator.
6. **Process reflection**: write a brief reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
