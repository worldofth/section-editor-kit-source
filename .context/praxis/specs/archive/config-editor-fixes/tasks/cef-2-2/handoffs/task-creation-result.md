---
task_id: cef-2-2
title: "Remove dev harness (src/dev/, dev.html, dev:harness, lint-config-dev)"
phase: 2
template_variants:
  generator: templates/generator/refactor.md
  evaluator: templates/evaluator/prompt.md
  documentation: templates/documentation/standard.md
customisations_count: 4
validations: [type-check, lint, test, build]
lessons_prescribed: [refactors-replace, out-of-scope-validation]
---

# Task Creation Result — cef-2-2

## Task Overview

**Title**: Remove dev harness (src/dev/, dev.html, dev:harness, lint-config-dev)
**Phase**: 2
**Complexity**: 2hr
**Dependencies**: `cef-2-review` (passed)

This task exists because `cef-2-review`'s human-decision handoff skipped lesson candidates L2a (out-of-scope-mirror trap) and L2b (validation-array drift after policy change) in favour of removing the dev harness entirely — the root cause both lessons described. With the harness gone, neither trap can recur. `cef-3-1`'s dependency was updated from `[cef-2-review]` to `[cef-2-2]` so the Phase 3 round-trip audit runs against a dev-harness-free tree.

## Template Catalogue Patterns Referenced

**Generator — `templates/generator/refactor.md` (adapted).** Chosen because this is a deletion-style refactor — the old approach (the dev harness) is being removed rather than replaced with something new. `refactor.md`'s central discipline ("delete the old approach; do not keep both paths") is exactly the attitude the task requires. Adaptations:

- Added a task-specific Predecessor Output section summarising `cef-2-review`'s APPROVE verdict and citing the human-decision handoff that scoped this task.
- Added a pre-deletion import-verification step (`rg` for production imports of `src/dev/`) so the generator confirms the "harness is standalone" assumption before `rm`-ing.
- Expanded the "What Stays" section into named boundaries (site/, field components, memory files, skill-analysis/, scripts/lint-config.js) so the generator does not accidentally over-delete.
- Moved the authoritative file list to a sibling static context file (`generator/target-files.md`) so the prompt focuses on method and the list is readable and editable.
- Added an explicit grep-verification step after deletion, with an allow-list of paths where hits are expected (specs, lessons, memory, skill-analysis, dist, node_modules, site, .git).

**Evaluator — `templates/evaluator/prompt.md` (adapted).** Default evaluator, adapted to this task's footprint:

- **Stripped** Phase 2 (browser testing) entirely — `browser` is not in the validations array and the harness has no WordPress-side flow.
- **Stripped** save-round-trip and byte-level-diff sections — not a save-path task.
- **Stripped** PHP qualitative review dimensions — TypeScript/React stack only.
- **Added** a deletion-completeness checklist (per-file verification that each deletion landed) to Phase 3.
- **Added** a scope-containment checklist (per-boundary verification that nothing outside the target list was touched) to Phase 3.
- **Added** a repeat grep-verification using the generator's patterns so the evaluator independently confirms the import graph is clean.

**Documentation — `templates/documentation/standard.md` (verbatim with task-specific header).** No deviation expected from a tightly-scoped deletion task. The documentation prompt points the agent at the standard template and adds task-specific notes (session number handling, task_status_intent semantics, phase-progression logic, commit message format).

## Validations Rationale

`[type-check, lint, test, build]`.

- **type-check**: deleting `src/dev/` removes TypeScript files from the project. The type-check should still pass — nothing outside `src/dev/` imports from it (pre-verified). If it fails, an unexpected import exists and the generator should surface it.
- **lint**: same rationale — lint over the remaining source. Ensures no dangling import statements or unused references survived the deletion in any untouched file.
- **test**: runs the full test suite (1540 tests as of cef-2-review). Nothing in the test suite should reference `src/dev/`. If any test file imports from the harness, it would fail to load and this surfaces it.
- **build**: the production build entry is `src/main.tsx` (and `src/preview/preview.ts`), neither of which touches `src/dev/`. Build output should be byte-identical to the pre-task state. If the build now fails or produces different output, something was either deleted that shouldn't have been or Vite was misconfigured.
- **browser**: NOT included. The harness is the only thing that exercised a browser-facing dev route; removing it removes the surface. The WordPress admin flow continues to work and is verified in other tasks (cef-1-2, future cef-4-x, cef-5-x).

All four commands are confirmed present in `.claude/config/commands.json`.

## Prompt Design Choices

- **One static context file (`generator/target-files.md`) rather than a long prompt.** The prompt and the target list serve different purposes: the prompt describes method and discipline, the list describes targets. Separating them keeps each scannable and makes later edits (e.g., adding a newly-discovered reference) a surgical edit to the list alone.
- **Predecessor Output section is factual and narrow.** It states what cef-2-review produced and what that means for cef-2-2 (the scoping decision), plus four pre-verified facts about current repo state. It explicitly instructs the generator to re-verify before editing — the snapshots could be stale by the time the task runs.
- **"What Stays" is duplicated across prompt and target-files.md.** Intentional. The prompt's version is discipline-framed ("if you find yourself editing outside these boundaries, stop"); the target-files.md version is reference-framed ("here are the exact paths"). Both perspectives reinforce the same boundary.
- **Out-of-scope-validation lesson is applied behaviourally, not just named.** The prompt describes the exact FAIL-and-flag pattern the generator should follow when encountering unexpected references, including verbatim wording. This makes the lesson concrete rather than aspirational.
- **Evaluator has independent grep verification.** The evaluator re-runs the same five ripgrep patterns the generator used, against the same allow-list. If the generator missed a reference, the evaluator's grep catches it. This is defence-in-depth: the scope-containment check (nothing outside the target list was edited) + the grep check (nothing outside the allow-list still references the harness).

## Concerns and Risks

- **Target-list discovery during authoring (resolved).** An initial phase-review pass surfaced three references the original target list missed: `README.md:53`, `.claude/templates/composition-diagram.md:144`, and `.claude/templates/evaluator/php-evaluator.md:133-140`. Without these on the target list, the generator's post-deletion grep would have triggered the `out-of-scope-validation` FAIL-and-flag pattern and halted. All three were added to `generator/target-files.md` with specific edit instructions (delete the script-documentation line from README's Testing section; rewrite the fixture-path callout bullet in composition-diagram.md to drop the mirror clause; delete the entire `### Fixture Path` subsection in php-evaluator.md). The generator prompt's Predecessor Output section now enumerates all five non-src/dev files requiring edits.
- **`ARCHITECTURE.md` pruning is structural, not prose-level.** The target-files.md instruction is now concrete: delete the `## Dev Harness` section header plus its single paragraph. No prose stitching is needed — surrounding sections stand alone. This removes the earlier qualitative ambiguity. Evaluator check updated to verify the header is gone and surrounding sections join cleanly.
- **Vite config assumption.** The prompt states "vite.config.ts contains no explicit references to dev.html or src/dev/" based on pre-task grep. If that assumption becomes false (e.g., a future vite upgrade adds automatic HTML entry detection that's configured explicitly), the generator must re-verify. The prompt instructs re-verification.
- **`skill-analysis/` snapshots are historical and left intact.** An evaluator running its scope-containment grep will see hits in `skill-analysis/` and must recognise those as allow-listed. If the allow-list is wrong, the evaluator would falsely flag them. The allow-list explicitly names `skill-analysis/` to prevent this.
- **Retry behaviour on the deletion.** If the generator's first attempt partially deleted (e.g., removed `src/dev/` but didn't finish the `package.json` edit), the second attempt sees a partial state. The generator prompt's retry instruction says to run `git status` / `git diff` first and apply targeted fixes rather than restarting — essential for deletions, where you can't "redo" a successful `rm`. If the first attempt's evaluator failure is only in the lint/type-check phase, the second attempt is simply a clean-up of remaining edits, which is fine.
- **No browser validation.** If the harness removal somehow broke the main app build (e.g., a deleted file was actually imported by main-app code), the build check catches it — but a visual regression in the main app would not be caught. Acceptable risk because (a) the harness is standalone per pre-task verification, and (b) future tasks (cef-4-x, cef-5-x) exercise the main app browser flow.

## Referenced Lessons — Summary

- **`refactors-replace`** (weight 3, process) — the clean-cut discipline: remove old approach entirely, don't keep commented-out stubs. Embedded in the prompt's "Do not keep stubs" rule.
- **`out-of-scope-validation`** (weight 4, process) — unexpected references outside the target list must be flagged, not silently fixed or skipped. Embedded in the prompt's verbatim FAIL-and-flag pattern.
