# Human Decision Prompt — df2-3-review: Phase 3

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 3 of discovery-framework-v2 is at `.context/praxis/specs/discovery-framework-v2/reviews/phase-3-review.md`. Read it before issuing decisions.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. The orchestrator presents them below.

**Findings from the review report:**

- **Critical** — [orchestrator: list critical findings from the review report, or "None"]
- **High** — [orchestrator: list high findings, or "None"]
- **Medium** — [orchestrator: list medium findings, or "None"]
- **Low** — [orchestrator: list low findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 4 sweep and Phase 5 init scaffolding dispatch consume the per-category guidance files
- The review identified file-presence gaps, byte-identity drift, H1/H2 spine breakage, SKILL-name leakage in the new files, manufactured substance beyond v1, registry-order divergence without rationale, or A5 being silently promoted to Confirmed

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`df2-3-1`) is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- One or more of the eight files are missing or at the wrong path (Phase 5's init scaffold cannot copy a non-existent file)
- The byte-identity contract between any template-half / context-half pair is broken (init would propagate drift into new projects)
- The H1 or `## Character` / `## Default ordering` H2 spine is missing in any file (the orchestrator's runtime read of per-category guidance would parse against a broken contract)
- The four v1 category SKILL names appear inside the new files (re-seeding the surface the spec is removing in Phase 5)
- The four v1 source SKILLs or the framework registry were modified (out-of-scope edits violating the deliberate-deletion-in-Phase-5 boundary and the registry-is-source-of-truth boundary)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. Section 2 of the report covers this.

**Recommendations from the review report:**

- [orchestrator: list each recommendation, or "None"]

Phase 3 has no prescribed lessons in `df2-3-1`'s `lessons` array, so the most likely Section 2 outcome is "no new lessons recommended" with rationale. Plausible Phase 3-emergent candidates if the review surfaces them include:

- A new `verbatim-extraction-discipline` lesson capturing the preserve-substance / edit-self-references-only discipline for tasks whose deliverable is markdown data extracted from a source corpus.
- A new lesson capturing the file-pair byte-identity contract pattern (template-half + corpus-copy) if the split Phase Po treatment generalises beyond this single task.
- A finding that `refactors-replace` (weight 4, process) should have been prescribed to `df2-3-1` retroactively — if the generator carried v1 SKILL-name self-references intact into the new files (rather than scrubbing them per the deletion list), that is the failure mode `refactors-replace` was authored to prevent.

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations. Section 3 of the report covers this.

**Recommendations from the review report:**

- [orchestrator: list each recommendation, or "None"]

Plausible recommendations for Phase 3 review include:

- A new `generator/static-data-extraction.md` variant for tasks whose deliverable is markdown data files extracted verbatim from a source corpus (the discipline embedded in df2-3-1's prompt is generalisable beyond per-category guidance).
- An update to `evaluator/prompt-markdown-only.md` codifying the file-pair byte-identity audit pattern (template-half + corpus-copy) and the split Phase Po treatment (run against portable seed; skip with documented rationale against the byte-identical corpus copy) as a named adaptation shape.
- Selection-guidance updates clarifying when `generator/general.md` fits static-data extraction tasks vs other small markdown deliverables.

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

Once you have responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates
- **Decision 1 APPROVE** plus empty/Skipped Decision 2 + 3 → skip review-fix, proceed directly to documentation

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
