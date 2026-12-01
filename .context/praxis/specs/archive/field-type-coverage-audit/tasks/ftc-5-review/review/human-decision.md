# Human Decision — ftc-5-review: Phase 5 review (Migrate Premium YAMLs Free → Pro)

This step pauses the pipeline for human review of the Phase 5 review report. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-5-review.md` (or `phase-5-re-review.md` if this is a re-review).

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips the review-fix step and proceeds to documentation, which records the clean pass.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline proceeds to the review-fix step for code remediation, then documentation.

Use when:
- High-severity findings exist that should be addressed now (e.g., refactors-replace discipline failure with a file remaining in the free directory; out-of-scope edits to AdminPages.php; broken git rename detection; missing free-site negative browser verification)
- Pattern inconsistencies need correction before they propagate (e.g., wrong separator in `lint:config:field-types` chain)
- The review identified issues that would compound in later phases (e.g., Phase 6 will author a new global-section.yaml in the pro directory — getting the pro directory's contract right matters)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (typically `ftc-5-1`) is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue. The documentation step still runs and records the blocked state.

Use when:
- The migration's primary discipline failed (multiple files left in free directory)
- The loader's cross-plugin sweep was broken by an out-of-scope edit
- The free build's config-editor still surfaces premium field types (the whole point of Phase 5 didn't land)
- Architectural problems undermine the spec's goals

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

The prescribed lessons on `ftc-5-1` (for context — these were applied, not reviewed-for-prescription):

- `refactors-replace` (weight 4) — load-bearing; the migration's primary discipline
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — covered the A4 / A7 audits
- `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) — may not have fired (no interim contract to clean up)
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — covered the agent-browser-not-Playwright discipline for dual-site verification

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns (e.g., updates to `generator/refactor.md` based on Phase 5 friction observed), or deprecations.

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

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs after this gate (whether or not review-fix runs). The documentation step is the single writer of the review task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`.
