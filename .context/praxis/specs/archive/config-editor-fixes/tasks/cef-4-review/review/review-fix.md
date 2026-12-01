# Review Fix: cef-4-review — Phase 4 (Drift fixes)

You are remediating findings from the Phase 4 review report at `.claude/specs/config-editor-fixes/reviews/phase-4-review.md`. The human-decision step has already been completed; the verdicts are in `handoffs/human-decision-result-{N}.md`.

## Authoritative Methodology

Follow `.claude/templates/review/review-fix.md` for the full remediation methodology — context loading, scoping presentation, fix-all rules (every severity counts), inline-vs-task-creation routing, lesson-index editing, template-catalogue editing.

This file is a thin phase-4 adaptation: read the human-decision handoff to discover the scoped decisions (do NOT re-ask the human — the orchestrator already ran the human-decision step), then execute the remediation.

## Phase-4-Specific Notes

### Likely scope of code fixes

Phase 4's findings will tend to cluster around:

- **Cross-task regression evidence** — if a Phase 4 task regressed a sibling fix, the remediation is likely an additional transformer guard or a load-path symmetry update. These are inline fixes.
- **`ConfigTransformer.php` code-quality cleanup** — multi-generator edits may have left the file with style inconsistencies, dead code, or restructuring outside scope. Inline fixes.
- **cef-4-3 hidden field implementation gaps** — if the HiddenField component renders any visible UI, or if `hidden.yaml` form-controls are wrong, inline fix.
- **cef-4-5 sweep gaps** — if the chosen SD-2b shape was not applied to all empty-array sites, inline fix completing the sweep.

### Likely scope of lesson edits

The review may suggest:

- Reinforcement notes added to `fix-all-errors.md` and `reconciliation-awareness.md` detail files
- Weight increments for lessons that demonstrably prevented Phase 4 mistakes
- New lesson candidates around coordinated multi-finding fix discipline or design-decision verification patterns

These are detail-file edits + index entries — see the template for the standard procedure.

### Likely scope of template-catalogue edits

The review may suggest:

- A new `templates/generator/coordinated-fix.md` variant if cef-4-1's bundled approach proved its worth
- An update to `templates/generator/general.md` to formalise the predecessor-handoff-runtime-read pattern
- An update to `composition-diagram.md` to add the `coordinated-fix.md` entry if introduced
- A clarification to the php-evaluator vs default selection rule if Phase 4 surfaced edge cases

These are markdown edits to files under `.claude/templates/` and `composition-diagram.md`.

### Re-review

If Decision 1 was REQUEST_CHANGES and the remediation is substantive (changes to multiple files or non-trivial design adjustments), recommend a re-review. If the changes are markdown-only or single-line transformer guards, the human may opt to skip re-review and proceed to documentation.

## Output

Write the review-fix handoff to the path the orchestrator provides at `handoffs/review-fix-result-{N}.md`. Summarise:

- What scoped decisions were honoured (from the human-decision handoff)
- What inline fixes were applied (file paths, brief diff summary)
- What lesson edits were applied (which detail files, which index entries)
- What template-catalogue edits were applied (which template files, what changed in `composition-diagram.md`)
- Re-review recommendation (yes / optional / no)

After writing the handoff, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-4-review/handoffs/process-reflection-review-fix.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Boundaries

Read the human-decision handoff for scope. Do NOT re-ask the human about scope — that step is already complete.

Run validation commands (type-check, lint, test, build, php-test) as needed to verify your inline fixes do not regress anything.

Do not run `git commit/push` — the orchestrator handles commits.
