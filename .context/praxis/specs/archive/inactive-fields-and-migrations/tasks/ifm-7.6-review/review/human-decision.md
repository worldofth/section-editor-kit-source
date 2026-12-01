# Human Decision — Phase 7.6 Review

This step pauses the pipeline for human review. The orchestrator (running in the main conversation thread, NOT a subagent) presents the review report's three sequential decision points. Complete all three before the orchestrator proceeds.

Read `handoffs/review-result.md` first — the review subagent produced it during the prior step. Present each Section's content here before asking for the corresponding decision.

---

## Decision 1: Code Findings

The review report's Section 1 contains code findings organised by severity. Present them below, grouped by severity:

- **Critical** — [list critical findings from review-result.md Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also surface the Phase-Specific Analyses appendix verdicts (A through E) — these are not findings per se but are load-bearing acceptance signals:

- **Appendix A (Cross-Source Parity Audit, ifm-7.6-3 + ifm-7.6-4 new fixture cases)**: byte-identical / divergence-found (with severity)
- **Appendix B (Architectural-Finding Integrity Audit, ifm-7.6-3 + ifm-7.6-5)**: clean / fix-needed-not-landed / fix-landed-with-symmetry / fix-landed-without-symmetry
- **Appendix C (Live Regression Fixture Intactness, header-5 + posts 222/224)**: INTACT / REVERTED / POLLUTED
- **Appendix D (Deviation Budget Reconciliation)**: rate normalised / continued overflow at moderate level / severe overflow
- **Appendix E (Coverage Matrix Completeness Verification, five cells)**: per-cell MET / PARTIAL / UNMET verdicts

### Options

**APPROVE** — Findings are minor and can be addressed later. The pipeline skips the review-fix step and continues to documentation, which records the clean pass.

Use when:
- No critical or high-severity findings.
- Appendix A shows byte-identical TS/PHP for every new fixture case.
- Appendix B shows clean or fix-landed-with-symmetry for both ifm-7.6-3 and ifm-7.6-5.
- Appendix C is INTACT.
- Appendix E shows MET for all five cells.

**REQUEST_CHANGES** — Issues need fixing now. The pipeline proceeds to review-fix for remediation, then to documentation.

Use when:
- High-severity findings exist that should be addressed before phase close.
- Appendix A shows TS/PHP divergence (cross-source parity violation).
- Appendix B shows fix-needed-not-landed (the test surfaced an architectural gap that wasn't fixed) OR fix-landed-without-symmetry (a fix landed but the byte-symmetry contract is broken).
- Appendix E shows PARTIAL on any cell that should be MET (e.g., Layer 1 only when Layer 2 was required).

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in `tasks/index.yaml`. Human intervention required.

Use when:
- Critical architectural finding (e.g., the FR-5 dotted-path-into-tabs contract is completely unimplemented in both runners and the fix would exceed Phase 7.6 scope).
- Appendix C shows REVERTED or POLLUTED — Phase 7.5's load-bearing invariant was broken by Phase 7.6 work.
- Data corruption discovered (e.g., orphan section instances trigger destructive writes in mass-migration apply).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale or a note on Phase-999 follow-ups.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1, H1, H2, all mediums; skip L1").
- `BLOCK` — with an explanation of what must be resolved before phase close.

---

## Decision 2: Lessons

The review report's Section 2 contains lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges. Present them below:

- [list each recommendation from review-result.md Section 2, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

Phase 7.6's likely lesson recommendations:

- Possible new sub-lesson: "runner-level dotted-path traversal must mirror descent-walker symmetry" — if ifm-7.6-3 surfaced an FR-5 gap and the fix codified this, it's worth a dedicated lesson detail file.
- Possible new sub-lesson: "cross-source byte-symmetry extends from runners to descent walkers to enumeration helpers" — if ifm-7.6-5's PHP-side needed fixing, the lesson captures the broader pattern.
- Possible refinement of `cross-source-schema-parity` (weight 5) — extend detail file to cover the parity-cases.json bind-mount sha256 verification pattern.
- Possible refinement of `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) — extend to cover orphan-instance silent-skip as a documented sub-discipline.
- Possible new lesson: "verification-first discipline for architectural gap detection" — if Phase 7.6's three-outcome categorisation pattern (ifm-7.6-3 and ifm-7.6-5) worked well, codify it as a reusable pattern.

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

The review report's Section 3 contains template catalogue recommendations: new patterns, modifications to existing patterns, or deprecations. Present them below:

- [list each recommendation from review-result.md Section 3, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

Phase 7.6's likely template recommendations:

- `templates/generator/general.md` — possibly a "Cross-source parity fixture extension" section codifying the bind-mount sha256 check pattern used in ifm-7.6-3.
- `templates/evaluator/prompt.md` — possibly a "Cross-source byte-symmetry audit" first-class section, generalising the matrix audit used in ifm-7.6-3 and ifm-7.6-5 evaluators.
- `templates/generator/general.md` — possibly a "Three-outcome verification discipline" section codifying the cases-first-then-observe pattern from ifm-7.6-3 and ifm-7.6-5.
- `templates/documentation/deviation.md` — possibly extension naming outcome-categorisation framing as a first-class deviation type (for tasks that explicitly anticipate three-outcome branches).

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes based on the combined response:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify entries** → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify entries** → review-fix applies template catalogue updates.
- **Decision 1 APPROVE + no Decision 2/3 entries** → skip review-fix, proceed to documentation.

All three decisions feed a single review-fix step. "Fix all" in any decision means every item in that category.

The orchestrator writes `handoffs/human-decision-result.md` capturing the verdict for all three decisions, then routes accordingly.
