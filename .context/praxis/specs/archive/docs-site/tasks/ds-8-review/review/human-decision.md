# Human Decision — ds-8-review: Phase 8 (Schema Evolution + Reference)

This step pauses the pipeline for human review. The orchestrator runs it in the **main
conversation thread** (not a subagent), presents the review report's findings across three
sequential decision gates, and writes the human-decision handoff from the responses.

Adapts `.context/praxis/templates/review/human-decision.md` — the canonical three-gate structure
is intact.

---

## Decision 1: Code Findings

Present the Phase 8 review report's code findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

For Phase 8, the highest-stakes findings to surface prominently if present: the field-types
catalogue missing one or more `_generated` fragments (High — the "every field type" acceptance
criterion), a premium tier-label leak of build/flag/gating/cross-plugin/licensing mechanics on
`mass-migration` or `rest-endpoints` (High), a red `docs-build` (High), an edit to `src/` /
`astro.config.mjs` / `_generated/` / the out-of-scope unlinked pages
(`reference/field-types/select.mdx`, `premium-badge-demo.mdx`) (High), a hand-copied options table
in the catalogue (High — `schema-generation-invariant`), material content inaccuracy vs source on
any of the ten pages (Medium), the schema union stated as `anyOf` where the live schema is `oneOf`
(Medium), a mis-tiered REST endpoint (Medium), an A2 row overclaimed to Confirmed without a
committed-artifact build (Medium), and a stale "32" field-type count (Medium).

### Options

- **APPROVE** — no code issues need fixing; continue past review-fix to documentation.
- **REQUEST_CHANGES** — issues need fixing; continue to review-fix, then documentation. "Fix all"
  means every severity (high, medium, AND low) unless the human explicitly scopes which to address.
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked
  `status: failed`.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings),
or `BLOCK` (with what must be resolved).

Note: the Closure-Phase live-regression sidebar in the base template is **N/A** here — it applies
to full-spec/closure reviews, not a single-phase review. Phase 8 has no live-walkthrough gate
(unlike Phase 5) and no generated-fragment-generation gate (unlike Phase 6 — Phase 8 CONSUMES the
fragments); the catalogue-completeness and schema-evolution-accuracy evidence is handled in the
review report's Appendix A.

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
