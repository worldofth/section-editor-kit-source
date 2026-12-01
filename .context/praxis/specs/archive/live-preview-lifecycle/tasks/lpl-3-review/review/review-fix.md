# Review Fix — lpl-3-review: Phase 3, Client rewrite + lifecycle

Remediate the approved findings from the Phase 3 review. This adapts
`.context/praxis/templates/review/review-fix.md` with the established pipeline compensation:
**the scoping is already decided.** The human-decision step has run in the main thread and its
handoff (`handoffs/human-decision-result.md`, passed to you at dispatch alongside the review
handoff) records which findings to fix, which lesson recommendations were approved/modified/
skipped, which template catalogue changes were approved, and — if lpl-3-2 recorded Outcome C —
the human's A8 scope decision. Follow those recorded verdicts. Do NOT re-present the findings,
do NOT re-ask the human for scope — the template's dialogue steps are superseded by the recorded
decisions. If the human-decision handoff is genuinely missing or ambiguous on a specific item,
stop and escalate rather than guessing.

## Context loading

1. `{spec_path}/reviews/phase-3-review.md` — the full review report; parse findings by severity
   prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), Section 2's lesson recommendations, Section 3's
   template catalogue recommendations, and the Phase 3-Specific Analyses appendix (the
   reality-test verdict and the A8 outcome verification).
2. `handoffs/human-decision-result.md` — the recorded scoping decisions. This is your work order.
3. `{spec_path}/tasks/index.yaml` — current task state.
4. `lessons/index.yaml` — current lesson state (for approved lesson changes).
5. `config/commands.json` — validation commands.
6. The latest lpl-3-1 generator-result handoff — the shipped lifecycle semantics; any code fix
   must preserve the documented contract (or the fix IS a contract change, in which case the
   handoff's semantics subsection must be corrected in the same pass so Phase 4's runtime read
   stays truthful).

## Execution

The expected path is INLINE for this phase: the surface is concentrated (one client module, two
test files, one findings document, spec.md rows) and Phase 3 findings are most likely corrections
within the shipped design. Likely fix shapes, for orientation:

- a lifecycle-mechanics correction (hook lookup cached instead of at-fire-time; an event fired
  detached; a batch-ordering slip; `post-load` on reorder-only batches);
- a tracked-id scoping edge (seeding missing the direct-child constraint; an unscoped
  descendant query surviving; removal touching an untracked id);
- a Vitest coverage gap from the named new-coverage list, or a measurement-shaped assertion that
  jsdom cannot honour;
- a dialog fixture still pinning the dead wrapper shape;
- AVL row edits in `spec.md` (advancing an evidenced row, reverting a premature one, adding the
  A1 partial-disposition note) — spec-document edits, apply directly;
- recording the human's A8 scope decision in the spec's durable record (AVL Outcome cell /
  Review Triggers disposition note) if the documentation step has not already — per
  `spec-trajectory-decisions-in-spec-durable-records`;
- lesson index / template catalogue edits per Decisions 2 and 3 — always applied inline
  regardless of the code-fix path.

Fixes must REPLACE the problematic code, not add workarounds alongside it. Recommend the
task-creation path (per the base template's thresholds) only if the approved scope genuinely
exceeds inline reach (6+ files of NEW surface, architectural change, or a rewrite of test
suites) — and present that recommendation to the human before acting on it.

## Hard boundaries

- **Phase 4 surfaces are walled off**: `site/web/app/themes/sage/resources/js/app.js`, the
  kitchen-sink widget, and any road-test scenario work belong to lpl-4-1. A finding that seems to
  need them escalates rather than expands.
- **The A8 no-fix boundary holds** unless the human's recorded A8 decision is "Fix now" AND
  explicitly routes the fix through review-fix (the default routing for "Fix now" is new task
  creation, not an improvised review-fix edit). Under "Defer, document" or "Descope", the
  global-wrapper rendering code is untouchable here.
- **Server surfaces need escalation**: the Phase 2 contract (PHP includes, Blade partials,
  templates) is committed and review-approved; a Phase 3 finding requiring a server change is a
  cross-phase question — surface it, do not absorb it silently.

## Validation

After code fixes, re-run every gate the remediation touches, and always at minimum:
`npm run type-check`, `npm run lint`, `npm run test`, `make test` (Docker preflight first),
`npm run build:free && npm run build:premium` if any TS was touched (expected for this phase's
fix shapes — and re-verify the PREVIEW chunk's freshness, `dist/assets/preview-*.js` in both
plugin dists, not `main-*`). If a fix changed the client's mutation or lifecycle behaviour,
re-run the postMessage spot-check SEQUENTIALLY and alone:
`npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview`
(lesson `playwright-concurrent-dispatch-shared-docker-race`). Fix all validation errors you
encounter, including pre-existing ones (`fix-all-errors`; `test-failures-never-out-of-scope`).

## Template catalogue and lesson changes

Apply approved Section 3 changes to the named template files; if any template file is added,
renamed, removed, or materially re-scoped, update `templates/composition-diagram.md` in the same
pass (subsection + Template Reference list + selection guidance), or state explicitly that the
catalogue was reviewed and unchanged, and why. Apply approved Section 2 lesson changes via the
two-step pattern (detail file first, then `lessons/index.yaml`; weight adjustments and summary
rewrites edit the index entry; new lessons increment `total_lessons`).

## Progress documentation

Record a progress session documenting what was fixed, which findings were addressed, and the
validation outcome (`type: review-fix`). After fixes are complete, recommend a re-review pass so
the phase closes on a verified remediation.

## Boundaries

You do not commit (`agent-git-discipline` — the orchestrator owns git; read-only git is fine).
You do not re-scope beyond the recorded decisions. Write your result to the handoff path the
orchestrator provides, following the review-fix output format in the base template (findings
table with per-finding status, lesson changes applied, template changes applied, validation
results), then write a brief process reflection to `handoffs/process-reflection-review-fix.md`
per `.context/praxis/templates/handoff/process-reflection.md`.
