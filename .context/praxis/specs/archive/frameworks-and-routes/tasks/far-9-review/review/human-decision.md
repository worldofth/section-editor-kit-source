# Human Decision Prompt — Phase 9 Review

This step pauses the pipeline for human review of the Phase 9 (backport sweep) review report. The orchestrator presents findings across three sequential decision points. Complete all three before the pipeline proceeds.

The Phase 9 review scope is narrow: a single implementation task (far-9-1) performed a markdown/YAML parity backport per a fixed divergence manifest. Expect few or no Critical/High findings. The most likely finding severities are Medium (missing actionable rows, scope violations, R1–R4 leakage) and Low (Sweep Table reason-column substantiveness, session narrative gaps).

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Missing actionable rows from the manifest leave parity drift on disk
- Scope violations (e.g., R1–R4 leakage, source-tree edits) need unwinding

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. far-9-1 is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Major structural failure of the backport (e.g., T2/T3 files missing, T1 sections not added)
- Data integrity issue in the ported content (e.g., content corrupted during the port)

### Response format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1 and M2")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

Given Phase 9's nature (parity backport, no new cross-cutting patterns expected), lesson recommendations are likely thin. The most probable candidate is a weight observation for `sweep-table-in-handoff` (this is its third or fourth use across the spec's generator tasks) or a Low-priority summary refinement for `out-of-scope-validation` if the Phase 9 review surfaces it as an overloaded lesson per the Phase 8 review's L1 observation.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response format (Decision 2)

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

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

**Phase 9 scope note**: the Phase 8 review's R1–R4 recommendations were deliberately carried forward out of scope for this phase. If the Phase 9 review re-surfaces those (or close equivalents), they remain out of scope unless you explicitly decide to expand Phase 9. The typical response for re-surfaced R1–R4-shaped recommendations is **Skip** with a note that they are tracked for a future spec or post-spec backport.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
