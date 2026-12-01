# Human Decision — ifm-1-review: Phase 1 review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision gates. Complete all three before the orchestrator proceeds.

The script below adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure is the canonical contract — preserve it.

---

## Decision 1: Code Findings

The Phase 1 review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Findings from the review report (orchestrator: fill in from `handoffs/review-result-*.md`):**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline skips review-fix; documentation records the clean pass.

Use when:
- No critical or high-severity findings exist.
- All findings are minor and can be addressed in future work.
- Phase 1 quality meets the bar for downstream phases (Phase 2's UI consumption, Phase 3's runner, Phase 4's editor, Phase 5's PHP runner, Phase 6's premium admin).

**REQUEST_CHANGES** — Issues need fixing. The pipeline runs the review-fix step.

Use when:
- High-severity findings exist that should be addressed now (e.g., the `data-layer-context-flow` three-entry-point trace is incomplete, schema hand-edit symptom present, missing `_id` stamping in the PHP transformer).
- Pattern inconsistencies need correction before they propagate to Phase 2+.
- The handle-pattern lint surfaced violations that need a rename decision before downstream phases can proceed.

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip lows unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in the task index.

Use when:
- Critical security vulnerabilities (unlikely for Phase 1's pure-data-model scope).
- Data-loss risks (e.g., the top-level lostValues threading silently regresses per-section storage).
- Architectural problems that undermine the spec's core invariants.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums").
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lesson Recommendations

The Phase 1 review may surface lesson recommendations: new lessons (e.g., a Phase-1-derived pattern worth codifying), weight adjustments (e.g., `data-layer-context-flow` reinforced again so push weight to 5+), summary rewrites, deprecations, or merges.

**Lesson recommendations from the review report (orchestrator: fill in from review-result):**

- [list each recommendation by short ID/description, or "None"]

For each recommendation:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by short identifier and verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue Recommendations

The Phase 1 review may surface template catalogue updates: new patterns (e.g., a cross-source-parity-precursor pattern derived from ifm-1-2), modifications (e.g., the evaluator template should codify the three-entry-point trace audit), or deprecations.

**Template catalogue recommendations from the review report (orchestrator: fill in from review-result):**

- [list each recommendation by short ID/description, or "None"]

For each recommendation:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by short identifier and verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision gates, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline.
- **Decision 1 APPROVE** → review-fix is skipped; documentation records the clean pass.

All three decisions feed into a single review-fix step (if it runs). "Fix all" in any decision means every item in that category, regardless of severity or scope.

After review-fix (if it runs) or directly after APPROVE, the documentation step records the review outcome, updates the task index (advancing `current_phase` to 2 if approved), writes a progress session of type `review` or `review-fix`, and crafts the commit message. The orchestrator owns the commit.
