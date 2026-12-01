# Human Decision — Phase 4 review (audit-remediation)

This step pauses the pipeline for human review of the Phase 4 review report. It runs in the main
conversation thread, not as a subagent. The orchestrator reads the review report
(`reviews/phase-4-review.md`), presents the findings inline across three sequential decision gates, and
writes the human-decision handoff from the human's responses. Complete all three gates before the
orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact. No
closure-phase live-regression sidebar applies — this is a phase review, not a full-spec closure.

---

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the
set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 4-Specific Analyses appendix verdicts inline so the human sees them alongside the
severity findings: per-artefact removal completeness (each of the four removed across every layer,
including the three `themeStylesheetUrl` layers), the residual-reference zero-hit verdict per removed
identifier, the "what stays" boundary audit (base Popover quartet intact, AssetLoader parity branch
survives, other `wcpMassMigration` keys intact, the queryKey carrying the inlined `'wce'` literal), the
`refactors-replace` verdict, and the `AssetLoader` comment-correction accuracy. These appendix verdicts
are context for the Decision 1 vote — a failed appendix check (e.g. a surviving `themeStylesheetUrl`
layer, a residual reference to a removed identifier, an over-deleted base Popover component, a broken
queryKey, or an AssetLoader comment still citing wpi-4-2) should be reflected as a corresponding Section 1
finding the human is voting on.

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and goes to documentation to
  record the clean pass. Use when there are no Critical/High findings and any remaining items are
  acceptable as-is.
- **REQUEST_CHANGES** — issues need fixing; the pipeline goes to the review-fix step. Note: "fix all"
  means every severity including Low — do not skip lows unless the human explicitly scopes which
  severities to address. The human may scope (e.g., "REQUEST_CHANGES: fix H1 and the AssetLoader comment").
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked
  `status: failed`. Use for the rare critical case (e.g., an over-deletion broke the editor's Popover
  surface so it no longer type-checks, or a removed layer left a broken cross-language reference that
  cannot be resolved without a deeper change).

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which
findings), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments, summary
rewrites, deprecations, merges), or "None". Phase 4 prescribes `refactors-replace`, `fix-all-errors`, and
`handoff-runtime-read` for `ar-4-1` but performs no lesson fold of its own — Decision 2 concerns any
lesson changes the reviewer recommends arising from how the phase landed (for example, a note that the
multi-layer / cross-language removal completeness check is worth capturing as a refactor sub-discipline,
or a weight observation if a prescribed lesson proved decisive).

For each recommendation: **Approve** (apply as written), **Modify** (apply with specified changes), or
**Skip**. Response format: `L1: Approve` / `L2: Modify — …` / `L3: Skip`. If none:
`No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (additions, modifications,
selection-guidance updates), or "None". A plausible candidate this phase could surface is a
`generator/refactor.md` note on the multi-layer / cross-language removal completeness check (when a single
dead artefact occupies layers in different files and languages, enumerate every layer as a removal sub-unit
and sweep across all of them) — present whatever the report actually recommends.

For each: **Approve**, **Modify**, or **Skip**. Response format: `T1: Approve` / `T2: Modify — …` /
`T3: Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for
code remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix;
APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item
in that category regardless of severity. Write the human-decision handoff recording each gate's verdict so
review-fix (if it runs) and documentation can consume the recorded scope without re-asking.
