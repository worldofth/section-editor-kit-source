# Documentation — cef-8-review (Phase 8)

You are the documentation step for a **review task**. Follow `.claude/templates/documentation/review.md` for the canonical flow — read prior handoffs, write progress session, update progress index, update task status and top-level index fields, evaluate diagrams, craft commit message, write process reflection.

cef-8-review is the spec's closing phase review. The documentation step closes out cef-8-review and advances `next_task` to `cef-final` so spec closure can proceed.

## Context

The orchestrator passes:

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-8-review`
- `task_title`: "Phase 8 review — Full end-to-end through the config editor (Arc B)"
- `task_complexity`: 1hr
- `review_handoff`: path to `handoffs/review-result.md`
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md` (if REQUEST_CHANGES triggered review-fix; absent if APPROVE)
- `task_status_intent`: derived from human decision + review-fix outcome:
  - `passed` if APPROVE, or REQUEST_CHANGES + successful remediation
  - `failed` if BLOCK, or REQUEST_CHANGES with unresolved findings
- `last_session`: current last session number from progress index
- `review_type`: `phase-review`
- `phase_number`: 8
- `lessons_applied`: any lessons review-fix cited as applied

## Session Content

Write `progress/session-{NNN}.md` capturing:

- **Summary**: one-or-two-sentence outcome — review verdict (APPROVE / REQUEST_CHANGES / BLOCK), whether remediation ran, whether Phase 8 is now clean, cef-8-4's spec-closure readiness verdict propagated through.
- **Review findings**: organized by severity (Critical / High / Medium / Low) per the review report. For each, state whether it was fixed, deferred, or skipped; for deferrals/skips, why.
- **Human decisions**: what the human approved/modified/skipped across all three gates (code findings, lessons, template catalogue).
- **Remediation applied**: what review-fix changed (if it ran), grouped by area (code / tests / meta-config / templates / lessons). Cite file paths.
- **cef-8-5+ tasks authored** (if review-fix authored them): task IDs, titles, scope each covers, dependency graph.
- **Deferrals**: findings deferred to future work (follow-up spec, deferred cef-8-5+, etc.).
- **Follow-on tasks suggested**: any additional work review-fix flagged but did not execute.
- **Lessons applied**: lessons review-fix cited as influencing its approach.
- **Validation**: final type-check / lint / test results for review-fix waves (if they ran).
- **Spec closure verdict**: copied from cef-8-4 via the review report — READY / BLOCKED / PARTIAL, plus whether Phase 8 review's verdict propagated it honestly.

Write as flowing prose with complete sentences. Use markdown for inline code references and simple headings. Tables only where genuinely clearer (e.g., findings-by-severity breakdown).

## Progress Index Update

Edit `progress/index.yaml`:

1. Increment `total_sessions` by 1
2. Update `last_session` to new session number
3. Append session entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: cef-8-review
    task_title: "Phase 8 review — Full end-to-end through the config editor (Arc B)"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, ...]
```

`type`: `review` for clean APPROVE; `review-fix` when review-fix ran.

Write the `.md` file first, then edit `index.yaml` — two-step pattern so the index never references a missing file.

## Task Status and Index Updates

Update `tasks/index.yaml`:

**Task-level (find `cef-8-review` entry):**

- `status`: honour `task_status_intent` (`passed` or `failed`)
- `failure_count`: increment on failure; unchanged on pass
- `last_failure_reason`: populate on failure (e.g., "Critical finding C1 unresolved after review-fix"); clear on pass
- `lessons`: append any lesson IDs review-fix cited as applied

**Top-level:**

- `current_phase`: if cef-8-review is passed and Phase 8's `current_phase` value is still below 8, advance to 8. (Already 8 from earlier Phase 8 tasks; this is belt-and-braces.)
- `next_task`: recompute per priority order:
  - (a) retry candidates (failed + count < 3)
  - (b) first pending with satisfied dependencies
  - If all tasks passed/superseded/failed-terminal: set to `null`
  After cef-8-review passes, `cef-final` typically becomes `next_task` (its deps are cef-review-full + cef-7-review + cef-8-review, now all satisfied). If cef-8-5+ tasks were authored inline, `next_task` is the first of those instead.

## Diagram Evaluation

`diagrams: []` on cef-8-review. Skip unless review-fix touched architectural code that affects existing diagrams (`architecture/crud-operations.md`, `architecture/recursive-nesting.md`). If so, flag outdated with `/mermaid-diagram update-status`.

## Commit Message

In the usual review flow, review-fix already committed its wave(s) before the documentation step. Your commit covers just the documentation artifacts — session file, updated progress index, updated tasks index, handoff artifacts, and (if still uncommitted) the review report itself.

**For APPROVE:**

```
[cef-8-review]: chore - Mark Phase 8 review passed (clean), record session-NNN

Phase 8 review APPROVE'd; no remediation required. cef-8-4 spec-closure
verdict: <READY | PARTIAL>. Advance current_phase to 8, next_task to
<cef-final | cef-8-5>, and register session-NNN.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

**For REQUEST_CHANGES + successful remediation:**

```
[cef-8-review]: chore - Mark Phase 8 review passed, record session-NNN

Close out cef-8-review now that review-fix waves have landed. Update
task index to status=passed with applied lessons, advance next_task
to <cef-final | cef-8-5>, and register session-NNN covering review
verdict, human decisions, and remediation scope.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

**For BLOCK:**

```
[cef-8-review]: chore - Mark Phase 8 review failed (blocked), record session-NNN

Block reason: <brief — e.g., "cef-8-4 verified Arc-B regressed on F-4 HEADLINE sectionId, requires human-authored fix before spec closure">.
Task failed; human intervention required.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

Use your actual model name. First line under 72 chars.

## Process Reflection

Write `handoffs/process-reflection-documentation.md` per `handoff/process-reflection.md`. Focus on friction reading the review + human-decision + review-fix handoffs, resolving task_status_intent, computing next_task when both cef-final and cef-8-5+ are possible candidates. Do not describe review content — that's in the session.

## Output

Return results per the documentation result handoff format. Include:

- Session file path
- Final task status (passed | failed)
- Top-level index fields updated (current_phase, next_task)
- Commit message
- cef-8-5+ tasks authored (if review-fix created them)
- Spec closure readiness (next step is cef-final if clean)
- Whether a re-review is recommended (usually yes for REQUEST_CHANGES outcomes with non-trivial remediation)
