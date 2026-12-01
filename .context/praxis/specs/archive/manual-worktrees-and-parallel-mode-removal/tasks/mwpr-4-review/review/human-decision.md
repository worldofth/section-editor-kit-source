# Phase 4 Review — Human Decision

This step pauses the pipeline for human review of the Phase 4 review report. Three sequential decision gates: Code Findings, Lessons, Template Catalogue. The orchestrator runs this in the main conversation thread (no subagent) and waits for the human's response at each gate.

The review report is at `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/reviews/phase-4-review.md` (or `phase-4-re-review.md` on re-review). Read it before presenting the gates.

---

## Decision 1: Code Findings

The Phase 4 review surface is **markdown/YAML excision**. The most likely findings shapes are:

- **Vestigial framing** — section headings or sentence fragments that imply parallel mode existed without naming it directly (e.g., `## Sequential Merge` as a sub-heading that contrasts with an absent parallel-mode peer). Typically Medium severity.
- **Cross-grep Live hits** — a residual `parallel-mode-debt` reference in an active praxis route, or a `parallel|worktree|wt-` match in SKILL.md prose the generator missed. Typically High severity.
- **Diagram coherence failures** — an orphan node identifier in a `class … decision` or `class … action` assignment, a dangling `-->` edge after the WAS_PARALLEL branch removal, or a `subgraph`/`end` count mismatch. Typically High severity.
- **Lessons corpus inconsistency** — `total_lessons` value diverging from the `^  - id:` count, or the `lessons-compliance.md:31` replacement disrupting the prose around it. Typically Medium severity.

Present findings from the review report here, grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step for code.

Use when:
- The 15 verification commands all returned the expected results.
- Cold-read confirms parallel mode is undetectable in both files.
- Cross-grep all hits classified as Archive.
- No findings at any severity, or only Low findings that are explicitly accepted as out-of-scope.

**REQUEST_CHANGES** — Issues need fixing. The pipeline runs review-fix.

Use when:
- Vestigial framing was detected and needs surgical removal.
- A cross-grep Live hit needs to be fixed.
- A diagram coherence finding needs Mermaid surgery.
- The `lessons-compliance.md:31` replacement disrupted the prose and needs prose adjustment.

Note: "Fix all" means every severity level. Low findings are NOT skipped unless explicitly scoped out.

**BLOCK** — Critical findings must be resolved immediately before the phase boundary can cross. The most relevant task (`mwpr-4-1` or `mwpr-4-2`) is marked `status: failed` in `tasks/index.yaml`. Human intervention required.

Use when:
- The Mermaid diagram is broken (does not parse, has orphan edges) and the failure is structurally severe.
- The lessons corpus integrity is broken (`total_lessons` does not match entry count).
- Critical vestigial framing makes the phase's acceptance criterion #8 ("zero parallel|worktree|wt-|praxis/task- references") un-meetable without significant rework.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with rationale
- `REQUEST_CHANGES` — optionally with scope (e.g., "REQUEST_CHANGES: fix H1, H2, all mediums")
- `BLOCK` — with explanation

---

## Decision 2: Lessons

Phase 4 prescribes three lesson applications across its two implementation tasks: `mwpr-4-1` prescribes `handoff-runtime-read` (cross-task + reverse-order discipline across the file's deletions) and `sweep-table-in-handoff` (the 20-row Cut Sweep table); `mwpr-4-2` prescribes `handoff-runtime-read` (intra-file reverse-order discipline within `index.yaml`). All three application contexts were exercised during execution.

The review's Section 2 may surface:
- **New lessons** — a pattern observed in Phase 4 not yet captured (e.g., "reverse-order-within-index.yaml-edits" as a sibling pattern to `handoff-runtime-read` for intra-file sequential edits).
- **Weight adjustments** — promoting `handoff-runtime-read` from 5 to … (it's already at 5, fundamental, so further promotion is unlikely; demotion is possible if the lesson was not load-bearing on this surface).
- **Summary rewrites** — if the lesson's one-liner is unclear or imprecise after this phase's application.
- **Deprecation** — unlikely for Phase 4; the prescribed lessons are core and were directly applicable.
- **Merge suggestions** — if Phase 4 surfaced a sibling lesson covering overlapping ground.

Present lesson recommendations from the review report here:

- [list each recommendation, or "None"]

For each recommendation, respond:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Phase 4's two tasks used `praxis-route-update.md` (mwpr-4-1) and `skill-implementation.md` (mwpr-4-2). The review's Section 3 may surface:

- **Template additions** — a new template variant (e.g., `generator/praxis-route-paired-file-edit.md` if the SKILL.md + diagram paired-edit pattern recurs).
- **Template modifications** — e.g., `praxis-route-update.md` could codify a paired-file extension if the pattern recurred sufficiently.
- **Selection-guidance updates** — refining the choice between `skill-implementation.md` and a variant for the lesson-deletion sub-pattern.
- **Catalogue entry rewrites** — if a template's description in `composition-diagram.md` is unclear after this phase's application.

Present template catalogue recommendations from the review report here:

- [list each recommendation, or "None"]

For each recommendation, respond:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template recommendations: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category. "BLOCK" pauses pipeline progression until human intervention.

The documentation step always runs after review-fix (or directly after human-decision on APPROVE), and is the single writer of the review task's `status` to `tasks/index.yaml` and the progress session to `progress/index.yaml`.
