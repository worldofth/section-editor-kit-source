# Documentation — wpi-5-review

You are the documentation agent for `wpi-5-review`. The review pipeline's context contract differs from the standard pipeline: you consume the review handoff, the human-decision handoff, and (optionally) the review-fix handoff. You record the review outcome as a single progress session and update task status per the orchestrator's `task_status_intent` signal.

Working directory: `/data/projects/wp-component-editor/`.

## Read these first

1. The review report at `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md`.
2. The review handoff at `handoffs/review-result.md`.
3. The human-decision handoff at `handoffs/human-decision-result.md`.
4. The review-fix handoff at `handoffs/review-fix-result.md` (only if the human chose REQUEST_CHANGES and review-fix ran).
5. The handoff index at `handoffs/index.yaml`.
6. The progress index at `.context/praxis/specs/wordpress-integrations/progress/index.yaml`.
7. The global tasks index at `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`.
8. The spec at `.context/praxis/specs/wordpress-integrations/spec.md` (specifically the Assumption Validation Log row A5).

## What to write

### (1) Session entry

Write `.context/praxis/specs/wordpress-integrations/progress/session-{NNN}.md` (zero-padded 3-digit session number).

Session content captures:

- **Task ID + title**: `wpi-5-review` — Phase 5 review — TanStack Query migration for relational fields
- **Phase**: 5
- **Type**: `review` (if APPROVE or BLOCK without review-fix), `review-fix` (if REQUEST_CHANGES with review-fix executing). Match the type per the existing progress sessions for phase-1-review through phase-4-review.
- **Final verdict**: APPROVE / REQUEST_CHANGES / BLOCK per the human-decision handoff.
- **Summary** (2 paragraphs):
  - Paragraph 1: what the review found across the three sections + five appendices (A reactive 403 middleware, B QueryClient config, C useContentSearch deletion-completeness, D LinkField scope-expansion discipline, E stale-nonce browser-test evidence). Brief, audit-trail-grade.
  - Paragraph 2: the human's decisions and the outcome (if review-fix ran, what was fixed; if APPROVE, the clean pass).
- **Decisions captured**:
  - Decision 1 (Code Findings): N accepted, M rejected, K deferred.
  - Decision 2 (Lessons): list approved + rejected. Phase 5 candidates included weight increases on `wp-apifetch-parse-false-rejects` and `mock-referential-stability` after two-task applications.
  - Decision 3 (Catalogue): list approved + rejected.
- **Appendix outcomes**:
  - Appendix A (reactive 403 middleware): outcome.
  - Appendix B (QueryClient config): outcome.
  - Appendix C (useContentSearch deletion-completeness): outcome. MUST be CLEAN for APPROVE.
  - Appendix D (LinkField scope-expansion discipline): outcome.
  - Appendix E (stale-nonce browser-test evidence): outcome.
- **Review-fix outcome** (if applicable): paste the review-fix handoff's "Approved findings remediated" + "Approved lessons drafted" + "Approved lesson reweights applied" + "Approved catalogue changes applied" sections.
- **Phase 5 closure signal**: when this task passes, Phase 5 is fully complete; `wpi-6-1` is the next pending task.

### (2) Update progress index

Append a session entry to `progress/index.yaml`:

```yaml
- session: NNN
  date: YYYY-MM-DD
  task: wpi-5-review
  type: review        # or review-fix
  verdict: passed     # or failed
  file: session-NNN.md
```

### (3) Update task status

Edit `tasks/index.yaml` for the `wpi-5-review` entry. The orchestrator passes a `task_status_intent` signal:

- **APPROVE** → status: `passed`, failure_count unchanged.
- **REQUEST_CHANGES** after successful review-fix → status: `passed`.
- **REQUEST_CHANGES** with unresolved findings → status: `failed`.
- **BLOCK** → status: `failed`.

If `BLOCK`, also update the `last_failure_reason` field on the relevant Phase 5 task(s) per the review's evidence — the BLOCK verdict typically signals a Critical defect in an implementation task, not in the review itself.

### (4) Update next_task pointer

After `wpi-5-review` passes (APPROVE or REQUEST_CHANGES + successful review-fix), `next_task` becomes `wpi-6-1`. Edit the top-level `next_task` field.

If BLOCK, leave `next_task` as the blocked Phase 5 task (the orchestrator will not advance past the block).

### (5) Diagram update assessment

Read `.context/praxis/diagrams/architecture/overall-architecture.md`. The wpi-5-1 documentation step may have already added the QueryClient + apiFetch middleware nodes. The wpi-5-3 documentation step may have added or refined the relational-field-substrate edges (post-migration). Confirm at HEAD whether the diagram reflects:

- The QueryClient instance inside WordPressProvider.
- The apiFetch middleware chain (root URL, nonce, reactive 403).
- The WP Heartbeat tick edge feeding `nonceMiddlewareRef.nonce`.
- The four typed query hooks consuming the same apiFetch substrate.

If the diagram is incomplete and no remediation was approved, surface as an observation in the session (not a finding — findings are the review subagent's output, not the documentation step's).

### (6) Assumption A5 audit

Read the Assumption Validation Log row A5 in spec.md. The wpi-5-4 documentation step should have updated it to `Confirmed`, `Partially Confirmed`, or `Invalidated`. Confirm at HEAD:

- If `Confirmed` or `Partially Confirmed`: no action.
- If still `Pending` or unset: surface as an observation in the session. The review may have caught this and recommended an update; if so, the review-fix should have applied it.

### (7) Commit type signal

Recommend a commit message body for the orchestrator:

```
[wpi-5-review]: review - Phase 5 review {APPROVED|REQUEST_CHANGES|BLOCKED}

<one-paragraph summary of review outcome>

Review report: .context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md
Findings: <N> ({Critical}, {High}, {Medium}, {Low})
Decisions: Decision 1 <outcome>, Decision 2 <outcome>, Decision 3 <outcome>
Phase 5 implementation closure: <complete | blocked pending remediation>

Co-Authored-By: <model-name> <noreply@anthropic.com>
```

Commit type is `review` for clean APPROVE or REQUEST_CHANGES + review-fix paths. For BLOCK, `chore` may be more appropriate. Match the existing phase-{1,2,3,4}-review commit's type convention.

### (8) Phase 5 closure signal

If the verdict is APPROVE (or REQUEST_CHANGES + successful review-fix), explicitly note in the session:

> Phase 5 is fully complete. All implementation tasks (`wpi-5-1`, `wpi-5-2`, `wpi-5-3`, `wpi-5-4`) have passed and the phase review has approved. The next pending task is `wpi-6-1` (Phase 6: Premium shortcode field — feature-flag plumbing).

## What you do NOT do

- You do NOT write code or apply fixes. The review-fix step did that (if it ran).
- You do NOT re-run validations. The review subagent ran the appendices.
- You do NOT run `git commit`. The orchestrator owns commits.
- You do NOT spawn sub-agents.

## Output

Write your handoff to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`:

1. **Session reference**: path to the new `session-NNN.md`.
2. **Progress-index update**: the appended YAML snippet.
3. **Tasks-index update**: the YAML diff (status, next_task, last_failure_reason if applicable).
4. **Spec.md A5 audit**: status at HEAD + any action recommendation.
5. **Diagram outcome**: updated, confirmed-already-updated, or deferred.
6. **Phase 5 closure signal**: explicit statement of phase completion + next task.
7. **Recommended commit message**: the full body for the orchestrator.
8. **Process reflection**: write to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
