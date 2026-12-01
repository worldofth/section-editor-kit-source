# Human Decision — ds-7-review: Phase 7 (Editing editor track)

This step pauses the pipeline for human review. The orchestrator runs it in the **main
conversation thread** (not a subagent), presents the review report's findings across three
sequential decision gates, and writes the human-decision handoff from the responses.

Adapts `.context/praxis/templates/review/human-decision.md` — the canonical three-gate structure
is intact.

---

## Decision 1: Code Findings

Present the Phase 7 review report's code findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

For Phase 7, the highest-stakes findings to surface prominently if present: a reference to the
deferred/never-captured `editor-inactive-fields-panel.png` (High), a red `docs-build` (High), an
edit to `src/` or a scope-breaking edit to the sidebar config / other parts' stubs / dev-track or
reference pages (High), a premium tier-label leak of build/flag/gating mechanics (High),
material content inaccuracy vs the `src/` source on any of the five pages (Medium), live preview
mis-tiered as premium or missing the free/opt-in fact (Medium), an embedded screenshot breaking
the prose-only convention (Medium), the missing ds-7-1→ds-9-1 screenshot carry-forward note
(Medium), and a stale "32" field-type count (Medium).

### Options

- **APPROVE** — no code issues need fixing; continue past review-fix to documentation.
- **REQUEST_CHANGES** — issues need fixing; continue to review-fix, then documentation. "Fix all"
  means every severity (high, medium, AND low) unless the human explicitly scopes which to
  address.
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked
  `status: failed`.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings),
or `BLOCK` (with what must be resolved).

Note: the Closure-Phase live-regression sidebar in the base template is **N/A** here — it applies
to full-spec/closure reviews, not a single-phase review. Phase 7 has no live-walkthrough gate
(unlike Phase 5) and no generated-fragment gate (unlike Phase 6); the editor-track accuracy and
screenshot-deferral evidence is handled in the review report's Appendix A.

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments,
summary rewrites, deprecations, merges), or "None".

For each, respond `Approve` / `Modify (…)` / `Skip`. If none: `No lesson recommendations —
proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (pattern additions,
modifications, deprecations, or selection-guidance updates), or "None".

For each, respond `Approve` / `Modify (…)` / `Skip`. If none: `No template recommendations —
proceeding.`

---

## After all three decisions

The orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation
  (BLOCK also marks the relevant task failed).
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three feed a single review-fix step; review-fix honours these recorded decisions and does NOT
re-ask for scope. The documentation step always runs and records the outcome.
