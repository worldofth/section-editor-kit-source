# Human Decision Result — audit-2-review

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES**

Fix the following findings; skip the rest:

- **Fix M1** — Update `tasks/index.yaml:116` and `project-plan.md:114` from "four agent-prompt generator templates" to "five agent-prompt generator templates" (same edit covers L4).
- **Fix L2** — Update evaluator-prompt grep patterns for `composition-diagram.md` H3 anchors to be backtick-aware (`'^### .generator/audit-'` rather than `'^### generator/audit-'`). Apply wherever this reusable pattern lives (`prompt-markdown-only.md` and/or related verification surfaces).
- **Fix L4** — Same edit as M1 (the project-plan manifestation).

**Skip**:
- **M2** — Defer `composition-diagram.md` size-growth decision; revisit at Phase 6.
- **L1** — Leave `audit-overview.md` three-section spine as backtick-inline strings (deliberate, well-motivated).
- **L3** — `audit-finding.md` 127-line overshoot is load-bearing; leave as-is.

## Decision 2: Lessons

**Verdict: Approve all recommendations**

- **L-rec-1: Approve** — Bump `handoff-runtime-read` weight from 4 (core) to 5 (fundamental). Phase 2 is the fourth clean cross-spec application; audit-2-3's application surfaced a *convention* (backtick-wrapped H3 paths), not just shifted line numbers.
- **L-rec-2: Approve (as observation, do NOT promote yet)** — Note `heterogeneous-deliverable-tasks-combine-template-patterns` as a candidate; revisit after a second application.
- **L-rec-3: Approve (as observation, do NOT promote yet)** — Note `forward-dependency-acceptable-when-coordinated-within-phase` as a candidate; revisit after a second application.
- **L-rec-4: Approve** — No new lesson promotions warranted from Phase 2 process reflections.

## Decision 3: Template Catalogue

**Verdict: Approve all recommendations**

- **T-rec-1: Approve** — Add H2-vs-H3 expansion guidance bullet to `coding/catalogue-entry.md` under the parity-surface discussion: "If you need to expand a sibling template with new expository content, use H3 or lower headings — H2s are part of the byte-identical parity surface across siblings."
- **T-rec-2: Approve** — Add a brief "How to add a new entry" authoring-conventions preamble to `composition-diagram.md` near the top, naming the backtick-wrapped H3 path convention verbatim.
- **T-rec-3: Approve** — Update the prescribed grep pattern in `evaluator/prompt-markdown-only.md` (or wherever the Phase S grep-pattern guidance for composition-diagram lives) to be backtick-aware. Coordinates with L2 fix in Decision 1.
- **T-rec-4: Approve** — Fix "four → five" wording in `tasks/index.yaml:116` + `project-plan.md:114`. Coordinates with M1/L4 fix in Decision 1.
- **T-rec-5: Approve (as deferred observation)** — Note `audit-pipeline.yaml` as a promotion candidate to first-class catalogue pattern; defer until a second spec uses it.

## Routing

- Decision 1 REQUEST_CHANGES → review-fix step runs to address M1, L2, L4
- Decision 2 Approve → review-fix applies lesson index edits (weight bump for handoff-runtime-read; observation notes for L-rec-2/3)
- Decision 3 Approve → review-fix applies template catalogue updates (T-rec-1 through T-rec-4 actionable; T-rec-5 noted as deferred observation)
