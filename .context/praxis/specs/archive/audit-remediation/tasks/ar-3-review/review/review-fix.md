# Review Fix — Phase 3 (audit-remediation)

You remediate the approved findings from the Phase 3 review. This adapts
`.context/praxis/templates/review/review-fix.md`; read that template for the full inline-vs-task-creation
execution paths. This prompt records the Phase 3 scoping context so you do not re-derive it.

## Scoping is already decided — read the human-decision handoff first

In this pipeline the human-decision step (`review/human-decision.md`) owns scoping. Before doing
anything, read the human-decision handoff (`handoffs/human-decision-result-*.md`) and the review report
(`reviews/phase-3-review.md`). The human-decision handoff records exactly which code findings, lesson
recommendations, and template catalogue recommendations were approved (and any per-finding
modifications). Honour those recorded verdicts — do NOT re-present the findings and re-ask the human
"what would you like to fix?" The base template's Step 1/Step 2 (present findings, get scoping) are
already satisfied by the human-decision step; your job is Step 3 (assess complexity) onward, executing
the recorded scope.

If `REQUEST_CHANGES` was not chosen (APPROVE or BLOCK), this step does not run — the orchestrator routes
straight to documentation.

## Default to the inline path

Phase 3's surface is the two new types, the four type-1 failure-shape sites, the `PreviewFailure`
extension, the PHP runner's param mirror, the fixture, and the two parity tests — bounded and contained,
no architectural change. The expected remediation path is **inline** (the base template's Inline
Execution Path): fix the findings directly, replacing the problematic code rather than adding workarounds
alongside it (`refactors-replace`). Only escalate to task-creation if the approved scope unexpectedly
balloons past the inline thresholds (6+ files of new substance, a different surface needing new test
coverage, an architectural change) — unlikely for this phase.

## Likely Phase 3 fix shapes

The findings this phase can realistically produce, and how to remediate each:

- **A field-address `Path` consumer was accidentally renamed (over-deletion)** — revert the change to
  the field-navigation consumer; the rename applies ONLY to the four type-1 failure-shape sites
  (`failures.ts` `MigrationFailure.sectionPath`, `runner.ts` `migrateAfterReconcile` param,
  `migrateSections.ts` breadcrumb, `useMigrationFailureDrain` read). Re-confirm the ~17 field-address
  consumers are untouched.
- **A failure-shape `sectionPath` still typed as the generic `Path`** — replace it with the type-1 name
  (`refactors-replace`); no failure shape should still carry the overloaded type.
- **The two types collapsed onto one name, or non-distinct docblocks** — split them into two clearly
  distinct named types with contrasting docblocks naming each semantic and its consumers.
- **`PreviewFailure` missing or mistyped a field** — add `postId`/`postTitle`/`editUrl` (or correct the
  type) to mirror the PHP `RestController.php` failure-builder key set, matching the sibling
  `PendingChange` field types.
- **The pin sentence drifted** (reworded, multi-line, ASCII-approximated `↔`, or duplicated) — restore
  it verbatim and single-instance at all three locations.
- **The populated case fails PHPUnit `assertSame` on key order** — re-author `expected.failures[i]` with
  the PHP runner's emission key order (`sectionPath`, `rule`, `reason`; `rule` as `{from, to}`); re-run
  both runners and confirm byte-identical pass.
- **A surviving hardcoded `'sectionPath' => []` in the PHP runner** — add/finish the `$sectionPath`
  parameter on `Runner::migrateAfterReconcile` and emit it at both failure-append sites so the populated
  case round-trips through PHPUnit.
- **A harness ignores `input.sectionPath`** — thread `testCase.input.sectionPath ?? []` (TS) /
  `$case['input']['sectionPath'] ?? []` (PHP) as the 5th argument so the populated case is actually
  exercised and existing cases stay green.
- **Branded/nominal-typing apparatus added** (over-engineering) — simplify to distinct named aliases with
  docblocks unless the human explicitly asked for nominal enforcement.

## Lesson and template changes are always inline

Per the base template, approved Decision 2 (lesson) and Decision 3 (template catalogue) changes are
applied inline regardless of the code-fix path — they are metadata/prompt edits. For any new lesson use
the write-then-register two-step (write `lessons/{id}.md`, then append the `lessons/index.yaml` entry and
increment `total_lessons`); apply weight adjustments and summary rewrites by editing `lessons/index.yaml`
and the matching `lessons/{id}.md`. For template catalogue changes, edit the template file and keep
`templates/composition-diagram.md` in sync (add/modify/remove the catalogue subsection and Template
Reference entry as the base template's "Update composition-diagram.md" section requires).

## Validation and closeout

After fixes, run the validation commands from `config/commands.json` (`type-check`, `lint`, `test` scoped
to `src/lib/migrations/runner.test.ts`, `build`, and `php-test` via `make test` — bring the Docker stack
up first if needed); fix any failure you encounter, including pre-existing ones
(`test-failures-never-out-of-scope`). Do NOT run `git commit` — the orchestrator commits after the
documentation step. Record what was fixed in your review-fix handoff (findings addressed with status,
lesson changes applied, template changes applied, validation outcome) per the base template's Inline
Execution Output format, and recommend a re-review to verify the remediation landed.
