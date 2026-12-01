## Session 8 - 2026-05-13T21:00:00Z

### Task: mwpr-4-2 - Delete parallel-mode-debt + worktree-test-sync lessons, decrement total, fix lessons-compliance.md:31
**Status**: passed
**Complexity**: 30min

## Summary

Documentation step for lesson-corpus maintenance: removed two parallel-mode-specific lesson detail files (`parallel-mode-debt.md`, `worktree-test-sync.md`), deleted their entries from the lessons index in reverse-line order, decremented `total_lessons` from 48 to 46, and replaced the `parallel-mode-debt` example reference in the audit-route lessons-compliance category with `fixture-isolation-for-round-trip-tests`.

## What Changed

The generator applied four file touches. Touch 1 deleted `.context/praxis/lessons/parallel-mode-debt.md` (confirmed absent via post-delete ls). Touch 2 deleted `.context/praxis/lessons/worktree-test-sync.md` (confirmed absent via post-delete ls). Touch 3 edited `index.yaml` via three sub-edits applied in reverse line order to avoid anchor drift: removed the `parallel-mode-debt` entry block at lines 162-167 (sub-edit 3a), removed the `worktree-test-sync` entry block at lines 96-101 (sub-edit 3b), and decremented `total_lessons: 48` to `total_lessons: 46` at line 1 (sub-edit 3c). All three anchors matched byte-for-byte on first attempt. Touch 4 edited `lessons-compliance.md` at line 31, replacing the example reference from `parallel-mode-debt` to `fixture-isolation-for-round-trip-tests`. The replacement lesson exists in the corpus and cites a specific project-historical incident (config-editor-fixes Phase 5, cef-5-3, fixture corruption via round-trip test), making it an appropriate category-fit replacement.

## Validation

The evaluator ran eight post-edit verification commands. Deletion confirmations: both lesson detail files returned "No such file or directory (os error 2)". Index integrity: `total_lessons: 46` confirmed at line 1, entry count via `rg -c '^  - id:'` equals 46 (matches the new total), and `rg 'parallel-mode-debt|worktree-test-sync'` found 0 matches in `index.yaml`. Lessons-compliance validation: `parallel-mode-debt` returned 0 matches in `lessons-compliance.md` (the old reference was removed), and `fixture-isolation-for-round-trip-tests` returned 4 matches (1 from the replacement at line 31, plus 3 pre-existing references in the "in scope" list, pre-filter line, and lesson-references section). Cross-grep sanity gate: `rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/` returned 2 matches, both classified as archive (substring hits on predecessor variant lesson names in retained lesson detail files: `parallel-mode-debt-generator-auto-commit` in agent-git-discipline.md and `parallel-mode-debt-vitest-globs` in handoff-runtime-read.md). No live references remain.

## Lessons Applied

`handoff-runtime-read` (weight 5, fundamental) was applied at two levels. Cross-task: the generator runtime-read mwpr-4-1's `generator-result-2.md` (the latest passing iteration, identified via ls of the handoffs directory) to confirm the predecessor's deliverable matched the predecessor-output.md brief and had no overlap with this task's surface. Intra-file: the generator applied the reverse-order edit discipline within `index.yaml`, executing sub-edits 3a (line 162), 3b (line 96), then 3c (line 1). After each sub-edit, the subsequent sub-edit's anchor remained at its expected location, confirming the discipline produced zero anchor drift and all three anchors matched byte-for-byte on first attempt.

## Assumption Validation Log

No rows in the Assumption Validation Log were updated by this task. The log's assumptions relate to docker layout, the Make idiom, worktree-merge UX, work-next SKILL.md, source-DB naming, and lint-leak fixes — none describe the lessons-corpus deletion or audit-categories edit. This is correct behaviour.

## Validation Results

No validations were run: the `validations` array for mwpr-4-2 is empty (`[]`). The evaluator performed structural and pattern-parity checks only, finding no issues across all phases (S1-S5: artefacts, deletions, index integrity, replacement, git status; Q1-Q5: cross-grep sanity, replacement appropriateness, phase-po skip, reverse-order discipline, lessons-compliance:31 coherence; P1-P3: index shape, blank-line pattern, lessons-compliance structure). Verdict: pass.

## Deviations

None. All four file touches landed on first attempt with byte-for-byte anchor matches. The two cross-grep hits were both substring matches on variant lesson names (not references to the deleted lessons) residing in retained lesson detail files' narrative sections. No additional fixes required.
