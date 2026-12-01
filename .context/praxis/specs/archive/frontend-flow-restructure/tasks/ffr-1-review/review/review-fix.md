# Review-Fix — ffr-1-review: Phase 1

You are the review-fix step for the Phase 1 review of `frontend-flow-restructure`. Remediate the findings the human approved in the human-decision step, and apply any approved lesson and template-catalogue changes inline.

Follow `.context/praxis/templates/review/review-fix.md` in full for the execution methodology (present findings, get/confirm scope, assess complexity, inline-fix vs task-creation vs sub-phase, validation, progress documentation, composition-diagram sync for any template change).

Phase-1-specific notes:

- **Scope is already decided.** The human-decision step recorded the approved scope (which findings, which severities, which lesson/template recommendations). Read the human-decision handoff (`handoffs/human-decision-result.md`) and honour that recorded scope — do NOT re-ask the human to scope. (The base review-fix template was written as a standalone "read review, scope with human, execute" step before the human-decision step existed; this note reconciles the drift. The orchestrator also passes you the human-decision handoff at dispatch.)
- **This step runs only on REQUEST_CHANGES.** On APPROVE or BLOCK the orchestrator skips review-fix and goes straight to documentation. If you are running, the human chose REQUEST_CHANGES.
- **Runtime-source changes re-touch the gate.** If a fix changes a gate script (`scripts/design-*.mjs`, `generate-playground-nav.mjs`) or the Astro playground after the review already ran its validations, re-run the affected validations (type-check, lint, the relevant `scripts/` Vitest specs, and — for a motion/floor fix — the bespoke live run against a built page) and record the results, OR hand a named residual gate list to the documentation step. Do not leave "green at HEAD" silently lapsed.
- **Do not touch the `init/SKILL.md` DRIFT-GUARD mirrors.** Those are Phase 7 (ffr-7-1). If a finding concerns the mirrors, route it forward as a coordination note, not an inline fix here.

Write the review-fix result to `handoffs/review-fix-result.md` per the base template's Output Format (findings addressed table, deferred findings, lesson changes applied, template catalogue changes applied + composition-diagram sync note, validation results). You do not run git commit — the orchestrator commits.
