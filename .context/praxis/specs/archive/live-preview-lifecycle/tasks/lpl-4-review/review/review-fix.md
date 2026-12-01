# Review Fix — lpl-4-review: Phase 4, Reference implementation + live validation

Remediate the approved findings from the Phase 4 review. This adapts
`.context/praxis/templates/review/review-fix.md` with the established pipeline compensation:
**the scoping is already decided.** The human-decision step has run in the main thread and its
handoff (`handoffs/human-decision-result.md`, passed to you at dispatch alongside the review
handoff) records which findings to fix, which lesson recommendations were approved/modified/
skipped, which template catalogue changes were approved, and — if the A3/A7 Review Trigger
fired — the human's per-row resolution shapes. Follow those recorded verdicts. Do NOT re-present
the findings, do NOT re-ask the human for scope — the template's dialogue steps are superseded
by the recorded decisions. If the human-decision handoff is genuinely missing or ambiguous on a
specific item, stop and escalate rather than guessing.

## Context loading

1. `{spec_path}/reviews/phase-4-review.md` — the full review report; parse findings by severity
   prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), Section 2's lesson recommendations, Section 3's
   template catalogue recommendations, and the Phase 4-Specific Analyses appendix (the road-test
   reality verdict, the per-assumption verdict table, the restore-discipline verification).
2. `handoffs/human-decision-result.md` — the recorded scoping decisions. This is your work order.
3. `{spec_path}/tasks/index.yaml` — current task state.
4. `lessons/index.yaml` — current lesson state (for approved lesson changes).
5. `config/commands.json` — validation commands.
6. `{spec_path}/tasks/lpl-3-1/handoffs/generator-result-1.md` — its "Shipped lifecycle
   semantics" subsection is the shipped lifecycle contract (iter-2's `generator-result-2.md`
   is a delta-only handoff with no lifecycle subsection); any fix to the reference
   implementation must stay faithful to the documented contract (the reference implementation
   demonstrates the contract; it never redefines it).
7. The latest lpl-4-1 generator-result handoff — the as-built reference-implementation
   description lpl-5-1's guide will read; if your fix changes the implementation's shape
   (registry mechanics, marker flow, event demo), correct that handoff's as-built subsection in
   the same pass so Phase 5's runtime read stays truthful.

## Execution

The expected path is INLINE for this phase: the surface is concentrated (one theme JS file, one
Blade template, the handoff/spec documents) and Phase 4 findings are most likely corrections
within the shipped design. Likely fix shapes, for orientation:

- a reference-implementation idiom correction (a document-scoped query inside `sekInit`; a
  missing L3 empty-container guard; a marker checked after work instead of before; a leaked
  window listener the registry misses; an unguarded post-load registration);
- a widget-markup correction (the second root not genuinely top-level; a missing
  `{!! $sekAttr !!}` on the added root; readout or control wiring gaps);
- evidence-completeness repairs (a thin `### A6` subsection re-evidenced by re-running that
  road-test leg; a missing restoration proof re-established);
- AVL row edits in `spec.md` (advancing an evidenced row, reverting a premature one, correcting
  a Challenged row's Outcome cell) — spec-document edits, apply directly;
- recording the human's A3/A7 resolution shapes in the spec's durable record (AVL Outcome cell
  and/or a Review Triggers disposition note) if the documentation step has not already — per
  `spec-trajectory-decisions-in-spec-durable-records`;
- lesson index / template catalogue edits per Decisions 2 and 3 — always applied inline
  regardless of the code-fix path.

Fixes must REPLACE the problematic code, not add workarounds alongside it. Recommend the
task-creation path (per the base template's thresholds) only if the approved scope genuinely
exceeds inline reach (6+ files of NEW surface, architectural change) — and present that
recommendation to the human before acting on it.

## Hard boundaries

- **Client and server surfaces are walled off**: `src/preview/preview.ts`,
  `src/hooks/usePreview.ts`, `PreviewController.php`, `SectionRenderService.php`, the Blade
  partials, and every other Phase 2/3 surface are committed, review-approved work. An A3
  "Revisit now" decision routes to NEW task creation (the recorded insertion shape), not to
  review-fix edits on the temp-wrapper mechanics — unless the human's recorded decision
  explicitly says review-fix should carry it. A finding that seems to need a client or server
  change escalates as a cross-phase question.
- **Phase 5 surfaces are walled off**: the theme-author guide, README section, and diagram
  refreshes belong to lpl-5-1. "Accept, document" resolutions create guide OBLIGATIONS
  (recorded in the durable record and the session for lpl-5-1's authoring to read), not guide
  drafts here.
- **The deliberate-unmark probe is not repeatable here casually**: if re-evidencing A7 requires
  re-running the unmark leg, follow the same discipline (temporary edit, restore byte-identical,
  `git diff` + marker-count proof in your handoff).

## Validation

After code fixes, re-run every gate the remediation touches, and always at minimum:
`npm run type-check`, `npm run lint`, `npm run test`, `make test` (Docker preflight first),
`npm run build:free && npm run build:premium` if any plugin TS was touched (NOT expected for
this phase's fix shapes — plugin TS is walled off). If `app.js` was touched, rebuild the THEME
bundle (`cd site/web/app/themes/sage && npm run build`) and verify the `app-*.js` hash moved
before any browser re-verification; if the fix changed runtime behaviour, re-verify the affected
road-test leg via agent-browser (wrap-don't-replace instrumentation; fixture discovery by
property; restore content edits). The four value-asserting Playwright specs re-dispatch ONLY if
a fix touched Blade/template output — sequentially, one at a time, each with its own
`--output test-results/<name>` dir (lesson `playwright-concurrent-dispatch-shared-docker-race`).
Fix all validation errors you encounter, including pre-existing ones (`fix-all-errors`;
`test-failures-never-out-of-scope`).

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
