# Human Decision: Phase 1 review

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. The orchestrator reads the Phase 1 review report (`reviews/phase-1-review.md` via the review-result handoff), presents the findings across three sequential decision gates, and records the human's responses into the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full decision-gate script and response formats. This prompt notes the Phase-1 specifics.

## Decision 1: Code findings

Present the review report's Section 1 findings grouped by severity (Critical / High / Medium / Low), then ask for `APPROVE`, `REQUEST_CHANGES` (optionally scoped to specific findings), or `BLOCK`. For this phase the most likely findings are rulebook fidelity gaps (a dropped rule or do/don't pair), an incomplete two-level `spec-assumption-verification` wiring (files named but no runtime re-read instruction), or a displaced truthfulness pin. "Fix all" means every severity, including low, unless the human scopes otherwise.

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (or "None"). For each, capture Approve / Modify / Skip. `spec-assumption-verification` (dvr-1-2's prescribed lesson) is a natural candidate for a weight or summary note if the two-level application went cleanly.

## Decision 3: Template catalogue

Present the review report's Section 3 template-catalogue recommendations (or "None"). For each, capture Approve / Modify / Skip. Note that this phase itself edited catalogue templates, so recommendations may concern how those edits were shaped.

## After all three decisions

Write the human-decision handoff recording all three verdicts and the routing (REQUEST_CHANGES or BLOCK on Decision 1 triggers the review-fix step; APPROVE skips it; Decision 2/3 Approve/Modify entries feed the same review-fix step). The review-fix step, if it runs, must honour the scope recorded here rather than re-asking the human. The documentation step always runs afterward to record the outcome.

The Closure-Phase Sidebar in the base template does NOT apply here (this is a phase review, not a full-spec closure review, and Phase 1 has no live-site reproduction work).
