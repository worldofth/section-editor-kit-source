# Task Creation Result — wpi-1-review

## Task overview

`wpi-1-review` is the phase-review task closing out Phase 1 of the `wordpress-integrations` spec. Phase 1 installed Contact Form 7 and Yoast SEO permanently into both Docker WordPress sites via composer (`wpi-1-1`) and documented the install + activation flow in `docker/README.md` (`wpi-1-2`). This review verifies the two implementation tasks landed cleanly: the composer entries match the spec's caret pins, the lockfile resolved within-range versions, the plugin payloads are gitignored, both Docker sites have both plugins active, and the docs subsection covers the six required points with runnable commands.

The task matters because Phase 2 (SectionRenderService extraction) and Phase 3 (shortcode pass-through) onwards depend on CF7 and Yoast being permanently present in the dev environment. A Phase 1 escape — for example, CF7 resolving to 6.2.x (which forces PHP 8.3+) or a missing docs point that lets a fresh-clone developer skip the per-site activation step — would surface as a confusing failure several phases downstream. The phase-review's two appendices (Composer Install Verification and Documentation Verification) are the load-bearing catch.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` by layering two Phase 1-specific appendices after Section 3 (Template Catalogue Recommendations) and before the final `## Recommendation` decision. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim with equal prominence; the appendices are PHASE-SPECIFIC ANALYSES that feed Decision 1 with concrete evidence but do not replace or subordinate any section. This follows the canonical phase-review adaptation pattern documented in `composition-diagram.md` (the four-appendix pattern from `manual-worktrees-and-parallel-mode-removal` Phase 5 review is the precedent; Phase 4 of `automated-e2e-tests` is the original worked example).

Appendix A (Composer Install Verification) re-runs the verifications independently of the wpi-1-1 evaluator's runs: composer.json constraint greps, composer.lock resolved-version inspection (with explicit attention to CF7 staying in 6.1.* and Yoast SEO staying in 27.6+), plugin-payload-on-disk checks, gitignore-status checks, and the live `make wp SITE=<site> plugin list --status=active` invocations for both sites. The "live re-run by the reviewer" pattern is the structural backstop against an environment drift between when wpi-1-1 evaluated and when the review runs — if a plugin got deactivated in the interim (Docker container restart, manual deactivation), the review catches it before approving Phase 1.

Appendix B (Documentation Verification) re-runs the docs verifications independently of the wpi-1-2 evaluator's runs: heading-inventory delta against the phase-start commit, verbatim-grep checks for the six load-bearing identifiers (plugin slugs + composer install + per-site activation commands + volume-destruction caveat), code-fence balance check, a fresh-clone-developer simulation (read the subsection end-to-end and assess whether the six required points are coherently covered), and a surrounding-section invariance check.

The `review/human-decision.md` template adapts the standard three-gate structure with Phase 1's verification appendix outcomes pre-summarised in Decision 1's presentation block. The Closure-Phase Sidebar is omitted — Phase 1 is not a closure phase. The three decision gates (code findings, lessons, template catalogue) survive intact.

The `review/review-fix.md` template uses the standard shape generically. Phase 1's likely findings are well-bounded (version-pin drift in composer.json, missing docs point, parity violation outside the `require` block, drift between docs and live state); inline fixes are the default. The orchestrator passes the human-decision handoff at dispatch time per the semantic-drift compensation pattern documented in the `create-next-task` skill.

The `documentation/prompt.md` adapts `templates/documentation/review.md` with two Phase 1-specific tweaks: it advances `current_phase` from 1 to 2 on APPROVE (Phase 2 is `SectionRenderService` extraction), and it sets `next_task` to `wpi-2-1` (the first task in Phase 2, which has no dependencies on Phase 1 directly but follows in the natural ordering).

## Validations rationale

The task's `validations` array is `[]`. There is no automated check that runs during the review pipeline; the verifications LIVE inside the review prompt's Appendix A and Appendix B as live re-runs of the structural validations that defined Phase 1's deliverables.

`type-check`, `lint`, `test`, `build`, `php-test`, `browser` — none apply at the review-task level. Phase 1's deliverables are configuration JSON, a lockfile, and a markdown subsection; the validations that matter (composer.json greps, lockfile resolved-version inspection, per-site plugin-list output, docs heading inventory, six-point coverage, code-fence balance) are deterministic shell + rg invocations that the review subagent runs as part of producing its report.

Verification flows through the review report's appendices and the three-section spine. The human-decision step ratifies; the review-fix step (if invoked) re-runs the same appendix checks against the post-fix state; the documentation step closes out the task.

## Prompt design choices

The review prompt is optimised for three failure modes:

1. **CF7 6.2.x silent resolution.** Composer's caret resolution chooses the highest release within the constraint at install time. If upstream ships CF7 6.2 (PHP 8.3+) between Phase 1's task-creation and the review run, composer could legitimately resolve to 6.2.x — which would break the PHP 8.2 docker stack but might pass wpi-1-1's evaluator if the evaluator only verifies "an entry exists" rather than "the resolved version is in-range". Appendix A explicitly inspects the resolved version against the 6.1.* range and flags 6.2.x as a Critical finding. This is the load-bearing PHP-version-compatibility catch.

2. **Live state drift between task execution and review.** `make wp SITE=<site> plugin list --status=active` is a runtime read against the Docker site's database; the result depends on what the database carries at read time. If the database has been rebuilt (`docker compose down -v`), wpi-1-1's captured output is stale and the live state is "neither plugin active". Appendix A's "re-run the plugin-list invocations live" sub-step catches this — the review trusts the live observation, not the predecessor's frozen capture.

3. **Docs drift from reality.** wpi-1-2 documented what wpi-1-1 produced based on wpi-1-1's handoff at the time wpi-1-2 ran. If wpi-1-1 needed a retry that changed something (e.g., the version constraint was tightened in iteration 2 from `^6.1` to `~6.1.0` because of a 6.2.x resolution), the docs may still reflect the iteration-1 state. Appendix B's six-point coverage audit and surrounding-section invariance check, combined with the review's "cross-task continuity" analysis dimension, are the catch.

The `human-decision.md` prompt enumerates the load-bearing Appendix A and Appendix B outcomes in Decision 1's presentation block so the human is not asked to make a verdict in the abstract. The APPROVE / REQUEST_CHANGES / BLOCK Use-When rubrics are explicit about which findings trigger which verdict — a CF7 6.2.x resolution is named as a BLOCK trigger; a version-pin drift in composer.json is REQUEST_CHANGES; a deactivated plugin on either site is BLOCK; a missing docs point is REQUEST_CHANGES.

The `review-fix.md` prompt is bounded by Phase 1's narrow surface area. Three files at most can be touched (`site/composer.json`, `site/composer.lock` via `composer update`, `docker/README.md`); inline is the expected default. Task creation is flagged as unexpected — if review-fix finds itself proposing task creation, that signals the original Phase 1 had a more significant gap than the review caught initially, and a re-review of the new tasks would be in order.

The `documentation/prompt.md`'s `current_phase` advance (1 → 2) and `next_task` selection (`wpi-2-1`) are the Phase 1 specifics layered onto the standard documentation/review template. Phase 2 (`wpi-2-1`: Extract SectionRenderService) has no dependencies in `tasks/index.yaml`, so it's the next-pending task whose dependencies are satisfied (a trivially-true condition). The Assumption Validation Log Audit step explicitly states Phase 1 doesn't bear on any assumption row — A1-A7 are downstream-phase surfaces.

Context files placed in the task folder: none. The review subagent reads live files at runtime; embedding any static context would risk drift. The lessons index, spec.md, project-plan.md, commands.json, and all task-folder handoffs are referenced by path in the prompt.

## Concerns and risks

The principal risk is the live state assumption in Appendix A's per-site plugin-list re-run. If the Docker containers are down at review time (`make ps SITE=<site>` shows down), the reviewer must bring them up before running the verification. The prompt explicitly names this: "If `make ps SITE=<site>` shows a site is down, `make up SITE=<site>` first". A reviewer that skips the bringup and skips the re-run would issue an APPROVE without actually verifying the live state — that would be a Phase 1 review escape. The Output Format's Appendix A explicitly demands verbatim plugin-list output; an empty or "not running" output is itself a finding to surface, not a reason to skip the check.

A secondary risk is the appendix structure being misread as a peer of the three-section spine. The prompt explicitly states "Phase 1-specific concerns are layered as appendices after Section 3 and before the final Recommendation" and the Boundaries section reinforces it: "You do not collapse the three-section spine into a flat numbered list. Section 1, Section 2, Section 3 are mandatory and equally prominent. Phase-specific concerns are appendices after Section 3, never inside Sections 1-3". This is the failure mode the `create-next-task` skill's structural-integrity dimension is explicitly designed to catch in its phase-review-prompt audit.

A tertiary risk is the human-decision step pre-summarising appendix outcomes incorrectly. If the orchestrator copies the wrong field from the review report into Decision 1's presentation block, the human votes on stale information. The mitigation is the explicit pointer in `human-decision.md` to "Read those appendices before issuing Decision 1" — the human is told to verify the orchestrator's summary against the report itself.

Risk overall is low. Phase 1 is a narrow surface (two implementation tasks with deterministic deliverables, clear verification gates) and the review's appendices are mechanical. The most likely outcome is a clean APPROVE; if any of the three risks above manifest, the human-decision step's verdict surface is well-equipped to route accordingly.
