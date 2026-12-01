# Documentation: cef-4-review — Phase 4 review

You are the documentation step in the cef-4-review pipeline. The review step produced a report, the human-decision step recorded verdicts, and (if Decision 1 was REQUEST_CHANGES or BLOCK) the review-fix step applied remediation. Your job is to write a progress session, update task status, evaluate diagrams, craft a commit message, and write a process reflection.

## Authoritative Methodology

Follow `.claude/templates/documentation/review.md` for the full review-task documentation methodology. This file is a thin phase-4-review adaptation pointing at the specific handoffs and noting phase-4-specific concerns.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands.

## Context

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-4-review`
- `task_title`: "Phase 4 review — Drift fixes"
- `task_complexity`: `1hr`
- `review_handoff`: `handoffs/review-result-{N}.md` (latest iteration)
- `human_decision_handoff`: `handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: `handoffs/review-fix-result-{N}.md` (may be absent if Decision 1 was APPROVE)
- `task_status_intent`: from orchestrator
- `last_session`: from progress index
- `review_type`: `phase-review`
- `phase_number`: 4
- `lessons_applied`: from review-fix handoff if present
- `diagrams`: `[]` for the cef-4-review task itself, but cef-4-1 had `[architecture/crud-operations.md]` — review-fix changes to ConfigTransformer.php may further affect this diagram. Step 4 still applies if review-fix touched code.

## Step 1: Read Prior Handoffs

Read each handoff in turn:

- **Review handoff** — overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, lesson/template recommendations
- **Human-decision handoff** — which findings the human approved, scoped, skipped, or blocked
- **Review-fix handoff** (if present) — which findings were actually applied, validation results, any deviation from the scoped decisions

The session must capture the concrete decisions and outcomes, not a lossy paraphrase.

## Step 2: Write the Progress Session File

Determine session number: `last_session + 1`, zero-padded to 3 digits.

Write `.claude/specs/config-editor-fixes/progress/session-{NNN}.md`. CRITICAL: never `/tmp/`.

Use `.claude/templates/session.md` as a structural starting point, populated with review-specific content per `templates/documentation/review.md`. Include:

- Review verdict and finding counts
- Human-decision verdicts on each gate (Decision 1 / Decision 2 / Decision 3)
- Review-fix scope (if present) — which findings were addressed inline, which lesson edits were applied, which template-catalogue changes were applied
- **Phase 4 specific**: explicitly note which Phase 4 implementation tasks (cef-4-1..5) were affected by review-fix changes, if any, and whether the changes regressed any of their fixes
- Re-review status if applicable (this iteration is a re-review of an earlier review)

Write as flowing prose with markdown.

## Step 3: Update Task Status and Index Fields

Read `.claude/specs/config-editor-fixes/tasks/index.yaml`.

**Task-level (find `id: cef-4-review`):**

1. **status**: per `task_status_intent` — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
2. **failure_count**: increment on failed; leave on passed
3. **last_failure_reason**: brief reason on failed; clear on passed

**Top-level fields:**

4. **current_phase**: cef-4-review is phase 4. If `current_phase` < 4, update to 4. (More likely: `current_phase` is already 5 if Phase 4 implementation tasks completed first; the review does not regress the phase counter — leave it alone if it's already higher.) Actually: per the work-next skill's phase-boundary rule, `current_phase` should advance to 5 only when ALL phase-4 tasks (including this review) are passed/superseded. So set `current_phase` to 5 if and only if cef-4-review just passed AND all five cef-4-1..5 are also passed/superseded.
5. **next_task**: compute next:
   - (a) Retry candidates first (`status: failed`, `failure_count < 3`)
   - (b) Next pending whose deps are all `passed`/`superseded`
   - None: `null`
   
   If cef-4-review passed, the next task should be `cef-5-1` (Phase 5 spike). Note that `cef-5-1` does not yet have a folder authored; the human will need to run `/create-next-task` for Phase 5 before `/work-next` can dispatch.

If Decision 1 was BLOCK, set the most-relevant Phase 4 implementation task (named in the BLOCK rationale) to `status: failed` per the human-decision template's instruction. The orchestrator's priority logic will then pick that task as the next retry candidate.

Note phase completion if all Phase 4 tasks are now passed/superseded.

## Step 4: Evaluate Diagrams

The cef-4-review task itself has `diagrams: []`, but if review-fix touched `ConfigTransformer.php` or React reconciliation, the `architecture/crud-operations.md` diagram (already flagged as potentially affected by cef-4-1) may need further updates.

Read `.claude/diagrams/architecture/crud-operations.md` and assess:

- **No impact** if review-fix only made cosmetic or single-line corrections that do not change the documented flow
- **Minor update** if review-fix added a guard or restructured a step the diagram already shows — invoke `/mermaid-diagram update .claude/diagrams/architecture/crud-operations.md "Review-fix in cef-4-review adjusted <brief>"`
- **Major update** if review-fix substantially changed the children/repeater/reconciliation flow — invoke `/mermaid-diagram update-status .claude/diagrams/architecture/crud-operations.md outdated "Review-fix in cef-4-review changed <brief>"`
- **Uncertain** — flag with `update-status outdated`

Skip this step if review-fix did not run (Decision 1 was APPROVE).

## Step 5: Craft the Commit Message

Format: `[task-id]: type - brief summary`. Type: `review` (canonical for review-task commits per Phase 1/2/3 precedent).

Suggested for APPROVE path:

```
[cef-4-review]: review - Mark Phase 4 passed, record session-{NNN}

Phase 4 review approved. All five drift-fix tasks (cef-4-1..5) resolved their
respective findings without cross-task regressions. <Brief note on lesson and
template-catalogue decisions if any were applied>.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

Suggested for REQUEST_CHANGES + remediation path:

```
[cef-4-review]: review - Mark Phase 4 passed, record session-{NNN}

Phase 4 review approved with REQUEST_CHANGES remediation applied: <brief
description of remediation scope>. <Brief note on lesson and template-catalogue
decisions if any were applied>.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

Suggested for BLOCK path:

```
[cef-4-review]: review - BLOCK Phase 4, mark <task-id> failed

Phase 4 review surfaced a critical issue in <task-id>: <brief>. Marked failed
in tasks/index.yaml; phase boundary not crossed. Phase 5 cannot start until
remediation completes.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

First line under 72 characters. Adapt body to actual outcomes via reading the handoffs and `git status` + `git diff --stat`.

## Step 6: Write Process Reflection

Write `.claude/specs/config-editor-fixes/tasks/cef-4-review/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Output Format

Return per `.claude/templates/handoff/documentation-result.md`. Include:

- Session path and number
- Status updates applied (cef-4-review status, failure_count, current_phase, next_task)
- If BLOCK: which Phase 4 implementation task was marked failed
- Diagram evaluation result (no impact / minor / outdated / N/A if review-fix did not run)
- Commit message (orchestrator uses verbatim)
- **Phase completion note**: if Phase 4 just completed (all six tasks passed/superseded), explicitly state that Phase 5 is unblocked AND that the human must run `/create-next-task` before `/work-next` can dispatch cef-5-1
