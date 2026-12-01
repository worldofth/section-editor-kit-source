# Phase 3 Review — audit-remediation: sectionPath / PreviewFailure contract hygiene

You are conducting a single-phase code review of Phase 3 of the `audit-remediation` spec. Spec path:
`.context/praxis/specs/audit-remediation/`. Phase 3 has one implementation task, `ar-3-1` (split the
overloaded `sectionPath` typing on the two migration-failure shapes into two distinctly-named TS types,
extend `PreviewFailure` with `postId`/`postTitle`/`editUrl`, and add a populated-path case to the
cross-runner parity fixture driving both Vitest and PHPUnit). Produce a structured review report as the
handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. That template is loaded into your
context via this reference — read it for the full methodology, the analysis dimensions, the severity
definitions, and the exact output-format scaffold. Do not re-author the report shape from scratch and do
not re-state what the base template already prescribes; this prompt adds only Phase 3's specific focus
areas.

## The spine and pre-spine headers are non-negotiable

Honour the base template's structure verbatim: the four pre-spine headers (`## Summary`,
`## Changes Overview`, `## Validation Results`, `## What's Good`), then the three equally prominent
spine sections in order — `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and the
`### Process Observations` block), `## Section 2: Lesson Recommendations` (with
`### Prescribed vs Applied Analysis` and `### Suggested Actions`), `## Section 3: Template Catalogue
Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`,
`### Specific Recommendations`) — followed by `## Phase 3-Specific Analyses` and then the final
`## Recommendation`. Section 2 and Section 3 keep their headings even if a sub-section's content is "none
recommended, with rationale." Findings use the `C1/H1/M1/L1` severity-prefix numbering.

## Context loading

Follow the base template's context-loading order: `tasks/index.yaml` (the `ar-3-1` entry — status,
validations `[type-check, lint, test, build, php-test]`, deviations, lessons array
`[cross-source-schema-parity, refactors-replace, handoff-runtime-read, fixture-isolation-for-round-trip-tests]`);
`progress/index.yaml` filtered to `ar-3-1` sessions, reading each matching session `.md`; `ar-3-1`'s
handoffs (`task-creation-result.md`, `generator/canonical-sources.md`, the latest
`generator-result-*.md`, the latest `evaluator-result-*.md` including its Cross-Source Parity Audit
matrix, and the `process-reflection-*.md` files); `lessons/index.yaml` plus the detail files for the
four lessons `ar-3-1` prescribed; `config/commands.json`. Then `git log --oneline` to find the Phase 3
commit(s) and `git diff` over the phase range to see the actual changes. Run the validation commands
(`type-check`, `lint`, `test` scoped to `src/lib/migrations/runner.test.ts`, `build`, and `php-test` via
`make test` — bring the Docker stack up first if needed) and record results in the Validation Results
table. Read `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`'s failure-builder
directly — it is the authoritative PHP key set the TS `PreviewFailure` must mirror.

## Phase 3-specific focus (layer these onto the spine — do not let them displace it)

This is the spec's highest-risk phase: a cross-language type rename touching multiple TS consumers plus
the PHP mirror, gated by a fixture-driven parity case. Most signal lives in Section 1 (correctness of
the rename and the parity case) and the Phase 3-Specific Analyses appendix. Validate these specifically:

- **The "what stays" boundary — the load-bearing correctness check.** `Path` (`src/types/index.ts`) is
  the field-address type for the entire nested-sections tree, imported by ~21 files. It is NOT being
  renamed or removed — only the four type-1 failure-shape sites (`failures.ts`
  `MigrationFailure.sectionPath`, `runner.ts` `migrateAfterReconcile` param, `migrateSections.ts`
  breadcrumb, the `useMigrationFailureDrain` read) had their `Path` use replaced. Confirm the diff did
  NOT touch `Path`'s definition or any of its field-navigation consumers (`ComponentBody`,
  `ComponentList`, `ComponentCard`, `FieldRenderer`, the contexts, `useFieldVisibility`,
  `useChildrenFieldValue`, `pathOptions.ts`, `path.ts`, etc.). A change to any field-address `Path`
  consumer is over-deletion (refactor.md's central failure mode) and is a **High** finding.

- **Two distinctly-named types, not interchangeable.** Confirm two named types exist with contrasting
  docblocks — one for the human-readable `[handle, id]` identification (the edit-time runner / toast
  drain), one for the machine-addressable `SectionDescent` breadcrumb (mass-migration preview/apply) —
  and that the rename did not simply collapse both back onto one name or re-use the field-address
  `Path`. Confirm no branded/nominal-typing apparatus was added (that would be over-engineering the
  spec's "type-surface hygiene" intent — a Low finding if present).

- **TS↔PHP byte-symmetry (`cross-source-schema-parity`, weight 5).** Confirm the TS `PreviewFailure`
  interface declares exactly the PHP failure-builder's key set — `sectionPath`, `rule`, `reason`,
  `postId`, `postTitle`, `editUrl` — with `postId`/`postTitle`/`editUrl` typed to match the sibling
  `PendingChange` (`number`/`string`/`string`). A missing or mistyped field is a **High** finding (the
  response carries the value; the consumer silently drops it). Confirm the canonical pin sentence
  remains verbatim and single-instance at all three locations (`parity-cases.json` `_meta`,
  `runner.test.ts`, `RunnerTest.php`).

- **Walker symmetry.** Phase 3 renames the types over the existing descent walkers; it does not add a
  new section-consuming callsite. Confirm the TS (`migrateSections.ts`) and PHP (`SectionDescent.php`)
  walkers still agree on the failure shape after the edits — the populated parity case exercises this
  for the type-1 path directly.

- **The populated parity case passes under BOTH runners with strict-comparator order honoured.** Confirm
  one populated case was added with `input.sectionPath` set to a `[handle, id]` pair and
  `expected.failures[i].sectionPath` mirroring it, that `expected.failures[i]` lists keys in the PHP
  runner's emission order (`sectionPath`, `rule`, `reason`; `rule` as `{from, to}`), and that it passes
  under PHPUnit's order-sensitive `assertSame` as well as Vitest's `toEqual`. Confirm BOTH test harnesses
  thread `input.sectionPath ?? []` so existing cases stay green. A case that passes Vitest but whose key
  order would fail `assertSame` (and a `make test` that is actually red) is a **High** finding; a `make
  test` that is green is strong evidence the strict order is correct.

- **The PHP-runner `$sectionPath` mirror (expected deviation).** The PHP `Runner::migrateAfterReconcile`
  must now accept a `$sectionPath` parameter and emit it at both failure-append sites (no longer
  hardcoded `'sectionPath' => []`). This `Runner.php` change is NOT in the plan's file list — it is the
  cross-source mirror the populated case requires and the plan-anticipated Phase 3 deviation. Its
  presence is correct; confirm it was recorded as a `pre_approved` deviation in the task index and that
  the free→premium dependency direction is unchanged. A surviving hardcoded `'sectionPath' => []` at a
  failure-append site is a **High** finding.

- **`refactors-replace` (weight 4).** Confirm the old overloaded use is gone — no failure-shape
  `sectionPath` still typed as the generic `Path`, no dual-path left behind.

## Assumption Validation Log — NO row is in scope for Phase 3

Unlike Phase 2 (which reality-tested A3), **no AVL row is in scope for Phase 3** — this is the Phase-1
situation. A1 and A2 validate in Phase 5 (the export sweep), A3 was already reality-tested in Phase 2,
and A4 is a scheduling assumption. State explicitly in the Phase 3-Specific Analyses appendix that no
row was in scope and that an unadvanced AVL row after this phase is therefore **NOT** a finding (the
inverse of `ar-2-review`, where a stale A3 row would have been a Medium finding). Do not flag the
documentation step for leaving the AVL untouched.

## Output

Save the report to `.context/praxis/specs/audit-remediation/reviews/phase-3-review.md` (if a prior
`phase-3-review.md` exists, this is a re-review — save to `phase-3-re-review.md` and add the Re-Review
Status section per the base template, scoping the diff to remediation commits). End with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale. After writing the report, write
a brief process reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
