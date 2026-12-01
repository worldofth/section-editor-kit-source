# Documentation — wpi-4-2

You are the documentation agent for `wpi-4-2`. The task has significant authoring latitude (debounce thresholds, boundary mechanism, postId/values reader, apiFetch parse mode, file split) — so this documentation prompt uses the `deviation.md` shape. Capture each landed choice as a deviation entry with rationale.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The generator's handoff: `handoffs/generator-result-{N}.md` (latest iteration).
2. The evaluator's handoff: `handoffs/evaluator-result-{N}.md` (latest iteration).
3. The handoff index: `handoffs/index.yaml`.
4. The progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
5. The global tasks index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.
6. The spec file at `.context/praxis/specs/wordpress-integrations/spec.md` (specifically the Assumption Validation Log section — A3 needs an update).

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` where `{NNN}` is the next available session number.

Session content captures:

- **Task ID + title**: `wpi-4-2` — Implement Yoast plugin registration + content modification + debounced fetch; dual-path browser test
- **Phase**: 4
- **Verdict**: per the evaluator's handoff
- **Summary** (2–3 paragraphs): what was implemented, the chosen file split, the chosen boundary mechanism, the chosen postId/values reader, the chosen apiFetch parse mode, the debounce-window selection logic. This is the audit-trail capture for future maintainers; be specific.
- **Files changed**: paste the generator's "Files changed" table verbatim.
- **Deviations**: paste the generator's deviations section. Each deviation should have `pre_approved`, `budget_counted`, and `reason` fields. Pull each into the task's `deviations` array in `tasks/index.yaml`.
- **Lessons applied**: enumerate each prescribed lesson with the grounding artefact the generator named. Confirm the audit-trail matches the evaluator's lessons-audit dimension.
- **Browser validation**: paste Path A + Path B outcomes from the evaluator handoff. Reference screenshots.
- **Assumption A3 status**: update per the evaluator's assessment (Confirmed / Refined / Pending).
- **Phase 4 progress signal**: this task is the second and final Phase 4 implementation task. After it passes, `wpi-4-review` is the next pending task; the phase boundary triggers the review.

### (2) Update progress index

Append a session entry to `.context/praxis/specs/wordpress-integrations/progress/index.yaml`:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-4-2
  type: implementation
  verdict: passed   # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-4-2` entry:

- Set `status` to `passed` or `failed`.
- Update `failure_count` and `last_failure_reason` per the iterate cycle.
- Append landed deviations to the `deviations` array with `pre_approved`, `budget_counted`, and `reason` fields. Increment `meta.deviation_tracking.current_count` if applicable.

### (4) Update Assumption A3 in spec.md

Read the Assumption Validation Log table in `spec.md`. Find the A3 row (Yoast's `content` modification accepts large rendered HTML without performance hit).

Update the row:

- **Confirmed**: change "Current Status" to "Confirmed" and "Outcome" to a one-sentence summary of the Path A evidence (e.g., "Path A browser test on a 5-section page showed Yoast sidebar updating within 500ms debounce window; no observable hang or stutter").
- **Refined**: change "Current Status" to "Refined" and "Outcome" to name the specific symptom + the mitigation chosen (e.g., "Path A showed sluggish updates on pages with 10+ sections; debounce extended to 1500ms for non-live-preview state").
- **Pending**: leave A3 Pending if Path A was not exercised against a realistic-size page; note this in the session.

Update "Validated When" to the current date (e.g., `2026-05-22`) and "Validation Method" to "Phase 4 (wpi-4-2): agent-browser dual-path test on free docker site."

### (5) Update next_task pointer

After `wpi-4-2` passes, `next_task` becomes `wpi-4-review`. Edit the top-level `next_task` field in `tasks/index.yaml`.

### (6) Diagram update assessment

Read `.context/praxis/diagrams/architecture/overall-architecture.md`. The spec's Diagram Impact section names `architecture/overall-architecture.md` as affected by `wpi-4-2` (the Yoast integration's full runtime path is now wired: AssetLoader → Yoast bundle → registerPlugin/registerModification → debounced subscriber → POST /wce/v1/render-content → SectionRenderService).

Update the diagram if its abstraction level shows this surface:

- Add a `YoastIntegration` node representing the bridge module.
- Add an edge from `YoastIntegration` to the existing REST route node (`/wce/v1/render-content`).
- Add an edge from `WordPress Admin (post-edit screen)` to `YoastIntegration` representing the conditional enqueue.

If the diagram's abstraction is too high (only shows top-level subsystems), document the decision NOT to update with a rationale; the phase review may surface a recommendation for a future diagram refresh.

### (7) Commit type signal

Recommend a commit message body for the orchestrator:

```
[wpi-4-2]: feat - Implement Yoast bridge — registerPlugin + content modification + debounced fetch

- Expanded src/integrations/yoast/index.ts with full Yoast bridge
- Synchronous content modification callback returns data + cachedHtml
- Debounced subscriber fetches POST /wce/v1/render-content/{postId} on editor changes
- Updates cachedHtml; calls YoastSEO.app.refresh() to trigger re-analysis
- Vitest coverage: feature-detection, sync-callback, debounce, refresh, apiFetch rejection
- Dual-path browser test passed: Yoast active updates Yoast sidebar within debounce window;
  Yoast deactivated produces zero JS errors and full editor functionality
- Assumption A3 (Yoast accepts large rendered HTML) marked <Confirmed / Refined>

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type `feat` because the user-visible capability (Yoast analysis of `_wce_data` content) is now in place. If the verdict is FAIL or iterated to non-pass, use `chore` or `fix` per standard rules.

## Phase boundary signalling

After this task passes, ALL Phase 4 implementation tasks are complete. The next task is `wpi-4-review`, which triggers because `requires_human_review` is true on `wpi-4-2`. Note this in the session:

> Phase 4 implementation is complete. The next pending task is wpi-4-review, which will conduct the phase boundary review per the spec's Review Triggers section ("After Phase 4 — the Yoast integration's defensive posture and free-build-without-Yoast no-op path warrant explicit verification before further work").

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
4. **Spec.md update**: the A3 row revision (full row, before + after).
5. **Diagram outcome**: updated (with the change summary), not-updated-with-rationale, or deferred.
6. **Recommended commit message**: the full body for the orchestrator.
7. **Process reflection**: write a brief reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
