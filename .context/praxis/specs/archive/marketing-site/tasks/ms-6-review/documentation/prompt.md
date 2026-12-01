# Documentation — ms-6-review (Phase 6: Starter-kit ZIP subsystem)

You are the documentation step for the Phase 6 review task. Follow `.context/praxis/templates/documentation/review.md` in full: read the prior handoffs (review, human-decision, and review-fix if it ran), write a review-flavoured progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update the review task's status and the top-level index fields, evaluate diagrams if review-fix touched code, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, re-open findings, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-6-review`. **Review type**: `phase-review`. **Phase number**: `6`.
- **`task_status_intent`**: honour what the orchestrator passes — `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- **current_phase / next_task**: this is the phase boundary — advancing `current_phase` to 7 (and `next_task` to the first eligible Phase-7 task) happens here when the review passes. Recompute `next_task` per the priority order in the template (retry candidates first, then next pending whose dependencies are all `passed`). Phase 7's tasks are ms-7-1 (depends on ms-3-3, passed) and ms-7-2 (depends on ms-3-3 + ms-6-1, both passed) — the first eligible is `ms-7-1`. Note ms-7-1 `default_model: sonnet`, `requires_human_review: false`.
- **AVL — A1**: assumption A1 ("Pre-built Sage `public/build/` renders on activation with build optional") is Phase 6's to exercise. Record its terminal state honestly from the review: `Confirmed` only if the two-theme activation actually rendered Sage from its pre-built assets; `Pending` if docker was unavailable and a grounded exclude/include-set fallback was recorded. Do NOT flip A1 to Confirmed on the exclude-set assertion alone. If the review found A1 dishonestly flipped and review-fix corrected it, record that.
- **Coordination notes**: sweep for open coordination notes and record their disposition:
  - The **ms-4-1 carry-forward** (the kit does NOT auto-pull/bundle the SEK plugin; manual wp.org install) was directly exercised by the ms-6-2 README — confirm the review found the README honoured it (MIT kit vs separately-distributed GPL plugin kept distinct), and record it as addressed by the Phase-6 READMEs.
  - The **ZIP-commit forward note** (the generated ZIP is gitignored in the monorepo and must be committed into / regenerated in the extracted marketing-site repo at Phase 8) must remain **OPEN**, owned by Phase 8 (ms-8-2). Confirm it is carried forward, not closed.
  - The **kit README wp.org URL manual-swap note** (static Markdown cannot thread through `urls.ts`; reuses the `wpOrgUrl` placeholder) — record it OPEN, owned by the later wp.org-publication spec.
- **Diagrams**: none associated with this phase (`diagrams: []`). The packaging script → themes (`git ls-files`) → emitted ZIP → Download CTA chain is a new integration point named in the plan's "Dependencies & Integration Points" but no existing diagram documents it. Skip unless review-fix unexpectedly touched structural code that an existing diagram covers (none is expected).
- **Commit type**: `chore` per the review-doc convention — `[ms-6-review]: chore - Mark Phase 6 review <passed|failed>, record session-NNN`. Use your actual model name in the `Co-Authored-By` line per the review-doc template.

Return your results in the documentation-result handoff format at `.context/praxis/templates/handoff/documentation-result.md`, and write your process reflection to `handoffs/process-reflection-documentation.md`.
