# Human Decision — rsh-review-full: full-spec review (rest-security-hardening)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the full-spec review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/full-spec-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Phase 999-Specific Analyses** outcome prominently — this is the spec's closure evidence:

- **Dual-Write Retroactive Sweep**: confirm all six `reviews/phase-{1..6}-review.md` canonical files exist (all present at authoring time). Call out any missing canonical review.
- **Five-Part Scanner Checklist Closure Re-Walk**: confirm each CVE category (authorization / input sanitization / output escaping / SQL no-regression / resource limits) cites a landed artefact + guarding test verified against live source. Call out any category asserted clean without evidence, and — the serious shape — any genuine hardening gap the closure re-walk surfaced (un-gated route, missed sanitizer callsite, unbounded query, reachable traversal).
- **AVL Terminal-State Audit**: confirm A1–A6 are all terminal. A3 (save-time-only sanitization acceptable for v1) is the row most likely still `Pending`; a `Pending` row at closure blocks APPROVE until resolved.
- **Coordination-Note Closure Sweep**: confirm the open hero `<style>` block-padding residual is dispositioned to closure (flipped to `(closed …)` or recorded as a named post-ship follow-up), not shipped silently open, and whether that disposition is judged defensible.
- Note the **both-suites-green** verdict (`make test`, free + premium) and the **zero React/TS diff** A5 verdict across the whole spec.

### Options

- **APPROVE** — the spec is coherent and complete; proceed to documentation and record the clean pass. Approving here sets `rsh-review-full` passed and unblocks `rsh-final` (the spec-completion task that removes the spec from `active.yaml` and records it as completed in `completed.yaml`, in place — the folder stays under `.context/praxis/specs/` per the current convention).
- **REQUEST_CHANGES** — inconsistencies or gaps must be resolved before the spec leaves `active.yaml`. Proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless you explicitly scope which to address. Likely closure findings are documentary/evidence fixes (a missing canonical review copy, a `Pending` A3 row to flip, a dropped coordination note to restore) rather than production code. Precedent: ar-review-full returned REQUEST_CHANGES on a `Pending` A-row and was remediated in active before APPROVE.
- **BLOCK** — a critical issue: the closure re-walk surfaced a genuine hardening gap (an un-gated route, a missed sanitizer callsite, an unbounded query, a reachable traversal), a red `make test` gate, or a silent A5-violating React change. The most relevant task is marked `status: failed` and human intervention is required. A ship-gate hardening gap is the shape most likely to BLOCK here.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

### Closure-phase live-regression verification (resolve before the Decision 1 verdict)

This spec's browser gate throughout was **agent-browser against the live docker site** (`live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4), and the save-time sanitizer's live behaviour is the load-bearing closure evidence: a non-`unfiltered_html` user's stored `<script>` is neutralized in rendered output (top level AND nested depth), an administrator's rich HTML round-trips intact, a CF7 shortcode still renders a working `<form>`, and the three raised writes return a real `rest_forbidden` 403 to a lower role while admin CRUD works from the `manage_options` screens. If the review report defers live corroboration to this step, resolve it — do not silently approve a closure review with an unresolved live-verification deferral. Choose one and record it inline in the Decision 1 rationale:

- **(a) Run the live agent-browser verification now** — exercise the sanitizer strip/preserve behaviour and the capability raises on the premium docker site (activate `sage` to reach the global-section routes; test sanitization as author/contributor, NOT editor — editors hold `unfiltered_html`; restore the original theme afterward) and record the outcome.
- **(b) Waive it with a one-line rationale** — e.g. the phase-2 and phase-6 agent-browser matrices are the closure-time pins and the surface is byte-unchanged since.
- **(c) BLOCK on live verification** — withhold APPROVE until the live pass runs.

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Plausible full-spec-view candidates: a lesson on save-time meta sanitization mirroring core's `content_save_pre` boundary (the spec's architectural anchor — meta never receives `wp_filter_post_kses`, so the plugin must supply the equivalent boundary), or a weight/summary adjustment on `inert-when-absent-optional-rest-params` (born at Phase 3) or `enumerate-then-reconcile-for-completeness-contracts` given their repeated load-bearing use across this spec. Weigh each proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". A verification-sweep generator pattern (pre-ship grep + five-part checklist + role matrix as reusable evidence tables) is a plausible catalogue candidate if the full-spec view judges it recurring. For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass, advances `current_phase` to 999, and recomputes `next_task` to `rsh-final`. Any REQUEST_CHANGES remediation must land before the spec leaves `active.yaml`. Record the decisions (including the live-verification resolution) in the human-decision handoff so review-fix and documentation honour the recorded scope.
