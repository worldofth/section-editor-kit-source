# Human Decision Prompt — audit-5-review

This step pauses the audit-5-review pipeline for the human's review of the Phase 5 review report. The orchestrator presents the report findings across three sequential decision points (code findings, lessons, template catalogue). Complete all three before the orchestrator proceeds to either review-fix (REQUEST_CHANGES) or documentation (APPROVE / BLOCK).

This prompt **adapts** `.context/praxis/templates/review/human-decision.md`. The three-gate structure is preserved; phase-specific decision contexts are layered in.

---

## Decision 1: Code Findings

The review report at `reviews/phase-5-review.md` contains code findings from three implementation tasks (audit-5-1, audit-5-2, audit-5-3) plus the Phase 5-Specific Analyses appendix (D1–D7). Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from review report Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Phase 5-specific dimensions to consider when reading the findings (these inform severity but the severity decision is the reviewer's):

- D1/D2 (Phase 5+6 procedure correctness): missing identifiers or missing map-then-map-then-reduce framing or missing no-op handling — typically Medium severity.
- D3 (Phase 7+8 procedure correctness): missing three-section spine reference or missing `type: human` distinction — typically High severity (downstream consumer contract; central design decision).
- D4 (cross-source-schema-parity): identifier drift between SKILL.md and canonical sources — typically Medium severity unless it would cause runtime misdispatch (then High).
- D5 (handoff-runtime-read application): silent reflections + clean execution → process observation; silent + mismatches → finding.
- D6 (reality-test outcomes): contradicted-status leaks in verifier outputs OR missing audit-folder artefacts OR boilerplate A-verdicts → High severity. Five-row spec.md Edit gaps → Medium severity.
- D7 (assumption-validation feedback loop): proposed spec refinements not applied → typically Low-Medium; surfaced emerging assumptions for Phase 6 → record as observation, not necessarily a code finding.

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past review-fix to documentation.

Use when:
- No Critical/High findings exist, OR all such findings are addressed in audit-5-3's in-scope fixes (already applied)
- All findings are minor and can be addressed in future work
- The Phase 5 deliverables meet the spec's acceptance criteria for the synthesis layers + overview pipeline

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix.

Use when:
- High-severity findings exist (especially D3 three-section spine compliance gaps, D6 contradicted-drop discipline violations, or D6 boilerplate A-verdicts)
- Pattern inconsistencies between Phase 5/6 and Phase 7/8 prose surfaced (D1-D3)
- audit-5-3 reality-test surfaced bugs that audit-5-3 deferred instead of fixing in scope (D6 critical per `test-failures-never-out-of-scope`)
- Spec-row Outcome columns are boilerplate or contradict the generator handoff's verdicts (D6b)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. audit-5-3 task marked as `status: failed` in the task index. Human intervention required before pipeline continues.

Use when:
- Critical findings undermine the audit pipeline's correctness (e.g., orchestrator-reads-handoff-content discipline broken; overview-agent's three-section spine contract broken at template level; verifier-replaces-finder discipline broken in real reality-test)
- Architectural problems require spec revision (e.g., A4 strongly Invalidated suggests synthesis-review gate should not be default-on; A6 strongly Invalidated suggests wave-pipelining is required for v1)
- Data corruption or source-code modifications detected (the route is read-only on source — any source-code mod is BLOCK-worthy)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix all highs and mediums, defer lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, merges. Phase 5 is likely to surface lesson candidates around: paired-phase Edit pattern (recurrence audit-5-1 + audit-5-2); Phase R full-pipeline coverage (third recurrence after audit-3-3 single-row + audit-4-2 three-row); five-row spec.md Edit chain discipline; Task-tool-availability dual-path front-loading (third recurrence); predecessor-IDs-in-process-reflection (Phase 4 review M3 carry-forward).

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

The review report Section 3 may contain template catalogue recommendations. Phase 5 is likely to surface several: paired-phase Edit pattern codification (two-instance recurrence); reality-test-execution-notes section as a generator-result template variant (three-instance recurrence — Phase 4 review Rec 5 carry-forward); Phase Po default-skip-for-praxis-framework or `prompt-markdown-only-praxis-framework.md` variant (now at eighth consecutive skip — strong empirical support); composition-diagram drift detection by audit-route itself (if surfaced); audit-overview.md prompt refinements (if overview-agent under-performed).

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

If there are no template catalogue recommendations, respond: `No template catalogue recommendations — proceeding.`

---

## After All Three Decisions

The orchestrator routes based on Decision 1:

- **APPROVE** → skip review-fix; proceed to documentation. Decisions 2 and 3 are applied during documentation (lesson updates via `manage-lessons` or compact-lessons; template updates via direct Edit per the recommendation).
- **REQUEST_CHANGES** → dispatch review-fix with the human-decision handoff naming the scoped findings and approved lesson/template changes.
- **BLOCK** → mark audit-5-3 as `status: failed` (or the most-relevant task per the review's recommendation); skip review-fix and documentation; halt the pipeline.
