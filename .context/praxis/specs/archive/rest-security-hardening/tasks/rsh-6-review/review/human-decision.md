# Human Decision — rsh-6-review: Phase 6 (full-surface hardening)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/phase-6-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Phase 6-Specific Analyses** verdict prominently — this is the phase's acceptance evidence, and Phase 6 reviews evidence more than code:

- **Five-Part Scanner Checklist Audit (rsh-6-1)**: confirm each CVE category (authorization / input sanitization / output escaping / SQL no-regression / resource limits) has a cited landed artefact + guarding test. Call out any category asserted clean without evidence, and confirm the hero `<style>` block-padding residual is carried with a disposition + coordination-note token (not silently dropped) — and whether that disposition (out-of-scope follow-up vs. ship-blocking) is judged defensible.
- **Programmatic-Caller Grep Audit (rsh-6-1)**: confirm the enumeration was inventory-independent and the `programmatic-edit_posts-caller` count is zero (the acceptance criterion; A4 defense-in-depth). Call out any genuine programmatic caller recorded as benign.
- **Role-Matrix Regression Audit (rsh-6-1)**: confirm no legitimate caller regressed across Contributor/Author/Editor/Administrator (admin CRUD works, editor gets a real 403, in-editor reads work at Author, stored `<script>` neutralized, CF7 renders), that `sage` was activated + restored, and that sanitization was tested as author (not editor).
- Note the **both-suites-green** verdict and the **agent-browser (not Playwright)** matrix verdict.

### Options

- **APPROVE** — no issues need fixing; proceed to documentation and record the clean pass. Phase 6 is a phase boundary — approving advances the spec to Phase 6 complete and unblocks the full-spec review (rsh-review-full).
- **REQUEST_CHANGES** — issues need fixing; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless you explicitly scope which to address. Note that many likely Phase 6 findings are evidence-quality fixes (re-run the grep inventory-independently, add a missing checklist citation, restore the dropped residual, re-run a role-matrix cell as author) rather than production code changes.
- **BLOCK** — a critical issue: rsh-6-1 surfaced a genuine hardening gap (an un-gated route, a missed sanitizer callsite, an unbounded query, a reachable traversal), a genuinely un-nonced/mis-gated shipping caller, a red test gate, or a silent A5 React change. The most relevant task is marked `status: failed` and human intervention is required. A ship-gate hardening gap is the shape most likely to BLOCK here.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Phase 6 is a plausible source of a lesson around pre-ship verification-sweep discipline (an inventory-independent programmatic-caller grep + a cited five-part checklist as a completeness contract at the ship gate), or promotion of `enumerate-then-reconcile-for-completeness-contracts` if the grep+checklist is a clean further application on this project. Weigh any proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". A verification-sweep generator pattern (grep + checklist + role matrix as reusable evidence tables) is a plausible catalogue candidate if it recurs. For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass and advances the phase. Record the decisions in the human-decision handoff so review-fix and documentation honour the recorded scope.
