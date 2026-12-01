## Session 023 - 2026-04-17T12:00:00Z

### Task: cef-7-0 - Apply approved lesson + template catalogue housekeeping from cef-review-full Decisions 2 & 3
**Status**: passed
**Complexity**: 1hr

### What was done

Applied four lesson catalogue edits and four template catalogue edits per the work list approved in `cef-review-full`'s Decisions 2 and 3.

**Lesson edits:** Promoted `handoff-runtime-read` and `sweep-table-in-handoff` from weight 1 to weight 2 in `.claude/lessons/index.yaml`, updating each detail file's Validation section to reflect the promotion rationale and additional recurrence evidence from Phase 5 and Phase 6 work. Created two new lesson detail files: `fixture-isolation-for-round-trip-tests.md` (weight 2, testing category) synthesising the fixture corruption incident from cef-5-3 and its positive application in cef-6-2 Scenario F; and `spec-assumed-URL-verification.md` (weight 1, process category) synthesising the wrong-site deviation from cef-6-2 iteration-1 and the correction in iteration-2. Both new lessons were registered in `lessons/index.yaml` with `total_lessons` incremented from 26 to 28.

**Template edits:** Added a "Live-surface verification" step to `generator/react-component.md` after the PHP file paths section, referencing the new `spec-assumed-URL-verification` lesson. Added `-g '*.ext'` glob filtering note to `CLAUDE.md`'s Tools section and mirrored it in `generator/general.md`'s existing rg guidance block. Added an inline-private-helper sub-bullet to the "Keep it minimal" list in `generator/react-component.md`. Note: T1 (Predecessor Handoff Runtime Read) was already present in `generator/general.md` from the cef-4-review commit under the `## Context` section; no insertion was made per the "Template edits are insertion, not rewrite" rule.

**Files changed:**
- `.claude/lessons/index.yaml` — weights for `handoff-runtime-read` and `sweep-table-in-handoff` updated to 2; two new entries appended; `total_lessons` updated 26→28
- `.claude/lessons/handoff-runtime-read.md` — Validation line updated to cite Phase 5 and Phase 6 recurrence
- `.claude/lessons/sweep-table-in-handoff.md` — Validation line updated to note third demonstration and confirm weight-2 promotion
- `.claude/lessons/fixture-isolation-for-round-trip-tests.md` — new lesson file with complete frontmatter and sections
- `.claude/lessons/spec-assumed-URL-verification.md` — new lesson file with remediation signature section
- `.claude/CLAUDE.md` — rg glob filtering note added to Tools section
- `.claude/templates/generator/general.md` — glob filtering note added to existing rg guidance block
- `.claude/templates/generator/react-component.md` — Live-surface verification step and inline-private-helper sub-bullet added

Scope containment verified: no source code, fixtures, spec files, or other out-of-scope files modified. Only catalogue and template files changed as prescribed.

### Decisions Made

- Treated T1 (Predecessor Handoff Runtime Read) as already complete from cef-4-review, recognizing that the section exists under `## Context` and is discoverable. Per the "insertion, not rewrite" rule, moving an existing section would constitute a structural change outside the prescribed scope of insertion-only edits. This aligns with both the template edit rule and the principle of minimality — the section accomplishes its purpose in its current location.

- Applied `refactors-replace` lesson: For L1 and L2, edited the existing index entries in place (weight field only) rather than duplicating or restructuring. For detail file Validation updates, appended a promotion sentence to existing Validation paragraphs rather than adding parallel "Updated:" blocks. This keeps the lesson files DRY and maintains their linear history.

- Applied `premature-abstraction` lesson: All eight edits were inlined directly into target files without creating a shared "lesson template helper" or extraction fragment. Each edit is self-contained and enumerable per the work list, avoiding the trap of extracting commonality prematurely across these dispersed catalogue locations.

### Validations

Not applicable — `validations: []` for this praxis-infrastructure task. No mechanical checks (typecheck, lint, test, build) are required.

### Issues encountered and fixed

None. The work proceeded cleanly without deviations or rework.

### Lessons Applied

`refactors-replace` — For L1 and L2, the generator applied this lesson by editing existing index entries in place (weight field only) and appending promotion rationale to existing Validation sections, rather than duplicating or restructuring the entries. This keeps the catalogue entries DRY across edits and respects their existing shape.

`premature-abstraction` — The generator applied this lesson by implementing all eight edits as direct, inlined insertions into their target files, without creating shared helper fragments or extraction points. Each edit is explicitly enumerated in the work list and stands on its own, avoiding the mistake of premature shared infrastructure across dispersed locations.

### Next action

Proceed to cef-7-1 (field-type inventory spike). The catalogue housekeeping is now complete, and Phase 7 can continue with the render-fidelity validation tasks.

---
