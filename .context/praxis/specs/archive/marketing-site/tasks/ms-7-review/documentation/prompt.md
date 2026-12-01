# Documentation — ms-7-review (Phase 7: Instrumentation + deploy-readiness)

You are the documentation step for the Phase 7 review task. Follow `.context/praxis/templates/documentation/review.md` in full: read the prior handoffs (review, human-decision, and review-fix if it ran), write a review-flavoured progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update the review task's status and the top-level index fields, evaluate diagrams if review-fix touched code, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-7-review`. **Review type**: `phase-review`. **Phase number**: `7`.
- **`task_status_intent`**: honour what the orchestrator passes — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: this is the phase boundary — advancing `current_phase` to 8 (and `next_task` to the first eligible Phase-8 task) happens here when the review passes. Recompute `next_task` per the priority order in the template (retry candidates first, then next pending whose dependencies are all `passed`). Phase 8's tasks are ms-8-1 (depends on ms-1-2, passed) and ms-8-2 (depends on ms-8-1 + ms-7-1 + ms-7-2) — the first eligible is `ms-8-1`. Note ms-8-1 `default_model: sonnet`, `requires_human_review: false`. Do NOT author or start Phase 8 work here; also note that the "Before Phase 8 (extraction is irreversible)" review trigger fires before ms-8-2's extraction — flag it in the progress session so the orchestrator is aware.
- **AVL — A5**: assumption A5 ("Cookieless PostHog config truly stores/reads nothing on-device (no banner)") stays **Pending** — Phase 7 reconciled the CODE side (the init config honours the Privacy Notice's cookieless claims, verified cookieless-with-a-test-key in the browser) but live-data validation is genuinely the follow-up live-wiring spec's. Record A5's terminal state honestly as Pending with its validation method/outcome updated to note the code-side posture is now in place and verified inert + cookieless-with-test-key. Do NOT flip A5 to Confirmed. If the review found A5 dishonestly flipped and review-fix reverted it, record that. No other A-row closes in Phase 7.
- **Coordination notes**: sweep for open coordination notes and record their disposition:
  - The **A5 analytics-posture note** (owner: the follow-up live-wiring spec) stays **OPEN**, now annotated that ms-7-1 reconciled the code-side cookieless config against the Privacy Notice; live key + runtime-data wiring remains the follow-up spec's.
  - The **ZIP-commit-at-extraction note** (the generated ZIP is gitignored in the monorepo and must be committed into / regenerated in the extracted marketing-site repo at Phase 8) stays **OPEN**, owned by Phase 8 (ms-8-2).
  - The **kit README wp.org-URL manual-swap note** (static Markdown cannot thread through `urls.ts`) stays **OPEN**, owned by the wp.org-publication spec.
  - Note that the deploy artefacts (netlify.toml, sitemap `site`) are deploy-ready but live Netlify/DNS/domain wiring is explicitly the follow-up spec's — confirm the review found nothing claiming live wiring.
- **Diagrams**: none associated with this phase (`diagrams: []`). The plan's Diagram Impact section notes an optional nested-repo-topology diagram could be authored at Phase 8 but is deferred; do not author one here. Skip unless review-fix unexpectedly touched structural code an existing diagram covers (none is expected).
- **Commit type**: `chore` per the review-doc convention — `[ms-7-review]: chore - Mark Phase 7 review <passed|failed>, record session-NNN`. Use your actual model name in the `Co-Authored-By` line per the review-doc template.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
