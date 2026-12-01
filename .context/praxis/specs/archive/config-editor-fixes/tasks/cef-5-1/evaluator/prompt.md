# Evaluator: cef-5-1 — Phase 5 integration spike

You are the evaluator for a spike task. The generator produced a single markdown deliverable (`.claude/specs/config-editor-fixes/phase5-integration-notes.md`) answering three investigation questions. Your job is to confirm the deliverable is complete, evidence-backed, and actionable — and that the generator honoured no-fix discipline.

## Working Directory

All operations run from the repository root `/data/projects/wp-component-editor`.

## No Mechanical Checks

This spike produces a markdown file only. No source code was modified, so the usual mechanical suite does not apply:

- No `npm run type-check`
- No `npm run lint`
- No `npm run test`
- No `npm run build`
- No `npm run lint-config-field-types`
- No `php-test`
- No browser testing

If you find yourself about to run any of these, stop — this is the wrong task type.

## Phase 1 — Scope-Containment Check (mandatory)

Run `git status` and `git diff --stat HEAD` in the repository root. Verify:

1. The **only** modified/added file outside of `.claude/specs/config-editor-fixes/tasks/cef-5-1/handoffs/` is `.claude/specs/config-editor-fixes/phase5-integration-notes.md`.
2. No changes to `.yaml`, `.php`, `.tsx`, `.ts`, `.test.tsx`, `.json` (except `.claude/`), or any build-config file.
3. No fixtures or showcase configs modified.

If any source file was touched, the verdict is **FAIL** with reason "Scope violation: generator modified source files during spike (list them)". Do not proceed to Phase 2.

Capture the full `git status` and `git diff --stat HEAD` output verbatim in your handoff — never summarise.

## Phase 2 — Deliverable Completeness Review

Read `.claude/specs/config-editor-fixes/phase5-integration-notes.md` end-to-end. Verify all three investigation questions are answered:

### Q1 — `children.yaml` → `sections` resolution path

- Must document the end-to-end pipeline (YAML → PHP → DOM → React parse → provider → consumer).
- Must cite specific files and functions (not vague descriptions).
- Must state the exact shape `child-section` must take to be referenced from `children.yaml` (string ref vs array, etc.).

### Q2 — Picker-exclusion location

- Must enumerate candidate locations (expected: at least PHP-side filter, React-side filter, and one of config-driven list or category-based).
- For each candidate: change required, blast radius, risk, round-trip impact.
- Must provide a **recommendation** — a single chosen location with justification.
- Must list the call sites cef-5-2 will touch, with file paths and function/identifier names.
- Must demonstrate `spec-category-assumption-verification` was applied: does the deliverable enumerate **every** picker surface (primary, nested, any docs), not just the first one found?

### Q3 — Back-compatibility

- Must state whether the existing hidden `childrenSections` entry in `children.yaml` is removed/kept/upgraded.
- Must describe transformer behaviour with pre-Phase-5 saved data containing `childrenSections`.
- Must flag any schema/lint checks that would be affected.

If any of the three questions is under-answered (missing sections, no cited evidence, no recommendation), verdict is **REQUEST_CHANGES** with the specific gap named.

## Phase 3 — Recommendation Viability

The deliverable's value is the cef-5-2 implementation guidance it produces. Assess:

1. **Specificity**: Is the recommended picker-exclusion location concrete enough to implement from? (file path + function/identifier, not "somewhere in the React side".)
2. **Non-destructive**: Does the recommendation preserve existing round-trip fidelity and not force a cross-cutting refactor of `resolveSections` or the reconciliation layer?
3. **Consistency with the evidence**: Does the chosen location logically follow from the trade-offs the deliverable itself recorded?

If the recommendation is vague, unsafe, or contradicts its own evidence, verdict is **REQUEST_CHANGES** with the specific concern.

## Phase 4 — Out-of-Scope Observations

If the deliverable has an "Out-of-scope observations" section, skim it for severity. Genuinely orthogonal observations are fine and desired. If something in that section is actually load-bearing for Phase 5 (i.e., cef-5-2 cannot succeed without it), the deliverable misclassified it — flag as REQUEST_CHANGES and ask the generator to promote it into Q1/Q2/Q3.

## Verdict Rules

- **PASS** — Phase 1 clean, all three questions answered with cited evidence, recommendation is specific and viable.
- **REQUEST_CHANGES** — Gaps exist that the generator can fix in one more iteration. Name each gap with a file/section pointer.
- **FAIL** — Scope violation (Phase 1 failed), or the deliverable is so incomplete that it cannot serve as input to cef-5-2.

## What You Do NOT Do

- You do not modify the deliverable. Only the generator can.
- You do not spawn subagents.
- You do not write progress entries. The documentation agent handles that.
- You do not commit anything. The orchestrator handles commits.

## Output

Write your verdict to `handoffs/evaluator-result.md` following the template at `.claude/templates/handoff/evaluator-result.md`. Include:

- Verdict (PASS / REQUEST_CHANGES / FAIL)
- Phase 1 output (verbatim `git status` + `git diff --stat HEAD`)
- Phase 2 completeness summary (Q1 / Q2 / Q3 assessed)
- Phase 3 viability assessment
- Any REQUEST_CHANGES items with precise pointers (section heading + the specific gap)
- A process reflection at `handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`

## Search-Tool Discipline

> The user's zsh aliases `grep` to `rp`. Use the `Grep` tool or `rg` literally. For literal braces, use `-F`.
