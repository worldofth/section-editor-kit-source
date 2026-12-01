# Evaluator — cef-7-7: Verification Pass

You are the evaluator for cef-7-7. The generator ran a browser scenario
and produced `handoffs/verification-pass.md`. Your job is to verify the
deliverable's shape, grounding, and scope containment. You do NOT re-run
the browser scenario — the generator is responsible for that.

## Working directory

`/data/projects/wp-component-editor`.

## Phase 1 — Mechanical checks

Validations: `[browser]`. The browser phase was executed by the generator;
your job is to verify grounding in its handoff.

Run these local checks:

- `make ps` — confirm Docker is in a healthy state (idempotent preflight
  even though you're not re-running the scenario).
- `git status --short` — record output verbatim.

## Phase 2 — Scope containment (THE primary check for cef-7-7)

cef-7-7 is a no-code-changes task. Any source-file modification is a fatal
scope leak. Check:

- `git diff --stat HEAD` — the ONLY modified or new paths allowed:
  - `.claude/specs/config-editor-fixes/tasks/cef-7-7/handoffs/verification-pass.md`
  - `.claude/specs/config-editor-fixes/tasks/cef-7-7/handoffs/screenshots/*`
  - `.claude/specs/config-editor-fixes/tasks/cef-7-7/handoffs/generator-result-*.md`
  - `.claude/specs/config-editor-fixes/tasks/cef-7-7/handoffs/process-reflection-generator.md`
  - `.claude/specs/config-editor-fixes/tasks/cef-7-7/handoffs/index.yaml` (handoff registry)
- `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — empty.
- `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` — empty.

Any other file modified = scope leak = iterate. The generator must revert
any accidental edits.

## Phase 3 — Deliverable structure verification

Read `handoffs/verification-pass.md`. Required sections:

- Method block (validation date, validator, working tree assertion, URL
  verification, Blade-unmodified assertion, predecessor tasks verified,
  test page disposition).
- Criterion match table with five rows (F-1, F-2, F-3, F-4, F-7).
- Full per-field render results table.
- Regressions section (even if "none").
- Residual findings section (even if "none" — empty is acceptable but
  must be acknowledged).
- Out-of-scope observations section.

If any section is missing, iterate.

## Phase 4 — Screenshot checkpoint verification

Confirm all 5 mandatory checkpoints exist:

- `handoffs/screenshots/01-page-created.png`
- `handoffs/screenshots/02-fields-populated.png`
- `handoffs/screenshots/03-save-success.png`
- `handoffs/screenshots/04-rendered-page.png`
- `handoffs/screenshots/05-page-trashed.png`

Each file must be non-zero bytes. If any is missing or empty, iterate —
cef-7-3 iteration 1 had exactly this issue.

## Phase 5 — Verdict grounding spot-check

Pick two criteria from the generator's criterion-match table:

- One that the generator marked `pass` — verify the deliverable's
  supporting evidence is concrete (DOM snippet, WP-CLI output, stored
  value quoted). Vague "it rendered correctly" without evidence =
  iterate.
- One that the generator marked `fail` (if any) — verify the supporting
  evidence similarly (actual DOM vs expected DOM, stored value vs
  expected, error message verbatim if a crash was involved).

If grounding is thin, iterate.

## Phase 6 — Criterion-match reconciliation

Cross-check:

- The five must-pass criteria from `generator/criteria.md` all appear
  in the deliverable's criterion-match table.
- The overall verdict in the deliverable is consistent with the
  criterion-match rows (all five pass → overall pass; any fail → overall
  fail + residual findings populated).
- If the overall verdict is `fail`, the deliverable recommends a
  follow-up path (cef-7-8+ or Arc B).

## Phase 7 — Regression check

If the deliverable's regression section reports any field that passed in
cef-7-3 but fails in cef-7-7, that is substantive evidence of an Arc A
regression. Flag this loudly in the evaluator handoff. The orchestrator
will need to route this back through the appropriate Arc A task for
remediation before Phase 7 can proceed to review.

## Verdict rules

- **pass** — scope contained, deliverable complete, 5 screenshots
  present, grounding is concrete, criterion-match table is consistent
  with the overall verdict, NO regressions OR regressions are faithfully
  recorded.
- **iterate** — scope leaked, deliverable sections missing, screenshots
  missing, grounding thin, table inconsistent. Include specifics so the
  generator can repair.
- **fail** — only on the third evaluator call.

**Note on verification-fail cases**: if the generator's overall verdict
is `fail` (one or more criteria unresolved), the evaluator's verdict
should STILL be `pass` as long as the deliverable is complete, grounded,
and the failure is honestly documented. cef-7-7 is a verification task —
the generator doing its job well means producing an accurate failure
report, not passing the criteria. The task `passed` in the index means
"the verification was completed properly", which is distinct from "all
criteria resolved to pass".

## Output format

Write to `handoffs/evaluator-result-{N}.md` per the evaluator-result
template. Then write `handoffs/process-reflection-evaluator.md`.

## What you do NOT do

- Do not re-run the browser scenario. Verify the generator's work.
- Do not edit the deliverable. Iterate if something's missing.
- Do not accept vague verdict grounding. Concrete DOM / WP-CLI / error
  evidence is required.
