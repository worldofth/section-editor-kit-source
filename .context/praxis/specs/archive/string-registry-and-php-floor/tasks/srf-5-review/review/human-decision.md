# Human Decision: srf-5-review — Phase 5 (pro Strings reshape)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the Phase 5 review report (`handoffs/review-result.md`, i.e. `reviews/phase-5-review.md`), present its three sections as three sequential decision gates, and record the human's answers into the human-decision handoff. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact.

---

## Decision 1: Code Findings

Present the review's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the `## Phase 5-Specific Analyses` appendix — the Free↔Pro Cross-Source Parity Table (the phase's signature certification that the pro shape mirrors the free canonical class), the Rename-Ledger Completeness Table (28 rows, keys globally unique), the aggregate pro-tree completeness-sweep result (zero, exit 1, incl. the deactivation-guard caller rewritten), and the `.pot` msgid-set-integrity result (pro msgid set unchanged vs the srf-2-2 baseline — locations/order legitimately churned and were committed — plus free byte-identical) — so the human sees the artefact-verification outcome alongside the code findings. As the closing reshape, surface whether the reviewer judged the two registries now read as one system (shape parity clean).

### Options

- **APPROVE** — no code issues need fixing; skip review-fix and continue to documentation to record the clean pass. Appropriate when no static registry method remains, the pro-tree sweep is zero, the 28-row ledger reconciles with convention-compliant globally-unique keys, the pro shape mirrors the free canonical class (parity table all-match), the `versionGuardNotice` closure keeps its gettext call inline, nothing memoizes, and the pro `.pot` msgid set is unchanged (free byte-identical).
- **REQUEST_CHANGES** — issues need fixing now; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human scopes specific IDs.
- **BLOCK** — critical issues must be resolved before continuing; the offending task is marked `status: failed` and documentation records the blocked state. For this phase a genuine block would be something like a surviving old-form call site that fatals (especially the deactivation-guard caller), a cross-group duplicate key silently overwriting an entry (a literal unreachable), a memoized `entries()`, a broken `versionGuardNotice` closure, a pro shape that diverges structurally from the free canonical class (parity broken — the two registries no longer read as one system), or a pro `.pot` whose regenerated msgid set no longer matches the baseline (an accidental literal mangle/drop corrupting the extraction-integrity guard).

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings, e.g. "REQUEST_CHANGES: fix H1, M2"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

Phase 5 prescribed lessons on srf-5-1: `cross-source-schema-parity`, `refactors-replace`, `handoff-runtime-read`. The review's `### Prescribed vs Applied Analysis` should confirm each was applied — especially `cross-source-schema-parity` (the pro reshape mirrored the free canonical shape; the parity table is the evidence) and `handoff-runtime-read` in the read direction (the generator read the live free `Strings.php` + srf-4-x handoffs, not the plan's stale line numbers). The `sequential-single-file-reshape` lesson authored at srf-4-review does not strictly apply (Phase 5 is a single task, not a multi-slice sequence), but note if the review found it was nonetheless exercised in the predecessor-read direction. If the review recommends a new lesson or an amendment (e.g. a "mirror-the-sibling-registry" note, or a weight change on `cross-source-schema-parity`), present it here. For each recommendation reply Approve / Modify (specify) / Skip. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

The `generator/refactor.md` Registry-Reshape Sub-Variant was codified at srf-4-review and srf-5-1 is its first re-use (and its first single-task, sibling-mirroring application). If the review judges the sub-variant needs an amendment to cover the single-task / cross-source-mirror shape explicitly (Phase 4 authored it against the multi-slice free case), present that here. The evaluator's `.pot`-integrity phase and the cross-source parity dimension are candidates for codification into the sub-variant if the review judges them reusably distinct. For each, reply Approve / Modify (specify) / Skip. If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks the offending task failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
