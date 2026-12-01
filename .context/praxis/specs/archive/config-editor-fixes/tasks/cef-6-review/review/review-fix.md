# Review Fix: cef-6-review — Phase 6 (Two-tab field editor UX)

You are remediating findings from the Phase 6 review report at `.claude/specs/config-editor-fixes/reviews/phase-6-review.md`. The human-decision step has already been completed; the verdicts are in `handoffs/human-decision-result-{N}.md`.

## Authoritative Methodology

Follow `.claude/templates/review/review-fix.md` for the full remediation methodology — context loading, scoping presentation, fix-all rules (every severity counts), inline-vs-task-creation routing, lesson-index editing, template-catalogue editing.

This file is a thin phase-6 adaptation: read the human-decision handoff to discover the scoped decisions (do NOT re-ask the human — the orchestrator already ran the human-decision step), then execute the remediation.

## Phase-6-Specific Notes

### Likely scope of code fixes

Phase 6 is render-layer-only. Findings will tend to cluster around:

- **Implicit-grouping-discipline violations** — if the generator added a `config.type === 'tab' | 'tabs' | 'sections'` special-case as a safety net, the remediation is to remove it. The partition should be purely data-driven on `COMMON_OPTION_HANDLES` membership. Inline fix, one file.
- **Handle-accuracy issues in cef-6-1's constant** — if the constant declares fewer or more than five handles, or a handle is misspelled, the remediation is to edit the constant in `src/components/fields/FieldRenderer.tsx` to match `text.yaml`'s declarations exactly. Five-line edit.
- **Integration-site relocation** — if the partition landed in the wrong layer (e.g., inside `FieldRenderer.tsx` instead of `ComponentBody.tsx`), the remediation is to move the partition. The move is mechanical — remove from the wrong site, insert in the right site, update tests.
- **Premature-abstraction cleanup** — if a new utility file was introduced for the partition (e.g., `src/lib/fieldPartition.ts`), the remediation is to inline the partition at the call site and delete the file. Cross-reference the `premature-abstraction` lesson's origin story — Phase 3 of an earlier spec had the same smell and was resolved the same way.
- **Missing browser scenario** — if the evaluator's negative case (tab/tabs/sections single-view) was not exercised, the remediation is to re-run browser scenarios with the missing case added. The evaluator pipeline's `browser` phase handles re-verification on the next iteration, so this may be a "re-iterate the task" rather than an inline fix.
- **Fixture corruption from Scenario F** — if Scenario F saved through a shipped fixture and left mutations in the working tree or a commit, the remediation is to restore the fixture from HEAD (`git checkout -- <path>`) and document the Scenario F clone/stash pattern in the evaluator's handoff for future iterations. If the corruption was already committed upstream, consult the human before force-pushing — this is the Phase 5 incident recurrence and deserves extra care.

### Likely scope of lesson edits

Phase 6's prescribed lessons (`portal-container-radix`, `premature-abstraction`) are well-established. Remediation is unlikely to require lesson edits beyond:

- Reinforcement notes in one of the detail files if Phase 6 produced a new validation or counter-example worth recording.
- A new lesson if the human approved **"Implicit grouping beats explicit layout-type fencing"** in Decision 2 — catalogue it with an origin story citing cef-6-2's resistance to adding a tab/tabs/sections special-case. Follow the lessons-index + detail-file pattern from `.claude/templates/lesson-detail.md`.

### Likely scope of template-catalogue edits

Most-likely outcome: no catalogue change. `templates/generator/react-component.md` covered this work shape without obvious gaps, and `templates/evaluator/prompt.md` already has strong fixture-isolation rules (the Phase 5 incident was already encoded).

Possible small updates:

- **`generator/react-component.md`**: add a short subsection describing "consuming a predecessor's exported constant" (import path + tuple-to-Set membership pattern) if Decision 3 approved the addition. Small paragraph-level edit.
- **`composition-diagram.md`**: if Decision 3 approved, add a catalogue note describing the "implicit grouping via handle membership" pattern for future tasks that need to partition rendering without YAML-level overrides.

Do not create new template files unless the human explicitly approved a new variant. Lightweight catalogue updates fit inside review-fix; a full new template is usually a standalone task.

### Closing-out bookkeeping

Phase 6 is the final implementation phase. After review-fix (if any) completes:

- The documentation step will update cef-6-review's status to `passed` (or `failed` if BLOCK was the verdict).
- The orchestrator advances to `cef-review-full` (the full-spec review) next.
- The human-decision handoff should note in its "Routing" section that the spec is now ready for cef-review-full, barring unresolved findings.

If the review's "Spec Closure Readiness" section flagged unresolved concerns, document them in the review-fix handoff so cef-review-full reads them as input.

## Commit Discipline

The orchestrator owns commits — do not `git add` / `git commit`. After all remediation edits are complete, emit the result handoff so the orchestrator can stage and commit.

## Lessons to Apply During Remediation

If the remediation involves removing a tab/tabs/sections special-case branch, apply the `refactors-replace` principle: delete the branch entirely, do not keep it as a "disabled" conditional or fall-back path. The implicit-grouping architecture is the contract.

If the remediation involves deleting a utility file, apply `premature-abstraction` directly — inline the logic at the one call site, delete the utility file, remove any barrel entry, and ensure no stale import references remain.

## Output Format

Follow `.claude/templates/review/review-fix.md` §Output section. Sections:

1. **Scoped decisions honoured** — restate what the human-decision handoff authorised and what was out of scope
2. **Findings remediated** — per finding: what was changed, where, how verified
3. **Findings not remediated** — per finding skipped: the scoping decision from the human that excluded it
4. **Lesson-catalogue edits** — files touched, summary of changes
5. **Template-catalogue edits** — files touched, summary of changes
6. **Validation re-run** — type-check / lint / test / build results after remediation
7. **Spec closure readiness** — restate whether the phase now clears for cef-review-full

Write the handoff to `.claude/specs/config-editor-fixes/tasks/cef-6-review/handoffs/review-fix-result-{N}.md` (N = iteration).

## Process Reflection

After writing the handoff, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-6-review/handoffs/process-reflection-review-fix.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you remediated.
