# Review Fix: full-spec closure review (audit-remediation)

Remediation of the human-approved "fix all" scope from the audit-remediation full-spec
(closure) review. Scoping was decided by the human-decision handoff (REQUEST_CHANGES, fix
all); this step executed it inline. Path: **inline** (contained doc/test/template edits, no
architectural change, well under the 5-file inline threshold).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: AVL row A4 still `Pending` at closure though its validating condition landed | Medium | Fixed | Advanced A4 in `spec.md` from `Pending`/`Scheduling`/`-` to `Confirmed` / `Validated When: Closure (ar-review-full) / scheduling` / `Validation Method: Cross-spec sequencing + shared-file conflict-marker sweep + full green gate`, with a grounded Outcome (bsh completed 2026-06-29, three shared files carry no conflict markers, full gate green at HEAD). Verified via `git diff -- spec.md` that the row cell actually changed. |
| L1: cosmetic annotation counts in ar-5-1 export-verdict-table.md (`admin (10)`, `src-hooks (9)`, "20 files") | Low | Already fixed at HEAD — no edit | The stale values the review report described do not exist in the file at HEAD. Commit `fe65cb03` (ar-5-review) already corrected them: HEAD reads `admin (11)`, `src-hooks (7)`, "24 files", and "5 rows (3 removal units) already-remediated". Verified the corrected counts match the actual list contents (admin = 11 symbols across 7 bullets; src-hooks = 7 symbols across 6 bullets; 24 files). The full-spec review captured a stale reading (pre-fe65cb03); nothing to re-fix. Re-applying an edit here would have corrupted correct values. |
| L2: `runner.test.ts` optional `input.sectionPath?` typed structurally, not via `SectionFailurePath` | Low | Fixed | Imported `SectionFailurePath` from `@/types` and retyped the fixture field from `Array<string \| number>` to `SectionFailurePath` (definitionally `(string \| number)[]` — structurally identical, so no test behaviour change). |

## Deferred Findings

None. The human's "fix all" superseded the earlier ar-5-review deferral of L1; L1 is confirmed
already-remediated at HEAD (not deferred). L2 is fixed. M1 is fixed.

### Note on the path discrepancy between the prompt and the tree

Two prompt-named paths did not exist as written and were resolved to their actual locations:
- The verdict table is at `tasks/ar-5-1/export-verdict-table.md` (the prompt said
  `tasks/ar-5-1/handoffs/export-verdict-table.md`).
- The audit-procedure template is `templates/generator/audit-procedure-template.md` (the
  prompt said `audit-procedure.md`).

## Template Catalogue Changes Applied

- **T1** — `templates/generator/audit-procedure-template.md`: added a "Read-only finding-source
  audits — name the exact source files, don't glob" subsection instructing that a fixed,
  knowable finding source (e.g. the `2026-06-12-1` audit's `verifier-dead-code.md` handoffs) be
  enumerated explicitly (the horizontal roll-up + the 5 named area files — `components-fields`,
  `components-ui`, `admin`, `src-hooks`, `src-lib`) rather than globbed as
  `areas/*/handoffs/verifier-dead-code.md` (only 5 of 10 areas carry one). Noted it carries
  forward to any future `generator/dual-build-export-audit` derived from the template.
- **T2** — same file: added a "Pre-name known predecessor overlaps" subsection instructing the
  runbook to state a predecessor-removal overlap as a precondition ("N findings already removed
  by `<predecessor-task>`; expect an `already-remediated` bucket — verify each with an rg
  zero-hit sweep"), noting the overlap is not derivable from the finding source and complements
  `handoff-runtime-read`.
- **T3** — added the exit-code-capture note ("redirect to logfile + read `$?` directly; never
  `| tail` + PIPESTATUS") to `templates/review/phase-review.md` (under `### Running
  Validation`) AND `templates/review/full-spec-review.md` (in a new `### Running Validation`
  subsection). Wording copied verbatim from `templates/evaluator/prompt.md` line 161.
- Composition diagram sync: **reviewed, no changes needed.** T3 adds an operational note inside
  two existing review templates; it does not add, rename, or remove any template file, nor does
  it change either template's purpose or applicability (both still review a phase / a full spec
  respectively). The base review-fix template requires a `composition-diagram.md` update only for
  file add/rename/remove or a material purpose/applicability change — none applies. T1/T2 modify
  an existing template's body (guidance additions) without changing its "Suited for" scope. The
  `audit-procedure-template.md` entry and both review-template entries in
  `composition-diagram.md` remain accurate.

## Lesson Changes Applied

None. Per the human-decision handoff (Decision 2), the review recommended no lesson edits and the
two authored lessons (`test-docker-exec-discipline` w1, `ts-export-visibility-discipline` w2) are
endorsed as-is. No `lessons/index.yaml` or detail-file edits made.

## Validation

Validations run per `config/commands.json` for the surfaces touched (all output redirected to a
logfile with `$?` read directly, per the note this step codified):

| Check | Command | Result |
|-------|---------|--------|
| Type-check | `npm run type-check` | PASS (exit 0) |
| Lint | `npm run lint` | PASS (exit 0) |
| Test (runner) | `npm run test -- src/lib/migrations/runner.test.ts` | PASS (exit 0) — 1 file, 38/38 tests passed |

No failures encountered (pre-existing or otherwise). The full PHP/e2e/build suites were confirmed
green at HEAD by the review and human-decision steps and were not re-run — the edits here touch
only `spec.md` (doc), `runner.test.ts` (covered by the runner test above), and four
template/handoff markdown files, none of which affects the PHP or build surface.

## Files Changed

- `.context/praxis/specs/audit-remediation/spec.md` (M1: A4 row → Confirmed)
- `src/lib/migrations/runner.test.ts` (L2: named-type import + annotation)
- `.context/praxis/templates/generator/audit-procedure-template.md` (T1 + T2 subsections)
- `.context/praxis/templates/review/phase-review.md` (T3 exit-code note)
- `.context/praxis/templates/review/full-spec-review.md` (T3 exit-code note + Running Validation subsection)

(L1 target `tasks/ar-5-1/export-verdict-table.md` is unchanged — already correct at HEAD.)

## Recommended Downstream Action

Re-review to verify the remediation landed, then advance the spec to closure: with A4 now
terminal (`Confirmed`), the AVL is fully terminal, all seven acceptance criteria remain MET, and
the full gate is green. The spec is clean to leave `active.yaml` and move to `completed.yaml`.
Do NOT commit here — the orchestrator commits after the documentation step.
