# Documentation — wpi-5-4

You are the documentation agent for `wpi-5-4`. The task's deliverable is a browser-validation report and a final Phase 5 verdict signal. Use the `standard.md` shape — no significant authoring latitude warrants deviation.md.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The evaluator's handoff: `handoffs/evaluator-result-{N}.md` (latest iteration).
3. The handoff index: `handoffs/index.yaml`.
4. The progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
5. The global tasks index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.
6. The spec at `.context/praxis/specs/wordpress-integrations/spec.md` (Assumption Validation Log — A5 needs an update).

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` (zero-padded 3-digit session number).

Session content:

- **Task ID + title**: `wpi-5-4` — Browser-test all 4 relational fields — focus refetch + stale-nonce simulation
- **Phase**: 5
- **Verdict**: per the evaluator's handoff
- **Summary** (2–3 paragraphs): per-field outcomes (PostObject, Taxonomy, User, Menu, Link); stale-nonce simulation outcome (the architecture-anchor validation); Heartbeat observation (informational); any fallback path used (browser-crash-fallback discipline).
- **Per-field results**: paste the generator's outcome table with the evaluator's independent confirmation column.
- **Stale-nonce result**: paste the three-request sequence excerpt; verdict.
- **Files changed**: this task should have minimal/no source changes. If any landed, list them; otherwise note "no source changes; browser-validation only".
- **Deviations**: capture any fixture provisioning, any failed-scenario follow-ups, any Heartbeat-filter-add observations.
- **Lessons applied**: enumerate `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) and `acceptance-criteria` (weight 4) with grounding artefacts.
- **Phase 5 implementation complete**: this task is the fourth and final implementation task in Phase 5. After it passes, `wpi-5-review` is the next pending task — the phase boundary review.

### (2) Update progress index

Append:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-5-4
  type: validation
  verdict: passed   # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-5-4` entry:

- Set `status` to `passed` or `failed`.
- Update `failure_count` and `last_failure_reason` per the iterate cycle.
- Append landed deviations to the `deviations` array.

### (4) Update Assumption A5 in spec.md

Read the Assumption Validation Log in `spec.md`. Find the A5 row (Heartbeat-based proactive nonce refresh handles the common case; reactive fallback is rare).

Update the row based on the browser-test outcomes:

- **Confirmed**: if the stale-nonce simulation passed AND a Heartbeat observation showed the proactive refresh updating the nonce, set "Current Status" to "Confirmed" and "Outcome" to summarise both layers working.
- **Partially confirmed**: if the stale-nonce simulation passed but Heartbeat was not exercised (or Heartbeat ticks don't expose `rest_nonce` in this WP install and no PHP filter was added), set "Current Status" to "Partially Confirmed — reactive 403 fallback validated; Heartbeat proactive refresh not exercised in this test cycle." Note this as a follow-up observation.
- **Invalidated**: if the stale-nonce simulation failed (no replay, replay loop, etc.), set "Current Status" to "Invalidated" and "Outcome" to name the specific failure mode and which code path needs fixing.

Update "Validated When" to the current date and "Validation Method" to "Phase 5 (wpi-5-4): agent-browser stale-nonce simulation on free docker site."

### (5) Update next_task pointer

After `wpi-5-4` passes, `next_task` becomes `wpi-5-review`. Edit the top-level `next_task` field.

### (6) Diagram update assessment

No diagram is named in this task's `diagrams: []` array. If the Phase 5 changes (QueryClient + apiFetch middleware + four migrated fields + LinkField cross-cut) materially affect any architecture diagram (`.context/praxis/diagrams/architecture/overall-architecture.md`), the diagram update belongs to wpi-5-1's or wpi-5-3's documentation step — not here. Note the observation if you see drift.

### (7) Commit type signal

Recommend a commit message body:

```
[wpi-5-4]: test - Browser-validate all 5 relational fields + stale-nonce recovery

- agent-browser exercised PostObject, Taxonomy, User, Menu, LinkField
- Observed: open-dropdown fresh fetch, page-reload refetch, tab-blur-refocus refetch
- Stale-nonce simulation: DevTools nullified window.wpceData.nonce; reactive 403
  middleware fetched fresh nonce from admin-ajax.php?action=rest-nonce; replayed
  request once; dropdown populated normally
- Spec acceptance criteria validated: refetchOnFocus, refetchOnMount, graceful
  stale-nonce recovery
- Assumption A5 status: <Confirmed | Partially Confirmed | Invalidated>

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type `test` because the deliverable is validation evidence (no source-code changes expected). If the verdict is FAIL with code-fix recommendations, use `chore`.

## Phase boundary signalling

After this task passes, ALL Phase 5 implementation tasks are complete. The next task is `wpi-5-review`, which conducts the phase boundary review per the spec's Review Triggers section ("After Phase 5 — the TanStack Query migration touches all four relational fields and introduces a new substrate; review before considering the always-live behaviour validated").

Note in the session:

> Phase 5 implementation is complete. All five relational fields (the original four plus LinkField, discovered during phase narration) consume typed TanStack Query hooks. useContentSearch has been deleted. The next pending task is wpi-5-review.

## What you do NOT do

- You do NOT write code.
- You do NOT re-run validations.
- You do NOT run `git commit`.
- You do NOT spawn sub-agents.

## Output format

Write your handoff to `handoffs/documentation-result-{N}.md`. Include:

1. **Session reference**: path to `session-NNN.md`.
2. **Progress-index update**: appended YAML.
3. **Tasks-index update**: YAML diff (status, failure_count, deviations, next_task).
4. **Spec.md A5 update**: the row revision (before + after).
5. **Diagram outcome**: not-updated; rationale (handled by wpi-5-1/wpi-5-3 documentation steps).
6. **Recommended commit message**: full body.
7. **Process reflection**: brief reflection.
