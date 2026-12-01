# Out-of-Scope File List — df2-4-1 Sweep

The project plan and spec scope this sweep deliberately narrowly. This file
enumerates every file that contains target-term hits but is NOT in scope for
this task, with the rationale per exclusion. The evaluator's Phase Sw5
re-reads this file to verify the generator did not silently widen scope.

## Out-of-scope group 1 — The four soon-to-be-deleted category SKILLs

Paths:

- `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md`

These four SKILLs contain extensive references to every target-term shape
(`question-ledger`, `skip-log`, `skipped-frameworks`, `multi-framework`). Each
file carries tens of hits across the four shapes.

**Rationale for exclusion**: Phase 5 task df2-5-2 deletes all four
directories wholesale via `git rm -r`. Sweeping the same files in Phase 4
would (a) race with the Phase 5 deletion, (b) produce zero durable signal
because the files vanish three tasks later, and (c) consume sweep budget on
work that has already been planned as a wholesale removal. The project plan
explicitly distinguishes the four category-SKILL deletion from the four-term
sweep: Phase 4 sweeps the surviving routes; Phase 5 deletes the to-be-removed
routes.

**Sweep-completion contract**: the bare-form `rg -F` greps for all four token
shapes WILL return non-zero hits when run across the full `.frameworks/discovery/`
tree, because the four category SKILLs are still on disk at this task's
completion. The expected outcome is that **every non-zero hit lives inside
one of the four category SKILL directories**. The evaluator's Phase Sw5
re-runs the bare-form greps and confirms that every residual hit's filepath
matches one of the four directories above. Any hit outside those four
directories is a real miss and must be remediated before the sweep is
declared complete.

## Out-of-scope group 2 — Existing session artefacts under `.context/discovery/subjects/`

Paths:

- Every file under `.context/discovery/subjects/wp-component-editor/sessions/`
  (14 session artefacts written during v1 of the discovery framework against
  this project as its dogfooding subject).
- The category synthesis files under `.context/discovery/subjects/wp-component-editor/syntheses/`.
- The foundation file at `.context/discovery/subjects/wp-component-editor/foundation.md`.

These existing artefacts carry `skipped-frameworks: []` lines in their YAML
appendices because they were written under v1's schema.

**Rationale for exclusion**: existing artefacts are historical record. The
spec's Phase 4 gotchas section names this exclusion explicitly: "Existing
session artefacts under `.context/discovery/subjects/wp-component-editor/sessions/*.md`
contain `skipped-frameworks: []` lines in their YAML appendices because they
were written under v1's schema. These are historical record and explicitly
out of sweep scope — do not edit existing artefacts. Same for
`.context/discovery/subjects/wp-component-editor/foundation.md` and the syntheses."

The four bare-form `rg -F` greps run by the sweep verification commands scope
to `.frameworks/discovery/`, `.context/discovery/templates/`,
`.context/discovery/frameworks/`, and `.context/discovery/config/` — they
do not scope to `.context/discovery/subjects/`. The grep scope IS the
exclusion mechanism for this group. Confirm during sweep completion that no
ripgrep command broadens to `subjects/`.

## Out-of-scope group 3 — Historical commit messages and progress sessions

Paths (notional):

- The git history of this repository (commit messages, branch logs).
- `.context/praxis/specs/discovery-framework-v2/progress/session-*.md` and the
  progress index registering them.
- `.context/praxis/specs/*/progress/*.md` for any other spec's progress
  artefacts.

**Rationale for exclusion**: these are git history and narrative record. They
are not living surface. The spec's Acceptance Criteria sweep clause names
this exclusion directly: "Historical commit messages and progress sessions
are explicitly out of sweep scope."

The bare-form `rg -F` greps run by the sweep verification commands do not
scope to `.context/praxis/specs/` or to `.git/`. The grep scope IS the
exclusion mechanism for this group too. Confirm during sweep completion that
no ripgrep command broadens to either path.

## Verification discipline at sweep completion

The generator's pre-handoff self-check runs each of the four bare-form `rg -F`
commands at the scope named in `sweep-targets.md`. The expected outcome is:

- `rg -F 'question-ledger' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/` returns hits
  ONLY from `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`.
- `rg -F 'skip-log' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/` returns hits
  ONLY from the same four directories.
- `rg -F 'skipped-frameworks' .frameworks/discovery/ .context/discovery/templates/` returns hits
  ONLY from the same four directories.
- `rg -F 'multi-framework' .frameworks/discovery/` returns hits
  ONLY from the same four directories.

Any hit whose filepath does NOT match `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`
is a real miss in scope for this task. Diagnose and remediate before declaring
the sweep complete.
