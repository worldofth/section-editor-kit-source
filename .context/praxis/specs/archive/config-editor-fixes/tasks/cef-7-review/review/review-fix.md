# Review-Fix — cef-7-review (Phase 7)

You are remediating findings from the Phase 7 review report. The human has scoped which findings to address via the human-decision step (read its handoff to confirm scope before re-asking — see drift note in `.claude/templates/review/review-fix.md`).

For the canonical methodology — context loading, finding presentation, scoping decisions, inline-fix vs task-creation paths, validation requirements — follow `.claude/templates/review/review-fix.md`.

## Phase 7-specific notes

### Read the human-decision handoff first

The orchestrator passes both the review-result handoff AND the human-decision handoff at dispatch time. The human-decision handoff records exactly which findings are in scope (e.g., "REQUEST_CHANGES: fix H1 and all mediums; defer L3"). Do NOT re-prompt the human for scope — honour the recorded decision.

### Common cef-7-* fix shapes

If findings are about cef-7-2's kitchen-sink fixture or Blade:
- The kitchen-sink fixture is a COMMITTED test surface — modify it directly via Edit (not via a browser save round-trip).
- If the fix changes a Blade accessor pattern, run `npm run build` to confirm Sage compiles.
- If the fix changes the section YAML, run `npm run lint:config` and `npm run lint:config:field-types`.
- Do NOT mutate the fixture via the WordPress editor save path — that's cef-7-3's pattern, not appropriate for catalogue fixes.

If findings are about cef-7-0's catalogue housekeeping (lessons, templates):
- Edit the lesson detail file or template directly.
- If a lesson's index entry needs updating (weight change, new entry), follow the two-step pattern from cef-7-0's prompt: Write the .md first, then Edit `lessons/index.yaml`.

If findings are about cef-7-1's audit deliverable:
- The audit is a frozen artefact at the time of audit — DO NOT rewrite it. If the inventory was inaccurate, surface as a finding for a future spec or a follow-on task. The audit deliverable's value is its time-of-audit snapshot.

If findings are about cef-7-3's browser validation:
- The deliverable is similarly a frozen artefact. If verdicts are inaccurate, the fix is to re-run cef-7-3 with `is_retry: true` (orchestrator handles), not to edit the deliverable in place.

### Fix vs task-creation decision

Use inline fix when:
- The fix is < 30min of focused edits to ≤ 3 files
- No browser test is needed to verify (or the existing scenarios in cef-7-3 cover it)
- The fix is in catalogue (lessons/templates) or kitchen-sink fixture

Use task-creation when:
- The fix needs new code (PHP transformer, React component, data layer)
- A `cef-7-fix-N` task shape is implied by the finding (e.g., a `fail-render` verdict for a compound field)
- The fix would benefit from its own evaluator pass (browser re-verification of a specific field type)

For task-creation: append the new task to `tasks/index.yaml` with `phase: 7.fix-1` (or next available fractional phase number under 7), set `dependencies: [cef-7-3]`, set appropriate `validations`, `lessons`, `requires_human_review`. Update `next_task` to point at the new task. Then the orchestrator dispatches it via `/work-next` after this review-fix step closes.

### Out-of-scope discipline

If the human scoped REQUEST_CHANGES to specific findings, do NOT freelance into other findings even if they're "close by". The scope is the human's recorded decision, not your judgement.

## Output Format

For inline fixes: write the review-fix-result handoff per the canonical format, listing files modified and validation results.

For task creation: write the review-fix-result handoff naming the new task IDs created and confirming `tasks/index.yaml` was updated.

For mixed (some inline, some task-created): cover both in the handoff.

Then write a process reflection to `handoffs/process-reflection-review-fix.md`.
