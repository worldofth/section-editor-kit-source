# Human Decision: Phase 2 Review

This step pauses the pipeline for human review of the e2e-2-review report. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md` — the three-gate structure is preserved verbatim.

The orchestrator reads `handoffs/review-result.md` (the review report at `reviews/phase-2-review.md`) and surfaces the three sections inline. The human reads the findings and answers each gate.

---

## Decision 1: Code Findings

The review report's Section 1 contains code findings organised by severity, including the four Phase-2-specific subsections (Auth-Flow API Correctness, Project Topology Integrity, Cross-Source Schema Parity Verification, No-Hardcoded-Credentials Audit). Review them below, then respond.

**Findings from the review report (orchestrator fills these in from the report):**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix for code and runs the documentation step to record the clean pass.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline runs review-fix for code remediation, then documentation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate to Phase 3 (where the fixture mu-plugin will consume the auth surface)
- The review identified issues that would compound — e.g., a cross-source-schema-parity drift that Phase 3's mu-plugin would then mirror

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. e2e-2-1 is marked as `status: failed` in `tasks/index.yaml`. Documentation step still runs and records the blocked state. Human intervention is required.

Use when:
- Critical security vulnerabilities were found (e.g., hardcoded credentials beyond the documented `'admin'` fallback)
- The auth setup is fundamentally broken (e.g., setup specs do not authenticate at all and storageState files are empty)
- The project topology is so wrong that Phase 3 cannot meaningfully begin

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 contains lesson recommendations. For Phase 2, candidates include refinements to `cross-source-schema-parity` (extending its examples list to mention Playwright project names + storageState paths), or new lessons surfaced by friction patterns in the process reflections.

**Lesson recommendations from the review report (orchestrator fills these in):**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 contains template catalogue recommendations. For Phase 2, candidates may include:

- **TR1 (Baseline-Failure Triage)** post-application audit — was the e2e-1-review template recommendation actually exercised by Phase 2's evaluator? If yes, validated. If partially, may need refinement.
- **TR2 (Known peer-dep)** post-application audit — Phase 2 likely required no new installs; this is a non-data data point.
- **New: `@wordpress/e2e-test-utils-playwright` API discoverability** — if friction was significant, the report may propose extending `generator/general.md` or creating a new specialised template.

**Template catalogue recommendations from the review report (orchestrator fills these in):**

- [list each recommendation, or "None"]

Example recommendation format (illustrative — orchestrator replaces with actual recommendations from the report):

- **T1**: Add a "package public API discoverability" subsection to `templates/generator/general.md`, naming the `node_modules/<pkg>/build-types/` directory as the contract when the package's README is descriptive but incomplete. *Evidence*: e2e-2-1's process-reflection reported friction discovering the `RequestUtils` v1.45.0 API surface.
- **T2**: Validate TR1 (Baseline-Failure Triage) post-application — Phase 2 successfully exercised the stash-test pattern; no template change needed. *Evidence*: e2e-2-1's evaluator-result handoff classified one `npm run test` failure as `baseline: true`.
- **T3**: Sharpen `templates/review/review-fix.md` to explicitly cede scoping authority to a preceding human-decision handoff when one is present (resolves the documented semantic-drift between template and pipeline shape). *Evidence*: review-fix prompt for e2e-2-review needed a custom Pre-Scoping Note section to compensate.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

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

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The orchestrator writes the human-decision handoff (`handoffs/human-decision-result.md`) capturing your three responses, then dispatches review-fix (if any decision triggered remediation) and documentation. The documentation step honours `task_status_intent`:

- APPROVE → e2e-2-review status: passed; current_phase advances to 3; next_task: e2e-3-1
- REQUEST_CHANGES with successful review-fix → status: passed (after fix lands)
- REQUEST_CHANGES with unresolved findings → status: failed
- BLOCK → e2e-2-1 marked failed (e2e-2-review status: failed); current_phase stays at 2
