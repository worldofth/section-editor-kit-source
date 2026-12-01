# Human Decision: srf-3-review — Phase 3 (DocsLinks → keyed array)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Read the Phase 3 review report (`handoffs/review-result.md`, i.e. `reviews/phase-3-review.md`), present its three sections as three sequential decision gates, and record the human's answers into the human-decision handoff. Complete all three before the orchestrator proceeds. This adapts `.context/praxis/templates/review/human-decision.md`; keep the three-gate structure intact.

---

## Decision 1: Code Findings

Present the review's Section 1 findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the `## Phase 3-Specific Analyses` appendix — the DocsLinks Slug-Parity Table (15 keys byte-identical?), the completeness-sweep result (70 → 0, including the 11 Strings.php docblocks), and the `.pot` byte-diff result — so the human sees the artefact-verification outcome alongside the code findings. As the pattern-setter phase, also surface whether the reviewer judged the shape clean enough for a Phase-4 author to copy.

### Options

- **APPROVE** — no code issues need fixing; skip review-fix and continue to documentation to record the clean pass. Appropriate when DocsLinks consumes the trait correctly (no memoization, `entries()` built at call time, `fieldTypeAnchor` the one closure), all 15 slug values are byte-identical, the completeness sweep is zero (docblocks included), and the `.pot` files are byte-identical.
- **REQUEST_CHANGES** — issues need fixing now; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless the human scopes specific IDs.
- **BLOCK** — critical issues must be resolved before continuing; srf-3-1 is marked `status: failed` and documentation records the blocked state. For this phase a genuine block would be something like a surviving old-form call site that fatals at runtime, a memoized `entries()` (poisons the pattern the Strings reshape copies), or a `.pot` that no longer regenerates byte-identically (an accidental gettext wrap corrupting the reshape diff guard before Phases 4–5 even start).

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings, e.g. "REQUEST_CHANGES: fix H1, M2"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review's Section 2 lesson recommendations:

- [list each recommendation, or "None"]

Phase 3 prescribed two lessons on srf-3-1: `refactors-replace` (the 15 old methods removed, not kept alongside) and `enumerate-then-reconcile-for-completeness-contracts` (the inventory-independent sweep reaching zero, with the 11 Strings.php docblocks reconciled into the greppable surface). The review's `### Prescribed vs Applied Analysis` should confirm both were applied; if the review recommends a new lesson or an amendment (e.g. a container-swap-retains-keys discipline worth codifying now that the first reshape is done), present it here. For each recommendation reply Approve / Modify (specify) / Skip. If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review's Section 3 template catalogue recommendations:

- [list each recommendation, or "None"]

Candidate here: srf-3-1 adapted `generator/refactor.md` for a **container swap that retains keys** (method-names-become-array-keys, no rename ledger) — a distinct sub-shape from refactor.md's deletion-list and rename-ledger sub-variants. If the review judges it worth codifying as a `refactor.md` sub-variant (so the Phase 4/5 Strings reshapes and future registry conversions cite it), present it. The evaluator's added `.pot` byte-identity phase for a non-i18n refactor is another candidate. For each, reply Approve / Modify (specify) / Skip. If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

Record the verdicts in the human-decision handoff and route:

- **Decision 1 REQUEST_CHANGES or BLOCK** → review-fix runs (BLOCK also marks srf-3-1 failed via documentation).
- **Decision 1 APPROVE** → skip review-fix, go straight to documentation to record the clean pass.
- **Decision 2 / Decision 3 Approve/Modify** entries → review-fix applies the lesson-index and template-catalogue edits inline.

Pass this human-decision handoff to the review-fix step at dispatch so it honours the recorded scope rather than re-asking.
