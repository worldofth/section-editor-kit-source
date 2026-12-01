# Human Decision Prompt — ftc-7.5-review

This step pauses the Phase 7.5 review pipeline for human review. The orchestrator presents the review report findings across three sequential decision gates. Complete all three before the orchestrator proceeds.

Phase 7.5 is a single-task adhoc phase. The review surface is bounded: one substantive task (`ftc-7.5-1`) reclassified three field types from premium to free via build-profile + feature-flag-group split + YAML re-migration + cross-source-doc synchronisation. The phase-review prompt produces a report with the standard three-section spine plus four phase-specific appendices (Group-Narrowing Disposition, Cross-Source Schema Parity Verdict, YAML Migration Audit Trail, Predecessor-Scaffolding-Cleanup Audit).

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Present appendix findings here (Phase 7.5-specific):**

- **Appendix A — Group-Narrowing Disposition** — [summary verdict, e.g., "Group split landed cleanly; new groups `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location); zero stale `compound-fields` references"]
- **Appendix B — Cross-Source Schema Parity Verdict** — [summary table verdict: MATCH or DIVERGE per artefact (coverage table, spec.md data-model, prevention diagram); any DIVERGE row is escalated as Section 1 High finding]
- **Appendix C — YAML Migration Audit Trail** — [summary: git rename chains intact through ftc-5-1 to pre-Phase-5 locations; content invariance confirmed]
- **Appendix D — Predecessor-Scaffolding-Cleanup Audit** — [summary: discriminator-grep hits classified per the historical-vs-forward-looking framework; agreement/disagreement with generator's classification table]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step to documentation.

Use when:
- No Critical or High findings exist
- All four appendices return MATCH / CLEAN verdicts
- Cross-source parity holds across all three artefacts
- Both browser scenarios passed cleanly
- The overall reclassification quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation, then documentation.

Use when:
- High findings exist that should be addressed now
- Appendix B (Cross-Source Schema Parity) has DIVERGE rows — divergence is load-bearing per `cross-source-schema-parity` (weight 5)
- Appendix D (Predecessor-Scaffolding-Cleanup) has incomplete cleanup or mis-classification
- Stale `compound-fields` references survived the sweep
- Cross-source artefacts disagree with the implemented state

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked `status: failed` in the task index.

Use when:
- The reclassification didn't land in the free build (Scenario A failed)
- The group split broke premium coverage (Scenario B failed; fields missing from premium picker)
- Out-of-scope edits to React components, PHP, or Playwright specs

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, M1, and all appendix-B divergences")
- `BLOCK` — with brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from Section 2 here:**

- [list each recommendation, or "None"]

The six prescribed lessons for ftc-7.5-1 were:
- `refactors-replace` (weight 4) — within-task and cross-task application
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — bounded in-scope fixes during cross-source synchronisation
- `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) — discriminator-grep against ftc-5-1's "11 premium YAMLs" enumeration
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) — no Playwright authoring in this task scope
- `feature-flag-constants-live-in-two-places` (weight 2) — ambient + define block parity
- `cross-source-schema-parity` (weight 5, fundamental) — three cross-source artefacts in lockstep

If the review surfaces patterns warranting a new lesson, a weight adjustment (e.g., promote `predecessor-scaffolding-cleanup-at-contract-shift` from 2 → 3 if Phase 7.5 demonstrates clean second application), or a deprecation, present them here.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by identifier and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing templates, deprecations, or selection-guidance updates.

**Present template recommendations from Section 3 here:**

- [list each recommendation, or "None"]

Phase 7.5-specific candidates the reviewer may surface:
- Refinements to `generator/refactor.md` if the group-narrowing pattern (split-a-group-when-flipping-half-its-members) recurs across future feature-flag tasks.
- Refinements to the cross-source synchronisation guidance if Appendix B surfaced edge cases not yet covered by `cross-source-schema-parity` lesson.
- Refinements to the dual-site asymmetric browser-scenario shape in `evaluator/prompt.md` if the reclassification's reverse-direction shape (free hides 8 / shows 3) generalises beyond this one task.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications
- **Skip** — do not apply this change

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If no template recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once you have responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

The documentation step always runs after — it records the review outcome in the progress index and updates the task status to `passed` (APPROVE / successful REQUEST_CHANGES remediation) or `failed` (BLOCK / unresolved REQUEST_CHANGES).
