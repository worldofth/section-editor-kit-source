# Human Decision — ds-9-review: Phase 9 (Changelog + consistency + deploy)

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation
thread** (not a subagent), presents the review report's findings across three sequential decision
gates, and writes the human-decision handoff from the responses.

Adapts `.context/praxis/templates/review/human-decision.md` — the canonical three-gate structure is
intact.

---

## Decision 1: Code Findings

Present the Phase 9 review report's code findings grouped by severity:

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

For Phase 9, the highest-stakes findings to surface prominently if present: a leftover changelog stub
or a fabricated generated-from-git history (High/Medium), a premium tier-label leak of
build/flag/gating/cross-plugin/licensing mechanics on any page (High), a still-unlinked-and-undecided
disposition page — `reference/field-types/select.mdx` or `premium-badge-demo.mdx` (High, the standing
carry-forward this phase exists to close), a red `docs-build` (High), a dangling link to a deleted
page (High), an edit to `src/` / `_generated/` / the plugins (High), a fabricated `site` URL baked
into `astro.config.mjs` (Medium — it poisons `sitemap.xml`), a silently-surviving open coordination
note (Medium — the full-spec review will trip over it), an A3 row overclaimed to Confirmed without a
real live deploy (Medium), and a mis-targeted cross-link (Medium).

### Options

- **APPROVE** — no code issues need fixing; continue past review-fix to documentation.
- **REQUEST_CHANGES** — issues need fixing; continue to review-fix, then documentation. "Fix all"
  means every severity (high, medium, AND low) unless the human explicitly scopes which to address.
- **BLOCK** — critical issues must be resolved immediately; the most relevant task is marked
  `status: failed`.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally scoping which findings), or
`BLOCK` (with what must be resolved).

Note: the Closure-Phase live-regression sidebar in the base template is **N/A** here — it applies to
full-spec/closure reviews (ds-review-full), not a single-phase review. Phase 9's live surface is a
CONDITIONAL Netlify deploy-render that fires only if a real deploy URL exists; a documented dry-run is
the expected v1 outcome, verified in the review report's Appendix A. (Phase 9 is nonetheless the last
content phase, so its Appendix A doubles as a closure-readiness check — but the formal closure/
live-regression review is ds-review-full's.)

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments, summary
rewrites, deprecations, merges), or "None".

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

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers the review-fix step for code remediation (BLOCK
  also marks the relevant task failed).
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three feed a single review-fix step; review-fix honours these recorded decisions and does NOT
re-ask for scope. The documentation step always runs and records the outcome.
