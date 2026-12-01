# Task Creation Result — pds-5-review

## Task overview

pds-5-review is the single-phase review of Phase 5 (Plugin Check gate). It judges whether pds-5-1's `make plugin-check` harness is a trustworthy gate, and whether pds-5-2 drove Plugin Check's `plugin_repo` category to zero errors on the packaged artifact honestly: fixes in source, annotations whose reasons are true, warnings resolved or justified. The spec's Review Triggers make a green `plugin_repo` run the condition for starting Phase 6, so this review's recommendation decides whether the domain swap and submission work may begin.

## Template catalogue patterns referenced

`review/prompt.md` is a spine-preserving overlay on `review/phase-review.md`, the same shape pds-3-review and pds-4-review used. It defers the three-section spine, the pre-spine headers, the Context Loading Procedure, the AC Domain Rule and the Recommendation to the base template, and adds Phase-5 focus areas plus one appendix after Section 3 ("Plugin Check Gate Acceptance Closure"). `review/human-decision.md` adapts the template's three gates, asks inline (no question-picker tool, per the user's standing preference), and carries the routing rule that a file-changing or task-creating sign-off answer makes Decision 1 `REQUEST_CHANGES`. `review/review-fix.md` adapts the template with replace-not-workaround notes for each finding class Phase 5 can produce. The documentation step uses `documentation/review.md`.

## Validations rationale

The array is `[]`, the review convention: the review step runs its own gate set (the full TypeScript and PHP gates, `check-pot`, `check:package` with and without the bypass, `make plugin-check`, and both Playwright projects one after the other) and records every result in `## Validation Results`. The review-fix step's validation list is scoped to what it changed.

## Prompt design choices

The review prompt is optimised to catch a gate that looks green but is not. It has the reviewer re-run the gate independently and compare against `pcp-report.md`. It audits the harness's teardown and hygiene from outside, with the reviewer's own exit-code mutants, and demands Pass V's positive control. Pass V exists because Plugin Check skips `vendor/`, which would otherwise hide the bundled `sek-core`. The reviewer also reads the starter smoke against the handlers it imitates, and audits every Phase-5 annotation plus a sample of pds-1-4's for truth, since those comments are exactly what a wp.org reviewer reads. The decided scope is listed so that the harness's deliberate shape, Pass V, the production and debug-off pass conditions, the smoke, the file-mod fix and pds-5-2's human decisions are judged as decisions. The coordination notes are listed from the live register at authoring time, phrased record-as-found, following the Step 3r rule. The sign-off points cover the decisions this phase can leave open. As first authored there were five: the `composer.json` packaging choice, third-party vendor findings, A7's deferral wording, WordPress currency at submission, and readiness for Phase 6. The revisions below added the AC 6 reading and the full-spec review's timing, which makes seven.

## Concerns and risks

pds-5-2's iteration count and its human decisions are unknown at authoring time, so the decided-scope item that covers them points the reviewer at `handoffs/decision-<n>.md` rather than naming outcomes. The review re-runs `package:free`, `check:package` twice, `make plugin-check` and both Playwright projects, so it is a long session, and the shell-facts block forbids running any two of them concurrently. If a WordPress release with a newer major.minor than `Tested up to` lands between pds-5-2 and this review (a patch release does not count), the `outdated_tested_upto_header` ERROR returns and the gate goes red for a reason outside the phase's code. The prompt treats that as a sign-off point with a 5.5 re-bump route, not as a code defect.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The fixes in this pass:

- The annotation inventory is swept over what actually ships: `rg -uu` over `build/section-editor-kit`, which held 58 non-vendor annotations at authoring time (12 under `starter/`, verified), plus `packages/sek-core/src`. The earlier source-tree sweep's `!tests/**` glob did not match from the repo root (M12).
- The prompt now says no Phase 5 commit touches `pcp-baseline.md`, replacing the false claim that it was unchanged since Phase 1. `79cdbe20 [pds-2-review]` edited it (M7).
- The reviewer checks `pcp-report.md` § 3 against pds-5-2's assessment handoff before reconciling (M3).
- The reviewer proves Pass V's gated partition with a planted ERROR of their own (H1).
- Currency is compared on major.minor (M10).
- The pre-run sweep is judged against the fixed names (M9).
- The Makefile sweep reads only the new target (L15).
- The PostMeta caveat carries both conditions (L7).
- An "AC 6 reading" sign-off point is added, and appendix (b) treats un-annotated accepted warnings as only provisionally MET (M1).
- The new `[pds-5-2 → pds-6-3]` note is expected among Phase 5's emitted notes (M5).
- In human-decision.md, APPROVE no longer implies Phase 6 may start. A "hold" answer has a `phase_hold` route that leaves `current_phase` at 5 (L18).
- The documentation step prefers `pds-6-2` as `next_task` while `pds-6-1` is blocked on the domains (L17).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Pass K now runs through the review. It is in the decided scope, in the gate, and in appendix (a). The reviewer's own planted controls cover all three routes: a file-type ERROR and a `late_escaping` ERROR, which must appear in Pass V-repo, and a `plugin_review_phpcs` ERROR (a raw `chmod()`, pcp-baseline B022), which must appear in Pass K-repo and be absent from Pass V (N1).

A Phase 6 hold had no route, because work-next has no hold state: a null `next_task` picks the next pending task. A hold is now a task-creating answer. Review-fix creates a 5.5 task, a `type: human` confirmation step for an outside event, and adds it to the dependencies of `pds-6-1` and `pds-6-2`. The documentation step keeps `current_phase` at 5, points `next_task` at that task, and never leaves it at `pds-5-review` (N12, N18).

The other fixes:

- Review-fix updates every affected `pcp-report.md` section, including § 8 for the AC 6 reading (N17).
- The currency wording is major.minor throughout (M10).
- The manifest's sign-off count is corrected to six (N16).

## Third post-review revision (create-next-tasks second re-review, REQUEST_CHANGES: fix all)

The plan names a maker call that belongs to this review: whether the full-spec review waits for the wp.org listing or runs after the runbook (`project-plan.md` § Phase 6 Gotchas, and the `tasks/index.yaml` notes). That is now the seventh sign-off point. Its "change" answer is a review-fix edit to `pds-review-full`'s dependencies (P3).

The hold route is now executable end to end (P6). A 5.5 hold task ends in a documentation step, because only that step writes task status, even when its pipeline is a `type: human` "domains bought" confirmation. The 5.5 phase carries its own review, and the Phase 6 tasks the hold covers depend on that review. The documentation step sets `current_phase` to 5.5.

The other fixes:

- The readiness sign-off now says that pointing `next_task` at pds-6-2 only postpones pds-6-1, and recommends the domains gate (P16).
- review-fix receives `handoffs: all`, so it reads the human-decision handoff it is scoped by (P12).
- The reviewer's planted file-type control uses a code neither evaluator used, and every control is checked against `gate.*.items` and `passes.V_repo` (P10, P15).
- The last currency wording and a missing full stop are fixed (M10).

## Fourth post-review revision (create-next-tasks third re-review, REQUEST_CHANGES: fix all, simplified contingency routes)

The third pass had specified rare contingency routes in more detail than work-next models, and each one bred new gaps. This pass simplifies them, and it supersedes the earlier revision entries where they differ, including the `phase_hold` route and the "domains bought" gate task.

- A Phase 6 hold is offered only for named **work**. It becomes a 5.5 phase with its own review, which Phase 6 then depends on. Waiting on an outside event, such as buying the domains, is recorded as a maker note, because pds-6-1 already carries that block in its own task (Q4).
- The full-spec review's timing is a **record-only** sign-off. A dependency edit alone cannot move a phase-999 task ahead of lower-phase tasks, and an early full-spec review would meet `Pending` A3 and A5 rows. The answer is recorded for whoever authors `pds-review-full`, along with the observation that its dependencies already lack `pds-2.5-review` (Q5, Q10, Q11).

The other fixes:

- review-fix's misplaced re-bump sentence is back in its bullet (Q6).
- review-fix's sign-off list is complete (Q7).
- Pass K's stub is in the review's and review-fix's teardown checks (Q8).
- The PostMeta wording reflects `be6023cb` and the raw-string storage (Q9).
- The reviewer's file-type control prefers `library_core_files` (Q14).
- The reviewer's hygiene sweep matches the generator's (Q17).

## Fifth and sixth post-review revisions (create-next-tasks fourth and fifth re-reviews, REQUEST_CHANGES: fix all)

The fifth pass qualified the documentation step's statement that pds-6-1 and pds-6-2 depend only on pds-5-review: it holds only when no 5.5 phase exists. The sixth pass made the decided-fix checks cover both callers of `AdminPages::renderCreateConfigForm()`: `renderEmptyState()`, and `renderStarterManualSetup()`, which the starter confirmation screen shows when it has blockers. It also changed the § 7 check to re-run the exact sweep command the report records (S6). This record now matches `manifest.yaml`.
