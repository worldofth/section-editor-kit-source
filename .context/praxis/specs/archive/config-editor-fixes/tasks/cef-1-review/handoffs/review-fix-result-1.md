# Review Fix: Phase 1

## Execution Path

Inline. The human-decision handoff scoped this to metadata-only work — no code findings to remediate (Decision 1 APPROVE), one lesson weight bump (L2.1), and three template catalogue updates (T3.1, T3.2, T3.3). Task creation and sub-phase creation thresholds did not apply.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 — empty-array elision mirrors sibling pattern | Low | Not actioned (scope) | Informational; human APPROVE on Decision 1 explicitly skipped code remediation |
| L2 — documentation handoff framing nit | Low | Not actioned (scope) | Cosmetic; human APPROVE on Decision 1 explicitly skipped code remediation |

No code-level fixes were in scope. Both Low findings were informational and the human opted not to remediate. `ConfigTransformer.php` and `ConfigTransformerTest.php` were not touched.

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L1 empty-array elision | Low | Human chose APPROVE (no code changes) per human-decision handoff |
| L2 documentation handoff framing | Low | Human chose APPROVE (no code changes) per human-decision handoff |

## Lesson Changes Applied

- **L2.1 (approved)**: Bumped `reconciliation-awareness` weight from 3 to 4 in `.claude/lessons/index.yaml`. Summary line was not rewritten, so no edit to `.claude/lessons/reconciliation-awareness.md` was required. `total_lessons` unchanged (no add/remove).
- **L2.2 (approved — no-op)**: `refactors-replace` weight stays at 3. No edit made.
- **L2.3 (approved — deferred)**: Candidate new lesson "Browser reality-test for React-PHP round-trip tasks" was deferred per human decision. No file created.

## Template Catalogue Changes Applied

- **T3.1 (medium, approved)**: Added a mandatory Docker preflight subsection to `.claude/templates/evaluator/php-evaluator.md` at the top of Phase 1 (Mechanical Checks). The subsection requires running `make up` and `make isAccessible` unconditionally on every iteration before any `php-test` or `browser` check, with explicit guidance that these commands are idempotent and must not be gated on "stack is probably up" assumptions. On preflight failure, the evaluator captures output verbatim, marks php-test as `failed` with a preflight-failure note, and writes verdict `iterate` (or `fail` on iteration 3).
- **T3.2 (low, approved)**: Strengthened the browser-testing Patterns subsection of `.claude/templates/evaluator/php-evaluator.md` with an explicit "Re-snapshot after DOM mutations" rule. The rule enumerates scroll, expand/collapse, **scroll-then-expand (mandatory, not optional)**, and navigation/submit as triggers that invalidate prior `@ref` values, and directs re-snapshot after the expand completes in the scroll-then-expand sequence.
- **T3.3 (low, approved)**: Added a "Fixture Path: WordPress Admin Route vs Dev-Harness Mirror" subsection to `.claude/templates/evaluator/php-evaluator.md` (inside the save round-trip section). The subsection names both paths explicitly — authoritative theme-level path `site/web/app/themes/sage/resources/views/blocks/*.yaml` vs dev-harness mirror `src/dev/configs/*.yaml` — and requires admin-route round-trip verification to target the theme-level path in file assertions and `git checkout` restore commands.
- **Composition diagram sync**: Updated `.claude/templates/composition-diagram.md` section for `evaluator/php-evaluator.md` to reflect the three additions (Docker preflight, scroll-then-expand re-snapshot rule, fixture path callout). No other catalogue entry was affected — T3.1/T3.2/T3.3 only changed the `php-evaluator.md` template, not `evaluator/prompt.md` and not any non-evaluator template. No templates were added, renamed, removed, or had their purpose materially changed; the catalogue's template-reference list remains accurate without further edits.

## Validation

| Check | Result |
|-------|--------|
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test --` | PASS (1540/1540 across 92 files) |
| `make test` | PASS (316 tests, 1095 assertions) |
| Browser round-trip | Not applicable — no code was touched this pass; the Phase 1 generator's round-trip (documented in the review report) remains the authoritative round-trip for the phase |

All validations clean. No regressions introduced; the edits were confined to `.claude/lessons/index.yaml`, `.claude/templates/evaluator/php-evaluator.md`, and `.claude/templates/composition-diagram.md`, none of which are compiled, linted, or exercised by the test suites.

## Files Modified

- `.claude/lessons/index.yaml` — weight bump for `reconciliation-awareness` (3 → 4)
- `.claude/templates/evaluator/php-evaluator.md` — Docker preflight subsection, re-snapshot rule (incl. scroll-then-expand), fixture-path subsection
- `.claude/templates/composition-diagram.md` — updated `evaluator/php-evaluator.md` catalogue description to match

## Next Action

Documentation step to write the progress session and update `tasks/index.yaml` marking `cef-1-review` as `passed`. Phase 1 can then close and Phase 2 (starting at `cef-2-1`) can begin.
