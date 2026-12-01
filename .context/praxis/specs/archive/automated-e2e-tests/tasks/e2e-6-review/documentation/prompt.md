# Documentation Prompt: e2e-6-review — Phase 6 (Spot-Check Suite v1)

You are the documentation step in the e2e-6-review task pipeline. The review step produced the Phase 6 review report. The human-decision step recorded the human's decisions across three gates. The review-fix step (if it ran on REQUEST_CHANGES) applied remediation. Your job is to record the outcome and close out Phase 6.

This adapts `.context/praxis/templates/documentation/review.md` (the review-task variant). Read that template first — it owns the universal documentation discipline for review tasks (read prior handoffs, write progress session, update task index, evaluate diagrams, craft commit message, write process reflection). The notes below add task-specific guidance for Phase 6's outcome.

## Task Identity

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-6-review`
- `task_title`: "Phase 6 review — spot-check suite v1"
- `task_complexity`: `1hr`
- `review_type`: `phase-review`
- `phase_number`: `6`
- `prescribed_lessons`: `[]` (review tasks have no prescribed lessons; lessons applied during remediation come from the review-fix handoff)
- `diagrams`: `[]` (no diagrams associated with this task)

## How to Work

### Step 1: Read Prior Handoffs

Read in order:

- `handoffs/review-result.md` — the Phase 6 review report (saved at `.context/praxis/specs/automated-e2e-tests/reviews/phase-6-review.md`; the handoff in this folder may be a pointer or the full report depending on how the orchestrator routed it). Note: the overall recommendation (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, lesson and template recommendations, and the Phase 6-Specific Analyses appendix conclusions (especially fixture-isolation invariant verification and carry-forward S7 resolution status).
- `handoffs/human-decision-result.md` — the human's decisions across the three gates. Note: which findings the human approved for fixing, which were skipped, the verdict on lesson and template changes.
- `handoffs/review-fix-result.md` (if present — only on REQUEST_CHANGES path) — what was actually applied. Note: which findings were resolved, any deviations from the planned scope, validation results, follow-on tasks suggested, whether the fix was split into multiple waves with separate commits.

Do not paraphrase these into a lossy summary. The session entry captures concrete decisions and outcomes including severity counts, deferred items, and any wave splits.

### Step 2: Write the Progress Session File

Determine the next session number from `.context/praxis/specs/automated-e2e-tests/progress/index.yaml` (`last_session + 1`, zero-padded to 3 digits). Write the session file to `.context/praxis/specs/automated-e2e-tests/progress/session-{NNN}.md`.

Use the standard session template structure with review-specific content. Required sections for Phase 6's review session:

- **Summary**: one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, whether Phase 6 is now clean and Phase 7 is ready to start.
- **Review findings**: organise by severity as they appeared in the review report. For each, state whether fixed, deferred, or skipped (and if deferred or skipped, why).
- **Human decisions**: what the human approved/modified/skipped for code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied**: what the review-fix step actually changed, grouped by area (code, tests, meta-config, templates, lessons). Cite specific file paths. If split into waves, document each wave with its commit hash.
- **Deferrals**: any findings deferred to Phase 7 or follow-on tasks. State where the deferral is recorded.
- **Follow-on tasks suggested**: any work the review-fix flagged but did not execute.
- **Lessons applied**: any lessons cited by the review-fix step as influencing its approach (NOT the lesson reinforcements applied — those go under Remediation applied).
- **Validation**: final test counts, type-check / lint / build / Playwright dispatch results from the review-fix wave(s).
- **Phase 6-specific outcomes**: explicitly note (a) whether the multi-layer assertion shape was applied cleanly across save-path specs, (b) whether the fixture-isolation invariant held end-to-end (cite the post-run cleanup verification output), (c) whether the carry-forward S7 propagation chain was verified working (and is therefore effectively closed), (d) whether the wall-clock budget was met per environment, (e) whether Phase 7 readiness was confirmed.

Write entries as flowing prose with complete sentences. Use markdown for inline code references and simple headings; use tables only where they're genuinely clearer (e.g., the findings table with severity columns).

### Step 3: Update the Progress Index

Read `.context/praxis/specs/automated-e2e-tests/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append the session entry with `task_id: e2e-6-review`, `status: passed | failed`, `type: review | review-fix`, `lessons_applied: [...]`.

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`. You own these fields and must update each explicitly:

**Task-level fields** (find the `e2e-6-review` entry):

1. `status`: based on `task_status_intent.status` from the orchestrator:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation.
   - `failed` for BLOCK or unresolved REQUEST_CHANGES.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: brief if failed; clear if passed.
4. `lessons` (on the task entry): append any lesson IDs the review-fix step cited as applied.

**Top-level index fields**:

5. `current_phase`: on PASSED outcome, advance from 6 to 7 — Phase 6 closes; Phase 7 (kitchen-sink scenario v1) begins. On FAILED (BLOCK), do NOT advance; surface the most relevant failed task.
6. `next_task`: recompute per priority order:
   - Retry candidates (status `failed`, failure_count < 3) first — most likely none after a clean Phase 6.
   - Otherwise, the first pending task whose dependencies are all `passed` or `superseded`. For Phase 6 PASSED: `next_task` = `e2e-7-1` (depends on `[e2e-2-1, e2e-3-3, e2e-5-2, e2e-6-1]` — all passed by close of Phase 6).
   - For Phase 6 FAILED (BLOCK): the most relevant failed task likely `e2e-6-1` itself (if BLOCK was driven by a code finding requiring more iteration than this review's review-fix could absorb). Set `next_task` to that task.

### Step 5: Assumption Validation Log Audit (Review-Task Variant)

Walk the spec's Assumption Validation Log (in `spec.md`) as an explicit checklist. For Phase 6's evidence specifically:

- **A2** (`pwtrace` is sufficient as the trace consumer without custom heuristics): only confirmable if a spot-check actually failed during e2e-6-1's iterations AND the run-e2e route exercised the triage-summariser on a real trace AND the resulting report was sufficient for a fix-agent to iterate without heuristics. If the e2e-6-1 progress session shows no trace consumption, A2 stays `Pending`. If a real-failure consumption occurred and the report was sufficient, A2 may move from `Pending` to `Confirmed` or `Refined` (cite the trace path, the seven-section report sufficiency, and the iteration outcome).
- **A4** (the test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert in production environments): Phase 6 indirectly reinforces this by demonstrating the gated-on path works under load (six specs across two projects). The current Phase-3 `Confirmed` status holds; Phase 6's evidence is reinforcing, not status-shifting.
- **A5** (REST-based login storageState survives across spec runs in the same suite): Phase 6 is the first phase exercising cross-suite-run survival (six specs per environment in one execution; storageState consumed without re-login). A clean Phase 6 run is direct evidence — A5 may move from `Refined` to `Confirmed`. Cite the per-environment wall-clock and any cookie-domain spot-check from the review-fix or e2e-6-1 evaluator handoffs.
- **A8** (scope-change-vs-regression heuristic reliability at prompt level): only confirmable if the heuristic was exercised on a real ambiguous failure during e2e-6-1's iterations. Most likely stays `Pending`; the deliberate-regression sanity test in e2e-7-2 is the canonical exercise.
- **A9** (pre-building both free and premium dist artefacts is acceptable wall-clock cost): the e2e-6-1 evaluator pre-built both. Cite the build durations from the evaluator handoff. If both completed in under ~30s each AND the total Phase 6 wall-clock (build + Playwright dispatch) was under ~10 minutes, A9 may move from `Pending` to `Confirmed`.

Additionally, **the e2e-3-3 carry-forward S7 resolution** is documented in the Assumption Validation Log row A4's existing entry as part of "loaded-with-env-var and cleaned-without-residue paths confirmed" — Phase 6's Phase 6-Specific Analyses appendix should explicitly close S7 in the session entry, and the A4 supplement note can be updated to reflect Phase 6 evidence.

For each row considered, perform the Edit on `spec.md` if evidence supports a change. Otherwise, note in the documentation handoff which rows were considered and why no change was applied.

### Step 6: Evaluate Diagrams (Conditional)

`diagrams: []` for this review task. Skip diagram evaluation UNLESS the review-fix step touched code under `src/`, `site/web/app/plugins/`, `tests/e2e/shared/`, or any other path documented as architecturally diagrammed. If the review-fix only touched spec files under `tests/e2e/{free,premium}/` and metadata (lessons, templates), no diagrams are affected.

If review-fix did touch architectural code (e.g., a `tests/e2e/shared/` helper module), check `architecture/validation-flow.md` (referenced in e2e-4-1's diagrams field) and `architecture/overall-architecture.md` (referenced in e2e-8-1) to assess whether updates are needed. Most likely no impact — Phase 6 spot-checks consume existing surfaces; they do not change them.

### Step 7: Craft the Commit Message

The review-fix step (if it ran) typically commits its remediation as one or more wave commits BEFORE the documentation step runs. The documentation step's commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report.

Format: `[e2e-6-review]: chore - Mark Phase 6 review {passed|failed}, record session-{NNN}`.

For APPROVE outcomes (no review-fix ran):

```
[e2e-6-review]: chore - Mark Phase 6 review passed (clean), record session-{NNN}

Close out the e2e-6-review task. Phase 6 spot-check suite v1 passed
review cleanly: six save-round-trip / live-preview / clipboard
spot-checks applied the multi-layer assertion shape; fixture-isolation
invariant verified end-to-end (carry-forward S7 effectively closed);
spot-check suite ran under the 120-second per-environment budget.
Update the task index to status=passed, advance current_phase to 7
and next_task to e2e-7-1, register session-{NNN} progress entry.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

For REQUEST_CHANGES outcomes (review-fix ran successfully):

```
[e2e-6-review]: chore - Mark Phase 6 review passed (post-review-fix), record session-{NNN}

Close out the e2e-6-review task now that the review-fix wave(s) have
landed. Update the task index to status=passed with the applied
lessons, advance current_phase to 7 and next_task to e2e-7-1, register
session-{NNN} progress entry covering the review verdict, human
decisions, and remediation scope.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[e2e-6-review]: chore - Mark Phase 6 review failed (blocked), record session-{NNN}

Phase 6 review found <blocking-issue> requiring intervention before
Phase 7 can proceed. Mark the most relevant task (e2e-6-1) as failed,
do NOT advance current_phase; register session-{NNN} entry with the
blocking-issue rationale.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Use your actual model name in `Co-Authored-By`. Keep the first line under 72 characters.

### Step 8: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/automated-e2e-tests/tasks/e2e-6-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path written.
- The final task status.
- Top-level index fields updated (`current_phase` advance to 7 on PASSED; `next_task` set to `e2e-7-1` on PASSED, or to retry-candidate on FAILED).
- Any Assumption Validation Log rows updated (A2, A5, A9 are the most likely candidates; cite the rationale for each).
- The commit message.
- Any follow-on work surfaced (e.g., a recommendation that re-review be invoked if the remediation scope was non-trivial; flagged tasks for Phase 7's authoring; deferred low-severity findings).
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation; no for clean APPROVE).
