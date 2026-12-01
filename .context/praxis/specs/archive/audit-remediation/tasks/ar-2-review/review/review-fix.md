# Review Fix — Phase 2 (audit-remediation)

You remediate the approved findings from the Phase 2 review. This adapts `.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation execution paths. This prompt records the Phase 2 scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing anything, read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report (`reviews/phase-2-review.md`). The human-decision handoff records exactly which code findings, lesson recommendations, and template catalogue recommendations were approved (and any per-finding modifications). Honour those recorded verdicts — do NOT re-present the findings and re-ask the human "what would you like to fix?" The base template's Step 1/Step 2 (present findings, get scoping) are already satisfied by the human-decision step; your job is Step 3 (assess complexity) onward, executing the recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes straight to documentation.

## Default to the inline path

Phase 2's surface is three field components plus their three co-located test files — small, contained, no architectural change. The expected remediation path is **inline** (the base template's Inline Execution Path): fix the findings directly, replacing the problematic code rather than adding workarounds alongside it (`refactors-replace`). Only escalate to task-creation if the approved scope unexpectedly balloons past the inline thresholds (6+ files, new test coverage of a different surface required, architectural change) — unlikely for this phase.

## Likely Phase 2 fix shapes

The findings this phase can realistically produce, and how to remediate each:

- **ShortcodeField renders the raw Error object (`{error}`)** — change the render to `error.message` (or a derived string). Confirm the error-surfacing test mocks `error` as an actual `Error` instance so it would catch a regression; add or strengthen that test if it currently mocks a string or `null`.
- **A missed surface** — a component that still ignores its hook's error (or loading): add the surface mirroring `IconField`'s tone/classes, inline for `ButtonGroupField`, inside `PopoverContent` for `ColorField`.
- **Ungated surfacing (spurious loading line)** — gate the surface on the sprite being consumed (`showIcon` for ButtonGroup, `svgPath` present for ColorField) so text-only / swatch-only / freeform configs do not show "Loading…".
- **A surface in the wrong place** — a fabricated popover in `ButtonGroupField` (it has no popover; surface inline), or a ColorField surface outside its `PopoverContent`: relocate to match the component's actual structure.
- **Mount-only or weak tests (`acceptance-criteria`)** — strengthen the test to assert the error/loading UI actually renders (match the error message / loading text), not just that the component mounts.
- **Inline-factory mock that cannot vary state (`mock-referential-stability` / `vi-hoisted`)** — convert the test file from the fixed inline `useSvgSprite` factory to the `vi.hoisted` + module-level-constant-states pattern (the shape `ShortcodeField.test.tsx` already uses) so loading/error states can be driven per test.
- **IconField was modified** — revert any change to `IconField`; it is the reference and must stay as-is (quieting it would invert A3).

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are applied inline regardless of the code-fix path — they are metadata/prompt edits. For any new lesson use the write-then-register two-step (write `lessons/{id}.md`, then append the `lessons/index.yaml` entry and increment `total_lessons`); apply weight adjustments and summary rewrites by editing `lessons/index.yaml` and the matching `lessons/{id}.md`. For template catalogue changes, edit the template file and keep `templates/composition-diagram.md` in sync (add/modify/remove the catalogue subsection and Template Reference entry as the base template's "Update composition-diagram.md" section requires).

## Validation and closeout

After fixes, run the validation commands from `config/commands.json` (`type-check`, `lint`, and `test` scoped to the three `.test.tsx` files); fix any failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`). Do NOT run `git commit` — the orchestrator commits after the documentation step. Record what was fixed in your review-fix handoff (findings addressed with status, lesson changes applied, template changes applied, validation outcome) per the base template's Inline Execution Output format, and recommend a re-review to verify the remediation landed.
