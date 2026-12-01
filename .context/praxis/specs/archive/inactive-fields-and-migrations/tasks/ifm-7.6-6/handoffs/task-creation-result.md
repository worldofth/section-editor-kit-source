# Task Creation Result: ifm-7.6-6

## Created from

- Origin: user-reported regression during ifm-7.6-3 dispatch consideration (2026-05-19).
- Authoring shape: inline by orchestrator (not create-next-task) because the scope is narrow and well-understood, and auto mode is active.

## Pipeline shape

Standard three-step pipeline (generator → evaluator → documentation). The browser-gate variant is **agent-browser**, not Playwright — see evaluator/prompt.md Phase 2.

## Authoring notes

- This task was added mid-phase to close a gap that was created by the c16c2634 review-fix landing without an evaluator step. The praxis convention for `review-fix` lacks an independent verification phase; the user noticed the preview popup still did not match the live preview some time after that fix was assumed-complete. ifm-7.6-6 deliberately uses the standard generator/evaluator/documentation shape so the claim of parity is independently checked before commit.
- `requires_human_review: true` is set on the index entry to highlight this task during the Phase 7.6 review (ifm-7.6-review).
- Dependencies are listed as `[ifm-7-2]` (the task that originally introduced the popup). It does not depend on the other Phase 7.6 tasks; it can dispatch any time after ifm-7-2 is in main, which it is.

## Prompts authored

- `generator/prompt.md` — investigation discipline first, then fix. Bias toward live-preview render-path reuse over envelope-fix.
- `generator/predecessor-output.md` — full history of ifm-7-2 + c16c2634 attempts.
- `generator/regression-target.md` — the bug, acceptance criteria, hypotheses, and why review-fix without eval let this slip.
- `generator/integration-sites.md` — file locations, agent-browser browser-gate workflow, bundle-rebuild precondition, cross-plugin contract notes.
- `evaluator/prompt.md` — Phase 2 is agent-browser side-by-side, not Playwright dispatch.
- `documentation/prompt.md` — commit message type is `fix`, not `test`.

## Notes for the generator

- Read `generator/regression-target.md` BEFORE proposing a fix. The user's hypothesis ("styles inlined in the footer") is a symptom, not necessarily the root cause.
- The browser gate (and the load-bearing acceptance signal) is **agent-browser screenshots side-by-side with the live frontend preview**. A Playwright spec is welcome only as a bonus.
- The c16c2634 fix is in main; you are modifying its current state, not the pre-fix state.
