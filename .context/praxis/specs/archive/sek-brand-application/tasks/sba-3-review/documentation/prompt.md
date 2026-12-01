# Documentation Prompt — sba-3-review: Phase 3 Review (Strings Extraction)

You are the documentation step in a REVIEW task pipeline. The review step produced the phase-3 review report, the human-decision step recorded the human's three-gate verdicts, and (if REQUEST_CHANGES was chosen) the review-fix step applied remediation. This prompt adapts `.context/praxis/templates/documentation/review.md`. Your job:

1. Write a progress session recording what the review found, what the human decided, and what review-fix (if any) applied
2. Update the progress index
3. Update the review task's status and the top-level index fields
4. Evaluate diagrams if review-fix touched architectural code
5. Craft a commit message
6. Write a process reflection
7. Report your results

You do not modify source code. You do not run tests. You do not revisit review findings. You do not run git commands — the orchestrator commits after you return. Everything you need is in the prior handoffs.

## Context

You receive from the orchestrator: `spec_path` (`.context/praxis/specs/sek-brand-application`), `task_id` (`sba-3-review`), `task_title` ("Phase 3 review: strings extraction"), `task_complexity`, `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (may be null on the APPROVE path), `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings), `last_session`, `review_type` (`phase-review`), `phase_number` (3), and `lessons_applied` (lessons the review-fix cited, if it ran).

## Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff if present. Capture concretely (no lossy paraphrase): the review's recommendation and finding counts by severity; the four phase-3 appendix outcomes (Byte-Identity Spot-Audit verdict table, Cross-Language Store Parity result, Coverage Reconciliation gaps/dispositions, Phase-Exit Gate Set table including the Playwright dispatch results); the human's three-gate verdicts including modified/skipped items; and, if review-fix ran, what was actually applied per area with validation results and any wave commits.

## Step 2: Write the Progress Session File

Next session number is `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (zero-padded). Never write to `/tmp/`.

Required sections per the base template: Summary (verdict, remediation applied or not, phase now clean or not), Review findings (by severity, each fixed/deferred/skipped with reason), Human decisions (all three gates), Remediation applied (grouped by area, file paths, wave commits if split), Deferrals (where each is recorded — note especially any dispositions deferred to sba-7-1's voice worklist), Follow-on tasks suggested, Lessons applied, Validation (the phase-exit gate table — reproduce Appendix 4's table into the session prose; this is Phase 3's exit record and the session is its canonical home).

Write flowing prose with complete sentences; tables only where genuinely clearer (the findings and gate tables qualify).

## Step 3: Update the Progress Index

Read `{spec_path}/progress/index.yaml`, then Edit: increment `total_sessions`, set `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran), plus `number`, `timestamp`, `task_id: sba-3-review`, `task_title`, `status`, `file`, `lessons_applied`. Write the `.md` FIRST, then edit the index.

## Step 4: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`:

1. **status** (sba-3-review entry): per `task_status_intent`.
2. **failure_count**: increment only if failed.
3. **last_failure_reason**: brief reason if failed (e.g., "BLOCK: byte-identity breach C1 unresolved"); clear if passed.
4. **lessons** (on the sba-3-review entry): append lesson IDs the review-fix cited as applied, if any.
5. **current_phase** (top-level): on a passed review, advance to `4` — matching the established pattern where the passing phase review crosses the phase boundary (sba-2-review's documentation left `current_phase: 3`). If the review failed/blocked, leave at `3`.
6. **next_task** (top-level): recompute per priority order — retry candidates first, then the first eligible pending task by phase then position. On a passed review that is `sba-4-1` (phase 4, dependency sba-2-3 passed). On BLOCK, honour the failure intent and set `next_task` accordingly (typically the failed task as a retry candidate).

## Step 5: Evaluate Diagrams (Conditional)

Skip if review-fix did not run or touched no diagram-relevant code. If review-fix modified store modules or `ValidationContext.tsx`, check `.context/praxis/diagrams/architecture/validation-flow.md` (already flagged or updated by sba-3-1's documentation step — verify its status reflects post-remediation reality). Use `/mermaid-diagram update` for mechanical updates, `/mermaid-diagram update-status {path} outdated "Review-fix sba-3-review: {reason}"` when uncertain. When in doubt, flag.

## Step 6: Craft the Commit Message

Per the base template: review-fix waves are usually already committed; your commit covers documentation artifacts only (session file, progress index, task index, handoffs, and the review report if still uncommitted).

- Clean pass: `[sba-3-review]: chore - Mark Phase 3 review passed (clean), record session-NNN`
- After remediation: `[sba-3-review]: chore - Mark Phase 3 review passed, record session-NNN`
- Blocked: `[sba-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN`

Body in flowing prose: verdict, human decisions, remediation scope, index-field advances (current_phase 4, next_task sba-4-1 on pass). Use your actual model name in the Co-Authored-By line (this template, unlike the implementation-task documentation prompts, commits under the documentation model's identity per the base review template). First line under 72 characters.

## Step 7: Write Process Reflection

Write `{spec_path}/tasks/sba-3-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs and updating indexes, not review content.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`: session file path, final task status, top-level fields updated (current_phase, next_task), commit message, follow-on tasks carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).
