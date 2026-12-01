# Documentation — wpi-5-3

You are the documentation agent for `wpi-5-3`. The task involved scope expansion (LinkField migration was added during phase narration based on the discovered fifth consumer) AND a refactor-replace deletion. This documentation prompt uses the `deviation.md` shape to capture choices around capability-gate placement, MenuField mount-time-fetch translation, LinkField migration shape, and the SearchResult type cleanup.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The evaluator's handoff: `handoffs/evaluator-result-{N}.md` (latest iteration).
3. The handoff index: `handoffs/index.yaml`.
4. The progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
5. The global tasks index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` (zero-padded 3-digit session number).

Session content:

- **Task ID + title**: `wpi-5-3` — Migrate UserField, MenuField, LinkField to typed hooks; delete useContentSearch
- **Phase**: 5
- **Verdict**: per the evaluator's handoff
- **Summary** (2–3 paragraphs): the two new hooks (`useUserSearch`, `useMenuList`); three field-component migrations; deletion of `useContentSearch.ts` and its test; the LinkField scope expansion (originally not in plan; folded in based on phase-narration discovery); the capability-gate placement decision for UserField (whether `restrictToAuthors` boolean or `roles: string[]`); the MenuField mount-time-fetch translation to `useQuery`.
- **Files changed**: paste generator's "Files changed" table verbatim. Highlight the DELETED files.
- **Deviations**: paste generator's deviations section. Pull each into `tasks/index.yaml`'s deviations array.
- **Lessons applied**: enumerate `refactors-replace` (weight 4) and `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) with the grounding artefacts the generator named (deletion sweep output for the first; cross-task scaffolding cleanup narrative for the second).
- **Deletion-sweep result**: paste the evaluator's verbatim `rg useContentSearch src/` output (must be empty). This is the deletion proof.
- **Phase 5 progress signal**: wpi-5-3 is the third of four implementation tasks. After it passes, `wpi-5-4` is the next pending task — the browser-validation gate for all four migrated relational fields.

### (2) Update progress index

Append to `.context/praxis/specs/wordpress-integrations/progress/index.yaml`:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-5-3
  type: implementation
  verdict: passed   # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-5-3` entry:

- Set `status` to `passed` or `failed`.
- Update `failure_count` and `last_failure_reason` per the iterate cycle.
- Append landed deviations to the `deviations` array (likely candidates: LinkField scope expansion as `pre_approved: true, budget_counted: false`; capability-gate placement; MenuField staleTime decision; SearchResult type cleanup).

### (4) Update next_task pointer

After `wpi-5-3` passes, `next_task` becomes `wpi-5-4`. Edit the top-level `next_task` field.

### (5) Diagram update assessment

No diagram is named in this task's `diagrams: []` array. No update required. If the deletion of `useContentSearch` materially changes a data-flow diagram (`.context/praxis/diagrams/`), document the observation but defer to the phase review.

### (6) Commit type signal

Recommend a commit message body:

```
[wpi-5-3]: refactor - Complete TanStack Query migration; delete useContentSearch

- New src/hooks/useUserSearch.ts: useInfiniteQuery against /wp/v2/users (capability-gated)
- New src/hooks/useMenuList.ts: useQuery against /wp/v2/menus (fetch-on-mount)
- UserField, MenuField, LinkField migrated to typed hooks
- LinkField scope expansion: fifth useContentSearch consumer discovered during narration,
  folded into this task to satisfy refactors-replace (weight 4)
- Deleted src/hooks/useContentSearch.ts and src/hooks/useContentSearch.test.tsx
- rg useContentSearch src/ returns zero — refactor-replace complete
- Vitest coverage for new hooks + updated field-component tests
- Per predecessor-scaffolding-cleanup-at-contract-shift (weight 2): wpi-5-2 left useContentSearch
  live intentionally; wpi-5-3 completes the contract shift in one pass.

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type `refactor` because the user-visible behaviour is preserved while the underlying substrate is replaced. If the verdict is FAIL, use `chore` or `fix`.

## Phase boundary signalling

After this task passes, the next pending task is `wpi-5-4`. Note in the session:

> All four relational fields (PostObject, Taxonomy, User, Menu) are now backed by typed TanStack Query hooks. LinkField's page-search also consumes usePostSearch. useContentSearch has been deleted. The next pending task is wpi-5-4, which exercises all four fields via agent-browser on the docker site — focus refetch, mount refetch, and stale-nonce simulation.

## What you do NOT do

- You do NOT write code.
- You do NOT re-run validations.
- You do NOT run `git commit`.
- You do NOT spawn sub-agents.

## Output format

Write your handoff to `handoffs/documentation-result-{N}.md`. Include:

1. **Session reference**: path to `session-NNN.md`.
2. **Progress-index update**: appended YAML.
3. **Tasks-index update**: YAML diff (status, failure_count, deviations, next_task, meta.deviation_tracking.current_count if applicable).
4. **Diagram outcome**: not-updated; rationale.
5. **Recommended commit message**: full body for the orchestrator.
6. **Process reflection**: brief reflection to `handoffs/process-reflection-documentation.md`.
