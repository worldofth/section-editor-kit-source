# Documentation: cef-3-1 — Round-trip audit

You are the documentation step for cef-3-1. Follow the standard documentation template at [.claude/templates/documentation/standard.md](.claude/templates/documentation/standard.md) as your base. A few task-specific notes are below — read them before executing the standard flow.

## Task-specific notes

**The deliverable is `findings.md`, not a code change.** Your progress session should capture the headline counts from findings.md (N data-loss items, M shape-drift items, grouped cosmetic categories) and the generator's assessment. Quote the Summary paragraph from findings.md if it reads cleanly. Do NOT re-summarise the full findings document — point readers at the file and state its path clearly.

**No diagram updates are expected.** The task's `diagrams` array is empty. Skip Step 4 of the standard template.

**Next-task computation.** On a passed audit, `next_task` is `cef-3-review` (the phase-3 review task). On a failed audit — which for this task means either a scope violation (generator fixed something) or unresolvable findings.md structural issues — set the task to `failed`, increment `failure_count`, and write `last_failure_reason` specifically (e.g., "scope violation — generator modified ConfigTransformer.php during no-fix audit"). Do not advance to `cef-3-review` on failure; the retry candidate is `cef-3-1` itself.

**Phase progression.** On pass, `current_phase` at the top of `tasks/index.yaml` may need to advance to `3` (it is currently `3` per the index — verify before editing and do not redundantly re-set).

**Commit message.** Follow the standard format: `[cef-3-1]: chore - Produce Phase 3 round-trip audit findings`. Prose body should note the file path (`.claude/specs/config-editor-fixes/findings.md`), the headline counts, and the fact that no source code was modified — this is a document-only task. If the generator's handoff reported any out-of-scope observations flagged in findings.md (not fixed, only flagged), mention that the observations exist and are deferred per `out-of-scope-validation`.

**Lessons applied.** Prescribed lesson is `out-of-scope-validation`. Record it in the progress session's Lessons Applied section based on what the generator reported — specifically, how the generator catalogued drifts rather than fixing them, and what was flagged under "Out-of-scope observations" in findings.md.

**Session number handling.** The progress index currently has `last_session: 6`. Your session is `session-007.md`. Write the `.md` file first, then Edit the progress index — never the other way around, per the two-step pattern documented in [.claude/templates/documentation/standard.md](.claude/templates/documentation/standard.md) Step 2.

## Output format

Return the documentation-result handoff per [.claude/templates/handoff/documentation-result.md](.claude/templates/handoff/documentation-result.md). Write the process reflection to `handoffs/process-reflection-documentation.md` per [.claude/templates/handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md).
