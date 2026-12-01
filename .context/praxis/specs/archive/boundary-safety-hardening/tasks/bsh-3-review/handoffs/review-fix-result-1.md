# Review-Fix Result — bsh-3-review: Phase 3, Admin error-classification (TS)

Template-only scope. Per the human-decision handoff: Decision 1 (Code Findings) = APPROVE → no code
remediation; Decision 2 (Lessons) = no recommendations → no lesson-index edits; Decision 3 (Template
Catalogue) = T1 + T2 both approved → applied inline. No source code, no lesson files touched.

## Findings Addressed

| Finding | Severity | Status | Notes |
| --- | --- | --- | --- |
| Decision 1 — Code Findings (none) | — | No action (APPROVE) | Human approved Phase 3 as done; review-fix carries no code-fix scope. No `.tsx`/`.test.tsx`/PHP edits. |
| Decision 2 — Lessons (none) | — | No action | No new lessons, no weight/summary changes, no deprecations. `lessons/index.yaml` untouched. |
| T1 — Trigger-reachability pre-check for backend-state-dependent road-tests | Low | Applied | Added inline to `templates/generator/react-component.md`. |
| T2 — Bundle-hash-transition: check the chunk containing the changed file, not `main-*.js` | Low | Applied | Added inline to `templates/generator/react-component.md`. |

## Deferred Findings

None.

## Lesson Changes Applied

None (Decision 2 recorded no lesson recommendations).

## Template Catalogue Changes Applied

Both edits landed in `.context/praxis/templates/generator/react-component.md`:

- **T1 — Trigger-reachability pre-check.** Added a new bullet (**"Trigger-reachability pre-check
  (optional, for backend-state-dependent road-tests)"**) immediately after the existing
  **"Live-surface verification"** bullet. It instructs: when the agent-browser road-test's
  failure-forcing trigger depends on backend state (an Accept button gated on a pending change, a
  threshold banner, etc.), probe that state first with a cheap backend check (WP-CLI query / REST
  pending-count) before driving the UI; if the state is absent and cannot be seeded, pre-state the
  honest code-path fallback up front rather than burning handle-cycling attempts. Cites the bsh-3-1
  generator reflection (five handle-cycling attempts before fallback).

- **T2 — Bundle-rebuild / bundle-hash-transition chunk check.** Added a new directive
  (**"Bundle-rebuild / bundle-hash-transition — check the chunk that contains the changed file"**)
  immediately after the **"Type-check + lint + test before declaring done"** bullet. It instructs:
  do not assume the change lands in `main-*.js`; Vite code-splits admin surfaces into their own
  chunks, so an admin-component edit compiles into that surface's chunk and `main`'s hash will not
  move (a `main`-only check is a false negative). Identify and grep the chunk that actually contains
  the changed file — e.g. `massMigrationAdmin-*.js` for `MassMigrationPage.tsx`. Cites bsh-3-1
  (premium `main` hash unmoved; H4 fix compiled into `massMigrationAdmin`).

### Composition-diagram sync

`templates/composition-diagram.md` was updated in the same pass. The
`### generator/react-component.md` subsection carries a dated "What it contains" changelog
("As of the {phase}-review update: …"). I appended an **"As of the bsh-3-review update"** entry
summarising both new directives, matching the granularity of the existing entries. The
template-reference table entries and selection guidance for `react-component.md` were reviewed and
need no change (no template was added, renamed, or removed; selection criteria are unaffected).

## File-location discrepancy (flagged, not acted on)

The phase-3 review report (`reviews/phase-3-review.md`, lines 215–227) and the human-decision
handoff both attribute the agent-browser road-test guidance and the bundle-rebuild/bundle-hash
guidance to `templates/generator/react-component.md`. In the codebase, the *canonical* home for
both disciplines is actually `templates/evaluator/prompt.md` (the evaluator runs the bundle-freshness
`stat -c` check and the agent-browser road-test; the generator template's Boundaries section states
"You do not run tests or validation checks. A separate evaluator handles that"). The generator
template has no pre-existing road-test or bundle-hash section.

I followed the human's explicit, recorded scope ("Apply T1 and T2 to
`templates/generator/react-component.md`") and grafted each note onto the closest existing generator
hook: T1 onto **Live-surface verification** (the generator's pre-flight live-surface check), T2 onto
the **type-check + lint + test before declaring done** loop (the generator's build-awareness anchor).
I did NOT also edit `templates/evaluator/prompt.md` — that file is out of the recorded scope.
Flagging for the orchestrator/human in case they later want the same two notes mirrored into the
evaluator prompt, where the road-test and bundle-freshness checks are actually executed.

## Validation Result

No validation gate run. The full TS gate (type-check / lint / scoped test / build:free + build:premium)
is the precondition for *code* changes; this task made no source-code changes (Decision 1 = APPROVE,
no remediation). The only edits are to two `.md` template/catalogue files. `git status` confirms no
`src/` or `site/` modifications attributable to this step. `test-failures-never-out-of-scope` is
satisfied vacuously — no code path was touched, and the gate was already green at HEAD per the review
result.

## Recommendation

Re-review to verify the remediation. The re-review is light: confirm the two notes read correctly in
`templates/generator/react-component.md`, confirm the composition-diagram changelog entry, and decide
the flagged file-location discrepancy (apply-to-generator-as-directed vs. also-mirror-into-evaluator).
