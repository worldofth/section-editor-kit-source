# Human Decision — Phase 5: init validation

This step pauses the pipeline for human review. The orchestrator presents the Phase 5 review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 5 review specifically gates entry into Phase 6 (populate context/praxis), which builds on the scaffolded `context/praxis/` tree this phase produced. Decisions here have downstream cost: bugs caught now are cheap; bugs surfacing during Phase 6 population (or worse, during Phase 8 end-to-end validation) are expensive because they manifest as built-on-top-of corruption rather than as direct init defects.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code, and Phase 6 becomes available for execution.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The scaffolded `context/praxis/` tree is correct, idempotent, and project-agnostic
- Phase 6 can populate the scaffold without first having to remediate Phase 5

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation. Phase 6 entry is blocked until the fixes pass.

Use when:
- High-severity findings exist around scaffold correctness, idempotence, or portability
- Pattern inconsistencies in the scaffolded files would propagate to Phase 6's population
- The review identified issues that would compound — Phase 6 builds directly on this scaffold, so init bugs caught here are cheaper than init bugs surfacing during Phase 6 or Phase 8

Note: "Fix all" means every severity level — high, medium, and low. Remediation for Phase 5 typically takes the inline-fix path because the deliverable is a small filesystem tree. Output bugs are fixed via SKILL.md edits + re-run init against a wiped target, NOT by hand-editing the produced `context/praxis/` files (the same discipline as Phase 5's own generator step).

**BLOCK** — Critical issues must be resolved immediately. The far-5-1 task is marked `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical scaffold corruption exists (e.g., init produced invalid YAML/JSON that other routes would crash on)
- Project-specific bleed leaked into the scaffold despite the three-layered portability discipline (`wp-component-editor`, `wordpress`, real `npm run` commands inside `commands.json`) — this would break init's portability promise to other projects
- Architectural problems undermine the spec's three-tree-split goal

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M2, and all lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

Phase 5 is the first phase to exercise the evaluator-first pipeline AND to validate assumption A5 (init scaffold completeness). Both could yield reusable lessons. Watch for recommendations around:

- Two-pass acceptance audit applied at evaluator-on-itself level (one level deeper than the markdown/YAML deliverable case the lesson currently covers)
- Filesystem scaffolding verification patterns (snapshot-hash comparison, intentionally-empty-directory checks)
- Evaluator-first pipeline adoption signals (when to choose evaluator-first over standard)

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

Phase 5 used the evaluator-first pipeline for the first time in this spec (Phase 8 is planned to use it next). The reviewer may surface candidates around:

- A `generator/filesystem-scaffold-assessment.md` pattern capturing the six-phase audit shape (pristine guard → execute → structural audit against contract → idempotence → wipe-regen fidelity → portability grep)
- Adjustments to `composition-diagram.md`'s evaluator-first guidance based on Phase 5 experience
- Refinements to the seed-set manifest template if its 12-vs-13 typo discrepancy revealed a pattern worth codifying (e.g., "always derive counts from the list, never assert them in headings")

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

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

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
