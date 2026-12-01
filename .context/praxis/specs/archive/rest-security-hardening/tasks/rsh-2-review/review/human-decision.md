# Human Decision — rsh-2-review: Phase 2 (Save-time XSS sanitizer)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/phase-2-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Phase 2-Specific Analyses** verdicts — this is the phase's load-bearing acceptance evidence, so present it prominently:

- **Save-Time Sanitizer Boundary Audit → four-callsite coverage matrix**: confirm all four write callsites (`PostMeta::save`, `writePostData`, `GlobalSectionsRepository::create`/`update`) are wired with a correctly-directed `unfiltered_html` gate and resolved config (or a documented fallback). Note the reachability reality — only `PostMeta::save` is the live non-admin XSS surface; callsites 2–4 are `manage_options`-only defense-in-depth (gate always bypasses live, sanitize branch exercised via direct-call unit test). Call out any row the reviewer could not confirm, or any matrix that misrepresents callsites 2–4 as live Contributor-covered.
- **Save-Time Sanitizer Boundary Audit → reality-test evidence table**: confirm the checkpoints were verified — Contributor `<script>` neutralized (top AND nested depth); non-admin legitimate rich content PRESERVED by `wp_kses_post` (the A2 permissiveness check); admin rich HTML round-trips (the gate-bypass check); CF7 renders a working `<form>` — and state which rows were verified live via agent-browser vs corroborated by the documented fallback. A phase resting on unit tests alone with the reality-test skipped (not corroborated) is a reason to withhold APPROVE. Watch for A2 confirmed only on the admin bypass (over-claimed — the admin path skips kses and does not test allowlist permissiveness).
- **Trust-Model Note**: confirm the save-time boundary placement is correct and the render-time `sek_text` pass-through is byte-unchanged (no render-time kses re-introducing the `wpi-6-4` CF7 regression).

### Options

- **APPROVE** — no code issues need fixing; proceed to documentation and record the clean pass. Phase 2 is the phase boundary — approving advances the spec to Phase 3.
- **REQUEST_CHANGES** — issues need fixing; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless you explicitly scope which to address.
- **BLOCK** — a critical issue (e.g. a missed callsite leaving an unsanitized write path, an inverted gate, a nested-depth script that persists, or render-time kses re-breaking CF7); the most relevant task is marked `status: failed` and human intervention is required.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Phase 2 is a plausible source of a new lesson (a save-time-vs-render-time boundary-placement lesson, or a field-type-coverage-source lesson), so weigh any proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass and advances the phase. Record the decisions in the human-decision handoff so review-fix and documentation honour the recorded scope.
