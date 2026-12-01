# Documentation — lpl-2-1: Invert the anchor contract in both render engines

You are the documentation step in the lpl-2-1 task pipeline. This prompt adapts
`.context/praxis/templates/documentation/deviation.md` — the task carried real design latitude
(detection seams, warning-channel mechanics) and the generator MAY have recorded deviations; if
the generator handoff reports none, follow the standard flow and simply skip the
deviation-recording steps. Your job:

1. Write a progress session recording what happened
2. Update the progress index
3. Update the task status in the task index
4. Record any deviations at task and meta levels
5. Run the Assumption Validation Log audit
6. Evaluate the two associated diagrams
7. Craft a commit message
8. Write a process reflection and report results

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — hard constraint

You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The
orchestrator owns the commit; your commit message goes back as the `commit_message` field of the
documentation-result handoff. Read-only git (`git status`, `git diff`, `git diff --stat`,
`git log`) is allowed and encouraged — ground the session in the actual filesystem state.

## Context

You receive from the orchestrator: `spec_path`
(`.context/praxis/specs/live-preview-lifecycle`), `task_id` (`lpl-2-1`), `task_title`,
`task_complexity` (4hr), `generator_summary`, `deviation_details` (if any), `evaluator_results`,
`overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`
(`refactors-replace`, `cross-source-schema-parity`,
`section-callsites-must-mirror-reconciliations-recursive-descent`), and `diagrams`
(`preview/live-update-cycle.md`, `preview/initial-load-sequence.md`).

## Step 1: Write the progress session file

Next session number = `last_session + 1`; write
`{spec_path}/progress/session-{NNN}.md` (zero-padded). Use the deviation session variant from
`.context/praxis/templates/session.md` when deviations were reported, the standard variant
otherwise. Ground the entry via `git status` and `git diff --stat`.

Two facts are load-bearing for downstream readers and MUST appear in the session prose because
Phase 3's task authoring reads them: the fragments payload shape is now
`{ fragments, warnings? }` (warnings entries carry `sectionId`, `templatePath`, `message`), and
the attr contract is `' data-section-id="' . esc_attr($id) . '"'` with the leading space, `''`
for REST render-content and resolved global children. Also record the intermediate-state
disposition: all templates are still unmarked until lpl-2-2, fragments arrive fallback-wrapped,
full-page previews warn per template, live pages are anchor-free.

Include a `### Lessons Applied` section listing every load-bearing lesson — the three prescribed
ones plus any universal lessons visibly applied (e.g. `test-failures-never-out-of-scope`,
`agent-git-discipline`) — each with a one-line evidence pointer.

## Step 2: Update the progress index

Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`,
append the session entry (`task_id: lpl-2-1`, `type: standard | retry | deviation` as
appropriate, `lessons_applied` with genuinely applied ids). Write the `.md` first, then Edit the
index.

## Step 3: Update task status and index fields

Read `{spec_path}/tasks/index.yaml` and update: the `lpl-2-1` entry's `status`
(`passed`/`failed` per `overall_status`, honouring any `task_status_intent`), `failure_count` and
`last_failure_reason` per the standard rules; top-level `current_phase` (2 is already current —
leave unless rules say otherwise) and `next_task` (on a pass, the next pending task with satisfied
dependencies is `lpl-2-2`).

## Step 3a: Assumption Validation Log audit

`spec.md` HAS an Assumption Validation Log (A1–A9). Walk it as an explicit checklist and apply
these MECHANICAL per-row rules — each row's action is decided by a condition you can read
directly off the handoffs, not by open-ended judgment:

- **A4** (popup anchors harmless): IF the evaluator's php-test passed AND the generator handoff
  lists the popup assertions and the `isPreviewContext()` truth table among the tests it
  added/updated, THEN Edit the row: `Current Status` → `Confirmed`, `Validated When` →
  `Phase 2 (lpl-2-1)`, `Validation Method` → the specific test names, `Outcome` → one sentence
  citing that popup renders emit anchors with no reload script and all assertions pass.
  OTHERWISE leave the row unchanged and note why in the handoff.
- **A5** (global children need no anchors): do NOT change `Current Status` — the row's method
  spans Phase 3's removal-scoping tests, and the AVL lifecycle has no partial state. Record in
  the handoff's "Assumption Log audit" notes: "Phase 2 half satisfied (PHPUnit global-recursion
  `''` tests pass, per generator handoff); status remains Pending until Phase 3."
- **A2** (no live-site consumers): IF the evaluator handoff's A2 consumer-grep table shows ZERO
  hits categorised as live-page consumers, THEN Edit the row: `Current Status` → `Refined`,
  `Validated When` → `Phase 2 (lpl-2-1)`, `Validation Method` → "repo-wide consumer grep
  (evaluator, categorised table)", `Outcome` → "In-repo: no live-page consumers of
  data-section-id/wrapper markup; out-of-repo consumers unknowable by design — release-note
  callout scheduled in Phase 5." IF the table shows any live-page consumer, leave the row and
  flag it in your output (it should already be an evaluator finding).
- **A7** (fallback acceptable): do NOT change `Current Status` — Phase 4's deliberate-unmark
  road test completes this row. Record the handoff note: "Phase 2 half satisfied (detection
  tests + evaluator Scenario A observed functional fallback with warnings); status remains
  Pending until Phase 4."

A1, A3, A6, A8, A9 have NO Phase 2 evidence from this task — leave them `Pending` and state the
per-row disposition explicitly ("no row-closing evidence this task") rather than skipping
silently. After any row edit, run `git diff -- {spec_path}/spec.md` and confirm non-empty hunks —
a narrated update without a real edit is the known failure mode.

## Step 4: Record deviations (conditional)

If the generator reported deviations, record each in the `lpl-2-1` entry's `deviations` array
(canonical shape: `description`, `pre_approved`, `budget_counted`, optional `notes`/`rationale`)
and update `meta.deviation_tracking` (increment `current_count` by the number of
`budget_counted: true` entries; append the task id to `tasks_with_deviations`). Note: the two
pre-pinned design decisions (fragments `warnings` payload channel; `__global_wrapper__` detection
exclusion) were settled at task-creation time with maker approval — if the generator implemented
them as briefed they are NOT deviations at all; only record them if the generator departed from
the pre-pinned shape. Run the mechanical check afterwards:
`rg '^\s*deviations: \[\]' {spec_path}/tasks/index.yaml` must not list a task whose meta counter
you incremented.

## Step 5: Evaluate diagrams

Both associated diagrams are invalidated by this task and are scheduled for refresh in lpl-5-1 —
do NOT attempt the rewrite yourself:

- `.context/praxis/diagrams/preview/live-update-cycle.md` — the fragment shape and
  detection/fallback path changed. Invoke
  `/mermaid-diagram update-status .context/praxis/diagrams/preview/live-update-cycle.md outdated "Code changed in task lpl-2-1: fragment wrapper removed, detection-with-fallback + warnings payload added; refresh scheduled in lpl-5-1"`.
- `.context/praxis/diagrams/preview/initial-load-sequence.md` — no wrappers,
  `isPreviewContext()` gate, marker emission, per-section warnings. Invoke
  `/mermaid-diagram update-status .context/praxis/diagrams/preview/initial-load-sequence.md outdated "Code changed in task lpl-2-1: wrapper emission removed, isPreviewContext() gate + full-page detection warnings added; refresh scheduled in lpl-5-1"`.

## Step 6: Craft the commit message

Format `[lpl-2-1]: feat - <summary>` — `feat` because the task ships a new server contract
(`$sekAttr` threading, preview-context predicate, detection-with-fallback) and a user-visible
fidelity change (live pages become anchor-free), not a behaviour-preserving restructure. Keep the
first line under 72 characters; describe the inversion, the fallback intermediate state, and the
envelope removal in flowing prose; note any deviation and its rationale. End with the literal
placeholder line:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

## Step 7: Process reflection

Write `{spec_path}/tasks/lpl-2-1/handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

## Output format

Return your results using the documentation result handoff format defined in
`.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` is `null` (not an
audit task).
