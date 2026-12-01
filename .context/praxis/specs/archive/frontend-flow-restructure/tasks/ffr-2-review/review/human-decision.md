# Human Decision — ffr-2-review: Phase 2 (schema-lock readiness)

This step runs in the main conversation thread (not a subagent). The orchestrator reads the Phase 2 review report, presents the findings across three sequential decision points, and — because Phase 2's live proof gates the Phase-3 pin-schema lock — frames Decision 1 around the Composition-Model Schema-Lock Readiness verdict (Appendix A of the review). Complete all three decisions before proceeding. Follow `.context/praxis/templates/review/human-decision.md` for the general three-gate structure; the Phase-2 framing below layers on top.

---

## Decision 1: Code Findings + Schema-Lock Readiness

Present, from the review report:

- Appendix A's **READY / NOT-READY verdict** and its rationale (the ffr-2-2 A6 slot-swap and A2 propagation evidence with their differing md5 and present screenshots, the determinism assertion, and the Phase-3 boundary integrity check — no pin schema locked prematurely in any Phase-2 deliverable).
- Code findings grouped by severity: **Critical** / **High** / **Medium** / **Low** (or "None" per bucket).

Options (the readiness verdict maps onto the standard three):

- **APPROVE (READY)** — the composition model is validated (A2/A6 proven live) and no Phase-2 deliverable locked a conflicting pin schema. No blocking findings. Phase 3 may lock the pin schema to the graph model. Optionally note which minor findings are deferred.
- **REQUEST_CHANGES** — the phase is sound but findings must be fixed before Phase 3. Specify which (e.g. "REQUEST_CHANGES: fix H1, and all mediums"). "Fix all" means every severity, low included.
- **BLOCK (NOT-READY)** — A2/A6 are not proven (the live proof is missing, copy-paste, or contradicted), OR a Phase-2 deliverable already locked a pin schema that conflicts with Phase 3's migration. Phase 3 must not lock the six-source schema yet; the most relevant task is marked `status: failed`. Do not APPROVE past an unresolved NOT-READY.

Reply `APPROVE`, `REQUEST_CHANGES: <scope>`, or `BLOCK: <what must be resolved / why the model is not yet validated>`.

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges) — or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations — or "None". For each, reply `Approve` / `Modify — <change>` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix step (Decision 1 APPROVE skips it and proceeds to documentation); Decision 2 and Decision 3 Approve/Modify entries → applied inline by review-fix. All three feed one review-fix step. Record the decisions in the human-decision handoff so review-fix and documentation know the settled scope. On BLOCK (NOT-READY), the documentation step records the blocked state and the schema-lock-readiness rationale durably.
