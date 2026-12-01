# Generator Result — cef-7-0: Catalogue Housekeeping

## What was implemented

Applied 4 lesson catalogue edits and 4 template catalogue edits per the work list approved in `cef-review-full`'s Decisions 2 and 3.

**Lesson edits (L1–L4):** Promoted `handoff-runtime-read` and `sweep-table-in-handoff` from weight 1 to weight 2 in `lessons/index.yaml`, updated each detail file's Validation section to reflect the promotion rationale. Created two new lesson detail files: `fixture-isolation-for-round-trip-tests.md` (weight 2, testing) synthesising the cef-5-3 fixture-corruption incident and cef-6-2 Scenario F positive application; and `spec-assumed-URL-verification.md` (weight 1, process) synthesising the cef-6-2 iteration-1 wrong-site deviation. Both new lessons were registered in `lessons/index.yaml`; `total_lessons` incremented from 26 to 28 (count verified: 28 entries in the `lessons:` array).

**Template edits (T1–T4):** T1 (Predecessor Handoff Runtime Read in `generator/general.md`) was already present from the cef-4-review commit — no change needed. T2 added a "Live-surface verification" step to `generator/react-component.md` after the PHP file paths section. T3 added the `-g` glob filtering note to `CLAUDE.md`'s Tools section and mirrored it in `generator/general.md`'s existing rg guidance block (the literal-brace note was already there from cef-4-review; only the glob-filtering line was added). T4 added the inline-private-helper sub-bullet to the "Keep it minimal" list in `generator/react-component.md`.

## Files changed

- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/lessons/index.yaml` — L1: weight 1→2 for `handoff-runtime-read`; L2: weight 1→2 for `sweep-table-in-handoff`; L3: new entry for `fixture-isolation-for-round-trip-tests` (weight 2, testing); L4: new entry for `spec-assumed-URL-verification` (weight 1, process); `total_lessons` updated from 26 to 28
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/lessons/handoff-runtime-read.md` — L1: Validation line updated to reflect promotion to weight 2, citing Phase 5 (cef-5-3) and Phase 6 (cef-6-2) recurrence
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/lessons/sweep-table-in-handoff.md` — L2: Validation line updated to note third demonstration in cef-5-2 and confirm weight-2 promotion
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/lessons/fixture-isolation-for-round-trip-tests.md` — L3: new lesson; synthesises cef-5-3 incident and cef-6-2 Scenario F; references evaluator template formal procedure section
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/lessons/spec-assumed-URL-verification.md` — L4: new emerging lesson; synthesises cef-6-2 iteration-1 wrong-site deviation; includes remediation signature with three verification steps
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/CLAUDE.md` — T3: added `rg -g '*.ext'` glob filtering note to Tools section
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/templates/generator/general.md` — T3: added glob filtering note to existing rg guidance block (mirrors CLAUDE.md addition); T1 already present from cef-4-review
- `/data/projects/wp-component-editor/.claude/parallel-worktrees/wt-cef-7-0/.claude/templates/generator/react-component.md` — T2: added "Live-surface verification" step after PHP file paths section; T4: added inline-private-helper sub-bullet to "Keep it minimal" list

**`total_lessons` after edits: 28** (verified via `rg "^  - id:"` count = 28 entries, matching `total_lessons: 28`).

## Deviations

One minor deviation: T1 (Predecessor Handoff Runtime Read in `generator/general.md`) was already present in the template from the cef-4-review commit. The work list proposed adding it to the "How to Work" section, but it exists under "## Context" as a "### Predecessor Handoff Runtime Read" sub-section. Per the prompt's "Template edits are insertion, not rewrite" rule, moving it would be a structural change. No addition was made; the section is already discoverable. The general.md diff for T1 is zero lines; all other T edits are present.

## Lessons applied

**`refactors-replace`**: For L1 and L2, edited the existing index entries in place (weight field only) rather than duplicating entries. For the detail file Validation updates, appended a promotion sentence to the existing Validation paragraph rather than adding a parallel "Updated:" block.

**`premature-abstraction`**: The eight edits were all inlined directly. No "lesson template helper" or shared fragment file was created. Each edit was self-contained and the work list enumerated them explicitly.
