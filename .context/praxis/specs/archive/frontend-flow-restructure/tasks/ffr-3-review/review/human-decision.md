# Human Decision — ffr-3-review: Phase 3 (six-source parity audit)

This step runs in the main conversation thread (not a subagent). The orchestrator reads the Phase 3 review report, presents the findings across three sequential decision points, and — because the pin-schema lock is what every downstream phase consumes — frames Decision 1 around the Six-Source Byte-Symmetric Parity Audit verdict (Appendix A of the review). Complete all three decisions before proceeding. Follow `.context/praxis/templates/review/human-decision.md` for the general three-gate structure; the Phase-3 framing below layers on top.

---

## Decision 1: Code Findings + Parity Audit

Present, from the review report:

- Appendix A's **CLEAN / DRIFT verdict** and its per-key × six-source parity matrix (the reviewer's independent `rg -Fc` re-run), the state of the two drift fixes (design-SKILL five→six count; "four sources"/"Phase 7" → "six sources"/Phase-3-audit prose), the three-way anchor-split correctness, and the enumerate-then-reconcile completeness result.
- Code findings grouped by severity: **Critical** / **High** / **Medium** / **Low** (or "None" per bucket).

Options (the parity verdict maps onto the standard three):

- **APPROVE (CLEAN)** — the schema landed byte-symmetric across all six sources, both drift fixes closed, the three-way anchor split is correctly stated, and the completeness enumeration reconciled cleanly. No blocking findings. AVL A4 closes to `Confirmed`. Phase 3 is done; downstream phases may consume the locked schema. Optionally note which minor findings are deferred.
- **REQUEST_CHANGES** — the migration is sound but findings must be fixed before the schema is consumed downstream. Specify which (e.g. "REQUEST_CHANGES: fix the underscored `link_key` in library/SKILL.md, and all mediums"). "Fix all" means every severity, low included.
- **BLOCK (DRIFT)** — at least one key is not byte-symmetric across the six sources, a drift fix is unclosed, an anchor is wrong or still-deferred, or a key form is unaccounted. The schema would silently mis-serve downstream consumers; the most relevant task (`ffr-3-1`) is marked `status: failed`. Do not APPROVE past an unresolved DRIFT.

Reply `APPROVE`, `REQUEST_CHANGES: <scope>`, or `BLOCK: <which key/source drifts, or which drift fix is unclosed>`.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". This phase is the strongest single exercise of `cross-source-schema-parity` (weight 5) to date on a real six-source lockstep migration, so a weight-confirmation or validation-addendum recommendation is plausible; adjudicate it here. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations — or "None". The fold-the-parity-briefing-into-the-prompt adaptation (no separate `context-references.md`) may warrant a catalogue note if it recurs. For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix step (Decision 1 APPROVE skips it and proceeds to documentation); Decision 2 and Decision 3 Approve/Modify entries → applied inline by review-fix. All three feed one review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation know the settled scope. On BLOCK (DRIFT), the documentation step records the blocked state and the specific parity break durably, and leaves AVL A4 at `Pending`.
