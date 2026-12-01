# Review Fix: Phase 5 (pro Strings reshape)

Scope was pre-decided by the human-decision gate (`handoffs/human-decision-result-1.md`, response "approve all"): **zero code findings** to fix, **no lesson recommendations**, and **two approved template-catalogue edits**. This review-fix therefore made no code changes — it applied only the two template edits inline. No pro/free source, call sites, tests, rename ledger, or `.pot` file was touched.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| — | — | N/A | Review returned 0 findings at every severity (C/H/M/L all None). Nothing to remediate. |

## Deferred Findings

None — there were no findings to defer.

## Lesson Changes Applied

None. The reviewer made no lesson recommendations; the three prescribed lessons (`cross-source-schema-parity`, `refactors-replace`, `handoff-runtime-read`) were confirmed applied at srf-5-1 (session-016). No weight adjustments, summary rewrites, deprecations, or new lessons.

## Template Catalogue Changes Applied

Both are edits to **existing** template files (no file added, renamed, or removed):

- **Recommendation 1 (medium) — `templates/generator/refactor.md`**, Registry-Reshape Sub-Variant, bullet 4 ("Green-throughout vertical slice across a single sequentially-edited file"):
  - Appended predecessor-handoff **lookup-not-literal** guidance: cite the predecessor's closing `generator-result` handoff via its `handoffs/index.yaml` entry or the highest-numbered `generator-result-*.md` from the iteration Glob already documented earlier in the template — never a hardcoded `tasks/<predecessor>/handoffs/generator-result.md` literal, which embeds the `-1` iteration suffix and drifts stale even when the predecessor ran a single iteration.
  - Added a nested **Single-task cross-source-mirror re-use** sub-bullet: names the srf-5 shape directly — a whole-class reshape mirroring an already-completed sibling registry (free↔pro) reads the *sibling's* live class as the structural authority and that sibling's closing handoff (located the same lookup way), with the per-slice machinery collapsing to one whole-class pass whose aggregate old-form sweep is the whole-task contract. Origin cited: srf-4-review authored the sub-variant against the multi-slice free case; srf-5-1 is its first single-task, sibling-mirroring re-use, and its wrong-literal-path friction (`generator-result.md` cited vs `generator-result-1.md` real) is exactly what the lookup rule removes.

- **Recommendation 2 (low) — `templates/evaluator/prompt.md`**, new subsection "Positive-Confirmation Count Sweeps — Self-Documenting APIs Overcount" (inserted after the Search-Tool Discipline block, before "### Working Directory"):
  - A registry class whose own docblock demonstrates `Strings::get('key')` usage inflates the raw `rg -n 'Strings::get(' … | wc -l` count above the handoff's call-site count by exactly the number of docblock examples, so the getter-form positive-confirmation count is **advisory, not an exact equality gate**; the load-bearing gate remains the must-be-zero old-form sweep (`rg -nP 'Strings::(?!get\b)\w+\(' → zero`), which docblock references do not disturb. Reference: srf-5-1 evaluator + srf-5-review reconciling the identical 48-vs-46 gap (2 class-docblock prose references).
  - **Target-scope note:** the report's Recommendation 2 named `templates/evaluator/prompt.md` § "the reshape completeness-sweep / positive-confirmation step (where the `rg -n "Strings::get\(" … | wc -l` count-confirmation lives)". That step did **not** exist as a discrete section in the base evaluator template, nor in the specialized evaluator templates (`php-evaluator.md`, `php-cross-source-parity.md`, `sweep-verification.md`) — it lived only in srf-5-1's task-specific evaluator prompt. Honouring the report's explicitly named template-file target, the note was added to `templates/evaluator/prompt.md` as a reusable standalone subsection (the base template already carries many task-family-specific subsections, so a registry-reshape positive-confirmation note fits the established pattern).

- **Composition diagram sync:** `templates/composition-diagram.md` reviewed — **no changes needed**. No template file was added, renamed, or removed (both edits are intra-template clarifications inside files already catalogued: `generator/refactor.md` at its Registry-Reshape Sub-Variant entry, lines 143/149; `evaluator/prompt.md` at its changelog entry, line 1411). Neither template's purpose, applicability, or selection criteria changed, so the review-fix template's sync rules (which trigger on file add/rename/remove or material purpose/applicability change) do not fire — no subsection, Template Reference entry, or selection-guidance update is warranted.

## Validation

- **Code gates: not-applicable.** This is a template-markdown-only fix — no pro/free plugin source, call sites, tests, rename ledger, or `.pot` was touched, so `make test`, the pro-tree completeness sweep, and `.pot` msgid-set integrity are N/A. type-check / lint / build / browser are N/A (no TypeScript or runtime surface).
- **Post-closure-audit clause:** no runtime source changed (the fix touches only `.context/praxis/templates/*.md`), so the phase-5 review's "green at HEAD" statement is undisturbed and no closure gate set needed re-running. All code gates were already independently re-derived green by the review step (free 606/3188/1-skip, premium 281/1538; pro-tree sweep zero exit 1; pro msgid set invariant; free `.pot` byte-identical).

## Files Edited

- `.context/praxis/templates/generator/refactor.md` — Registry-Reshape Sub-Variant bullet 4: predecessor-handoff lookup-not-literal guidance + single-task cross-source-mirror re-use sub-bullet.
- `.context/praxis/templates/evaluator/prompt.md` — new "Positive-Confirmation Count Sweeps — Self-Documenting APIs Overcount" subsection.

## Progress + Reflection Artefacts

- Progress session written to `.context/praxis/specs/string-registry-and-php-floor/progress/session-017.md` (type: review-fix). **Not** registered in `progress/index.yaml` — the documentation step owns registration (per the human-decision routing "Then documentation records the clean pass"). Register as session number 17, task_id `srf-5-review`, status passed, type review-fix, lessons_applied [].
- Process reflection written to `.context/praxis/specs/string-registry-and-php-floor/tasks/srf-5-review/handoffs/process-reflection-review-fix.md`.

## Coordination Notes

COORDINATION-NOTE (open): [srf-2-2, re-carried] — pro `versionGuardNotice` missing-translators-comment make-pot warning (`section-editor-kit-pro/includes/Strings.php:77`) remains legitimately open, owned by a dedicated Phase 6 i18n-polish task. Not flipped closed (folding the `/* translators: */` fix would change `.pot` bytes and violate msgid-set invariance). Must survive to the Phase 6 review sweep.

## Recommend Re-Review

Recommend a re-review to confirm the two template edits landed as described (both non-code). Phase 5 is otherwise complete with a clean pass; the orchestrator then proceeds to `srf-6-1` (pot freshness check + both-suite gate).
