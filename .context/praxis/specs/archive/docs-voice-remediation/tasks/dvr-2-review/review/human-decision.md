# Human Decision: Phase 2 review

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. The orchestrator reads the Phase 2 review report (`reviews/phase-2-review.md` via the review-result handoff), presents the findings across three sequential decision gates, and records the human's responses into the human-decision handoff.

Follow `.context/praxis/templates/review/human-decision.md` for the full decision-gate script and response formats. This prompt notes the Phase-2 specifics.

## Decision 1: Code findings

Present the review report's Section 1 findings grouped by severity (Critical / High / Medium / Low), then ask for `APPROVE`, `REQUEST_CHANGES` (optionally scoped to specific findings), or `BLOCK`. For this phase the most likely findings are a surviving em dash in the regenerated `_generated/` tree (a third emit site — falsifies A3), a hand-edited rather than regenerated fragment (schema-generation-invariant breach), a subsystem sweep that touched an assertion string or runtime value in `generate.test.ts`, or a red docs-* gate accepted as baseline. "Fix all" means every severity, including low, unless the human scopes otherwise.

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (or "None"). `schema-generation-invariant` (dvr-2-1's prescribed lesson) and `handoff-runtime-read` are natural candidates for a reinforcement note if the source-fix + marker-location applied cleanly. For each recommendation capture Approve / Modify / Skip.

## Decision 3: Template catalogue

Present the review report's Section 3 template-catalogue recommendations (or "None"). For each, capture Approve / Modify / Skip.

## After all three decisions

Write the human-decision handoff recording all three verdicts and the routing (REQUEST_CHANGES or BLOCK on Decision 1 triggers the review-fix step; APPROVE skips it; Decision 2/3 Approve/Modify entries feed the same review-fix step). The review-fix step, if it runs, must honour the scope recorded here rather than re-asking the human. The documentation step always runs afterward to record the outcome and flip AVL row A3.

The Closure-Phase Sidebar in the base template does NOT apply here (this is a phase review, not a full-spec closure review, and Phase 2 has no live-site reproduction work).
