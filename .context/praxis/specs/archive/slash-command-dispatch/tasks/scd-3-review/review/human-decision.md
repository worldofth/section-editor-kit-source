# Human Decision Prompt — scd-3-review: Phase 3 review

This step pauses the pipeline for human review of Phase 3. The orchestrator presents the review report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 3 review report includes two appendices after Section 3: Appendix A (Sweep Verification Grep Audit) and Appendix B (Lesson Authoring Verification). Read those appendices before issuing Decision 1; Appendix A names the three sweep verification greps whose post-Phase-3 zero-hit outcomes are load-bearing for the APPROVE / REQUEST_CHANGES / BLOCK call, and Appendix B records the lesson detail file and index entry verifications.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Sweep verification (from Appendix A):**

Appendix A's three sweep greps confirm the bare-form references have been retired across praxis docs/diagrams, praxis route SKILL.md files, and discovery route SKILL.md files. Zero in-scope hits is the expected outcome; any in-scope hit is a sweep escape and a likely REQUEST_CHANGES trigger. Out-of-scope hits (path tokens, routes.md self-references, interpolation prose at `discovery/SKILL.md`) are observation-only and named in the appendix.

Compare the namespaced-form counts to the per-task pre-sweep counts (`generator/sweep-targets.md` files):

- scd-3-1: 65 bare → expected ≥63 namespaced (allowing for confounder resolutions)
- scd-3-2: 8 bare → expected ≥7 namespaced
- scd-3-3: 13 bare → expected ≥12 namespaced

Significant under-counting means a sweep miss or an accidental deletion; significant over-counting means a confounder was rewritten that should not have been.

**Lesson authoring (from Appendix B):**

Appendix B confirms `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` exists, has all five lesson-detail sections populated with substantive content, and is registered in `.context/praxis/lessons/index.yaml` as a well-formed entry with `total_lessons: 58`. A missing detail file, a malformed entry, or `total_lessons` left at 57 is a Critical-or-High finding.

### Options

**APPROVE** — No code issues need fixing. All three sweep greps returned zero in-scope hits. The new lesson is well-formed. The pipeline advances past review-fix to documentation, which advances `current_phase` to 999 and updates `next_task` to `scd-review-full`.

Use when:
- No critical or high-severity findings exist.
- Appendix A's three sweep greps returned zero in-scope hits (modulo documented out-of-scope categories).
- Appendix B confirms the lesson detail file and index entry are well-formed.
- Cross-task consistency between scd-3-1, scd-3-2, and scd-3-3's namespaced-form usage is clean.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist (sweep escapes, malformed lesson body, confounders silently rewritten).
- A sweep grep returned in-scope hits that the evaluators passed.
- The new lesson detail file violates the lesson-detail template's five-section shape.
- The lessons index `total_lessons` increment is off (still 57, or jumped to 59).

Note: "Fix all" means every severity level — high, medium, and low.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required before the pipeline can continue.

Use when:
- A wholesale sweep escape exists (an in-scope file still has its full pre-sweep count of bare references).
- The new lesson detail file is missing entirely.
- An out-of-scope file (routes.md, README.md, CLAUDE.md, source code) was edited during the sweep.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale ("APPROVE: all three sweep greps clean; lesson well-formed").
- `REQUEST_CHANGES` — optionally specifying findings to address.
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Phase 3 prescribed two existing lessons (`cross-spec-test-helper-duplication-silent-drift`, `three-layered-portability-discipline`) and authored one new lesson (`deterministic-dispatch-vs-dynamic-execution`) as part of scd-3-2's deliverable.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

Note: the new `deterministic-dispatch-vs-dynamic-execution` lesson was already authored in scd-3-2's deliverable. Section 2 should note its presence and quality but should NOT re-recommend authoring it. A re-recommendation is a documentation error in the review report.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Phase 3's three tasks all used `generator/skill-implementation.md` adapted to a sweep-discipline shape. If the sweep adaptation pattern stabilises across the three Phase 3 tasks plus any prior sweep work, Section 3 may propose codifying it as a catalogue variant (e.g., `generator/markdown-sweep.md`).

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 1 APPROVE** → skips review-fix; advances to documentation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step runs regardless of the human-decision path; it is the single writer of this task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`. On APPROVE, documentation advances `current_phase` from 3 to 999 (the next phase houses scd-review-full and scd-final) and sets `next_task` to `scd-review-full`.
