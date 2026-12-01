# Human Decision — rsh-5-review: Phase 5 (CSRF audit, DoS docs & escaping hygiene)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/phase-5-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Phase 5-Specific Analyses** verdict prominently — this is the phase's acceptance evidence:

- **CSRF/Nonce Coverage Table (rsh-5-1)**: confirm every non-REST admin-action handler verifies a nonce + capability, that the confirmation sweep was inventory-independent, and that it surfaced the un-planned GET-nonce delete-config action in `AdminPages.php`. Confirm the readme documents the `sek_migrations_sweep_chunk_size` filter with the `[1,200]` clamp (closing rsh-3-review L3). Call out any handler recorded `covered` that is actually missing a nonce/cap.
- **Escaping-Sweep Reconciliation Audit (rsh-5-2)**: confirm the sweep reconciled all three themes AND the starterkit-classic PHP dialect (not just the two Blade themes), that url-in-href uses `esc_url` in both dialects (incl. the `esc_html`-in-href correction), color-in-style is hex-validated, and the raw `sek_text` sinks are intact + annotated (the wpi-6-4 guard). Call out any un-swept dialect, missed href site, or a kses'd `sek_text` sink.
- Note the **both-suites-green** verdict and the **agent-browser (not Playwright)** reality-test verdict.

### Options

- **APPROVE** — no code issues need fixing; proceed to documentation and record the clean pass. Phase 5 is a phase boundary — approving advances the spec to Phase 6.
- **REQUEST_CHANGES** — issues need fixing; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless you explicitly scope which to address.
- **BLOCK** — a critical issue (e.g. a `sek_text` sink kses'd re-introducing wpi-6-4, a genuinely un-nonced state-changing handler, or a silent React change violating A5); the most relevant task is marked `status: failed` and human intervention is required.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Phase 5 is a plausible source of a lesson around two-dialect escaping sweeps (the same vulnerability class expressed differently across a Blade and a classic-PHP theme), or promotion of `enumerate-then-reconcile-for-completeness-contracts` if the classic-PHP-tree catch is a clean third-plus application on this project. Weigh any proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass and advances the phase. Record the decisions in the human-decision handoff so review-fix and documentation honour the recorded scope.
