# Task Creation Result — wpi-5-review

## Task overview

- **ID**: wpi-5-review
- **Title**: Phase 5 review — TanStack Query migration for relational fields
- **Phase**: 5 — TanStack Query migration for relational fields
- **What it accomplishes in context**: Phase boundary review of Phase 5. Audits the four implementation tasks (wpi-5-1 foundation, wpi-5-2 PostObject+Taxonomy migration, wpi-5-3 User+Menu+LinkField migration + useContentSearch deletion, wpi-5-4 browser validation gate) against the spec's Phase 5 Requirements + Acceptance Criteria. Five phase-specific appendices layer over the three-section spine to validate the architectural anchors: reactive 403 middleware, QueryClient config fidelity, useContentSearch deletion completeness, LinkField scope-expansion discipline, and stale-nonce browser-test evidence quality.

## Template catalogue patterns referenced

- **Review**: `templates/review/phase-review.md` (advisory). Adapted for Phase 5's specific concerns. The three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is preserved verbatim. Phase 5-specific concerns layer as appendices A-E after Section 3 and before the final Recommendation. The adaptation follows Phase 4's `wpi-4-review/review/prompt.md` as the canonical worked example.
- **Human-decision**: `templates/review/human-decision.md`. Three decision gates preserved; Appendix C (useContentSearch deletion-completeness) flagged as a hard gate — an INCOMPLETE verdict on Appendix C MUST surface as a Code Finding in Decision 1 because the refactor-replaces lesson (weight 4) is the architectural anchor of the phase.
- **Review-fix**: `templates/review/review-fix.md` (standard). Adapted minimally; the human-decision handoff carries the actual fix list. Phase 5 finding categories enumerated as fix-shape guidance.
- **Documentation**: `templates/documentation/review.md`. The review variant's context contract (review handoff + human-decision handoff + optional review-fix handoff) matches the review pipeline's pipeline definition.

## Validations rationale

`validations: []` per `tasks/index.yaml`. Review tasks have no mechanical validations of their own — the review subagent runs the validation evidence audit (independently inspecting the four implementation tasks' evaluator handoffs + spot-checking commands like `npm run test`, `rg useContentSearch src/`, `ls src/hooks/useContentSearch.ts`).

If the review subagent runs validations as part of its appendix-evidence-gathering, they are inline observations, not mechanical-gate validations.

## Prompt design choices

1. **Three-section spine preserved verbatim** — the human-decision step depends on the three decision gates. Phase 5-specific concerns are appendices, not flat-list peers of the three sections. The composition-diagram pattern from Phase 4 is mirrored.

2. **Appendix C (useContentSearch deletion) flagged as hard gate** — the refactor-replaces lesson (weight 4) is the spec's Phase 5 architectural commitment. An incomplete deletion blocks APPROVE regardless of how clean the other appendices are. The human-decision script names this explicitly.

3. **Appendix E (stale-nonce evidence) flagged as the architecture-anchor validation** — the reactive 403 middleware is the foundation's correctness story; the wpi-5-4 stale-nonce simulation is its end-to-end test. Weak evidence on Appendix E is a HIGH finding because a regression here goes undetected without it.

4. **Cross-task disciplines audited** — `predecessor-scaffolding-cleanup-at-contract-shift` (wpi-5-2 left useContentSearch live; wpi-5-3 cleaned it up in scope) is audited explicitly. The handoff narrative must frame the deletion as the cross-task deliverable, not a stand-alone follow-up.

5. **LinkField scope-expansion captured** — discovered during phase narration; folded into wpi-5-3. The review confirms the discipline (discovery-first-scope-expansion-vs-phase-boundary-deferral) was honoured.

6. **Lesson candidates for reweight** — `wp-apifetch-parse-false-rejects` (weight 2) was applied in both wpi-5-1 and wpi-5-2/5-3; `mock-referential-stability` (weight 2) was applied in wpi-5-2 and wpi-5-3. After clean two-task applications, reweight to 3 is a plausible Section 2 recommendation. The review subagent assesses.

7. **No new patterns auto-recommended** — Section 3 may be empty for Phase 5; the migration was well-supported by existing react-component.md + refactor.md + general.md templates. If a recurring pattern emerges (e.g., a "cross-task migration with terminal deletion" template), the review subagent surfaces it.

## Concerns and risks

- **Re-review burden**: if the review subagent flags High/Critical findings and the human approves them, review-fix executes; the documentation step then records the remediation. The pipeline supports this loop naturally.

- **Browser-evidence verification cost**: the review subagent may need to inspect wpi-5-4's screenshot evidence. Screenshots live at `/run/user/1000/agent-browser/tmp/screenshots/`; the review prompt names the path. If screenshots are inaccessible (e.g., the directory is cleaned between sessions), the review falls back to evidence-quality assessment via the network-panel transcripts in the wpi-5-4 handoff.

- **A5 update verification**: the wpi-5-4 documentation step is responsible for updating spec.md's A5 row. The review documentation step audits at HEAD. If A5 is unset, it surfaces as an observation, not a review finding — the actual update lives in the wpi-5-4 documentation handoff.

- **Reactive 403 middleware test coverage gap risk**: the wpi-5-1 test file covers the unit-level behaviour. The wpi-5-4 browser test covers the integration. If both pass cleanly but a real-world failure mode exists (e.g., the WP Heartbeat doesn't tick `rest_nonce` and admin-ajax also fails because the user's session is genuinely expired), the dual-test surface won't catch it. The review subagent reads the middleware source AND the test file AND the browser evidence to assess; it may surface a HIGH finding around "Heartbeat layer not exercised, only reactive layer".

- **Premium-build coverage**: the wpi-5-1 evaluator runs `build:premium` (in its validations array). The wpi-5-2 and wpi-5-3 evaluators do not (validations limited to type-check/lint/test). The review may surface a Medium finding if premium-specific defects are plausible — e.g., a feature-flag interaction or a premium-only field type that consumes the new hooks unexpectedly. The wpi-5-4 browser test is free-build only; premium browser coverage may surface as a recommendation.

- **Sleep windows during agent-browser scenarios**: the wpi-5-4 browser plan includes a tab-blur-refocus observation. agent-browser session timeouts may interfere if the blur window is too long. The review confirms the wpi-5-4 evidence captures the refetch within an observable window.

## Post-review revisions

After the initial phase review, the review prompt's appendix section was expanded to include worked-example templates for each of the five Phase 5-specific appendices (A reactive 403 middleware, B QueryClient config, C useContentSearch deletion, D LinkField scope expansion, E stale-nonce evidence). Each template prescribes a verdict shape, table/excerpt format, and findings section, with phase-4-review.md cited as the canonical reference for tone and citation density. The templates target ~100–250 words per appendix to keep the review report focused while preserving cross-cycle comparability.
