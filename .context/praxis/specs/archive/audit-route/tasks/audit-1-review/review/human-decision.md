# Human Decision: audit-1-review

This step pauses Phase 1's review pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This script **adapts** `.context/praxis/templates/review/human-decision.md`. Only the introductory framing is phase-specific; the three sequential decision gates are preserved verbatim from the template.

## Phase 1 Context

The review for `audit-route` Phase 1 (Catalogue Foundation) is complete. Phase 1 produced the 14-category starter catalogue under `.frameworks/praxis/routes/audit/categories/` — an `index.md` plus 14 detail files. The review report at `.context/praxis/specs/audit-route/reviews/phase-1-review.md` covers schema parity, project-aware scope correctness, pre-filter executability, `## Do NOT flag` discipline, entry-point ↔ config-and-environment demarcation, and the predecessor-vs-predecessor divergence audit.

Read the review report in full before responding to the three decision gates below.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the review report's Section 1 § Critical, or "None"]
- **High** — [list high-severity findings from Section 1 § High, or "None"]
- **Medium** — [list medium-severity findings from Section 1 § Medium, or "None"]
- **Low** — [list low-severity findings from Section 1 § Low, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step and continues to documentation.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall catalogue quality meets your standards (schema parity, project-aware scope, do-NOT-flag discipline)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now (e.g., schema parity broken across multiple files, pin-sentence drift, missing starter-set category)
- Pattern inconsistencies need correction before Phase 2 consumes the catalogue
- The review identified issues that would compound when Phase 2's pipeline templates reference catalogue entries by ID

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed`. Human intervention is required.

Use when:
- A starter-set category is missing or misnamed
- The pin-sentence parity discipline collapsed across the 14 files
- A project-aware scope (lessons-compliance subset or diagram-drift scope) is fundamentally misframed in a way that undermines the audit's project-aware-first-class intent

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Given Phase 1's heavy application of the two parity lessons (`cross-source-schema-parity` x3 applications; `cross-category-schema-parity-via-predecessor-read` x2 applications including the two-predecessor extension), expect Section 2 to likely propose at least one weight adjustment.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2 § Suggested Actions, or "None"]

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

The review report's Section 3 may contain template catalogue recommendations: new patterns, modifications, or selection-guidance updates. Phase 1's three tasks all used `coding/skill-implementation.md` with similar adaptations (kept the YAML-frontmatter / prompt-structure / parity-directive discipline; added per-task specifics like Pre-Filter Command Discipline, Do NOT Flag Is Load-Bearing, Entry-Point Demarcation). If the same adaptation pattern recurs in audit-route Phase 2 (which authors pipeline templates), a new `coding/catalogue-entry.md` first-class template may be warranted.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3 § Specific Recommendations, or "None"]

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
